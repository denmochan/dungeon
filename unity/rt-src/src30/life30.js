/* life30：昼の暮らしのAI（一日の動き・仕事の手順・警報）。担当：暮らしAIのエージェント。
   fp30 の stepActs から window.__life30(R, a, dt, H) が呼ばれる。true を返すとその子のいつもの歩き（うろうろ）は止まる
   しくみ：
   ・欲求（疲れ・眠気・空腹・人恋しさ）を毎コマ少しずつ動かし、0.5〜0.9秒おきに「いまやること」を点数で選ぶ（ユーティリティAI）
   ・やることは「行く → する」の手順で進める。行くときは層の当たり（fitsM）から作った 0.5m の歩けるマスの上で道を探す（A*）
     ぶつかったら「ほかの子を障害物として道を引き直す」。その場で横に逃げる・押し出すはしない（行き詰まると同じ所でぐるぐるした）
   ・欲求は見た目のためだけ。ゲームの数値（稼ぎ・経験・けが）は読むだけで書きかえない
   ・警報（勇者が近づいたら持ち場へ）は作っていない：昼の歩く画面には勇者が出てこない（昼の偵察は2Dの夜の画面で、N.scout のあいだはここが呼ばれない） */
(function () {
  "use strict";
  const NC = 0.5;                       /* 歩けるマスの大きさ（m）。当たりの 0.25m では道探しが重い。体の半径は 0.3m 以上なので 0.5m で足りる */
  const NAVC = new WeakMap();           /* 層の当たり（R.G）→ 体の大きさごとの歩けるマス。層を作り直すと R.G が新しくなるので、古いのは自然に捨てられる */
  var ND_ON79 = true; try { const q = /[?&]nd79(?:=(\d))?/.exec(location.search); if (q) ND_ON79 = q[1] !== "0"; } catch (e) {}
  const NEED = window.__need79 = {};                      /* m.id → 欲求。部屋の作り直し（mkActs）や夜をはさんでも続くように、魔物の番号で持つ */
  const ST = { plans: 0, fails: 0, replans: 0, gaveup: 0, navs: 0, ms: 0, msMax: 0, log: [] };   /* 確かめる道具（tools/day30.js）が読む数 */
  let HH = null;                        /* fp30 から渡される道具（fitsM など）。確かめる道具からも使う */
  const now = () => performance.now();
  const hsh = n => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const angTo = (a, b) => ((b - a) % 6.2832 + 9.4248) % 6.2832 - 3.1416;
  /* 夜：勇者が来ている間と、夜が終わって結果を見ている間（fp30 の nightSync がまだ魔物を動かしている）。昼の偵察（2Dの画面）が終わった後は昼 */
  const isNight = () => typeof N !== "undefined" && !!N && !(N.scout && N.done);
  /* 暮らしAIで動かす子：魔物だけ。主・勇者・夜の近衛・ボス・罠番（keepers が罠の前に固定している）・主の間（昔の部屋の形）は今までどおり */
  const elig = (R, a) => !!(a && a.m && a.m.id != null && !a.lord && !a.hero && !a.g30 && !a.boss && !a.keep29 && !R.classic);
  const bodyR = a => Math.max(0.3, (a.H || 1.6) * 0.3);   /* fitsM と同じ体の半径 */

  /* ---------- 重い計算の配分：歩けるマス作り・道探しは 1 コマに 2 回まで（魔物が多い層で 60fps を落とさない） ---------- */
  let BUD = { t: -1, n: 0 };   /* 遠い層の計算（FAR）は別の枠を使う（下の FAR を見る） */
  const budget = () => { const t = now(); if (t - BUD.t > 12) { BUD.t = t; BUD.n = 0; BUD.f = (BUD.f || 0) + 1; } return BUD.n++ < 2; };
  const cost = (t0, k) => { const d = now() - t0; ST.ms += d; if (d > ST.msMax) ST.msMax = d; const mk = (k || "plan") + "Max"; if (d > (ST[mk] || 0)) ST[mk] = d; };

  /* ---------- 歩けるマス（体の大きさごと） ---------- */
  function navOf(R, a, H) { const G = R.G; if (!G) return null; let M = NAVC.get(G); if (!M) NAVC.set(G, M = {});
    /* 道を探すときの体は、本当より少し大きく見る（半径で約0.15m）。当たりは0.25mのマスで見ているので、壁ぎりぎりの所は「入る・入らない」が数cmごとに入れかわり、
       ぎりぎりの所に立った子が、どちらへ一歩出ても体が岩にかかって動けなくなった。少し内側を歩かせれば、本当の体はいつも入る。背の高さは切り上げてまとめる */
    const H0 = a.H || 1.6, hb = Math.ceil((H0 + (H0 < 3 ? 0.5 : 0.25)) * 5) / 5, hov = typeof DHOV25 !== "undefined" && DHOV25[a.sp] ? 1 : 0, key = hb + ":" + hov; if (M[key]) return M[key];
    /* 作るのは数コマに分ける（1コマ 24 行。全部を一度に作ると 1 万マス以上を調べて、そのコマだけ 10ms 以上かかった）。できるまでその子は立って待つ */
    let P = M["_" + key]; if (!P) { const W = Math.ceil(G.W * G.c / NC), Hn = Math.ceil(G.H * G.c / NC); P = M["_" + key] = { W, Hn, ok: new Uint8Array(W * Hn), probe: { H: hb, sp: hov ? a.sp : "_" }, j: 0 }; }
    if (!budget() || P.f === BUD.f) return null; P.f = BUD.f; const t0 = now(), W = P.W, Hn = P.Hn;
    for (const j1 = Math.min(Hn, P.j + 24); P.j < j1; P.j++) for (let i = 0; i < W; i++) P.ok[P.j * W + i] = H.fitsM(R, P.probe, G.x0 + (i + 0.5) * NC, G.z0 + (P.j + 0.5) * NC) ? 1 : 0;
    cost(t0, "nav"); if (P.j < Hn) return null; ST.navs++; delete M["_" + key];
    /* つながっている所ごとに番号をふる：行けない所（細い道の向こう・置き物で囲まれた所）へ道を探して、全部のマスを調べてしまわないように。行き先を選ぶときにも使う */
    const comp = new Int32Array(W * Hn).fill(-1), q = new Int32Array(W * Hn); let nc = 0; for (let k0 = 0; k0 < W * Hn; k0++) { if (!P.ok[k0] || comp[k0] >= 0) continue; let qh = 0, qt = 0; q[qt++] = k0; comp[k0] = nc;
      while (qh < qt) { const c = q[qh++], x = c % W, y = (c / W) | 0; if (x > 0 && P.ok[c - 1] && comp[c - 1] < 0) { comp[c - 1] = nc; q[qt++] = c - 1; } if (x < W - 1 && P.ok[c + 1] && comp[c + 1] < 0) { comp[c + 1] = nc; q[qt++] = c + 1; } if (y > 0 && P.ok[c - W] && comp[c - W] < 0) { comp[c - W] = nc; q[qt++] = c - W; } if (y < Hn - 1 && P.ok[c + W] && comp[c + W] < 0) { comp[c + W] = nc; q[qt++] = c + W; } } nc++; }
    return M[key] = { W, H: Hn, x0: G.x0, z0: G.z0, ok: P.ok, comp, probe: P.probe, g: new Float32Array(W * Hn), came: new Int32Array(W * Hn), seen: new Uint32Array(W * Hn), stamp: 0, blk: new Uint32Array(W * Hn), bst: 1 }; }
  /* その子が今いる「つながり」の番号（今のマスが歩けなければ、となりの歩けるマスの） */
  function compAt(nv, x, z) { const k = cellOf(nv, x, z); if (k < 0) return -1; if (nv.ok[k]) return nv.comp[k]; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const kk = k + dj * nv.W + di; if (kk >= 0 && kk < nv.ok.length && nv.ok[kk]) return nv.comp[kk]; } return -1; }
  const reach = (nv, a, x, z) => { const k = cellOf(nv, x, z); return k >= 0 && nv.ok[k] === 1 && nv.comp[k] === compAt(nv, a.x, a.z); };
  const cellOf = (nv, x, z) => { const i = Math.floor((x - nv.x0) / NC), j = Math.floor((z - nv.z0) / NC); return i < 0 || j < 0 || i >= nv.W || j >= nv.H ? -1 : j * nv.W + i; };
  const ccx = (nv, k) => nv.x0 + ((k % nv.W) + 0.5) * NC, ccz = (nv, k) => nv.z0 + (((k / nv.W) | 0) + 0.5) * NC;
  const walk = (nv, k) => k >= 0 && nv.ok[k] === 1 && nv.blk[k] !== nv.bst;
  /* その子の体で立てるか（歩けるマス＋本当の当たり）。置き場所を決めるときに使う */
  const stand = (R, nv, H, x, z, a) => walk(nv, cellOf(nv, x, z)) && H.fitsM(R, nv.probe, x, z) && (!a || reach(nv, a, x, z));   /* a を渡すと、その子が今いる所から歩いて行ける所だけ */

  /* ほかの子の立っている所を、道探しのときだけ「通れない」にする。
     止まっている子（行き先のない子）だけ。行き先のある子は待っていてもそのうち動くので、障害物にしない（障害物にすると、待っている子どうしで道がなくなり、みんな止まった）
     ただし、いまぶつかっている相手（extra）と、こちらを待っている子は障害物にする。半径は「ぶつかる」と見る距離（blocker と同じ）より少し大きく */
  function markOthers(R, a, nv, extra) { nv.bst++; if (nv.bst > 4e9) { nv.bst = 1; nv.blk.fill(0); } nv.obs = [];
    (R.acts || []).forEach(b => { if (b === a || b === a.pt || b.hide || b.al30 === 0) return; const L = b.l30 && b.l30.b; if (b !== extra && !(L && L.blkBy === a) && (b.walking || (L && L.go))) return;
      /* すでにその子のそばにいるときは、円を「今の距離」まで小さくする（そこから先へは近づかない道になる。円の中から出られずに止まっていた） */
      const d0 = Math.hypot(b.x - a.x, b.z - a.z), r = Math.min(0.45 + ((a.H || 1.6) + (b.H || 1.6)) * 0.22 + 0.1, d0 - 0.05), k0 = cellOf(nv, b.x, b.z); if (k0 < 0 || r <= 0) return; const n = Math.ceil(r / NC); nv.obs.push([b.x, b.z, r]);   /* 縮めた道が相手をかすめないよう、円そのものも覚えておく */
      for (let dj = -n; dj <= n; dj++) for (let di = -n; di <= n; di++) { const i = (k0 % nv.W) + di, j = ((k0 / nv.W) | 0) + dj; if (i < 0 || j < 0 || i >= nv.W || j >= nv.H) continue; const k = j * nv.W + i; if (Math.hypot(ccx(nv, k) - b.x, ccz(nv, k) - b.z) < r) nv.blk[k] = nv.bst; } });
  }
  const unmark = nv => { nv.bst++; nv.obs = null; };

  /* A*（8方向）。始まりのマスが少し壁にかかっていたら、となりの歩けるマスから始める */
  const HEAP = { k: new Int32Array(1 << 17), f: new Float32Array(1 << 17), n: 0 };
  const hpush = (k, f) => { let i = HEAP.n++; if (i >= HEAP.k.length) { HEAP.n--; return; } while (i > 0) { const p = (i - 1) >> 1; if (HEAP.f[p] <= f) break; HEAP.k[i] = HEAP.k[p]; HEAP.f[i] = HEAP.f[p]; i = p; } HEAP.k[i] = k; HEAP.f[i] = f; };
  const hpop = () => { const top = HEAP.k[0], lk = HEAP.k[--HEAP.n], lf = HEAP.f[HEAP.n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= HEAP.n) break; if (c + 1 < HEAP.n && HEAP.f[c + 1] < HEAP.f[c]) c++; if (HEAP.f[c] >= lf) break; HEAP.k[i] = HEAP.k[c]; HEAP.f[i] = HEAP.f[c]; i = c; } HEAP.k[i] = lk; HEAP.f[i] = lf; return top; };
  const DX8 = [1, -1, 0, 0, 1, 1, -1, -1], DY8 = [0, 0, 1, -1, 1, -1, 1, -1];
  /* 始まりのマス：今いる所から、その子の体のまま（当たりを見ながら）まっすぐ行ける、いちばん近い歩けるマス。
     今いるマスが「歩けない」（マスの真ん中は岩にかかるが、立っている所は入る）ときに、となりのマスへ向かって岩に歩きこんでいた */
  function startCell(R, a, nv, H, sx, sz) { const s = cellOf(nv, sx, sz); if (s < 0) return -1; let best = -1, bd = 1e9; const here = H.fitsM(R, a, sx, sz);   /* 今いる所がもう岩にかかっているときは、いちばん近い歩けるマスへ出るだけ */
    for (let rr = 0; rr <= 3 && best < 0; rr++) for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== rr) continue; const i = (s % nv.W) + di, j = ((s / nv.W) | 0) + dj; if (i < 0 || j < 0 || i >= nv.W || j >= nv.H) continue; const k = j * nv.W + i; if (!walk(nv, k)) continue;
      const x = ccx(nv, k), z = ccz(nv, k), d = Math.hypot(x - sx, z - sz); if (d >= bd) continue; let ok = true; const n = Math.ceil(d / 0.15); for (let q = 1; q <= n && ok && here; q++) ok = H.fitsM(R, a, sx + (x - sx) * q / n, sz + (z - sz) * q / n); if (ok) { bd = d; best = k; } }
    return best; }
  function astar(nv, s, gx, gz) { const g = cellOf(nv, gx, gz); if (s < 0 || g < 0 || !walk(nv, g)) return null;
    const W = nv.W, st = ++nv.stamp, gxi = g % W, gyi = (g / W) | 0; HEAP.n = 0; nv.seen[s] = st; nv.g[s] = 0; nv.came[s] = -1; hpush(s, 0); let it = 0;
    while (HEAP.n && it++ < 4000) {   /* 調べるのは4000マスまで（層の歩ける所はおよそ5000マス。ほかの子にふさがれて行けないときに、全部を調べて重くなった） */ const c = hpop(); if (c === g) { const out = []; for (let t = c; t >= 0; t = nv.came[t]) out.push(t); return out.reverse(); }
      const x = c % W, y = (c / W) | 0, gc = nv.g[c];
      for (let d = 0; d < 8; d++) { const dx = DX8[d], dy = DY8[d], nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= nv.H) continue; const k = ny * W + nx; if (!walk(nv, k)) continue;
        if (dx && dy && (!walk(nv, y * W + nx) || !walk(nv, ny * W + x))) continue;   /* 角を斜めにすり抜けない */
        const ng = gc + (dx && dy ? 1.4142 : 1); if (nv.seen[k] === st && nv.g[k] <= ng) continue; nv.seen[k] = st; nv.g[k] = ng; nv.came[k] = c;
        const hx = Math.abs(nx - gxi), hy = Math.abs(ny - gyi); hpush(k, ng + hx + hy - 0.5858 * Math.min(hx, hy)); } }
    return null; }
  /* まっすぐ行けるか：0.2m ごとに、その子の体で当たりを見る（マスの真ん中だけ見ると、角をかすめて岩にめりこんだ） */
  function clear(R, nv, H, x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.2); for (let k = 1; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (!H.fitsM(R, nv.probe, x, z)) return false; const c = cellOf(nv, x, z); if (c >= 0 && nv.blk[c] === nv.bst) return false; if (nv.obs) for (const o of nv.obs) if (Math.hypot(o[0] - x, o[1] - z) < o[2]) return false; } return true; }
  /* 道（マスの列）を、曲がり角だけの点に縮める（マスの上をカクカク歩かない） */
  function smooth(R, nv, H, cells, sx, sz, gx, gz, a) { const pts = cells.map(k => [ccx(nv, k), ccz(nv, k)]); pts[pts.length - 1] = [gx, gz]; const out = []; let px = sx, pz = sz, i = 0;
    /* 1本目：始まりのマスの真ん中までは、体のまま行けることを startCell で確かめてある。そこから先を縮める */
    if (Math.hypot(pts[0][0] - sx, pts[0][1] - sz) > 0.05 && !clear(R, nv, H, sx, sz, pts[Math.min(1, pts.length - 1)][0], pts[Math.min(1, pts.length - 1)][1])) { out.push(pts[0]); px = pts[0][0]; pz = pts[0][1]; i = 1; }
    /* 先を見るのは16マス（8m）まで：全部の組み合わせを当たりで調べると、長い道でそのコマが重くなった */
    while (i < pts.length) { let j = Math.min(pts.length - 1, i + 16); while (j > i && !clear(R, nv, H, px, pz, pts[j][0], pts[j][1])) j--; out.push(pts[j]); px = pts[j][0]; pz = pts[j][1]; i = j + 1; } return out; }

  /* ---------- 部屋ごとの手がかり（置き物・広間）。部屋を作り直すと props と G が変わるので、そのとき作り直す ---------- */
  const objR = q => q.k === "cart" ? q.w * 0.55 : Math.max(0.3, q.w * 0.35);   /* 置き物の当たりの半径（fp30 の layerGrid と同じ） */
  const hk74 = R => { try { return S.day + ":" + (S.raidNo || 0) + ":" + S.mons.filter(m => m.home === R.i).map(m => m.id + "." + m.lv + "." + (m.job19 || m.job || "") + "." + (m.role || "") + "." + (m.rest ? 1 : 0) + "." + (m.fr83 || "") + "." + (m.cell83 ? m.cell83.x + "_" + m.cell83.y : "")).join(","); } catch (e) { return ""; } };   /* m.fr83：前衛・後衛を自分で決めたら、その場で持ち場を変える（12/6 本人） */
  function ctxOf(R, H) { let C = R.l30c; if (C && C.G === R.G && C.pr === R.props) { if (HK_ON74) { const k = hk74(R); if (C.hk !== k) { C.hk = k; try { C.home = g30home(S, R.i); } catch (e) {} (R.acts || []).forEach(a => { const B = a.l30 && a.l30.b; if (B) B.home = null; }); } }   /* HK_ON74（12/3 監査）：持ち場（夜のマス）を層の形が変わるまで覚えたままで、Lv・住む子・仕事・けがが変わっても古い場所で構えていた。日・襲撃・住む子が変わったら作り直す */
      return C; } const pr = R.props || {}, G30 = R.G30;
    let HL = []; try { HL = g30halls(G30); } catch (e) {} let fac = null; try { fac = g30fac(S, R.i); } catch (e) {}
    const up = pr.up || [], fl = pr.floor || [], of = k => up.filter(q => q.k === k); let hm = {}; try { hm = g30home(S, R.i); } catch (e) {}
    const cells = []; for (let y = 1; y < G30.H - 1; y++) for (let x = 0; x < G30.W; x++) if (g30at(G30, x, y)) cells.push(H.cellW(R, [x, y]));
    C = R.l30c = { hk: HK_ON74 ? hk74(R) : "", G: R.G, pr, fac, res: new Map(), veins: pr.veins || [], carts: of("cart"), dummies: of("dummy"), racks: of("rack"), dohyo: fl.find(q => q.k === "dohyo") || null, seat: fl.find(q => q.k === "seat87") || null, slits: of("slit").concat(of("tower")), pots: of("pot"), barrels: of("barrel"), beds: fl.filter(q => q.k === "bed"),
      halls: HL.map(h => h.cells.map(c => H.cellW(R, c))), hall0: HL[0] ? H.cellW(R, [Math.round(HL[0].cx), Math.round(HL[0].cy)]) : [0, -R.CS * 3], cells, home: hm,
      ent: [0, (R.ZS || 0) - 4] };   /* ent：層の入口の方（見張りが見る向き） */
    return C; }
  /* 置き物のまわりの立ち位置：体の大きさぶん離し、歩けて、ほかの子が立っていない所。近い順 */
  function spotAround(R, a, B, C, nv, H, ox, oz, rad, key) { let best = null, bd = 1e9;
    for (let ring = 0; ring < 4 && !best; ring++) for (let k = 0; k < 16; k++) { const an = k / 16 * 6.2832, d = rad + ring * 0.3, x = ox + Math.cos(an) * d, z = oz + Math.sin(an) * d, sk = key + ":" + k + ":" + ring, who = C.res.get(sk);
      if (who && who !== a && who.l30 && who.l30.b && who.l30.b.rk === sk) continue; if (badSpot(B, sk) || !stand(R, nv, H, x, z, a) || !sepStill(R, a, x, z)) continue;
      const dd = Math.hypot(x - a.x, z - a.z); if (dd < bd) { bd = dd; best = { x, z, key: sk, lx: ox, lz: oz }; } }
    return best; }
  /* 止まっている（または行き先が決まっている）ほかの子と重ならないか。行き先のある子は、行き先で見る */
  const sepStill = (R, a, x, z) => (R.acts || []).every(b => { if (b === a || b.hide || b.al30 === 0) return true; const g = b.l30 && b.l30.b && b.l30.b.go; if (b.walking && !g) return true; const bx = g ? g.x : b.x, bz = g ? g.z : b.z;
    return Math.hypot(bx - x, bz - z) >= 0.45 + ((a.H || 1.6) + (b.H || 1.6)) * 0.22; });
  const badSpot = (B, k) => B.bad[k] && B.bad[k] > now();
  const reserve = (C, B, a, k) => { if (B.rk && C.res.get(B.rk) === a) C.res.delete(B.rk); B.rk = k || null; if (k) C.res.set(k, a); };
  /* 広間の中の、歩ける点（散歩・見回り）。far：今いる所からこれ以上離れた点（同じ所をうろうろしない） */
  function hallPoint(R, a, C, nv, H, salt, far) { const L = C.halls.length ? C.halls[(salt >> 3) % C.halls.length] : C.cells; if (!L || !L.length) return null;
    for (let t = 0; t < 14; t++) { const p = L[(salt * 7 + t * 13) % L.length], x = p[0] + (hsh(salt + t) - 0.5) * R.CS * 0.7, z = p[1] + (hsh(salt * 3 + t) - 0.5) * R.CS * 0.7;
      if (far && Math.hypot(x - a.x, z - a.z) < far && t < 10) continue; if (stand(R, nv, H, x, z, a) && sepStill(R, a, x, z)) return { x, z }; } return null; }

  /* ---------- しゃべる（文字の吹き出し）：E 11/29 ----------
     前は ♪ しか出せなかった。fp30 の H.pop（POPS30）で短い文字を出す。H.pop は見ている層（curRoom）でしか出さない。
     出しすぎない：1体は7秒あける・同じ層で同時に2つまで（吹き出しは1.5秒出る）・層全体でも0.7秒はあける。主から24m以上離れた子は出さない（遠すぎて誰の声か分からない）
     言い方は種族の系統（fam）と性格（quirk）で少し変える。表にない組み合わせは「ふつう」の言い方 */
  const SAY = {
    eat:   { _: ["うまい！", "もぐもぐ", "ごちそうさま"], slime: ["ぷるん♪", "とろける〜"], undead: ["…味がしない", "骨にしみる"], beast: ["ガツガツ", "肉だ！"], dragon: ["悪くない", "足りぬ"], demon: ["ケケ、うまい"], lazy: ["ねむくなる…"], hot: ["力がわく！"] },
    eatlow:{ _: ["足りない…", "もう少し食べたい…"], beast: ["グルル…足りねぇ"], undead: ["…まだ足りぬ"], slime: ["ぷしゅ…"] },   /* 監査（昼14）：食料不足（S.hungry）のときの食べ終わり */
    hungry:{ _: ["腹へった…", "ごはん…"], beast: ["グルル…腹へった"], undead: ["…何か食べよう"] },
    sleep: { _: ["ふぁ〜", "おやすみ"], lazy: ["やっと寝れる…", "zzz"], slime: ["ぷしゅ〜"], undead: ["…眠る"], hot: ["明日もやるぞ…"] },
    hurt:  { _: ["いてて…", "しばらく休む"], hot: ["くそっ、早く治れ"], undead: ["…骨が"] },
    dig:   { _: ["掘れた！", "よいしょ", "ふう"], hot: ["まだまだ！"], lazy: ["もう休みたい…"], beast: ["ガリガリ"], matter: ["ゴゴゴ"], slime: ["ぷにっ"] },
    gem:   { _: ["💎 いい石！", "💎 光ってる！"], lucky: ["💎 やっぱりね！"] },
    haul:  { _: ["どっこいしょ", "運んだ！"], lazy: ["重い…"] },
    win:   { _: ["一本！", "もらった！"], hot: ["どうだ！"], brave: ["まだやるか？"], dragon: ["当然だ"], beast: ["ガウッ！"] },
    lose:  { _: ["まいった…", "次は負けん"], lazy: ["いたた…"], hot: ["もう一回！"], undead: ["…カタカタ"] },
    swing: { _: ["えいっ！", "やあっ！"], hot: ["うおお！"], lazy: ["えい…"], beast: ["ガアッ！"] },
    chat:  { _: ["よう！", "勇者こわいね", "主さま元気かな", "今日も掘る？"], hot: ["燃えてるか！"], lazy: ["ねむい…"], lucky: ["いいことあった♪"], brave: ["勇者なんか平気さ"], slime: ["ぷるぷる？"], undead: ["…カタカタ"], beast: ["ガウ？"], demon: ["ケケケ"] },
    reply: { _: ["だね", "ほんとそれ", "へえ〜"], hot: ["おう！"], lazy: ["うん…"], slime: ["ぷる！"], undead: ["…うむ"], beast: ["ガウ！"] },
    pal:   { _: ["相棒！", "また話そ♪"] },
    greet: { _: ["主さま！"], lazy: ["あ、主さま…"], hot: ["主さま、見てて！"], undead: ["…主さま"], beast: ["ガウ！"] },
    watch: { _: ["異常なし", "…来ないな"], brave: ["かかってこい"] },
    rest:  { _: ["ふう…", "ひと休み"], hot: ["すぐ戻る！"], lazy: ["もう動けない…"], slime: ["ぷへ〜"], undead: ["…カタ"] },
    night: { _: ["夜はおれの時間", "夜は目がさえる"], undead: ["…夜だ"] },
    ready: { _: ["今夜、来るぞ", "持ち場につけ", "来るなら来い"], hot: ["早く来い！"], lazy: ["…来るのか"], slime: ["ぷる…（構え）"], undead: ["…カタ（構え）"] },
  };
  const voiceOf = m => { let f = null; try { f = MON[m.sp] && MON[m.sp].fam; } catch (e) {} return [m.quirk, f]; };   /* 性格を先に見る（同じ種族でも子ごとに言い方が変わる） */
  function lineOf(kind, m, salt) { const T = SAY[kind]; if (!T) return null; const [q, f] = voiceOf(m), L = (q && T[q] && hsh(salt * 5 + 1) < 0.6 ? T[q] : null) || (f && T[f] && hsh(salt * 5 + 2) < 0.7 ? T[f] : null) || T._; return L[Math.floor(hsh(salt * 7 + 3) * L.length)]; }
  /* 出せたら true。force：返事など、1体の間あけを見ない（層の2つまでは守る） */
  function say(R, a, B, H, kind, force, col) { ST.sayTry = (ST.sayTry || 0) + 1; if (!H || !H.pop || R.i !== H.cur()) { ST.sayOff = (ST.sayOff || 0) + 1; return false; } const t = now();
    if (!force && B.sayT && t - B.sayT < 7000) { ST.sayDrop = (ST.sayDrop || 0) + 1; return false; }
    const L = R.l30say || (R.l30say = []); while (L.length && t - L[0] > 1600) L.shift(); if (L.length >= 2 || (L.length && t - L[L.length - 1] < 700)) { ST.sayDrop = (ST.sayDrop || 0) + 1; return false; }
    try { const P = H.player(); if (Math.hypot(P.x - a.x, P.z - (R.Z + a.z)) > 24) { ST.sayFar = (ST.sayFar || 0) + 1; return false; } } catch (e) {}
    const txt = typeof kind === "string" && SAY[kind] ? lineOf(kind, a.m, B.seed++) : kind; if (!txt) return false;
    L.push(t); B.sayT = t; a.nt = 0; try { H.pop(R, a, txt, col); } catch (e) { return false; }
    ST.say = (ST.say || 0) + 1; const K = ST.sayK || (ST.sayK = {}); K[SAY[kind] ? kind : "txt"] = (K[SAY[kind] ? kind : "txt"] || 0) + 1; const G = ST.sayLog || (ST.sayLog = []); G.push([Math.round(t), R.i, a.m.id, a.m.nick, txt]); if (G.length > 400) G.shift(); return true; }
  /* 少しあとで言う（返事・負けた側のひとこと）。tickOne で見る */
  const sayLater = (B, kind, ms) => { B.sayQ = { t: now() + ms, kind }; };

  /* ---------- 欲求（見た目のためだけ） ---------- */
  /* 襲撃の夜が明けたら、欲求を番号から散らし直す（そろったまま朝を迎えない）。日と襲撃の回で1回だけ */
  let nd79k = null; const nd79 = () => { if (!ND_ON79 || typeof S === "undefined" || !S) return; const k = S.day + ":" + (S.raidNo || 0); if (nd79k === null) { nd79k = k; return; } if (k === nd79k) return; const raided = String(nd79k).split(":")[1] !== String(S.raidNo || 0); nd79k = k; if (raided) Object.keys(NEED).forEach(id => { delete NEED[id]; }); };
  function needOf(m) { let n = NEED[m.id]; if (!n) { const r = k => hsh(m.id * 7 + k); n = NEED[m.id] = { fat: r(1) * 0.45, slp: r(2) * 0.45, hun: r(3) * 0.4 + (S.hungry ? 0.35 : 0), soc: r(4) * 0.6 }; } return n; }   /* 最初は番号から散らす（全員そろって同時に休むと、学校の休み時間に見えた） */
  /* 体と性格からの係数：持（持久力）が高いほど疲れにくい・走で歩く速さ・のんびりは眠く、熱血は働きたがる。レベルが上がると少し疲れにくい。部屋が好きなら働きたがる（moodOf） */
  function traitOf(m) { const b = (typeof BODY30V2 !== "undefined" && BODY30V2[m.sp]) || [1, 1, 1, 1, 1, 1, 1, 1], q = m.quirk; let mood = 0; try { mood = moodOf(S, m) || 0; } catch (e) {}
    return { fat: (q === "lazy" ? 1.3 : q === "sturdy" ? 0.85 : q === "hot" ? 1.1 : 1) / Math.max(0.6, Math.min(1.8, b[5])) * (1 - Math.min(0.3, (m.lv || 1) * 0.015)), slp: q === "lazy" ? 1.5 : 1, hun: S.hungry ? 2 : 1, soc: q === "lucky" || q === "brave" ? 1.25 : 1,
      spd: Math.max(0.8, Math.min(1.2, 0.85 + 0.15 * b[0])) * (q === "quick" ? 1.1 : 1), dur: q === "quick" ? 0.8 : q === "lazy" ? 1.2 : 1, work: (q === "hot" ? 0.1 : q === "lazy" ? -0.1 : 0) + 0.04 * Math.max(-2, Math.min(3, mood)), patrol: q === "brave" || q === "hot" ? 0.08 : 0 }; }
  /* 仕事：fp30 の mkActs と同じ決め方（けがで休んでいる子は寝る）。施設のない子は「構え」＝見回り */
  function jobOf(R, m) { try { if (typeof restLeft7 === "function" && restLeft7(S, m)) return "hurt"; } catch (e) {} let j = null; try { j = jobOf12(S, m); } catch (e) {} return j === "bed" ? "hurt" : j || "guard"; }

  /* ---------- 歩く ---------- */
  /* (x, z) へ行く道を引く。"ok" / "fail"（道がない）/ "wait"（このコマは重い計算の枠がない） */
  function plan(R, a, B, nv, H, x, z, extra) { if (!budget()) return "wait"; const t0 = now(); markOthers(R, a, nv, extra); const s0 = startCell(R, a, nv, H, a.x, a.z), gk = cellOf(nv, x, z), cells = s0 < 0 || gk < 0 || nv.comp[s0] !== nv.comp[gk] ? null : astar(nv, s0, x, z); ST.plans++;
    if (!cells) { ST.fails++; const why = s0 < 0 ? "f_start" : gk < 0 || nv.comp[s0] !== nv.comp[gk] ? "f_comp" : !walk(nv, gk) ? "f_goal" : "f_search"; ST[why] = (ST[why] || 0) + 1; unmark(nv); cost(t0); return "fail"; } const wps = smooth(R, nv, H, cells, a.x, a.z, x, z, a); unmark(nv); cost(t0);
    let len = 0; for (let i = 0; i < wps.length; i++) len += Math.hypot(wps[i][0] - (i ? wps[i - 1][0] : a.x), wps[i][1] - (i ? wps[i - 1][1] : a.z));
    const same = B.go && B.go.x === x && B.go.z === z; B.go = { x, z, wps, wi: 0, best: len, bt: now(), blkT: 0, rp: same ? B.go.rp : 0 }; a.tx = x; a.tz = z; return "ok"; }
  /* 引き直し。7回目でやめる（同じ所で行ったり来たりを続けない） */
  /* 引き直し。"ok" / "wait" / "nopath"（ぶつかった相手をよけて行く道がない：今の道は残す）/ "fail"（7回目：あきらめる。同じ所で行ったり来たりを続けない） */
  function replan(R, a, B, nv, H, extra, why) { ST["rp_" + (why || "blk")] = (ST["rp_" + (why || "blk")] || 0) + 1; const g = B.go; const r = plan(R, a, B, nv, H, g.x, g.z, extra); if (r === "wait") return "wait"; ST.replans++;
    if (r === "fail" && extra) return "nopath";
    if (r === "fail" || ++B.go.rp > 6) { giveUp(a, B, r, extra); return "fail"; } return "ok"; }
  const giveUp = (a, B, r, extra) => { const g = B.go || {}; ST.gaveup++; ST.log.push([Math.round(now() / 100) / 10, a.m.nick, B.act, B.st && B.st.ph, r, extra ? extra.m && extra.m.nick : "-", +a.x.toFixed(1), +a.z.toFixed(1), +(g.x || 0).toFixed(1), +(g.z || 0).toFixed(1)].join(" ")); if (ST.log.length > 40) ST.log.shift(); B.go = null; };
  /* よける：y が other の道（pts）から体ひとつ以上離れた、近くの空いた所へ寄る。細い所で向かい合ったとき・道のまん中で立ち止まっている子がいるときに、片方がわきへ寄る
     （ぶつかったら回りこむ・押し出すのではなく、相手の通る道を見て、そこからどく） */
  function yieldFor(R, y, other, pts) { const yb = y.l30 && y.l30.b; if (!yb || !HH || y.pt) return false; if (yb.yd && yb.yd.until > now()) return true; if (yb.act === "chat" && yb.st && yb.st.ph === "talk") return false;
    const nv = navOf(R, y, HH); if (!nv) return false; const need = 0.45 + ((y.H || 1.6) + (other.H || 1.6)) * 0.22 + 0.3, P = [[other.x, other.z]].concat(pts || []);
    const dseg = (x, z) => { let m = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz || 1e-6, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); m = Math.min(m, Math.hypot(ax + vx * t - x, az + vz * t - z)); } return P.length > 1 ? m : Math.hypot(P[0][0] - x, P[0][1] - z); };
    for (const d of [1.0, 1.5, 2.1, 2.8, 3.6, 4.5]) for (let k = 0; k < 16; k++) { const an = k / 16 * 6.2832 + (y.m.id % 5) * 0.2, x = y.x + Math.cos(an) * d, z = y.z + Math.sin(an) * d;
      if (dseg(x, z) < need || !stand(R, nv, HH, x, z, y) || !sepStill(R, y, x, z) || !clear(R, nv, HH, y.x, y.z, x, z)) continue; yb.yd = { x, z, other, until: now() + 8000, hold: 0 }; yb.go = null; ST.yields = (ST.yields || 0) + 1; return true; }
    return false; }
  /* 1コマ歩く。"arrived" / "moving" / "fail" */
  function stepGo(R, a, B, nv, H, dt) { const g = B.go; if (!g) return "arrived"; const wp = g.wps[g.wi]; if (!wp) { B.go = null; a.walking = false; return "arrived"; }
    const dx = wp[0] - a.x, dz = wp[1] - a.z, L = Math.hypot(dx, dz);
    if (L < 0.03) { g.wi++; if (g.wi >= g.wps.length) { B.go = null; a.walking = false; return "arrived"; } return "moving"; }
    const sp = 2.2 * Math.sqrt(a.mult || 1) * B.tr.spd * (B.job === "hurt" ? 0.7 : 1), s = Math.min(L, sp * dt), nx = a.x + dx / L * s, nz = a.z + dz / L * s;
    /* 前にいる子：止まっている子なら、その子をよけて道を引き直す。歩いている子なら少し待つ。向かい合ったら番号の小さい方が引き直す */
    const b = blocker(R, a, nx, nz); B.blkBy = b || null;
    if (b) { a.walking = false; g.blkT += dt; const bb = b.l30 && b.l30.b, still = !b.walking && !(bb && bb.go), faceOff = bb && bb.blkBy === a;
      if ((still && g.blkT > 0.15) || (faceOff && a.m.id < b.m.id && g.blkT > 0.15) || g.blkT > 1.2) { const r = replan(R, a, B, nv, H, b); if (r === "fail") return "fail"; if (r === "ok") B.go.blkT = 0;
        if (r === "nopath") { /* よけて行けない：止まっている相手ならわきへ寄ってもらう。向かい合って歩いているなら、こちらが相手の道からどく（だめなら相手に頼む） */
          const mine = [[a.x, a.z]].concat(g.wps.slice(g.wi)), theirs = bb && bb.go ? [[b.x, b.z]].concat(bb.go.wps.slice(bb.go.wi)) : [];
          const ok = still ? yieldFor(R, b, a, mine) : (yieldFor(R, a, b, theirs) || yieldFor(R, b, a, mine)); g.yw = (g.yw || 0) + 1; if (!ok || g.yw > 4) { giveUp(a, B, "noyield", b); return "fail"; } g.blkT = -1.0; } }
      return "moving"; }
    if (!H.fitsM(R, a, nx, nz) && H.fitsM(R, a, a.x, a.z)) { a.walking = false; return replan(R, a, B, nv, H, null, "fit") === "fail" ? "fail" : "moving"; }   /* マスは通れても、体の当たりが角にかかった：道を引き直す（壁に向かって足ぶみしない） */
    a.x = nx; a.z = nz; a.dist = (a.dist || 0) + s; a.walking = true; a.mode = "idle"; a.look = null; turn(a, Math.atan2(dx, dz), dt, 16); g.blkT = 0;
    /* 進んでいるか：残りの道のりが3秒縮まらなければ引き直す */ let rem = L; for (let i = g.wi + 1; i < g.wps.length; i++) rem += Math.hypot(g.wps[i][0] - g.wps[i - 1][0], g.wps[i][1] - g.wps[i - 1][1]);
    if (rem < g.best - 0.3) { g.best = rem; g.bt = now(); } else if (now() - g.bt > 3000) { g.bt = now(); if (replan(R, a, B, nv, H, null, "prog") === "fail") return "fail"; }
    return "moving"; }
  /* 前をふさぐ子：「ぶつかる」と見る距離（fp30 の sepOK と同じ）の中で、その子に向かって進むとき。
     横に並んで同じ向きに歩く・すれちがうときの、ほんの少し近づくだけの動きは通す（二人とも「相手がじゃま」で止まり、並んだまま動けなくなった）。
     ただし 0.85 倍より近くには、どんな向きでも寄らない */
  const blocker = (R, a, nx, nz) => { const s = Math.hypot(nx - a.x, nz - a.z) || 1e-6; for (const b of R.acts || []) { if (b === a || b === a.pt || b.hide || b.al30 === 0) continue; const need = 0.45 + ((a.H || 1.6) + (b.H || 1.6)) * 0.22, d1 = Math.hypot(b.x - nx, b.z - nz); if (d1 >= need) continue; const d0 = Math.hypot(b.x - a.x, b.z - a.z);
      if (d1 < d0 - 1e-4 && (d0 - d1 > s * 0.35 || d1 < need * 0.85)) return b; } return null; };
  const turn = (a, to, dt, k) => { a.r = (a.r || 0) + angTo(a.r || 0, to) * Math.min(1, dt * k); };
  const face = (a, x, z, dt) => turn(a, Math.atan2(x - a.x, z - a.z), dt, 6);
  const pose = (a, mode, lx, lz) => { a.walking = false; a.mode = mode; a.look = lx == null ? null : [lx, lz]; };
  /* 行き先へ（道がなければ引く）。"arrived" / "moving" / "fail" */
  function goStep(R, a, B, nv, H, dt, x, z) { if (!B.go && Math.hypot(x - a.x, z - a.z) < 0.08) return "arrived"; if (!B.go || B.go.x !== x || B.go.z !== z) { const r = plan(R, a, B, nv, H, x, z); if (r === "wait") { a.walking = false; return "moving"; } if (r === "fail") { B.fail = now(); return "fail"; } }
    const r = stepGo(R, a, B, nv, H, dt); if (r === "fail") B.fail = now(); return r; }

  /* ---------- やること ---------- */
  /* それぞれ：score（点数。-1 はできない）・start（行き先を決める）・tick（毎コマ。"done" で終わり） */
  var FORM_ON55 = true; try { const q = /[?&]form55(?:=(\d))?/.exec(location.search); if (q) FORM_ON55 = q[1] !== "0"; } catch (e) {}
  var HK_ON74 = true; try { const q = /[?&]hk74c(?:=(\d))?/.exec(location.search); if (q) HK_ON74 = q[1] !== "0"; } catch (e) {}
  const ACT = {};
  /* 仕事：仕事ごとの手順は下の WORK */
  ACT.work = { score: (B, n) => B.job === "guard" || B.job === "hurt" ? -1 : 0.8 + B.tr.work - 0.75 * n.fat - 0.6 * Math.max(0, n.slp - 0.55) - 0.5 * Math.max(0, n.hun - 0.7),
    start: (R, a, B) => { B.st = { ph: "pick", t: 0, n: 0 }; },
    tick: (R, a, B, C, nv, H, dt) => (WORK[B.job] || WORK.guard)(R, a, B, C, nv, H, dt) };
  /* 見回り：施設のない子（夜、一番前で戦う子）。広間をまわって、入口の方を見る */
  ACT.patrol = { score: (B, n) => B.job !== "guard" ? -1 : 0.55 + B.tr.patrol - 0.6 * n.fat - 0.4 * Math.max(0, n.slp - 0.6) - 0.5 * Math.max(0, n.hun - 0.7),
    start: (R, a, B) => { B.st = { ph: "pick", t: 0, n: 0 }; }, tick: (R, a, B, C, nv, H, dt) => WORK.guard(R, a, B, C, nv, H, dt) };
  /* 休む：自分の場所で一息（座る絵はないので、立ったまま広間の方を見る） */
  ACT.rest = { score: (B, n) => B.job === "hurt" ? -1 : 0.1 + 0.9 * n.fat * n.fat,
    start: (R, a, B, C, nv, H) => { const p = homeSpot(R, a, B, C, nv, H); B.st = { ph: "go", t: 0, x: p.x, z: p.z, dur: (7 + hsh(B.seed++) * 6) * B.tr.dur }; },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") return "done"; if (r !== "arrived") return; s.ph = "do"; if (B.n.fat > 0.5 && hsh(B.seed++) < 0.35) say(R, a, B, H, "rest"); }   /* 疲れて休むときにひとこと */
      pose(a, "idle"); face(a, C.hall0[0], C.hall0[1], dt); B.n.fat = Math.max(0, B.n.fat - dt / 12); s.t += dt; if (s.t > s.dur) return "done"; } };
  /* 寝る：寝床があれば寝床で、なければ自分の場所で。けがの子はずっと寝ていて、ときどき起きて部屋を見る */
  ACT.sleep = { score: (B, n) => B.job === "hurt" ? 5 : 1.3 * Math.max(0, n.slp - 0.5) + 0.25 * Math.max(0, n.fat - 0.6),
    start: (R, a, B, C, nv, H) => { let p = null; const bs = C.beds.slice().sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z));
      { const D = dorms86(R, a); for (const q of D) { p = spotAround(R, a, B, C, nv, H, q.x, q.z, q.r, "dorm" + q.id); if (p) break; } if (p) { if (QN30() && Math.hypot(p.x - a.x, p.z - a.z) > 4) p = { x: a.x, z: a.z, key: "nap" + a.m.id }; reserve(C, B, a, p.key); B.st = { ph: "go", t: 0, x: p.x, z: p.z, dur: (16 + hsh(B.seed++) * 14) * B.tr.dur, wk: 30 + hsh(B.seed++) * 25, dorm: 1 }; return; } }   /* 12/12 宿舎のある種族は、自分の宿舎のそばで寝る */
      for (const q of bs) { p = spotAround(R, a, B, C, nv, H, q.x, q.z, 0, "bed" + Math.round(q.x * 10) + "_" + Math.round(q.z * 10)); if (p && Math.hypot(p.x - q.x, p.z - q.z) < 1.2) break; p = null; }
      if (!p) p = homeSpot(R, a, B, C, nv, H);
      /* 静かな夜は8秒しかない：寝床が遠ければ、その場で丸くなる（寝床まで歩いて着いたら朝、では眠って見えなかった） */
      if (QN30() && Math.hypot(p.x - a.x, p.z - a.z) > 4) p = { x: a.x, z: a.z, key: "nap" + a.m.id };
      reserve(C, B, a, p.key); B.st = { ph: "go", t: 0, x: p.x, z: p.z, dur: (16 + hsh(B.seed++) * 14) * B.tr.dur, wk: 30 + hsh(B.seed++) * 25 }; },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") s.ph = "do"; else if (r !== "arrived") return; s.ph = "do"; if (hsh(B.seed++) < 0.55) say(R, a, B, H, B.job === "hurt" ? "hurt" : "sleep"); }   /* 横になるときにひとこと */
      s.t += dt; B.n.slp = Math.max(0, B.n.slp - dt / 16); B.n.fat = Math.max(0, B.n.fat - dt / 10);
      if (B.job === "hurt") { if (s.t % s.wk > s.wk - 3.5) { pose(a, "idle"); face(a, C.hall0[0], C.hall0[1], dt); } else pose(a, "sleep"); return; }   /* けが：寝たまま。30〜55秒に一度、少し起きて部屋を見る */
      pose(a, "sleep"); if (s.t > s.dur && B.n.slp < 0.2) return "done"; } };
  /* 食べる：鍋（台所）か樽のそばで。食べる絵はないので、樽の方を向いて立つ。食べ終わったら ♪ */
  ACT.eat = { score: (B, n, R) => (ND_ON79 && B.nf79 && B.nf79 === R) ? -1 : n.hun < 0.45 ? -1 : 1.2 * (n.hun - 0.3),
    start: (R, a, B, C, nv, H) => { const L = C.pots.concat(C.barrels).sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z)); let p = null;
      for (const q of L) { p = spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.3, "food" + Math.round(q.x * 10) + "_" + Math.round(q.z * 10)); if (p) break; }
      if (!p && ND_ON79 && !L.length) { B.nf79 = R; B.st = { ph: "do", t: 0, x: a.x, z: a.z, lx: C.hall0[0], lz: C.hall0[1], dur: 0.2, nf: 1 }; if (hsh(B.seed++) < 0.5) say(R, a, B, H, "hungry"); return; }   /* 監査（昼14）：鍋も樽もない層では食べない（前は何もない方を向いて「うまい！」と言っていた）。この層にいる間は「食べる」を選ばない */
      if (!p) { const h = homeSpot(R, a, B, C, nv, H); p = { x: h.x, z: h.z, lx: C.hall0[0], lz: C.hall0[1] }; } reserve(C, B, a, p.key); B.st = { ph: "go", t: 0, x: p.x, z: p.z, lx: p.lx, lz: p.lz, dur: (6 + hsh(B.seed++) * 4) * B.tr.dur };
      if (B.n.hun > 0.8 && hsh(B.seed++) < 0.6) say(R, a, B, H, "hungry"); },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") return "done"; if (r !== "arrived") return; s.ph = "do"; }
      pose(a, "idle"); face(a, s.lx, s.lz, dt); s.t += dt; B.n.hun = Math.max(0, B.n.hun - dt / 5); if (s.t > s.dur) { if (s.nf) return "done"; if (!(hsh(B.seed++) < 0.7 && say(R, a, B, H, ND_ON79 && S.hungry ? "eatlow" : "eat"))) a.nt = now(); return "done"; } } };   /* 食べ終わり：ひとこと（出せないときは ♪） */
  /* しゃべる：相手のそばまで歩いて、向かい合う。交互に ♪ を出す（文字の吹き出し POPS30 は fp30 の中だけにあって、ここからは出せない） */
  ACT.chat = { score: (B, n, R, a) => { if (n.soc < 0.45 || B.job === "hurt") return -1; const p = partner(R, a, B); B.cand = p; return p ? 0.95 * (n.soc - 0.25) + (p.good ? 0.1 : 0) : -1; },   /* p.good：仲がいい（話しはじめに「相棒！」） */
    start: (R, a, B, C, nv, H) => { const p = B.cand && B.cand.b, pb = p && p.l30 && p.l30.b; if (!pb) { B.st = { ph: "end" }; return; }
      endAct(R, p, pb, C); pb.act = "chat"; pb.st = { ph: "wait", t: 0, who: a, dur: 99 }; pb.until = now() + 20000; B.until = now() + 20000;   /* 相手は立ち止まって、こちらを向いて待つ */
      B.st = { ph: "go", t: 0, who: p, dur: (5 + hsh(B.seed++) * 4) * B.tr.dur, nt: 0, good: !!(B.cand && B.cand.good) }; },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "end") return "done"; const p = s.who, pb = p && p.l30 && p.l30.b; if (!pb || pb.act !== "chat" || !pb.st || pb.st.who !== a || p.hide) return "done";
      if (s.ph === "wait") { pose(a, "idle"); face(a, p.x, p.z, dt); s.t += dt; if (s.t > 16) return "done"; return; }   /* 話しかけられた側：相手が来るまで待つ */
      if (s.ph === "go") { const gap = 0.9 + ((a.H || 1.6) + (p.H || 1.6)) * 0.3; if (s.x == null || Math.hypot(s.px - p.x, s.pz - p.z) > 0.5) { const sp = spotAround(R, a, B, C, nv, H, p.x, p.z, gap, "chat" + p.m.id); if (!sp) return "done"; s.x = sp.x; s.z = sp.z; s.px = p.x; s.pz = p.z; B.go = null; }
        const r = goStep(R, a, B, nv, H, dt, s.x, s.z); s.t += dt; if (r === "fail" || s.t > 14) return "done"; if (r !== "arrived") return; s.ph = "talk"; s.t = 0; pb.st.ph = "talk"; pb.st.t = 0; pb.st.nt = 0.9; pb.st.dur = s.dur + 2; s.nt = 0;
        if (say(R, a, B, H, s.good && hsh(B.seed++) < 0.5 ? "pal" : "chat", true)) { s.nt = 2.2; pb.st.nt = 2.6; sayLater(pb, "reply", 1300); } }   /* 話しはじめは文字で、相手が返事。そのあとは ♪ を交互に */
      /* 向かい合って話す：♪ を交互に */ pose(a, "idle"); face(a, p.x, p.z, dt); s.t += dt; B.n.soc = Math.max(0, B.n.soc - dt / 6); s.nt -= dt; if (s.nt <= 0) { a.nt = now(); s.nt = 1.6 + hsh(B.seed++) * 1.4; }
      if (s.t > s.dur) return "done"; } };
  /* 散歩：することがない子が、広間をぶらつく（今いる所から4m以上離れた点を選ぶ） */
  ACT.stroll = { score: (B) => B.job === "hurt" ? -1 : 0.18,
    start: (R, a, B, C, nv, H) => { const p = hallPoint(R, a, C, nv, H, (B.seed++ * 31 + a.m.id) | 0, 4); B.st = p ? { ph: "go", t: 0, x: p.x, z: p.z, dur: 2 + hsh(B.seed++) * 3 } : { ph: "end" }; },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "end") return "done"; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") return "done"; if (r !== "arrived") return; s.ph = "do"; s.r0 = a.r; }
      pose(a, "idle"); s.t += dt; turn(a, s.r0 + Math.sin(s.t * 1.3) * 0.9, dt, 3); if (s.t > s.dur) return "done"; } };   /* 立ち止まって、あたりを見まわす */

  /* FORM_ON55（本人 12/1「今夜来るって分かってるのに毎回とぼとぼ歩いてる。戦闘前夜は隊列を組ましたい」）：
     襲撃の日（daysToRaid9＝0）の昼は、けがの子をのぞいて全員が夜の持ち場（夜の計算と同じマス g30home）へ行き、入口の方を向いて構えて待つ。
     夜が始まった瞬間の体の位置が計算の位置とそろうので、にらみ合い（体が離れた所にいて戦いが始まらない）も起きにくくなる。?form55=0 で前のまま */
  const RAID55 = () => { try { return FORM_ON55 && typeof daysToRaid9 === "function" && S && !S.ended && daysToRaid9(S) === 0 && !(typeof N !== "undefined" && N); } catch (e) { return false; } };
  ACT.ready = { score: (B) => B.job === "hurt" || !RAID55() ? -1 : 20,
    start: (R, a, B, C, nv, H) => { const p = homeSpot(R, a, B, C, nv, H); B.st = { ph: "go", t: 0, x: p.x, z: p.z }; },
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (!RAID55()) return "done"; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") s.ph = "do"; else if (r !== "arrived") return; s.ph = "do"; if (hsh(B.seed++) < 0.4) say(R, a, B, H, "ready"); }
      pose(a, "idle"); if (OF_ON80 && C.ent) face(a, C.ent[0], C.ent[1], dt); else face(a, a.x, Math.min(0, a.z + 6), dt); s.t += dt; } };   /* 12/4 監査（昼13）：真上でなく入口の方を向く（横に離れた子が壁を向いていた） */   /* 入口（層の上の端 z=0）の方を向いて構える */

  /* ---------- 仕事ごとの手順 ---------- */
  const WORK = {};
  const tire = (B, dt, k) => { B.n.fat = Math.min(1, B.n.fat + dt / 75 * k * B.tr.fat); };
  /* 採掘：鉱脈の前まで歩いて掘る → 掘った石をトロッコまで運んで置く → また鉱脈へ（さっきと別の鉱脈を選びやすい） */
  WORK.mine = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 1.2);
    if (s.ph === "pick") { if (!C.veins.length) { s.ph = "gnaw"; return; } const taken = i => { const w = C.res.get("vein" + i); return w && w !== a && w.l30 && w.l30.b && w.l30.b.rk === "vein" + i; };
      const VS = C.veins.map((v, i) => ({ v, i })).filter(o => !taken(o.i) && !badSpot(B, "vein" + o.i)).sort((p, q) => (p.i === s.lastV) - (q.i === s.lastV) || Math.hypot(p.v.x - a.x, p.v.z - a.z) - Math.hypot(q.v.x - a.x, q.v.z - a.z));
      for (const { v, i } of VS) { /* 鉱脈の正面（壁から外へ）にまっすぐ下がっていって、体が入る所に立つ（大きい子は少し離れる） */ for (let d = 0.95; d < 3.2; d += 0.15) { const x = v.x + v.nx * d, z = v.z + v.nz * d; if (stand(R, nv, H, x, z, a) && sepStill(R, a, x, z)) { reserve(C, B, a, "vein" + i); Object.assign(s, { vi: i, x, z, lx: v.x, lz: v.z, ph: "go", t: 0, dur: (7 + hsh(B.seed++) * 5) * B.tr.dur }); return; } }
        B.bad["vein" + i] = now() + 15000; }
      s.ph = "gnaw"; return; }
    if (s.ph === "gnaw") { /* 鉱脈が空いていない：自分の場所のとなりの岩を掘る（fp30 の mkActs と同じ：岩のマスの方へ歩いて、壁の手前で掘る） */ const p = homeSpot(R, a, B, C, nv, H), k = C.home[a.m.id], G = R.G30, nb = k ? [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => !g30at(G, k[0] + dx, k[1] + dy)) : null;
      let q = null; if (nb) { const ux = nb[0], uz = -nb[1]; for (let d = 0; d < R.CS * 1.2; d += 0.15) { const x = p.x + ux * d, z = p.z + uz * d; if (stand(R, nv, H, x, z, a)) q = [x, z, ux, uz]; else if (q) break; } }
      if (q) Object.assign(s, { x: q[0], z: q[1], lx: q[0] + q[2] * (bodyR(a) + 0.7), lz: q[1] + q[3] * (bodyR(a) + 0.7) }); else { const L = C.veins[a.m.id % Math.max(1, C.veins.length)]; Object.assign(s, { x: p.x, z: p.z, lx: L ? L.x : C.hall0[0], lz: L ? L.z : C.hall0[1] }); }
      Object.assign(s, { ph: "go", t: 0, dur: 9 + hsh(B.seed++) * 4, vi: -1 }); return; }
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { if (s.vi >= 0) B.bad["vein" + s.vi] = now() + 15000; s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "dig"; s.t = 0; }
    if (s.ph === "dig") { pose(a, "mine", s.lx, s.lz); s.t += dt; if (s.t > s.dur) { const g = hsh(B.seed++); if (s.vi >= 0 && g < 0.12) say(R, a, B, H, "gem"); else if (g > 0.7) say(R, a, B, H, "dig"); s.lastV = s.vi; reserve(C, B, a, null); s.ph = C.carts.length ? "carry" : "pick"; s.t = 0; } return; }
    if (s.ph === "carry") { const q = C.carts.slice().sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z))[0], p = q && spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.25, "cart" + Math.round(q.x * 10));
      if (!p) { s.ph = "pick"; return; } reserve(C, B, a, p.key); Object.assign(s, { x: p.x, z: p.z, lx: q.x, lz: q.z, ph: "haul" }); return; }
    if (s.ph === "haul") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "drop"; s.t = 0; }
    if (s.ph === "drop") { pose(a, "lift", s.lx, s.lz); s.t += dt; if (s.t > 1.3) { if (hsh(B.seed++) < 0.15) say(R, a, B, H, "haul"); reserve(C, B, a, null); s.ph = "pick"; s.n++; } } };   /* トロッコに石を置く（持ち上げて下ろす動き。石を持って歩く絵はない） */
  /* 訓練：始めに武器の棚へ寄る。相手がいれば向かい合って打ち合い、いなければ打ちこみ人形 */
  WORK.train = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 1.35);
    if (s.ph === "pick") { if (!s.rack && C.racks.length) { s.rack = 1; const q = C.racks[a.m.id % C.racks.length], p = spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.3, "rack" + Math.round(q.x * 10)); if (p) { reserve(C, B, a, p.key); Object.assign(s, { ph: "goRack", x: p.x, z: p.z, lx: q.x, lz: q.z, t: 0 }); return; } }
      const mate = trainMate(R, a, B); if (mate && pairUp(R, a, B, mate, C, nv, H)) return;
      const L = C.dummies.slice().sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z)); for (const q of L) { const p = spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.5, "dummy" + Math.round(q.x * 10) + "_" + Math.round(q.z * 10)); if (p) { reserve(C, B, a, p.key); Object.assign(s, { ph: "go", x: p.x, z: p.z, lx: q.x, lz: q.z, t: 0, dur: (9 + hsh(B.seed++) * 6) * B.tr.dur }); return; } }
      const h = homeSpot(R, a, B, C, nv, H); Object.assign(s, { ph: "go", x: h.x, z: h.z, lx: C.hall0[0], lz: C.hall0[1], t: 0, dur: 10 }); return; }   /* 人形もない：その場で素振り */
    if (s.ph === "goRack") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "rack"; s.t = 0; }
    if (s.ph === "rack") { pose(a, "lift", s.lx, s.lz); s.t += dt; if (s.t > 1.4) { reserve(C, B, a, null); s.ph = "pick"; } return; }   /* 棚から武器を取る */
    if (s.ph === "pair") return pairTick(R, a, B, C, nv, H, dt);
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.ph = "pick"; s.rack = 1; return; } if (r !== "arrived") return; s.ph = "hit"; s.t = 0; }
    if (s.ph === "hit") { s.t += dt; pose(a, s.t % 9 < 6 ? "slash" : "spar", s.lx, s.lz); if (Math.random() < dt * 0.04) say(R, a, B, H, "swing"); if (s.t > s.dur) { reserve(C, B, a, null); s.ph = "pick"; s.rack = 1; s.n++; }   /* 打ちこみ6秒・跳びかかり3秒をくり返す */
      else if (s.t > 3 && Math.random() < dt * 0.15) { const mate = trainMate(R, a, B); if (mate) { reserve(C, B, a, null); if (!pairUp(R, a, B, mate, C, nv, H)) reserve(C, B, a, null); } } } };   /* 人形を叩いている間に相手が空いたら、手合わせに切りかえる */
  /* 教える（本人 11/28「教える側が何もしてないの気になる」）：前は教える子に仕事の動きがなく、見回りをしていた。
     鍛えている子のそばへ行って向かい合い、ときどき声をかけて手本を見せる。鍛える子がいなければ、人形で手本の素振り */
  const TEACH30 = ["そこだ！", "腰が高い", "もう一回！", "いいぞ", "脇をしめろ", "足を使え", "見てろ、こうだ"];
  WORK.teach = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 0.5);
    const pupils = () => (R.acts || []).filter(b => b !== a && !b.hide && b.l30 && b.l30.b && b.l30.b.job === "train" && b.l30.b.act === "work");
    if (s.ph === "pick") { const L = pupils(); if (!L.length) { const q = C.dummies[0]; if (q) { const p = spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.5, "dummyT" + Math.round(q.x * 10)); if (p) { reserve(C, B, a, p.key); Object.assign(s, { ph: "goD", x: p.x, z: p.z, lx: q.x, lz: q.z, t: 0 }); return; } } return WORK.guard(R, a, B, C, nv, H, dt); }
      /* 12/14 道場：教え子が組み手をしているときは、半分くらい、師範の座の前に立って全体を見て声をかける */
      if (C.seat && L.some(b => b.l30.b.st && b.l30.b.st.ph === "pair") && hsh(B.seed++) < 0.55) { const q = C.seat, p = spotAround(R, a, B, C, nv, H, q.x, q.z - 1.2, 0.8, "seat87"); if (p) { reserve(C, B, a, p.key); const D = C.dohyo || { x: C.hall0[0], z: C.hall0[1] }; Object.assign(s, { ph: "goSeat", x: p.x, z: p.z, lx: D.x, lz: D.z, t: 0, dur: 12 + hsh(B.seed++) * 6, say: 1.2 }); return; } }
      const pu = L[Math.abs(s.n || 0) % L.length]; s.pu = pu; s.n = (s.n || 0) + 1; const p = spotAround(R, a, B, C, nv, H, pu.x, pu.z, bodyR(a) + bodyR(pu) + 1.0, "teach" + a.m.id); if (!p) { s.ph = "pickD"; return; }
      reserve(C, B, a, p.key); Object.assign(s, { ph: "go", x: p.x, z: p.z, t: 0, dur: 10 + hsh(B.seed++) * 6, px: pu.x, pz: pu.z, say: 1.5 }); return; }
    if (s.ph === "pickD") { s.ph = "pick"; s.n++; return WORK.guard(R, a, B, C, nv, H, dt); }
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { reserve(C, B, a, null); s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "watch"; s.t = 0; }
    if (s.ph === "watch") { const pu = s.pu; s.t += dt; if (!pu || !pu.l30 || !pu.l30.b || pu.l30.b.job !== "train") { reserve(C, B, a, null); s.ph = "pick"; return; }
      face(a, pu.x, pu.z, dt); if (Math.hypot(pu.x - s.px, pu.z - s.pz) > 3.0 && s.t > 3.5) { reserve(C, B, a, null); s.ph = "pick"; s.n--; return; }   /* 教え子が動いた（武器を取りに行った・手合わせを始めた）：そばへ行き直す */
      s.say -= dt; if (s.say <= 0) { s.say = 2.8 + hsh(B.seed++) * 2.5; s.show = 0.6; say(R, a, B, H, TEACH30[Math.floor(hsh(B.seed++) * TEACH30.length)], true); pu.nt = now(); }   /* 教えるは自分の間あけ（2.8〜5.3秒）で。層の2つまでは守る */
      if (s.show > 0) { s.show -= dt; pose(a, "slash", pu.x, pu.z); } else pose(a, "idle", pu.x, pu.z);   /* 声をかけるときに手本の一振り */
      if (s.t > s.dur) { reserve(C, B, a, null); s.ph = "pick"; } return; }
    if (s.ph === "goSeat") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { reserve(C, B, a, null); s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "seat"; s.t = 0; }
    if (s.ph === "seat") { s.t += dt; const P = pupils().filter(b => b.l30.b.st && b.l30.b.st.ph === "pair"); if (!P.length || s.t > s.dur) { reserve(C, B, a, null); s.ph = "pick"; return; }
      const tg = P[0]; face(a, tg.x, tg.z, dt); s.say -= dt; if (s.say <= 0) { s.say = 3 + hsh(B.seed++) * 2.5; s.show = 0.6; say(R, a, B, H, TEACH30[Math.floor(hsh(B.seed++) * TEACH30.length)], true); }
      if (s.show > 0) { s.show -= dt; pose(a, "slash", tg.x, tg.z); } else pose(a, "idle", tg.x, tg.z); return; }
    if (s.ph === "goD") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.ph = "pickD"; return; } if (r !== "arrived") return; s.ph = "demo"; s.t = 0; }
    if (s.ph === "demo") { s.t += dt; pose(a, s.t % 4 < 2.5 ? "slash" : "idle", s.lx, s.lz); if (s.t > 8) { reserve(C, B, a, null); s.ph = "pick"; } } };
  /* 見張り（狙撃も）：のぞき穴・物見台のそばに立って外を見る。ときどき入口の方をふり返り、別の穴へ移る */
  WORK.watch = WORK.snipe = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 0.6);
    if (s.ph === "pick") { let p = null, q = null; for (let t = 0; t < C.slits.length && !p; t++) { q = C.slits[(s.n + a.m.id + t) % C.slits.length]; p = spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.3, "slit" + Math.round(q.x * 10) + "_" + Math.round(q.z * 10)); }
      if (!p) { p = hallPoint(R, a, C, nv, H, (B.seed++ * 17 + a.m.id) | 0, 0) || homeSpot(R, a, B, C, nv, H); q = { x: C.ent[0], z: C.ent[1] }; } reserve(C, B, a, p.key); Object.assign(s, { ph: "go", x: p.x, z: p.z, lx: q.x, lz: q.z, t: 0, dur: (14 + hsh(B.seed++) * 10) * B.tr.dur }); return; }
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.n++; s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "look"; s.t = 0; if (hsh(B.seed++) < 0.2) say(R, a, B, H, "watch"); }
    if (s.ph === "look") { s.t += dt; if (s.t % 7 < 5) pose(a, "watch", s.lx, s.lz); else { pose(a, "idle"); face(a, C.ent[0], C.ent[1], dt); } if (s.t > s.dur) { reserve(C, B, a, null); s.n++; s.ph = "pick"; } } };
  /* 料理：鍋をかきまぜる */
  WORK.cook = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 0.8);
    if (s.ph === "pick") { const q = C.pots[0] || C.barrels[0], p = q && spotAround(R, a, B, C, nv, H, q.x, q.z, objR(q) + bodyR(a) + 0.3, "pot" + Math.round(q.x * 10)); if (!p) { s.ph = "none"; return; } reserve(C, B, a, p.key); Object.assign(s, { ph: "go", x: p.x, z: p.z, lx: q.x, lz: q.z, t: 0 }); return; }
    if (s.ph === "none") { s.g = s.g || { ph: "pick", t: 0, n: 0 }; return guardTick(R, a, B, C, nv, H, dt, s.g); }   /* 鍋も樽もない：見回りをする */
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.ph = "pick"; return; } if (r !== "arrived") return; s.ph = "stir"; s.t = 0; }
    s.t += dt; if (s.t % 8 < 5.5) pose(a, "lift", s.lx, s.lz); else { pose(a, "idle"); face(a, s.lx, s.lz, dt); } };
  /* 巣ごもり：自分の場所でじっとして、ゆっくり向きを変える */
  WORK.nest = (R, a, B, C, nv, H, dt) => { const s = B.st; tire(B, dt, 0.4);
    if (s.ph === "pick") { const p = homeSpot(R, a, B, C, nv, H); Object.assign(s, { ph: "go", x: p.x, z: p.z, t: 0 }); return; }
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r !== "arrived" && r !== "fail") return; s.ph = "sit"; s.t = 0; s.r0 = a.r; }
    s.t += dt; const an = s.r0 + Math.sin(s.t * 0.2) * 1.2; pose(a, "nest", a.x + Math.sin(an) * 3, a.z + Math.cos(an) * 3); };
  /* 見回り：広間を順にまわる（今いる所から5m以上離れた点）。着いたら入口の方を見て、あたりを見まわす */
  WORK.guard = (R, a, B, C, nv, H, dt) => guardTick(R, a, B, C, nv, H, dt, B.st);
  function guardTick(R, a, B, C, nv, H, dt, s) { B.n.fat = Math.min(1, B.n.fat + dt / 150 * B.tr.fat);
    if (s.ph === "pick") { const p = hallPoint(R, a, C, nv, H, (B.seed++ * 29 + a.m.id * 5 + s.n * 8) | 0, 5); if (!p) { Object.assign(s, { ph: "look", t: 0, dur: 3, r0: a.r }); return; } Object.assign(s, { ph: "go", x: p.x, z: p.z, t: 0 }); return; }
    if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") { s.n++; s.ph = "pick"; return; } if (r !== "arrived") return; Object.assign(s, { ph: "look", t: 0, dur: (3 + hsh(B.seed++) * 4) * B.tr.dur, r0: Math.atan2(C.ent[0] - a.x, C.ent[1] - a.z) }); if (hsh(B.seed++) < 0.1) say(R, a, B, H, "watch"); }
    if (s.ph === "look") { pose(a, "idle"); s.t += dt; turn(a, s.r0 + Math.sin(s.t * 1.1) * 1.0, dt, 3); if (s.t > s.dur) { s.n++; s.ph = "pick"; } } }
  WORK.trapw = WORK.guard;   /* 罠番は fp30 の keepers が罠の前に固定しているので、ふつうはここに来ない */

  /* 手合わせの相手：同じ部屋で訓練中、手が空いている子（人形を叩いている・相手を探している） */
  function trainMate(R, a, B) { let best = null, bd = 1e9; (R.acts || []).forEach(b => { if (b === a || b.hide) return; const bb = b.l30 && b.l30.b; if (!bb || bb.act !== "work" || bb.job !== "train" || !bb.st) return; if (!(bb.st.ph === "hit" || bb.st.ph === "pick")) return; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < bd && d < 22) { bd = d; best = b; } }); return best; }
  /* 二人の立ち位置：広間の空いた所で、体の大きさぶん離して向かい合う（fp30 の手合わせと同じ間合い）。決まったら true */
  /* 12/16 本人の目視テスト（3）：組み手の2体がめりこむほど近かった → 間を 0.8m 広げた */
  function pairUp(R, a, B, b, C, nv, H) { const bb = b.l30.b, nvb = navOf(R, b, H); if (!nvb) return false; const gap = 2.3 + ((a.H || 1.6) + (b.H || 1.6)) * 0.3, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    /* 12/14 道場：組み手は土俵の上で（土俵の真ん中を先に試す。ほかの組がいれば、ふつうにそばの床で） */
    const DH = C.dohyo, cand = (DH ? [[DH.x, DH.z]] : []).concat((C.halls[0] || C.cells).slice().sort((p, q) => Math.hypot(p[0] - mx, p[1] - mz) - Math.hypot(q[0] - mx, q[1] - mz)));
    for (const c of cand) for (let k = 0; k < 8; k++) { const an = k / 8 * 3.1416 + (a.m.id % 3) * 0.3, ux = Math.cos(an) * gap / 2, uz = Math.sin(an) * gap / 2; let ax = c[0] - ux, az = c[1] - uz, bx = c[0] + ux, bz = c[1] + uz;
      if (!(stand(R, nv, H, ax, az, a) && stand(R, nvb, H, bx, bz, b) && sepStill(R, a, ax, az) && sepStill(R, b, bx, bz) && clear(R, nv, H, ax, az, bx, bz))) continue;   /* 二人のあいだに岩や置き物がない */
      if (Math.hypot(ax - a.x, az - a.z) + Math.hypot(bx - b.x, bz - b.z) > Math.hypot(bx - a.x, bz - a.z) + Math.hypot(ax - b.x, az - b.z)) { if (!(stand(R, nv, H, bx, bz) && stand(R, nvb, H, ax, az))) continue; [ax, az, bx, bz] = [bx, bz, ax, az]; }   /* 近い方の立ち位置へ（入れちがうと、行く途中で二人がぶつかった） */
      reserve(C, B, a, null); reserve(C, bb, b, null); B.go = null; bb.go = null; const dur = (14 + hsh(B.seed++) * 8) * B.tr.dur;
      B.st = { ph: "pair", sub: "go", x: ax, z: az, mate: b, role: 0, t: 0, dur, n: (B.st && B.st.n) || 0 }; bb.st = { ph: "pair", sub: "go", x: bx, z: bz, mate: a, role: 1, t: 0, dur, n: (bb.st && bb.st.n) || 0 }; bb.until = Math.max(bb.until || 0, now() + 4000); return true; }
    return false; }
  function pairTick(R, a, B, C, nv, H, dt) { const s = B.st, b = s.mate, bb = b && b.l30 && b.l30.b, back = () => { unpair(a); s.ph = "pick"; s.rack = 1; };
    if (!bb || bb.act !== "work" || !bb.st || bb.st.ph !== "pair" || bb.st.mate !== a || b.hide) { const was = s.sub === "duel"; back(); return was ? "done" : undefined; }   /* 相手が打ち合いを終えた：こちらも区切って考え直す */
    if (s.sub === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); s.t += dt; if (r === "fail" || s.t > 15) { back(); bb.st.ph = "pick"; bb.st.rack = 1; return; } if (r !== "arrived") return; s.sub = "ready"; s.t = 0; }
    if (s.sub === "ready") { pose(a, "idle"); face(a, b.x, b.z, dt); s.t += dt; if (bb.st.sub === "ready" || bb.st.sub === "duel") { s.sub = "duel"; s.t = 0; if (s.role === 0) a.dph = b.dph = hsh(B.seed++) * 9; } else if (s.t > 15) back(); return; }
    /* 打ち合い：fp30 の「duel」の描き方（交互に打ちこむ・火花・音）をそのまま使う */ a.mode = "duel"; a.pt = b; a.role = s.role; a.duelSet = 1; a.walking = false; a.look = [b.x, b.z]; s.t += dt; tire(B, dt, 0.3);
    if (s.t > s.dur) { if (s.role === 0) duelEnd(R, a, B, b, bb, H); back(); s.n++; return "done"; } }   /* 打ち合いが終わったら、仕事をいったん区切って考え直す（すぐ次の相手と組んで、疲れても休まなかった） */
  /* 打ち合いの終わり：どちらが一本取ったか（攻撃の強い方が勝ちやすい・見た目だけ）。勝った方がひとこと、負けた方は少しあとで */
  function duelEnd(R, a, B, b, bb, H) { let pa = 1, pb2 = 1; try { pa = monAtk5(a.m); pb2 = monAtk5(b.m); } catch (e) {} const w = hsh(B.seed++) < pa / (pa + pb2 || 1), W = w ? a : b, WB = w ? B : bb, LB = w ? bb : B;
    ST.duels = (ST.duels || 0) + 1; if (say(R, W, WB, H, "win", true)) sayLater(LB, "lose", 1100); }
  function unpair(a) { const b = a.pt; a.pt = null; if (a.mode === "duel") a.mode = "idle"; if (b && b.pt === a) { b.pt = null; if (b.mode === "duel") b.mode = "idle"; } }

  /* 話し相手：同じ部屋で、ひまそうな子（休む・散歩・見回り）か、しゃべりたい見張り・掘る子。仲のいい子（rel28）を先に、仲の悪い子は選ばない */
  function partner(R, a, B) { let best = null, bs = -1e9; (R.acts || []).forEach(b => { if (b === a || b.hide) return; const bb = b.l30 && b.l30.b; if (!bb || bb.job === "hurt" || !bb.act) return; const free = bb.act === "rest" || bb.act === "stroll" || bb.act === "patrol" || (bb.act === "work" && bb.n.soc > 0.6 && bb.job !== "train");
      if (!free || (bb.cool && bb.cool > now())) return; let rl = 0; try { rl = typeof rel28 === "function" ? rel28(a.m, b.m) : 0; } catch (e) {} if (rl < 0) return; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d > 20) return; const sc = -d * 0.05 + rl * 0.5 + bb.n.soc; if (sc > bs) { bs = sc; best = { b, good: rl > 0 }; } }); return best; }

  /* 自分の場所：夜の計算と同じマス（g30home）。2体目からは少しずらす。体が入らなければ近くの入る所 */
  /* 12/2：歩ける道（nav）では立てても、床の形（where）では岩の中、というマスの真ん中があった。襲撃の日に持ち場へ歩くと、岩に埋まったまま夜になった（precheck の inwall）。床の形でも立てる所だけにする */
  function wh57(R, x, z) { try { const F = window.__fp26; return !F || !F.where || R.Z == null || !!F.where(x, R.Z + z); } catch (e) { return true; } }
  function homeSpot(R, a, B, C, nv, H) { if (B.home) return B.home; const c = C.home[a.m.id], mid = (R.G30.W - 1) / 2; let x = a.hx, z = a.hz; if (c) { const n2 = c[2] || 0; const o = off80(n2); x = (c[0] - mid) * R.CS + o[0]; z = -c[1] * R.CS + o[1]; }
    for (let r = 0; r < 4; r += 0.25) for (let k = 0; k < (r ? 12 : 1); k++) { const xx = x + Math.cos(k / 12 * 6.2832) * r, zz = z + Math.sin(k / 12 * 6.2832) * r; if (stand(R, nv, H, xx, zz, a) && wh57(R, xx, zz)) return B.home = { x: xx, z: zz, key: "home" + a.m.id }; }
    return B.home = { x: a.x, z: a.z, key: "home" + a.m.id }; }
  /* やることを終える：予約・手合わせ・話し相手をほどく */
  function endAct(R, a, B, C) { if (!B.act) return; reserve(C, B, a, null); if (a.pt) { const b = a.pt, bb = b.l30 && b.l30.b; unpair(a); if (bb && bb.st && bb.st.ph === "pair") { bb.st.ph = "pick"; bb.st.rack = 1; } }
    if (B.act === "chat") B.cool = now() + 20000; B.go = null; B.act = null; B.st = null; }

  /* 夜行性：コウモリ・夜の狼・幽霊・吸血鬼など＋「夜の子」「月に吠える」の特性 */
  const NOCT30 = { bat: 1, firebat: 1, eyebat: 1, nightwolf: 1, nightspider: 1, ghost: 1, wraitheye: 1, ghoul: 1, vampire: 1, count: 1 };
  function noct30(m) { return !!(m && (NOCT30[m.sp] || (m.sk && (m.sk.nightborn || m.sk.moonhowl)))); }
  /* 12/12 宿舎に帰る：自分の種族の宿舎がこの層にあれば、ときどき宿舎へ行って、そばでくつろぐ・のぞきこむ（本人「宿舎もっとこだわりたい」b） */
  function dorms86(R, a) { try { return typeof window.dormSpots86 === "function" ? window.dormSpots86(R, a.m) : []; } catch (e) { return []; } }
  ACT.dorm86 = { score: (B, n, R, a) => { if (B.job === "hurt" || !R || !a || !dorms86(R, a).length) return -1; return 0.25 + 0.6 * Math.max(0, n.fat - 0.3) + 0.15 * Math.max(0, n.slp - 0.3) + (now() - (B.d86t || -1e9) > 35000 ? 0.6 : 0); },   /* 35秒たつと、また宿舎へ帰りたくなる */
    start: (R, a, B, C, nv, H) => { const D = dorms86(R, a); let p = null, q0 = null; for (const q of D) { p = spotAround(R, a, B, C, nv, H, q.x, q.z, q.r, "dorm" + q.id); if (p) { q0 = q; break; } }
      B.d86t = now(); if (!p) { B.pen.dorm86 = now() + 20000; p = homeSpot(R, a, B, C, nv, H); } reserve(C, B, a, p.key); B.st = { ph: "go", t: 0, x: p.x, z: p.z, cx: q0 ? q0.x : p.x, cz: q0 ? q0.z : p.z, dur: (7 + hsh(B.seed++) * 7) * B.tr.dur, pk: hsh(B.seed++) }; B.until = now() + (B.st.dur + 6) * 1000; },   /* 歩いて着いて、くつろぎ終わるまでは気を変えない */
    tick: (R, a, B, C, nv, H, dt) => { const s = B.st; if (s.ph === "go") { const r = goStep(R, a, B, nv, H, dt, s.x, s.z); if (r === "fail") return "done"; if (r !== "arrived") return; s.ph = "do"; if (hsh(B.seed++) < 0.5) say(R, a, B, H, "rest"); }
      s.t += dt; B.n.fat = Math.max(0, B.n.fat - dt / 14);
      if (s.pk < 0.45) { pose(a, "idle"); face(a, s.cx, s.cz, dt); } else if (s.pk < 0.75) { pose(a, s.t % 4 < 2 ? "idle" : "sleep"); } else { pose(a, "idle"); face(a, C.hall0[0], C.hall0[1], dt); }   /* 宿舎をのぞく／うとうと／入口を見張る */
      if (s.t > s.dur) return "done"; } };
  /* 12/12 宿舎から子がわく：わいた日、その層を見ていたら、宿舎の前に出てきて「✨」と出る（c） */
  function born86(R, a, B, C, nv, H) { const m = a.m; if (!m || !m.born86 || a.__b86 || R.i !== H.cur()) return; const d = (S.dorms82 || []).find(o => o.id === m.dorm82 && o.room === R.i); if (!d) { delete m.born86; return; }
    const D = dorms86(R, a).find(q => q.id === d.id); if (!D) return; a.__b86 = 1; delete m.born86;
    let got = null; for (let r = D.r; r < D.r + 3 && !got; r += 0.3) for (let k = 0; k < 16; k++) { const x = D.x + Math.cos(k / 16 * 6.2832) * r, z = D.z + Math.sin(k / 16 * 6.2832) * r; if (stand(R, nv, H, x, z) && sepStill(R, a, x, z)) { got = [x, z]; break; } }
    if (got) { a.x = a.tx = got[0]; a.z = a.tz = got[1]; } try { H.pop(R, a, "✨ 宿舎から生まれた！", "#ffe08a"); } catch (e) {} try { sfx16("hatch"); } catch (e) {} B.until = 0; }
  function QN30() { const q = window.__qn30; return !!(q && performance.now() < q.end); }
  window.__noct30 = noct30;
  /* 夜の始まりと朝：みんなすぐ考え直す（「始めたら最低○秒続ける」を待つと、夜のあいだ寝床へ向かわなかった） */
  window.__life30kick = function (morning) { try { const F = window.__fp26; if (!F || !F.rooms) return; F.rooms.forEach(R => (R.acts || []).forEach(a => { const B = a.l30 && a.l30.b; if (!B) return; B.until = 0; B.tk = 0;
    if (morning) { if (noct30(a.m)) B.n.slp = Math.max(B.n.slp, 0.75); else B.n.slp = Math.min(B.n.slp, 0.1); } })); } catch (e) {} };
  /* ---------- 考える：0.5〜0.9秒おきに、点数がいちばん高いことを選ぶ ---------- */
  const MINT = { ready: 60000, work: 6000, patrol: 5000, rest: 6000, sleep: 12000, eat: 4000, chat: 3000, stroll: 3000 };   /* 始めたら少なくともこの間は続ける（すぐ気が変わると、行っては戻るをくり返した） */
  MINT.dorm86 = 5000;   /* 12/12 宿舎に帰る */
  function think(R, a, B, C, nv, H) { const n = B.n; let best = null, bs = -1e9;
    if (B.act === "chat" && B.st && (B.st.ph === "wait" || B.st.ph === "talk")) return;   /* 話の途中では考えない（相手を置いて行かない） */
    if (B.act === "work" && B.st && B.st.ph === "pair") return;   /* 手合わせの途中も同じ */
    const qn = QN30(), nc = qn && noct30(a.m);
    for (const k in ACT) { let s = ACT[k].score(B, n, R, a);
      /* 襲撃のない夜（yoru30）：ふつうの子は寝床へ、夜行性の子だけ起きて働く */
      if (qn) { if (k === "sleep") s = nc ? -1 : 50; else if (!nc) s -= 5; else if (k === "work" || k === "patrol") s += 0.6; }
      if (s < 0) continue; if (k === B.act) s += 0.15; if (B.pen[k] > now()) s -= 0.6;   /* さっき行けなかったことは、しばらく後回し（行けない所へ毎コマ行こうとして止まっていた） */ s += (hsh(B.seed * 13 + k.length) - 0.5) * 0.06; if (s > bs) { bs = s; best = k; } }   /* いまやっていることは少し高く */
    if (!best || best === B.act) return; if (B.act && B.until > now() && best !== "ready") return;   /* 襲撃の日の構えは、いまやっていることを止めてでも */
    if (nc && (best === "work" || best === "patrol") && B.qnSay !== window.__qn30) { B.qnSay = window.__qn30; if (hsh(B.seed++) < 0.6) say(R, a, B, H, "night"); }   /* 静かな夜に起きて働く夜行性の子：ひとこと（1夜に1回まで） */
    endAct(R, a, B, C); B.act = best; B.until = now() + (MINT[best] || 3000); ACT[best].start(R, a, B, C, nv, H); }

  /* 体の大きさ：ふつうは初めて描くときに fp30 が決める（a.mult・a.H）。描かずに回す検査（__nodraw30）でも動けるよう、同じ式でここでも決める */
  function sizeOf(a) { if (a.H) return true; try { const o = dspr25(a.sp, a.evo); if (!o || !o.ok) return false; const H0 = ((o.foot || 122) - (o.top || 0)) / (o.ppu || 36), q = Math.min(1, Math.max(0, (H0 - 2.2) / 2.4)), m0 = 1 + 0.55 * q * q * (3 - 2 * q); a.mult = Math.min(m0, 5.9 / H0); a.H = H0 * a.mult; return true; } catch (e) { return false; } }

  /* 重さの内訳（REAL=1 の検査のときだけ） */
  if (window.__life30prof) { const wrap = (f, k) => function () { const t0 = now(), r = f.apply(this, arguments); cost(t0, k); return r; }; spotAround = wrap(spotAround, "spot"); pairUp = wrap(pairUp, "pair"); hallPoint = wrap(hallPoint, "hall"); ctxOf = wrap(ctxOf, "ctx"); think = wrap(think, "think"); yieldFor = wrap(yieldFor, "yield"); }

  /* ---------- 入口：fp30 から1体ずつ毎コマ ---------- */
  /* 重さを測る（tools/day30.js の REAL=1）：window.__life30prof を true にすると、1体ぶんの計算時間を足していく */
  window.__life30 = function (R, a, dt, H) { if (!window.__life30prof) return tickOne(R, a, dt, H); const t0 = now(), r = tickOne(R, a, dt, H), d = now() - t0; ST.callMs = (ST.callMs || 0) + d; ST.calls = (ST.calls || 0) + 1; if (d > (ST.callMax || 0)) { ST.callMax = d; const B = a.l30 && a.l30.b; ST.callWhat = (B ? B.act + "/" + (B.st && B.st.ph) : "init") + " t" + Math.round(t0); } if (d > 4) (ST.slow = ST.slow || []).push((B0 => (B0 ? B0.act + "/" + (B0.st && B0.st.ph) : "init"))(a.l30 && a.l30.b) + " " + d.toFixed(1) + "ms t" + Math.round(t0)); return r; };
  function tickOne(R, a, dt, H) { if (!elig(R, a) || isNight()) return false; HH = H; if (!a.l30) adopt(a); if (a.l30.off) { a.l30.off = 0; a.stay = false; }
    if (!R.G || !sizeOf(a)) return true;   /* 層の当たり・体の大きさがまだ：1コマ待つ */
    const nv = navOf(R, a, H); if (!nv) { a.walking = false; return true; }
    try { nd79(); } catch (e) {} const C = ctxOf(R, H); let B = a.l30.b; if (B && a.m && B.n !== NEED[a.m.id]) B.n = needOf(a.m); if (!B || B.R !== R) { B = a.l30.b = { R, n: needOf(a.m), tr: traitOf(a.m), job: jobOf(R, a.m), seed: (a.m.id * 101) | 0, bad: {}, pen: {}, act: null, st: null, tk: hsh(a.m.id) * 0.6, jt: 5 };
      /* 置かれた所が岩・置き物にかかっていたら、最初の1コマで近くの入る所へずらす（fp30 の描く側の「めりこみ直し」と同じ。掘る子は鉱脈の前に置かれて、岩にかかったままだった） */
      if (!H.fitsM(R, a, a.x, a.z)) { let got = null; for (let r = 0.25; r < 6 && !got; r += 0.25) for (let k = 0; k < 16; k++) { const x = a.x + Math.cos(k / 16 * 6.2832) * r, z = a.z + Math.sin(k / 16 * 6.2832) * r; if (stand(R, nv, H, x, z) && sepStill(R, a, x, z)) { got = [x, z]; break; } } if (got) { a.x = a.tx = got[0]; a.z = a.tz = got[1]; } }
      a.fixd = 1; }   /* fixd：描く側のめりこみ直し（瞬間移動）はもう要らない。この先は道を歩いて動く */
    try { born86(R, a, B, C, nv, H); } catch (e) {}
    /* わきへ寄る（ほかの子に道をあける）：寄ったら少し待って、相手が通ったら、やっていたことを考え直す */
    if (B.yd) { const Y = B.yd, o = Y.other; if (now() > Y.until || !o) { B.yd = null; } else { if (!Y.hold) { const r = goStep(R, a, B, nv, H, dt, Y.x, Y.z); if (r === "fail") Y.until = 0; else if (r === "arrived") Y.hold = now(); }
        if (Y.hold) { pose(a, "idle"); face(a, o.x, o.z, dt); const ob = o.l30 && o.l30.b; if (now() - Y.hold > 1200 && (!ob || !ob.go || Math.hypot(o.x - a.x, o.z - a.z) > 3.5 || now() - Y.hold > 5000)) Y.until = 0; }
        if (Y.until === 0) { B.yd = null; endAct(R, a, B, C); B.tk = 0; } return true; } }
    if (B.sayQ && now() >= B.sayQ.t) { const q = B.sayQ; B.sayQ = null; say(R, a, B, H, q.kind, true); }   /* 返事・負けた側のひとこと */
    if (a.wait > 0) { a.wait -= dt; a.walking = false; return true; }   /* 話しかけられている（fp30 の monMenu が a.wait を入れる）：止まって主を向いたまま */
    /* 監査（昼12）：襲撃の日は一日中構えていて欲求がそろって1までたまり、翌朝みんな同時に樽へ・同時に寝ていた。構えている間は欲求を 1/4 の速さに。?nd79=0 で前のまま */
    const k79 = (ND_ON79 && B.act === "ready") ? 0.25 : 1;
    /* 欲求は毎コマ少しずつ */ const n = B.n, tr = B.tr; n.slp = cl01(n.slp + dt / 260 * tr.slp * k79); n.hun = cl01(n.hun + dt / 170 * tr.hun * k79); if (B.act !== "chat") n.soc = cl01(n.soc + dt / 80 * tr.soc * k79); if (B.go) n.fat = cl01(n.fat + dt / 220 * tr.fat);
    B.jt -= dt; if (B.jt <= 0) { B.jt = 5; const j = jobOf(R, a.m); if (j !== B.job) { B.job = j; B.until = 0; if (B.act && !(B.act === "chat")) { endAct(R, a, B, C); } } }   /* 仕事が変わったら（部屋の画面で替えた・けがが治った）すぐ考え直す */
    B.tk -= dt; if (B.tk <= 0 || !B.act) { B.tk = 0.5 + hsh(B.seed++) * 0.4; think(R, a, B, C, nv, H); }
    /* 主が近くに来たら：仕事中・寝ている・話している子はそのまま。ひまな子・歩いている子は足を止めて主を向く（気づいたら ♪） */
    { const P = H.player(), d = Math.hypot(P.x - a.x, P.z - (R.Z + a.z)), busy = (B.act === "work" && B.st && /^(dig|hit|look|stir|sit|rack|drop|pair)$/.test(B.st.ph)) || B.act === "sleep" || (B.act === "chat" && B.st && B.st.ph !== "go");
      if (R.i === H.cur() && d < 3.4 + (a.H || 0) * 0.45 && !busy) { a.walking = false; if (a.mode !== "idle") pose(a, "idle"); turn(a, Math.atan2(P.x - a.x, P.z - (R.Z + a.z)), dt, 5); if (!B.seen) { B.seen = 1; if (!(hsh(B.seed++) < 0.4 && say(R, a, B, H, "greet"))) a.nt = now(); } return true; } else if (d > 6 + (a.H || 0) * 0.45) B.seen = 0; }
    if (B.act) { let r; try { r = ACT[B.act].tick(R, a, B, C, nv, H, dt); } catch (e) { r = "done"; console.warn("life30", e); } if (r === "done") { if (B.fail && now() - B.fail < 300) B.pen[B.act] = now() + 6000; endAct(R, a, B, C); B.tk = 0; } }
    return true; }

  /* ---------- 引き受ける・返す ----------
     fp30 の stepActs は「その場で働く子（a.stay）」には __life30 を呼ばない。そこで昼の間は、仕事中の子も stay を外して引き受ける（0.25秒おきに見回る）。
     夜になったら、元の stay と姿勢に戻して夜の計算に返す（夜の動きは今までどおり） */
  function adopt(a) { a.l30 = { st0: !!a.stay, md0: a.mode }; if (a.mode === "duel") unpair(a); a.stay = false; a.wait = 0; a.duelSet = 1; }   /* duelSet：描く側が手合わせの2人を勝手に並べ直さないように */
  function release(R, a) { const L = a.l30; if (!L || L.off) return; const B = L.b; if (B && R.l30c) endAct(R, a, B, R.l30c); unpair(a); a.stay = L.st0; a.mode = L.md0 === "sleep" ? "sleep" : "idle"; a.look = null; a.walking = false; L.off = 1; L.b = null; }
  setInterval(() => { try { const F = window.__fp26; if (!F || !F.rooms || !document.getElementById("fp26")) return; const nt = isNight();
      F.rooms.forEach(R => (R.acts || []).forEach(a => { if (!elig(R, a)) return; if (nt) { release(R, a); return; } if (!a.l30) adopt(a); else if (a.l30.off) { a.l30.off = 0; a.stay = false; a.wait = 0; } })); } catch (e) { console.warn("life30", e); } }, 250);

  /* ---------- 遠い層（E 11/29）：fp30 は主のいる層と前後しか動かさない（stepActs）。それより遠い層の子は、昼のあいだ止まったままだった
     （戻ると歩きかけの形のまま・欲求も進まない・静かな夜にも寝床へ行かない）。
     そこで、ここで 0.25秒おきに同じ暮らしの計算（tickOne）を回す。歩く速さも当たりも道探しも同じなので、戻ったときには「その間ずっと暮らしていた」位置とやることになっている。
     軽くするため：1回の dt は 0.25秒（歩くのは道の点の手前で止まるので、大きい dt でも壁は抜けない）・1回で回すのは 24体まで（多いときは順番に）。
     層の当たり（R.G）は fp30 が層を読みこんだときに作る。まだ一度も読みこんでいない層は道が探せないので、歩かせない：欲求だけ進めて、静かな夜はその場で眠る形にする */
  const FAR = { t: 0, k: 0, n: 0, ms: 0 };
  setInterval(() => { try { const F = window.__fp26; if (!HH || !F || !F.rooms || !document.getElementById("fp26") || isNight() || window.__nofar30) { FAR.t = 0; return; }
      const t = now(), dt = FAR.t ? Math.min(0.3, (t - FAR.t) / 1000) : 0.25; FAR.t = t; if (dt <= 0) return; const cr = HH.cur(), qn = QN30();
      const L = []; F.rooms.forEach((R, ri) => { if (Math.abs(ri - cr) <= 1 || R.classic) return; (R.acts || []).forEach(a => { if (elig(R, a) && !a.hide) L.push([R, a]); }); });
      if (!L.length) return; const t0 = now(), M = Math.min(L.length, 24), BUD0 = BUD; BUD = FAR.bud || (FAR.bud = { t: -1, n: 0 });   /* 重い計算の枠は、見ている層と別にする（見ている層の子が道を引けずに立ちつくさないよう） */
      try {
      for (let j = 0; j < M; j++) { const [R, a] = L[(FAR.k + j) % L.length], d2 = dt * L.length / M;   /* 順番待ちの子は、待った分だけ大きい dt（0.6秒まで） */
        if (R.G) { tickOne(R, a, Math.min(0.6, d2), HH); continue; }
        /* 当たりのない層：欲求だけ。静かな夜はふつうの子はその場で眠る（朝に戻す） */
        const n = needOf(a.m); n.slp = cl01(n.slp + d2 / 260); n.hun = cl01(n.hun + d2 / 170); n.soc = cl01(n.soc + d2 / 80);
        if (qn && !noct30(a.m)) { if (a.__fq == null) { a.__fq = a.mode || "idle"; a.mode = "sleep"; a.walking = false; } } else if (a.__fq != null) { a.mode = a.__fq; a.__fq = null; } }
      } finally { BUD = BUD0; }
      FAR.k = (FAR.k + M) % L.length; FAR.n += M; const d = now() - t0; FAR.ms += d; if (d > (FAR.max || 0)) FAR.max = d; ST.far = FAR; } catch (e) { console.warn("life30 far", e); } }, 250);

  /* 確かめる道具（tools/day30.js）用：いま何をしているか・体が入るか */
  window.__life30dbg = { st: ST, list: () => { const F = window.__fp26; if (!F) return []; const out = []; F.rooms.forEach((R, ri) => (R.acts || []).forEach(a => { if (!a.m || a.lord || a.hero) return; const B = a.l30 && a.l30.b; out.push({ ri, id: a.m.id, nick: a.m.nick, sp: a.sp, H: a.H, x: a.x, z: a.z, walking: !!a.walking, mode: a.mode, act: B ? B.act : null, ph: B && B.st ? (B.st.ph + (B.st.sub ? "/" + B.st.sub : "")) : null, job: B ? B.job : null, n: B ? { fat: +B.n.fat.toFixed(2), slp: +B.n.slp.toFixed(2), hun: +B.n.hun.toFixed(2), soc: +B.n.soc.toFixed(2) } : null, pt: a.pt && a.pt.m ? a.pt.m.id : null, look: a.look, go: B && B.go ? [B.go.x, B.go.z] : null }); })); return out; },
    fits: (ri, id, x, z) => { const F = window.__fp26, R = F && F.rooms[ri], a = R && (R.acts || []).find(q => q.m && q.m.id === id); return HH && a && R.G ? HH.fitsM(R, a, x, z) : null; } };
})();
