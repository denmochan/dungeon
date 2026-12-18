// ================= proto12：大部屋の中に施設 =================
// ダンジョンは大部屋が一本道に並ぶ。大部屋の中に施設を3つまで置き、住む魔物はそこで働き、そこで戦う
// 施設：⛏採掘場・💤寝床・⚔️訓練台・👁見張り台・🌀横穴。脇道はなくした
FAC9.alcove = { name: "横穴", icon: "🌀", job: "", text: "部屋のわきの行き止まり。地図のない勇者が迷い込んで時間を失う", unlock: 0 };
FAC9.mine.name = "採掘場"; FAC9.train.name = "訓練台"; FAC9.watch.name = "見張り台";
const FAC12 = ["mine", "bed", "train", "watch", "alcove"], FAC_SLOTS12 = 1, FAC_COST12 = 50, ROOM_CAP12 = 4;
const WORK12 = ["mine", "bed", "train", "watch"];   // 働ける施設（横穴は働かない）
const facsOf12 = r => (r && r.kind === "den" && r.facs) || [];
const hasFac12 = (r, k) => facsOf12(r).includes(k);
// 部屋の定員は4
capOfSlot7 = (S, i) => { const r = S.path[i]; return r && r.kind === "den" ? ROOM_CAP12 : capOfSlot(S, i); };

// ---------- 古いセーブ・脇道からの引っ越し ----------
function migrate12(S) {
  if (!S || !S.path) return;
  for (let j = S.path.length - 1; j >= 0; j--) {
    const r = S.path[j]; if (r.side == null) continue;
    const mi = r.side, main = S.path[mi]; main.facs = main.facs || (["mine", "bed", "train", "watch"].includes(main.fac) ? [main.fac] : []);
    [...(r.facs || []), r.fac].forEach(k => { if (r.kind === "den" && WORK12.includes(k) && main.facs.length < FAC_SLOTS12 && !main.facs.includes(k)) main.facs.push(k); });
    if (r.kind === "dead" && main.facs.length < FAC_SLOTS12 && !main.facs.includes("alcove")) main.facs.push("alcove");
    S.mons.forEach(m => { if (m.home === j) m.home = mi; });
    S.path.splice(j, 1);
    S.mons.forEach(m => { if (m.home != null && m.home > j) m.home--; });
    S.path.forEach(x => { if (x.side != null && x.side > j) x.side--; });
  }
  S.path.forEach((r, i) => {
    if (r.kind !== "den") return;
    if (!r.facs) r.facs = ["mine", "bed", "train", "watch"].includes(r.fac) ? [r.fac] : [];
    r.fac = i === 0 ? "gate" : "hall";
  });
  // 定員をこえた子は控えへ
  S.path.forEach((r, i) => { const res = S.mons.filter(m => m.home === i); res.slice(capOfSlot7(S, i)).forEach(m => { m.home = null; }); });
}
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); migrate12(S); }; }
{ const _nr = newRun9; newRun9 = function (meta) { const S = _nr(meta); migrate12(S); return S; }; }

// ---------- 仕事：部屋の施設から、得意なものを自動で選ぶ（タップで変えられる） ----------
function autoJob12(S, m, r) {
  const F = facsOf12(r).filter(k => WORK12.includes(k)); if (!F.length) return null;
  if (restLeft9(S, m) && F.includes("bed")) return "bed";
  if (mineApt11(m) > 0 && F.includes("mine")) return "mine";
  if (F.includes("watch") && !S.mons.some(o => o !== m && o.home === m.home && o.job === "watch") && !S.mons.some(o => o !== m && o.home === m.home && o.id < m.id && !o.job && autoJob12Peek(S, o, r) === "watch")) return "watch";
  if (F.includes("train") && m.lv < 10) return "train";
  if (F.includes("mine")) return "mine";
  if (F.includes("train")) return "train";
  return F.includes("bed") ? "bed" : null;
}
function autoJob12Peek(S, o, r) { const F = facsOf12(r); if (restLeft9(S, o) && F.includes("bed")) return "bed"; if (mineApt11(o) > 0 && F.includes("mine")) return "mine"; return F.includes("watch") ? "watch" : null; }
function jobOf12(S, m) {
  const r = S.path[m.home]; if (!r || r.kind !== "den") return null;
  if (m.job === "guard") return null;
  if (m.job && hasFac12(r, m.job)) return m.job;
  if (m.job && restLeft9(S, m) && hasFac12(r, "bed")) return "bed";
  return autoJob12(S, m, r);
}
// タップで仕事を切りかえる：おまかせ → 施設… → 見張りなし（構え） → おまかせ
function cycleJob12(S, m) {
  const r = S.path[m.home]; const opts = [null, ...facsOf12(r).filter(k => WORK12.includes(k)), "guard"];
  const at = opts.indexOf(m.job || null); m.job = opts[(at + 1) % opts.length]; return m.job;
}
const jobGainL11 = jobGain9;
jobGain9 = function (S, m, i = m.home) {
  const r = S.path[i]; if (!r || r.kind !== "den") return null;
  const job = i === m.home ? jobOf12(S, m) : autoJob12(S, m, r), f0 = r.fac;
  r.fac = job || "gate"; try { return jobGainL11(S, m, i) || {}; } finally { r.fac = f0; }
};
dayJobs9 = function (S, rep) {
  rep.skills = rep.skills || []; rep.skFull = rep.skFull || [];
  S.mons.forEach(m => {
    const r = S.path[m.home]; if (!r || r.kind !== "den") return;
    const job = jobOf12(S, m);
    if (m.rest) { if (job === "bed") m.rest = 0; else { m.rest--; rep.resting.push(m); return; } }
    const g = jobGain9(S, m) || {};
    if (g.dp) { S.dp += g.dp; rep.dp += g.dp; rep.mined.push([m, g.dp]); }
    if (g.xp) { gainXp9(S, m, g.xp, rep); if (job === "train") rep.trained.push(m); }
  });
  const base = 15 + 5 * S.floors.length; S.dp += base; rep.dp += base; rep.base = base;
  S.lord.hp = Math.min(lordMax5(S), S.lord.hp + Math.round(lordMax5(S) * 0.2));
};
const watchers12 = S => S.mons.filter(m => m.home != null && jobOf12(S, m) === "watch" && !restLeft9(S, m));
intel9 = S => watchers12(S).reduce((a, m) => a + 1 + Math.floor(m.lv / 5) + Math.round(skSum11(m).watch || 0), 0);
watchOn10 = S => watchers12(S).length > 0;
// 施設を置く／外す
function buildFac12(S, i, k) { const r = S.path[i]; if (!r || r.kind !== "den" || facsOf12(r).length >= FAC_SLOTS12 || hasFac12(r, k) || !FAC12.includes(k)) return false; if (k !== "alcove" && !facUnlocked9(S, k)) return false; if (S.dp < FAC_COST12) return false; S.dp -= FAC_COST12; r.facs.push(k); if (S.map10 && r.uid) delete S.map10[r.uid]; return true; }
function removeFac12(S, i, k) { const r = S.path[i]; if (!r || !hasFac12(r, k)) return false; r.facs = r.facs.filter(x => x !== k); S.mons.forEach(m => { if (m.home === i && m.job === k) m.job = null; }); if (S.map10 && r.uid) delete S.map10[r.uid]; return true; }
// 掘る：大部屋を足す。最初の施設を1つ選べる（無料）
{ const _d = dig9; dig9 = function (S, theme, fac, corr) { const ok = _d(S, theme, "hall", corr); if (!ok) return false; const i = lordIdx(S) - 1, r = S.path[i]; r.fac = "hall"; r.facs = FAC12.includes(fac) && (fac === "alcove" || facUnlocked9(S, fac)) ? [fac] : []; return true; }; }

// ---------- 夜：施設が戦いに効く ----------
// ・見張り台に誰かいれば、勇者が入った瞬間に待ち伏せ
// ・横穴があると、地図のない勇者が迷い込む
// ・昼の襲撃：採掘場・訓練台で働く子は出遅れる（見張りがどこかにいれば出遅れない）。寝床の子は寝込みを襲われる
// ・盗賊は採掘場のある部屋で魔石を盗む
// ・仕事なし（構え）の子は最初の一撃+20%
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N);
  N.mons.forEach(bm => { bm.job = jobOf12(S, bm.ref); if (!bm.job) bm.fx.first = Math.max(bm.fx.first || 1, 1.2); });
  if (N.time === "day" && !watchOn10(S)) N.mons.forEach(bm => { if (bm.job === "mine" || bm.job === "train") bm.sleep = Math.max(bm.sleep || 0, 1); });
}; }
FAC9.hall.text = "大部屋。住む子は中の施設で働き、勇者が来たらここで戦う。仕事のない子（🛡構え）は最初の一撃+20%";
if (FAC9.gate) FAC9.gate.text = "ダンジョンの入口の大部屋。最初に勇者とぶつかる。中に施設も置ける";
