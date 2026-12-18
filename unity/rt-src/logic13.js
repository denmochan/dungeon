// ================= proto13：管理を楽にする =================
// 1) 部屋の方針：⛏稼ぐ／🛡守る／📚育てる／🪄おまかせ。1部屋に1つ決めるだけで、住む子の仕事と、おまかせ配置の向きが決まる
// 2) 全体おまかせ：ダンジョン全員を一度に並べ直す（🔒固定した子は動かさない）。ひとつ前に戻せる
// 3) 朝のやること：困っていることを短く出して、ボタン1つで直せる
// 4) 掘るときの型：稼ぐ部屋・守る部屋・育てる部屋を、施設つきで一度に掘る
const POL13 = {
  earn:  { icon: "⛏", name: "稼ぐ", text: "みんな採掘場で掘る。掘るのが得意な子が集まる" },
  guard: { icon: "🛡", name: "守る", text: "働かずに構える（最初の一撃+20%・受けるダメージ-15%）。強い子が集まる。見張り台があれば1体だけ見張る" },
  grow:  { icon: "📚", name: "育てる", text: "みんな訓練台で鍛える。レベルの低い子が集まる" },
};
const polOf13 = r => r && r.kind === "den" ? r.pol || null : null;
// 部屋の方針で仕事が決まる（自分で選んだ仕事 m.job が先）
{ const _aj = autoJob12; autoJob12 = function (S, m, r) {
  const p = polOf13(r), F = facsOf12(r);
  if (restLeft9(S, m) && F.includes("bed")) return "bed";
  if (p === "earn" && F.includes("mine")) return "mine";
  if (p === "grow" && F.includes("train")) return "train";
  if (p === "guard") { if (F.includes("watch") && !S.mons.some(o => o !== m && o.home === m.home && o.id < m.id && !o.job && !restLeft9(S, o))) return "watch"; return null; }
  return _aj(S, m, r);
}; }
// 強さのめやす
const power13 = m => { try { return monAtk5(m) * 2 + monHp5(m) * 0.3; } catch (e) { return MON[m.sp] ? MON[m.sp].atk * 2 + MON[m.sp].hp * 0.3 : 0; } };
// おまかせ配置の点数：部屋の方針に合う子ほど高い
{ const _ps = placeScore11; placeScore11 = function (S, m, i) { const rj = ((((m.id || 0) * 2654435761 + i * 40503) >>> 0) % 1000) / 1000, Math = Object.assign(Object.create(globalThis.Math), { random: () => rj });
  const r = S.path[i]; if (!r || r.kind !== "den" || residents5(S, i).length >= capOfSlot7(S, i)) return null;
  const p = polOf13(r), mine = mineApt11(m), front = 1 - i / Math.max(1, S.path.length);
  if (p === "earn") return 6 + mine * 12 + Math.random();
  if (p === "guard") return 4 + power13(m) / 40 + front * 2 - mine * 6 + Math.random() * 0.5;
  if (p === "grow") return 3 + Math.max(0, 15 - m.lv) / 3 - mine * 4 + Math.random() * 0.5;
  if (hasFac12(r, "mine") && mine > 0) return 10 + mine * 10;
  if (mine > 0) return 0.5;
  return 2 + front + Math.random();
}; }
// 全体おまかせ：固定した子以外を、強い順・得意順に並べ直す
function rebalance13(S) {
  S.undo13 = S.mons.map(m => [m.id, m.home, m.job]);
  const free = S.mons.filter(m => !m.lock && !restLeft9(S, m));
  free.forEach(m => { m.home = null; m.job = null; });
  // 掘る子 → 稼ぐ部屋／採掘場、強い子 → 守る部屋（入口に近い順）、弱い子 → 育てる部屋、残り → 空いている所
  const order = free.slice().sort((a, b) => mineApt11(b) - mineApt11(a) || power13(b) - power13(a));
  order.forEach(m => { const b = bestRoom9(S, m.sp, m); if (b != null) m.home = b; });
  return free.length;
}
function undo13(S) { if (!S.undo13) return false; S.undo13.forEach(([id, h, j]) => { const m = S.mons.find(o => o.id === id); if (m) { m.home = h; m.job = j; } }); S.undo13 = null; return true; }
// 掘るときの型（施設を一度に）
const TPL13 = {
  earn:  { name: "⛏ 稼ぐ部屋", facs: ["mine", "bed"], pol: "earn" },
  guard: { name: "🛡 守る部屋", facs: ["watch", "snipe"], pol: "guard" },
  grow:  { name: "📚 育てる部屋", facs: ["train"], pol: "grow" },
  free:  { name: "🔧 自分で決める", facs: [], pol: null },
};
const CORR_DIG13 = [0, 0, 60, 150];
const tplCost13 = (S, k, corr = 1) => digCost7(S) + (CORR_DIG13[corr] || 0) + Math.max(0, (TPL13[k].facs.filter(f => f === "alcove" || facUnlocked9(S, f)).length - 1)) * FAC_COST12;
function digTpl13(S, k, corr) {
  const T = TPL13[k]; const fs = T.facs.filter(f => f === "alcove" || facUnlocked9(S, f));
  if (S.dp < tplCost13(S, k, corr || 1)) return false; S.dp -= CORR_DIG13[corr || 1] || 0;
  const nf = needNewFloor(S), ch = digChoices7(S);
  if (!dig9(S, nf ? ch[Math.floor(Math.random() * ch.length)] : null, fs[0] || "none", corr)) return false;
  const i = lordIdx(S) - 1, r = S.path[i];
  fs.slice(1).forEach(f => { if (S.dp >= FAC_COST12 && !hasFac12(r, f)) { S.dp -= FAC_COST12; r.facs.push(f); } });
  r.pol = T.pol; return i;
}
// 朝のやること（短く。ボタンで直せるものだけ）
function todo13(S) {
  const out = [];
  const bench = S.mons.filter(m => m.home == null).length;
  if (bench) out.push(S.path.some((r, i) => r.kind === "den" && residents5(S, i).length < capOfSlot7(S, i)) ? { t: `控えに${bench}体`, a: "autoplace", b: "おまかせで置く" } : { t: `控えに${bench}体（部屋がいっぱい）`, a: "dig", b: "⛏ 掘る" });
  const mix = mixList11(S).filter(o => o.st === "ok").length;
  if (mix) out.push({ t: `配合できる組み合わせが${mix}通り`, a: "mixopen", b: "見る" });   // 「40つ」と読めた（Q）。数がいくつでも言える「通り」に
  const empty = S.path.map((r, i) => i).filter(i => S.path[i].kind === "den" && facsOf12(S.path[i]).length === 0);
  if (empty.length) out.push({ t: `施設のない部屋がある（${empty.map(i => roomTitle(S, i)).join("・")}）`, a: "openroom", v: empty[0], b: "開く" });
  const hurt = S.mons.filter(m => restLeft9(S, m) && !hasFac12(S.path[m.home], "bed")).length;
  if (hurt && S.path.some((r, i) => hasFac12(r, "bed") && residents5(S, i).length < capOfSlot7(S, i))) out.push({ t: `けがをした子が${hurt}体、寝床のない部屋で寝ている`, a: "bedmove23", b: "🛏 寝床へ運ぶ" });
  else if (hurt && !S.path.some(r => hasFac12(r, "bed"))) out.push({ t: `けがをした子が${hurt}体（寝床があればすぐ治る）` });
  if (S.path.some(r => hasFac12(r, "watch")) && !watchOn10(S)) out.push({ t: "見張り台に誰もいない", a: "rebal", b: "全体おまかせ" });
  return out;
}

// 店の「おすすめ」：いまのダンジョンに足りないもの・配合の素材
function shopWhy13List(S, o) {
  const out = [], fake = { sp: o.sp, sk: o.sk || {}, lv: 1 };
  const space = f => S.path.some((r, i) => r.kind === "den" && f(r) && residents5(S, i).length < capOfSlot7(S, i));
  if (mineApt11(fake) > 0 && space(r => hasFac12(r, "mine"))) out.push("⛏採掘が得意");
  if (["tank", "sword", "bow"].includes(MON[o.sp].role) && space(r => polOf13(r) === "guard" || !polOf13(r))) out.push("🛡守り向き");
  HYB_IDS5.forEach(k => { const [x, y] = MON[k].parents; const other = x === o.sp ? y : y === o.sp ? x : null; if (other && S.mons.some(m => m.sp === other)) out.push(`🥚${S.dex.includes(k) ? MON[k].forms[0][0] : "？？？"}の素材`); });
  return out.slice(0, 2);
}
