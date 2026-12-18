// ================= proto16：DPのやりくり =================
// 1) 食費：魔物は毎朝DPを食べる（Lvと格で増える）。払えないと腹ぺこで、次の日の仕事が6割に
// 2) 餌場：えさ作りの子がいる部屋1つにつき、ダンジョン全体の食費が下がる（★で効きが増える）
// 3) 施設の強化 ★1→★3：DPの使い道。採掘・訓練・見張り・狙撃・仕掛け・餌場・寝床・扉
// 4) 同じ部屋で掘る子が多いと、鉱脈の取り合いになる（2体目80%・3体目60%・4体目45%）
// 5) 深さとLvで採掘が伸びすぎないように
// 6) 契約達成：あまったDPを魔王さまに上納 → 魂になる
const FOOD16 = m => Math.round(2 + m.lv * 0.35 + (MON[m.sp].rank || 0) * 3);
const UP16 = ["mine", "train", "bed", "watch", "snipe", "trapw", "cook", "door"];
const UPCOST16 = [0, 0, 150, 400];   // ★2・★3へ
const flv16 = (r, k) => (r && r.flv && r.flv[k]) || 1;
const UPTEXT16 = {
  mine: "掘れる量 +40%", train: "経験 +40%", bed: "夜の体力 +10%（ここに住む子）", watch: "見える範囲 +1",
  snipe: "撃つ子の攻撃 +25%", trapw: "罠の威力 +30%", cook: "食費の割引が大きくなる", door: "扉が60%かたい",
};
function upgradeFac16(S, i, k) {
  const r = S.path[i]; if (!r || !hasFac12(r, k) || !UP16.includes(k)) return false;
  const lv = flv16(r, k); if (lv >= 3) return false; const c = UPCOST16[lv + 1]; if (S.dp < c) return false;
  S.dp -= c; r.flv = r.flv || {}; r.flv[k] = lv + 1; return true;
}
// 外したら★も戻る
{ const _rf = removeFac12; removeFac12 = function (S, i, k) { const ok = _rf(S, i, k); if (ok && S.path[i].flv) delete S.path[i].flv[k]; return ok; }; }
// 餌場の割引
function foodCut16(S) {
  let c = 0;
  S.path.forEach((r, i) => { if (!hasFac12(r, "cook")) return; if (S.mons.some(m => m.home === i && !restLeft9(S, m) && jobOf12(S, m) === "cook")) c += 0.12 + 0.06 * (flv16(r, "cook") - 1); });
  return Math.min(0.5, c);
}
function food16(S) { const raw = S.mons.reduce((a, m) => a + FOOD16(m) * (m.home == null ? 0.5 : 1), 0), c = (S.contract && S.contract.lv) || 1; return Math.round(raw * (1 - foodCut16(S)) * (1 + 0.3 * (c - 1))); }
// 採掘・訓練の量（最後に掛ける）
{ const _jg = jobGain9; jobGain9 = function (S, m, i = m.home) {
  const g = _jg(S, m, i); if (!g) return g; const r = S.path[i]; if (!r) return g;
  const job = i === m.home ? jobOf12(S, m) : autoJob12(S, m, r), depth = floorOf(S, i), hun = S.hungry ? 0.6 : 1;
  if (g.dp) {
    let mul = (1 + 0.25 * depth) / (1 + 0.5 * depth) * (1 + 0.08 * (m.lv - 1)) / (1 + 0.12 * (m.lv - 1)) * (1 + 0.4 * (flv16(r, "mine") - 1));
    // 鉱脈の取り合い：同じ部屋で掘る子の何番目か
    const miners = S.mons.filter(o => o.home === i && !restLeft9(S, o) && jobOf12(S, o) === "mine").sort((a, b) => b.lv - a.lv || a.id - b.id), k = Math.max(0, miners.indexOf(m));
    mul *= [1, 0.8, 0.6, 0.45][Math.min(3, k)];
    g.dp = Math.max(1, Math.round(g.dp * mul * hun));
  }
  if (g.xp) g.xp = Math.max(1, Math.round(g.xp * (job === "train" ? 1 + 0.4 * (flv16(r, "train") - 1) : 1) * hun));
  return g;
}; }
// 毎朝：食費を払う
{ const _dj = dayJobs9; dayJobs9 = function (S, rep) {
  _dj(S, rep);
  const f = food16(S);
  if (S.dp >= f) { S.dp -= f; S.hungry = false; rep.food = (rep.food || 0) + f; }
  else { rep.food = (rep.food || 0) + S.dp; S.dp = 0; S.hungry = true; rep.hungry = true; }
}; }
// 見張り★
intel9 = (prev => S => prev(S) + watchers12(S).reduce((a, m) => a + flv16(S.path[m.home], "watch") - 1, 0))(intel9);
// 罠★
trapPow10 = (prev => function (S, N, i) { return Math.round(prev(S, N, i) * (1 + 0.3 * (flv16(S.path[i], "trapw") - 1))); })(trapPow10);
// 夜：狙撃★・寝床★・扉★
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N);
  S.path.forEach((r, i) => {
    if (r.kind !== "den") return;
    const res = N.mons.filter(b => b.home === i);
    const sl = flv16(r, "snipe"); if (sl > 1) res.forEach(b => { if (b.job === "snipe") b.atk = Math.round(b.atk * (1 + 0.25 * (sl - 1))); });
    const bl = hasFac12(r, "bed") ? flv16(r, "bed") : 1; if (bl > 1) res.forEach(b => { b.max = Math.round(b.max * (1 + 0.1 * (bl - 1))); b.hp = Math.round(b.hp * (1 + 0.1 * (bl - 1))); });
    if (N.doorHp && N.doorHp[i]) N.doorHp[i] = Math.round(N.doorHp[i] * (1 + 0.6 * (flv16(r, "door") - 1)));
  });
}; }
// 1日の収支（上のバー）
income15 = (prev => S => prev(S) - food16(S))(income15);
// 契約達成：あまったDPを上納（300は手元に残す）
const TRIBUTE_KEEP16 = 300, TRIBUTE_RATE16 = 400;
let tribute16 = S => { const extra = Math.max(0, S.dp - TRIBUTE_KEEP16); return { dp: extra, souls: soulsRate15(S, Math.floor(extra / TRIBUTE_RATE16)) }; };
{ const _nc = nextContract9; nextContract9 = function (S) {
  const t = tribute16(S); S.dp -= t.dp; metaOf8(S).souls += t.souls; S.lastTribute16 = t;
  return _nc(S) + t.souls;
}; }
// ---------- 魔王さまの指令：襲撃ごとに1つ。達成するとDP ----------
const ORD16 = {
  noesc:   { name: "ひとりも逃がすな", ok: (r, N) => r.win && !r.esc },
  nolost:  { name: "魔物を1体も倒されるな", ok: (r, N) => r.win && !r.lost },
  gate:    { name: "入口の部屋で全員止めろ", ok: (r, N) => r.win && N.heroes.every(h => (h.maxPos || 0) === 0) },
  nosteal: { name: "魔石を盗ませるな", ok: (r, N) => r.win && !N.stolen, need: N => N.heroes.some(h => h.job === "thief") },
  fast:    { name: "すばやく片づけろ（夜の時間が半分のうちに・逃がさず）", ok: (r, N) => r.win && !r.esc && N.t <= 30 },
};
startRaid9 = (prev => function (S, rnd) {
  const N = prev(S, rnd); if (!N || N.scout) return N;
  const ks = Object.keys(ORD16).filter(k => !ORD16[k].need || ORD16[k].need(N));
  const k = ks[(S.raidNo * 7 + S.day * 3 + (S.contract ? S.contract.lv : 1)) % ks.length];
  N.order16 = { k, name: ORD16[k].name, reward: Math.round((80 + 35 * (S.raidNo || 0)) * (1 + 0.5 * ((S.contract ? S.contract.lv : 1) - 1))) };
  return N;
})(startRaid9);
raidResult15 = (prev => function (S, N) {
  const r = prev(S, N); const o = N.order16; if (!o) return r;
  const ok = ORD16[o.k].ok(r, N); if (ok) { S.dp += o.reward; stats15(S).orders = (stats15(S).orders || 0) + 1; }
  r.order = { ...o, ok }; return r;
})(raidResult15);
// 朝のやること：お金まわり
todo13 = (prev => function (S) {
  const out = prev(S), inc = income15(S);
  if (inc < 0) { const mi = S.path.findIndex(r => r.kind === "den" && hasFac12(r, "mine")); out.unshift(mi >= 0 ? { t: `1日の収支がマイナス（${inc}DP）。掘る子をふやそう`, a: "openroomm", v: mi, b: "採掘場へ" } : { t: `1日の収支がマイナス（${inc}DP）。採掘場のある部屋を作ろう`, a: "dig", b: "掘る" }); }
  const up = S.path.map((r, i) => i).find(i => hasFac12(S.path[i], "mine") && flv16(S.path[i], "mine") < 3 && S.dp >= UPCOST16[flv16(S.path[i], "mine") + 1] + 200);
  if (up != null && out.length < 4) out.push({ t: `DPに余裕がある。⛏採掘場を強化できる（${roomTitle(S, up)}）`, a: "openroom", v: up, b: "開く" });
  return out;
})(todo13);
// 🛡守る方針：構えて受ける（受けるダメージ -15%）。稼ぐのをやめるだけの価値をつける
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { const r = S.path[b.home]; if (r && r.pol === "guard") b.fx.taken = (b.fx.taken || 1) * 0.85; }); }; }
