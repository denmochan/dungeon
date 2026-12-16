'use strict';
// 世界の試作（2D・上から見た地図）。手触りを確かめるためだけの試作。数値はすべて仮。
const VER = 'sekai 10';
const SAVE_KEY = 'sekai-v1';
const WW = 2400, WH = 1500;           // 世界の大きさ（px）
const DAY = 90;                        // 1日の長さ（実時間の秒、×1のとき）

// ---------- 乱数 ----------
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = Math.random;
const rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---------- 魔物 ----------
// cost＝大きさ。mine＝採掘のDP/秒。night＝夜の強さ倍率。
const SP = {
  slime:  { n: 'スライム',   e: '🟢', hp: 30,  atk: 4,  cost: 1, price: 20,  mine: .15, night: 1 },
  goblin: { n: 'ゴブリン',   e: '👺', hp: 40,  atk: 6,  cost: 1, price: 30,  mine: .30, night: 1 },
  kobold: { n: 'コボルト',   e: '🐕', hp: 45,  atk: 6,  cost: 1, price: 35,  mine: .70, night: 1 },
  skel:   { n: 'スケルトン', e: '💀', hp: 55,  atk: 8,  cost: 2, price: 60,  mine: .10, night: 1.15 },
  imp:    { n: 'インプ',     e: '😈', hp: 35,  atk: 10, cost: 1, price: 55,  mine: .10, night: 1.3 },
  orc:    { n: 'オーク',     e: '🐗', hp: 110, atk: 14, cost: 3, price: 0,   mine: .40, night: 1 },
  vamp:   { n: '吸血鬼',     e: '🧛', hp: 120, atk: 22, cost: 3, price: 0,   mine: .05, night: 1.5 },
  golem:  { n: 'ゴーレム',   e: '🗿', hp: 260, atk: 16, cost: 4, price: 0,   mine: .90, night: 1 },
  dragon: { n: '竜',         e: '🐉', hp: 600, atk: 55, cost: 8, price: 0,   mine: .20, night: 1.1 },
};
const SHOP = ['slime', 'goblin', 'kobold', 'skel', 'imp'];
// 配合（順不同）。同じ種族どうしは★+1。
const RECIPE = { 'goblin+skel': 'orc', 'imp+skel': 'vamp', 'kobold+slime': 'golem', 'orc+vamp': 'dragon', 'golem+vamp': 'dragon' };
const recipeOf = (a, b) => a === b ? a : RECIPE[[a, b].sort().join('+')] || null;
const NAMES = ['ガルド', 'ミル', 'ザジ', 'ロウ', 'ベル', 'クロ', 'ノノ', 'ドルフ', 'リン', 'ギギ', 'ヴォル', 'シャム', 'トト', 'マグ', 'ルゥ', 'バズ'];
const NAME_SLOTS = 3;

function mkMon(sp, star = 1, lv = 1) { return { id: ++G.uid, sp, star, lv, xp: 0, hp: 1, role: 'mine', name: '', away: 0, ko: 0 }; }
const mMax = m => Math.round(SP[m.sp].hp * Math.pow(1.25, m.star - 1) * (1 + .06 * (m.lv - 1)));
const mAtk = m => SP[m.sp].atk * Math.pow(1.25, m.star - 1) * (1 + .06 * (m.lv - 1));
const mPow = m => Math.sqrt(mMax(m) * mAtk(m));
const lvCap = m => 15 + 5 * m.star;

// ---------- 土地 ----------
const TER = {
  plain:  { n: '草原', c: '#7a9a48', spd: 1 },
  forest: { n: '森',   c: '#3f6b32', spd: .8 },
  hill:   { n: '丘',   c: '#9a8752', spd: .75 },
  mount:  { n: '山',   c: '#76706a', spd: .5 },
  marsh:  { n: '沼',   c: '#566b4a', spd: .6 },
  lake:   { n: '湖',   c: '#3a6590', spd: 0 },
};
const SET = {
  village: { n: '村',   e: '🛖', units: 4,  hp: 30,  atk: 5,  slave: .6, hero: 0 },
  town:    { n: '町',   e: '🏘️', units: 7,  hp: 45,  atk: 7,  slave: 1.4, hero: 1 },
  castle:  { n: '城',   e: '🏰', units: 12, hp: 70,  atk: 11, slave: 2.6, hero: 1 },
  capital: { n: '王都', e: '👑', units: 18, hp: 110, atk: 16, slave: 6,  hero: 1 },
};
const LORD_COL = ['#c43cff', '#ff9a2e', '#3dd6ff', '#f2e94e', '#7dff6a', '#ff3b3b'];
const LORD_NM = ['あなた', '骸の主', '沼の女王', '炎の穴', '牙の巣', '影の王'];
const LORD_NM2 = ['霧の穴', '鉄の巣', '闇の口', '毒の主', '石の王', '蟲の巣', '氷の穴', '血の主', '骨の巣', '雷の穴'];

let G = null; // 状態（保存される）
let W = null; // 形（seedから毎回作る。保存しない）

// ---------- 世界を作る ----------
function buildGeometry(seed) {
  R = mulberry(seed);
  // 点をばらまく（間隔をあける）
  const pts = []; let tries = 0;
  while (pts.length < 92 && tries < 20000) { tries++; const p = { x: rnd(40, WW - 40), y: rnd(40, WH - 40) }; if (pts.every(q => dist(p, q) > 150)) pts.push(p); }
  // ロイドで少し整える
  for (let it = 0; it < 2; it++) {
    const polys = pts.map((p, i) => voronoiCell(pts, i).poly);
    polys.forEach((pl, i) => { const c = centroid(pl); pts[i].x = c.x; pts[i].y = c.y; });
  }
  const cells = pts.map((p, i) => voronoiCell(pts, i));
  const prov = cells.map((c, i) => ({ id: i, x: pts[i].x, y: pts[i].y, poly: c.poly, nb: [...new Set(c.nbs.filter(n => n >= 0))], edge: c.nbs.some(n => n < 0) }));
  // 隣どうしの対称を保証
  prov.forEach(p => p.nb.forEach(n => { if (!prov[n].nb.includes(p.id)) prov[n].nb.push(p.id); }));
  // 境目をでこぼこに（両側で同じ形になるよう辺ごとの乱数）
  prov.forEach(p => { p.segs = []; p.jag = jaggedPoly(p.poly, seed, p.segs); });
  W = { prov, seed }; TL = null;
}
function voronoiCell(pts, i) {
  let poly = [{ x: 0, y: 0, e: -1 }, { x: WW, y: 0, e: -1 }, { x: WW, y: WH, e: -1 }, { x: 0, y: WH, e: -1 }];
  const p = pts[i];
  for (let j = 0; j < pts.length; j++) {
    if (j === i) continue; const q = pts[j];
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, nx = q.x - p.x, ny = q.y - p.y;
    const side = v => (v.x - mx) * nx + (v.y - my) * ny; // <=0 で p側
    const out = [];
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b);
      if (sa <= 0) out.push(a);
      if ((sa <= 0) !== (sb <= 0)) { const t = sa / (sa - sb); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, e: j, _in: sa <= 0 }); }
    }
    // 新しくできた辺（入る点→出る点）に隣のjを付ける
    for (let k = 0; k < out.length; k++) { if (out[k].e === j && out[k]._in) { /* この点から次の点までが j との境 */ } }
    poly = out.map(v => ({ x: v.x, y: v.y, e: v.e, _in: v._in }));
    if (poly.length < 3) break;
  }
  // 各頂点から次の頂点への辺の隣接先：その辺上の両端が同じ二等分線にある
  const nbs = [];
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k], b = poly[(k + 1) % poly.length];
    let best = -1, bd = 1e9;
    for (let j = 0; j < pts.length; j++) {
      if (j === i) continue; const q = pts[j];
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, nx = q.x - p.x, ny = q.y - p.y, L = Math.hypot(nx, ny);
      const da = Math.abs((a.x - mx) * nx + (a.y - my) * ny) / L, db = Math.abs((b.x - mx) * nx + (b.y - my) * ny) / L;
      if (da + db < bd) { bd = da + db; best = j; }
    }
    a.nb = bd < 0.5 ? best : -1; nbs.push(a.nb);
  }
  return { poly: poly.map(v => ({ x: v.x, y: v.y, nb: v.nb })), nbs };
}
function centroid(pl) { let x = 0, y = 0; pl.forEach(v => { x += v.x; y += v.y; }); return { x: x / pl.length, y: y / pl.length }; }
function jaggedPoly(pl, seed, segs) {
  const out = [];
  for (let k = 0; k < pl.length; k++) {
    const a = pl[k], b = pl[(k + 1) % pl.length]; out.push({ x: a.x, y: a.y });
    const seg = { nb: a.nb, pts: [{ x: a.x, y: a.y }] }; segs && segs.push(seg);
    const fin = () => seg.pts.push({ x: b.x, y: b.y });
    if (a.nb < 0) { fin(); continue; } // 世界の端はまっすぐ
    const L = dist(a, b); if (L < 30) { fin(); continue; }
    // 辺の向きに依らない乱数：端点の座標を丸めて並べ替えたものから
    const ka = Math.round(a.x) * 7919 + Math.round(a.y), kb = Math.round(b.x) * 7919 + Math.round(b.y);
    const flip = ka > kb, rr = mulberry((Math.min(ka, kb) * 31 + Math.max(ka, kb)) ^ seed);
    const n = Math.max(2, Math.floor(L / 26)), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    const offs = []; for (let s = 1; s < n; s++) offs.push((rr() - .5) * 18 * Math.sin(Math.PI * s / n));
    for (let s = 1; s < n; s++) {
      const t = s / n, o = flip ? -offs[n - 1 - s] : offs[s - 1];
      const v = { x: a.x + (b.x - a.x) * t + nx * o, y: a.y + (b.y - a.y) * t + ny * o }; out.push(v); seg.pts.push(v);
    }
    fin();
  }
  return out;
}

function newGame(seed, diff) {
  seed = seed || (Math.random() * 1e9 | 0);
  buildGeometry(seed);
  R = mulberry(seed ^ 0x5eed);
  G = { seed, diff: diff ?? 1, uid: 0, t: 0, speed: 1, paused: false, alert: 0, lords: [], parties: [], battles: [], known: [], log: [], deaths: 0, won: 0, P: [] };
  const P = W.prov;
  // 地形：ゆるいノイズ
  const nz = (x, y, s) => { let v = 0; for (let o = 1; o <= 3; o++) { const f = o * s; v += Math.sin(x * f * .002 + s * 3 + o) * Math.cos(y * f * .0023 - s + o * 2) / o; } return v; };
  P.forEach(p => {
    const e = nz(p.x, p.y, 1.3) + rnd(-.25, .25), m = nz(p.x + 500, p.y - 300, 1.9) + rnd(-.3, .3);
    let t = 'plain';
    if (e > .75) t = 'mount'; else if (e > .4) t = 'hill'; else if (e < -.95) t = 'lake'; else if (m > .35) t = 'forest'; else if (m < -.7 && e < -.3) t = 'marsh';
    G.P.push({ t, own: -1, set: null, setLv: 0, gar: 0, dig: 0, heroT: rnd(-150, 0), seen: 0 });
  });
  // 湖が隣どうしで道をふさぎすぎないよう、湖は最大6つ
  let lakes = P.filter(p => G.P[p.id].t === 'lake'); lakes.slice(6).forEach(p => G.P[p.id].t = 'marsh');
  const land = P.filter(p => G.P[p.id].t !== 'lake');
  // 王都：東の端。あなた：西の端。
  const cap = land.reduce((a, b) => b.x > a.x ? b : a);
  const start = land.filter(p => G.P[p.id].t !== 'mount' && !p.edge).reduce((a, b) => (b.x + Math.abs(b.y - WH / 2) * .3) < (a.x + Math.abs(a.y - WH / 2) * .3) ? b : a);
  const putSet = (p, kind) => { const g = G.P[p.id]; g.set = kind; g.own = -2; g.gar = 1; if (g.t === 'mount' || g.t === 'lake') g.t = 'hill'; };
  putSet(cap, 'capital');
  const far = p => dist(p, start);
  const free = () => land.filter(p => G.P[p.id].set == null && G.P[p.id].own === -1 && G.P[p.id].t !== 'mount' && p.id !== start.id && !p.nb.includes(start.id));
  const spread = (kind, n, minD, cond) => { for (let i = 0; i < n; i++) { const c = free().filter(p => cond(p) && land.filter(q => G.P[q.id].set).every(q => dist(p, q) > minD)); if (!c.length) break; putSet(pick(c), kind); } };
  spread('castle', 3, 380, p => far(p) > 900);
  spread('town', 6, 300, p => far(p) > 450);
  spread('village', 15, 190, p => far(p) > 260);
  // 主たち
  G.lords.push(mkLord(0, start.id));
  for (let i = 1; i < 6; i++) {
    let c = [];
    for (const md of [560, 480, 400, 330]) { c = land.filter(p => G.P[p.id].own === -1 && !G.P[p.id].set && TER[G.P[p.id].t].spd > 0 && G.lords.every(l => dist(p, P[l.core]) > md) && dist(p, cap) > 450); if (c.length) break; }
    if (!c.length) break; const at = c.reduce((a, b) => (G.lords.reduce((s, l) => s + Math.min(900, dist(b, P[l.core])), 0) > G.lords.reduce((s, l) => s + Math.min(900, dist(a, P[l.core])), 0)) ? b : a); G.lords.push(mkLord(i, at.id));
  }
  // 王都の場所はみんな知っている（うわさ）
  { const ci = G.P.findIndex(p => p.set === 'capital'); G.P[ci].seen = 1; G.P[ci].mem = { own: -2, set: 'capital' }; }
  // 最初の魔物
  G.lords.forEach(l => { ['kobold', 'goblin', 'slime'].forEach(s => { const m = mkMon(s); m.hp = mMax(m); l.mons.push(m); }); l.mons[1].role = 'guard'; l.mons[2].role = 'guard'; });
  const me = G.lords[0]; me.mons[0].name = 'ポチ'; // 名付けの見本
  R = Math.random;
  updVis(); toast('小さな穴に生まれた。まずは掘って、仲間を増やそう', 'good');
}
function mkLord(i, core) {
  G.P[core].own = i; if (G.P[core].t === 'lake' || G.P[core].t === 'mount') G.P[core].t = 'hill';
  return { i, nm: LORD_NM[i], col: LORD_COL[i], core, alive: 1, dp: 60, rooms: 1, roomsAt: [core], depth: 1, deepT: 0, trait: i ? pick(['aggr', 'def', 'land']) : '', born: G ? G.t : 0, master: { hp: 155, max: 155 }, digRoom: 0, mons: [], dorms: [], dormT: 0, ai: i > 0, aiT: rnd(0, 3), kills: 0, wins: 0, gen: 0 };
}

// ---------- 便利 ----------
const me = () => G.lords[0];
const provOf = l => G.P.map((p, i) => p.own === l.i ? i : -1).filter(i => i >= 0);
const capOf = l => 4 + 4 * l.rooms;
const usedOf = l => l.mons.reduce((s, m) => s + SP[m.sp].cost, 0);
const maxRooms = l => 2 * (l.depth || 1) * provOf(l).length;
const deepCost = l => Math.round(250 * Math.pow(2, (l.depth || 1) - 1));
// 部屋は領土の下に掘る。1つの区画の下に2部屋まで。穴から近い区画から順に。
function placeRoom(l) {
  const own = new Set(provOf(l)), d = { [l.core]: 0 }, q = [l.core];
  while (q.length) { const u = q.shift(); W.prov[u].nb.forEach(v => { if (own.has(v) && d[v] == null) { d[v] = d[u] + 1; q.push(v); } }); }
  const cnt = {}; l.roomsAt.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
  const c = [...own].filter(p => (cnt[p] || 0) < 2 * (l.depth || 1)).sort((a, b) => (d[a] ?? 99) - (d[b] ?? 99));
  if (!c.length) return false; l.roomsAt.push(c[0]); l.rooms = l.roomsAt.length; return true;
}
// 土地を失うと、その下の部屋も失う
function pruneRooms(l) { const n = l.roomsAt.length; l.roomsAt = l.roomsAt.filter(p => G.P[p].own === l.i); if (!l.roomsAt.length) l.roomsAt = [l.core]; l.rooms = l.roomsAt.length; if (l.rooms < n && l.i === 0) toast(`土地を失い、その下の部屋が${n - l.rooms}つ崩れた`, 'bad', l.core); if (l.dorms.length > Math.floor(l.rooms / 2)) l.dorms.length = Math.floor(l.rooms / 2); }
const roomCost = l => Math.round(40 * Math.pow(1.45, l.rooms - 1));
const isNight = () => (G.t % DAY) / DAY > .62;
const dayNo = () => Math.floor(G.t / DAY) + 1;
function incomeOf(l) {
  let v = .5; const n = isNight();
  l.mons.forEach(m => { if (!m.away && !m.ko && m.role === 'mine') v += SP[m.sp].mine * Math.pow(1.15, m.star - 1) * (1 + .03 * (m.lv - 1)); });
  G.P.forEach(p => { if (p.own === l.i && p.set) v += SET[p.set].slave; });
  return v;
}
function homePow(l) { return l.mons.filter(m => !m.away && !m.ko).reduce((s, m) => s + mPow(m) * (m.hp / mMax(m)), 0) + (l.master ? Math.sqrt(Math.max(0, l.master.hp) * masterAtk(l)) : 0); }
function garUnits(gp) {
  const s = SET[gp.set], fall = humanFall(), f = (1 + G.t / 3600) * (gp.set === 'capital' ? 2.1 - 1.8 * fall : gp.set === 'castle' ? 1.3 - .5 * fall : 1);
  const n = Math.max(1, Math.round(s.units * gp.gar));
  const u = []; for (let i = 0; i < n; i++) u.push({ hp: s.hp * f, max: s.hp * f, atk: s.atk * f, e: i === 0 && s.hero ? '🛡️' : '🧑' });
  return u;
}
const garPow = gp => garUnits(gp).reduce((s, u) => s + Math.sqrt(u.hp * u.atk), 0);
function stars(v) { const s = clamp(Math.round(Math.log2(Math.max(1, v / 15)) + 1), 1, 6); return '★'.repeat(s); }

// ---------- 見える範囲 ----------
let VIS = new Set();
function updVis() {
  VIS = new Set(); const l = me();
  if (window.__reveal) { G.P.forEach((p, i) => VIS.add(i)); }
  G.P.forEach((p, i) => { if (p.own === 0) { VIS.add(i); W.prov[i].nb.forEach(n => VIS.add(n)); } });
  G.parties.forEach(pt => { if (pt.lord === 0) { const n = nearestProv(pt.x, pt.y); VIS.add(n); } });
  VIS.forEach(i => { const g = G.P[i]; if (!g.seen && g.set && !window.__reveal) toast(`${SET[g.set].e} 人間の${SET[g.set].n}を見つけた`, '', i); g.seen = 1; g.mem = { own: g.own, set: g.set }; });
  // 他の主と初めて出会ったとき
  G.met = G.met || {};
  if (!window.__reveal) VIS.forEach(i => { const o = G.P[i].own; if (o > 0 && G.lords[o].alive) { const key = G.lords[o].nm; if (!G.met[key]) { G.met[key] = 1; toast(`他の主「${key}」の領土が見えた`, 'bad', i); } } });
}
function nearestProv(x, y) { let b = 0, bd = 1e18; W.prov.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }

// ---------- 道 ----------
function path(from, to) {
  const P = W.prov, n = P.length, d = new Array(n).fill(1e18), pr = new Array(n).fill(-1), done = new Array(n).fill(0);
  d[from] = 0;
  for (;;) {
    let u = -1, bd = 1e18; for (let i = 0; i < n; i++) if (!done[i] && d[i] < bd) { bd = d[i]; u = i; }
    if (u < 0 || u === to) break; done[u] = 1;
    P[u].nb.forEach(v => { const sp = TER[G.P[v].t].spd; if (!sp && v !== to) return; const c = d[u] + dist(P[u], P[v]) / (sp || .5); if (c < d[v]) { d[v] = c; pr[v] = u; } });
  }
  if (d[to] >= 1e18) return null;
  const out = []; for (let v = to; v >= 0; v = pr[v]) out.unshift(v); return out;
}

// ---------- 出撃 ----------
function sendParty(l, ids, target, kind) {
  const mons = l.mons.filter(m => ids.includes(m.id) && !m.away && !m.ko);
  if (!mons.length) return false;
  const pth = path(l.core, target); if (!pth) return false;
  mons.forEach(m => m.away = 1);
  const c = W.prov[l.core];
  G.parties.push({ id: ++G.uid, lord: l.i, mons: mons.map(m => m.id), x: c.x, y: c.y, path: pth, step: 1, target, kind: kind || 'attack', home: 0, work: 0 });
  return true;
}
function heroParty(src, targetLord) {
  const gp = G.P[src], f = heroF(), n = clamp(Math.round(1 + G.t / 900 + G.alert * .1 + rnd(0, 1)), 1, 8);
  const units = []; for (let i = 0; i < n; i++) { const hp = rnd(55, 75) * f, atk = rnd(8, 11) * f; units.push({ hp, max: hp, atk, e: pick(['🗡️', '🏹', '🪄', '🛡️']) }); }
  const pth = path(src, G.lords[targetLord].core); if (!pth) return;
  const c = W.prov[src];
  G.parties.push({ id: ++G.uid, lord: -1, units, x: c.x, y: c.y, path: pth, step: 1, target: G.lords[targetLord].core, kind: 'hero', tl: targetLord, home: 0 });
  if (targetLord === 0 || VIS.has(src)) toast(`${SET[gp.set].n}から勇者${n}人が出発した` + (targetLord === 0 ? '（あなたを狙っている）' : `（${G.lords[targetLord].nm}を狙っている）`), targetLord === 0 ? 'bad' : '', src);
}
const masterMax = l => 120 + 35 * l.rooms;
const masterAtk = l => 8 + 2 * l.rooms;
// 穴に攻めこんだ側は、道中の罠で少し削られる
function trapHit(units, l) { const r = Math.min(.5, l.rooms * .04); units.forEach(u => { u.hp -= u.max * r; if (u.hp < 1) u.hp = 1; }); }
function trapHitMons(lord, ids, l) { const r = Math.min(.5, l.rooms * .04); ids.forEach(id => { const m = lord.mons.find(x => x.id === id); if (m) m.hp = Math.max(1, m.hp - mMax(m) * r); }); }
// 人間の町・城がどれだけ落ちたか（0〜1）。多く落ちるほど王都と城が弱る
// あなたが落とした分は1、他の主が落とした分は0.75として数える
function humanFall() { let a = 0, b = 0; G.P.forEach(p => { if (p.set && p.set !== 'capital') { b++; if (p.own === 0) a++; else if (p.own !== -2) a += .75; } }); return b ? a / b : 0; }
const DIFF = { 0: ['やさしい', .6], 1: ['ふつう', 1], 2: ['むずかしい', 1.8] };
function heroF() { return (.38 + G.t / 2400 + G.alert * .03) * DIFF[G.diff ?? 1][1]; }
function partyPow(pt) {
  if (pt.units) return pt.units.reduce((s, u) => s + Math.sqrt(u.hp * u.atk), 0);
  const l = G.lords[pt.lord]; return pt.mons.map(id => l.mons.find(m => m.id === id)).filter(Boolean).reduce((s, m) => s + mPow(m) * m.hp / mMax(m), 0);
}

// ---------- 戦い ----------
// 片側＝{kind:'lord',lord,ids,home} か {kind:'units',units,...}
function startBattle(prov, A, B, why) {
  const b = { id: ++G.uid, prov, A, B, why, t: 0, tick: 0, over: 0 };
  G.battles.push(b);
  const mine = sideHas(A, 0) || sideHas(B, 0);
  if (mine && prov === me().core && G.speed > 1) { G.speed = 1; refreshTop(); }
  if (mine || VIS.has(prov)) toast('⚔ ' + why, mine ? 'bad' : '', prov, b.id);
  return b;
}
const sideHas = (s, li) => s.kind === 'lord' && s.lord === li;
function sideUnits(s) {
  if (s.kind === 'units') return s.units.filter(u => u.hp > 0).map(u => ({ ref: u, hp: () => u.hp, atk: u.atk, hit: d => { u.hp -= d; } }));
  const l = G.lords[s.lord], n = isNight(), hb = s.home ? 1.1 + .02 * l.rooms : 1;
  const u = s.ids.map(id => l.mons.find(m => m.id === id)).filter(m => m && !m.ko && m.hp > 0)
    .map(m => ({ ref: m, hp: () => m.hp, atk: mAtk(m) * (n ? SP[m.sp].night : 1) * hb, hit: d => { m.hp -= d / hb; } }));
  if (s.home && l.master && l.master.hp > 0) { const M = l.master; u.push({ ref: M, hp: () => M.hp, atk: masterAtk(l), hit: d => { M.hp -= d; } }); }
  return u;
}
function stepBattle(b, dt) {
  b.t += dt; b.tick += dt;
  while (b.tick >= .6) {
    b.tick -= .6;
    const a = sideUnits(b.A), c = sideUnits(b.B);
    if (!a.length || !c.length) { endBattle(b, a.length > 0); return; }
    a.forEach(u => { const t = pick(c); t.hit(u.atk * rnd(.6, 1.2) * .42); });
    c.forEach(u => { const t = pick(a); t.hit(u.atk * rnd(.6, 1.2) * .42); });
    // 倒れた魔物
    [b.A, b.B].forEach(s => { if (s.kind !== 'lord') return; const l = G.lords[s.lord]; s.ids.forEach(id => { const m = l.mons.find(x => x.id === id); if (m && m.hp <= 0 && !m.ko) { if (m.name) { m.ko = 1; m.hp = 0; } else { m.dead = 1; } } }); l.mons = l.mons.filter(m => !m.dead); });
  }
}
function endBattle(b, aWin) {
  b.over = 1; G.battles = G.battles.filter(x => x !== b);
  G.done = G.done || {}; const mineA = sideHas(b.A, 0), mineB = sideHas(b.B, 0);
  G.done[b.id] = { why: b.why, res: mineA ? (aWin ? 'あなたの勝ち' : 'あなたの負け') : mineB ? (aWin ? 'あなたの負け' : 'あなたの勝ち') : (aWin ? '攻めた側の勝ち' : '守った側の勝ち'), t: G.t };
  const ks = Object.keys(G.done); if (ks.length > 30) delete G.done[ks[0]];
  const W_ = aWin ? b.A : b.B, L_ = aWin ? b.B : b.A;
  const pA = b.pA, pB = b.pB;
  b.onEnd && b.onEnd(aWin);
}
function xpGain(side, v) { if (side.kind !== 'lord') return; const l = G.lords[side.lord]; side.ids.forEach(id => { const m = l.mons.find(x => x.id === id); if (m) addXp(m, v); }); }
function addXp(m, v) { if (m.lv >= lvCap(m)) return; m.xp += v; while (m.xp >= 20 + m.lv * 12 && m.lv < lvCap(m)) { m.xp -= 20 + m.lv * 12; const r = m.hp / mMax(m); m.lv++; m.hp = mMax(m) * r; } }

// ---------- 到着したとき ----------
function arrive(pt) {
  const gp = G.P[pt.target], tgt = pt.target;
  if (pt.kind === 'hero') {
    const l = G.lords[pt.tl];
    if (!l.alive || gp.own !== l.i) { pt.home = 1; return; }
    const ids = l.mons.filter(m => !m.away && !m.ko).map(m => m.id);
    pt.busy = 1; trapHit(pt.units, l);
    const b = startBattle(tgt, { kind: 'units', units: pt.units }, { kind: 'lord', lord: l.i, ids, home: 1 }, `勇者が${l.i === 0 ? 'あなたの穴' : l.nm + 'の穴'}に攻めこんだ`);
    const v0 = pt.units.reduce((s, u) => s + u.max * u.atk / 40, 0);
    b.onEnd = aWin => {
      pt.busy = 0;
      if (aWin) { killLord(l, '勇者'); pt.home = 1; }
      else { l.dp += v0; l.kills += pt.units.length; xpGain(b.B, 12 + pt.units.length * 3); G.parties = G.parties.filter(x => x !== pt); if (l.i === 0) toast(`勇者を返り討ちにした（💎+${Math.round(v0)}）`, 'good', tgt); }
    };
    return;
  }
  const l = G.lords[pt.lord];
  if (!l.alive) { G.parties = G.parties.filter(x => x !== pt); return; }
  if (pt.kind === 'claim') {
    if (gp.own === -1) { pt.work = 1; pt.workT = 8; } else pt.home = 1;
    return;
  }
  // 攻める：そこに居座っている敵の群れがいれば、まずそれと戦う
  const squat = G.parties.find(q => q !== pt && q.lord >= 0 && q.lord !== l.i && !q.busy && q.work && q.target === tgt);
  if (squat) { partyBattle(pt, squat, tgt); return; }
  if (gp.own === l.i) { pt.home = 1; return; }
  if (gp.own === -2 && gp.set) {
    pt.busy = 1;
    const units = garUnits(gp);
    const b = startBattle(tgt, { kind: 'lord', lord: l.i, ids: pt.mons.slice(), home: 0 }, { kind: 'units', units }, `${l.i === 0 ? 'あなた' : l.nm}が${SET[gp.set].n}を攻めた`);
    b.onEnd = aWin => {
      pt.busy = 0; pt.mons = pt.mons.filter(id => l.mons.find(m => m.id === id && !m.ko));
      if (aWin) {
        gp.own = l.i; gp.gar = 0; G.alert += (gp.set === 'village' ? 1 : gp.set === 'town' ? 2 : gp.set === 'castle' ? 4 : 10) * (l.i === 0 ? 1 : .5);
        const loot = Math.round(garPow({ set: gp.set, gar: 1 }) * .8); l.dp += loot; xpGain(b.A, 15);
        if (l.i === 0) toast(`${SET[gp.set].n}を落とした！ 人間は奴隷として働く（💎+${loot}）`, 'good', tgt);
        else if (VIS.has(tgt)) toast(`${l.nm}が${SET[gp.set].n}を落とした`, '', tgt);
        if (gp.set === 'capital') win(l);
      } else { gp.gar = clamp(gp.gar, .2, 1); if (l.i === 0) toast(`${SET[gp.set].n}を落とせなかった`, 'bad', tgt); }
      pt.home = 1;
    };
    return;
  }
  if (gp.own >= 0) {
    const o = G.lords[gp.own];
    if (tgt === o.core) {
      pt.busy = 1;
      const ids = o.mons.filter(m => !m.away && !m.ko).map(m => m.id);
      trapHitMons(l, pt.mons, o);
      const b = startBattle(tgt, { kind: 'lord', lord: l.i, ids: pt.mons.slice(), home: 0 }, { kind: 'lord', lord: o.i, ids, home: 1 }, `${l.i === 0 ? 'あなた' : l.nm}が${o.i === 0 ? 'あなた' : o.nm}の穴に攻めこんだ`);
      b.onEnd = aWin => {
        pt.busy = 0; pt.mons = pt.mons.filter(id => l.mons.find(m => m.id === id && !m.ko));
        if (aWin) { absorbLord(l, o); xpGain(b.A, 30); } else xpGain(b.B, 20);
        pt.home = 1;
      };
    } else { pt.work = 1; pt.workT = 45; pt.workKind = 'take'; if (o.i === 0) { toast(`${l.nm}の群れが領土に居座っている（45秒で奪われる）`, 'bad', tgt); if (G.speed > 1) { G.speed = 1; refreshTop(); } } }
    return;
  }
  if (gp.own === -1) { pt.work = 1; pt.workT = 8; return; }
  pt.home = 1;
}
function absorbLord(l, o) {
  // 領土をまるごと奪い、生き残りの一部が仲間になる
  G.P.forEach(p => { if (p.own === o.i) p.own = l.i; });
  const join = o.mons.filter(m => !m.ko && R() < .4);
  join.forEach(m => { m.away = 0; m.role = 'mine'; m.name = ''; m.hp = Math.max(1, m.hp); l.mons.push(m); });
  o.mons = o.mons.filter(m => !join.includes(m)); // 寝返った子は元の主からは消える
  if (l.i === 0) toast(`${o.nm}を倒した！ 領土をまるごと奪い、${join.length}体が仲間になった`, 'good', l.core);
  else if (o.i !== 0 && (VIS.has(o.core) || VIS.has(l.core))) toast(`${l.nm}が${o.nm}を食った`, '', o.core);
  killLord(o, l.nm, true);
}
function spawnRival(i) {
  const c = W.prov.filter(p => G.P[p.id].own === -1 && TER[G.P[p.id].t].spd > 0 && !p.edge && G.lords.every(o => !o.alive || dist(p, W.prov[o.core]) > 380) && p.nb.every(n => G.P[n].own === -1));
  if (!c.length) return;
  const used = new Set(G.lords.filter(l => l.alive).map(l => l.nm)), nm = pick(LORD_NM2.filter(n => !used.has(n))) || '名もなき主';
  const l = mkLord(i, pick(c).id); l.nm = nm; G.lords[i] = l;
  // 世界が進むほど、生まれたての主も少し強い
  const k = Math.min(4, Math.floor(G.t / (DAY * 8)));
  ['kobold', 'goblin', 'skel', 'skel', 'imp', 'orc', 'vamp'].slice(0, 3 + k).forEach(s => { const m = mkMon(s); m.hp = mMax(m); m.role = s === 'kobold' ? 'mine' : 'guard'; l.mons.push(m); });
  for (let r = 0; r < Math.min(1, k); r++) placeRoom(l); l.dp = 60 + k * 90;
  if (VIS.has(l.core)) toast(`新しい主「${nm}」が生まれた`, '', l.core);
}
function killLord(l, by, absorbed) {
  if (!l.alive) return;
  l.alive = 0;
  if (!absorbed) G.P.forEach(p => { if (p.own === l.i) p.own = p.set ? -2 : -1; });
  G.parties.filter(p => p.lord === l.i).forEach(p => G.parties.splice(G.parties.indexOf(p), 1));
  if (l.i === 0) { G.deaths++; openRebirth(by); }
  else if (VIS.has(l.core)) toast(`${l.nm}が倒れた`, '', l.core);
}

// ---------- 時間を進める ----------
function step(dt) {
  if (!G || G.over) return;
  G.t += dt;
  G.alert = Math.max(0, G.alert - dt / DAY * .7); // 警戒は日ごとに少しずつ下がる
  const night = isNight();
  G.lords.forEach(l => {
    if (!l.alive) return;
    l.dp += incomeOf(l) * dt;
    // 訓練・回復
    l.mons.forEach(m => {
      if (m.away) return;
      const mx = mMax(m);
      if (m.ko) { m.hp += mx * .02 * dt; if (m.hp >= mx * .5) m.ko = 0; return; }
      m.hp = Math.min(mx, m.hp + mx * .012 * dt);
      if (m.role === 'train') addXp(m, .6 * dt);
    });
    if (l.master) { l.master.max = masterMax(l); l.master.hp = Math.min(l.master.max, l.master.hp + l.master.max * .01 * dt); }
    // 部屋を掘っている
    if (l.digRoom > 0) { l.digRoom -= dt; if (l.digRoom <= 0) { l.digRoom = 0; if (placeRoom(l) && l.i === 0) toast(`ダンジョンの部屋が増えた（${l.rooms}部屋）`, 'good', l.core); } }
    if (l.roomsAt.some(p => G.P[p].own !== l.i)) pruneRooms(l);
    if (l.deepT > 0) { l.deepT -= dt; if (l.deepT <= 0) { l.deepT = 0; l.depth = (l.depth || 1) + 1; if (l.i === 0) toast(`地下${l.depth}層まで掘り下げた。部屋をもっと掘れる`, 'good', l.core); } }
    // 宿舎
    l.dorms.forEach(d => { d.t += dt; if (d.t >= 45) { if (usedOf(l) + SP[d.sp].cost <= capOf(l)) { d.t = 0; const m = mkMon(d.sp); m.hp = mMax(m); m.role = 'mine'; l.mons.push(m); if (l.i === 0) toast(`宿舎から${SP[d.sp].n}が生まれた`, 'good', l.core); } else d.t = 45; } });
    // 土地を掘り広げる
    G.P.forEach((p, i) => { if (p.dig > 0 && p.digBy === l.i) { p.dig -= dt * (1 + minePow(l) * .15); if (p.dig <= 0) { p.dig = 0; if (p.own === -1) { p.own = l.i; if (l.i === 0) toast(`${TER[p.t].n}を領土にした`, 'good', i); } } } });
    if (l.ai) { l.aiT -= dt; if (l.aiT <= 0) { l.aiT = rnd(2, 4); aiThink(l); } }
  });
  // 人間：町・城・王都から勇者が出る
  G.P.forEach((p, i) => {
    if (p.own !== -2 || !p.set) return;
    p.gar = Math.min(1, p.gar + dt / 240);
    if (!SET[p.set].hero) return;
    p.heroT += dt;
    const iv = Math.max(120, { town: 320, castle: 260, capital: 220 }[p.set] - G.alert * 3) / Math.sqrt(DIFF[G.diff ?? 1][1]);
    if (p.heroT >= iv) {
      p.heroT = rnd(-40, 20);
      if (G.t < 200) return;
      const cand = G.lords.filter(l => l.alive && G.t - (l.born || 0) > DAY * 2).map(l => { const d = path(i, l.core); return { l, d: d ? d.length : 99, n: provOf(l).length }; }).filter(c => c.d <= 6);
      if (!cand.length) return;
      const w = cand.map(c => Math.pow(c.n + 1, 2) / (c.d * c.d)); let r = R() * w.reduce((a, b) => a + b, 0), k = 0; for (; k < w.length - 1; k++) { r -= w[k]; if (r <= 0) break; }
      heroParty(i, cand[k].l.i);
    }
  });
  // 動く
  G.parties.slice().forEach(pt => {
    if (pt.busy) return;
    if (pt.work) {
      pt.workT -= dt; const gp = G.P[pt.target];
      if (pt.workT <= 0) {
        pt.work = 0;
        if (gp.own === -1 || (pt.workKind === 'take' && gp.own >= 0 && gp.own !== pt.lord && G.lords[gp.own].core !== pt.target)) {
          const was = gp.own; gp.own = pt.lord;
          if (pt.lord === 0) toast(was >= 0 ? `${G.lords[was].nm}の土地を奪った` : `${TER[gp.t].n}を領土にした`, 'good', pt.target);
          else if (was === 0) toast(`${G.lords[pt.lord].nm}に土地を奪われた`, 'bad', pt.target);
        }
        pt.home = 1;
      }
      return;
    }
    if (pt.home && !pt.back) {
      const l = G.lords[pt.lord];
      if (pt.lord < 0 || !l || !l.alive) { G.parties.splice(G.parties.indexOf(pt), 1); return; }
      const here = nearestProv(pt.x, pt.y), p2 = path(here, l.core);
      if (!p2) { G.parties.splice(G.parties.indexOf(pt), 1); return; }
      pt.path = p2; pt.step = 1; pt.back = 1;
    }
    const tgtP = W.prov[pt.path[Math.min(pt.step, pt.path.length - 1)]];
    const cur = nearestProv(pt.x, pt.y), sp = 38 * (TER[G.P[cur].t].spd || .5);
    const dx = tgtP.x - pt.x, dy = tgtP.y - pt.y, d = Math.hypot(dx, dy);
    if (d <= sp * dt) { pt.x = tgtP.x; pt.y = tgtP.y; pt.step++; if (pt.step >= pt.path.length) { if (pt.back) comeHome(pt); else arrive(pt); } }
    else { pt.x += dx / d * sp * dt; pt.y += dy / d * sp * dt; }
    // 道中でぶつかる（魔物の群れ×勇者）
    if (!pt.busy && !pt.back) G.parties.forEach(q => { if (q === pt || q.busy || pt.busy) return; if (Math.hypot(q.x - pt.x, q.y - pt.y) > 22) return; const hero = pt.kind === 'hero' ? pt : q.kind === 'hero' ? q : null, mon = hero === pt ? q : pt; if (!hero || mon.kind === 'hero') return; fieldBattle(mon, hero); });
  });
  G.battles.slice().forEach(b => stepBattle(b, dt));
  // 倒れた主のかわりに、新しい主がどこかで生まれる
  G.spawnT = (G.spawnT || 0) + dt;
  if (G.spawnT > DAY * 1.5) { G.spawnT = 0; const dead = G.lords.find(l => l.i > 0 && !l.alive); if (dead) spawnRival(dead.i); }
  if (Math.floor((G.t - dt) * 2) !== Math.floor(G.t * 2)) {
    updVis();
    // どの群れにもいないのに「出撃中」のままの子は、穴に戻す（気絶して置いていかれた子など）
    G.lords.forEach(l => { if (!l.alive) return; const inP = new Set(); G.parties.forEach(p => { if (p.lord === l.i) p.mons.forEach(id => inP.add(id)); }); l.mons.forEach(m => { if (m.away && !inP.has(m.id)) m.away = 0; }); });
  }
}
function minePow(l) { return l.mons.filter(m => !m.away && !m.ko && m.role === 'mine').reduce((s, m) => s + SP[m.sp].mine, 0); }
function comeHome(pt) {
  const l = G.lords[pt.lord]; G.parties.splice(G.parties.indexOf(pt), 1);
  if (!l) return; pt.mons.forEach(id => { const m = l.mons.find(x => x.id === id); if (m) m.away = 0; });
  // 気絶した子も戻る
  l.mons.forEach(m => { if (m.away && !G.parties.some(p => p.lord === l.i && p.mons.includes(m.id))) m.away = 0; });
}
function partyBattle(a, b, prov) {
  a.busy = b.busy = 1;
  const la = G.lords[a.lord], lb = G.lords[b.lord];
  const bt = startBattle(prov, { kind: 'lord', lord: la.i, ids: a.mons.slice(), home: 0 }, { kind: 'lord', lord: lb.i, ids: b.mons.slice(), home: 0 }, `${la.i === 0 ? 'あなた' : la.nm}の群れと${lb.i === 0 ? 'あなた' : lb.nm}の群れがぶつかった`);
  bt.onEnd = aWin => {
    a.busy = b.busy = 0;
    a.mons = a.mons.filter(id => la.mons.find(m => m.id === id && !m.ko)); b.mons = b.mons.filter(id => lb.mons.find(m => m.id === id && !m.ko));
    const W_ = aWin ? a : b, L_ = aWin ? b : a; xpGain(aWin ? bt.A : bt.B, 12);
    L_.work = 0; L_.home = 1; if (!L_.mons.length) G.parties = G.parties.filter(x => x !== L_);
    if (W_ === a) { W_.home = 1; } // 追い払ったら帰る
    if (la.i === 0 || lb.i === 0) toast((W_.lord === 0) ? '敵の群れを追い払った' : 'あなたの群れが負けた', W_.lord === 0 ? 'good' : 'bad', prov);
  };
}
function fieldBattle(mon, hero) {
  mon.busy = hero.busy = 1;
  const l = G.lords[mon.lord], prov = nearestProv(mon.x, mon.y);
  const b = startBattle(prov, { kind: 'lord', lord: l.i, ids: mon.mons.slice(), home: 0 }, { kind: 'units', units: hero.units }, `${l.i === 0 ? 'あなたの群れ' : l.nm + 'の群れ'}と勇者がぶつかった`);
  b.onEnd = aWin => {
    mon.busy = hero.busy = 0; mon.mons = mon.mons.filter(id => l.mons.find(m => m.id === id && !m.ko));
    if (aWin) { const v = hero.units.reduce((s, u) => s + u.max * u.atk / 40, 0); l.dp += v; xpGain(b.A, 15); G.parties = G.parties.filter(x => x !== hero); if (l.i === 0) toast(`勇者を倒した（💎+${Math.round(v)}）`, 'good', prov); }
    else { mon.home = 1; }
    if (!mon.mons.length) G.parties = G.parties.filter(x => x !== mon);
  };
}

// ---------- 相手の主（NPC）----------
function aiThink(l) {
  const free = capOf(l) - usedOf(l), home = l.mons.filter(m => !m.away && !m.ko);
  // 1) 仲間を買う（序盤は掘る子、のちに戦える子）
  if (free > 0) {
    const want = l.mons.filter(m => m.role === 'mine').length < 3 ? 'kobold' : pick(['skel', 'imp', 'goblin', 'skel']);
    if (l.dp >= SP[want].price + 10 && SP[want].cost <= free) { l.dp -= SP[want].price; const m = mkMon(want); m.hp = mMax(m); m.role = l.mons.filter(x => x.role === 'mine').length < 3 ? 'mine' : pick(['guard', 'train']); l.mons.push(m); }
  }
  // 2) 部屋を掘る
  if (!l.digRoom && l.rooms < maxRooms(l) && l.dp >= roomCost(l) + 20 && free < 3) { l.dp -= roomCost(l); l.digRoom = 25; }
  if (!l.deepT && !l.digRoom && l.rooms >= maxRooms(l) && l.dp > deepCost(l) + 100) { l.dp -= deepCost(l); l.deepT = 60; }
  // 3) 宿舎
  if (l.dorms.length < Math.floor(l.rooms / 2) && l.dp > 220) { const s = pick(['goblin', 'kobold', 'skel']); l.dp -= SP[s].price * 3; l.dorms.push({ sp: s, t: 0 }); }
  // 4) 配合
  if (R() < .25) { const pairs = []; l.mons.forEach(a => l.mons.forEach(b => { if (a.id < b.id && !a.away && !b.away && !a.ko && !b.ko && recipeOf(a.sp, b.sp) && (a.sp !== b.sp || a.star === b.star)) pairs.push([a, b]); })); const pr = pairs.find(([a, b]) => a.sp !== b.sp) || (l.mons.length > 6 && pairs[0]); if (pr) breed(l, pr[0], pr[1]); }
  // 5) 隣の空き地を掘り広げる
  if (!G.P.some(p => p.dig > 0 && p.digBy === l.i) && (l.trait === 'land' || R() < .6)) {
    const own = provOf(l), c = [...new Set(own.flatMap(i => W.prov[i].nb))].filter(i => G.P[i].own === -1 && TER[G.P[i].t].spd > 0);
    if (c.length && l.dp > 30) { const t = pick(c); G.P[t].dig = 30 + dist(W.prov[t], W.prov[l.core]) / 20; G.P[t].digBy = l.i; l.dp -= 20; }
  }
  // 6) 攻める：見えている中で、勝てそうな相手
  if (G.parties.some(p => p.lord === l.i)) return;
  const sq = G.parties.find(q => q.lord >= 0 && q.lord !== l.i && q.work && G.P[q.target].own === l.i);
  if (sq) { const go = home.filter(m => m.role !== 'mine').sort((a, b) => mPow(b) - mPow(a)); if (go.length && go.reduce((s, m) => s + mPow(m), 0) > partyPow(sq) * 1.1) { sendParty(l, go.map(m => m.id), sq.target, 'attack'); return; } }
  const vis = new Set(); G.P.forEach((p, i) => { if (p.own === l.i) { vis.add(i); W.prov[i].nb.forEach(n => vis.add(n)); } });
  const hp = homePow(l); if (hp < 30) return;
  const cands = [];
  vis.forEach(i => {
    const p = G.P[i];
    if (p.own === -2 && p.set && p.set !== 'capital') cands.push({ i, need: garPow(p) * p.gar * 1.0 + 5 });
    else if (p.own >= 0 && p.own !== l.i && G.t > DAY * 3) { const o = G.lords[p.own]; cands.push({ i, need: i === o.core ? homePow(o) * 1.15 : 10 + homePow(o) * .35 }); }
  });
  const bold = l.trait === 'aggr' ? 1.1 : l.trait === 'def' ? 1.8 : 1.4;
  const ok = cands.filter(c => hp * .7 > c.need * bold).sort((a, b) => a.need - b.need);
  if (!ok.length) return;
  const sendable = home.filter(m => m.role !== 'mine' || home.length > 4).sort((a, b) => mPow(b) - mPow(a));
  const keep = Math.ceil(sendable.length * (l.trait === 'aggr' ? .3 : l.trait === 'def' ? .6 : .45)); const go = sendable.slice(0, Math.max(1, sendable.length - keep));
  if (go.reduce((s, m) => s + mPow(m), 0) < ok[0].need * 1.3) return;
  if ((l.atkCD || 0) > G.t) return;
  if (sendParty(l, go.map(m => m.id), ok[0].i, 'attack')) l.atkCD = G.t + DAY * rnd(.5, 1.2);
}
function breed(l, a, b) {
  const sp = recipeOf(a.sp, b.sp); if (!sp) return null;
  const star = a.sp === b.sp ? a.star + 1 : Math.max(1, Math.round((a.star + b.star) / 2));
  const c = mkMon(sp, star, 1); c.hp = mMax(c); c.role = 'train';
  if (a.name || b.name) c.name = a.name || b.name; // 名前は引き継ぐ
  l.mons = l.mons.filter(m => m !== a && m !== b); l.mons.push(c);
  return c;
}

// ---------- 勝ち・転生 ----------
function win(l) {
  if (l.i !== 0) { toast(`${l.nm}が王都を落とした…世界は別の主のものになった`, 'bad'); G.over = 1; openModal(`<h2>世界は${l.nm}のものになった</h2><p>王都が先に落とされた。</p><p><button class="btn big" onclick="restart()">最初から</button></p>`); return; }
  G.over = 1; G.won = 1;
  openModal(`<h2>👑 世界征服</h2><p>${dayNo()}日目、王都を落とした。</p><p class="sub">転生 ${G.deaths}回／倒した勇者 ${me().kills}人</p><p><button class="btn big" onclick="restart()">新しい世界へ</button></p>`);
}
function openRebirth(by) {
  G.paused = true;
  const l = me(), all = l.mons.slice().sort((a, b) => (b.name ? 1 : 0) - (a.name ? 1 : 0) || mPow(b) - mPow(a));
  const list = all.length ? all.map(m => `<label class="chk"><input type="radio" name="keep" value="${m.id}"${m === all[0] ? ' checked' : ''}> ${SP[m.sp].e} ${m.name || SP[m.sp].n} <span class="sub">★${m.star} Lv${m.lv}</span></label>`).join('') : '<p class="sub">連れていける子がいない。</p>';
  openModal(`<h2>💀 穴が落とされた</h2><p>${by}にコアを壊された。世界はそのまま続く。<br>別の場所で、小さな穴として生まれ直す。</p><p class="sub">生まれたての穴は、2日のあいだ勇者に見つからない。</p><p><b>1体だけ連れていける：</b></p>${list}<p><button class="btn big" onclick="rebirth()">生まれ直す</button></p>`, true);
}
function rebirth() {
  const l = me(), sel = document.querySelector('input[name=keep]:checked'), keep = sel ? l.mons.find(m => m.id === +sel.value) : null;
  const towns = W.prov.filter(p => G.P[p.id].own === -2 && SET[G.P[p.id].set] && SET[G.P[p.id].set].hero);
  let c = [];
  for (const md of [420, 320, 220]) { c = W.prov.filter(p => G.P[p.id].own === -1 && TER[G.P[p.id].t].spd > 0 && G.lords.every(o => !o.alive || o.i === 0 || dist(p, W.prov[o.core]) > md) && towns.every(t => dist(p, t) > md) && p.nb.every(n => G.P[n].own === -1)); if (c.length) break; }
  const at = c.length ? pick(c) : W.prov.find(p => G.P[p.id].own === -1);
  if (!at) { openModal('<h2>もう生まれ直せる空き地がない</h2><p><button class="btn big" onclick="restart()">最初から</button></p>'); return; }
  const n = mkLord(0, at.id); n.gen = l.gen + 1; n.kills = l.kills; G.lords[0] = n;
  // 世界が進んでいるほど、生まれ直しも少し強く（生まれたての主と同じ）
  const k = Math.min(4, Math.floor(G.t / (DAY * 8)));
  ['kobold', 'goblin', 'skel', 'skel', 'imp', 'orc', 'vamp'].slice(0, 2 + k).forEach((s, j) => { const m = mkMon(s); m.hp = mMax(m); m.role = j === 0 ? 'mine' : 'guard'; n.mons.push(m); });
  n.dp = 60 + k * 90; if (k) placeRoom(n);
  if (keep) { keep.away = 0; keep.ko = 0; keep.hp = mMax(keep); keep.role = 'guard'; n.mons.push(keep); }
  closeModal(); G.paused = false; updVis(); centerOn(at.id, .6); toast(`${n.gen}度目の転生。${keep ? (keep.name || SP[keep.sp].n) + 'がついてきた' : ''}`, 'good', at.id);
}
function restart() { openTitle(); }
function openTitle(first) {
  openModal(`<h2>🌍 世界の試作</h2>
  <p>あなたは砕けた魔王の魂のかけら。<br>広い世界の片すみに、小さな穴として生まれた。</p>
  <p>掘って、仲間を増やし、人間の村を落とし、他の主を食らって、<b>王都を落とせば世界征服</b>。</p>
  <p class="sub">これは手触りを確かめるための試作。数字はすべて仮。時間は流れっぱなし（⏸で止まる）。</p>
  <p><b>難しさ</b>（勇者の強さ）</p>
  <p>${[0, 1, 2].map(d => `<button class="btn big ${d === 1 ? 'on' : ''}" onclick="startNew(${d})">${DIFF[d][0]}</button>`).join(' ')}</p>
  ${first ? '' : '<p><button class="btn" onclick="closeModal()">やめる</button></p>'}`, !!first);
}
function startNew(d) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} closeModal(); closeSide(); newGame(0, d); centerOn(me().core, .6); }

// ---------- 保存 ----------
function save() { if (!G) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) {} }
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
  if (!s || !s.seed) return false;
  buildGeometry(s.seed); R = Math.random; G = s; G.paused = false; G.lords.forEach(l => { if (!l.roomsAt) l.roomsAt = Array(l.rooms).fill(l.core); if (!l.depth) l.depth = 1; if (l.i && !l.trait) l.trait = 'aggr'; }); updVis(); return true;
}

// =================== 画面 ===================
const cv = document.getElementById('cv'); let cx = cv.getContext('2d');
let DPR = 1, VW = 0, VH = 0;
const cam = { x: 0, y: 0, z: 1 };
let sel = null; // {type:'prov',i} / {type:'battle',id}
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; }
addEventListener('resize', resize);
const w2s = (x, y) => ({ x: (x - cam.x) * cam.z + VW / 2, y: (y - cam.y) * cam.z + VH / 2 });
const s2w = (x, y) => ({ x: (x - VW / 2) / cam.z + cam.x, y: (y - VH / 2) / cam.z + cam.y });
function centerOn(i, z) { const p = W.prov[i]; if (z) cam.z = z; const pw = $('side').hidden ? 0 : $('side').offsetWidth + 10; cam.x = p.x + pw / 2 / cam.z; cam.y = p.y; clampCam(); }
function clampCam() { cam.z = clamp(cam.z, Math.min(VW / WW, VH / WH) * .95, 3); const hw = VW / 2 / cam.z, hh = VH / 2 / cam.z; cam.x = hw * 2 >= WW ? WW / 2 : clamp(cam.x, hw - 60, WW - hw + 60); cam.y = hh * 2 >= WH ? WH / 2 : clamp(cam.y, hh - 60, WH - hh + 60); }

function polyPath(pl) { cx.beginPath(); pl.forEach((v, k) => k ? cx.lineTo(v.x, v.y) : cx.moveTo(v.x, v.y)); cx.closePath(); }
let TL = null;
const TLS = 1.25;
function bakeTerrain(key) {
  if (!TL) { const c = document.createElement('canvas'); c.width = WW * TLS; c.height = WH * TLS; TL = { c }; }
  TL.key = key; const keep = cx; const c2 = TL.c.getContext('2d'); c2.setTransform(TLS, 0, 0, TLS, 0, 0); c2.clearRect(0, 0, WW, WH);
  const P = W.prov; cx = c2;
  P.forEach((p, i) => {
    const g = G.P[i]; if (!g.seen) return;
    polyPath(p.jag); cx.fillStyle = TER[g.t].c; cx.fill();
    // 地形の模様
    cx.save(); cx.clip();
    const rr = mulberry(i * 977 + W.seed);
    if (g.t === 'forest') { cx.fillStyle = '#24421e'; for (let k = 0; k < 26; k++) { const x = p.x + (rr() - .5) * 200, y = p.y + (rr() - .5) * 200; cx.beginPath(); cx.moveTo(x, y - 9); cx.lineTo(x + 6, y + 5); cx.lineTo(x - 6, y + 5); cx.fill(); } }
    else if (g.t === 'mount' || g.t === 'hill') { cx.strokeStyle = g.t === 'mount' ? '#8d847b' : '#9a8a5a'; cx.lineWidth = 2; for (let k = 0; k < (g.t === 'mount' ? 14 : 8); k++) { const x = p.x + (rr() - .5) * 190, y = p.y + (rr() - .5) * 190, s = g.t === 'mount' ? 12 : 8; cx.beginPath(); cx.moveTo(x - s, y + s * .6); cx.lineTo(x, y - s * .7); cx.lineTo(x + s, y + s * .6); cx.stroke(); } }
    else if (g.t === 'lake') { cx.strokeStyle = '#4c6f92'; cx.lineWidth = 1.5; for (let k = 0; k < 10; k++) { const x = p.x + (rr() - .5) * 180, y = p.y + (rr() - .5) * 180; cx.beginPath(); cx.arc(x, y, 6, Math.PI * 1.1, Math.PI * 1.9); cx.stroke(); } }
    else if (g.t === 'marsh') { cx.fillStyle = '#35473a'; for (let k = 0; k < 12; k++) { const x = p.x + (rr() - .5) * 190, y = p.y + (rr() - .5) * 190; cx.beginPath(); cx.ellipse(x, y, 9, 4, 0, 0, 7); cx.fill(); } }
    else { cx.fillStyle = '#6a8a46'; for (let k = 0; k < 18; k++) { const x = p.x + (rr() - .5) * 200, y = p.y + (rr() - .5) * 200; cx.fillRect(x, y, 2, 4); } }
    cx.restore();
  });
  cx = keep;
}
let UNDER = false;
function roomTypes(l) {
  const t = ['👹'];
  l.dorms.forEach(d => t.push(SP[d.sp].e));
  const roles = { mine: 0, train: 0, guard: 0 }; l.mons.forEach(m => roles[m.role]++);
  const tot = Math.max(1, roles.mine + roles.train + roles.guard), rest = l.rooms - t.length;
  const seq = []; ['mine', 'train', 'guard'].forEach(r => { for (let k = 0; k < Math.round(rest * roles[r] / tot); k++) seq.push({ mine: '⛏', train: '🏋', guard: '🛡' }[r]); });
  while (seq.length < rest) seq.push('⛏');
  return t.concat(seq).slice(0, l.rooms);
}
function drawUnder() {
  const l = me(); if (!l.alive) return; const P = W.prov;
  cx.fillStyle = 'rgba(12,8,5,.78)'; cx.fillRect(-50, -50, WW + 100, WH + 100);
  const own = new Set(provOf(l)), seen = new Set([l.core]), q = [l.core], edges = [];
  while (q.length) { const u = q.shift(); P[u].nb.forEach(v => { if (own.has(v) && !seen.has(v)) { seen.add(v); q.push(v); edges.push([u, v]); } }); }
  // 領土のうっすらした輪郭
  own.forEach(i => { polyPath(P[i].jag); cx.strokeStyle = l.col + '40'; cx.lineWidth = 2; cx.stroke(); });
  cx.lineCap = 'round';
  [[16, '#20160d'], [10, '#5a4026']].forEach(([w, c]) => { cx.strokeStyle = c; cx.lineWidth = w; edges.forEach(([a, b]) => { cx.beginPath(); cx.moveTo(P[a].x, P[a].y); cx.lineTo(P[b].x, P[b].y); cx.stroke(); }); });
  const types = roomTypes(l), cnt = {};
  l.roomsAt.forEach((pi, k) => {
    const n = cnt[pi] = (cnt[pi] || 0) + 1, p = P[pi], an = n * 2.4 + 2.6, rr = 28 + 16 * Math.floor((n - 1) / 2), ox = Math.cos(an) * rr, oy = Math.sin(an) * rr * .75;
    const x = p.x + ox, y = p.y + oy, w = 46, h = 32;
    cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(x, y); cx.strokeStyle = '#5a4026'; cx.lineWidth = 8; cx.stroke();
    cx.beginPath(); cx.roundRect ? cx.roundRect(x - w / 2, y - h / 2, w, h, 9) : cx.rect(x - w / 2, y - h / 2, w, h);
    cx.fillStyle = k === 0 ? '#3a1f2c' : '#2c1e12'; cx.fill(); cx.strokeStyle = k === 0 ? l.col : '#a8845a'; cx.lineWidth = 2.5; cx.stroke();
    cx.font = '18px system-ui'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; cx.fillText(types[k] || '⛏', x, y + 1);
  });
  if (l.digRoom > 0) { const p = P[l.core]; cx.font = 'bold 13px system-ui'; cx.fillStyle = '#e8b84a'; cx.fillText('⛏ 掘っている…', p.x, p.y + 44); }
  cx.font = 'bold 14px system-ui'; cx.fillStyle = '#e8b84a'; cx.textAlign = 'center';
  const c = P[l.core]; cx.fillText(`地下${l.depth || 1}層：${l.rooms}部屋／最大${maxRooms(l)}`, c.x, c.y - 52);
}
function draw(now) {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cx.fillStyle = '#0b0806'; cx.fillRect(0, 0, VW, VH);
  if (!W) return;
  cx.setTransform(DPR * cam.z, 0, 0, DPR * cam.z, DPR * (VW / 2 - cam.x * cam.z), DPR * (VH / 2 - cam.y * cam.z));
  const P = W.prov;
  const sk = G.P.map(g => g.seen ? g.t[0] : '-').join('');
  if (!TL || TL.key !== sk) bakeTerrain(sk);
  cx.drawImage(TL.c, 0, 0, WW, WH);
  // 持ち主の色
  P.forEach((p, i) => {
    const g = G.P[i]; if (!g.seen) return; const own = VIS.has(i) ? g.own : (g.mem ? g.mem.own : -1);
    polyPath(p.jag); cx.strokeStyle = '#00000045'; cx.lineWidth = 1.2; cx.stroke();
    if (own >= 0) {
      const c = G.lords[own].col; polyPath(p.jag); cx.fillStyle = c + (own === 0 ? '48' : '2a'); cx.fill();
      // 領土の外側のふちだけ太く
      cx.strokeStyle = c; cx.lineWidth = 3.5 / Math.max(.6, cam.z); cx.lineJoin = 'round';
      p.segs.forEach(sg => { const o2 = sg.nb < 0 ? -9 : (VIS.has(sg.nb) ? G.P[sg.nb].own : (G.P[sg.nb].mem ? G.P[sg.nb].mem.own : -9)); if (o2 === own) return; cx.beginPath(); sg.pts.forEach((v, k) => k ? cx.lineTo(v.x, v.y) : cx.moveTo(v.x, v.y)); cx.stroke(); });
    }
    if (g.dig > 0 && VIS.has(i)) { polyPath(p.jag); cx.setLineDash([8, 8]); cx.strokeStyle = G.lords[g.digBy].col; cx.lineWidth = 2.5; cx.stroke(); cx.setLineDash([]); }
  });
  // 選択
  if (sel && sel.type === 'prov') { polyPath(P[sel.i].jag); cx.strokeStyle = '#fff'; cx.lineWidth = 3 / cam.z + 1; cx.stroke(); }
  // 霧
  P.forEach((p, i) => { const g = G.P[i]; if (VIS.has(i)) return; polyPath(p.jag); cx.fillStyle = g.seen ? 'rgba(8,6,4,.55)' : '#0b0806'; cx.fill(); if (!g.seen) { cx.strokeStyle = '#2a2018'; cx.lineWidth = 1.5; cx.stroke(); } });
  // 見えない所のふち（影）：見える範囲の隣は「何かある」だけ
  P.forEach((p, i) => { const g = G.P[i]; if (g.seen || !P[i].nb.some(n => VIS.has(n))) return; if (g.set || g.own >= 0) { cx.font = '22px system-ui'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.globalAlpha = .35; cx.fillStyle = '#bba786'; cx.fillText('？', p.x, p.y); cx.globalAlpha = 1; } });
  // 村・町・穴
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  P.forEach((p, i) => {
    const g = G.P[i]; if (!g.seen) return; const vis = VIS.has(i), set = vis ? g.set : g.mem && g.mem.set, own = vis ? g.own : g.mem && g.mem.own;
    cx.globalAlpha = vis ? 1 : .55;
    if (set) {
      const s = SET[set], sz = set === 'capital' ? 44 : set === 'castle' ? 36 : set === 'town' ? 30 : 24;
      cx.font = sz + 'px system-ui'; cx.fillText(s.e, p.x, p.y);
      if (own >= 0) { cx.font = '14px system-ui'; cx.fillText('⛓️', p.x + sz * .5, p.y + sz * .4); }
      if (vis && cam.z > .55) { cx.font = 'bold 12px system-ui'; cx.fillStyle = '#000a'; cx.fillText(s.n, p.x + 1, p.y + sz * .62 + 1); cx.fillStyle = '#f2e4c8'; cx.fillText(s.n, p.x, p.y + sz * .62); }
    }
    G.lords.forEach(l => {
      if (!l.alive || l.core !== i) return;
      const r = 10 + Math.min(26, l.rooms * 2.2);
      cx.beginPath(); cx.arc(p.x, p.y, r + 5, 0, 7); cx.fillStyle = l.col + '55'; cx.fill();
      cx.beginPath(); cx.arc(p.x, p.y, r, 0, 7); cx.fillStyle = '#0a0705'; cx.fill(); cx.strokeStyle = l.col; cx.lineWidth = 3; cx.stroke();
      if (vis) { cx.font = 'bold 12px system-ui'; cx.fillStyle = '#000a'; cx.fillText(l.nm, p.x + 1, p.y - r - 9); cx.fillStyle = l.col; cx.fillText(l.nm, p.x, p.y - r - 10); }
    });
    cx.globalAlpha = 1;
  });
  // 動いている群れ
  G.parties.forEach(pt => {
    const pi = nearestProv(pt.x, pt.y); if (!VIS.has(pi)) return;
    const col = pt.lord >= 0 ? G.lords[pt.lord].col : '#f2f2f2', n = pt.units ? pt.units.filter(u => u.hp > 0).length : pt.mons.length;
    if (pt.kind === 'hero' && pt.tl === 0 && !pt.busy && pt.path) { cx.setLineDash([10, 8]); cx.strokeStyle = '#ff5a4acc'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(pt.x, pt.y); for (let k = pt.step; k < pt.path.length; k++) cx.lineTo(P[pt.path[k]].x, P[pt.path[k]].y); cx.stroke(); cx.setLineDash([]); }
    if (pt.lord === 0 && !pt.back && pt.path) { cx.setLineDash([6, 6]); cx.strokeStyle = '#fff8'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(pt.x, pt.y); for (let k = pt.step; k < pt.path.length; k++) cx.lineTo(P[pt.path[k]].x, P[pt.path[k]].y); cx.stroke(); cx.setLineDash([]); }
    cx.beginPath(); cx.arc(pt.x, pt.y, 11, 0, 7); cx.fillStyle = pt.kind === 'hero' ? '#e9e2cf' : '#1a120c'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = col; cx.stroke();
    cx.font = '13px system-ui'; cx.fillText(pt.kind === 'hero' ? '⚔' : '👾', pt.x, pt.y + 1);
    cx.font = 'bold 11px system-ui'; cx.fillStyle = '#fff'; cx.fillText(n, pt.x + 13, pt.y - 10);
    if (pt.work) { cx.font = '14px system-ui'; cx.fillText('⛏', pt.x, pt.y - 18); }
  });
  // 戦い
  G.battles.forEach(b => {
    if (!VIS.has(b.prov)) return; const p = P[b.prov], s = 1 + .15 * Math.sin(now / 120);
    cx.font = Math.round(30 * s) + 'px system-ui'; cx.fillText('💥', p.x + 18, p.y - 18);
  });
  if (UNDER) drawUnder();
  // 夜
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const ph = (G.t % DAY) / DAY; let dark = 0;
  if (ph > .58) dark = Math.min(1, (ph - .58) / .08); if (ph > .94) dark = Math.max(0, 1 - (ph - .94) / .06);
  if (dark > 0) { cx.fillStyle = `rgba(10,16,48,${.42 * dark})`; cx.fillRect(0, 0, VW, VH); }
}

// ---------- 上のバー ----------
const $ = id => document.getElementById(id);
function topHTML() {
  const l = me(), ph = (G.t % DAY) / DAY, n = isNight();
  return `<span class="st">💎 <b>${Math.floor(l.dp)}</b> <span class="sub">+${incomeOf(l).toFixed(1)}/秒</span></span>
  <span class="st">👾 ${usedOf(l)}/${capOf(l)}</span>
  <span class="st">🗺️ ${provOf(l).length}</span>
  <span class="st">${n ? '🌙' : '☀️'} ${dayNo()}日目</span>
  <span class="st" title="王国の警戒">🔔 ${Math.round(G.alert)}</span>
  <button onclick="ui('home')">🕳 穴</button>
  <button class="${UNDER ? 'on' : ''}" onclick="UNDER=!UNDER;refreshTop()">${UNDER ? '🌍 地上' : '⛏ 地下'}</button>
  <button class="${G.paused ? 'on' : ''}" onclick="togglePause()">${G.paused ? '▶' : '⏸'}</button>
  <button class="${G.paused ? '' : 'on'}" onclick="setSpeed(G.speed === 1 ? 2 : G.speed === 2 ? 4 : 1)">×${G.speed}</button>
  <button onclick="ui('menu')">≡</button><div style="flex-basis:100%;height:0"></div>${goalHTML()}<div style="flex-basis:100%;height:0"></div>${rankHTML()}`;
}
function goal() {
  const l = me(); if (!l.alive) return null;
  const own = G.P.filter(p => p.own === 0);
  const digging = G.P.some(p => p.dig > 0 && p.digBy === 0);
  if (own.length < 2 && !digging) return ['隣の空き地を掘り広げる', () => { const c = W.prov[l.core].nb.find(n => G.P[n].own === -1 && TER[G.P[n].t].spd > 0); if (c != null) { sel = { type: 'prov', i: c }; ui('prov'); centerOn(c); } }];
  if (l.mons.length < 5) return [l.dp < 20 ? '💎がたまったら店で仲間を買う' : '店で仲間を買う', () => { tab = 'shop'; ui('home'); }];
  if (own.length < 2) return ['掘り広げるのを待つ', () => { const c = G.P.findIndex(p => p.dig > 0 && p.digBy === 0); if (c >= 0) { sel = { type: 'prov', i: c }; ui('prov'); centerOn(c); } }];
  if (!own.some(p => p.set)) return ['近くの村を攻め落とす', () => { const v = G.P.map((p, i) => i).filter(i => G.P[i].seen && G.P[i].set === 'village' && G.P[i].own === -2).sort((a, b) => dist(W.prov[a], W.prov[l.core]) - dist(W.prov[b], W.prov[l.core]))[0]; if (v != null) { sel = { type: 'prov', i: v }; ui('prov'); centerOn(v); } else toast('まだ村が見えていない。領土を広げよう'); }];
  if (l.rooms < 3) return ['部屋を掘ってダンジョンを広げる', () => { tab = 'dig'; ui('home'); }];
  const near = kind => G.P.map((p, i) => i).filter(i => G.P[i].seen && G.P[i].set === kind && G.P[i].own === -2).sort((a, b) => dist(W.prov[a], W.prov[l.core]) - dist(W.prov[b], W.prov[l.core]))[0];
  const go = i => { if (i == null) { toast('まだ見つけていない。領土を広げるか、群れを送って見に行こう'); return; } sel = { type: 'prov', i }; ui('prov'); centerOn(i); };
  if (!own.some(p => p.set === 'town') && near('town') != null) return ['町を落として勇者の出どころを断つ', () => go(near('town'))];
  return ['王都を落として世界征服', () => go(G.P.findIndex(p => p.set === 'capital'))];
}
function goalHTML() { const g = goal(); return g ? `<button onclick="goal()[1]()" title="次にやること">🎯 ${g[0]}</button>` : ''; }
let RANK = true;
function rankHTML() {
  const L = G.lords.filter(l => l.alive).map(l => ({ l, n: provOf(l).length })).sort((a, b) => b.n - a.n);
  if (!RANK) return `<button onclick="RANK=true;refreshTop()" title="順位">🏆</button>`;
  return `<div class="st rank" onclick="RANK=false;refreshTop()">${L.map((x, k) => `<div style="color:${x.l.col}${x.l.i === 0 ? ';font-weight:700' : ''}">${k + 1}. ${x.l.nm} <span class="sub">${x.n}</span></div>`).join('')}</div>`;
}
function togglePause() { G.paused = !G.paused; refreshTop(); }
function setSpeed(s) { G.speed = s; G.paused = false; refreshTop(); }
let lastTop = '';
function refreshTop() { const h = topHTML(); if (h !== lastTop) { $('top').innerHTML = h; lastTop = h; } }

// ---------- 知らせ ----------
function toast(msg, cls, prov, bid) {
  const d = document.createElement('div'); d.textContent = msg; if (cls) d.className = cls;
  d.onclick = () => { if (prov != null) { centerOn(prov); if (bid) { sel = { type: 'battle', id: bid }; ui('battle'); } else { sel = { type: 'prov', i: prov }; ui('prov'); } } d.remove(); };
  const L = $('log'); L.appendChild(d); while (L.children.length > 3) L.firstChild.remove();
  setTimeout(() => d.remove(), cls === 'bad' ? 9000 : 6000);
  if (G) { G.log.push([Math.floor(G.t), msg]); if (G.log.length > 80) G.log.shift(); }
}

// ---------- 横のパネル ----------
let tab = 'mon', pend = null;
function ui(kind) {
  if (kind === 'home') { sel = { type: 'prov', i: me().core }; centerOn(me().core); kind = 'prov'; }
  if (kind === 'menu') { openModal(`<h2>メニュー</h2><p>難しさ：${DIFF[G.diff ?? 1][0]}／世界の種：${G.seed}／転生 ${G.deaths}回</p><p class="sub">これは手触りを確かめるための試作。数値はすべて仮。</p><h2>遊び方</h2><ul class="sub" style="margin:0 0 8px;padding-left:1.2em"><li>ドラッグで地図を動かす。2本指で拡大・縮小</li><li>区画をタップすると右に中身が出る。自分の穴では魔物・店・宿舎・配合・掘る</li><li>隣の空き地は「掘り広げる」で領土になる。村・町・他の主は「攻める」</li><li>⛏地下：領土の下のダンジョン。部屋は領土1区画につき2つまで（深く掘ると増える）</li><li>赤い点線は、あなたを狙う勇者の道。🛡守り役と主が穴を守る</li><li>穴を落とされたら、1体だけ連れて生まれ直す。王都を落とせば世界征服</li></ul><p><button class="btn" onclick="closeModal()">閉じる</button> <button class="btn red" onclick="openTitle()">最初から</button></p><h2>これまでの出来事</h2><div class="sub">${G.log.slice().reverse().map(x => `${Math.floor(x[0] / DAY) + 1}日目 ${x[1]}`).join('<br>')}</div>`); return; }
  $('side').hidden = false; renderSide();
}
let conf2 = 0; function confirm2() { if (Date.now() - conf2 < 4000) return true; conf2 = Date.now(); toast('もう一度押すと最初からになる', 'bad'); return false; }
function closeSide() { $('side').hidden = true; sel = null; }
$('sideX').onclick = closeSide;
let lastSide = '';
function renderSide(force) {
  if ($('side').hidden || !sel) return;
  let t = '', h = '';
  if (sel.type === 'battle') {
    const b = G.battles.find(x => x.id === sel.id);
    if (!b) { const d = G.done && G.done[sel.id]; t = d ? '⚔ ' + d.why : '戦い'; h = d ? `<p style="font-size:18px"><b>${d.res}</b></p><p class="sub">この戦いは終わった。</p>` : '<p>この戦いは終わった。</p>'; }
    else { const mineB = sideHas(b.B, 0); t = '⚔ ' + b.why; h = (mineB ? sideList(b.B) : sideList(b.A)) + '<p style="text-align:center;margin:4px 0;color:var(--acc)">VS</p>' + (mineB ? sideList(b.A) : sideList(b.B)) + '<p class="sub">本番ではここが3Dの戦いの画面になる。</p>'; }
  } else {
    const i = sel.i, g = G.P[i], vis = VIS.has(i), l = me();
    if (!g.seen) { t = '？'; h = '<p>まだ見たことがない土地。</p>'; }
    else if (!vis) {
      const m = g.mem || {}; t = (m.set ? SET[m.set].e + ' ' + SET[m.set].n : TER[g.t].n) + '（前に見たとき）';
      h = '<p class="sub">今は見えていない。前に見たときの姿。群れを送ると、行った先が見える。</p>';
      if (m.set && m.own !== 0) h += `<p>${m.own === -2 ? '人間の' + SET[m.set].n : (G.lords[m.own] ? G.lords[m.own].nm + 'の支配下' : '')}${m.set === 'capital' ? '<br><b>王都を落とせば世界征服</b>。町や城が落ちるほど弱くなる。' : ''}</p><p><button class="btn big red" onclick="attackPick(${i})">攻める</button></p>`;
      else if (m.own > 0) h += `<p><button class="btn red" onclick="attackPick(${i})">群れを送る</button></p>`;
    }
    else if (g.own === 0 && l.core === i) { t = '🕳 あなたの穴'; h = homePanel(); }
    else if (g.own === 0) { t = TER[g.t].n + (g.set ? `・${SET[g.set].n}（支配下）` : '') + '（あなたの領土）'; h = g.set ? `<p>人間が奴隷として働いている：💎+${SET[g.set].slave}/秒</p>` : '<p>あなたの領土。この下までダンジョンを広げられる。</p>'; const rc = l.roomsAt.filter(p => p === i).length; if (rc) h += `<p class="sub">この下に部屋が${rc}つある。奪われると崩れる。</p>`; const sq = G.parties.find(q => q.lord > 0 && q.work && q.target === i); if (sq) h += `<p style="color:var(--bad)"><b>${G.lords[sq.lord].nm}の群れが居座っている！</b> あと${Math.ceil(sq.workT)}で奪われる</p><p><button class="btn big red" onclick="attackPick(${i})">追い払う</button></p>`; }
    else if (g.own === -1) {
      t = TER[g.t].n + '（空き地）';
      const adj = W.prov[i].nb.some(n => G.P[n].own === 0);
      if (!TER[g.t].spd) h = '<p>湖。通れない。</p>';
      else if (g.dig > 0) h = `<p>${g.digBy === 0 ? '掘り広げている' : G.lords[g.digBy].nm + 'が掘り広げている'}… あと${Math.ceil(g.dig)}</p>`;
      else if (adj) h = `<p>隣の空き地。掘り広げると領土になる。</p><p><button class="btn big" onclick="digLand(${i})" ${l.dp < 20 ? 'disabled' : ''}>⛏ 掘り広げる（💎20）</button></p><p class="sub">採掘役の子が多いほど早い。</p>`;
      else h = `<p>領土の隣ではないので、掘り広げられない。</p><p><button class="btn" onclick="attackPick(${i},'claim')">群れを送って領土にする</button></p>`;
    } else if (g.own === -2) {
      const s = SET[g.set], gp = garPow(g) * g.gar;
      t = s.e + ' 人間の' + s.n;
      h = `<p>守り：${stars(gp)} <span class="sub">（${Math.round(gp)}）</span></p><p class="sub">${s.hero ? '勇者が出てくる。' : '勇者は出てこない。'}落とすと奴隷が 💎+${s.slave}/秒 を生む。王国の警戒も上がる。</p><p><button class="btn big red" onclick="attackPick(${i})">攻める</button></p>`;
    } else if (g.own >= 0) {
      const o = G.lords[g.own], core = o.core === i;
      t = (core ? '🕳 ' : '') + o.nm + (core ? 'の穴' : 'の領土');
      const TR = { aggr: '攻め好き', def: '守り固め', land: '土地好き' };
      h = `<p class="sub">性格：${TR[o.trait] || '？'}／領土${provOf(o).length}／地下${o.depth || 1}層${o.rooms}部屋</p>` + (core ? `<p>守り：${stars(homePow(o))} <span class="sub">（${Math.round(homePow(o))}）</span></p><p class="sub">穴を落とすと、領土をまるごと奪い、魔物の一部が仲間になる。</p><p><button class="btn big red" onclick="attackPick(${i})">攻める</button></p>` : `<p>群れを送って居座れば奪える。</p><p><button class="btn red" onclick="attackPick(${i})">奪いに行く</button></p>`);
    }
    h = `<p class="sub">${TER[g.t].n}</p>` + h;
    if (vis) { const here = G.parties.filter(pt => nearestProv(pt.x, pt.y) === i); if (here.length) h += '<p><b>ここにいる群れ</b></p>' + here.map(pt => pt.kind === 'hero' ? `<div class="row"><span>⚔</span><div class="nm">勇者${pt.units.filter(u => u.hp > 0).length}人 <span class="sub">強さ${stars(partyPow(pt))}${pt.tl === 0 ? '・あなたを狙っている' : '・' + (G.lords[pt.tl] ? G.lords[pt.tl].nm + 'を狙っている' : '')}</span></div></div>` : `<div class="row"><span>👾</span><div class="nm" style="color:${G.lords[pt.lord].col}">${pt.lord === 0 ? 'あなた' : G.lords[pt.lord].nm}の群れ×${pt.mons.length} <span class="sub">強さ${stars(partyPow(pt))}</span></div></div>`).join(''); }
  }
  const key = t + h; if (!force && key === lastSide) return; lastSide = key;
  $('sideT').textContent = t; const sc = $('sideB').scrollTop; $('sideB').innerHTML = h; $('sideB').scrollTop = sc;
}
const chip = (e, r, nm, gold) => `<span class="chip" title="${nm || ''}"><span>${e}</span><span class="bar"><i style="width:${clamp(r * 100, 0, 100)}%${gold ? ';background:#e8b84a' : r <= 0 ? '' : ''}"></i></span></span>`;
function sideList(s) {
  if (s.kind === 'units') return `<div class="sub">人間（${s.units.filter(u => u.hp > 0).length}/${s.units.length}）</div><div class="chips">` + s.units.map(u => u.hp > 0 ? chip(u.e, u.hp / u.max) : chip('✖', 0)).join('') + '</div>';
  const l = G.lords[s.lord];
  const ms = s.home && l.master ? chip('👹', l.master.hp / l.master.max, '主', 1) : '';
  return `<div class="sub" style="color:${l.col}">${l.nm}${s.home ? '（守る側）' : ''}</div><div class="chips">` + ms + s.ids.map(id => l.mons.find(m => m.id === id)).map(m => m && !m.ko ? chip(SP[m.sp].e, m.hp / mMax(m), m.name || SP[m.sp].n) : chip(m ? '💫' : '💀', 0)).join('') + '</div>';
}
function homePanel() {
  const l = me();
  let h = `<div class="tabs">${[['mon', '魔物'], ['shop', '店'], ['dorm', '宿舎'], ['breed', '配合'], ['dig', '掘る']].map(([k, n]) => `<button class="btn ${tab === k ? 'on' : ''}" onclick="tab='${k}';pend=null;renderSide(1)">${n}</button>`).join('')}</div>`;
  if (tab === 'mon') {
    h += `<p class="sub">⛏採掘＝💎を生む／🏋訓練＝強くなる／🛡守り＝穴を守る（出撃しない）</p>`;
    h += l.mons.slice().sort((a, b) => mPow(b) - mPow(a)).map(m => {
      const st = m.away ? '<span class="pill">出撃中</span>' : m.ko ? '<span class="pill">気絶</span>' : '';
      return `<div class="row"><span style="font-size:20px">${SP[m.sp].e}</span><div class="nm">${m.name ? '<b>' + m.name + '</b> ' : ''}${SP[m.sp].n} <span class="sub">★${m.star} Lv${m.lv}</span> ${st}<div class="bar"><i style="width:${clamp(m.hp / mMax(m) * 100, 0, 100)}%"></i></div></div>
      ${['mine', 'train', 'guard'].map(r => `<button class="btn ${m.role === r ? 'on' : ''}" style="padding:2px 6px" onclick="setRole(${m.id},'${r}')">${{ mine: '⛏', train: '🏋', guard: '🛡' }[r]}</button>`).join('')}
      ${m.name ? '' : `<button class="btn" style="padding:2px 6px" onclick="nameMon(${m.id})" ${l.mons.filter(x => x.name).length >= NAME_SLOTS ? 'disabled' : ''}>名</button>`}</div>`;
    }).join('') || '<p>まだ誰もいない。</p>';
    h += `<p class="sub">名付けた子（最大${NAME_SLOTS}体）は倒れても死なない。名前のない子は倒れると死ぬ。</p>`;
    const out = G.parties.filter(p => p.lord === 0 && !p.back);
    if (out.length) h += '<p><b>出ている群れ</b></p>' + out.map(p => `<div class="row"><div class="nm">👾×${p.mons.length} → ${G.P[p.target].set ? SET[G.P[p.target].set].n : TER[G.P[p.target].t].n}${p.busy ? '（戦い中）' : p.work ? '（作業中）' : ''}</div><button class="btn" onclick="recall(${p.id})" ${p.busy ? 'disabled' : ''}>呼び戻す</button></div>`).join('');
  } else if (tab === 'shop') {
    const free = capOf(l) - usedOf(l);
    h += `<p class="sub">空き：${free}（大きさの合計が ${capOf(l)} まで）</p>` + SHOP.map(s => { const d = SP[s]; return `<div class="row"><span style="font-size:20px">${d.e}</span><div class="nm">${d.n} <span class="sub">大きさ${d.cost}・採掘${d.mine}${d.night > 1 ? '・夜に強い' : ''}</span></div><button class="btn" onclick="buy('${s}')" ${l.dp < d.price || d.cost > free ? 'disabled' : ''}>💎${d.price}</button></div>`; }).join('');
  } else if (tab === 'dorm') {
    h += `<p class="sub">宿舎は45秒ごとに1体生む（空きがあるとき）。部屋2つにつき1つ置ける：${l.dorms.length}/${Math.floor(l.rooms / 2)}</p>`;
    h += l.dorms.map(d => `<div class="row"><span style="font-size:20px">${SP[d.sp].e}</span><div class="nm">${SP[d.sp].n}の宿舎<div class="bar"><i style="width:${clamp(d.t / 45 * 100, 0, 100)}%"></i></div></div></div>`).join('');
    h += SHOP.map(s => `<div class="row"><span style="font-size:20px">${SP[s].e}</span><div class="nm">${SP[s].n}の宿舎</div><button class="btn" onclick="buyDorm('${s}')" ${l.dp < SP[s].price * 3 || l.dorms.length >= Math.floor(l.rooms / 2) ? 'disabled' : ''}>💎${SP[s].price * 3}</button></div>`).join('');
  } else if (tab === 'breed') {
    const ms = l.mons.filter(m => !m.away && !m.ko);
    h += `<p class="sub">2体を選ぶと1体になる。同じ種族・同じ★なら★+1。組み合わせで上の種族になる。</p>`;
    h += `<p class="sub">組み合わせ：${Object.entries(RECIPE).map(([k, v]) => k.split('+').map(x => SP[x].n).join('＋') + '→' + SP[v].n).join('／')}</p>`;
    h += ms.map(m => { const on = pend && pend.includes(m.id); const ok = !pend || pend.length !== 1 || on || (() => { const a = l.mons.find(x => x.id === pend[0]); return a && recipeOf(a.sp, m.sp) && (a.sp !== m.sp || a.star === m.star); })(); return `<div class="row" style="opacity:${ok ? 1 : .35}"><span style="font-size:20px">${SP[m.sp].e}</span><div class="nm">${m.name ? '<b>' + m.name + '</b> ' : ''}${SP[m.sp].n} <span class="sub">★${m.star} Lv${m.lv}</span></div><button class="btn ${on ? 'on' : ''}" onclick="pickBreed(${m.id})" ${ok ? '' : 'disabled'}>${on ? '選択中' : '選ぶ'}</button></div>`; }).join('');
    if (pend && pend.length === 2) { const a = l.mons.find(x => x.id === pend[0]), b = l.mons.find(x => x.id === pend[1]); const sp = a && b && recipeOf(a.sp, b.sp); if (sp) h = `<p><b>${SP[a.sp].n}★${a.star} ＋ ${SP[b.sp].n}★${b.star} → ${SP[sp].e} ${SP[sp].n}★${a.sp === b.sp ? a.star + 1 : Math.max(1, Math.round((a.star + b.star) / 2))}</b></p><p><button class="btn big" onclick="doBreed()">配合する</button> <button class="btn" onclick="pend=null;renderSide(1)">やめる</button></p>` + h; }
  } else if (tab === 'dig') {
    const mr = maxRooms(l);
    h += `<p>部屋：<b>${l.rooms}</b>／${mr} <span class="sub">（領土が増えるほど広げられる）</span></p><p>魔物の空き：大きさ ${capOf(l)} まで（1部屋で+4）</p>`;
    if (l.digRoom > 0) h += `<p>掘っている… あと${Math.ceil(l.digRoom)}</p>`;
    else h += `<p><button class="btn big" onclick="digRoom()" ${l.dp < roomCost(l) || l.rooms >= mr ? 'disabled' : ''}>⛏ 部屋を掘る（💎${roomCost(l)}）</button></p>${l.rooms >= mr ? '<p class="sub">部屋がいっぱい。領土を広げるか、もっと深く掘る。</p>' : ''}`;
    h += `<p>深さ：地下<b>${l.depth || 1}</b>層 <span class="sub">（1層ごとに、区画1つの下に2部屋ずつ増やせる）</span></p>`;
    if (l.deepT > 0) h += `<p>掘り下げている… あと${Math.ceil(l.deepT)}</p>`;
    else h += `<p><button class="btn" onclick="digDeep()" ${l.dp < deepCost(l) || l.rooms < mr ? 'disabled' : ''}>⬇ もっと深く掘る（💎${deepCost(l)}）</button>${l.rooms < mr ? ' <span class="sub">部屋を全部掘ってから</span>' : ''}</p>`;
  }
  return h;
}
function recall(id) { const p = G.parties.find(x => x.id === id); if (!p || p.busy) return; p.work = 0; p.home = 1; renderSide(1); }
function setRole(id, r) { const m = me().mons.find(x => x.id === id); if (m) m.role = r; renderSide(1); }
function nameMon(id) { const l = me(), m = l.mons.find(x => x.id === id); if (!m || l.mons.filter(x => x.name).length >= NAME_SLOTS) return; const used = new Set(l.mons.map(x => x.name)); m.name = NAMES.find(n => !used.has(n)) || '名無し'; toast(`${SP[m.sp].n}に「${m.name}」と名付けた`, 'good'); renderSide(1); }
function buy(s) { const l = me(), d = SP[s]; if (l.dp < d.price || usedOf(l) + d.cost > capOf(l)) return; l.dp -= d.price; const m = mkMon(s); m.hp = mMax(m); l.mons.push(m); renderSide(1); }
function buyDorm(s) { const l = me(), c = SP[s].price * 3; if (l.dp < c || l.dorms.length >= Math.floor(l.rooms / 2)) return; l.dp -= c; l.dorms.push({ sp: s, t: 0 }); renderSide(1); }
function pickBreed(id) { pend = pend || []; if (pend.includes(id)) pend = pend.filter(x => x !== id); else if (pend.length < 2) pend.push(id); if (!pend.length) pend = null; renderSide(1); }
function doBreed() { const l = me(); const a = l.mons.find(x => x.id === pend[0]), b = l.mons.find(x => x.id === pend[1]); pend = null; if (!a || !b) return; const c = breed(l, a, b); if (c) toast(`${SP[c.sp].n}★${c.star}が生まれた！`, 'good'); renderSide(1); }
function digDeep() { const l = me(); if (l.deepT || l.dp < deepCost(l) || l.rooms < maxRooms(l)) return; l.dp -= deepCost(l); l.deepT = 60; renderSide(1); }
function digRoom() { const l = me(); if (l.digRoom || l.dp < roomCost(l) || l.rooms >= maxRooms(l)) return; l.dp -= roomCost(l); l.digRoom = 25; renderSide(1); }
function digLand(i) { const l = me(), g = G.P[i]; if (l.dp < 20 || g.own !== -1) return; l.dp -= 20; g.dig = 30 + dist(W.prov[i], W.prov[l.core]) / 20; g.digBy = 0; renderSide(1); }

// ---------- 攻める ----------
function attackPick(i, kind) {
  const l = me(), ms = l.mons.filter(m => !m.away && !m.ko).sort((a, b) => mPow(b) - mPow(a));
  if (!ms.length) { toast('出せる子がいない', 'bad'); return; }
  const g = G.P[i], sq = G.parties.find(q => q.lord >= 0 && q.lord !== 0 && q.work && q.target === i);
  const unseen = !VIS.has(i);
  const need = unseen ? 0 : sq ? partyPow(sq) : g.own === -2 ? garPow(g) * g.gar : g.own > 0 && G.lords[g.own].core === i ? homePow(G.lords[g.own]) : 0;
  const was = G.paused; G.paused = true;
  openModal(`<h2>${kind === 'claim' ? '群れを送る' : sq ? '追い払う' : '攻める'}：${g.set ? SET[g.set].n : g.own >= 0 ? G.lords[g.own].nm : TER[g.t].n}</h2>
  ${need ? `<p>相手の強さ：${stars(need)} <span class="sub">（${Math.round(need)}）</span></p>` : unseen ? '<p>相手の強さ：？ <span class="sub">（見えていない）</span></p>' : ''}
  <p id="atkS"></p>
  <p><button class="btn big red" onclick="atkGo(${i},'${kind || 'attack'}',${was})">出撃</button> <button class="btn" onclick="closeModal();G.paused=${was};refreshTop()">やめる</button>
  <button class="btn" onclick="atkSel(1,${need})">全員</button> <button class="btn" onclick="atkSel(0,${need})">守り以外</button></p>
  <p class="sub">連れていく子を選ぶ。🛡守り役の子は最初は外してある。出ている間、穴は手薄になる。</p>
  ${ms.map(m => `<label class="chk"><input type="checkbox" value="${m.id}" ${m.role !== 'guard' ? 'checked' : ''} onchange="atkSum(${need})"> ${SP[m.sp].e} ${m.name || SP[m.sp].n} <span class="sub">★${m.star} Lv${m.lv}・強さ${Math.round(mPow(m))}</span></label>`).join('')}
`);
  atkSum(need);
}
function atkSel(all, need) { const l = me(); document.querySelectorAll('#modalB input[type=checkbox]').forEach(x => { const m = l.mons.find(m => m.id === +x.value); x.checked = all || (m && m.role !== 'guard'); }); atkSum(need); }
function atkSum(need) { const ids = [...document.querySelectorAll('#modalB input[type=checkbox]:checked')].map(x => +x.value), l = me(); const p = ids.map(id => l.mons.find(m => m.id === id)).reduce((s, m) => s + mPow(m) * m.hp / mMax(m), 0); const e = $('atkS'); if (e) e.innerHTML = `こちらの強さ：<b>${Math.round(p)}</b>` + (need ? (p > need * 1.3 ? ' <span style="color:var(--good)">勝てそう</span>' : p > need * .8 ? ' <span style="color:var(--acc)">五分五分</span>' : ' <span style="color:var(--bad)">厳しい</span>') : ''); }
function atkGo(i, kind, was) { const ids = [...document.querySelectorAll('#modalB input[type=checkbox]:checked')].map(x => +x.value); closeModal(); G.paused = was; if (!ids.length) return; if (!sendParty(me(), ids, i, kind)) toast('そこへは行けない', 'bad'); else toast('出撃した', ''); refreshTop(); renderSide(1); }

// ---------- モーダル ----------
let modalLock = false;
function openModal(h, lock) { $('modalB').innerHTML = h; $('modal').hidden = false; modalLock = !!lock; }
function closeModal() { $('modal').hidden = true; modalLock = false; }
$('modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !modalLock) closeModal(); });

// ---------- 操作（ドラッグ・ピンチ・タップ） ----------
const ptrs = new Map(); let drag = null, pinch = null, moved = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z, w: s2w(mx, my) }; drag = null; } });
cv.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; cam.z = clamp(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, .2, 3); cam.x = pinch.w.x - (mx - VW / 2) / cam.z; cam.y = pinch.w.y - (my - VH / 2) / cam.z; clampCam(); moved = 99; return; }
  if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = 99; cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; clampCam(); }
});
const up = e => {
  ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
  if (ptrs.size === 0 && moved < 6 && drag) { const w = s2w(e.clientX, e.clientY); tapAt(w.x, w.y); }
  if (ptrs.size === 0) drag = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); const w0 = s2w(e.clientX, e.clientY); cam.z *= Math.exp(-e.deltaY * .0015); clampCam(); const w1 = s2w(e.clientX, e.clientY); cam.x += w0.x - w1.x; cam.y += w0.y - w1.y; clampCam(); }, { passive: false });
function tapAt(x, y) {
  // 戦いのマーク
  const b = G.battles.find(b => VIS.has(b.prov) && Math.hypot(W.prov[b.prov].x + 18 - x, W.prov[b.prov].y - 18 - y) < 22 / Math.min(1, cam.z));
  if (b) { sel = { type: 'battle', id: b.id }; ui('battle'); return; }
  if (x < 0 || y < 0 || x > WW || y > WH) return;
  sel = { type: 'prov', i: nearestProv(x, y) }; if (G.P[sel.i].own === 0 && me().core === sel.i) tab = tab || 'mon'; ui('prov');
}
addEventListener('keydown', e => { if (e.key === ' ') { togglePause(); e.preventDefault(); } if (e.key === 'Escape') { closeModal(); closeSide(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && G) { G.paused = true; save(); refreshTop(); } });

// ---------- ループ ----------
let last = performance.now(), saveT = 0, uiT = 0;
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (G && !G.paused && !G.over && $('modal').hidden) { for (let k = 0; k < G.speed; k++) step(dt); saveT += dt; if (saveT > 10) { saveT = 0; save(); } }
  draw(now);
  uiT += dt; if (uiT > .25) { uiT = 0; if (G) { refreshTop(); renderSide(); } }
  requestAnimationFrame(loop);
}
// ---------- はじめ ----------
resize();
$('ver').textContent = VER;
if (!load()) { newGame(); openTitle(true); }
centerOn(me().alive ? me().core : 0, .6);
refreshTop();
requestAnimationFrame(loop);
// テスト用
window.__sk = { get G() { return G; }, get W() { return W; }, step, newGame, me, VIS: () => VIS, homePow, garPow, provOf, sendParty, path };
