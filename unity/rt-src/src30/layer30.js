// ================= layer30：部屋を「層」に。層の中の形をマスで持つ =================
// S.path[i].g30 = { W, H, c: "0/1/2…" の文字列（0=岩 1=道 2=広間）, t: [[x, y, 罠の種類, 段]] }
// 入口は (中央, 0)、降り口は (中央, H-1)。どちらも掘れたまま変えられない
/* ROOMS_ON36（エージェントP 11/29）：企画チャット lab の「部屋の形」を入れるスイッチ。主の間を層の形に（玉座・崖・坂）、広間の形を層ごとに5種、天井を深いほど高く、夜のカメラが大きい子の体に入らない。
   false なら前の動き（主の間は classic の部屋、形は V4）。検査用：ページの URL に ?rooms36（または &rooms36=0）を付けると切りかえられる */
var ROOMS_ON36 = true;   /* precheck 通過で true（11/29 エージェントP） */
try { const q = /[?&]rooms36(?:=(\d))?/.exec(location.search); if (q) ROOMS_ON36 = q[1] !== "0"; if (window.__rooms36 != null) ROOMS_ON36 = !!window.__rooms36; } catch (e) {}
/* NE_ON83（12/6 本人「入り口の細いところなくそう、あれのせいで戦闘地味」）：層の入口すぐを細い道にしない（g30ent をやめる）。V9 で前のセーブの層も作り直す。?ne83=0 で前の細い入口 */
var NE_ON83 = true; try { const q = /[?&]ne83(?:=(\d))?/.exec(location.search); if (q) NE_ON83 = q[1] !== "0"; } catch (e) {}
const L30 = { W: 13, H: 15, CS: 4.4, V: ROOMS_ON36 ? (NE_ON83 ? 9 : 8) : 4 };   /* V8：形を作り直す（前のセーブの層も作り直し。罠は g30make の中で置き直す） */   /* 1マス4.4m：夜の戦いが窮屈に見えたので広げた */   /* 1マス3.4m：通路は2〜3人並べる幅、広間は前の約2倍 */
const g30rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
// 層の形：広間（2〜4こ）を、太めの通路でつなぐ。行き止まりはほぼない（迷路に感じたため）
function g30make36(i, R) {   /* 11/29 エージェントP：企画チャット lab の g30make（V8）をそのまま。主の間も層の形・広間の形5種・主の間だけ崖（h30・r30） */
  const W = L30.W, H = L30.H, c = new Array(W * H).fill(0), rnd = g30rnd(9173 + i * 7919), mid = (W - 1) >> 1, at = (x, y) => y * W + x, dig = (x, y, v = 1) => { if (x >= 1 && x < W - 1 && y >= 0 && y < H) c[at(x, y)] = Math.max(c[at(x, y)], v); };
  if (R && R.kind === "lord") {   /* 11/29 主の間：古竜2体が戦える広間（9×7マス＝約40m×31m・天井12m）。入口から細い道で入る */
    for (let y = 0; y <= 7; y++) dig(mid, y); for (let y = 8; y < H; y++) for (let x = 2; x <= 10; x++) dig(x, y, 2);
    [[2, 8], [10, 8], [2, H - 1], [10, H - 1], [3, 10], [9, 10], [3, 13], [9, 13]].forEach(([x, y]) => c[at(x, y)] = 0);   /* 角を落として丸く・左右に柱4本（まん中の幅22mはあけて、竜2体が戦える） */
    const hv = new Array(W * H).fill(0); for (let y = 8; y < H; y++) for (let x = 2; x <= 10; x++) { const d = Math.min(x - 2, 10 - x, H - 1 - y); hv[at(x, y)] = Math.max(0, 2 - d); }   /* 11/29 すり鉢：入口の側だけ低く、左右と奥が2段上がる（1段1.6m） */
    return { W, H, V: L30.V, c: c.join(""), t: [], lord31: 1, h30: hv.join(""), r30: [at(6, 13)] }; }   /* 坂（段のあいだを上れる所）：玉座へのまん中だけ。ほかは崖 */
  const nHall = Math.max(2, Math.min(3, 1 + ((typeof facsOf12 === "function" && R) ? facsOf12(R).length : 1)));
  // 11/29 広間の形を層ごとに変える（同じ形が続くと飽きる）：丸い・柱の多い・細長い・ふたつ部屋・十字。いちばん大きい広間の形は層ごとに順番に変わる
  const STY = ["round", "pillar", "long", "twin", "cross"]   /* 11/29 本人：高台（崖）は主の間だけ。層の広間は平らな5種類 */, f0 = R && R.f != null ? R.f : (i >> 1), big = f0 >= 3 ? 1 : 0, main = STY[i % STY.length];
  const shape = (st) => { const cells = []; const add = (x, y, lv = 0) => cells.push([x, y, lv]);
    if (st === "round") { const rx = 2.6 + big * 0.6 + rnd() * 0.4, ry = 1.9 + big * 0.5 + rnd() * 0.3; for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.05) add(x, y); }
    else if (st === "pillar") { const w = 7, h = 5; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!((x === 2 || x === 4) && (y === 1 || y === 3))) add(x - 3, y - 2); }   /* 柱4本 */
    else if (st === "long") { const w = 8 + big + Math.floor(rnd() * 2), h = 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) add(x - (w >> 1), y); }   /* 横に長い回廊 */
    else if (st === "twin") { for (const [ox, oy] of [[-2, -1], [2, 1]]) for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if ((x / 2.2) ** 2 + (y / 1.6) ** 2 <= 1) add(x + ox, y + oy); }   /* 丸い部屋がふたつ、ななめにつながる */
    else { for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) <= 1 || Math.abs(y) <= 0 || (Math.abs(y) <= 1 && Math.abs(x) <= 2)) add(x, y); }   /* 十字 */
    const xs = cells.map(q => q[0]), ys = cells.map(q => q[1]); return { cells, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const halls = [], hv = new Array(W * H).fill(0), ramp = []; const YT = NE_ON83 ? 1 : 4, band = (H - 2 - YT) / nHall;   /* NE_ON83：最初の広間を入口にくっつける（前は4行目から＝入口から細い道が4マス） */
  for (let k = 0; k < nHall; k++) { const st = k === 0 ? main : STY[(i + k * 2 + Math.floor(rnd() * 3)) % STY.length], S = shape(st), hw = S.x1 - S.x0 + 1, hh = S.y1 - S.y0 + 1;
    const y0 = NE_ON83 && k === 0 ? YT : Math.max(YT, Math.min(H - 2 - hh, Math.round(YT + band * k + rnd() * Math.max(0, band - hh)))), side = k % 2 ? 1 : -1, cx0 = NE_ON83 && k === 0 ? (rnd(), mid) : mid + side * Math.round(rnd() * 3), x0 = Math.max(1, Math.min(W - 1 - hw, cx0 - (hw >> 1)));
    const ox = x0 - S.x0, oy = y0 - S.y0; S.cells.forEach(([x, y, lv]) => { dig(x + ox, y + oy, 2); if (lv === 9) { hv[at(x + ox, y + oy)] = 2; ramp.push(at(x + ox, y + oy)); } else if (lv) hv[at(x + ox, y + oy)] = Math.max(hv[at(x + ox, y + oy)], lv); });
    const near = S.cells.filter(q => !q[2]).map(([x, y]) => [x + ox, y + oy]).sort((a, b) => Math.hypot(a[0] - x0 - hw / 2, a[1] - y0 - hh / 2) - Math.hypot(b[0] - x0 - hw / 2, b[1] - y0 - hh / 2))[0];
    halls.push({ x0, y0, w: hw, h: hh, cx: near[0], cy: near[1], st }); }
  /* 柱の広間：通路が柱を掘ってしまわないよう、あとで柱を戻す */ const pil = []; halls.forEach(h => { if (h.st !== "pillar") return; for (let y = h.y0; y < h.y0 + h.h; y++) for (let x = h.x0; x < h.x0 + h.w; x++) if (!c[at(x, y)]) pil.push([x, y]); });
  const link = (ax, ay, bx, by) => { let x = ax, y = ay; dig(x, y); let g = 0; while ((x !== bx || y !== by) && g++ < 80) { const vy = Math.sign(by - y), vx = Math.sign(bx - x); if (vx && (rnd() < 0.45 || !vy)) x += vx; else y += vy; dig(x, y); } };
  link(mid, 0, halls[0].cx, halls[0].cy);
  for (let k = 0; k + 1 < halls.length; k++) link(halls[k].cx, halls[k].cy, halls[k + 1].cx, halls[k + 1].cy);
  link(halls[halls.length - 1].cx, halls[halls.length - 1].cy, mid, H - 1);
  if (halls.length >= 3 && rnd() < 0.35) link(halls[0].cx, halls[0].cy, halls[2].cx, halls[2].cy);   /* たまに近道（輪になる） */
  if (R && typeof hasFac12 === "function" && hasFac12(R, "alcove")) for (let d = 0; d < 2; d++) for (let tr = 0; tr < 30; tr++) { const y = 2 + Math.floor(rnd() * (H - 4)), xs = []; for (let x = 1; x < W - 1; x++) if (c[at(x, y)] === 1) xs.push(x); if (!xs.length) continue; const sx = xs[Math.floor(rnd() * xs.length)], dir = sx < mid ? -1 : 1; let x = sx + dir, len = 0;
    while (x >= 1 && x <= W - 2 && !c[at(x, y)] && !c[at(x, y - 1)] && !c[at(x, y + 1)] && len < 3) { dig(x, y); x += dir; len++; } if (len >= 2) break; for (let k = 1; k <= len; k++) c[at(sx + dir * k, y)] = 0; }
  dig(mid, 0); dig(mid, H - 1); pil.forEach(([x, y]) => { c[at(x, y)] = 0; });
  const t = []; const T = (typeof trapsOf24 === "function" ? trapsOf24(R) : []) || []; const cor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (c[at(x, y)] === 1) cor.push([x, y]);
  T.forEach((tp, k) => { const q = cor[Math.min(cor.length - 1, Math.floor((k + 0.5) * cor.length / Math.max(1, T.length)))]; if (q && !t.some(z => z[0] === q[0] && z[1] === q[1])) t.push([q[0], q[1], tp.k, tp.lv || 0]); });
  return { W, H, V: L30.V, c: c.join(""), t, h30: hv.map((v, k) => c[k] === 2 ? v : 0).join(""), r30: ramp };
}
/* 玉座の壇の寸法（絵 fp30 layerMeshB と、立つ高さ fp30 dais36・主の立つ所 addLord で同じ数を使う）。zR＝坂の上はし（玉座のマスの手前のふち、層のローカルz）。zc は zR からのずれ */
const THR36 = { zR: Rm => -(Rm.G30.H - 1.5) * Rm.CS, lo: { zc: -2.15, hx: 6.5, hz: 2.15 }, hi: { zc: -2.1, hx: 4.6, hz: 1.7 }, lordDz: -0.9 };
/* 崖（主の間だけ）：となりのマスへ行けるか。段がちがえば坂（r30）のマスの前後からしか行けない。h30 のない層はいつも true */
function g30step36(G, ax, ay, bx, by) { if (!G || !G.h30) return true; const W = G.W, ka = ay * W + ax, kb = by * W + bx, ha = +G.h30[ka] || 0, hb = +G.h30[kb] || 0, R = G.r30 || [];
  if (R.includes(ka) || R.includes(kb)) return ax === bx;   /* 坂は前後（入口の向き・奥の向き）だけ。横は崖 */ return ha === hb; }
/* 12/3 本人「行けんところを魔物が歩いていて、戦闘になった時大丈夫なのか」：主の間の左右の段（崖の上）は、坂が玉座へのまん中1本だけなので
   どこからも上がれない島だった。そこに魔物が置かれる・歩くと、近くで戦う勇者が届かない。入口からたどれないマスは見た目だけにする（立てない・置かない）。
   ?rc77=0 で前のまま */
var RC_ON77 = true; try { const q = /[?&]rc77(?:=(\d))?/.exec(location.search); if (q) RC_ON77 = q[1] !== "0"; } catch (e) {}
const RC77M = new WeakMap();
function g30reach77(G) { if (!G || !G.h30 || !RC_ON77) return null; const c0 = RC77M.get(G); if (c0) return c0;
  const W = G.W, mid = (W - 1) >> 1, s = new Set(); if (!g30at(G, mid, 0)) return null; s.add(mid); const q = [[mid, 0]];
  while (q.length) { const [x, y] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy, k = ny * W + nx; if (!g30at(G, nx, ny) || s.has(k) || !g30step36(G, x, y, nx, ny)) return; s.add(k); q.push([nx, ny]); }); }
  RC77M.set(G, s); return s; }   /* 覚えは WeakMap に（G に書くとセーブに入り、読み直すと Set でなくなって落ちた） */
function g30make(i, R) {
  if (ROOMS_ON36) return g30make36(i, R);
  const W = L30.W, H = L30.H, c = new Array(W * H).fill(0), rnd = g30rnd(9173 + i * 7919), mid = (W - 1) >> 1, at = (x, y) => y * W + x, dig = (x, y, v = 1) => { if (x >= 1 && x < W - 1 && y >= 0 && y < H) c[at(x, y)] = Math.max(c[at(x, y)], v); };
  const nHall = Math.max(2, Math.min(3, 1 + ((typeof facsOf12 === "function" && R) ? facsOf12(R).length : 1)));
  // 広間を上から順に、左右にふって置く
  const halls = []; const band = (H - 4) / nHall;
  for (let k = 0; k < nHall; k++) { const hw = 4 + Math.floor(rnd() * 2), hh = 3 + (rnd() < 0.6 ? 1 : 0), y0 = Math.max(2, Math.min(H - 2 - hh, Math.round(2 + band * k + rnd() * Math.max(0, band - hh)))), side = k % 2 ? 1 : -1, cx = mid + side * Math.round(rnd() * 3), x0 = Math.max(1, Math.min(W - 1 - hw, cx - (hw >> 1)));
    halls.push({ x0, y0, w: hw, h: hh, cx: x0 + (hw >> 1), cy: y0 + (hh >> 1) }); for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) dig(x, y, 2);
    if (rnd() < 0.5) { const cx2 = x0 + (rnd() < 0.5 ? 0 : hw - 1), cy2 = y0 + (rnd() < 0.5 ? 0 : hh - 1); c[at(cx2, cy2)] = 0; } }   /* 角をひとつ欠いて、四角く見せない */
  // 通路：曲がりながら次の広間へ（まず縦、ときどき横へ寄る）
  const link = (ax, ay, bx, by) => { let x = ax, y = ay; dig(x, y); let g = 0; while ((x !== bx || y !== by) && g++ < 80) { const vy = Math.sign(by - y), vx = Math.sign(bx - x); if (vx && (rnd() < 0.45 || !vy)) x += vx; else y += vy; dig(x, y); } };
  link(mid, 0, halls[0].cx, halls[0].cy);
  for (let k = 0; k + 1 < halls.length; k++) link(halls[k].cx, halls[k].cy, halls[k + 1].cx, halls[k + 1].cy);
  link(halls[halls.length - 1].cx, halls[halls.length - 1].cy, mid, H - 1);
  if (halls.length >= 3 && rnd() < 0.35) link(halls[0].cx, halls[0].cy, halls[2].cx, halls[2].cy);   /* たまに近道（輪になる） */
  // 横穴（施設）：わき道の行き止まりを1〜2本（地図のない勇者が迷いこむ）
  if (R && typeof hasFac12 === "function" && hasFac12(R, "alcove")) for (let d = 0; d < 2; d++) for (let tr = 0; tr < 30; tr++) { const y = 2 + Math.floor(rnd() * (H - 4)), xs = []; for (let x = 1; x < W - 1; x++) if (c[at(x, y)] === 1) xs.push(x); if (!xs.length) continue; const sx = xs[Math.floor(rnd() * xs.length)], dir = sx < mid ? -1 : 1; let x = sx + dir, len = 0;
    while (x >= 1 && x <= W - 2 && !c[at(x, y)] && !c[at(x, y - 1)] && !c[at(x, y + 1)] && len < 3) { dig(x, y); x += dir; len++; } if (len >= 2) break; for (let k = 1; k <= len; k++) c[at(sx + dir * k, y)] = 0; }
  dig(mid, 0); dig(mid, H - 1);
  const t = []; const T = (typeof trapsOf24 === "function" ? trapsOf24(R) : []) || []; const cor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (c[at(x, y)] === 1) cor.push([x, y]);
  T.forEach((tp, k) => { const q = cor[Math.min(cor.length - 1, Math.floor((k + 0.5) * cor.length / Math.max(1, T.length)))]; if (q && !t.some(z => z[0] === q[0] && z[1] === q[1])) t.push([q[0], q[1], tp.k, tp.lv || 0]); });
  return { W, H, V: L30.V, c: c.join(""), t };
}
const g30 = (S0, i) => { const R = S0.path[i]; if (!R) return null; if (!R.g30 || R.g30.W !== L30.W || R.g30.V !== L30.V) { const gn = (R.g30 && R.g30.gn) || 0; R.g30 = g30make(i, R);
    /* 形を作り直したら、広げた回数（gn）ぶんの広間も足し直す（作り直しで広げた分が消えていた。エージェントP） */ if (gn && R.kind !== "lord") { try { g30ent(R.g30); for (let k = 1; k <= gn; k++) { R.g30.gn = k; g30grow(R.g30, i * 31 + k); } } catch (e) {} } }
  if (!R.g30.e30 && R.kind !== "lord") g30ent(R.g30); return R.g30; };
/* 入口すぐ（3マス）は細い道だけにする。広間が入口に接していると、層に入った瞬間に戦いが始まっていた */
function g30ent(G) { G.e30 = 1; if (NE_ON83) return; const W = G.W, H = G.H, mid = (W - 1) >> 1, NEAR = 4; const walk = () => { const d = g30dist(G, mid, 0); let n = 0, all = 0; for (let k = 0; k < W * H; k++) { if (+G.c[k]) { all++; if (d[k] >= 0) n++; } } return n === all && d[(H - 1) * W + mid] >= 0; };
  const main = bfs30(G, [mid, 0], [mid, H - 1]) || [], onMain = new Set(main.map(([x, y]) => y * W + x));
  for (let y = 0; y < NEAR; y++) for (let x = 0; x < W; x++) { if (g30at(G, x, y) !== 2) continue; if (onMain.has(y * W + x)) { g30set(G, x, y, 1); continue; } g30set(G, x, y, 0); if (!walk()) g30set(G, x, y, 1); }
  G.t = (G.t || []).filter(t => g30at(G, t[0], t[1]) === 1); }
const g30at = (G, x, y) => x < 0 || y < 0 || x >= G.W || y >= G.H ? 0 : +G.c[y * G.W + x];
const g30set = (G, x, y, v) => { const a = G.c.split(""); a[y * G.W + x] = String(v); G.c = a.join(""); };
// 層の罠：置いた罠（R.trap24）と g30.t をそろえる（新しく作った罠は空いている道へ、消えた罠は消す）
function g30sync(S0, i) { const R = S0.path[i], G = g30(S0, i); if (!G) return; const T = (typeof trapsOf24 === "function" ? trapsOf24(R) : []) || [];
  G.t = G.t.filter(t => g30at(G, t[0], t[1]) === 1).slice(0, T.length); T.forEach((tp, k) => { if (G.t[k]) { G.t[k][2] = tp.k; G.t[k][3] = tp.lv || 0; return; }
    for (let y = 1; y < G.H - 1; y++) for (let x = 1; x < G.W - 1; x++) if (G.t.length === k && g30at(G, x, y) === 1 && !G.t.some(q => q[0] === x && q[1] === y)) G.t.push([x, y, tp.k, tp.lv || 0]); }); }
// 広間（つながった「広間マス」のかたまり）。大きい順。いちばん大きい広間が施設の広間
function g30halls(G) { const W = G.W, H = G.H, seen = new Uint8Array(W * H), out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (seen[y * W + x] || g30at(G, x, y) !== 2) continue; const cells = [], q = [[x, y]]; seen[y * W + x] = 1;
    while (q.length) { const [a, b] = q.pop(); cells.push([a, b]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = a + dx, ny = b + dy; if (g30at(G, nx, ny) === 2 && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; q.push([nx, ny]); } }); }
    out.push({ cells, n: cells.length, cx: cells.reduce((s2, c) => s2 + c[0], 0) / cells.length, cy: cells.reduce((s2, c) => s2 + c[1], 0) / cells.length }); }
  out.sort((p, q) => q.n - p.n || p.cy - q.cy); if (G.fh) { const k = out.findIndex(h => h.cells.some(c => c[0] === G.fh[0] && c[1] === G.fh[1])); if (k > 0) out.unshift(out.splice(k, 1)[0]); } return out; }   /* 施設の広間はプレイヤーが選べる（G.fh） */
const g30fac = (S0, i) => { const R = S0.path[i]; return (typeof facsOf12 === "function" ? facsOf12(R) : [])[0] || null; };
// 魔物の住む場所（マス）：広間を先に、足りなければ道。入口・降り口の行はあける。歩く画面と夜の計算で同じ場所を使う
function g30home(S0, i) { const G = g30(S0, i); if (!G) return {}; const mid = (G.W - 1) >> 1, cells = [];
  const rc77 = g30reach77(G); for (let y = 1; y < G.H - 1; y++) for (let x = 0; x < G.W; x++) { const v = g30at(G, x, y); if (v && !(rc77 && !rc77.has(y * G.W + x))) cells.push([x, y, v]); }
  cells.sort((p, q) => (q[2] - p[2]) || (((p[0] * 31 + p[1] * 17 + i) % 7) - ((q[0] * 31 + q[1] * 17 + i) % 7)));
  /* 施設で働く子は施設の広間に、ほかの子はほかの広間（なければ道）に */ const HL = g30halls(G), fac = g30fac(S0, i), fh = HL[0] ? new Set(HL[0].cells.map(c => c[0] + "," + c[1])) : new Set(), work = m => { try { return fac && WORK12.concat(["snipe", "trapw", "cook"]).includes(fac) && jobOf12(S0, m) === fac; } catch (e) { return false; } };
  const inF = cells.filter(c => fh.has(c[0] + "," + c[1])), outH = (() => { const H2 = HL.slice(1).sort((a, b) => b.cells.length - a.cells.length)[0]; if (!H2) return []; const st = new Set(H2.cells.map(c => c[0] + "," + c[1])); return cells.filter(c => st.has(c[0] + "," + c[1])); })(),   /* 戦う子はいちばん大きい広間に集める（ばらばらだと一つずつ倒された） */ outF = outH.length ? outH : (inF.length ? [] : cells.filter(c => !fh.has(c[0] + "," + c[1]))), used = {}, out = {};   /* 魔物は広間で待ちかまえる（道ばた、とくに入口の細い道に立たせない） */
  S0.mons.filter(m => m.home === i).sort((a, b) => a.id - b.id).forEach((m, k) => { const L = work(m) || !outF.length ? (inF.length ? inF : cells) : outF; let c = L[0]; for (const q of L) { if ((used[q[0] + "," + q[1]] || 0) < (used[c[0] + "," + c[1]] || 0)) c = q; } c = c || [mid, 1]; const key = c[0] + "," + c[1]; out[m.id] = [c[0], c[1], used[key] || 0]; used[key] = (used[key] || 0) + 1; }); return out; }
// マス目の距離（道をたどった歩数）。from から全マスへ
function g30dist(G, x0, y0) { const W = G.W, H = G.H, d = new Int16Array(W * H).fill(-1); if (!g30at(G, x0, y0)) return d; const q = [y0 * W + x0]; d[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) { const c = q[qi], x = c % W, y = (c / W) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (g30at(G, nx, ny) && d[ny * W + nx] < 0) { d[ny * W + nx] = d[c] + 1; q.push(ny * W + nx); } }); } return d; }
// 部屋を広げると、層の中に広間が1つ増える（自分で掘るのはやめた）。岩の空いている所に、近くの道とつないで掘る
function g30grow(G, seed) { const W = G.W, H = G.H, rnd = g30rnd(5113 + seed * 977), dug = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g30at(G, x, y)) dug.push([x, y]);
  for (const [hw, hh] of [[4, 3], [3, 3], [3, 2], [2, 2]]) { let best = null;
    for (let y0 = 1; y0 + hh <= H - 1; y0++) for (let x0 = 1; x0 + hw <= W - 1; x0++) { let ok = true; for (let y = y0 - 1; y <= y0 + hh && ok; y++) for (let x = x0 - 1; x <= x0 + hw && ok; x++) if (x >= 1 && x < W - 1 && y >= 1 && y < H - 1 && g30at(G, x, y)) ok = false; if (!ok) continue;
      const cx = x0 + (hw >> 1), cy = y0 + (hh >> 1); let nd = 1e9, np = null; dug.forEach(([x, y]) => { const d = Math.abs(x - cx) + Math.abs(y - cy); if (d < nd) { nd = d; np = [x, y]; } }); if (nd > 7) continue; const sc = nd + rnd() * 2; if (!best || sc < best.sc) best = { sc, x0, y0, cx, cy, np }; }
    if (best) { for (let y = best.y0; y < best.y0 + hh; y++) for (let x = best.x0; x < best.x0 + hw; x++) g30set(G, x, y, 2); let x = best.cx, y = best.cy; const [bx, by] = best.np; let g = 0; while ((x !== bx || y !== by) && g++ < 40) { if (x !== bx && (rnd() < 0.5 || y === by)) x += Math.sign(bx - x); else y += Math.sign(by - y); if (!g30at(G, x, y)) g30set(G, x, y, 1); } return true; } }
  /* 空きがないときは、広間のとなりの道を広間にする */ let n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g30at(G, x, y) === 1 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g30at(G, x + dx, y + dy) === 2) && n < 4) { g30set(G, x, y, 2); n++; } return n > 0; }
// 部屋を広げたときの広間は、勇者が必ず通る道の上に作る（こちらが有利になる形：細い道から出たところを広間で囲む）
// ※同じ名前の関数を上書きしている（後に書いたほうが使われる）
function g30grow(G, seed) { const W = G.W, H = G.H, trapAt = (x, y) => (G.t || []).some(q => q[0] === x && q[1] === y), rnd = g30rnd(5113 + seed * 977), mid = (W - 1) >> 1, main = bfs30(G, [mid, 0], [mid, H - 1]) || [], onMain = new Set(main.map(([x, y]) => y * W + x));
  for (const [hw, hh] of [[4, 3], [3, 4], [3, 3], [3, 2], [2, 3], [2, 2]]) { let best = null;
    for (let y0 = 4; y0 + hh <= H - 2; y0++) for (let x0 = 1; x0 + hw <= W - 1; x0++) { let mp = 0, hall = 0, rock = 0; for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) { const v = g30at(G, x, y); if (onMain.has(y * W + x)) mp++; if (trapAt(x, y)) hall += 99; if (v === 2) hall++; if (!v) rock++; }
      let nearHall = 0; for (let y = y0 - 1; y <= y0 + hh; y++) for (let x = x0 - 1; x <= x0 + hw; x++) if (g30at(G, x, y) === 2 && (x < x0 || x >= x0 + hw || y < y0 || y >= y0 + hh)) nearHall = 1;
      if (!mp || hall || nearHall || rock < hw * hh * 0.4) continue; const sc = -rock - mp * 0.5 + rnd() * 1.5; if (!best || sc < best.sc) best = { sc, x0, y0 }; }
    if (best) { for (let y = best.y0; y < best.y0 + hh; y++) for (let x = best.x0; x < best.x0 + hw; x++) g30set(G, x, y, 2); return true; } }
  /* 道の上に置ける所がなければ、今までどおり空いている岩に作る */ let n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g30at(G, x, y) === 1 && onMain.has(y * W + x) && !trapAt(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g30at(G, x + dx, y + dy) === 2) && n < 4) { g30set(G, x, y, 2); n++; } return n > 0; }
