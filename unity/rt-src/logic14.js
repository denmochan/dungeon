// ================= proto14：施設をふやす =================
// 🏹狙撃台（働く子が通路の勇者を撃つ）・🪤仕掛け台（働く子が手前の通路に罠）・🍖餌場（働く子がいると部屋のみんなの体力+10%）
// 🚪鉄の扉（勇者は壊すまで入れない。そのあいだ通路で撃たれる）・🕯祭壇（ここに住む子を配合すると子が+1）・🪦墓所（ここの子は倒れても1回起きる）
Object.assign(FAC9, {
  snipe: { name: "狙撃台", icon: "🏹", job: "撃つ", text: "働く子は、弓がなくても通路を歩く勇者を撃てる（威力80%）", unlock: 0 },
  trapw: { name: "仕掛け台", icon: "🪤", job: "仕掛ける", text: "働く子が、部屋の手前の通路に罠を仕掛ける（働く子のLvで強くなる）", unlock: 0 },
  cook:  { name: "餌場", icon: "🍖", job: "えさ作り", text: "働く子1体につき、部屋のみんなの夜の体力+10%", unlock: 1 },
  door:  { name: "鉄の扉", icon: "🚪", job: "", text: "勇者は扉を壊すまで部屋に入れない。そのあいだ通路で撃たれ続ける", unlock: 1 },
  altar: { name: "祭壇", icon: "🕯", job: "", text: "ここに住む子を配合すると、生まれる子が+1強くなる", unlock: 2 },
  grave: { name: "墓所", icon: "🪦", job: "", text: "ここに住む子は倒れても1回起き上がる（死霊はもう1回）", unlock: 3 },
});
FAC12.push("snipe", "trapw", "cook", "door", "altar", "grave");
WORK12.push("snipe", "trapw", "cook");
// 新しい仕事は少し経験がたまる
{ const _jg = jobGainL11; const NEWJOB = ["snipe", "trapw", "cook"];
  jobGain9 = function (S, m, i = m.home) {
    const r = S.path[i]; if (!r || r.kind !== "den") return null;
    const job = i === m.home ? jobOf12(S, m) : autoJob12(S, m, r);
    if (NEWJOB.includes(job)) return { xp: Math.max(1, Math.round(expNext5(m) * 0.15)) };
    const f0 = r.fac; r.fac = job || "gate"; try { return _jg(S, m, i) || {}; } finally { r.fac = f0; }
  }; }
// おまかせの仕事：部屋ごとに割りふる。見張り・狙撃・仕掛け・えさ作りにひとりずつ、残りは部屋の方針で
function roomPlan14(S, i) {
  const r = S.path[i], F = facsOf12(r), res = S.mons.filter(m => m.home === i).sort((a, b) => a.id - b.id), plan = {};
  const manual = res.filter(m => m.job && (m.job === "guard" || F.includes(m.job)));
  manual.forEach(m => { plan[m.id] = m.job === "guard" ? null : m.job; });
  let pool = res.filter(m => !(m.id in plan));
  pool.filter(m => restLeft9(S, m) && F.includes("bed")).forEach(m => { plan[m.id] = "bed"; });
  pool = pool.filter(m => !(m.id in plan) && !restLeft9(S, m));
  ["watch", "snipe", "trapw", "cook"].forEach(k => {
    if (!F.includes(k) || manual.some(m => m.job === k)) return;
    const pick = pool.filter(m => !(mineApt11(m) > 0 && F.includes("mine"))).sort((a, b) => power13(a) - power13(b))[0] || (polOf13(r) !== "earn" ? pool[0] : null);
    if (pick) { plan[pick.id] = k; pool = pool.filter(m => m !== pick); }
  });
  const p = polOf13(r);
  pool.forEach(m => {
    let j = null;
    if (p === "earn" && F.includes("mine")) j = "mine";
    else if (p === "grow" && F.includes("train")) j = "train";
    else if (p === "guard") j = null;
    else if (mineApt11(m) > 0 && F.includes("mine")) j = "mine";
    else if (F.includes("train") && m.lv < 10) j = "train";
    else if (F.includes("mine")) j = "mine";
    else if (F.includes("train")) j = "train";
    plan[m.id] = j;
  });
  return plan;
}
autoJob12 = function (S, m, r) { const i = S.path.indexOf(r); if (i < 0) return null; const pl = roomPlan14(S, i); return m.id in pl ? pl[m.id] : null; };
// 罠：罠作りスキル＋仕掛け台で働く子
trapPow10 = function (S, N, i) { return (N.mons || []).filter(m => !m.down && m.home === i && ((m.s11 && m.s11.trap) || m.job === "trapw")).reduce((a, m) => a + ((m.s11 && m.s11.trap) || 0) * (8 + 2 * m.ref.lv) + (m.job === "trapw" ? 10 + 3 * m.ref.lv : 0), 0); };
trapRooms10 = S => S.path.map((r, i) => i).filter(i => S.mons.some(m => m.home === i && !m.rest && (skSum11(m).trap || jobOf12(S, m) === "trapw")));
// 夜の準備：餌場・墓所・扉
{ const _sn = setupNight10; setupNight10 = function (S, N) {
  _sn(S, N);
  N.doorHp = {};
  S.path.forEach((r, i) => {
    if (r.kind !== "den") return;
    const res = N.mons.filter(b => b.home === i), cooks = res.filter(b => b.job === "cook").length;
    if (cooks) res.forEach(b => { b.max = Math.round(b.max * (1 + 0.1 * cooks)); b.hp = Math.round(b.hp * (1 + 0.1 * cooks)); });
    if (hasFac12(r, "grave")) res.forEach(b => { b.revive += 1 + (MON[b.sp].fam === "undead" ? 1 : 0); });
    if (hasFac12(r, "door")) N.doorHp[i] = 60 + 30 * floorOf(S, i) + 10 * (S.contract ? S.contract.lv - 1 : 0) * 3;
  });
}; }
// 扉を叩く（通路の最後のターン）。壊れたら入れる
function doorHit14(S, N, h, to) {
  if (!N.doorHp || !(N.doorHp[to] > 0)) return false;
  N.doorHp[to] -= Math.round(h.atk * (0.8 + N.rnd() * 0.4));
  if (!N.flags10["door" + to]) { N.flags10["door" + to] = 1; say5(N, h.name, "扉だ！ 壊せ！", to); pop10(N, to, "🚪扉！", "warn"); }
  if (N.doorHp[to] <= 0) { say5(N, h.name, "扉が破れたぞ！", to); pop10(N, to, "扉が壊れた", "bad"); }
  return true;
}
// 祭壇：親のどちらかが祭壇の部屋に住んでいれば +1
altarOf7 = (S, a, b) => [a, b].some(m => m.home != null && hasFac12(S.path[m.home], "altar"));
