// ================= proto15：難易度（やり込み） =================
// 契約を達成すると次の難易度が開く。難しいほど勇者が強く・多く、魂がたくさんもらえる
const DIFF15 = [
  { name: "ふつう",     icon: "🗡", add: 0,  party: 0, rate: 1,  text: "はじめての主さまに" },
  { name: "むずかしい", icon: "⚔️", add: 3,  party: 0, rate: 2,  text: "勇者が少し強い。準備もしっかりしてくる" },
  { name: "試練1",     icon: "🩸", add: 7, party: 1, rate: 4,  text: "勇者がひとり多い。長い通路と罠がないと押し切られる" },
  { name: "試練2",     icon: "💀", add: 9, party: 1, rate: 7,  text: "配合を重ねた魔物でないと止められない" },
  { name: "試練3",     icon: "🔥", add: 11, party: 2, rate: 11, text: "勇者がふたり多い。部屋の方針と施設の組み合わせが試される" },
  { name: "伝説",      icon: "👑", add: 14, party: 2, rate: 16, text: "伝説の勇者たちが、本気であなたを倒しに来る" },
];
const diffOf15 = S => DIFF15[S.diff || 0];
const diffMax15 = S => metaOf8(S).diffMax || 0;
// 最初の襲撃はやさしく、4回目までに本来の強さへ
const ramp15 = S => Math.min(1, 0.1 + 0.1 * (S.raidNo || 0) + ((S.contract && S.contract.lv) > 1 ? 1 : 0));
{ const _rl = raidLevel9; raidLevel9 = S => _rl(S) + Math.round(diffOf15(S).add * ramp15(S)); }
{ const _ps = partySize5; partySize5 = S => Math.min(8, _ps(S) + ((S.raidNo || 0) >= 4 ? diffOf15(S).party : 0)); }
// 契約を達成したら：次の難易度が開く・魂に倍率
{ const _nc = nextContract9; nextContract9 = function (S) {
  const M = metaOf8(S), before = M.souls; const r = _nc(S); const got = M.souls - before;
  if (got > 0) M.souls += Math.round(got * (diffOf15(S).rate - 1));
  M.diffMax = Math.max(M.diffMax || 0, Math.min(DIFF15.length - 1, (S.diff || 0) + 1));
  return r; }; }
const soulsRate15 = (S, n) => Math.round(n * diffOf15(S).rate);
const freshRun15 = S => S.day <= 1 && !S.raidsWon && ((S.contract && S.contract.lv) || 1) <= 1;
function setDiff15(S, i) { if (i > diffMax15(S) || !freshRun15(S)) return false; S.diff = i; S.fc = null; syncNight9(S); return true; }

// 1日の収入の見込み（上のバーに出す）
function income15(S) { let t = 15 + 5 * S.floors.length; S.mons.forEach(m => { if (m.home == null || restLeft9(S, m)) return; const g = jobGain9(S, m); if (g && g.dp) t += g.dp; }); return t; }

// 勇者のねらい（Slay the Spire の「敵の意図」のように、来る前に分かる）
function heroIntent15(S, job, boss) {
  if (boss) return "主の首をねらう。まっすぐ奥へ";
  const hasMine = S.path.some(r => hasFac12(r, "mine"));
  return { thief: hasMine ? "採掘場の魔石を盗む。罠を外す" : "罠を外して先へ進む", priest: "仲間を回復する。死霊に強い", mage: "部屋ごと焼く。菌・虫に強い", warrior: "前に出て斬る。打たれ強い", hunter: "迷わない。待ち伏せを見抜き、通路から撃つ", knight: "主の首をねらう" }[job] || "奥へ進む";
}
// 戦いのあとのまとめ（MVP）
function raidResult15(S, N) {
  const kills = N.heroes.filter(h => h.st === "dead").length, esc = N.heroes.filter(h => h.st === "escaped" || h.st === "in" || h.st === "wait").length;
  const mvp = N.mons.slice().sort((a, b) => (b.kills || 0) - (a.kills || 0) || b.xp - a.xp)[0];
  const lost = N.mons.filter(m => m.down).length;
  return { win: !N.lord.down, kills, esc, lost, total: N.heroes.length, mvp: mvp && (mvp.kills || mvp.xp) ? { sp: mvp.ref.sp, evos: mvp.ref.evos, nick: mvp.ref.nick, kills: mvp.kills || 0 } : null, ticks: N.t };
}
// ---------- 記録と実績（やり込み） ----------
const ACH15 = [
  ["k10", "十人斬り", "勇者を10人倒す", s => s.kills >= 10, 3], ["k100", "百人斬り", "勇者を100人倒す", s => s.kills >= 100, 8], ["k500", "勇者の墓場", "勇者を500人倒す", s => s.kills >= 500, 20],
  ["c1", "契約達成", "30日の契約を守りきる", s => s.contracts >= 1, 5], ["c3", "老舗の迷宮", "契約を3回達成", s => s.contracts >= 3, 12], ["c10", "千年王国", "契約を10回達成", s => s.contracts >= 10, 40],
  ["b1", "はじめての配合", "配合を1回", s => s.breeds >= 1, 2], ["b20", "配合マニア", "配合を20回", s => s.breeds >= 20, 10],
  ["d10", "図鑑10", "魔物を10種見つける", (s, S) => dexAll15(S) >= 10, 4], ["d25", "図鑑25", "魔物を25種見つける", (s, S) => dexAll15(S) >= 25, 12], ["dall", "迷宮の博物誌", "魔物を全種見つける", (s, S) => dexAll15(S) >= MON_IDS.length, 50],
  ["p1", "全員撃破", "ひとりも逃がさずに襲撃をしのぐ", s => s.perfect >= 1, 3], ["p10", "鉄壁", "全員撃破を10回", s => s.perfect >= 10, 15],
  ["diff1", "むずかしいを越えて", "むずかしいで契約達成", (s, S) => (metaOf8(S).diffMax || 0) >= 2, 10], ["diff3", "試練の主", "試練2で契約達成", (s, S) => (metaOf8(S).diffMax || 0) >= 4, 30],
  ["lvl20", "古参の魔物", "Lv20の魔物を育てる", s => s.maxLv >= 20, 8], ["boss", "聖騎士殺し", "ボスの聖騎士を倒す", s => s.bossKills >= 1, 6],
];
const stats15 = S => { const M = metaOf8(S); M.stats = M.stats || { kills: 0, contracts: 0, breeds: 0, perfect: 0, maxLv: 1, bossKills: 0, raids: 0 }; M.ach = M.ach || {}; return M.stats; };
const dexAll15 = S => new Set([...(metaOf8(S).dex || []), ...(S.dex || [])]).size;
function checkAch15(S) { const st = stats15(S), M = metaOf8(S), got = []; ACH15.forEach(([id, name, text, f, souls]) => { if (!M.ach[id] && f(st, S)) { M.ach[id] = 1; M.souls += souls; got.push({ name, souls }); } }); return got; }
// 記録をつける
{ const _er = endRaid9; endRaid9 = function (S, N) { const st = stats15(S); const k = N.heroes.filter(h => h.st === "dead"); st.kills += k.length; st.bossKills += k.filter(h => h.boss).length; st.raids++; if (k.length === N.heroes.length && !N.lord.down) st.perfect++; const out = _er(S, N); S.mons.forEach(m => { st.maxLv = Math.max(st.maxLv, m.lv); }); out.ach = checkAch15(S); return out; }; }
{ const _br = breed5; breed5 = function (S, a, b) { const r = _br(S, a, b); if (r) { stats15(S).breeds++; r.ach = checkAch15(S); } return r; }; }
{ const _nc2 = nextContract9; nextContract9 = function (S) { stats15(S).contracts++; const r = _nc2(S); checkAch15(S); return r; }; }
