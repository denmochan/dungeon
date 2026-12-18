// ================= proto18：部屋は少なく・大きく・育てる =================
// 掘れる部屋は入口・主の間をふくめて10まで（1層に2部屋）
// 部屋を「広げる」と、定員と施設の枠が増える（広さ1→2→3：定員4→6→8・施設3→4→5）
const SZ18 = { cap: [0, 4, 6, 8], slots: [0, 1, 1, 1] }, EXPCOST18 = [0, 0, 250, 650];
const szOf18 = r => (r && r.kind === "den" && r.sz) || 1;
const facSlots18 = r => SZ18.slots[szOf18(r)];
const expCost18 = (S, r) => { const s = szOf18(r); return s >= 3 ? null : Math.round(EXPCOST18[s + 1] * (1 + 0.5 * (((S.contract && S.contract.lv) || 1) - 1))); };
capOfSlot7 = (S, i) => { const r = S.path[i]; return r && r.kind === "den" ? SZ18.cap[szOf18(r)] + ((S.meta && S.meta.book && S.meta.book.wide) || 0) : capOfSlot(S, i); };   // 広い巣穴の刻印で定員+
function expand18(S, i) {
  const r = S.path[i]; if (!r || r.kind !== "den") return false; const c = expCost18(S, r); if (c == null || S.dp < c) return false;
  S.dp -= c; r.sz = szOf18(r) + 1; return true;   // 広げても地図は消えない（11/15）
}
buildFac12 = function (S, i, k) {
  const r = S.path[i]; if (!r || r.kind !== "den" || facsOf12(r).length >= facSlots18(r) || hasFac12(r, k) || !FAC12.includes(k)) return false;
  if (k !== "alcove" && !facUnlocked9(S, k)) return false; if (S.dp < FAC_COST12) return false;
  S.dp -= FAC_COST12; r.facs.push(k); return true;   // 施設を置いても地図は消えない（11/15）
};
// 層は「主の間をのぞいて2部屋」ごと。部屋の番号から層が決まる
function refloor18(S) {
  const li = lordIdx(S); S.path.forEach((r, i) => { r.f = i === li ? Math.floor(Math.max(0, li - 1) / 2) : Math.floor(i / 2); });
  const nf = S.path[li].f + 1, old = S.floors || [];
  const fl = []; for (let f = 0; f < nf; f++) fl.push(old[f] || { theme: f === 0 ? "soil" : THEME7_IDS.filter(k => k !== "soil")[f % (THEME7_IDS.length - 1)] });
  S.floors = fl;
}
// 古いセーブ：部屋が多すぎたら、住人の少ない部屋からたたむ（住人は控えへ、DPを半分返す）。残った部屋は広くなる
function migrate18(S) {
  if (!S || !S.path || S.v18) return; S.v18 = 1;
  if (S.path.length <= MAX_PATH) return;
  let back = 0;
  while (S.path.length > MAX_PATH) {
    const li = lordIdx(S); let j = -1, best = 1e9;
    for (let i = 1; i < li; i++) { const r = S.path[i]; if (r.kind !== "den") continue; const v = residents5(S, i).length * 10 + facsOf12(r).length * 3 + (r.pol ? 2 : 0) - i * 0.01; if (v < best) { best = v; j = i; } }
    if (j < 0) break;
    back += 60 + facsOf12(S.path[j]).length * 25;
    S.mons.forEach(m => { if (m.home === j) { m.home = null; m.job = null; } else if (m.home != null && m.home > j) m.home--; });
    S.path.splice(j, 1);
  }
  S.path.forEach(r => { if (r.kind === "den") r.sz = 3; });
  refloor18(S); S.dp += back; S.digOpts = null; if (S.map10) S.map10 = {};
  S.migr18 = back;
}
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); migrate18(S); }; }
{ const _nr = newRun9; newRun9 = function (meta) { const S = _nr(meta); S.v18 = 1; return S; }; }
// 朝のやること：これ以上掘れないとき、広げる部屋をすすめる
todo13 = (prev => function (S) {
  const out = prev(S); if (S.path.length < MAX_PATH || out.length >= 4) return out;
  const i = S.path.map((r, k) => k).filter(k => S.path[k].kind === "den" && szOf18(S.path[k]) < 3).sort((a, b) => residents5(S, b).length - residents5(S, a).length)[0];
  if (i != null && S.dp >= expCost18(S, S.path[i]) + 100) out.push({ t: `DPに余裕がある。${roomTitle(S, i)}を広げられる`, a: "openroom", v: i, b: "開く" });
  return out;
})(todo13);
// 主の間の結界：ダンジョンが強いほど、主も強い（勇者は悪名で強くなるので、主も追いつく）
// 結界は先にダメージを吸う（襲撃ごとに張りなおし）。主の攻撃も魔物全体の強さに合わせる
let WARD18 = 0.12, LATK18 = 0.12;
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N); if (!N.lord) return;
  const ma = N.mons.reduce((a, b) => a + (b.atk || 0), 0), mh = N.mons.reduce((a, b) => a + (b.max || 0), 0);
  N.lord.atk = Math.max(N.lord.atk, Math.round(ma * LATK18));
  N.lord.ward = N.lord.wardMax = Math.round(60 + mh * WARD18);
}; }
// ================= 役目の枠：部屋の中を「戦う・掘る・鍛える・教える…」に分ける =================
// 枠の数は施設と広さで決まる。枠に入らない子は⚔戦う。自分で入れた子（📌）が先、残りはおまかせ
FAC9.teach = { name: "教師", icon: "🎓", job: "教える", text: "同じ部屋で鍛える子の経験が増える（本人は育たない）", unlock: 0 };
const ROLE18 = ["fight", "mine", "train", "teach", "watch", "snipe", "trapw", "cook"];
const ROLEI18 = { fight: ["⚔️", "戦う", "夜、一番前で戦う（最初の一撃+20%）"], mine: ["💎", "掘る", "昼にDPを掘る"], train: ["📚", "鍛える", "昼に経験をためる"], teach: ["🎓", "教える", "鍛える子の経験が増える。Lv差が大きいほど効く"], watch: ["👁", "見張る", "勇者の情報が見える"], snipe: ["🏹", "狙う", "通路の勇者を撃つ"], trapw: ["🪤", "仕掛ける", "罠の威力が上がる"], cook: ["🍖", "えさ作り", "食費が安くなる"], bed: ["💤", "休む", "寝床で回復中"] };
function slotsOf18(S, i) {
  const r = S.path[i], L = {}; if (!r || r.kind !== "den") return L; const z = szOf18(r) - 1;
  if (hasFac12(r, "mine")) L.mine = 2 + (flv16(r, "mine") - 1) + z;
  if (hasFac12(r, "train")) { L.train = 2 + (flv16(r, "train") - 1) + z; L.teach = 1; }
  ["watch", "snipe", "trapw", "cook"].forEach(k => { if (hasFac12(r, k)) L[k] = 1; });
  return L;
}
roomPlan14 = function (S, i) {
  const r = S.path[i], F = facsOf12(r), L = slotsOf18(S, i), res = S.mons.filter(m => m.home === i).sort((a, b) => a.id - b.id), plan = {}, used = {};
  const take = (m, k) => { if (k && (used[k] || 0) >= (L[k] || 0)) return false; plan[m.id] = k; if (k) used[k] = (used[k] || 0) + 1; return true; };
  res.forEach(m => { if (m.job === "guard") plan[m.id] = null; else if (m.job && L[m.job]) take(m, m.job); });
  let pool = res.filter(m => !(m.id in plan));
  pool.filter(m => restLeft9(S, m) && F.includes("bed")).forEach(m => { plan[m.id] = "bed"; });
  pool = pool.filter(m => !(m.id in plan) && !restLeft9(S, m));
  const p = polOf13(r), out = m => { pool = pool.filter(x => x !== m); };
  if (p !== "guard") ["watch", "snipe", "trapw", "cook"].forEach(k => {
    if (!L[k] || used[k]) return;
    const pick = pool.filter(m => !(mineApt11(m) > 0 && L.mine)).sort((a, b) => power13(a) - power13(b))[0] || (p !== "earn" ? pool[0] : null);
    if (pick && take(pick, k)) out(pick);
  });
  if (p === "guard") { pool.forEach(m => { plan[m.id] = null; }); return plan; }
  const fill = (k, sorter) => { if (!L[k]) return; pool.slice().sort(sorter).forEach(m => { if ((used[k] || 0) < L[k] && take(m, k)) out(m); }); };
  const byMine = (a, b) => mineApt11(b) - mineApt11(a) || b.lv - a.lv, low = (a, b) => a.lv - b.lv;
  // 教師：いちばんLvの高い子。教わる子とLv差が3以上あるときだけ
  const teach = () => { if (!L.teach || used.teach || pool.length < 2) return; const t = pool.slice().sort((a, b) => b.lv - a.lv)[0], lo = Math.min(...pool.filter(m => m !== t).map(m => m.lv)); if (t.lv - lo >= 3 && take(t, "teach")) out(t); };
  if (p === "earn") { fill("mine", byMine); teach(); fill("train", low); }
  else if (p === "grow") { teach(); fill("train", low); fill("mine", byMine); }
  else { fill("mine", (a, b) => mineApt11(b) - mineApt11(a)); teach(); fill("train", low); }
  pool.forEach(m => { plan[m.id] = null; });
  return plan;
};
autoJob12 = function (S, m, r) { const i = S.path.indexOf(r); if (i < 0) return null; const pl = roomPlan14(S, i); return m.id in pl ? pl[m.id] : null; };
jobOf12 = function (S, m) { const r = S.path[m.home]; if (!r || r.kind !== "den") return null; const pl = roomPlan14(S, m.home); return pl[m.id] == null ? null : pl[m.id]; };
const roleOf18 = (S, m) => jobOf12(S, m) || "fight";
cycleJob12 = function (S, m) {
  const L = slotsOf18(S, m.home), opts = [null, ...Object.keys(L), "guard"];
  const at = opts.indexOf(m.job || null); m.job = opts[(at + 1) % opts.length]; return m.job;
};
// 自分で枠に入れる：枠がいっぱいなら、先に📌で入れていた子をおまかせに戻す
function putRole18(S, m, i, k) {
  if (m.home !== i) { if (residents5(S, i).length >= capOfSlot7(S, i)) return false; m.home = i; }
  if (k === "fight") { m.job = "guard"; return true; }
  const L = slotsOf18(S, i); if (!L[k]) return false;
  const pinned = S.mons.filter(o => o !== m && o.home === i && o.job === k);
  if (pinned.length >= L[k]) pinned[0].job = null;
  m.job = k; return true;
}
// 掘る枠の中では取り合いなし（枠で数をしぼるので）。教師がいると鍛える子の経験が増える
{ const _jg = jobGain9; jobGain9 = function (S, m, i = m.home) {
  const g = _jg(S, m, i); if (!g) return g; const r = S.path[i]; if (!r || i !== m.home) return g;
  const job = jobOf12(S, m);
  if (g.dp && job === "mine") {
    const miners = S.mons.filter(o => o.home === i && !restLeft9(S, o) && jobOf12(S, o) === "mine").sort((a, b) => b.lv - a.lv || a.id - b.id), k = miners.indexOf(m);
    if (k >= 1) g.dp = Math.max(1, Math.round(g.dp / [1, 0.8, 0.6, 0.45][Math.min(3, k)]));
  }
  if (g.xp && job === "train") { const t = teacher18(S, i); if (t) g.xp = Math.round(g.xp * teachMul18(t, m)); }
  if (job === "teach") return {};
  return g;
}; }
const teacher18 = (S, i) => S.mons.find(o => o.home === i && !restLeft9(S, o) && jobOf12(S, o) === "teach");
let teachMul18 = (t, m) => Math.min(2.2, 1.3 + 0.05 * Math.max(0, t.lv - m.lv));
// ================= 種族の得意な役目：コボルトは掘る、コウモリは見張る…（大まかに種族で決まる） =================
// 得意な役目につくと1.5倍ぐらい働く。おまかせは得意な子から枠に入れる。ほかの役目にもつけるが、掘るのは苦手だと8割
const APT18 = {};
[["mine", "kobold rat gemeater mimic golem"], ["teach", "lich underlord fungus myconid"], ["watch", "bat eye wraitheye"], ["snipe", "goblin imp salamander ifrit"], ["trapw", "spider"], ["cook", "slime rotslime"]]
  .forEach(([k, l]) => l.split(" ").forEach(sp => { APT18[sp] = k; }));
const aptOf18 = sp => APT18[sp] || "fight";
let isApt18 = (m, k) => aptOf18(m.sp) === k;
APT18 && ["kobold", "rat", "gemeater", "mimic", "golem"].forEach(sp => MINERS11.add(sp));
{ const _jg = jobGain9; jobGain9 = function (S, m, i = m.home) {
  const g = _jg(S, m, i); if (!g || !g.dp || i !== m.home) return g;
  if (jobOf12(S, m) === "mine") g.dp = Math.max(1, Math.round(g.dp * (isApt18(m, "mine") ? 1.5 : (skSum11(m).mine ? 1 : 0.8))));
  return g;
}; }
{ const _tm = teachMul18; teachMul18 = (t, m) => Math.min(2.6, _tm(t, m) + (isApt18(t, "teach") ? 0.4 : 0)); }
intel9 = (prev => S => prev(S) + watchers12(S).filter(m => isApt18(m, "watch")).length)(intel9);
{ const _fc = foodCut16; foodCut16 = S => Math.min(0.6, _fc(S) + 0.06 * S.mons.filter(m => m.home != null && !restLeft9(S, m) && jobOf12(S, m) === "cook" && isApt18(m, "cook")).length); }
trapPow10 = (prev => function (S, N, i) { const v = prev(S, N, i); return S.mons.some(m => m.home === i && jobOf12(S, m) === "trapw" && isApt18(m, "trapw")) ? Math.round(v * 1.3) : v; })(trapPow10);
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N);
  N.mons.forEach(b => { if (!b.ref) return; const j = b.job;
    if (!j && isApt18(b.ref, "fight")) b.fx.first = Math.max(b.fx.first || 1, 1.35);
    if (j === "snipe" && isApt18(b.ref, "snipe")) b.atk = Math.round(b.atk * 1.25); });
}; }
// おまかせ：得意な子を先に枠へ
{ const _rp = roomPlan14; roomPlan14 = function (S, i) {
  const r = S.path[i]; if (!r || r.kind !== "den") return _rp(S, i);
  const L = slotsOf18(S, i), res = S.mons.filter(m => m.home === i), pl = {}, used = {};
  const take = (m, k) => { if ((used[k] || 0) >= (L[k] || 0)) return false; pl[m.id] = k; used[k] = (used[k] || 0) + 1; return true; };
  res.forEach(m => { if (m.job === "guard") pl[m.id] = null; else if (m.job && L[m.job]) take(m, m.job); });
  // 得意な子：手で決めていない子は、空いている得意枠へ（守る方針の部屋は戦う子以外も戦う）
  if (polOf13(r) !== "guard") res.filter(m => !(m.id in pl) && !(restLeft9(S, m) && hasFac12(r, "bed"))).sort((a, b) => b.lv - a.lv)
    .forEach(m => { const k = aptOf18(m.sp); if (k !== "fight" && L[k]) take(m, k); });
  // 残りはこれまでのおまかせで（得意枠で埋まった分は数に入れる）
  const saved = res.map(m => [m, m.job]);
  try { res.forEach(m => { if (m.id in pl && pl[m.id] && !m.job) m.job = pl[m.id]; }); const out = _rp(S, i); return out; }
  finally { saved.forEach(([m, j]) => { m.job = j; }); }
}; }
// ================= 得意を育てる（DQの職業みたいに） =================
// 1) 進化すると得意が伸びる：得意のおまけ ×1 → ×1.4 → ×2（掘るなら 1.5倍 → 1.7倍 → 2倍）
// 2) 配合で得意を引きつぐ：親の得意（または親が★2まで極めた役目）が「2つめの得意」になる
// 3) 熟練度：役目を続けると★がたまる（★1=5日・★2=15日・★3=30日、得意なら2倍速）。★ごとに+5%、★2で技を覚える
const aptK18 = m => [1, 1.4, 2][Math.min(2, m.evos || 0)];
const apts18 = m => { const a = [aptOf18(m.sp)]; if (m.apt2 && m.apt2 !== a[0]) a.push(m.apt2); return a; };
isApt18 = (m, k) => apts18(m).includes(k);
const MAS18 = [0, 5, 15, 30];
const masOf18 = (m, k) => { const p = (m.mas && m.mas[k]) || 0; return p >= MAS18[3] ? 3 : p >= MAS18[2] ? 2 : p >= MAS18[1] ? 1 : 0; };
const TECH18 = { mine: ["鉱脈探し", "ときどき大当たり（2倍）を掘る"], train: ["自主練", "鍛える経験+20%"], teach: ["名教師", "教えるときLv+5として数える"], fight: ["先陣", "最初の一撃がさらに+15%"],
  watch: ["千里眼", "見える範囲+1"], snipe: ["速射", "撃つ攻撃+15%"], trapw: ["大仕掛け", "罠の威力+20%"], cook: ["大鍋", "食費の割引+4%"] };
const tech18 = (m, k) => masOf18(m, k) >= 2;
// 得意のおまけを進化と熟練度で
{ const _jg = jobGain9; jobGain9 = function (S, m, i = m.home) {
  const g = _jg(S, m, i); if (!g || i !== m.home) return g; const j = jobOf12(S, m); if (!j) return g;
  const mm = 1 + 0.05 * masOf18(m, j);
  if (g.dp && j === "mine") { let v = g.dp * mm; if (isApt18(m, "mine")) v *= (1 + 0.5 * aptK18(m)) / 1.5; if (tech18(m, "mine") && ((S.day * 7 + m.id * 13) % 10) === 0) v *= 2; g.dp = Math.max(1, Math.round(v)); }
  if (g.xp && j === "train") g.xp = Math.max(1, Math.round(g.xp * mm * (tech18(m, "train") ? 1.2 : 1)));
  return g;
}; }
{ const _tm = teachMul18; teachMul18 = (t, m) => { const t2 = tech18(t, "teach") ? { ...t, lv: t.lv + 5 } : t; return Math.min(3, _tm(t2, m) + (isApt18(t, "teach") ? 0.4 * (aptK18(t) - 1) : 0) + 0.05 * masOf18(t, "teach")); }; }
intel9 = (prev => S => prev(S) + watchers12(S).reduce((a, m) => a + (tech18(m, "watch") ? 1 : 0) + ((m.evos || 0) >= 2 && isApt18(m, "watch") ? 1 : 0), 0))(intel9);
{ const _fc = foodCut16; foodCut16 = S => Math.min(0.65, _fc(S) + S.mons.filter(m => m.home != null && !restLeft9(S, m) && jobOf12(S, m) === "cook").reduce((a, m) => a + (tech18(m, "cook") ? 0.04 : 0) + (isApt18(m, "cook") ? 0.03 * (aptK18(m) - 1) : 0), 0)); }
trapPow10 = (prev => function (S, N, i) { const v = prev(S, N, i), w = S.mons.find(m => m.home === i && jobOf12(S, m) === "trapw"); return w && tech18(w, "trapw") ? Math.round(v * 1.2) : v; })(trapPow10);
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N);
  N.mons.forEach(b => { const m = b.ref; if (!m) return; const j = b.job, k = j || "fight";
    if (!j && isApt18(m, "fight")) b.fx.first = Math.max(b.fx.first || 1, 1 + 0.35 * aptK18(m) + (tech18(m, "fight") ? 0.15 : 0));
    else if (!j && tech18(m, "fight")) b.fx.first = (b.fx.first || 1) + 0.15;
    if (j === "snipe") b.atk = Math.round(b.atk * (isApt18(m, "snipe") ? (1 + 0.25 * aptK18(m)) / 1.25 : 1) * (tech18(m, "snipe") ? 1.15 : 1));
    b.mas18 = masOf18(m, k);
  });
}; }
// 毎日：役目の熟練度がたまる（戦う子は襲撃のあった日に）
{ const _dj = dayJobs9; dayJobs9 = function (S, rep) {
  _dj(S, rep); rep.mas18 = rep.mas18 || [];
  S.mons.forEach(m => { if (m.home == null || restLeft9(S, m)) return; const r = S.path[m.home]; if (!r || r.kind !== "den") return;
    const k = jobOf12(S, m) || "fight"; if (k === "bed") return; if (k === "fight" && !S.lastRaidDay18) return;
    m.mas = m.mas || {}; const before = masOf18(m, k); m.mas[k] = (m.mas[k] || 0) + (isApt18(m, k) ? 2 : 1);
    const after = masOf18(m, k); if (after > before) rep.mas18.push([m, k, after]); });
  S.lastRaidDay18 = 0;
}; }
raidResult15 = (prev => function (S, N) { const r = prev(S, N); S.lastRaidDay18 = 1; return r; })(raidResult15);
// 配合：得意を引きつぐ
{ const _br = breed5; breed5 = function (S, a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b); if (!A || !B) return _br(S, a, b);
  const cand = []; [A, B].forEach(p => { Object.keys(p.mas || {}).forEach(k => { if (masOf18(p, k) >= 2) cand.push([k, 3 + masOf18(p, k)]); }); apts18(p).forEach(k => cand.push([k, 2])); });
  const mas = {}; [A, B].forEach(p => Object.entries(p.mas || {}).forEach(([k, v]) => { mas[k] = Math.max(mas[k] || 0, Math.floor(v / 2)); }));
  const r = _br(S, a, b); if (!r || !r.m) return r; const c = r.m, own = aptOf18(c.sp);
  const best = cand.filter(([k]) => k !== own).sort((x, y) => y[1] - x[1])[0];
  if (best) { c.apt2 = best[0]; r.apt2 = best[0]; }
  if (Object.keys(mas).length) { c.mas = mas; r.mas18 = mas; }
  return r;
}; }
// 画面用：得意と熟練度の1行
function aptLine18(m) {
  const ks = Object.keys(m.mas || {}).filter(k => masOf18(m, k) > 0).sort((a, b) => (m.mas[b] || 0) - (m.mas[a] || 0));
  return `<div class="aptl">${apts18(m).map((k, n) => `<span class="apt18 a-${k}">${n ? "2つめの得意" : "得意"} ${ROLEI18[k][0]}${ROLEI18[k][1]}${isApt18(m, k) && (m.evos || 0) ? " ×" + (1 + 0.5 * aptK18(m)).toFixed(1) : ""}</span>`).join("")}${ks.map(k => `<span class="mas18">${ROLEI18[k][0]}${MAS22(masOf18(m, k))}${tech18(m, k) ? " " + TECH18[k][0] : ""}</span>`).join("")}</div>`;
}
// 画面用：今夜の主の攻撃と結界の目安（ダンジョンに住む魔物から）
function lordNight18(S) {
  const ms = S.mons.filter(m => m.home != null && S.path[m.home] && S.path[m.home].kind === "den");
  const ma = ms.reduce((a, m) => a + monAtk5(m), 0), mh = ms.reduce((a, m) => a + monHp5(m), 0);
  return { atk: Math.max(lordAtk5(S), Math.round(ma * LATK18)), ward: Math.round(60 + mh * WARD18) };
}
// ================= 魔物の保管庫：転生するとき1体を残せる =================
// 残した子は種族とスキルだけ持って、進化前・Lv1にもどる。次の周回から「主の器」の数だけ連れていける
BOOK8.vessel = { name: "主の器", icon: "🏺", base: 5, text: lv => `保管庫から連れていける魔物 ${1 + lv}体` }; BOOK8_IDS.push("vessel");
const VAULT_MAX18 = 24;
const vaultOf18 = S => { const M = metaOf8(S); M.vault = M.vault || []; return M.vault; };
const vaultCap18 = S => 1 + bookLv8(S, "vessel") + ((S.diff || 0) >= 2 ? 1 : 0) + ((S.diff || 0) >= 4 ? 1 : 0) + (typeof kkFx25 === "function" ? kkFx25(S, "keep") : 0);
function saveToVault18(S, id) {
  const m = S.mons.find(o => o.id === id); if (!m) return false; const V = vaultOf18(S);
  V.push({ sp: m.sp, sk: { ...(m.sk || {}) }, nick: m.nick, quirk: m.quirk, rar19: m.rar19, shiny19: m.shiny19, run: (metaOf8(S).runs || 0) + 1 });
  while (V.length > VAULT_MAX18) V.shift();
  return true;
}
function bringFromVault18(S, idxs) {
  const V = vaultOf18(S), out = [];
  idxs.slice(0, vaultCap18(S)).forEach(n => { const v = V[n]; if (!v) return; const m = newMon5(v.sp, 1, 0); m.sk = { ...v.sk }; m.nick = v.nick; if (v.quirk) m.quirk = v.quirk; if (v.rar19) m.rar19 = v.rar19; if (v.shiny19) m.shiny19 = true; m.vault18 = 1; S.mons.push(m); if (!S.dex.includes(v.sp)) S.dex.push(v.sp); out.push(m); });
  if (out.length) autoPlace11(S);
  return out;
}
// ================= 放置では進まない：閉じているあいだは時間が止まる =================
// 日は「次の日へ」を押したときだけ進む（掘る・鍛える・襲撃も同じ）
awayRun9 = function (S, ms) { return { days: 0, dp: 0, evos: [], lvups: [], raids: [], won: 0, lost: 0 }; };
// ================= 契約達成：30日目の襲撃に勝った時点で、次の難易度が開く =================
// これまでは「次の契約へ」を押したときだけ開いていた（ここで転生すると開かない不具合）
const contractBonus18 = S => S.contractDone && !S.contractPaid18 ? 10 + 10 * ((S.contract && S.contract.lv) || 1) : 0;
function unlockOnClear18(S) {
  if (!S.contractDone || S.cleared18 === ((S.contract && S.contract.lv) || 1)) return null;
  S.cleared18 = (S.contract && S.contract.lv) || 1; const M = metaOf8(S), before = M.diffMax || 0;
  M.diffMax = Math.max(before, Math.min(DIFF15.length - 1, (S.diff || 0) + 1));
  return M.diffMax > before ? M.diffMax : null;
}
{ const _fd = finishDay9; finishDay9 = function (S, rep) { const r = _fd(S, rep); const u = unlockOnClear18(S); if (u != null) S.newDiff18 = u; return r; }; }
// 次の契約へ進んだら、契約の報酬はそこで払われる
{ const _nc = nextContract9; nextContract9 = function (S) { S.contractPaid18 = 1; const r = _nc(S); S.contractPaid18 = 0; S.newDiff18 = null; return r; }; }
// 前の版で30日守りきって転生した人：最高記録が10回以上なら「むずかしい」を開く
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); const M = metaOf8(S); if (!M.unlockFix18) { M.unlockFix18 = 1; if ((M.bestNight || 0) >= 10 && !(M.diffMax > 0)) M.diffMax = 1; } }; }
// ================= 難易度：むずかしいから一気に上げる =================
// 悪名の倍率（ダンジョンの強さに対して、どれだけ腕の立つ勇者が来るか）
[1, 2.0, 2.4, 2.7, 2.9, 3.2].forEach((f, i) => { if (DIFF15[i]) DIFF15[i].fame = f; });
[0, 3, 6, 7, 8, 9].forEach((v, i) => { if (DIFF15[i]) DIFF15[i].add = v; });   // 序盤（1〜2回目の襲撃）で何もできずに負けないように
Object.assign(DIFF15[1], { text: "勇者がかなり強い。襲撃を重ねるほど、もっと強い勇者が来る" });
