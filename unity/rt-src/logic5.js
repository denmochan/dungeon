// ===== 試作5 ロジック =====
// ダンジョン = 入口から主の間までの一本の道（断面で見ると、層ごとに左右に折り返して下へ伸びる）。
// 道は部屋の並び。並べ方（盾の後ろに弓、罠部屋のとなりに罠師…）で強さが変わる。

const SAVE5 = "chika-proto5-v1";
let COLS = 4, MAX_PATH = 10, GOAL5 = 15, DAILY5 = 80, MAX_T5 = 600;
const DEN_CAP = 3, VAULT_CAP = 1, LORD_CAP = 2, TRAP_CAP = 2;
const EVO_LV5 = [5, 10];
const QUIRK = {
  brave:  { name: "勇敢",     atk: 1.1, hp: 1,    text: "攻撃+10%" },
  sturdy: { name: "頑丈",     atk: 1,   hp: 1.15, text: "体力+15%" },
  quick:  { name: "せっかち", atk: 1,   hp: 1,    first: 1.3, text: "最初の一撃1.3倍" },
  lucky:  { name: "幸運",     atk: 1,   hp: 1,    dp: 1.2, text: "倒した勇者の稼ぎ+20%" },
  lazy:   { name: "のんびり", atk: 0.9, hp: 1.25, text: "体力+25%・攻撃-10%" },
  hot:    { name: "熱血",     atk: 1.2, hp: 0.9,  text: "攻撃+20%・体力-10%" },
};
const QUIRK_IDS = Object.keys(QUIRK);
const NICK5 = ["ポチ", "ゲン", "モモ", "ザブ", "ルル", "ガル", "ペコ", "ドン", "キキ", "ノロ", "ジジ", "ミィ", "ボロ", "タマ", "グリ", "ヌル", "ピピ", "ゴロ", "サビ", "クロ", "シロ", "ベル", "ズン", "ハチ", "モク", "ギギ", "ポポ", "ヤミ", "カゲ", "ホネ", "チャコ", "ムー", "ラビ", "トト"];
let UID5 = 1;
const pick = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];

// ---------- 道の形（断面での位置） ----------
const slotXY = i => { const row = Math.floor(i / COLS), c = i % COLS; return { row, col: row % 2 === 0 ? c : COLS - 1 - c }; };

// ---------- 魔物 ----------
function newMon5(sp, lv = 1, plus = 0, rnd = Math.random) {
  return { id: UID5++, sp, nick: pick(NICK5, rnd), quirk: pick(QUIRK_IDS, rnd), lv, exp: 0, evos: lv >= EVO_LV5[1] ? 2 : lv >= EVO_LV5[0] ? 1 : 0, plus, home: null };
}
const formOf = m => MON[m.sp].forms[m.evos];
const monName5 = m => formOf(m)[0];
// 効果を合わせる（倍率は掛け算、量は足し算、届く距離などは大きいほう）
const MULK = ["taken", "hexAtk", "atkMul", "ally", "dpMul", "trapMul", "first", "poisonMul", "hpMul"];
function mergeFx5(...list) {
  const o = {};
  list.filter(Boolean).forEach(fx => Object.entries(fx).forEach(([k, v]) => {
    if (k === "first" || k === "dpMul" || k === "trapMul" || k === "reach") o[k] = Math.max(o[k] || (k === "reach" ? 0 : 1), v);
    else if (MULK.includes(k)) o[k] = (o[k] || 1) * v;
    else if (typeof v === "boolean") o[k] = o[k] || v;
    else o[k] = (o[k] || 0) + v;
  }));
  return o;
}
const monFx5 = m => mergeFx5(...MON[m.sp].forms.slice(0, m.evos + 1).map(f => f[1]));
var LV_GROW5 = 0.12;   // 1レベルでどれだけ強くなるか（proto7が上書き）
const monMul5 = m => (1 + LV_GROW5 * (m.lv - 1)) * Math.pow(1.25, m.evos) * (1 + 0.1 * (m.plus || 0)) * (typeof rarMul23 === "function" ? rarMul23(m) : 1);
const monHp5 = m => Math.round(MON[m.sp].hp * monMul5(m) * QUIRK[m.quirk].hp * (typeof bookMul23 === "function" ? bookMul23("hp") : 1));
const monAtk5 = m => Math.round(MON[m.sp].atk * monMul5(m) * QUIRK[m.quirk].atk * (monFx5(m).atkMul || 1) * (typeof bookMul23 === "function" ? bookMul23("atk") : 1));
const expNext5 = m => 6 * m.lv;
const roleOf = sp => MON[sp].role;
const mates = (S, m) => m.home == null ? [] : S.mons.filter(o => o !== m && o.home === m.home);
const combosOf = (S, m) => combosFor(m.sp, mates(S, m).map(o => o.sp));

// ---------- 新しいゲーム ----------
function newRun5(rnd = Math.random) {
  const S = { v: 1, night: 1, dp: 350, lord: { lv: 1, hp: 300 }, path: [], mons: [], eggs: [], dex: [], shop: [], rerolls: 0, history: [], ended: false, cleared: false, best: 0 };
  S.path = [{ kind: "trap", traps: [{ k: "spike", lv: 1 }] }, { kind: "den" }, { kind: "den" }, { kind: "lord" }];
  [["slime", 1], ["goblin", 1], ["skeleton", 2]].forEach(([sp, h]) => { const m = newMon5(sp, 2, 0, rnd); m.home = h; S.mons.push(m); S.dex.push(sp); });
  shop5(S, rnd);
  return S;
}
const lordIdx = S => S.path.length - 1;
const capOfSlot = (S, i) => ({ den: DEN_CAP, vault: VAULT_CAP, lord: LORD_CAP, trap: 0 })[S.path[i].kind];
const residents5 = (S, i) => S.mons.filter(m => m.home === i);
const lordMax5 = S => Math.round((300 + 80 * (S.lord.lv - 1)) * (1 + (typeof kkFx25 === "function" ? kkFx25(S, "lhp") : 0)));
const lordAtk5 = S => Math.round((25 + 8 * (S.lord.lv - 1)) * (1 + (typeof kkFx25 === "function" ? kkFx25(S, "latk") : 0)));
const train5Cost = S => 200 + 150 * (S.lord.lv - 1);   // 主を鍛える：200→350→500…（前は350→700→1050で高すぎた）

// ---------- 昼の行動 ----------
const digCost5 = S => 150 + 80 * (S.path.length - 4);
function dig5(S, kind = "den") {   // 主の間の手前に部屋を1つ足す（主は1つ奥へ）
  if (S.path.length >= MAX_PATH || S.dp < digCost5(S)) return false;
  S.dp -= digCost5(S);
  const li = lordIdx(S);
  S.mons.forEach(m => { if (m.home === li) m.home = li + 1; });
  S.path.splice(li, 0, { kind, traps: [], chest: 0 });
  return true;
}
const KIND_COST = 60;
function setKind5(S, i, kind) {
  const r = S.path[i]; if (!r || r.kind === "lord" || r.kind === kind || S.dp < KIND_COST) return false;
  S.dp -= KIND_COST;
  if (r.chest) { S.dp += r.chest; r.chest = 0; }
  residents5(S, i).forEach(m => m.home = null);
  r.kind = kind; r.traps = r.traps || []; if (kind !== "trap") r.traps = [];
  return true;
}
function moveMon5(S, id, i) {
  const m = S.mons.find(o => o.id === id); if (!m) return false;
  if (i == null) { m.home = null; return true; }
  if (m.home === i) return true;
  const res = residents5(S, i);
  if (res.length >= capOfSlot(S, i)) {   // 満室なら入れ替え
    if (!res.length) return false;
    const o = res[res.length - 1]; o.home = m.home;
  }
  m.home = i; return true;
}
function addTrap5(S, i, k) {
  const r = S.path[i]; if (!r || r.kind !== "trap" || r.traps.length >= TRAP_CAP || S.dp < TRAP5[k].price) return false;
  S.dp -= TRAP5[k].price; r.traps.push({ k, lv: 1 }); return true;
}
const trapUpCost = t => 100 * t.lv;
function upTrap5(S, i, j) { const t = S.path[i].traps[j]; if (!t || S.dp < trapUpCost(t)) return false; S.dp -= trapUpCost(t); t.lv++; return true; }
function setChest5(S, i, amt) {
  const r = S.path[i]; if (!r || r.kind !== "vault") return false;
  S.dp += r.chest || 0; r.chest = 0; if (!amt) return true;
  if (S.dp < amt) { S.dp -= 0; return false; } S.dp -= amt; r.chest = amt; return true;
}
const SHOP_PRICE = { 1: 100, 2: 260, 3: 520 };
let price5 = (sp, o) => SHOP_PRICE[MON[sp].star];
const shopStars = S => S.night >= 6 ? 3 : S.night >= 3 ? 2 : 1;
function shop5(S, rnd = Math.random) {
  const st = shopStars(S), pool = BASE_IDS5.filter(k => MON[k].star <= st);
  S.shop = [0, 1, 2].map(() => { const r = rnd(); const want = st >= 3 && r < 0.15 ? 3 : st >= 2 && r < 0.45 ? 2 : 1; const c = pool.filter(k => MON[k].star === want); return { sp: pick(c.length ? c : pool, rnd), sold: false }; });
}
let reroll5Cost = S => 40 * (1 + S.rerolls);
function reroll5(S) { const c = reroll5Cost(S); if (S.dp < c) return false; S.dp -= c; S.rerolls++; shop5(S); return true; }
function buy5(S, i) {
  const o = S.shop[i]; if (!o || o.sold || S.dp < price5(o.sp, o)) return null;
  S.dp -= price5(o.sp, o); o.sold = true; const m = newMon5(o.sp, 1); S.mons.push(m); if (!S.dex.includes(o.sp)) S.dex.push(o.sp);
  for (let i2 = 0; i2 < S.path.length; i2++) if (S.path[i2].kind === "den" && residents5(S, i2).length < DEN_CAP) { m.home = i2; break; }
  return m;
}
function train5(S) { const c = train5Cost(S); if (S.dp < c) return false; S.dp -= c; S.lord.lv++; S.lord.hp += 80; return true; }
function heal5(S) { const c = Math.min(lordMax5(S) - S.lord.hp, S.dp); if (c <= 0) return false; S.dp -= c; S.lord.hp += c; return true; }
const release5 = (S, id) => { S.mons = S.mons.filter(m => m.id !== id); };

// ---------- 配合 ----------
const RECIPE_LV = { 1: 5, 2: 8 };
function recipeOf(a, b) { return HYB_IDS5.find(k => { const [x, y] = MON[k].parents; return (x === a && y === b) || (x === b && y === a); }) || null; }
function breedPreview5(S, A, B) {
  if (!A || !B || A === B) return { ok: false, why: "2体えらんでね" };
  const hy = recipeOf(A.sp, B.sp);
  const plus = Math.floor(((A.plus || 0) + (B.plus || 0)) / 2) + 1;
  if (hy) { const need = RECIPE_LV[MON[hy].rank]; const ok = A.lv >= need && B.lv >= need;
    return { ok, sp: hy, special: true, plus: Math.floor(((A.plus || 0) + (B.plus || 0)) / 2), need, egg: 1, why: ok ? "" : `2体ともLv${need}以上が必要` }; }
  const need = 3, ok = A.lv >= need && B.lv >= need;
  return { ok, sp: A.sp, special: false, plus, need, egg: 1, why: ok ? "" : `2体ともLv${need}以上が必要` };
}
function breed5(S, idA, idB) {   // その場で卵がかえる（親の強さを少し引き継ぐ）
  const A = S.mons.find(m => m.id === idA), B = S.mons.find(m => m.id === idB);
  const r = breedPreview5(S, A, B); if (!r.ok) return null;
  const home = A.home != null ? A.home : B.home;
  S.mons = S.mons.filter(m => m !== A && m !== B);
  const lv = r.special ? Math.max(1, Math.max(A.lv, B.lv) - 1) : Math.max(1, Math.floor((A.lv + B.lv) / 4));
  const m = newMon5(r.sp, lv, r.plus); m.home = home; S.mons.push(m);
  const isNew = !S.dex.includes(r.sp); if (isNew) S.dex.push(r.sp);
  return { m, isNew };
}
// 配合の本: 今できる / Lvが足りない / あと1種
function breedBook5(S) {
  const has = sp => S.mons.some(m => m.sp === sp);
  const out = [];
  HYB_IDS5.forEach(k => { const [x, y] = MON[k].parents, need = RECIPE_LV[MON[k].rank];
    const a = S.mons.filter(m => m.sp === x).sort((p, q) => q.lv - p.lv)[0], b = S.mons.filter(m => m.sp === y && m !== a).sort((p, q) => q.lv - p.lv)[0];
    const st = a && b ? (a.lv >= need && b.lv >= need ? "now" : "lv") : (has(x) || has(y)) ? "one" : "none";
    out.push({ k, st, a, b, need }); });
  return out;
}

// ---------- 勇者 ----------
const HG5 = (typeof process !== "undefined" && process.env && process.env.HG5) ? +process.env.HG5 : 0.6;
let partySize5 = S => Math.min(7, 2 + Math.floor(S.night / 3));
const heroLv5 = S => 1 + Math.floor((S.night - 1) / 2);
const heroMul5 = lv => 1 + HG5 * (lv - 1);
const late5 = S => Math.pow(1.08, Math.max(0, S.night - GOAL5));
const isBoss5 = S => S.night % 5 === 0;
function forecast5(S) {   // 今夜来る勇者の顔ぶれ（昼のうちに見える）
  if (S.fc && S.fc.night === S.night) return S.fc;
  const rnd = Math.random, n = partySize5(S), jobs = [];
  for (let i = 0; i < n; i++) jobs.push(pick(["warrior", "warrior", "thief", "priest", "mage"], rnd));
  S.fc = { night: S.night, jobs, boss: isBoss5(S), lv: heroLv5(S) };
  return S.fc;
}
function makeParty5(S, rnd) {
  const fc = forecast5(S), lv = fc.lv, out = [], used = new Set();
  fc.jobs.concat(fc.boss ? ["knight"] : []).forEach((job, i) => {
    let name; do { name = pick(HERO_NAMES5, rnd); } while (used.has(name) && used.size < HERO_NAMES5.length); used.add(name);
    const boss = job === "knight", L = boss ? lv + 1 : lv, mul = heroMul5(L) * (0.9 + rnd() * 0.2) * late5(S) * (boss ? 0.8 : 1);
    if (boss) name = BOSS_NAMES5[Math.floor(Math.max(0, (S.raidNo || S.night / 5 - 1)) / 5) % BOSS_NAMES5.length] || BOSS_NAMES5[0];
    const J = JOB5[job], hp = Math.round(J.hp * mul);
    out.push({ id: i, name, job, lv: L, hp, max: hp, atk: Math.round(J.atk * mul), pos: -1, delay: i * 2, st: "wait", flee: false, stuck: 0, poison: 0, boss, greedy: !boss && rnd() < 0.35, coward: !boss && rnd() < 0.4, loot: 0, off: {} });
  });
  return out;
}

// ---------- 夜（1コマずつ） ----------
function startNight5(S, rnd = Math.random) {
  const N = { t: 0, rnd, heroes: makeParty5(S, rnd), events: [], kills: [], dp: 0, lord: { hp: S.lord.hp, max: lordMax5(S), atk: lordAtk5(S), down: false }, done: false, combosSeen: {} };
  N.mons = S.mons.filter(m => m.home != null && m.home < S.path.length).map(m => {
    const cmb = combosOf(S, m), fx = mergeFx5(monFx5(m), ...cmb.map(c => c.fx)), Q = QUIRK[m.quirk];
    const hp = Math.round(monHp5(m) * (fx.hpMul || 1));
    let atk = monAtk5(m) * (cmb.reduce((a, c) => a * (c.fx.atkMul || 1), 1));
    return { ref: m, sp: m.sp, role: roleOf(m.sp), home: m.home, pos: m.home, hp, max: hp, atk: Math.round(atk), fx, revive: fx.revive || 0, first: true, down: false, xp: 0, kills: 0, quick: Q.first || 1, dpq: Q.dp || 1, combos: cmb };
  });
  // 仲間の攻撃アップ（同じ部屋）
  N.mons.forEach(m => { const al = N.mons.filter(o => o !== m && o.home === m.home).reduce((a, o) => a * (o.fx.ally || 1), 1); m.atk = Math.round(m.atk * al); });
  // 連携の一言
  N.mons.forEach(m => m.combos.forEach(c => { const key = c.name + m.home; if (!N.combosSeen[key]) { N.combosSeen[key] = 1; say5(N, "", `【連携】${c.name}`, m.home, "combo"); } }));
  return N;
}
const say5 = (N, who, text, pos, kind = "") => N.events.push({ t: N.t, who, text, pos, kind });
const monLine = (m, k) => (formOf(m.ref)[2] || {})[k];
// 罠の強さ: となり（前後1部屋）に住む罠役の倍率
function trapMulAt(S, N, i) { let mul = 1; N.mons.forEach(m => { if (!m.down && Math.abs(m.home - i) <= 1 && m.fx.trapMul) mul = Math.max(mul, m.fx.trapMul * (m.combos.find(c => c.fx.trapMul) ? 1 : 1)); }); return mul; }
function hurtHero5(S, N, h, d, killer) {
  if (h.st !== "in") return;
  h.hp -= d;
  if (h.hp <= 0) {
    h.hp = 0; h.st = "dead"; say5(N, h.name, pick(HERO_LINES5.die, N.rnd), h.pos, "kill");
    const dpm = killer ? (killer.fx.dpMul || 1) * killer.dpq * (S.path[killer.pos] && S.path[killer.pos].kind === "vault" && killer.role === "gold" ? 1.5 : 1) : 1;
    const gain = Math.round((45 + 12 * h.lv) * (h.boss ? 5 : 1) * dpm);
    N.dp += gain; N.kills.push({ name: h.name, job: h.job, boss: h.boss, gain, by: killer ? killer.ref.id : null });
    N.mons.forEach(o => { if (!o.down) o.xp += 2; });
    if (killer) { killer.xp += 5; killer.kills++; const l = monLine(killer, "kill"); if (l && N.rnd() < 0.6) say5(N, killer.ref.nick, l, killer.pos); }
    if (h.loot) { const r = S.path[h.pos]; if (r && r.kind === "vault") r.chestBack = (r.chestBack || 0) + h.loot; else N.dp += h.loot; h.loot = 0; }
  }
}
function hitMon5(S, N, m, d, h) {
  d = Math.round(d * (m.fx.taken || 1) * (m.role === "tank" ? 0.85 : 1));
  if (h && h.job === "priest" && MON[m.sp].fam === "undead") d = Math.round(d * 1.6);
  m.hp -= d; m.xp += 1; m.hit = N.t;
  if (m.hp <= 0) {
    if (m.revive > 0) { m.revive--; m.hp = Math.round(m.max * 0.5); say5(N, m.ref.nick, "まだだ…！", m.pos); return; }
    m.hp = 0; m.down = true; const l = monLine(m, "down"); say5(N, m.ref.nick, l || "やられた…", m.pos, "bad");
  }
}
function enterSlot(S, N, h) {
  const r = S.path[h.pos]; if (!r) return;
  if (r.kind === "trap") r.traps.forEach((t, j) => {
    const key = h.pos + ":" + j; if (h.off[key]) return; h.off[key] = 1;
    if (h.job === "thief" && N.rnd() < 0.5) { say5(N, h.name, "罠を外したぜ", h.pos); return; }
    const mul = (1 + 0.5 * (t.lv - 1)) * trapMulAt(S, N, h.pos);
    if (t.k === "spike") { hurtHero5(S, N, h, Math.round(TRAP5.spike.dmg * mul), null); say5(N, h.name, "痛っ、トゲだ！", h.pos); }
    if (t.k === "net") { h.stuck = Math.max(h.stuck, Math.round(2 + mul)); say5(N, h.name, "網だ！ 動けない！", h.pos); }
    if (t.k === "gas") { h.poison = Math.max(h.poison, Math.round(TRAP5.gas.poison * mul)); say5(N, h.name, "ゴホッ、毒だ…", h.pos); }
  });
}
function stepNight5(S, N) {
  if (N.done) return;
  const rnd = N.rnd; N.t++;
  const L = lordIdx(S);
  const live = () => N.heroes.filter(h => h.st === "in");
  const monsAt = i => N.mons.filter(m => !m.down && m.pos === i);
  const blocked = i => monsAt(i).length > 0 || (i === L && !N.lord.down);
  // 勇者が入る・進む・逃げる
  N.heroes.forEach(h => {
    if (h.st === "wait") { if (h.delay-- <= 0) { h.st = "in"; h.pos = 0; if (h.id < 2 || h.boss) say5(N, h.name, h.boss ? "この迷宮、俺が終わらせる！" : pick(HERO_LINES5.enter, rnd), 0); enterSlot(S, N, h); } return; }
    if (h.st !== "in") return;
    if (h.stuck > 0) { h.stuck--; return; }
    if (h.flee) { if ((N.t % 2) || (monsAt(h.pos).length && rnd() < 0.5)) return; h.pos--; if (h.pos < 0) { h.st = "escaped"; say5(N, h.name, h.loot ? "お宝いただき！" : "逃げきった…！", 0, "esc"); } return; }
    if (blocked(h.pos)) return;
    const r = S.path[h.pos];
    if (r.kind === "vault" && r.chest && (h.greedy || h.job === "thief")) { h.loot = r.chest; r.chest = 0; h.flee = true; say5(N, h.name, "宝箱だ！ ずらかるぞ！", h.pos, "esc"); return; }
    if (h.pos < L) { h.pos++; enterSlot(S, N, h); }
  });
  // 魔物が動く（遊び役はとなりの戦いに飛んでいく）
  N.mons.forEach(m => {
    if (m.down) return;
    if (live().some(h => h.pos === m.pos)) return;
    if (m.role === "rove") {
      const R = m.fx.reach || 1; let best = null;
      live().forEach(h => { const d = Math.abs(h.pos - m.home); if (d <= R && (best == null || Math.abs(h.pos - m.pos) < Math.abs(best - m.pos))) best = h.pos; });
      if (best != null && best !== m.pos) { m.pos += Math.sign(best - m.pos); return; }
    }
    if (m.pos !== m.home) m.pos += Math.sign(m.home - m.pos);
  });
  // 部屋の毒
  const roomPoison = {}; N.mons.forEach(m => { if (!m.down && m.fx.poison) roomPoison[m.pos] = (roomPoison[m.pos] || 0) + m.fx.poison * (m.fx.poisonMul || 1) * (1 + 0.1 * (m.ref.lv - 1)); });
  live().forEach(h => { const p = Math.round((roomPoison[h.pos] || 0) + h.poison); if (p > 0) hurtHero5(S, N, h, p, roomPoison[h.pos] ? monsAt(h.pos).find(m => m.fx.poison) : null); });
  // 魔物の攻撃
  N.mons.forEach(m => {
    if (m.down) return;
    let tg = live().filter(h => h.pos === m.pos);
    if (!tg.length && m.role === "bow") { const R = m.fx.reach || 1; for (let d = 1; d <= R && !tg.length; d++) tg = live().filter(h => Math.abs(h.pos - m.pos) === d); }
    if (!tg.length) return;
    let d = m.atk * (0.8 + rnd() * 0.4);
    if (m.first) { m.first = false; let f = (m.fx.first || 1) * m.quick; if (m.role === "gold" && S.path[m.pos].kind === "vault") f = Math.max(f, 3); d *= f; if (f >= 2) say5(N, m.ref.nick, "ガブッ！", m.pos); }
    if (m.role === "bow" && tg[0].pos !== m.pos) d *= 0.8;
    const targets = m.fx.all ? tg : m.fx.two ? tg.slice(0, 2) : [pick(tg, rnd)];
    targets.forEach(h => {
      hurtHero5(S, N, h, Math.round(d * (m.fx.all ? 0.75 : 1)), m); m.xp += 1;
      if (m.fx.steal) m.hp = Math.min(m.max, m.hp + Math.round(d * m.fx.steal));
      if (m.fx.net && h.st === "in" && rnd() < m.fx.net) { h.stuck = Math.max(h.stuck, 1); }
      if (m.fx.scare && h.st === "in" && !h.boss && !h.flee && rnd() < m.fx.scare) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.scared, rnd), h.pos); }
    });
    if (rnd() < 0.08) { const l = monLine(m, "go"); if (l) say5(N, m.ref.nick, l, m.pos); }
  });
  // 回復役
  N.mons.forEach(m => { if (m.down || !m.fx.heal) return; const al = N.mons.filter(o => !o.down && o.pos === m.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (al && al.hp < al.max) { al.hp = Math.min(al.max, al.hp + Math.round(al.max * m.fx.heal)); } });
  // 主の攻撃
  if (!N.lord.down) { const tg = live().filter(h => h.pos === L); if (tg.length) { if (!N.lordSpoke) { N.lordSpoke = 1; say5(N, tg[0].name, "お前がここの主か！", L); } hurtHero5(S, N, pick(tg, rnd), Math.round(N.lord.atk * (0.8 + rnd() * 0.4)), null); } }
  // 勇者の攻撃
  live().forEach(h => {
    if (h.flee || h.stuck > 0) return;
    const foes = monsAt(h.pos);
    const hex = foes.reduce((a, m) => a * (m.fx.hexAtk || 1), 1);
    let d = h.atk * (0.8 + rnd() * 0.4) * Math.max(0.35, hex);
    if (h.job === "priest") { const low = live().filter(o => o.pos === h.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (low && low.hp < low.max * 0.6 && rnd() < 0.7) { low.hp = Math.min(low.max, low.hp + Math.round(h.atk * 2.2)); low.poison = 0; return; } }
    if (foes.length) {
      if (h.job === "mage") { foes.forEach(m => hitMon5(S, N, m, d * 0.7, h)); return; }
      const tanks = foes.filter(m => m.role === "tank");
      hitMon5(S, N, pick(tanks.length ? tanks : foes, rnd), d, h);
    } else if (h.pos === L && !N.lord.down) { N.lord.hp -= Math.round(d); if (N.lord.hp <= 0) { N.lord.hp = 0; N.lord.down = true; } }
  });
  // 逃げる判断
  live().forEach(h => { if (!h.flee && h.coward && h.hp < h.max * 0.2) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.flee, rnd), h.pos); } });
  if (N.lord.down || !N.heroes.some(h => h.st === "in" || h.st === "wait") || N.t >= MAX_T5) {
    N.done = true; N.heroes.filter(h => h.st === "in" || h.st === "wait").forEach(h => h.st = "escaped");
  }
}
// 毎朝の魔力: 基本＋部屋の数ぶん（広いほど集まる）
const dailyDp5 = S => DAILY5 + 15 * (S.path.length - 4);
// 夜の結果 → 朝
function endNight5(S, N) {
  const out = { night: S.night, kills: N.kills.length, escaped: N.heroes.filter(h => h.st === "escaped").length, dp: N.dp + dailyDp5(S), daily: dailyDp5(S), stolen: 0, lvups: [], evos: [], hatched: [], lordDown: N.lord.down, mvp: null };
  N.heroes.filter(h => h.st === "escaped" && h.loot).forEach(h => out.stolen += h.loot);
  S.path.forEach(r => { if (r.chestBack) { r.chest = (r.chest || 0) + r.chestBack; r.chestBack = 0; } });
  S.dp += out.dp;
  N.mons.forEach(bm => { const m = bm.ref; m.exp += bm.xp;
    while (m.exp >= expNext5(m)) { m.exp -= expNext5(m); m.lv++; out.lvups.push(m);
      if (m.evos < 2 && m.lv >= EVO_LV5[m.evos]) { const before = { name: monName5(m), hp: monHp5(m), atk: monAtk5(m), evos: m.evos }; m.evos++; out.evos.push({ m, before }); } } });
  const mv = N.mons.slice().sort((a, b) => b.kills - a.kills)[0]; if (mv && mv.kills) out.mvp = { m: mv.ref, kills: mv.kills, line: monLine(mv, "kill") };
  S.eggs.forEach(e => e.left--);
  S.eggs.filter(e => e.left <= 0).forEach(e => { const m = newMon5(e.sp, Math.min(e.lv || 1, EVO_LV5[0] - 1), e.plus || 0); m.evos = 0; S.mons.push(m); const isNew = !S.dex.includes(e.sp); if (isNew) S.dex.push(e.sp);
    for (let i = 0; i < S.path.length; i++) if (S.path[i].kind === "den" && residents5(S, i).length < DEN_CAP) { m.home = i; break; }
    out.hatched.push({ m, isNew }); });
  S.eggs = S.eggs.filter(e => e.left > 0);
  S.lord.hp = Math.max(0, N.lord.hp);
  if (N.lord.down) { S.ended = true; S.best = Math.max(S.best, S.night - 1); }
  else { S.best = Math.max(S.best, S.night); if (S.night >= GOAL5 && !S.cleared) { S.cleared = true; out.justCleared = true; } }
  S.history.push({ night: out.night, kills: out.kills, escaped: out.escaped });
  S.night++; S.rerolls = 0; S.lord.hp = Math.min(lordMax5(S), S.lord.hp + Math.round(lordMax5(S) * 0.25)); shop5(S); S.fc = null;
  return out;
}
if (typeof module !== "undefined") module.exports = {};
