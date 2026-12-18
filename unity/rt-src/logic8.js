// ================= proto8：放置・留守・転生 =================
const SAVE8 = "chika-proto8-v1";
const DAY_MS8 = 30000;     // 昼の長さ（これが過ぎると勝手に夜）
const AWAY_MS8 = 180000;   // 留守中は3分で1夜すすむ
const AWAY_CAP8 = 20;      // 留守中にすすむ夜の上限
// 魔王の書：魂で買う永続強化（転生しても残る）
const BOOK8 = {
  dp:    { name: "蓄えの術", icon: "💰", base: 3, text: lv => `最初のDP +${lv * 100}` },
  daily: { name: "魔脈",     icon: "🌙", base: 4, text: lv => `毎朝のDP +${lv * 15}%` },
  atk:   { name: "牙の書",   icon: "⚔️", base: 5, text: lv => `魔物の攻撃 +${lv * 8}%` },
  hp:    { name: "鱗の書",   icon: "🛡️", base: 5, text: lv => `魔物の体力 +${lv * 8}%` },
  xp:    { name: "教えの書", icon: "📈", base: 4, text: lv => `経験値 +${lv * 15}%` },
  lord:  { name: "王の血",   icon: "👑", base: 6, text: lv => `主のLv +${lv}` },
};
const BOOK8_IDS = Object.keys(BOOK8);
// 牙・鱗の書の倍率（いまのSから）。カードの数字にそのまま出る
function bookMul23(k) { try { return 1 + 0.08 * bookLv8(S, k); } catch (e) { return 1; } }
function metaOf8(S) { S.meta = S.meta || { souls: 0, book: {}, runs: 0, bestNight: 0, dex: [] }; S.meta.book = S.meta.book || {}; return S.meta; }
const bookLv8 = (S, k) => metaOf8(S).book[k] || 0;
const bookCost8 = (S, k) => Math.round(BOOK8[k].base * Math.pow(1.7, bookLv8(S, k)));
// 守りきった夜の数で魂が決まる（後半ほど一気に増える）
// 途中で自分から転生したとき（契約を達成していない・負けてもいない）は1/4（すぐ転生して魂を稼ぐのを防ぐ）
const soulsFor8 = S => { const n = Math.max(0, S.ended ? S.best : S.night - 1); return Math.floor(n * (n + 1) / 4 * (S.ended || S.contractDone ? 1 : 0.25) * (1 + (typeof kkFx25 === "function" ? kkFx25(S, "soul") : 0))); };
function newRun8(meta, rnd = Math.random) {
  const S = newRun7(rnd);
  S.meta = meta || null; metaOf8(S);
  S.dp += 100 * bookLv8(S, "dp");
  for (let i = 0; i < bookLv8(S, "lord"); i++) { S.lord.lv++; S.lord.hp += 80; }
  (S.meta.dex || []).forEach(sp => { if (!S.dex.includes(sp)) S.dex.push(sp); });
  return S;
}
function rebirth8(S) {
  const M = metaOf8(S), got = soulsFor8(S);
  M.souls += got; M.runs++; M.bestNight = Math.max(M.bestNight, S.ended ? S.best : S.night - 1);
  M.dex = [...new Set((M.dex || []).concat(S.dex))];
  const T = newRun8(M); T.tut = S.tut; T.lastSouls = got;
  return T;
}
function buyBook8(S, k) {
  const M = metaOf8(S), c = bookCost8(S, k); if (M.souls < c) return false;
  M.souls -= c; M.book[k] = (M.book[k] || 0) + 1;
  if (k === "lord") { S.lord.lv++; S.lord.hp += 80; }
  if (k === "dp") S.dp += 100;
  return true;
}
function startNight8(S, rnd) {
  const N = startNight7(S, rnd), a = 1, h = 1;   // 牙・鱗の書は monAtk5/monHp5 に入れた（カードの数字にも出る）
  N.mons.forEach(bm => { const r = bm.hp / bm.max; bm.atk = Math.round(bm.atk * a); bm.max = Math.round(bm.max * h); bm.hp = Math.max(1, Math.round(bm.max * r)); });
  return N;
}
function endNight8(S, N) {
  // 奥で倒した勇者ほどDPを多く落とす
  N.heroes.forEach(h => { if (h.st === "dead" && S.path[h.pos]) { const d = floorOf(S, h.pos); if (d) N.dp += Math.round((45 + 12 * h.lv) * (h.boss ? 5 : 1) * DEPTH_DP7 * d); } });
  const x = 1 + 0.15 * bookLv8(S, "xp"); N.mons.forEach(bm => { bm.xp = Math.round(bm.xp * x); });
  const out = endNight7(S, N), extra = Math.round(out.daily * 0.15 * bookLv8(S, "daily"));
  S.dp += extra; out.dp += extra; out.daily += extra;
  if (S.history.length > 40) S.history = S.history.slice(-40);
  if (S.roomLog && S.roomLog.length > 60) S.roomLog = S.roomLog.slice(-60);
  return out;
}
// 留守のあいだ：夜をまとめて回す
function awayRun8(S, ms) {
  const n = Math.min(AWAY_CAP8, Math.floor(ms / AWAY_MS8));
  const rep = { nights: 0, from: S.night, kills: 0, escaped: 0, dp: 0, lvups: [], evos: [], hatched: [], lordDown: false, ms };
  for (let k = 0; k < n && !S.ended; k++) {
    const N = startNight8(S); while (!N.done) stepNight5(S, N);
    const o = endNight8(S, N);
    rep.nights++; rep.kills += o.kills; rep.escaped += o.escaped; rep.dp += o.dp; rep.lvups.push(...o.lvups); rep.evos.push(...o.evos); rep.hatched.push(...o.hatched);
    if (o.lordDown) { rep.lordDown = true; break; }
  }
  return rep;
}
// 大きい数字を短く
const fmt8 = n => n < 10000 ? String(Math.round(n)) : n < 1e8 ? (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + "万" : (n / 1e8).toFixed(1) + "億";
// ================= 体験モード：10層・ほぼ最強の布陣で40夜目から =================
const SHOW8 = {
  themes: ["soil", "tomb", "damp", "lava", "fungal", "crystal", "tomb", "lava", "crystal", "fungal"],
  traits: ["entrance", "pillars", "spring", "ore", "vent", "crystal", "pillars", "lake", "spring", "altar", "pillars", "lake", "vent", "crystal", "pillars", "spring", "ore", "crystal", "pillars", "vent"],
  roles: ["none", "watch", "bed", "watch", "train", "watch", "bed", "watch", "watch", "watch"],
  slots: [["tank"], ["sword", "rove", "bow"], ["sword", "rove", "bow"], ["heal", "hex", "gold", "trap"]],
};
function showcase8(night = 40, lvBase = 5, lvStep = 3) {
  const meta = { souls: 0, book: { atk: 6, hp: 6, xp: 3, daily: 4, dp: 3, lord: 4 }, runs: 3, bestNight: night - 1, dex: [] };
  const S = newRun8(meta);
  S.floors = SHOW8.themes.map((t, f) => ({ theme: t, role: SHOW8.roles[f] }));
  S.path = []; let k = 0;
  SHOW8.themes.forEach((t, f) => { for (let n = 0; n < 2; n++) S.path.push({ kind: "den", f, traps: [], role: SHOW8.roles[f], furn: [], marks: [], nest: 0, stay: {}, trait: SHOW8.traits[k++] }); });
  S.path.push({ kind: "lord", f: SHOW8.themes.length - 1, traps: [] });
  S.mons = [];
  const pw = sp => MON[sp].hp * MON[sp].atk;
  SHOW8.themes.forEach((t, f) => {
    const used = new Set(), lv = lvBase + lvStep * f;
    SHOW8.slots.forEach(roles => {
      const cand = MON_IDS.filter(sp => roles.includes(MON[sp].role) && !used.has(sp)).sort((a, b) => moodTheme7(b, t) - moodTheme7(a, t) || pw(b) - pw(a));
      const sp = cand[0] || MON_IDS.filter(x => !used.has(x)).sort((a, b) => pw(b) - pw(a))[0]; used.add(sp);
      const m = newMon5(sp, lv, Math.floor(f / 3)); m.evos = lv >= EVO_LV5[1] ? 2 : lv >= EVO_LV5[0] ? 1 : 0;
      S.mons.push(m); assignFloor7(S, m, f);
      if (!S.dex.includes(sp)) S.dex.push(sp);
    });
  });
  S.lord.lv = 8 + bookLv8(S, "lord"); S.lord.hp = lordMax5(S);
  S.night = night; S.best = night - 1; S.dp = 20000; S.cleared = true; S.fc = null; S.digOpts = null; S.tut = 99; S.showcase = true;
  ensureRoom7(S); shop5(S);
  return S;
}
