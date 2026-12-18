// ================= proto9：ダンジョンの街づくり（日・施設・襲撃・契約） =================
// 1日の流れ：昼に魔物を部屋（施設）に置く →「次の日へ」で仕事の結果が出る。襲撃の日だけ夜に勇者が来る
const SAVE9 = "chika-proto10-v1";
const AWAY_MS9 = 300000, AWAY_CAP9 = 10;   // 閉じている間は5分で1日（最大10日）
const CONTRACT_LEN9 = 30;
const RAID_DAYS9 = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30];   // 15日目と30日目はボス
// 施設：部屋の種類がそのまま魔物の仕事になる
const FAC9 = {
  gate:  { name: "入口",     icon: "🚪", job: "見張る",   text: "勇者が最初に入ってくる部屋。ここの魔物は最初に戦う" },
  mine:  { name: "鉱脈",     icon: "💎", job: "掘る",     text: "毎日、魔石を掘ってDPにする。奥の層ほどよく掘れる", unlock: 0 },
  bed:   { name: "寝床",     icon: "💤", job: "休む",     text: "ぐっすり休む。倒れた子もすぐ元気になる", unlock: 0 },
  train: { name: "訓練場",   icon: "⚔️", job: "鍛える",   text: "毎日鍛えて経験値がたまる", unlock: 0 },
  watch: { name: "見張り穴", icon: "👁", job: "見張る",   text: "地上を見張る。勇者の顔ぶれや準備が見えるようになる", unlock: 1 },
  nest:  { name: "巣",       icon: "🥚", job: "巣ごもり", text: "2体を住ませると配合できる", unlock: 2 },
};
const FAC9_IDS = ["mine", "bed", "train", "watch", "nest"];
const facOf9 = r => r && r.kind === "den" ? FAC9[r.fac] || FAC9.mine : null;
const facUnlocked9 = (S, k) => (FAC9[k].unlock || 0) <= (S.raidsWon || 0) + (S.contract && S.contract.lv > 1 ? 9 : 0);
const REST9 = 1;
let MINE9 = 16, TRAIN9 = 0.5;   // 襲撃で倒れたら2日休む（寝床ならすぐ戻る）
// 機嫌で仕事の出来が変わる
const moodMul9 = (S, m) => Math.max(0.6, 1 + 0.2 * moodOf(S, m));
// 1日の仕事の見込み
function jobGain9(S, m, i = m.home) {
  const r = S.path[i]; if (!r || r.kind !== "den") return null;
  const mm = Math.max(0.6, 1 + 0.2 * moodAt(S, m.sp, i)), depth = floorOf(S, i);
  if (r.fac === "mine") return { dp: Math.round(MINE9 * (1 + 0.12 * (m.lv - 1)) * mm * (1 + 0.5 * depth) * (r.trait === "ore" ? 1.5 : 1)), xp: Math.max(1, Math.round(expNext5(m) * 0.1)) };
  if (r.fac === "train") return { xp: Math.max(1, Math.round(expNext5(m) * TRAIN9 * mm * (r.trait === "vent" ? 1.25 : 1))) };
  if (r.fac === "watch") return { eye: 1 + Math.floor(m.lv / 5) };
  if (r.fac === "mine" || r.fac === "gate") return { xp: Math.max(1, Math.round(expNext5(m) * 0.1)) };
  return {};
}
function gainXp9(S, m, xp, rep) {
  m.exp += xp;
  while (m.exp >= expNext5(m)) { m.exp -= expNext5(m); m.lv++; rep.lvups.push(m);
    if (m.evos < 2 && m.lv >= EVO_LV5[m.evos]) { const before = { name: monName5(m), hp: monHp5(m), atk: monAtk5(m), evos: m.evos }; m.evos++; rep.evos.push({ m, before }); } }
}
// 見張りの目（地上がどこまで見えるか）
let intel9 = S => S.mons.reduce((a, m) => { const r = S.path[m.home]; return a + (r && r.kind === "den" && r.fac === "watch" && !restLeft9(S, m) ? 1 + Math.floor(m.lv / 5) : 0); }, 0);
const restLeft9 = (S, m) => !m.rest ? 0 : (S.path[m.home] && S.path[m.home].fac === "bed") ? 0 : m.rest;
// 昼の仕事をまとめて片づける
function dayJobs9(S, rep) {
  S.mons.forEach(m => {
    const r = S.path[m.home]; if (!r || r.kind !== "den") return;
    if (m.rest) { if (r.fac === "bed") m.rest = 0; else { m.rest--; rep.resting.push(m); return; } }
    const g = jobGain9(S, m);
    if (g.dp) { S.dp += g.dp; rep.dp += g.dp; rep.mined.push([m, g.dp]); }
    if (g.xp) { gainXp9(S, m, g.xp, rep); if (r.fac === "train") rep.trained.push(m); }
  });
  const base = 15 + 5 * S.floors.length; S.dp += base; rep.dp += base; rep.base = base;
  S.lord.hp = Math.min(lordMax5(S), S.lord.hp + Math.round(lordMax5(S) * 0.2));
}
// 次の襲撃
let raidLevel9 = S => Math.round(1 + RAID_GROW9 * (S.raidNo || 0)) + 10 * ((S.contract || { lv: 1 }).lv - 1);
let RAID_GROW9 = 1.5;
const isBossRaid9 = S => [4, 9].includes((S.raidNo || 0) % 10);
const isRaid9 = S => RAID_DAYS9.includes(S.day);
const nextRaid9 = S => RAID_DAYS9.find(d => d >= S.day) || null;
const daysToRaid9 = S => { const d = nextRaid9(S); return d == null ? null : d - S.day; };
function syncNight9(S) { const lv = raidLevel9(S); if (S.night !== lv) { S.night = lv; S.fc = null; } }
function forecast9(S) { syncNight9(S); const fc = forecast5(S); fc.boss = isBossRaid9(S); prepApply9(S, fc); return fc; }
// ---------- 地上：勇者の準備と対策 ----------
// 勇者はダンジョンのうわさを聞いて、こちらの守りに合わせた仲間を連れてくる
function defenseOf9(S) {
  const c = { undead: 0, tank: 0, heal: 0, rove: 0, sword: 0, hex: 0, n: 0, top: null };
  S.mons.forEach(m => { if (m.home == null) return; c.n++; if (MON[m.sp].fam === "undead") c.undead++; const r = MON[m.sp].role; if (c[r] != null) c[r]++; if (!c.top || monAtk5(m) * monHp5(m) > monAtk5(c.top) * monHp5(c.top)) c.top = m; });
  return c;
}
const BLD9 = { inn: "宿屋", smith: "鍛冶屋", guild: "ギルド", church: "教会", forest: "森" };
function prepApply9(S, fc) {
  if (fc.prep9) return; fc.prep9 = true; fc.events = []; fc.buff = { atk: 1, hp: 1 };
  if ((S.raidNo || 0) < 2) return;   // 最初の2回は様子見
  const d = defenseOf9(S), n = fc.jobs.length;
  const w = { warrior: 2, thief: 1, priest: 1 + d.undead * 0.6, mage: 1 + d.tank * 0.4 + d.heal * 0.5 };
  const tot = Object.values(w).reduce((a, b) => a + b, 0);
  const cap = { priest: n <= 4 ? 1 : 2, mage: n <= 4 ? 1 : 2, thief: 2, warrior: 9 }, got = {};
  fc.jobs = fc.jobs.map(() => { for (let tries = 0; tries < 8; tries++) { let r = Math.random() * tot, k = "warrior"; for (const j in w) { r -= w[j]; if (r <= 0) { k = j; break; } } if ((got[k] || 0) < cap[k]) { got[k] = (got[k] || 0) + 1; return k; } } return "warrior"; });
  const why = d.undead >= 3 && fc.jobs.includes("priest") ? `死霊が多いと聞いて、僧侶を${fc.jobs.filter(j => j === "priest").length}人連れてきた` : d.tank >= 3 && fc.jobs.includes("mage") ? `盾役が固いと聞いて、魔法使いを連れてきた` : d.heal >= 2 && fc.jobs.includes("mage") ? `回復役ごと焼くつもりで、魔法使いを連れてきた` : "";
  if (why) fc.events.push({ t: why, bld: "guild", who: fc.jobs.indexOf(why.includes("僧侶") ? "priest" : "mage") });
  if (d.top) fc.events.push({ t: `うわさ：「${monName5(d.top)}がいるダンジョンらしい」`, bld: "inn", who: 0 });
}
// 襲撃までの毎日、勇者たちは地上で準備する
const PREP9 = [
  { t: "鍛冶屋で武器を新しくした（攻撃+8%）", bld: "smith", f: fc => { fc.buff.atk *= 1.08; } },
  { t: "教会で祝福を受けた（体力+8%）", bld: "church", f: fc => { fc.buff.hp *= 1.08; } },
  { t: "ギルドで仲間をひとり雇った（+1人）", bld: "guild", f: fc => { if (fc.jobs.length < 7 && !fc.hired) { fc.hired = 1; fc.jobs.push(Math.random() < 0.5 ? "warrior" : "thief"); } }, w: 0.6 },
  { t: "森で修行した（レベル+1）", bld: "forest", f: fc => { if (!fc.trained) { fc.trained = 1; fc.lv += 1; } else fc.buff.hp *= 1.04; }, w: 0.8 },
  { t: "酒場で飲みすぎた（なにもしなかった）", bld: "inn", f: () => {}, w: 0.8 },
  { t: "宿屋でぐっすり休んだ", bld: "inn", f: () => {}, w: 0.6 },
];
function prepDay9(S) {
  if (isRaid9(S)) return;   // 襲撃の当日はもう出発している
  const fc = forecast9(S); if (!fc) return;
  if ((S.raidNo || 0) < 2) { fc.events.push({ t: S.day === 1 ? "ダンジョンができたらしい、とうわさになっている" : "宿屋で作戦会議をしている", bld: "inn", who: 0, day: S.day }); return; }
  const tot = PREP9.reduce((a, e) => a + (e.w || 1), 0); let r = Math.random() * tot, ev = PREP9[0];
  for (const e of PREP9) { r -= e.w || 1; if (r <= 0) { ev = e; break; } }
  ev.f(fc); fc.events.push({ t: ev.t, bld: ev.bld, who: Math.floor(Math.random() * fc.jobs.length), day: S.day });
}
// 襲撃の夜
function startRaid9(S, rnd) { forecast9(S); const N = startNight8(S, rnd); prepBuff9(S, N); rivalsJoin9(S, N); return N; }
// ---------- 因縁の勇者：逃げた勇者は名前を覚えていて、また挑んでくる ----------
function rivalsJoin9(S, N) {
  (S.rivals || []).forEach(rv => {
    const h = N.heroes.find(x => x.job === rv.job && !x.rival && !x.boss && !x.hunt74); if (!h) return;   /* 12/3 監査15：討伐の勇者を因縁の名前で上書きしない */
    const k = Math.pow(1.12, rv.times); N.heroes.forEach(o => { if (o !== h && o.name === rv.name) o.name = HERO_NAMES5.find(n => !N.heroes.some(x => x.name === n) && n !== rv.name) || o.name + "Ⅱ"; }); h.name = rv.name; h.rival = rv.times; h.lv += rv.times; h.atk = Math.round(h.atk * k); h.hp = h.max = Math.round(h.max * k);
    say5(N, h.name, rv.times >= 2 ? "今度こそ、ここで終わらせる…！" : "前は逃げたが、今度は違うぞ！", -1);
  });
}
function rivalsAfter9(S, N, out) {
  S.rivals = S.rivals || [];
  N.heroes.forEach(h => {
    if (h.boss) return;
    const rv = S.rivals.find(r => r.name === h.name);
    if (h.st === "escaped") { if (rv) rv.times++; else if (S.rivals.length < 3) S.rivals.push({ name: h.name, job: h.job, times: 1 }); }
    if (h.st === "dead" && rv) { S.rivals = S.rivals.filter(r => r !== rv); const g = 60 * rv.times; S.dp += g; out.dp += g; (out.rivalDown = out.rivalDown || []).push({ name: h.name, times: rv.times, g }); }
  });
}
function prepBuff9(S, N) { const fc = S.fc; if (!fc || !fc.buff) return; N.heroes.forEach(h => { h.atk = Math.round(h.atk * (fc.buff.atk || 1)); h.hp = h.max = Math.round(h.max * (fc.buff.hp || 1)); }); }
function endRaid9(S, N) {
  const out = endNight8(S, N);
  rivalsAfter9(S, N, out);
  S.raidNo = (S.raidNo || 0) + 1;
  N.mons.forEach(bm => { if (bm.down) bm.ref.rest = REST9; });
  if (!out.lordDown) { S.raidsWon = (S.raidsWon || 0) + 1; S.best = S.raidsWon; }
  else { S.best = S.raidsWon || 0; }
  syncNight9(S);
  return out;
}
// ---------- 昼の偵察隊（毎日が戦いでも、夜だけが戦いでもない） ----------
// 襲撃のない日にも、ときどき偵察が1〜2人来る。倒せば次の襲撃は弱点を知らないまま。逃すと対策を強めて来る
const SCOUT9 = 0.3;
function scoutParty9(S, rnd = Math.random) {
  const fc = forecast9(S), lv = Math.max(1, fc.lv - 1), n = (S.raidNo || 0) >= 4 && rnd() < 0.5 ? 2 : 1, out = [];
  for (let i = 0; i < n; i++) { const job = rnd() < 0.6 ? "thief" : "warrior", J = JOB5[job], mul = heroMul5(lv) * (0.9 + rnd() * 0.2) * 0.8;
    const hp = Math.round(J.hp * mul); out.push({ id: i, name: pick(HERO_NAMES5, rnd), job, lv, hp, max: hp, atk: Math.round(J.atk * mul), pos: -1, delay: i * 2, st: "wait", flee: false, stuck: 0, poison: 0, boss: false, greedy: false, coward: true, loot: 0, off: {}, scout: true }); }
  return out;
}
function startScout9(S, rnd) { const N = startNight8(S, rnd); N.heroes = scoutParty9(S, rnd); N.scout = true; return N; }
function endScout9(S, N) {
  const out = { scout: true, kills: N.kills.length, escaped: N.heroes.filter(h => h.st === "escaped" || h.st === "in" || h.st === "wait").length, dp: N.dp, lvups: [], evos: [], lordDown: N.lord.down };
  S.dp += N.dp; S.lord.hp = Math.max(0, N.lord.hp);
  N.mons.forEach(bm => { if (bm.xp) { const r = { lvups: out.lvups, evos: out.evos }; gainXp9(S, bm.ref, Math.round(bm.xp * XP_RATE7), r); } if (bm.down) bm.ref.rest = REST9; });
  const fc = forecast9(S);
  if (out.escaped) { fc.buff.atk *= 1.1; fc.events.push({ t: "偵察が戻ってきて、ダンジョンの様子を話した（攻撃+10%）", bld: "guild", who: 0, day: S.day }); }
  else fc.events.push({ t: "偵察が帰ってこなかった…（様子が分からない）", bld: "inn", who: 0, day: S.day });
  if (N.lord.down) { S.ended = true; }
  return out;
}
// 1日を終える（襲撃の日は夜の戦いのあとに呼ぶ）
function newRep9() { return { day: 0, dp: 0, base: 0, mined: [], trained: [], resting: [], lvups: [], evos: [], hatched: [], raid: null, unlocked: [] }; }
function finishDay9(S, rep) {
  rep.day = S.day;
  if (!rep.raid) prepDay9(S);
  const before = FAC9_IDS.filter(k => facUnlocked9(S, k));
  S.day++;
  shop5(S); S.rerolls = 0;
  FAC9_IDS.filter(k => facUnlocked9(S, k) && !before.includes(k)).forEach(k => rep.unlocked.push(k));
  if (S.day > CONTRACT_LEN9 && !S.ended) S.contractDone = true;
  S.scoutDay = !isRaid9(S) && (S.raidsWon || 0) >= 1 && Math.random() < SCOUT9 ? S.day : 0;
  S.report = { night: rep.day, room: rep.room || [] };
  return rep;
}
// 昼→（襲撃）→朝 をまとめて一気に回す（留守中・シミュ用）
function runDay9(S, rnd = Math.random) {
  const rep = newRep9();
  dayJobs9(S, rep);
  if (isRaid9(S)) { const N = startRaid9(S, rnd); while (!N.done) stepNight5(S, N); rep.raid = endRaid9(S, N); rep.lvups.push(...rep.raid.lvups); rep.evos.push(...rep.raid.evos); rep.room = rep.raid.room; }
  else { if (S.scoutDay === S.day) { const N = startScout9(S, rnd); while (!N.done) stepNight5(S, N); rep.scout = endScout9(S, N); rep.lvups.push(...rep.scout.lvups); } rep.room = morning7(S, rnd); }
  return finishDay9(S, rep);
}
function awayRun9(S, ms) {
  const n = Math.min(AWAY_CAP9, Math.floor(ms / AWAY_MS9));
  const r = { days: 0, from: S.day, dp: 0, raids: [], lvups: [], evos: [], hatched: [], lordDown: false, ms };
  for (let k = 0; k < n && !S.ended && !S.contractDone; k++) {
    const rep = runDay9(S); r.days++; r.dp += rep.dp + (rep.raid ? rep.raid.dp : 0); r.lvups.push(...rep.lvups); r.evos.push(...rep.evos);
    if (rep.raid) { r.raids.push({ day: rep.day, kills: rep.raid.kills, escaped: rep.raid.escaped, down: rep.raid.lordDown }); if (rep.raid.lordDown) { r.lordDown = true; break; } }
  }
  return r;
}
// ---------- 新しいゲーム・掘る・改装 ----------
function newRun9(meta) {
  const S = newRun8(meta);
  S.day = 1; S.contract = { lv: 1 }; S.raidNo = 0; S.raidsWon = 0; S.best = 0; S.seed = 1 + Math.floor(Math.random() * 99999);
  S.path[0].fac = "gate"; S.path[1].fac = "mine";
  S.mons.forEach((m, k) => { m.home = k === 1 ? 1 : 0; });
  S.mons[2].home = 1;
  ensureRoom7(S); syncNight9(S);
  return S;
}
function dig9(S, theme, fac) {
  const li = lordIdx(S);
  if (!dig7(S, theme, randTrait())) return false;
  S.path[li].fac = FAC9[fac] ? fac : "mine";
  ensureRoom7(S); return true;
}
const REFIT_COST9 = 50;
function refit9(S, i, fac) { const r = S.path[i]; if (!r || r.kind !== "den" || i === 0 || r.fac === fac || !facUnlocked9(S, fac) || S.dp < REFIT_COST9) return false; S.dp -= REFIT_COST9; r.fac = fac; ensureRoom7(S); return true; }
// 部屋に入れる（満室なら入れない）
function placeIn9(S, m, i) { const r = S.path[i]; if (!r || r.kind !== "den") return false; if (m.home === i) return true; if (residents5(S, i).length >= capOfSlot7(S, i)) return false; m.home = i; return true; }
// 買った子の行き先：空きのある部屋で、機嫌がいちばんよくなる所（同じなら鉱脈）
function bestRoom9(S, sp) {
  let best = null, bv = -99;
  S.path.forEach((r, i) => { if (r.kind !== "den" || residents5(S, i).length >= capOfSlot7(S, i)) return; const v = moodAt(S, sp, i) * 10 + (r.fac === "mine" ? 2 : r.fac === "gate" ? 1 : 0); if (v > bv) { bv = v; best = i; } });
  return best;
}
// 契約を終えて次へ（ダンジョンはそのまま、勇者が強くなる）
function nextContract9(S) {
  const M = metaOf8(S), bonus = 10 + 10 * S.contract.lv; M.souls += bonus;
  S.contract.lv++; S.day = 1; S.raidNo = 0; S.contractDone = false; syncNight9(S);
  return bonus;
}
