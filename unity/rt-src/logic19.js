// ================= proto19：戦闘を深く =================
// 1) 隊列：部屋で殴り合えるのは「前列」だけ（入口は2体、ふつうの部屋は3体、いちばん広い部屋は4体）
//    ⚔戦う子が前列。残りは控え（前列が倒れたら入れかわる）。弓・狙う・魔法・投石の子は後ろから撃てる
// 2) 構え：勇者は部屋に入ったその手番は殴られない（並んでから戦う）。待ち伏せだけは例外
// 3) 勇者の動き：戦士・聖騎士は前列を斬る／盗賊は後列をねらう（👁見張りがいると見破られて止まる）／魔法使いは部屋ごと焼く
// 4) 陣形：同じ部屋の組み合わせでボーナス（狙い撃ち・群れ・鉄壁・号令・毒炎）
let front19W = (S, i) => { const r = S.path[i], z = szOf18(r); return i === 0 ? (z >= 3 ? 3 : 2) : (z >= 3 ? 4 : 3); };
const ranged19 = m => m.role === "bow" || m.job === "snipe" || ((m.s11 || {}).shot > 0) || m.aoe > 0;
// 毎手番：部屋ごとに前列・控えを決める
function front19(S, N) {
  const by = {};
  N.mons.forEach(m => { m.idle19 = false; m.front19 = false; if (m.down || m.mto != null) return; (by[m.pos] = by[m.pos] || []).push(m); });
  Object.keys(by).forEach(k => {
    const i = +k, ms = by[k], W = front19W(S, i);
    const melee = ms.filter(m => !ranged19(m)), far = ms.filter(m => ranged19(m));
    // 前列：戦う子（役目なし）→ 盾 → そのほか。一度前に出た子はそのまま（入れかわりは倒れたときだけ）
    melee.sort((a, b) => (b.wasFront19 ? 1 : 0) - (a.wasFront19 ? 1 : 0) || (a.job ? 1 : 0) - (b.job ? 1 : 0) || (b.role === "tank") - (a.role === "tank") || (b.atk * 2 + b.max * 0.3) - (a.atk * 2 + a.max * 0.3));
    melee.forEach((m, n) => { if (n < W) { m.front19 = true; m.wasFront19 = true; } else m.idle19 = true; });
    // 前に立てる子がいないとき（全員が後ろの子）は、後ろの子が前に出る
    if (!melee.length) far.slice(0, W).forEach(m => { m.front19 = true; });
    let s = 0; melee.filter(m => m.front19).forEach(m => { m.slot19 = s++; }); far.forEach(m => { m.slot19 = s++; }); melee.filter(m => m.idle19).forEach(m => { m.slot19 = s++; });
  });
}
// 勇者のねらい
function target19(S, N, h, foes, rnd) {
  const front = foes.filter(m => m.front19), back = foes.filter(m => !m.front19);
  if (h.job === "thief" && back.length && rnd() < 0.6) { const t = back.sort((a, b) => a.hp - b.hp)[0]; if (!(N.flags10 = N.flags10 || {})["bk" + h.id]) { (N.flags10 = N.flags10 || {})["bk" + h.id] = 1; say5(N, h.name, "後ろのやつから片づける", h.pos); } return t; }
  const pool = front.length ? front : foes, tanks = pool.filter(m => m.role === "tank" || m.guard);
  return pick(tanks.length && rnd() < 0.7 ? tanks : pool, rnd);
}
// 構え：入ったばかりの勇者をおぼえる。盗賊は見張りに見破られる
{ const _ent = enterSlot; enterSlot = function (S, N, h) {
  h.arr19 = N.t; const r = _ent(S, N, h);
  if (h.job === "thief" && N.mons.some(m => !m.down && m.pos === h.pos && m.job === "watch") && !(N.flags10 = N.flags10 || {})["spot" + h.id]) {
    (N.flags10 = N.flags10 || {})["spot" + h.id] = 1; h.stuck = Math.max(h.stuck || 0, 2); say5(N, "見張り", "盗賊め、見えてるぞ！", h.pos); pop10(N, h.pos, "見破った！", "info");
  }
  return r;
}; }
// ---------- 連携 ----------
const COMBO19 = {
  snipe: { name: "狙い撃ち", icon: "🎯", text: "足止め役（糸・痺れ）＋撃つ役：止まった勇者への攻撃×1.4" },
  pack:  { name: "群れ",     icon: "🐺", text: "同じ種族が3体以上：その種族の攻撃+12%" },
  wall:  { name: "鉄壁",     icon: "🧱", text: "盾＋癒し：部屋のみんなの受けるダメージ-10%" },
  cmd:   { name: "号令",     icon: "📣", text: "🎓教える子＋戦う子2体以上：戦う子の攻撃+10%" },
  blaze: { name: "毒炎",     icon: "🔥", text: "毒＋火の魔物：毒のダメージ×1.5" },
};
// ms：{ sp, job, role, net, poison, heal, ranged } の配列
function combos19(ms) {
  const out = [], n = k => ms.filter(k).length, sp = {};
  ms.forEach(m => { sp[m.sp] = (sp[m.sp] || 0) + 1; });
  if (n(m => m.net) && n(m => m.ranged)) out.push("snipe");
  if (Object.values(sp).some(v => v >= 3)) out.push("pack");
  if (n(m => m.role === "tank") && n(m => m.heal)) out.push("wall");
  if (n(m => m.job === "teach") && n(m => !m.job) >= 2) out.push("cmd");
  if (n(m => m.poison) && n(m => FIRE10.has(m.sp))) out.push("blaze");
  return out;
}
const comboIn19 = (b) => ({ sp: b.sp || b.ref.sp, job: b.job, role: b.role, net: (b.fx && b.fx.net) > 0, poison: (b.fx && b.fx.poison) > 0, heal: (b.fx && b.fx.heal) > 0, ranged: ranged19(b) });
// 昼の画面用（住んでいる子から）
function roomCombos19(S, i) {
  const ms = S.mons.filter(m => m.home === i).map(m => { const fx = monFx5(m), s = skSum11(m), role = MON[m.sp].role, job = jobOf12(S, m);
    return { sp: m.sp, job, role, net: (fx.net || 0) + (s.stun || 0) > 0, poison: (fx.poison || 0) + (s.poison || 0) > 0, heal: (fx.heal || 0) + (s.heal || 0) > 0 || role === "heal", ranged: role === "bow" || job === "snipe" || (s.shot || 0) > 0 || (s.aoe || 0) > 0 }; });
  return combos19(ms);
}
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N); N.combo19 = {};
  const by = {}; N.mons.forEach(b => { (by[b.home] = by[b.home] || []).push(b); });
  Object.keys(by).forEach(k => {
    const ms = by[k], cs = combos19(ms.map(comboIn19)); N.combo19[k] = cs;
    if (cs.includes("pack")) { const sp = {}; ms.forEach(b => { sp[b.sp] = (sp[b.sp] || 0) + 1; }); ms.forEach(b => { if (sp[b.sp] >= 3) b.atk = Math.round(b.atk * 1.12); }); }
    if (cs.includes("wall")) ms.forEach(b => { b.fx.taken = (b.fx.taken || 1) * 0.9; });
    if (cs.includes("cmd")) ms.forEach(b => { if (!b.job) b.atk = Math.round(b.atk * 1.1); });
    if (cs.includes("blaze")) ms.forEach(b => { if (b.fx.poison) b.fx.poisonMul = (b.fx.poisonMul || 1) * 1.5; });
    if (cs.includes("snipe")) ms.forEach(b => { b.snipe19 = true; });
  });
}; }
// 狙い撃ち：止まっている勇者に撃つ攻撃×1.4。控えにいる近接の子は殴らない
{ const _mh = monHit11; monHit11 = function (S, N, m, h, d) {
  if (m.snipe19 && ranged19(m) && h.stuck > 0) { d *= 1.4; if (!(N.flags10 = N.flags10 || {})["cs" + m.pos]) { (N.flags10 = N.flags10 || {})["cs" + m.pos] = 1; pop10(N, m.pos, "🎯狙い撃ち！", "warn"); } }
  return _mh(S, N, m, h, d);
}; }
// 連携が初めて働いた部屋で表示
{ const _ent = enterSlot; enterSlot = function (S, N, h) { const r = _ent(S, N, h); const cs = (N.combo19 || {})[h.pos]; if (cs && cs.length && !(N.flags10 = N.flags10 || {})["cb" + h.pos]) { (N.flags10 = N.flags10 || {})["cb" + h.pos] = 1; pop10(N, h.pos, "陣形 " + cs.map(k => COMBO19[k].icon + COMBO19[k].name).join(" "), "warn"); } return r; }; }
// ---------- 部屋ごとの悪名：いちばん強い部屋だけでは止まらない勇者が来る ----------
// 勇者は3人ずつの組で入る。1組の強さを「いちばん強い部屋」の何割かに合わせる（襲撃が進むほど上がる）
// → 入口に全員並べても、だんだん削りきれなくなり、奥の部屋・罠・通路が意味を持つ
let ROOMD19 = f => Math.pow(f, 0.85);
let ROOMK19 = n => Math.min(1.15, 0.45 + 0.065 * n);
function roomPow19(list) { const by = {}; list.forEach(([home, p]) => { if (home == null) return; by[home] = (by[home] || 0) + p; }); return Math.max(0, ...Object.values(by)); }
startRaid9 = (prev => function (S, rnd) {
  const N = prev(S, rnd); if (!N || N.scout || !N.heroes || !N.heroes.length) return N;
  const c = (S.contract && S.contract.lv) || 1, n = (S.raidNo || 0) + 10 * (c - 1), d = DIFF15[S.diff || 0];
  const Pmax = expPM28(S, n);   /* 11/24：こちらの部屋の強さではなく、何回目の襲撃かで */
  const waves = Math.max(1, Math.ceil(N.heroes.filter(h => !h.rival).length / 3)), H = N.heroes.reduce((a, h) => a + h.atk * 2 + h.max * 0.3, 0);
  const want = Pmax * ROOMK19(n) * ROOMD19(d.fame || 1) * waves;
  if (want <= H) return N;
  const s = want / H, k = Math.sqrt(s);
  N.heroes.forEach(h => { h.max = Math.round(h.max * k); h.hp = h.max; h.atk = Math.round(h.atk * k); h.lv += Math.max(0, Math.round(Math.log2(s) * 1.6)); });
  N.room19 = Math.round(Pmax);
  return N;
})(startRaid9);
estLv17 = (prev => function (S, fc) {
  const lv = prev(S, fc);
  try { const c = (S.contract && S.contract.lv) || 1, n = (S.raidNo || 0) + 10 * (c - 1), d = DIFF15[S.diff || 0], Pmax = expPM28(S, n);
    const mul = heroMul5(fc.lv), H = fc.jobs.reduce((a, j) => a + (JOB5[j].atk * 2 + JOB5[j].hp * 0.3) * mul, 0), want = Pmax * ROOMK19(n) * ROOMD19(d.fame || 1) * Math.max(1, Math.ceil(fc.jobs.length / 3));
    return want > H ? Math.max(lv, fc.lv + Math.round(Math.log2(want / H) * 1.6)) : lv; } catch (e) { return lv; }
})(estLv17);
// ================= 毎朝の宝箱：開けるまで中身は分からない。色でレア度 =================
const CHEST19 = [
  { k: "bronze", name: "銅の宝箱", w: 55, col: "#c8834a" },
  { k: "silver", name: "銀の宝箱", w: 28, col: "#cfe0f0" },
  { k: "gold",   name: "金の宝箱", w: 13, col: "#ffd34a" },
  { k: "rainbow", name: "虹の宝箱", w: 4, col: "#ff6ad5" },
];
function rollChest19(S, rnd = Math.random, bonus = 0) {
  const roll = rnd() * 100 / (1 + bonus * 0.4); let acc = 0, t = 0; for (let i = CHEST19.length - 1; i >= 0; i--) { acc += CHEST19[i].w; if (roll < acc) { t = i; break; } }
  const c = (S.contract && S.contract.lv) || 1, sc = 1 + 0.6 * (c - 1) + 0.04 * (S.day || 1);
  const pool = {
    bronze: [["dp", Math.round((20 + rnd() * 25) * sc)], ["xp", 1]],
    silver: [["dp", Math.round((70 + rnd() * 60) * sc)], ["xp", 2], ["skill", 1]],
    gold:   [["egg", 0], ["dp", Math.round((200 + rnd() * 150) * sc)], ["xp", 3], ["skill", 2]],
    rainbow: [["egg", 1], ["egg", 1], ["egg", 1], ["egg", 1], ["lvall", 1], ["dp", Math.round((400 + rnd() * 250) * sc)]],   // 虹は2/3で卵（SR以上）。はずれもDPを多めに
  }[CHEST19[t].k];
  const [kind, val] = pool[Math.floor(rnd() * pool.length)];
  return { tier: t, kind, val, seed: Math.floor(rnd() * 1e9) };
}
// 開けたときに中身を決めて渡す（卵なら新しい子）
function openChest19(S, c) {
  const out = { text: "", sub: "", sp: null }, rep = { lvups: [], evos: [] };
  if (c.kind === "dp") { S.dp += c.val; out.text = `💎 ${fmt8(c.val)} DP`; out.sub = "魔石の山だ！"; }
  else if (c.kind === "xp") { const ms = S.mons.filter(m => m.home != null).sort(() => Math.random() - 0.5).slice(0, c.val); ms.forEach(m => gainXp9(S, m, Math.round(expNext5(m) * 0.6), rep)); out.text = `🍖 ごちそう`; out.sub = ms.length ? `${ms.map(m => m.nick).join("・")}がたらふく食べた` + (rep.lvups.length ? `・レベルアップ ${new Set(rep.lvups).size}体！` : "") : "（食べる子がいなかった）"; out.sp = ms[0] ? ms[0].sp : null; }
  else if (c.kind === "skill") { const ms = S.mons.filter(m => Object.keys(m.sk || {}).length < 4); const m = ms[Math.floor(Math.random() * ms.length)];
    if (m) { const add = rollSkills11(m.sp), k = Object.keys(add).find(x => !(m.sk || {})[x]) || Object.keys(SK11).find(x => !(m.sk || {})[x]); m.sk = m.sk || {}; m.sk[k] = 1; out.text = `📜 スキルの書「${SK11[k].name}」`; out.sub = `${m.nick}が覚えた！`; out.sp = m.sp; }
    else { S.dp += 300; out.text = "💎 300 DP"; out.sub = "（スキルの書は使える子がいなかった）"; } }
  else if (c.kind === "egg") { const rank = c.val ? 1 : 0, list = Object.keys(MON).filter(k => (MON[k].rank || 0) === rank && !MON[k].lord && MON[k].forms);
    const sp = list[Math.floor(Math.random() * list.length)] || "slime", m = newMon5(sp, 1, 0); m.sk = rollSkills11(sp); if (c.val) { const ks = Object.keys(SK11); while (Object.keys(m.sk).length < 3) m.sk[ks[Math.floor(Math.random() * ks.length)]] = 1; }
    if (Math.random() < SHINY_P19) makeShiny19(m);   /* 12/12 本人「色違いの排出率を1%にして欲しい全部」（前は5%・金の卵15%） */
    // 宝箱の卵はNにしない：金はR以上（R70・SR25・SSR5）、虹はSR以上（SR70・SSR30）
    { const x = Math.random() * 100; m.rar19 = c.val ? (x < 30 ? "SSR" : "SR") : (x < 5 ? "SSR" : x < 30 ? "SR" : "R"); out.rar19 = m.rar19; }
    S.mons.push(m); const isNew = !S.dex.includes(sp); if (isNew) S.dex.push(sp); m.home = null; if (typeof autoPlace11 === "function") autoPlace11(S);
    out.text = `🥚 ${m.rar19} ${m.shiny19 ? "✨色違いの" : ""}${MON[sp].forms[0][0]}`; out.sub = (isNew ? "図鑑に初登録！ " : "") + `${m.nick}が仲間になった`; out.shiny = !!m.shiny19; out.sp = sp; out.isNew = isNew; }
  else if (c.kind === "lvall") { const m = S.mons.slice().sort((x, y) => y.lv - x.lv)[0]; if (m) { const lv0 = m.lv; for (let k = 0; k < 3; k++) gainXp9(S, m, expNext5(m) - m.exp, rep); out.text = `👑 覚醒`; out.sub = `${m.nick} Lv${lv0} → Lv${m.lv}！`; out.sp = m.sp; } else { S.dp += 500; out.text = "💎 500 DP"; } }
  out.evos = rep.evos; return out;
}
// ================= 今日のミッション：毎朝3つ。達成するとすぐごほうび、全部で次の宝箱が豪華に =================
const MIS19 = {
  kill:  { icon: "⚔️", t: n => `勇者を${n}人倒す`, raid: true },
  dp:    { icon: "💎", t: n => `DPを${n}かせぐ` },
  lvup:  { icon: "⬆️", t: n => `魔物を${n}回レベルアップ（📚鍛える・🍖ごちそう・夜の戦い）` },
  buy:   { icon: "🛒", t: n => `魔物を${n}体呼ぶ` },
  breed: { icon: "🥚", t: n => `配合を${n}回する` },
  build: { icon: "🔨", t: n => `部屋を${n}回 強くする（掘る・広げる・強化）` },
  combo: { icon: "🔥", t: n => `${n}連続撃破を出す`, raid: true },
};
// 日課から、やる場所へ飛べるボタン
const MISGO23 = { lvup: ["g20", "育成へ"], buy: ["shop", "店へ"], breed: ["mixopen", "配合へ"], build: ["dig", "掘る"] };
function newMissions19(S) {
  const raidDay = daysToRaid9(S) === 0;
  const inc = Math.max(30, typeof income15 === "function" ? income15(S) : 60);
  const cands = [["dp", Math.max(50, Math.round(inc * 0.9 / 10) * 10)], ["lvup", Math.min(4, 1 + Math.floor(S.mons.length / 6))], ["buy", 1], ["breed", 1], ["build", 1]];
  const pick = []; const rnd = () => Math.random();
  if (raidDay) { pick.push(["kill", Math.max(2, Math.round(((S.fc && S.fc.jobs && S.fc.jobs.length) || 3) * 0.7))]); pick.push(["combo", 2]); }
  while (pick.length < 3) { const c = cands.splice(Math.floor(rnd() * cands.length), 1)[0]; if (!c) break; if (c[0] === "breed" && (S.mons.length < 3 || (typeof mixList11 === "function" && !mixList11(S).some(o => o.st === "ok")))) continue; pick.push(c); }
  S.mis19 = { day: S.day, list: pick.slice(0, 3).map(([k, n]) => ({ k, need: n, got: 0, done: false })), all: false };
}
function misAdd19(S, k, v = 1) {
  if (!S || !S.mis19) return; let hit = false;
  S.mis19.list.forEach(m => { if (m.k !== k || m.done) return; m.got = k === "combo" ? Math.max(m.got, v) : m.got + v; if (m.got >= m.need) { m.got = m.need; m.done = true; hit = true;
    const g = Math.round(40 * (1 + 0.6 * (((S.contract && S.contract.lv) || 1) - 1)) * (1 + (S.day || 1) / 60) / (1 + Math.max(0, S.dp) / 4000)); S.dp += g; S.chestBonus19 = (S.chestBonus19 || 0) + 0.6;
    (S.misDone19 = S.misDone19 || []).push({ text: MIS19[k].t(m.need), icon: MIS19[k].icon, g }); } });
  if (hit && !S.mis19.all && S.mis19.list.every(m => m.done)) { S.mis19.all = true; S.chestBonus19 = (S.chestBonus19 || 0) + 1.5; (S.misDone19 = S.misDone19 || []).push({ all: true }); }
}
// 数える
{ const _dj = dayJobs9; dayJobs9 = function (S, rep) { const d0 = S.dp; _dj(S, rep); const got = (rep.dp || 0); if (got > 0) misAdd19(S, "dp", got); }; }
{ const _gx = gainXp9; gainXp9 = function (S, m, xp, rep) { const lv = m.lv; _gx(S, m, xp, rep); if (m.lv > lv) misAdd19(S, "lvup", m.lv - lv); }; }
{ const _b = buy5; buy5 = function (S, i) { const m = _b(S, i); if (m) misAdd19(S, "buy"); return m; }; }
{ const _br = breed5; breed5 = function (S, a, b) { const r = _br(S, a, b); if (r && r.m) misAdd19(S, "breed"); return r; }; }
// 掘ったら数える（おすすめの部屋でも「自分で決める」でも脇道でも。前はおすすめの部屋のときしか数えていなかった）
{ const _d = dig9; dig9 = function () { const r = _d.apply(this, arguments); if (r) misAdd19(arguments[0], "build"); return r; }; }
if (typeof digSide11 === "function") { const _s = digSide11; digSide11 = function () { const r = _s.apply(this, arguments); if (r) misAdd19(arguments[0], "build"); return r; }; }
{ const _e = expand18; expand18 = function (S, i) { const r = _e(S, i); if (r) misAdd19(S, "build"); return r; }; }
{ const _u = upgradeFac16; upgradeFac16 = function (S, i, k) { const r = _u(S, i, k); if (r) misAdd19(S, "build"); return r; }; }
{ const _f = buildFac12; buildFac12 = function (S, i, k) { const r = _f(S, i, k); if (r) misAdd19(S, "build"); return r; }; }
raidResult15 = (prev => function (S, N) { const r = prev(S, N); misAdd19(S, "kill", r.kills || 0); return r; })(raidResult15);
// 朝：新しいミッション
{ const _fd = finishDay9; finishDay9 = function (S, rep) { const r = _fd(S, rep); try { newMissions19(S); } catch (e) {} return r; }; }
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); if (!S.mis19) try { newMissions19(S); } catch (e) {} }; }
// 連続撃破（2手以内に続けて倒す）
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer) { const st = h.st; _hh(S, N, h, d, killer); if (st === "in" && h.st === "dead") { N.chain19 = N.t - (N.lastKill19 ?? -9) <= 2 ? (N.chain19 || 1) + 1 : 1; N.lastKill19 = N.t; N.bestChain19 = Math.max(N.bestChain19 || 0, N.chain19); if (N.chain19 >= 2) misAdd19(S, "combo", N.chain19); } }; }
// ================= 襲撃の評価：★3つ・連勝ボーナス =================
// ★1 守りきった ／ ★2 ひとりも逃がさず、盗まれもしない ／ ★3 魔物がひとりも倒れない
// 連勝：勝つたびに+1。手に入れたDPに 5%×連勝（最大+50%）。負けたら0に
raidResult15 = (prev => function (S, N) {
  const r = prev(S, N); if (N.scout) return r;
  r.stars = r.win ? 1 + (!r.esc && !N.stolen ? 1 : 0) + (!r.lost ? 1 : 0) : 0; r.ok19 = [!!r.win, !!r.win && !r.esc && !N.stolen, !!r.win && !r.lost];
  if (r.win && !r.esc) { S.streak19 = (S.streak19 || 0) + 1; const b = Math.round((N.dp || r.dp || 0) * Math.min(0.2, 0.03 * S.streak19)); if (b > 0) { S.dp += b; r.streakBonus = b; } }
  else S.streak19 = 0;
  r.streak = S.streak19 || 0; S.chestBonus19 = (S.chestBonus19 || 0) + 0.35 * r.stars;
  return r;
})(raidResult15);
// ================= 店のレア度：N・R・SR・SSR。SRはスキル+1、SSRはスキル+2 =================
shop5 = (prev => function (S, rnd = Math.random) {
  const r = prev(S, rnd);
  // SSRは7%。5回つづけてSSRが並ばなかったら、次は1枠SSR確定（天井）
  const pity = (S.pity23 || 0) >= 5 && !(S.shop || []).some(o => o && o.rar === "SSR"); let forced = false;
  (S.shop || []).forEach(o => { if (!o || o.rar) return; const x = rnd() * 100; o.rar = pity && !forced ? (forced = true, "SSR") : x < 7 ? "SSR" : x < 22 ? "SR" : x < 52 ? "R" : "N";
    const add = o.rar === "SSR" ? 2 : o.rar === "SR" ? 1 : 0, ks = Object.keys(SK11); o.sk = o.sk || {};
    for (let k = 0, g = 0; k < add && g < 40; g++) { const c = ks[Math.floor(rnd() * ks.length)]; if (!o.sk[c] && Object.keys(o.sk).length < 4) { o.sk[c] = 1; k++; } } });
  return r;
})(shop5);
// ================= フィーバー：4連続撃破で魔物たちが燃える（6手のあいだ攻撃+30%） =================
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer) { const st = h.st; _hh(S, N, h, d, killer); if (st === "in" && h.st === "dead" && (N.chain19 || 0) >= 4 && !(N.fever19 > N.t)) { N.fever19 = N.t + 6; N.feverN19 = (N.feverN19 || 0) + 1; if (N.pops) N.pops.push({ k: "fever" }); } }; }
{ const _mh = monHit11; monHit11 = function (S, N, m, h, d) { if (N.fever19 > N.t) d *= 1.3; return _mh(S, N, m, h, d); }; }
const SHINY_P19 = 0.01;   // 色違いの出る確率（店・宿舎・宝箱の卵、どこでも同じ。12/12 本人）
// ================= 色違い（まれ・少し強い）と、配合の突然変異 =================
const SHINY19 = 0.04, MUT19 = 0.10, SHINYBR19 = [0.01, 0.25, 1];   // 配合の色違い：ノーマルどうし1%・片方25%・両方100%（12/12 本人「配合は前と同じようにしとくか」で戻した）
function makeShiny19(m) { if (m && !m.shiny19) { m.shiny19 = true; m.nick = m.nick; } return m; }
{ const _br = breed5; breed5 = function (S, a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b), ps = (A && A.shiny19 ? 1 : 0) + (B && B.shiny19 ? 1 : 0);
  const r = _br(S, a, b); if (!r || !r.m) return r; const c = r.m;
  if (Math.random() < SHINYBR19[ps]) { makeShiny19(c); r.shiny = true; }
  if (Math.random() < MUT19) { c.plus = (c.plus || 0) + 1; const ks = Object.keys(SK11); if (Object.keys(c.sk || {}).length < 4) { for (let g = 0; g < 30; g++) { const k = ks[Math.floor(Math.random() * ks.length)]; if (!(c.sk || {})[k]) { c.sk[k] = 1; r.mutSkill = k; break; } } } r.mutant = true; }
  return r;
}; }
shop5 = (prev => function (S, rnd = Math.random) { const r = prev(S, rnd); (S.shop || []).forEach(o => { if (o && o.shiny19 == null) o.shiny19 = rnd() < SHINY_P19;   /* 12/12 全部1%（前は SSR25%・ほか2%） */ }); return r; })(shop5);
{ const _b = buy5; buy5 = function (S, i) { const o = S.shop && S.shop[i], sh = o && o.shiny19; const m = _b(S, i); if (m && sh) makeShiny19(m); return m; }; }
// 色違いは夜に攻撃・体力+15%
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { if (b.ref && b.ref.shiny19) { b.atk = Math.round(b.atk * 1.15); b.max = Math.round(b.max * 1.15); b.hp = Math.round(b.hp * 1.15); } }); }; }
// ================= 称号：勇者をたくさん倒した子は名が上がる（夜の攻撃が少し上がる） =================
const TITLE19 = [[10, "勇者狩り", 0.05], [30, "勇者殺し", 0.1], [80, "迷宮の悪夢", 0.16], [200, "伝説の魔物", 0.25]];
const titleOf19 = m => { let t = null; TITLE19.forEach(x => { if ((m.kt19 || 0) >= x[0]) t = x; }); return t; };
raidResult15 = (prev => function (S, N) {
  const r = prev(S, N); if (N.scout) return r; r.titles19 = [];
  N.mons.forEach(b => { if (!b.ref || !b.kills) return; const m = b.ref, t0 = titleOf19(m); m.kt19 = (m.kt19 || 0) + b.kills; const t1 = titleOf19(m); if (t1 && t1 !== t0) r.titles19.push({ nick: m.nick, sp: m.sp, evos: m.evos, title: t1[1], up: t1[2] }); });
  return r;
})(raidResult15);
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { const t = b.ref && titleOf19(b.ref); if (t) b.atk = Math.round(b.atk * (1 + t[2])); }); }; }
// ================= 戦利品：勇者を倒すと、ときどき装備を落とす（魔物に1つ持たせられる） =================
let EQON19 = false;   // 装備は保留中（2026-11-13）。true で元に戻る
const ITEM19 = {
  sword:  { name: "剣",   icon: "🗡️", t: v => `攻撃+${v}%` },
  shield: { name: "盾",   icon: "🛡️", t: v => `体力+${v}%` },
  ring:   { name: "指輪", icon: "💍", t: v => `${v}%で会心` },
  amulet: { name: "護符", icon: "🧿", t: v => `受けるダメージ-${v}%` },
};
const IRAR19 = [["N", "#bbb", 1], ["R", "#7ac0ff", 1.6], ["SR", "#ffd34a", 2.4], ["SSR", "#ff6ad5", 3.5]];
const IBASE19 = { sword: 8, shield: 10, ring: 4, amulet: 5 };
const PREFIX19 = { sword: ["錆びた", "鋼の", "勇者の", "聖剣"], shield: ["木の", "鉄の", "騎士の", "天空の"], ring: ["銅の", "銀の", "金の", "星の"], amulet: ["骨の", "祈りの", "聖なる", "神々の"] };
function rollItem19(h, rnd = Math.random) {
  const ks = Object.keys(ITEM19), k = ks[Math.floor(rnd() * ks.length)], x = rnd() * 100 - (h.boss ? 40 : 0) - Math.min(20, h.lv);
  const ri = x < 3 ? 3 : x < 15 ? 2 : x < 45 ? 1 : 0, val = Math.round(IBASE19[k] * IRAR19[ri][2] * (0.85 + rnd() * 0.3));
  return { id: Math.floor(rnd() * 1e9), k, ri, val, name: PREFIX19[k][ri] + ITEM19[k].name };
}
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer) { const st = h.st; _hh(S, N, h, d, killer);
  if (EQON19 && st === "in" && h.st === "dead" && (h.boss || N.rnd() < 0.12)) { const it = rollItem19(h, N.rnd); (N.drops19 = N.drops19 || []).push(it); if (N.pops) N.pops.push({ k: "drop", id: h.id, it }); } }; }
raidResult15 = (prev => function (S, N) { const r = prev(S, N); if (N.drops19 && N.drops19.length) { S.items19 = S.items19 || []; N.drops19.forEach(it => S.items19.push(it)); r.drops19 = N.drops19.slice(); } return r; })(raidResult15);
function equip19(S, m, itemId) {
  S.items19 = S.items19 || []; const i = S.items19.findIndex(x => x.id === itemId); if (i < 0) return false;
  const it = S.items19.splice(i, 1)[0]; if (m.eq19) S.items19.push(m.eq19); m.eq19 = it; return true;
}
function unequip19(S, m) { if (!m.eq19) return false; (S.items19 = S.items19 || []).push(m.eq19); m.eq19 = null; return true; }
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { const it = b.ref && b.ref.eq19; if (!it) return;
  if (it.k === "sword") b.atk = Math.round(b.atk * (1 + it.val / 100));
  else if (it.k === "shield") { b.max = Math.round(b.max * (1 + it.val / 100)); b.hp = Math.round(b.hp * (1 + it.val / 100)); }
  else if (it.k === "ring") { b.s11 = b.s11 || {}; b.s11.crit = (b.s11.crit || 0) + it.val / 100; }
  else if (it.k === "amulet") b.fx.taken = (b.fx.taken || 1) * (1 - it.val / 100); }); }; }
// 逃がす・配合で消える子の装備は袋へ戻す
{ const _br = breed5; breed5 = function (S, a, b) { [a, b].forEach(id => { const m = S.mons.find(o => o.id === id); if (m && m.eq19) unequip19(S, m); }); return _br(S, a, b); }; }
// 同じ種類・同じレア度の戦利品3つ → 1つ上のレア度に
function fuseItems19(S, k, ri) {
  const L = (S.items19 || []).filter(x => x.k === k && x.ri === ri); if (L.length < 3 || ri >= 3) return null;
  L.slice(0, 3).forEach(x => { S.items19.splice(S.items19.indexOf(x), 1); });
  const n = ri + 1, val = Math.round(IBASE19[k] * IRAR19[n][2] * (0.95 + Math.random() * 0.2)), it = { id: Math.floor(Math.random() * 1e9), k, ri: n, val, name: PREFIX19[k][n] + ITEM19[k].name };
  S.items19.push(it); return it;
}
// 店の入れかえ：毎日1回は無料
reroll5 = function (S) { const free = S.freeRoll19 !== S.day; const c = free ? 0 : reroll5Cost(S); if (S.dp < c) return false; S.dp -= c; if (free) S.freeRoll19 = S.day; else S.rerolls++; shop5(S); return true; };
// スキルの★が上がった（Lv10・Lv20）ことを知らせる
{ const _gx = gainXp9; gainXp9 = function (S, m, xp, rep) { const lv = m.lv; _gx(S, m, xp, rep);
  [10, 20].forEach(t => { if (lv < t && m.lv >= t && Object.keys(m.sk || {}).length) (S.misDone19 = S.misDone19 || []).push({ raw: `<small>${m.nick} Lv${t}！</small><i>📜 スキルが${t === 10 ? "Ⅱ" : "Ⅲ"}に強化</i>` }); }); }; }
// ================= レア度は魔物に残る：配合では親の低いほうになる（上がらない）。高レアの親は上位種に化けることがある =================
const RARS19 = ["N", "R", "SR", "SSR"], RARB19 = [0, 0.3, 0.6, 1.0],   /* 12/12 本人「NとSSRの強さの差をもっと広げて。最低でも2倍」：体力・攻撃 R×1.3・SR×1.6・SSR×2.0（前は +8%・+18%・+30%） */ RARUP19 = [0, 0, 0, 0];   // 上位種に化けるのはなし（育てた得意が変わってしまうため）
const rarI19 = m => Math.max(0, RARS19.indexOf((m && m.rar19) || "N"));
{ const _b = buy5; buy5 = function (S, i) { const o = S.shop && S.shop[i], rr = o && o.rar; const m = _b(S, i); if (m && rr) m.rar19 = rr; return m; }; }
// 同じ種族どうしの配合で、その種族を親に持つ上位種（ランク1）の候補
function upCands19(sp) { return HYB_IDS5.filter(k => MON[k].rank === 1 && MON[k].parents.includes(sp)); }
function upInfo19(S, A, B) {
  if (!A || !B || A.sp !== B.sp) return null; const ri = Math.min(rarI19(A), rarI19(B)), p = RARUP19[ri], c = upCands19(A.sp), need = RECIPE_LV[1];
  if (!p || !c.length) return null; return { p, cands: c, need, ok: A.lv >= need && B.lv >= need };
}
let FORCE19 = null;
breedPreview5 = (prev => function (S, A, B) { const r = prev(S, A, B); if (FORCE19 && r && r.ok && !r.special) return { ...r, sp: FORCE19, special: true, up19: true }; return r; })(breedPreview5);
{ const _br = breed5; breed5 = function (S, a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b); const ri = Math.min(rarI19(A), rarI19(B)), u = upInfo19(S, A, B);
  if (u && u.ok && Math.random() < u.p) FORCE19 = u.cands[Math.floor(Math.random() * u.cands.length)];
  let r; try { r = _br(S, a, b); } finally { FORCE19 = null; }
  if (r && r.m) { if (ri) r.m.rar19 = RARS19[ri]; r.rar19 = RARS19[ri]; if (r.m.sp !== (A && A.sp) && u && u.cands.includes(r.m.sp)) r.up19 = true; }
  return r;
}; }
// レア度は体力・攻撃にかかる（12/12：R×1.3・SR×1.6・SSR×2.0）
// レア度の強さは monMul5 に入れた（カードの数字にも出る）。夜にもう一度かけない
function rarMul23(m) { return 1 + RARB19[rarI19(m)] + (m && m.shiny19 ? 0.1 : 0); }
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { const k = 0; if (k) { b.atk = Math.round(b.atk * (1 + k)); b.max = Math.round(b.max * (1 + k)); b.hp = Math.round(b.hp * (1 + k)); } }); }; }
// ================= 配合のスキル：SRは「新しく1つ」が先に見える。SSRは4枠すべて自由（生まれつき・親・新しい候補3つから） =================
const pairKey19 = (A, B) => [A.id, B.id].sort((x, y) => x - y).join(":");
function seedRnd19(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function preRoll19(S, A, B) {
  if (!A || !B) return null; const ri = Math.min(rarI19(A), rarI19(B)); if (ri < 2) return null;
  S.pre19b = S.pre19b || {}; const key = pairKey19(A, B); if (S.pre19b[key]) return S.pre19b[key];
  const p = breedPreview5(S, A, B), sp = (p && p.sp) || A.sp, fam = MON[sp].fam, inn = INNATE10[sp];
  const have = {}; if (inn) have[inn] = 1; Object.keys(skOf10(A)).forEach(k => have[k] = 1); Object.keys(skOf10(B)).forEach(k => have[k] = 1);
  const rnd = seedRnd19(key + ":" + ((S.meta && S.meta.runs) || 0) + ":" + ((S.contract && S.contract.lv) || 1));   // 親2体で決まる（閉じても読み直しても同じ）
  const cands = []; for (let n = 0; n < (ri >= 3 ? 3 : 1); n++) { const k = pickSkill11(fam, { ...have, ...Object.fromEntries(cands.map(c => [c, 1])) }, rnd); if (k) cands.push(k); }
  return S.pre19b[key] = { ri, cands };
}
function ssrPool19(S, A, B) { const pr = preRoll19(S, A, B); const p = breedPreview5(S, A, B), inn = INNATE10[(p && p.sp) || A.sp];
  return [...new Set([...(inn && SK11[inn] ? [inn] : []), ...Object.keys(skOf10(A)), ...Object.keys(skOf10(B)), ...((pr && pr.cands) || [])])].filter(k => SK11[k]); }
{ const _br = breed5; breed5 = function (S, a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b); const pr = A && B ? preRoll19(S, A, B) : null;
  const pool = pr && pr.ri >= 3 ? ssrPool19(S, A, B) : null, sel = (PICK11 || []).slice(), key = A && B ? pairKey19(A, B) : null;
  const r = _br(S, a, b); if (!r || !r.m || !pr) return r; const c = r.m;
  if (key && S.pre19b) delete S.pre19b[key];
  if (pr.ri === 2 && pr.cands[0]) {   // SR：新しい1つを、見えていたものに差しかえる
    if (r.extra && r.extra !== pr.cands[0] && !(r.inherit || []).includes(r.extra) && r.extra !== INNATE10[c.sp]) delete c.sk[r.extra];
    if (!c.sk[pr.cands[0]] && Object.keys(c.sk).length < SK_MAX11) c.sk[pr.cands[0]] = 1; r.extra = pr.cands[0]; r.seen19 = true;
  } else if (pr.ri >= 3) {           // SSR：選んだものから4つ。足りないぶんは生まれつき→新しい候補→珍しい順
    const inn = INNATE10[c.sp], pick = sel.filter(k => pool.includes(k));
    const fill = [...pick, ...(inn && SK11[inn] ? [inn] : []), ...pr.cands, ...pool.slice().sort((x, y) => SK11[y].r - SK11[x].r)];
    const keep = [...new Set(fill)].slice(0, SK_MAX11); c.sk = {}; keep.forEach(k => c.sk[k] = 1);
    if (r.mutSkill && Object.keys(c.sk).length < SK_MAX11) c.sk[r.mutSkill] = 1;
    r.inherit = keep.filter(k => !pr.cands.includes(k) && k !== inn); r.extra = keep.find(k => pr.cands.includes(k)) || null; r.ssr19 = true;
  }
  return r;
}; }
// ================= ダンジョン全体おまかせ（フィルター付き）：部屋をまたいで住む場所と役目を決め直す =================
// 📌自分で決めた子と、休んでいる子は動かさない。決めた役目は「おまかせの第一候補」として部屋に伝える（m.job19）
const AF19 = { apt: ["🎯", "得意を活かす", "見張る・狙う・料理・掘る…に、その得意の子を先に入れる"], mine: ["💎", "採掘優先", "掘るのがうまい子から採掘の枠へ"], train: ["📚", "訓練は低Lv優先", "Lvの低い子から鍛える枠へ。先生はLvの高い子"], fight: ["⚔️", "戦闘は強い順", "残りは強い子から入口に近い部屋へ"] };
const afOf19 = S => S.af19 || (S.af19 = { apt: true, mine: true, train: true, fight: true });
{ const _rp = roomPlan14; roomPlan14 = function (S, i) {
  // 📌自分で決めた子が先。おまかせの第一候補（job19）は、枠が残っているぶんだけ
  const L = slotsOf18(S, i), used = {}; S.mons.forEach(m => { if (m.home === i && m.job) used[m.job] = (used[m.job] || 0) + 1; });
  const soft = S.mons.filter(m => m.home === i && !m.job && m.job19 && m.job19h === i && (m.job19 === "guard" || (used[m.job19] = (used[m.job19] || 0) + 1) <= (L[m.job19] || 0)));
  soft.forEach(m => { m.job = m.job19; }); try { return _rp(S, i); } finally { soft.forEach(m => { m.job = null; }); } }; }
let autoAll19 = function (S) {
  const F = afOf19(S), dens = S.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0);
  const fixed = m => !!m.job || restLeft9(S, m), cap = {}, sl = {};
  dens.forEach(i => { const res = S.mons.filter(m => m.home === i && fixed(m)); cap[i] = capOfSlot7(S, i) - res.length; const L = { ...slotsOf18(S, i) }; res.forEach(m => { if (m.job && L[m.job]) L[m.job]--; }); sl[i] = L; });
  const before = new Map(S.mons.map(m => [m.id, m.home]));
  let pool = S.mons.filter(m => !fixed(m) && (m.home == null || dens.includes(m.home)));
  pool.forEach(m => { m.home = null; m.job19 = null; });
  const put = (m, i, k) => { m.home = i; m.job19 = k || null; m.job19h = i; cap[i]--; if (k) sl[i][k]--; pool = pool.filter(x => x !== m); };
  const fill = (k, sorter, filt = () => true) => dens.forEach(i => { while ((sl[i][k] || 0) > 0 && cap[i] > 0) { const m = pool.filter(filt).sort(sorter)[0]; if (!m) break; put(m, i, k); } });
  const byId = (a, b) => a.id - b.id;
  if (F.apt) ["watch", "snipe", "trapw", "cook", "mine", "teach"].forEach(k => fill(k, (a, b) => b.lv - a.lv, m => isApt18(m, k)));
  const strong = F.fight ? (a, b) => power13(b) - power13(a) : byId;
  // 戦う場所（定員から枠を引いたぶん）には、強い子を先に入れる
  if (F.fight) dens.forEach(i => { let room = cap[i] - Object.values(sl[i]).reduce((x, y) => x + Math.max(0, y), 0); while (room-- > 0) { const m = pool.slice().sort(strong)[0]; if (!m) break; put(m, i, "guard"); } });
  const miner = m => isApt18(m, "mine") || mineApt11(m) > 0;
  if (F.mine) fill("mine", (a, b) => (isApt18(b, "mine") - isApt18(a, "mine")) || mineApt11(b) - mineApt11(a) || b.lv - a.lv, miner);
  fill("train", F.train ? (a, b) => a.lv - b.lv : byId, F.mine ? m => !miner(m) : () => true);
  fill("train", F.train ? (a, b) => a.lv - b.lv : byId);
  dens.forEach(i => { if (!(sl[i].teach > 0) || cap[i] <= 0) return; const tr = S.mons.filter(m => m.home === i && (m.job19 === "train" || m.job === "train")); if (!tr.length) return;
    const lo = Math.min(...tr.map(m => m.lv)), t = pool.slice().sort((a, b) => (isApt18(b, "teach") - isApt18(a, "teach")) || b.lv - a.lv)[0]; if (t && t.lv - lo >= 3) put(t, i, "teach"); });
  fill("mine", F.mine ? (a, b) => mineApt11(b) - mineApt11(a) || b.lv - a.lv : byId);
  ["watch", "snipe", "trapw", "cook"].forEach(k => fill(k, (a, b) => power13(a) - power13(b)));
  pool.slice().sort(strong).forEach(m => { const i = dens.find(i => cap[i] > 0); if (i != null) put(m, i, null); });
  return S.mons.filter(m => before.get(m.id) !== m.home).length;
}
// ================= 入口一強をくずす（11/14） =================
// ・奥で倒すほど得：倒したDPは 入口×0.6 → 2部屋目×1.0 → 3部屋目×1.4 …
// ・入口は通路がせまく、前に立って戦えるのは2体まで
// ・「入口で全員止めろ」の指令はなくし、奥を使わせる指令に
const depthOf21 = (S, i) => { let n = 0; for (let k = 0; k < i; k++) if (S.path[k] && S.path[k].kind === "den") n++; return n; };
const depthMul21 = (S, i) => Math.min(2.2, 0.6 + 0.4 * depthOf21(S, i));
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer) { const was = h.st, k0 = N.kills.length; _hh(S, N, h, d, killer);
  if (was !== "dead" && h.st === "dead" && N.kills.length > k0) { const kl = N.kills[N.kills.length - 1], m = depthMul21(S, h.pos), add = Math.round(kl.gain * (m - 1));
    N.dp += add; kl.gain += add; kl.depth21 = m; h.depth21 = depthOf21(S, h.pos); N.depthBonus21 = (N.depthBonus21 || 0) + add; } }; }
front19W = (prev => (S, i) => i === 0 ? 2 : prev(S, i))(front19W);
delete ORD16.gate;
ORD16.deep = { name: "奥の部屋で2人以上倒せ", ok: (r, N) => r.win && N.heroes.filter(h => h.st === "dead" && (h.depth21 || 0) >= 1).length >= Math.min(2, N.heroes.length) };
// ================= 試練より上をきつく＋難易度を増やす（11/14 夕） =================
// 試練1〜伝説：勇者の強さ×1.25（後半ほど効く）。その上に「深淵1・深淵2・魔神」を追加
// 序盤（3回目の襲撃まで）は今までどおり、そのあと6回かけて強さ×1.25まで上がる（始まってすぐ負けないように）
const HARD21 = 1.25, fame0_21 = DIFF15.map(d => d.fame);
let hardMul21 = S => { const i = S.diff || 0; if (i < 2) return 1; const c = (S.contract && S.contract.lv) || 1, n = (S.raidNo || 0) + 10 * (c - 1); return 1 + (HARD21 - 1) * Math.max(0, Math.min(1, (n - 3) / 6)); };
{ const _sr = startRaid9; startRaid9 = function (S) { const i = S.diff || 0, f0 = DIFF15[i].fame; DIFF15[i].fame = +(f0 * hardMul21(S)).toFixed(3); try { return _sr.apply(this, arguments); } finally { DIFF15[i].fame = f0; } }; }
DIFF15.push(
  { name: "深淵1", icon: "🌑", add: 10, party: 2, rate: 22, fame: 5.0, text: "勇者がどんどん強くなる。奥まで使いきらないと止まらない" },
  { name: "深淵2", icon: "🕳", add: 10, party: 2, rate: 30, fame: 5.8, text: "罠・陣形・配合、ぜんぶそろえて五分" },
  { name: "魔神",  icon: "😈", add: 10, party: 3, rate: 40, fame: 6.8, text: "ここまで来た主さまへ。勝てたら本物" });
DIFF15.forEach((d, i) => { if (i >= 2) d.text += `（4回目の襲撃から強くなり、最後は×${(d.fame * HARD21).toFixed(1)}）`; });
// ================= 上納をなくす（11/14）：契約をまたいでもDPはそのまま。魂は契約の報酬だけ =================
tribute16 = S => ({ dp: 0, souls: 0 });
// ================= 魂の倍率＝勇者の強さ（11/15 昼） =================
// 「魂7倍なら相手の強さも7倍でいい」（引き継ぎ魔物と魂の強化で攻略する前提）
// 試練1より上：勇者の強さ倍率を魂の倍率と同じにする。序盤3回の襲撃は今までの強さ、そこから6回かけて魂と同じ倍率まで上がる。
{
  const base22 = DIFF15.map(d => d.fame);
  const k22 = S => { const c = (S.contract && S.contract.lv) || 1, n = (S.raidNo || 0) + 10 * (c - 1); return Math.max(0, Math.min(1, (n - 1) / 8)); };   /* 11/24：2回目の襲撃から8回かけてなだらかに（4回目から6回だと、勇者の伸びと重なって18〜24日目が崖になった） */
  hardMul21 = S => 1;   // 前の×1.25はやめて、下で直接決める
  const _sr22 = startRaid9;
  startRaid9 = function (S) { const i = S.diff || 0, d = DIFF15[i]; if (i < 2) return _sr22.apply(this, arguments);
    const f0 = d.fame; d.fame = +(base22[i] + (d.rate - base22[i]) * k22(S)).toFixed(3); try { return _sr22.apply(this, arguments); } finally { d.fame = f0; } };
  DIFF15.forEach((d, i) => { if (i >= 2) d.text = d.text.replace(/（4回目の襲撃から強くなり、最後は×[\d.]+）/, "") + `（勇者の強さも魂と同じ×${d.rate}。2回目の襲撃から少しずつ上がっていく）`; });
}
