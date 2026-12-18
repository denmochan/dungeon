// ---- 侵略の戦い（試作）：草原の村の門を攻める ----
// ルール：櫓の上の村人は弓か魔法で撃つ／櫓に届くのは飛ぶ魔物と飛び道具を持つ魔物だけ／
//         門には体力があり地上の魔物がたたいて壊す／門が壊れると櫓も崩れ、上の村人は落ちて傷を負う
const INVFLY25 = { bat: 1, firebat: 1, eyebat: 1, ghost: 1, gargoyle: 1, dragon: 1, elderdragon: 1, bonedragon: 1, imp: 1, wraitheye: 1, eye: 1, ifrit: 1, sporewraith: 1, chimera: 1, flamechimera: 1 };
const INVRSK25 = { fire: "fire", inferno: "fire", dark: "eye", eye: "eye", sling: "rock" };
// 村の種類：人口と特色で、戦える人数・並び・強さが変わる
const INVVT25 = {
  farm: { name: "農村", pop: 100, fight: 0.24, mix: { front: 0.34, second: 0.24, arch: 0.26, caster: 0.08, healer: 0.08 }, mul: 1.0, gate: 1.0, text: "人口100。畑を守る素朴な村" },
  hunt: { name: "狩人の村", pop: 120, fight: 0.32, mix: { front: 0.22, second: 0.18, arch: 0.46, caster: 0.07, healer: 0.07 }, mul: 1.05, gate: 0.9, text: "人口120。弓を持てる者が多い" },
  war: { name: "砦の村", pop: 150, fight: 0.27, mix: { front: 0.42, second: 0.22, arch: 0.22, caster: 0.07, healer: 0.07 }, mul: 1.2, gate: 1.5, text: "人口150。争いが多く、守りが発達" } };
const INV25 = (() => { let spd0 = 2;
  let st = null;
  const R = () => Math.random();
  // 横向きの戦場：村は右、門は x=7.5 で左を向く。lat=縦の並び（z）、dep=門から左へのきょり
  const GX = 7.5, SK = 1.15, P = (lat, dep) => [GX - dep, lat], LT = (x, y, z) => [GX - (z - 2.6) * SK, y * SK, x * SK];
  const GATE = { x: GX, z: 0, top: 5.6 }, TOWER = [LT(-3, 4.4, 2.6), LT(3, 4.4, 2.6)].map(q => [q[0], q[2]]), UP = 4.4 * SK;
  const shotOf = m => { if (INVFLY25[m.sp] && /dragon|chimera|ifrit/.test(m.sp)) return "fire"; for (const k in (m.ref.sk || {})) if (INVRSK25[k]) return INVRSK25[k]; return null; };
  function start(list, vt, node){ const T = INVVT25[vt] || INVVT25.farm;
    const lv = node ? node.lv : 3, mul = (typeof heroMul5 === "function" ? heroMul5(lv) : 1) * T.mul * (node ? { village: 0.18, town: 0.26, city: 0.36, fort: 0.5, capital: 0.6 }[node.type] : 0.75) * (node && node.type === "capital" ? 1 - 0.12 * (typeof kkFx25 === "function" ? kkFx25(S, "wedge") : 0) : 1), tier = typeof heroTier === "function" ? heroTier(lv, false) : 0;
    const vil = [], W = x => { const zc = -5 + 7.6 * Math.sqrt(Math.max(0, 1 - (x / 17.5) ** 2)) - 0.75, q = LT(x, 0, zc); return [q[0], q[2]]; };
    // 部隊：n人で1つ。体力も攻撃も人数ぶん。倒れていくと人数が減る
    const mk = (job, base, x, z, up, role, nm) => { const J = (typeof JOB5 !== "undefined" && JOB5[base]) || { hp: 60, atk: 9 }, n = nm || 1, hp = Math.round(J.hp * mul * n);
      vil.push({ id: "h" + vil.length, job, key: job + ":" + tier, n, hp, max: hp, atk: Math.round(J.atk * mul * (0.55 + 0.45 * n)), x, z, hx: x, hz: z, up, role, cd: R() * 1.2, dead: false }); };
    const n = Math.min(60, Math.round((node ? node.pop : T.pop) * T.fight)), cnt = k => Math.max(1, Math.round(n * T.mix[k]));
    // 1隊3〜4人。横に並べる（1列6隊まで、はみ出たら前にもう1列）
    const row = (people, per, d0, dd, job, base, role) => { let sq = Math.max(1, Math.round(people / per)), r = 0; const all = sq; while (sq > 0) { const c = Math.min(5, sq), w = (c - 1) * 3.5;
        for (let k = 0; k < c; k++) { const [x, z] = P(-w / 2 + k * 3.5 + (r % 2) * 1.75, d0 + r * dd); mk(job, base, x, z, 0, role, Math.min(per, Math.max(1, people - (all - sq) * per - k * per) || per)); } sq -= c; r++; } };
    // 弓：櫓に1人ずつ→柵の上の通路に3人ずつ→あふれたら地上の後列
    let na = cnt("arch"); mk("mage", "mage", TOWER[0][0], TOWER[0][1], UP, "tower", 1); mk("hunter", "thief", TOWER[1][0], TOWER[1][1], UP, "tower", 1); na -= 2;
    [-7.3, 7.3, -10.3, 10.3].forEach(x => { if (na <= 0) return; const [wx, wz] = W(x); mk("hunter", "thief", wx, wz, 3.1 * SK, "wall", Math.min(3, na)); na -= 3; });
    row(cnt("front"), 4, 7.4, 2.4, "warrior", "warrior", "front"); row(cnt("second"), 4, 4.8, -1.5, "thief", "thief", "second");
    if (na > 0) row(na, 3, 3.2, -0.8, "hunter", "thief", "archer");
    const nc = cnt("caster"); for (let k = 0; k < Math.ceil(nc / 2); k++) { const [x, z] = P((k - (Math.ceil(nc / 2) - 1) / 2) * 3.4, 2.0); mk("mage", "mage", x, z, 0, "caster", Math.min(2, nc - k * 2)); }
    // 将軍：名前と★（★の数＝スキルの数）。門の前の真ん中に立つ
    for (let g = 0; g < (node ? node.gen : 0); g++) { const [x, z] = P((g - ((node.gen - 1) / 2)) * 3.2, 8.6); mk("knight", "knight", x, z, 0, "front", 1); const v = vil[vil.length - 1], star = Math.max(1, Math.min(5, Math.round(node.lv / 5)));
      v.general = 1; v.name = (typeof HERO_NAMES5 !== "undefined" ? HERO_NAMES5[(node.x * 7 + g * 13 | 0) % HERO_NAMES5.length] : "将軍") + " " + "★".repeat(star); v.hp = v.max = Math.round(v.max * (2 + star)); v.atk = Math.round(v.atk * (1.2 + star * 0.25)); v.key = "knight:" + Math.max(1, tier); }
    const nh = cnt("healer"); for (let k = 0; k < Math.ceil(nh / 2); k++) { const [x, z] = P((k % 2 ? 1 : -1) * (6.2 + Math.floor(k / 2) * 2), 3.4); mk("priest", "priest", x, z, 0, "healer", Math.min(2, nh - k * 2)); }
    // 魔物：前列・後列（編成で決める）。それぞれ縦に並べる
    const FW = Math.max(10, (Math.min(6, Math.round(cnt("front") / 4)) - 1) * 2.8 + 2), rows = { front: [], back: [] };
    list.forEach(m => rows[(window.__invRow || {})[m.id] || (INVFLY25[m.sp] || Object.keys(m.sk || {}).some(k => INVRSK25[k]) ? "back" : "front")].push(m));
    const slot = {}; ["front", "back"].forEach((rk, ri) => { const L = rows[rk], per = 7; L.forEach((m, k) => { const col = Math.floor(k / per), i = k % per, c = Math.min(per, L.length - col * per); slot[m.id] = { lat: (i - (c - 1) / 2) * 2.6, dep: 20 + ri * 3.4 + col * 2.4, row: rk }; }); });
    const mons = list.map((m, k) => { const hp = typeof monHp5 === "function" ? monHp5(m) : 50, sl = slot[m.id], [x, z] = P(sl.lat, sl.dep + R() * 0.5);
      return { id: "m" + m.id, ref: m, sp: m.sp, key: m.sp + ":" + (m.evos || 0), hp, max: hp, atk: typeof monAtk5 === "function" ? monAtk5(m) : 10, x, z, fly: !!INVFLY25[m.sp], shot: shotOf({ sp: m.sp, ref: m }), cd: 0.5 + R(), dead: false, row: sl.row, lx: Math.max(-FW / 2, Math.min(FW / 2, sl.lat)) }; });
    st = { vil, mons, gate: { hp: 0, max: 0, broken: false }, vt: T, t: 0, step: 0, over: null, pops: [], hits: [], spd: spd0 };
    st.gate.hp = st.gate.max = Math.round((60 + 1.1 * (node ? node.pop : T.pop)) * T.gate * (node ? 1 + node.lv / 10 : 1));   // 門の固さは村の大きさで決まる（連れていく数では変わらない）
    vil.forEach(v => { if (v.role === "front" || v.role === "second") v.adv = v.role === "front" ? 5.5 : 4.5; });
    // 城の中の守り：後ろの列の半分と僧侶は門の内側にこもる。門を破らないと倒せない（門が飾りになっていた）
    { const sec = vil.filter(v => v.role === "second"); sec.slice(0, Math.max(1, Math.ceil(sec.length / 2))).concat(vil.filter(v => v.role === "healer")).forEach((v, k) => { v.inner = 1; v.adv = 0; const [x, z] = [GX + 3.2 + (k % 3) * 2.2, ((k % 2) ? 1 : -1) * (1.2 + Math.floor(k / 2) * 1.6)]; v.x = v.hx = x; v.z = v.hz = Math.max(-6, Math.min(6, z)); }); }   // 前の列は門の前から道へ出てきて迎え撃つ
    return st; }
  const near = (a, L) => L.filter(b => !b.dead).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0];
  const hit = (a, b, d, far, shot) => { const kk = a && a.ref && st.mons.includes(a) ? 1 + (a.fly ? (typeof kkFx25 === "function" ? kkFx25(S, "fly") : 0) : 0) + (b.up ? (typeof kkFx25 === "function" ? kkFx25(S, "tower") : 0) : 0) : 1; d = Math.max(1, Math.round(d * kk * (0.85 + R() * 0.3) * (b.up ? 0.5 : 1))); b.hp -= d; const kill = b.hp <= 0 && !b.dead; if (kill) b.dead = true;
    const aid = a.n ? a.id + "_0" : a.id, bid = b.n ? b.id + "_0" : b.id;
    st.hits.push({ a: aid, b: bid, d, kill: kill, far: !!far, shot: shot || null, big: d > b.max * 0.3 });
    if (a.n > 1 && B3 && typeof play25 === "function") for (let k = 1; k < alive(a); k++) { const A = B3.A[a.id + "_" + k]; if (A) play25(A, "atk", 0.42); } };
  const alive = v => v.dead ? 0 : Math.max(1, Math.ceil(v.n * Math.max(0, v.hp) / v.max));
  function sim(dt){ if (!st || st.over) return; dt *= 1.5; st.t += dt;   /* ×4でも長かった：全体を1.5倍速く */
    const V = st.vil.filter(v => !v.dead && (!v.inner || st.gate.broken)), M = st.mons.filter(m => !m.dead), ground = V.filter(v => !v.up);   /* こもった守りは門が破れるまで見えない相手 */
    // 魔物
    M.forEach(m => { m.cd -= dt;
      let tgt = null, toGate = false;
      const canUp = m.fly || !!m.shot, ups = V.filter(v => v.up);
      if (canUp && ups.length && (!ground.length || R() < 0.02 || m.tgt && m.tgt.up && !m.tgt.dead)) tgt = m.tgt && !m.tgt.dead && m.tgt.up ? m.tgt : near(m, ups);
      if (!tgt && ground.length) { const cur = m.tgt && !m.tgt.dead && !m.tgt.up ? m.tgt : null, cand = cur || near({ x: m.x, z: st.gate.broken ? m.z : m.lx * 0.7 + m.z * 0.3 }, ground);
        const crowd = M.filter(o => o !== m && o.tgt === cand).length; tgt = (!cur && crowd >= 2 && !st.gate.broken && !m.shot) ? null : cand; }
      if (!tgt && !st.gate.broken) toGate = true;
      if (!tgt && st.gate.broken) tgt = near(m, V);
      m.tgt = tgt;
      const reach = m.shot ? 6.5 : 2.0 + (B3 && B3.size[m.key] || 1) * 0.5;   /* 近づいて殴り合う（離れて撃ち合って見えた） */
      let tx, tz;
      if (toGate) { tz = m.gx != null ? m.gx : (m.gx = Math.max(-2.2, Math.min(2.2, m.lx * 0.4 + (R() - 0.5) * 1.2))); tx = GATE.x - 2.6 - (B3 && B3.size[m.key] || 1) * 0.5; }
      else if (tgt) { const dx = m.x - tgt.x, dz = m.z - tgt.z, L = Math.hypot(dx, dz) || 1, want = tgt.up ? (m.fly && !m.shot ? 1.4 : 5.0) : reach * 0.92; tx = Math.min(tgt.up ? tgt.x - 1.8 : 99, tgt.x + dx / L * want); tz = tgt.z + dz / L * want; }
      else return;
      const ddx = tx - m.x, ddz = tz - m.z, dd = Math.hypot(ddx, ddz), sp = (m.row === "back" && !m.shot && st.t < 5 ? 1.2 : 2.6) * dt;
      if (dd > 0.2) { m.x += ddx / dd * Math.min(dd, sp); m.z += ddz / dd * Math.min(dd, sp); }
      const inR = toGate ? dd < 0.5 : tgt && Math.hypot(m.x - tgt.x, m.z - tgt.z) < (tgt.up ? (m.fly && !m.shot ? 2.9 : 6.5) : reach + 0.3);
      if (inR && m.cd <= 0) { m.cd = 1.3 + R() * 0.4;
        if (toGate) { const d = Math.max(1, Math.round(m.atk * (1 + (typeof kkFx25 === "function" ? kkFx25(S, "gate") : 0)) * (0.85 + R() * 0.3) * (m.fly ? 0.5 : 1))); st.gate.hp -= d; st.pops.push({ txt: d + "", at: st.t, z: GATE.z + (R() - 0.5) * 2, col: "#ffd27a" }); const A = B3 && B3.A[m.id]; if (A && typeof play25 === "function") { play25(A, "atk", 0.42); A.lunge = [GATE.x - m.x, GATE.z - m.z]; } if (B3) B3.shake = Math.max(B3.shake || 0, 0.06);
          if (st.gate.hp <= 0 && !st.gate.broken) breakGate(); }
        else hit(m, tgt, m.atk, !!m.shot && !(tgt.up && m.fly), m.shot); } });
    // 村人：隊列を守りながら戦う
    const fronts = V.filter(v => v.role === "front");
    // 前の列に穴があいたら、控えが埋める
    st.vil.filter(v => v.role === "front" && v.dead && !v.filled).forEach(d => { const c = V.filter(v => v.role === "second").sort((p, q) => Math.hypot(p.x - d.hx, p.z - d.hz) - Math.hypot(q.x - d.hx, q.z - d.hz))[0]; if (c) { c.role = "front"; c.hx = d.hx; c.hz = d.hz; d.filled = true; } });
    V.forEach(v => { if (v.adv > 0 && st.t > 1) { const k = Math.min(v.adv, 1.4 * dt); v.adv -= k; v.hx -= k; } });
    V.forEach(v => { v.cd -= dt; if (v.inner && !st.gate.broken) return; const t = near(v, M); if (!t) return; const dTo = Math.hypot(t.x - v.x, t.z - v.z);
      if (v.up) { if (v.cd <= 0 && dTo < 17) { v.cd = (v.role === "wall" ? 1.8 : 1.5) + R() * 0.5; hit(v, t, v.atk, true, null); } return; }
      if (v.role === "healer") { if (v.cd <= 0) { const w = V.filter(o => o.hp < o.max && Math.hypot(o.x - v.x, o.z - v.z) < 9).sort((p, q) => p.hp / p.max - q.hp / q.max)[0]; v.cd = 2.6 + R() * 0.6;
          if (w) { const h = Math.min(w.max - w.hp, Math.round(v.atk * 2.2)); w.hp += h; if (B3) B3.pops.push({ who: w.id + "_0", txt: "+" + h, at: B3.now, col: "#7cf09a" }); const A = B3 && B3.A[v.id + "_0"]; if (A && typeof play25 === "function") play25(A, "atk", 0.42); } } return; }
      if (v.role === "archer") { if (v.cd <= 0 && dTo < 14) { v.cd = 1.8 + R() * 0.5; hit(v, t, v.atk, true, "arrow"); } return; }
      if (v.role === "caster") { if (v.cd <= 0 && dTo < 10) { v.cd = 2.0 + R() * 0.5; hit(v, t, v.atk * 1.2, true, "magic"); } return; }
      const free = st.gate.broken, leash = free ? 40 : v.role === "front" ? 1.6 : 2.4;
      let tx = v.hx, tz = v.hz; if (free || Math.hypot(t.x - v.hx, t.z - v.hz) < leash + 1.6) { const L = dTo || 1; tx = t.x + (v.x - t.x) / L * 2.2; tz = t.z + (v.z - t.z) / L * 2.2; if (!free) { const ox = tx - v.hx, oz = tz - v.hz, oL = Math.hypot(ox, oz); if (oL > leash) { tx = v.hx + ox / oL * leash; tz = v.hz + oz / oL * leash; } } }
      const ddx = tx - v.x, ddz = tz - v.z, dd = Math.hypot(ddx, ddz), sp = 3.4 * dt; if (dd > 0.2) { v.x += ddx / dd * Math.min(dd, sp); v.z += ddz / dd * Math.min(dd, sp); }
      if (dTo < 2.9 + ((B3 && B3.size[t.key]) || 1) * 0.5 && v.cd <= 0) { v.cd = 1.2 + R() * 0.4; hit(v, t, v.atk, false, null); } });
    // 重なりをほどく（地上どうし）
    const G = st.mons.filter(m => !m.dead).concat(st.vil.filter(v => !v.dead && !v.up)), rad = u => (u.n ? (u.n > 2 ? 1.7 : u.n > 1 ? 1.3 : 0.7) : 0.8) * ((B3 && B3.size[u.key]) || 1);
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, need = rad(a) + rad(b);
      if (d < need) { const push = (need - d) * 0.5 * Math.min(1, dt * 8), ux = dx / d, uz = dz / d, fa = a.role === "front" ? 0.2 : 1, fb = b.role === "front" ? 0.2 : 1; a.x -= ux * push * fa; a.z -= uz * push * fa; b.x += ux * push * fb; b.z += uz * push * fb; } }
    if (!st.vil.some(v => !v.dead)) end(true); else if (!st.mons.some(m => !m.dead)) end(false);
    else if (st.gate.broken && !st.flee28) { const left = st.vil.filter(v => !v.dead).reduce((a, v) => a + alive(v), 0), all = st.vil.reduce((a, v) => a + (v.n || 1), 0); if (left <= Math.max(2, Math.round(all * 0.12))) { st.flee28 = 1; st.vil.forEach(v => { v.dead = true; }); st.banner = { txt: "残りの守りは逃げ出した！", at: st.t }; end(true); } } }   /* 最後の数人を待つ時間が長かった */
  function breakGate(){ st.gate.broken = true; st.gate.hp = 0; st.brokeAt = st.t;
    st.vil.forEach(v => { if (!v.up || v.dead || v.role !== "tower") return; v.up = 0; v.x -= 1.6; v.z += Math.sign(v.z) * 0.6; v.hx = v.x; v.hz = v.z; const d = Math.round(v.max * 0.3); v.hp -= d; st.hits.push({ a: null, b: v.id + "_0", d, kill: v.hp <= 0, big: true }); if (v.hp <= 0) v.dead = true; });
    st.banner = { txt: "門を破った！", at: st.t };   // 門の上ではなく、画面の上の帯の下に大きく出す（撃破！や数字と重なっていた）
    window.__INVADE25 = "v_side_b"; if (B3 && B3.C) { B3.roomKey = roomKey25(0); setRoom25(0); } }
  function end(win){ st.over = win ? "win" : "lose"; setTimeout(() => showEnd(win), 1400); }
  // 画面に渡す
  function want(now, dt){ if (!st) return {}; if (B3 && B3.C && B3.C.bgReady && !B3.C.bgReady()) return want0(); if (innerWidth >= innerHeight || (typeof portrait77 === "function" && !portrait77())) { let t = Math.min(0.5, dt) * st.spd; while (t > 1e-4) { const k = Math.min(0.1, t); sim(k); t -= k; } }   /* 縦のあいだは止める。重い機種でもゆっくりにならないよう細かく刻む */
    N.hit25.push(...st.hits.filter(h => h.b)); st.hits = []; return want0(); }
  function want0(){ const W = {};
    st.mons.forEach(m => { if (m.dead && !(B3 && B3.A[m.id])) return; W[m.id] = { x: m.x, z: m.z, key: m.key, hp: Math.max(0, m.hp) / m.max, down: m.dead, name: m.ref.nick, fixed: 1, team: 1 }; });
    const OFF = [[0, -0.7], [0.9, 0.7], [0.8, 1.1], [1.6, 0]], OFFW = [[0, 0], [0, -0.9], [0, 0.9]];
    st.vil.forEach(v => { const m = v.dead ? 1 : v.up ? 1 : Math.min(2, alive(v)); for (let k = 0; k < m; k++) { const id = v.id + "_" + k; if (v.dead && !(B3 && B3.A[id])) continue; const o = (v.up ? OFFW : OFF)[k] || [0, 0];
      W[id] = { x: v.x + o[0], z: v.z + o[1], key: v.key, hp: Math.max(0, v.hp) / v.max, down: v.dead, name: v.general ? v.name : null, fixed: 1, up: v.up || 0, nobar: k > 0, team: 2 }; } });
    return W; }
  // 門の体力と「門を破った！」
  function overlay(g, now, r){ if (!st || !B3) return; const k = Math.max(0, st.gate.hp) / st.gate.max;
    { // 上のまん中に、門の体力と両軍の残り（宙に浮いた「門」の札はやめた）
      const mA = st.mons.filter(m => !m.dead).length, vA = st.vil.filter(v => !v.dead).reduce((a, v) => a + Math.max(1, Math.round((v.n || 1) * Math.max(0, v.hp) / v.max)), 0), v0 = st.vil.reduce((a, v) => a + (v.n || 1), 0);
      const W2 = Math.min(360, r.width - 40), x0 = (r.width - W2) / 2, y0 = 8; g.fillStyle = "rgba(10,7,6,.85)"; g.fillRect(x0, y0, W2, 34);
      g.textAlign = "left"; g.font = "700 11px system-ui,sans-serif"; g.fillStyle = "#cfe4ff"; g.fillText(`魔物 ${mA}/${st.mons.length}`, x0 + 8, y0 + 14);
      g.textAlign = "right"; g.fillStyle = "#ffb0a0"; g.fillText(`守り ${vA}/${v0}人`, x0 + W2 - 8, y0 + 14);
      g.textAlign = "center"; g.fillStyle = "#f3e6c0"; g.fillText(st.gate.broken ? "門 破壊！" : `門 ${Math.max(0, Math.round(st.gate.hp))}/${st.gate.max}`, x0 + W2 / 2, y0 + 14);
      const bw = W2 - 16; g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(x0 + 8, y0 + 21, bw, 7); g.fillStyle = st.gate.broken ? "#777" : "#d9a441"; g.fillRect(x0 + 8, y0 + 22, bw * k, 5); }
    if (st.banner && st.t - st.banner.at < 2.4) { const k = (st.t - st.banner.at) / 2.4, y = 78; g.globalAlpha = Math.min(1, 3 * (1 - k)); g.font = "900 26px system-ui,sans-serif"; g.textAlign = "center"; g.lineWidth = 6; g.strokeStyle = "rgba(20,8,6,.9)"; g.strokeText(st.banner.txt, r.width / 2, y); g.fillStyle = "#ffe9a0"; g.fillText(st.banner.txt, r.width / 2, y); g.globalAlpha = 1; }
    // 門の場所の目印（地面の高さに小さく。門がどこか絵でわかるように）
    if (false) { const q = B3.C.toScreen([GATE.x, 0.4, GATE.z]); g.font = "800 11px system-ui,sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText("▼ 門", q[0], q[1] - 34); g.fillStyle = "#f3e6c0"; g.fillText("▼ 門", q[0], q[1] - 34); }
    st.pops = st.pops.filter(p => st.t - p.at < (p.big ? 2.2 : 1.0));
    st.pops.forEach(p => { const q = B3.C.toScreen([GATE.x, GATE.top - 0.6, p.z]), kk = (st.t - p.at) / (p.big ? 2.2 : 1.0); g.globalAlpha = Math.min(1, 2.5 * (1 - kk));
      g.font = `900 ${p.big ? 22 : 13}px system-ui,sans-serif`; g.lineWidth = 4; g.strokeStyle = "rgba(20,8,6,.9)"; const y = q[1] - 10 - kk * (p.big ? 30 : 22); g.strokeText(p.txt, q[0], y); g.fillStyle = p.col; g.fillText(p.txt, q[0], y); g.globalAlpha = 1; }); }
  // 門：木の両開きの扉を、門の場所に描く（焼いた背景では塔と壁のかげで見えなかった）。叩かれると揺れ、ひびが入り、破れると木っ端が飛ぶ
  function gate(g, now){ if (!st || !B3) return; const H = 2.9, k = Math.max(0, st.gate.hp) / st.gate.max, last = st.pops.length ? st.pops[st.pops.length - 1].at : -9, wob = st.t - last < 0.18 ? Math.sin((st.t - last) * 70) * 2.5 : 0;
    const b = B3.C.toScreen([GATE.x - 0.3, 0, GATE.z]), t = B3.C.toScreen([GATE.x - 0.3, H, GATE.z]), h = b[1] - t[1], w = h * 0.9, x0 = b[0] - w / 2 + wob, y0 = t[1], u = h / 60;   /* 門は正面向きの絵で（壁の向きのままだと横から見て細い線になった） */
    const door = (x, y, ww, hh, top) => { g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + top); g.quadraticCurveTo(x + ww / 2, y - top * 0.2, x + ww, y + top); g.lineTo(x + ww, y + hh); g.closePath(); };
    g.save(); g.lineJoin = "round";
    // 石のアーチ
    g.fillStyle = "#4a4540"; door(x0 - 6 * u, y0 - 5 * u, w + 12 * u, h + 5 * u, 14 * u); g.fill(); g.strokeStyle = "#1c1a18"; g.lineWidth = 2; g.stroke();
    g.strokeStyle = "rgba(20,18,16,.6)"; g.lineWidth = 1; for (let n = 0; n < 5; n++) { const yy = y0 + 10 * u + n * h / 5; g.beginPath(); g.moveTo(x0 - 6 * u, yy); g.lineTo(x0 - 1 * u, yy); g.moveTo(x0 + w + u, yy); g.lineTo(x0 + w + 6 * u, yy); g.stroke(); }
    if (!st.gate.broken) {
      const c = [Math.round(110 - 40 * (1 - k)), Math.round(72 - 28 * (1 - k)), Math.round(40 - 16 * (1 - k))];
      g.fillStyle = `rgb(${c})`; door(x0, y0, w, h, 12 * u); g.fill(); g.strokeStyle = "#2a1a0e"; g.lineWidth = 2; g.stroke();
      g.strokeStyle = "rgba(40,22,10,.8)"; g.lineWidth = 1.2; for (let n = 1; n < 6; n++) { const x = x0 + w * n / 6; g.beginPath(); g.moveTo(x, y0 + (n === 3 ? 0 : 6 * u)); g.lineTo(x, y0 + h); g.stroke(); }
      g.strokeStyle = "#1a1208"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + w / 2, y0 + 2 * u); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
      [0.32, 0.78].forEach(q => { const yy = y0 + h * q; g.fillStyle = "#34343a"; g.fillRect(x0 + 1, yy, w - 2, 5 * u); g.fillStyle = "#a0a0a8"; for (let n = 0; n < 6; n++) { g.beginPath(); g.arc(x0 + w * (n + 0.5) / 6, yy + 2.5 * u, 1.2 * u, 0, 7); g.fill(); } });
      g.fillStyle = "#c9a24a"; [-1, 1].forEach(sd => { g.beginPath(); g.arc(x0 + w / 2 + sd * 4 * u, y0 + h * 0.55, 2 * u, 0, 7); g.fill(); });
      if (k < 0.7) { g.strokeStyle = "rgba(15,8,3,.95)"; g.lineWidth = 1.6; const cr = [[0.2, 0.15, 0.32, 0.4, 0.22, 0.6], [0.7, 0.2, 0.62, 0.45, 0.8, 0.7], [0.45, 0.62, 0.36, 0.85, 0.48, 0.98], [0.86, 0.45, 0.72, 0.6, 0.9, 0.9]].slice(0, k < 0.35 ? 4 : 2);
        cr.forEach(q => { g.beginPath(); g.moveTo(x0 + w * q[0], y0 + h * q[1]); g.lineTo(x0 + w * q[2], y0 + h * q[3]); g.lineTo(x0 + w * q[4], y0 + h * q[5]); g.stroke(); }); }
      if (k < 0.35) { g.fillStyle = "rgba(10,6,3,.85)"; g.beginPath(); g.moveTo(x0 + w * 0.42, y0 + h * 0.5); g.lineTo(x0 + w * 0.55, y0 + h * 0.44); g.lineTo(x0 + w * 0.6, y0 + h * 0.6); g.lineTo(x0 + w * 0.47, y0 + h * 0.66); g.closePath(); g.fill(); }
    } else {
      g.fillStyle = "#120c08"; door(x0, y0, w, h, 12 * u); g.fill();
      g.fillStyle = "#5a3a22"; g.strokeStyle = "#1e120a"; g.lineWidth = 2;
      [[0, 0.3, 0.55], [0.72, 1, 0.4]].forEach(([a, z, top]) => { g.beginPath(); g.moveTo(x0 + w * a, y0 + h); g.lineTo(x0 + w * z, y0 + h); g.lineTo(x0 + w * z, y0 + h * (1 - top)); g.lineTo(x0 + w * (a + z) / 2, y0 + h * (1 - top * 0.6)); g.lineTo(x0 + w * a, y0 + h * (1 - top * 0.85)); g.closePath(); g.fill(); g.stroke(); });
      const tt = st.t - (st.brokeAt || 0); if (tt < 1.6) { const cx = x0 + w / 2, cy = y0 + h * 0.5; if (!st.splint) { st.splint = Array.from({ length: 24 }, () => ({ vx: -(30 + Math.random() * 170), vy: -(50 + Math.random() * 150), r: Math.random() * 6, w: (3 + Math.random() * 8) * u })); if (B3) B3.shake = Math.max(B3.shake || 0, 0.6); }
        st.splint.forEach(q => { g.save(); g.globalAlpha = Math.max(0, 1 - tt / 1.6); g.translate(cx + q.vx * tt, cy + q.vy * tt + 260 * tt * tt); g.rotate(q.r + tt * 9); g.fillStyle = "#7a5030"; g.fillRect(-q.w / 2, -1.5, q.w, 3); g.restore(); });
        g.globalAlpha = Math.max(0, 0.6 * (1 - tt / 1.2)); g.fillStyle = "#b8a488"; for (let n = 0; n < 6; n++) { g.beginPath(); g.arc(x0 + w * n / 5 - tt * 30, y0 + h - tt * 10, (8 + tt * 30) * u, 0, 7); g.fill(); } g.globalAlpha = 1; } }
    g.restore(); }
  // 拠点の守りの強さ（実際に並べてみて数える）。体力の合計×攻撃の合計＝数の二乗に効く強さ
  function est(node){ const old = st; let r = { hp: 1, atk: 1, n: 0 }; try { start([], node.vt, node); r = { hp: st.vil.reduce((a, v) => a + v.max, 0) + st.gate.max * 0.5, atk: st.vil.reduce((a, v) => a + v.atk, 0), n: st.vil.reduce((a, v) => a + (v.n || 1), 0) }; } catch (e) {} st = old; return r; }
  return { start, want, overlay, gate, est, run(dt){ sim(dt); }, swap(v){ const o = st; st = v; return o; }, get st(){ return st; }, set spd(v){ spd0 = v; if (st) st.spd = v; } };
})();

// ---- 入口・編成・戦闘の画面 ----
let invBox25 = null;
function invClose25(){ try { B3 && B3.C && B3.C.destroy(); } catch (e) {} B3 = null; if (invBox25) invBox25.remove(); invBox25 = null; window.__INVADE25 = 0; N = window.__invN0 || null; try { if (typeof save === "function") save(); } catch (e) {} }
function invOpenForm25(node){ if (typeof S === "undefined" || !S || !S.mons) return; node = node || window.__invNode || null;
  const el = document.createElement("div"); el.className = "inv25form";
  const ms = S.mons.slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)); const pick = new Set(ms.map(m => m.id)); let vt = window.__invVT || "farm"; const rowOf = m => (window.__invRow = window.__invRow || {})[m.id] || (INVFLY25[m.sp] || Object.keys(m.sk || {}).some(k => INVRSK25[k]) ? "back" : "front");
  const draw = () => { el.innerHTML = `<div class="inv25card"><h3>⚔ ${node ? node.name + "を攻める" : "侵略（試作）：草原の村"}</h3><div class="inv25vt" style="${node ? "display:none" : ""}">${Object.entries(INVVT25).map(([k, T]) => `<button data-vt="${k}" class="${k === vt ? "on" : ""}"><b>${T.name}</b><small>${T.text}・守り${Math.min(44, Math.round(T.pop * T.fight))}人</small></button>`).join("")}</div><div class="inv25hint">連れていく魔物をえらぶ（何体でも）。「前列／後列」をタップで切りかえ。門を壊して村人を倒せば勝ち。戦いはスマホを横にして見る。</div>
    <div class="inv25list">${ms.map(m => `<label class="${pick.has(m.id) ? "on" : ""}"><input type="checkbox" data-id="${m.id}" ${pick.has(m.id) ? "checked" : ""}>${typeof img === "function" ? img(m.sp, m.evos || 0, "sp") : ""}<span>${m.nick || m.sp}<small> Lv${m.lv || 1}${INVFLY25[m.sp] ? "・飛" : ""}${Object.keys(m.sk || {}).some(k => INVRSK25[k]) ? "・遠" : ""}</small></span>${pick.has(m.id) ? `<i class="inv25row" data-row="${m.id}">${rowOf(m) === "back" ? "後列" : "前列"}</i>` : ""}</label>`).join("")}</div>
    <div class="inv25btns"><button class="inv25go" ${pick.size ? "" : "disabled"}>出撃（${pick.size}体）</button><button class="inv25no">やめる</button></div></div>`;
    el.querySelectorAll("input").forEach(c => c.onchange = () => { const id = +c.dataset.id; if (c.checked) pick.add(id); else pick.delete(id); draw(); });
    el.querySelectorAll("[data-row]").forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); const m = ms.find(q => q.id === +b.dataset.row); window.__invRow[m.id] = rowOf(m) === "back" ? "front" : "back"; draw(); });
    el.querySelectorAll("[data-vt]").forEach(b => b.onclick = () => { vt = window.__invVT = b.dataset.vt; draw(); });
    el.querySelector(".inv25no").onclick = () => el.remove();
    el.querySelector(".inv25go").onclick = () => { el.remove(); invStart25(ms.filter(m => pick.has(m.id)), node ? node.vt : vt, node); }; };
  draw(); document.body.appendChild(el); }
function invStart25(list, vt, node){ window.__invNode = node || null;
  window.__invN0 = typeof N !== "undefined" ? N : null; window.__INVADE25 = "v_side"; window.__INVBACK = 0;
  INV25.start(list, vt, node); window.__invVT = vt; N = { t: 0, mons: [], heroes: [], hit25: [], lord: { hp: S.lord.hp, max: S.lord.hp, down: false }, done: false, inv: 1 };
  const wrap = document.createElement("div"); wrap.className = "inv25wrap"; invBox25 = wrap;
  wrap.innerHTML = `<div id="b3d25"><canvas class="b3cv"></canvas><canvas class="b3ov"></canvas><div class="b3tabs"></div><div class="b3info"></div></div><div class="inv25bar"><button data-s="1" class="on">×1</button><button data-s="2">×2</button><button data-s="4">×4</button><button class="inv25x">退く</button></div><div class="inv25drag">← 指で左右にずらせる →</div><div class="inv25rot"><div>📱↻<br>スマホを横にしてね</div></div>`;
  document.body.appendChild(wrap);
  const box = wrap.querySelector("#b3d25"), cv = box.querySelector(".b3cv"), info = { set textContent(v){ const e = box.querySelector(".b3info"); if (e) e.textContent = v; } };
  B3 = { box, cv, ov: box.querySelector(".b3ov"), N, A: {}, fx: [], pops: [], tgt: {}, ang: {}, spots: {}, hi: 0, size: {}, room: 0, roomKey: null, pin: 0, follow: false, now: 0 };
  const C = Cave3D24(cv, info, { vk: 1.5, actors: frame25, noActorBake: true }); B3.C = C; if (!C) { invClose25(); return; }
  C.st.scale = 2; C.st.zoom = 0.9;
  const K = {}; const add = (sp, evo) => { const key = sp + ":" + evo; if (!K[key] && SP3D24[kitOf24(sp)]) K[key] = { key, sp, evo }; };
  INV25.st.mons.forEach(m => add(m.sp, m.ref.evos || 0)); INV25.st.vil.forEach(v => add(v.job, +v.key.split(":")[1]));
  const kinds = Object.values(K); kinds.forEach(k => { const c = { sp: k.sp, evo: k.evo }; B3.size[k.key] = Math.max(0.8, sclOf24(c) * (SPBOUND24[kitOf24(k.sp)][1] / 1.6)); });
  B3.roomKey = roomKey25(0); setRoom25(0); C.setKinds(kinds, bakeRoom25());
  kinds.forEach(k => { const c = { sp: k.sp, evo: k.evo }, scl = sclOf24(c), msc = Math.min(2.2, 1 + (scl - 1) * 0.6), L = (typeof CHR3D24 !== "undefined" && CHR3D24[k.sp]) || null;
    const bip = ["goblin", "skeleton", "imp", "kobold", "orc", "golem", "human", "demon", "gobx", "lich", "noble"].includes(kitOf24(k.sp));
    const pp = typeof PPU25 !== "undefined" && PPU25[k.sp + ":" + k.evo]; if (L) C.useStrip(k.key, L[Math.min(L.length - 1, k.evo)] || L[0], pp ? pp[0] : 36 * msc / scl, !bip);
    if (typeof BACK25 !== "undefined" && BACK25[k.sp]) C.useStrip(k.key + "~b", "back/" + k.sp + "_" + Math.min(2, k.evo) + ".webp?v=" + BACK25[k.sp], (typeof BACKPPU25 !== "undefined" && BACKPPU25[k.sp + ":" + Math.min(2, k.evo)]) || (pp ? pp[0] : 36 * msc / scl), !bip); });
  wrap.querySelectorAll(".inv25bar [data-s]").forEach(b => b.onclick = () => { INV25.spd = +b.dataset.s; try { localStorage.setItem("inv25spd", b.dataset.s); } catch (e) {} wrap.querySelectorAll(".inv25bar [data-s]").forEach(x => x.classList.toggle("on", x === b)); });
  try { const sv = localStorage.getItem("inv25spd") || "2"; if (sv) { const b = wrap.querySelector(`.inv25bar [data-s="${sv}"]`); if (b) setTimeout(() => b.onclick(), 0); } } catch (e) {}
  { const bx = wrap.querySelector(".inv25x"); bx.onclick = () => { if (wrap.querySelector(".inv25ask")) return; const sp = INV25.st ? INV25.st.spd : 2; if (INV25.st) INV25.st.spd = 0;   /* 退く：戦いを止めて、大きな確認を出す（2回押す方式は押せていなかった） */
    const d = document.createElement("div"); d.className = "inv25ask"; d.innerHTML = `<div class="inv25card"><h3>退きますか？</h3><div class="inv25hint">報酬はなし。連れてきた魔物はみんな迷宮に戻る</div><div class="inv25btns"><button class="go">🏳 退く</button><button class="no">⚔ 戦いを続ける</button></div></div>`;
    d.querySelector(".go").onclick = () => { invClose25(); invOpenMap25(); }; d.querySelector(".no").onclick = () => { d.remove(); if (INV25.st) INV25.st.spd = sp; }; wrap.appendChild(d); }; } }
// 負けたわけと次の一手（防衛の結果画面と同じ考え方）
const invOur25 = L => ({ hp: L.reduce((a, m) => a + (typeof monHp5 === "function" ? monHp5(m) : 50), 0), atk: L.reduce((a, m) => a + (typeof monAtk5 === "function" ? monAtk5(m) : 10), 0) });
const invX25 = (th, us) => Math.sqrt((th.hp * th.atk) / Math.max(1, us.hp * us.atk));   // 守り÷こちら（1なら互角、2なら今の2倍の力が要る）
function invWhy25(st){ const al = v => !v.dead, V = st.vil, up = V.filter(v => v.up && al(v)).length, heal = V.filter(v => v.role === "healer" && al(v)).length, gen = V.filter(v => v.general && al(v)).length,
    ground = V.filter(v => !v.up && al(v)).length, ground0 = V.filter(v => !v.up).length, flyOrShot = st.mons.filter(m => m.fly || m.shot).length,
    X = invX25({ hp: V.reduce((a, v) => a + v.max, 0) + st.gate.max * 0.5, atk: V.reduce((a, v) => a + v.atk, 0) }, { hp: st.mons.reduce((a, m) => a + m.max, 0), atk: st.mons.reduce((a, m) => a + m.atk, 0) }), need = X, tips = [];
  const backFly = st.mons.filter(m => m.row === "back" && (m.fly || m.shot)).length;
  if (!st.gate.broken && ground > ground0 * 0.5) tips.push(need > 1.05 ? "門の前の守りが厚かった → 数を増やすのがいちばん効く。体力の高い子を前列に" : "門の前の守りが厚かった → 体力の高い子を前列に、弱い子は後列に");
  if (up >= 2 && flyOrShot < 2) tips.push(`櫓と柵の弓が${up}隊残っていた → 飛ぶ子・飛び道具を持つ子でないと上に届かない`);
  if (heal && !backFly) tips.push("僧侶が後ろで回復していた → 後列に飛ぶ子を入れると狙いにいく"); else if (heal) tips.push("僧侶が後ろで回復していた → 飛ぶ子を増やすか、育ててから");
  if (gen) tips.push("将軍が残っていた → 強い子を育ててから");
  const est = `戦力の目安：こちら 100 ／ 守り ${Math.round(100 * X)}` + (X > 1.05 ? `（いまの${X.toFixed(1)}倍の力が要る）` : "（力では負けていない。並べ方と相性しだい）");
  if (!tips.length) tips.push(need > 1.05 ? "まだ力が足りない → 防衛で育てる・数を増やす" : "あと一歩 → 進化させる、強い子を前列に");
  return `<div class="inv25why"><b>次の一手</b>${tips.slice(0, 3).map(t => `<div>・${t}</div>`).join("")}<div class="inv25est">${est}</div></div>`; }
function showEnd(win){ if (!invBox25) return; const st = INV25.st, dead = st.mons.filter(m => m.dead).length; if (win && window.__invNode) { invReward25(window.__invNode, st); return; }
  const d = document.createElement("div"); d.className = "inv25end"; d.innerHTML = `<div class="inv25card"><h3>${win ? "🏴 村を落とした！" : "💀 退却…"}</h3><div class="inv25hint">倒れた魔物 ${dead}/${st.mons.length}体・門 ${st.gate.broken ? "破壊" : "残り" + Math.max(0, st.gate.hp) + "/" + st.gate.max}</div>${win ? "" : invWhy25(st)}
    <div class="inv25btns"><button class="inv25go">もう一度</button><button class="inv25no">閉じる</button></div></div>`;
  invBox25.appendChild(d); d.querySelector(".inv25no").onclick = () => { invClose25(); if (window.__invNode) invOpenMap25(); }; d.querySelector(".inv25go").onclick = () => { const L = st.mons.map(m => m.ref); invClose25(); invStart25(L, window.__invNode ? window.__invNode.vt : window.__invVT, window.__invNode || null); }; }
// 入口：URLに #invade があるとき、画面の左下に「侵略（試作）」ボタンを出す
(function invEntry25(){ const put = () => { if (!/invade/.test(location.hash) || document.querySelector(".inv25btn")) return; const b = document.createElement("button"); b.className = "inv25btn"; b.textContent = "⚔ 侵略（試作）"; b.onclick = () => invOpenMap25(); document.body.appendChild(b); };
  window.addEventListener("hashchange", put); setTimeout(put, 800); })();

// ======== 世界地図（試作）：拠点を選んで攻める・ごほうび・拠点化 ========
const INVNT25 = { village: { name: "村", n: 25 }, town: { name: "街", n: 8 }, city: { name: "都市", n: 3 }, fort: { name: "砦", n: 5 }, capital: { name: "王都", n: 1 } };
const INVSYL25 = ["ハル", "ミナ", "ロウ", "セキ", "アオ", "クレ", "トネ", "ヨシ", "カヤ", "ニレ", "スズ", "モリ", "イサ", "ワカ", "タチ", "ヒバ", "ナギ", "オウ", "ケヤ", "サク", "ユズ", "フジ", "ミオ", "エダ"];
function invRng25(seed){ let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function invMap25(seed){ const R = invRng25(seed), N = [], HOME = { id: "home", x: 14, y: 140, type: "home", name: "わが迷宮" };
  const far = (x, y, d) => N.every(n => Math.hypot(n.x - x, n.y - y) >= d) && Math.hypot(HOME.x - x, HOME.y - y) >= d;
  const put = (type, fx) => { for (let t = 0; t < 400; t++) { const [x, y] = fx(); if (x < 6 || x > 94 || y < 8 || y > 146) continue; if (far(x, y, type === "village" ? 9 : 11)) { N.push({ id: type[0] + N.length, type, x, y }); return; } } };
  put("capital", () => [84, 14]);
  for (let k = 0; k < 5; k++) put("fort", () => { const a = Math.PI * (0.55 + k * 0.22) + (R() - 0.5) * 0.2; return [84 + Math.cos(a) * 24, 14 - Math.sin(a) * 24 * -1 + 4]; });
  for (let k = 0; k < 3; k++) put("city", () => [30 + R() * 55, 30 + R() * 45]);
  for (let k = 0; k < 8; k++) put("town", () => [10 + R() * 80, 40 + R() * 70]);
  for (let k = 0; k < 25; k++) put("village", () => [6 + R() * 88, 50 + R() * 96]);
  const VT = ["farm", "farm", "hunt", "war"];
  const syl = INVSYL25.slice().sort(() => R() - 0.5).concat(INVSYL25.map(a => a + "ノ"), INVSYL25.map(a => "ミ" + a));
  N.forEach((n, i) => { const d = Math.hypot(n.x - HOME.x, n.y - HOME.y); n.name = syl[i % syl.length] + INVNT25[n.type].name;
    n.lv = Math.round(2 + d / 13 + { village: 0, town: 2, city: 4, fort: 5, capital: 8 }[n.type]); n.vt = n.type === "fort" || n.type === "capital" ? "war" : VT[Math.floor(R() * VT.length)];
    n.pop = { village: Math.round(30 + Math.min(1, d / 70) * 90 + R() * (20 + Math.min(1, d / 70) * 50)), town: 300, city: 700, fort: 220, capital: 1500 }[n.type];   /* 迷宮に近い村ほど小さい（最初の数体でも落とせる） */ n.days = d < 24 ? 0 : Math.ceil(d / 22);
    n.gen = n.type === "fort" ? 2 : n.type === "city" ? 2 : n.type === "capital" ? 4 : n.type === "town" ? 1 : 0; });
  // 迷宮にいちばん近い3つの村は、はじめの数体でも落とせる小さな農村にする（最初の1勝が見えるように）
  N.filter(n => n.type === "village").sort((a, b) => Math.hypot(a.x - HOME.x, a.y - HOME.y) - Math.hypot(b.x - HOME.x, b.y - HOME.y)).slice(0, 3).forEach((n, i) => { n.lv = 1 + i; n.pop = 22 + i * 10 + Math.round(R() * 6); n.vt = "farm"; n.days = 0; });
  // 道：近い2〜3か所とつなぐ
  const E = [], all = [HOME].concat(N); all.forEach(a => { all.filter(b => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, 2 + (R() < 0.3 ? 1 : 0)).forEach(b => { if (!E.some(e => e[0] === b && e[1] === a)) E.push([a, b]); }); });
  return { home: HOME, nodes: N, edges: E }; }
// 地図は転生しても残る（meta に置く）。作ったらすぐ保存して、開き直しても同じ地図にする
const invSt25 = () => { const M = metaOf8(S); if (!M.inv25) { M.inv25 = S.inv25 || { seed: (Math.random() * 1e9) | 0, own: {}, alert: 0, cleared: 0 }; delete S.inv25; try { if (typeof save === "function") save(); } catch (e) {} } return M.inv25; };
const invIncome25 = S0 => { const I = (S0.meta && S0.meta.inv25) || S0.inv25; if (!I) return 0; const M = invMap25(I.seed); return M.nodes.filter(n => I.own[n.id]).reduce((s, n) => s + 8 + n.lv * 3, 0); };
// 毎日、拠点からDPが入る
{ const _f = finishDay9; finishDay9 = function (S0, rep){ const r = _f.apply(this, arguments); try { const inc = invIncome25(S0); if (inc) { S0.dp += inc; rep.dp = (rep.dp || 0) + inc; } } catch (e) {} return r; }; }
let invMapEl25 = null;
function invOpenMap25(){ if (typeof S === "undefined" || !S) return; const I = invSt25(), M = invMap25(I.seed);
  try { if (I.pend26 && typeof newMon5 === "function") { const pm = newMon5(I.pend26.sp, I.pend26.lv); S.mons.push(pm); delete I.pend26; if (typeof save === "function") save(); if (typeof toast === "function") toast(`🎁 選び忘れた仲間 ${pm.name} が加わった`); } } catch (e) {}
  if (invMapEl25) invMapEl25.remove(); const el = invMapEl25 = document.createElement("div"); el.className = "inv25map";
  // ★は守りの実際の強さ（守る人数×村の特色×レベル）を全拠点の中で5段階に並べたもの
  const pw = n => { const T = INVVT25[n.vt] || INVVT25.farm; return n.pop * T.fight * T.mul * (1 + n.lv / 6) * ({ village: 0.18, town: 0.26, city: 0.36, fort: 0.5, capital: 0.6 }[n.type] || .5); };
  const US = invOur25(S.mons || []), EST = {}, ex = n => EST[n.id] || (EST[n.id] = INV25.est(n)), xOf = n => invX25(ex(n), US);
  const star = n => { const x = xOf(n); return "★".repeat(x < 0.6 ? 1 : x < 0.85 ? 2 : x < 1.1 ? 3 : x < 1.6 ? 4 : 5) + (x >= 2.5 ? "💀" : ""); }, feel = n => { const x = xOf(n); return (x < 0.6 ? "楽勝" : x < 0.85 ? "勝てそう" : x < 1.1 ? "互角" : x < 1.6 ? "きつい" : x < 2.5 ? "あと少し強くなれば" : "まだまだ") + `／守りはいまの${x.toFixed(1)}倍`; };   /* ★は「いまの魔物みんな」とくらべた強さ */
  const icon = n => { const own = I.own[n.id], c = own ? "#7a1e14" : "#3b2614";
    if (n.type === "home") return `<circle r="3.2" fill="#3a1a4a" stroke="#c7a0ff" stroke-width=".7"/><text y="1.3" font-size="3.4" text-anchor="middle">👑</text>`;
    const sh = n.type === "village" ? `<circle r="2" fill="${c}"/>` : n.type === "town" ? `<rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="${c}"/>` : n.type === "city" ? `<rect x="-3.2" y="-3.2" width="6.4" height="6.4" rx="1" fill="${c}"/><rect x="-1.6" y="-5" width="3.2" height="2" fill="${c}"/>` : n.type === "fort" ? `<path d="M-3 2.6 L0 -3.4 L3 2.6 Z" fill="${c}"/>` : `<path d="M-4.4 3 L-4.4 -2 L-2.2 0 L0 -4 L2.2 0 L4.4 -2 L4.4 3 Z" fill="#8a1a10" stroke="#e8c060" stroke-width=".6"/>`;
    const kk = ["town", "city", "fort", "capital"].includes(n.type) && !own ? `<text x="${n.type === "village" ? 2.6 : 3.6}" y="-2.6" font-size="2.6" fill="#7a3ab0">✦</text>` : "";
    return kk + sh + (own ? `<path d="M0.6 -2 L0.6 -7.5 L4.2 -6.2 L0.6 -5" fill="#c0392b" stroke="#3b2614" stroke-width=".35"/>` : ""); };
  const svg = `<svg viewBox="0 0 100 150" class="inv25svg"><defs><filter id="pp"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="${I.seed % 97}"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <radialGradient id="vg" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#e9d8b4"/><stop offset="100%" stop-color="#c9ac78"/></radialGradient></defs>
    <rect width="100" height="150" fill="url(#vg)"/><rect width="100" height="150" fill="#e9d8b4" filter="url(#pp)" opacity=".9"/>
    <path d="M62 2 Q70 30 58 52 T64 96 Q60 120 74 148" fill="none" stroke="#7fa0b8" stroke-width="1.6" opacity=".55"/>
    ${[[22, 22], [30, 30], [16, 36], [70, 70], [78, 64], [86, 74]].map(([x, y]) => `<path d="M${x - 4} ${y + 2} L${x} ${y - 4} L${x + 4} ${y + 2}" fill="none" stroke="#6b5232" stroke-width=".6" opacity=".6"/>`).join("")}
    ${M.edges.map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#7a5a34" stroke-width=".45" stroke-dasharray="1.4 1.1" opacity=".75"/>`).join("")}
    <circle cx="84" cy="14" r="27" fill="none" stroke="#9a2a18" stroke-width=".6" stroke-dasharray="2 1.5" opacity=".7"/>
    ${[M.home].concat(M.nodes).map(n => `<g class="inv25n" data-n="${n.id}" transform="translate(${n.x} ${n.y})">${icon(n)}<text y="${n.type === "village" ? 5.2 : 7}" font-size="${n.type === "village" ? 2.4 : 3}" text-anchor="middle" fill="#3b2614" font-weight="700" paint-order="stroke" stroke="#e9d8b4" stroke-width=".9" stroke-linejoin="round">${n.name}</text><circle r="5" fill="transparent"/></g>`).join("")}
    <text x="3" y="5" font-size="3.2" text-anchor="start" fill="#6b5232" font-style="italic">王国の地図</text></svg>`;
  const inc = invIncome25(S), own = Object.keys(I.own).length;
  el.innerHTML = `<div class="inv25top"><b>🗺 侵略（試作）</b><span>拠点 ${own}/40・💎+${inc}/日</span><span class="inv25al">警戒度<b><i style="width:${Math.min(100, I.alert)}%"></i></b></span><button class="inv25cl">閉じる</button></div><div class="inv25mw">${svg}</div><div class="inv25sheet" hidden></div>`;
  document.body.appendChild(el);
  el.querySelector(".inv25cl").onclick = () => { el.remove(); invMapEl25 = null; if (typeof render === "function") render(); };
  el.querySelectorAll(".inv25n").forEach(g => g.onclick = () => { const n = M.nodes.find(q => q.id === g.dataset.n); const sh = el.querySelector(".inv25sheet"); if (!n) { sh.hidden = true; return; }
    const T = INVVT25[n.vt], fight = ex(n).n;
    sh.hidden = false; sh.innerHTML = `<div class="inv25card"><h3>${n.name}<small>（${INVNT25[n.type].name}）</small></h3>
      ${I.own[n.id] ? `<div class="inv25hint">🚩 拠点。毎日 💎+${8 + n.lv * 3}</div>` : `<div class="inv25hint">強さ ${star(n)}（いまの魔物みんなで${feel(n)}）・${T.name}・人口およそ${Math.round(n.pop / 10) * 10}・守り${fight}人ほど${n.gen ? `・将軍${n.gen}人${(typeof kkFx25 === "function" ? kkFx25(S, "eye") : 0) ? `（${"★".repeat(Math.max(1, Math.min(5, Math.round(n.lv / 5))))}・スキル${Math.max(1, Math.min(5, Math.round(n.lv / 5)))}つ）` : ""}` : ""}${["town", "city", "fort", "capital"].includes(n.type) ? `<br><span style="color:#c9a8ff">✦ ${n.type === "fort" ? "封印の楔が打ちこまれている" : n.type === "capital" ? "封印石がある" : "かけらの気配がする"}</span>` : ""}<br>${Math.max(0, n.days - (typeof kkFx25 === "function" ? kkFx25(S, "march") : 0)) ? `遠征 ${Math.max(0, n.days - (typeof kkFx25 === "function" ? kkFx25(S, "march") : 0))}日` : "近いので当日で帰れる"}</div>`}
      <div class="inv25btns">${I.own[n.id] ? "" : `<button class="inv25go">攻める</button>`}<button class="inv25no">閉じる</button></div></div>`;
    sh.querySelector(".inv25no").onclick = () => sh.hidden = true;
    const go = sh.querySelector(".inv25go"); if (go) go.onclick = () => { window.__invNode = n; invOpenForm25(n); }; }); }
// 勝ったときのごほうび：DP・魔物を1体えらぶ・拠点にする
const INVPOOL25 = { village: [0], town: [0, 1], city: [1], fort: [1, 2], capital: [2, 3] };
function invReward25(n, st){ const I = invSt25(), tiers = INVPOOL25[n.type] || [0], rk = k => +(MON[k].rar || MON[k].rank || MON[k].tier || 0), pool = Object.keys(MON).filter(k => tiers.includes(rk(k)) && (typeof SP3D24 === "undefined" || SP3D24[kitOf24(k)]));
  const pick3 = pool.sort(() => Math.random() - 0.5).slice(0, 3 + (typeof kkFx25 === "function" ? kkFx25(S, "pick") : 0)), dp = 30 + n.lv * 12; S.dp += dp; I.own[n.id] = 1; I.alert = Math.min(100, I.alert + Math.round((4 + n.lv) * ((typeof kkFx25 === "function" ? kkFx25(S, "alert") : 0) ? 0.6 : 1))); I.cleared++; try { if (typeof save === "function") save(); } catch (e) {}   // 勝った時点で保存（報酬を選ぶ前に閉じても勝ちは残る）
  const d = document.createElement("div"); d.className = "inv25end"; d.innerHTML = `<div class="inv25card"><h3>🏴 ${n.name}を落とした！</h3><div class="inv25hint">💎+${dp}・${n.name}は拠点になった（毎日 💎+${8 + n.lv * 3}）・王国の警戒度が上がった<br>仲間にする魔物を1体えらぶ</div>
    <div class="inv25list">${pick3.map(k => `<label data-sp="${k}">${typeof img === "function" ? img(k, 0, "sp") : ""}<span>${typeof monName5 === "function" ? monName5({ sp: k, evos: 0 }) : k}<small>Lv${Math.max(3, n.lv + 2)}</small></span></label>`).join("")}</div></div>`;
  invBox25.appendChild(d);
  try { const I = invSt25(S); I.pend26 = { sp: pick3[0], lv: Math.max(3, n.lv + 2) }; if (typeof save === "function") save(); } catch (e) {}   /* 選ぶ前に閉じても、次に地図を開いたときに受け取れる */
  d.querySelectorAll("[data-sp]").forEach(l => l.onclick = () => { try { delete invSt25(S).pend26; } catch (e) {} const m = newMon5(l.dataset.sp, Math.max(3, n.lv + 2)); m.home = null; S.mons.push(m); if (S.dex && !S.dex.includes(m.sp)) S.dex.push(m.sp); try { if (typeof save === "function") save(); } catch (e) {}
    invClose25(); invOpenMap25(); }); }
