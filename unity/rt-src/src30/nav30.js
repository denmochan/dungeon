/* nav30：歩き方（道の計算・体の幅ぶん壁から離す・まわりをよける）。担当：歩き方＋戦闘AIのエージェント
   前の作り（fp30 の rt30Step）は「見えたら直進 → 壁にぶつかったら BFS で回りこむ → 0.35秒進めなければ回りこむ → 岩の中なら近い道へ」の継ぎはぎだった。
   ここでは、ふつうのゲームAIと同じ順に作る：
     1) 歩ける所の地図：層の当たり判定（Rm.G・0.25m）から、壁までの距離の表を作る（体の半径ごとの「通れる所」が、この表1枚で決まる）
     2) 道の計算：0.5mのマスで A*（体の幅で通れるマスだけ）。つながっていない所は先に「島の番号」で見分けて、むだに探さない
     3) 道をなめらかに：ひもを引くように、まっすぐ通れる所の曲がりを省く（壁から少し余分に離れて引くので、角は少し膨らむ）
     4) まわりをよける：行きたい向きのまわりの速さを何本か試し、ぶつかるまでの時間が短いものほど点を下げる（RVO を簡単にしたもの）
   重い計算（A*）は1コマで使ってよい量（展開するマスの数）を決めて、こえたら次のコマへ回す（60fps を守る）。
   地図は層の形が変わったとき（Rm.G が作り直されたとき／Rm.G30.c が変わったとき）だけ作り直す */
const NAV30 = (() => {
  const SQ2 = Math.SQRT2, BIG = 1e9;
  let budget = 0;   /* このコマで A* が展開してよいマスの数（frame() でもどす） */
  const stat = { astar: 0, exp: 0, wait: 0, direct: 0, fail: 0, build: 0, buildMs: 0 };

  /* ---------- 1) 地図 ---------- */
  /* G：layerGrid の結果 { W, H, x0, z0, c, fl, cl }。opt：{ top, bot, ZS, ZE }（出入口のトンネルの扱い。where() と同じ） */
  /* 作るのは数コマに分ける（generator：区切りごとに yield）。はじめて作るときは JavaScript がまだ速くなっておらず、1回で 20〜40ms かかった */
  function* build(G, opt) {
    const W = G.W, H = G.H, c = G.c, n = W * H, fl = G.fl, cl = G.cl;
    /* where() の「歩ける」＝ まわり0.4mの8点と真ん中が床（gFree と同じ式）。ここを毎回 where() で引くと重いので、表にしておく */
    const blk = new Uint8Array(n); for (let j = 0; j < n; j++) blk[j] = fl[j] === 255 || cl[j] < 70 ? 1 : 0;
    /* where() は「その点」から0.4mの8点を見るので、同じマスの中でも点の位置で答えが変わる。マスのどこに立っても where() が通るよう、
       8点がかかりうるマス（各方向2×2）をすべて見る（少しだけ狭めに。前はマスの中心だけで見て、地図では歩けるのに where() では岩の中、という所が0.4%あった） */
    const oi0 = [], oi1 = [], oj0 = [], oj1 = []; for (let k = 0; k < 8; k++) { const an = k * 0.785, ox = Math.cos(an) * 0.4 / c, oz = Math.sin(an) * 0.4 / c; oi0.push(Math.floor(ox)); oi1.push(Math.floor(ox + 0.999)); oj0.push(Math.floor(oz)); oj1.push(Math.floor(oz + 0.999)); }
    const walk = new Uint8Array(n);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let ok = !blk[j * W + i];
      for (let k = 0; k < 8 && ok; k++) for (let ix = i + oi0[k]; ix <= i + oi1[k] && ok; ix++) for (let iz = j + oj0[k]; iz <= j + oj1[k] && ok; iz++) { if (ix < 0 || iz < 0 || ix >= W || iz >= H || blk[iz * W + ix]) ok = false; }
      /* 出入口のトンネル（where() は真ん中の 0.8m を、床でなくても通す） */
      if (!ok) { const x = G.x0 + (i + 0.5) * c, z = G.z0 + (j + 0.5) * c; if (Math.abs(x) < 0.8 && ((z > opt.ZS - 1.2 && opt.top) || (z < opt.ZE + 1.2 && opt.bot))) ok = true; }
      walk[j * W + i] = ok ? 1 : 0; if (i === W - 1 && j % 24 === 23) yield 0; }
    /* 壁までの距離（m）：2回なめる面取り距離。歩けるマスは最低 c（となりが壁） */
    const d = new Float32Array(n); for (let j = 0; j < n; j++) d[j] = walk[j] ? BIG : 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!d[k]) continue; let v = d[k];
      v = Math.min(v, i > 0 ? d[k - 1] + 1 : 1); if (j > 0) { v = Math.min(v, d[k - W] + 1); if (i > 0) v = Math.min(v, d[k - W - 1] + SQ2); if (i < W - 1) v = Math.min(v, d[k - W + 1] + SQ2); } else v = Math.min(v, 1); d[k] = v; }
    yield 0;
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) { const k = j * W + i; if (!d[k]) continue; let v = d[k];
      v = Math.min(v, i < W - 1 ? d[k + 1] + 1 : 1); if (j < H - 1) { v = Math.min(v, d[k + W] + 1); if (i < W - 1) v = Math.min(v, d[k + W + 1] + SQ2); if (i > 0) v = Math.min(v, d[k + W - 1] + SQ2); } else v = Math.min(v, 1); d[k] = v; }
    for (let k = 0; k < n; k++) d[k] *= c; yield 0;
    /* 層の入口の階段（ローカル z > 0.5）は、逃げる勇者のほかは上がらない（step30 と同じ決まり）。その行を覚えておく */
    const jUp = Math.floor((0.5 - G.z0) / c);
    /* 粗いマス（0.5m＝細かいマス2×2）：A* はこちらで。4つのうち壁からいちばん遠い細かいマスを、そのマスの代表点にする */
    const CW = Math.ceil(W / 2), CH = Math.ceil(H / 2), cn = CW * CH, cd = new Float32Array(cn), cf = new Int32Array(cn).fill(-1), cx = new Float32Array(cn), cz = new Float32Array(cn), cup = new Uint8Array(cn);
    for (let J = 0; J < CH; J++) for (let I = 0; I < CW; I++) { let best = -1, bd = 0; for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) { const i = I * 2 + di, j = J * 2 + dj; if (i >= W || j >= H) continue; const k = j * W + i; if (d[k] > bd) { bd = d[k]; best = k; } }
      const q = J * CW + I; cd[q] = bd; cf[q] = best; if (best >= 0) { const i = best % W, j = (best / W) | 0; cx[q] = G.x0 + (i + 0.5) * c; cz[q] = G.z0 + (j + 0.5) * c; cup[q] = j > jUp ? 1 : 0; } }
    return { G, W, H, c, x0: G.x0, z0: G.z0, d, jUp, CW, CH, cd, cf, cx, cz, cup, comp: new Map(),
      /* A* の作業場（毎回 new しない） */ gS: new Float32Array(cn), par: new Int32Array(cn), stamp: new Uint32Array(cn), closed: new Uint32Array(cn), gen: 1, heap: new Int32Array(cn * 8), hf: new Float32Array(cn * 8), hn: 0 };
  }
  /* 体の半径 r → 壁からの距離がいくつ要るか。人（半径0.6）は where() で歩ける所ならどこでも。大きい子ほど広い所しか通れない */
  const needOf = (nav, r) => nav.c - 0.01 + Math.max(0, r - 0.6);
  const fineAt = (nav, x, z) => { const i = Math.floor((x - nav.x0) / nav.c), j = Math.floor((z - nav.z0) / nav.c); return i < 0 || j < 0 || i >= nav.W || j >= nav.H ? -1 : j * nav.W + i; };
  /* (x, z) にその体で立てるか */
  function passAt(nav, x, z, nd, up) { const k = fineAt(nav, x, z); if (k < 0 || nav.d[k] < nd) return false; return up || ((k / nav.W) | 0) <= nav.jUp; }
  const clearAt = (nav, x, z) => { const k = fineAt(nav, x, z); return k < 0 ? 0 : nav.d[k]; };
  /* まっすぐ通れるか（体の幅ぶん。0.15mおきに見る） */
  function lineClear(nav, x0, z0, x1, z1, nd, up) { const L = Math.hypot(x1 - x0, z1 - z0), m = Math.max(1, Math.ceil(L / 0.15));
    for (let k = 0; k <= m; k++) { const t = k / m; if (!passAt(nav, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, nd, up)) return false; } return true; }
  const cPass = (nav, q, nd, up) => nav.cf[q] >= 0 && nav.cd[q] >= nd && (up || !nav.cup[q]);
  const cOf = (nav, x, z) => { const I = Math.floor((x - nav.x0) / (nav.c * 2)), J = Math.floor((z - nav.z0) / (nav.c * 2)); return I < 0 || J < 0 || I >= nav.CW || J >= nav.CH ? -1 : J * nav.CW + I; };
  /* 島の番号（その体で行き来できる所のまとまり）。体の大きさ×階段の可否ごとに1回だけ作る */
  function comp(nav, nd, up) { const key = Math.round(nd * 100) + (up ? 100000 : 0); let L = nav.comp.get(key); if (L) return L;
    const CW = nav.CW, cn = CW * nav.CH; L = new Int32Array(cn).fill(-1); let id = 0; const st = new Int32Array(cn);
    for (let s = 0; s < cn; s++) { if (L[s] >= 0 || !cPass(nav, s, nd, up)) continue; let sp = 0; st[sp++] = s; L[s] = id;
      while (sp) { const q = st[--sp], I = q % CW, J = (q / CW) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i2 = I + di, j2 = J + dj; if (i2 < 0 || j2 < 0 || i2 >= CW || j2 >= nav.CH) continue; const r = j2 * CW + i2; if (L[r] >= 0 || !cPass(nav, r, nd, up)) continue;
          if (di && dj && !(cPass(nav, J * CW + i2, nd, up) && cPass(nav, j2 * CW + I, nd, up))) continue; L[r] = id; st[sp++] = r; } } id++; }
    nav.comp.set(key, L); return L; }
  /* いちばん近い通れる粗いマス（立っている所が通れないとき・行き先が狭すぎるとき）。R は粗いマスの数 */
  function nearC(nav, x, z, nd, up, R) { const q0 = cOf(nav, x, z); if (q0 >= 0 && cPass(nav, q0, nd, up)) return q0; const I0 = Math.floor((x - nav.x0) / (nav.c * 2)), J0 = Math.floor((z - nav.z0) / (nav.c * 2)); let best = -1, bd = BIG;
    for (let r = 1; r <= R && best < 0; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const I = I0 + di, J = J0 + dj; if (I < 0 || J < 0 || I >= nav.CW || J >= nav.CH) continue; const q = J * nav.CW + I; if (!cPass(nav, q, nd, up)) continue; const dd = Math.hypot(nav.cx[q] - x, nav.cz[q] - z); if (dd < bd) { bd = dd; best = q; } }
    return best; }
  /* いちばん近い立てる点（岩の中や狭すぎる所に入ってしまったときの出口）。R は m */
  function nearest(nav, x, z, nd, up, R = 4) { if (passAt(nav, x, z, nd, up)) return [x, z]; const q = nearC(nav, x, z, nd, up, Math.ceil(R / (nav.c * 2))); return q < 0 ? null : [nav.cx[q], nav.cz[q]]; }

  /* ---------- 2) A* ---------- */
  function push(nav, q, f) { const h = nav.heap, hf = nav.hf; let i = nav.hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; h[i] = h[p]; hf[i] = hf[p]; i = p; } h[i] = q; hf[i] = f; }
  function pop(nav) { const h = nav.heap, hf = nav.hf, top = h[0], n = --nav.hn; if (n > 0) { const q = h[n], f = hf[n]; let i = 0; for (;;) { let l = i * 2 + 1; if (l >= n) break; if (l + 1 < n && hf[l + 1] < hf[l]) l++; if (hf[l] >= f) break; h[i] = h[l]; hf[i] = hf[l]; i = l; } h[i] = q; hf[i] = f; } return top; }
  /* 戻り値：[[x,z],…]（なめらかにした曲がり角の列。最後が行き先）／ null（行けない）／ undefined（このコマの計算量を使い切った。次のコマで）
     extraCost(x, z)：そのマスを通るときの追加の重さ（罠をよける など。なくてよい） */
  function path(nav, sx, sz, gx, gz, r, up, extraCost) {
    const nd = needOf(nav, r);
    /* まっすぐ通れるなら A* はいらない（体の幅で調べているので、見えているだけで突っこむのとはちがう） */
    if (!extraCost && lineClear(nav, sx, sz, gx, gz, nd, up)) { stat.direct++; return [[gx, gz]]; }
    const s = nearC(nav, sx, sz, nd, up, 4), g = nearC(nav, gx, gz, nd, up, 5); if (s < 0 || g < 0) { stat.fail++; return null; }
    const L = comp(nav, nd, up); if (L[s] !== L[g]) { stat.fail++; return null; }   /* 別の島：探すまでもなく行けない */
    if (budget <= 0) { stat.wait++; return undefined; }
    const CW = nav.CW, gS = nav.gS, par = nav.par, stamp = nav.stamp, closed = nav.closed, gen = ++nav.gen, tgx = nav.cx[g], tgz = nav.cz[g], step = nav.c * 2, cap = nav.heap.length - 1;
    const hOf = q => { const dx = Math.abs(nav.cx[q] - tgx), dz = Math.abs(nav.cz[q] - tgz); return Math.max(dx, dz) + (SQ2 - 1) * Math.min(dx, dz); };
    nav.hn = 0; stamp[s] = gen; gS[s] = 0; par[s] = -1; push(nav, s, hOf(s)); let found = false, exp = 0;
    while (nav.hn) { const q = pop(nav); if (closed[q] === gen) continue; closed[q] = gen; exp++; if (q === g) { found = true; break; }
      const I = q % CW, J = (q / CW) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i2 = I + di, j2 = J + dj; if (i2 < 0 || j2 < 0 || i2 >= CW || j2 >= nav.CH) continue; const r2 = j2 * CW + i2; if (closed[r2] === gen || !cPass(nav, r2, nd, up)) continue;
        if (di && dj && !(cPass(nav, J * CW + i2, nd, up) && cPass(nav, j2 * CW + I, nd, up))) continue;   /* 角を斜めにすり抜けない */
        /* 壁ぎわは少し高くつける：道のまん中を通る（壁をこすって走らない） */ const room = nav.cd[r2] - nd, wallC = room < 0.6 ? 0.8 * (1 - room / 0.6) : 0;
        const ng = gS[q] + step * (di && dj ? SQ2 : 1) * (1 + wallC) + (extraCost ? extraCost(nav.cx[r2], nav.cz[r2]) : 0);
        if ((stamp[r2] !== gen || ng < gS[r2]) && nav.hn < cap) { stamp[r2] = gen; gS[r2] = ng; par[r2] = q; push(nav, r2, ng + hOf(r2)); } } }
    budget -= exp; stat.astar++; stat.exp += exp; if (!found) { stat.fail++; return null; }
    const raw = []; for (let q = g; q >= 0; q = par[q]) raw.push([nav.cx[q], nav.cz[q]]); raw.reverse();
    /* 行き先そのものに立てるなら、最後は行き先（細かい位置まで） */ if (passAt(nav, gx, gz, nd, up)) raw.push([gx, gz]);
    return pull(nav, sx, sz, raw, nd, up); }
  /* ---------- 3) ひもを引く（なめらかに） ---------- */
  /* 前の曲がり角から、まっすぐ（壁から余分に 0.2m 離れて）行ける いちばん先の点まで飛ばす。
     余分の幅がとれない狭い所では、ふつうの幅で少しずつ進める */
  function pull(nav, sx, sz, raw, nd, up) { const out = []; let ax = sx, az = sz, k = 0; const wide = nd + 0.2;
    while (k < raw.length) { let j = k;
      while (j + 1 < raw.length && (lineClear(nav, ax, az, raw[j + 1][0], raw[j + 1][1], wide, up) || (j + 1 - k < 3 && lineClear(nav, ax, az, raw[j + 1][0], raw[j + 1][1], nd, up)))) j++;
      out.push(raw[j]); ax = raw[j][0]; az = raw[j][1]; k = j + 1; }
    return out; }

  /* ---------- 4) まわりをよける（速度障害物の簡易版） ---------- */
  /* me：{ x, z, vx, vz, r }、pref：行きたい速さ [vx, vz]、vmax、others：[{ x, z, vx, vz, r, rec, w }]（rec=1：相手もよける＝半分ずつ。w：よける強さ）、
     ok(x, z)：その場所に立てるか。速さの候補を何本か試し、
     「行きたい速さとのちがい」＋「ぶつかるまでの時間が短いほど大きい罰」＋「壁へ向かう罰」が いちばん小さいものを選ぶ */
  const ANG = [0, 0.3, -0.3, 0.65, -0.65, 1.05, -1.05, 1.55, -1.55, 2.2, -2.2, Math.PI], SPD = [1, 0.5];
  function avoid(me, pref, vmax, others, ok) { const pl = Math.hypot(pref[0], pref[1]); if (pl < 1e-3 || !others.length) return pref;
    const near = others.filter(o => Math.hypot(o.x - me.x, o.z - me.z) < 1.2 * vmax + o.r + me.r + 0.5); if (!near.length) return pref;
    const ux = pref[0] / pl, uz = pref[1] / pl, HZ = 1.0; let best = pref, bp = BIG;
    const tryV = (vx, vz) => { let p = Math.hypot(vx - pref[0], vz - pref[1]) / Math.max(0.3, vmax);
      for (const o of near) { const R = me.r + o.r + 0.04, px = o.x - me.x, pz = o.z - me.z, cc = px * px + pz * pz - R * R;
        /* 相手もよけるなら、ずれる量は半分ずつでよい（RVO：2v − 今の速さ − 相手の速さ） */ const wx = (o.rec ? 2 * vx - me.vx : vx) - o.vx, wz = (o.rec ? 2 * vz - me.vz : vz) - o.vz, b = px * wx + pz * wz;
        if (cc < 0) { if (b > 0) p += 4 * b / Math.max(0.3, vmax) / Math.sqrt(px * px + pz * pz + 1e-6); continue; }   /* もう重なっている：近づく向きだけ罰（離れる向きは自由） */
        const a = wx * wx + wz * wz; if (a < 1e-6 || b <= 0) continue; const disc = b * b - a * cc; if (disc <= 0) continue; const t = (b - Math.sqrt(disc)) / a; if (t < HZ) p += (o.w || 1) * 0.5 * (HZ / Math.max(0.08, t) - 1); }
      if (p >= bp) return; if ((vx || vz) && (!ok(me.x + vx * 0.25, me.z + vz * 0.25) || !ok(me.x + vx * 0.12, me.z + vz * 0.12))) p += 6; if (p < bp) { bp = p; best = [vx, vz]; } };
    for (const s of SPD) for (const an of ANG) { const c = Math.cos(an), sn = Math.sin(an), vx = (ux * c - uz * sn) * pl * s, vz = (ux * sn + uz * c) * pl * s; tryV(vx, vz); }
    tryV(0, 0); return best; }

  /* ---------- 層ごとの地図の持ち方 ---------- */
  /* Rm.G（当たり判定）が作り直されたら・層の形（G30.c）が変わったら、作り直す */
  let frameNo = 0;
  function of(Rm, opt) { if (Rm.classic || !Rm.G) return null; const ck = Rm.G30 && Rm.G30.c, N0 = Rm.nav30; if (N0 && N0.G === Rm.G && N0.ck === ck) return N0;
    let B = Rm.navB30; if (!B || B.G !== Rm.G || B.ck !== ck) B = Rm.navB30 = { G: Rm.G, ck, it: build(Rm.G, opt), ms: 0, fr: -1 };
    if (B.fr === frameNo) return null; B.fr = frameNo;   /* 1コマに1区切りだけ進める。できるまでは null（呼んだ側は前の歩き方で） */
    const clk = (typeof window !== "undefined" && window.__rnow) || (() => performance.now()), t0 = clk(), r = B.it.next(); B.ms += clk() - t0; stat.buildMax = Math.max(stat.buildMax || 0, clk() - t0);
    if (!r.done) return null; const nv = r.value; nv.ck = ck; nv.ms = B.ms; stat.build++; stat.buildMs += B.ms; Rm.nav30 = nv; Rm.navB30 = null; return nv; }

  return { of, path, avoid, passAt, lineClear, nearest, clearAt, needOf, comp, cOf, stat, inside: (nav, x, z) => fineAt(nav, x, z) >= 0,
    frame: (n = 5000) => { budget = n; frameNo++; },   /* 1コマで A* が展開してよいマスの数 */
    /* a から b へ、その体で行けるか（島の番号だけ見る。A* はしない） */
    reach: (nav, ax, az, bx, bz, r, up) => { if (fineAt(nav, ax, az) < 0 || fineAt(nav, bx, bz) < 0) return true;   /* 地図の外（層と層のあいだのトンネル）は、わからないので行けることにする（歩く側で確かめる） */ const nd = needOf(nav, r), s = nearC(nav, ax, az, nd, up, 4), g = nearC(nav, bx, bz, nd, up, 5); if (s < 0 || g < 0) return false; const L = comp(nav, nd, up); return L[s] === L[g]; } };
})();
