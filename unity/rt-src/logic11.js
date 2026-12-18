// ================= proto11：本道と脇道／スキル100 =================
// 本道：入口 → 守りの広間・見張り穴 → … → 主の間。勇者は必ずここを通る
// 脇道：本道の部屋から横に掘る。鉱脈・寝床・訓練場・巣（暮らす部屋）と、行き止まり（迷わせる横穴）
// 勇者は脇道に寄り道することがある（盗賊は鉱脈を荒らしに、地図のない勇者は行き止まりで迷う）
// 夜の襲撃なら、脇部屋の魔物は物音を聞いて本道へ駆けつける。昼は仕事中で来ない
FAC9.hall = { name: "守りの広間", icon: "🛡", job: "構える", text: "本道で勇者を迎え撃つ広間。働かないが、ここの魔物は最初の一撃+20%" };
FAC9.dead = { name: "行き止まり", icon: "🌀", job: "", text: "何もない横穴。地図のない勇者が迷い込んで時間を失う" };
const MAIN_FAC11 = ["hall", "watch"], SIDE_FAC11 = ["mine", "bed", "train", "dead"];
FAC9.hall.unlock = 0; FAC9.dead.unlock = 0;
FAC9_IDS.splice(0, FAC9_IDS.length, "hall", "watch", "mine", "bed", "train", "dead");
// 巣はなくなった（配合は魔物一覧から）。古いセーブの巣は訓練場に
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); S.path.forEach(r => { if (r.kind === "den" && r.fac === "nest") r.fac = "train"; }); }; }
const isSide11 = r => r && r.side != null;
const isMain11 = (S, i) => !!S.path[i] && S.path[i].side == null;
const nextMain11 = (S, i) => { for (let j = i + 1; j < S.path.length; j++) if (S.path[j].side == null) return j; return null; };
const prevMain11 = (S, i) => { for (let j = i - 1; j >= 0; j--) if (S.path[j].side == null) return j; return null; };
const sidesOf11 = (S, i) => S.path.map((r, j) => j).filter(j => S.path[j].side === i);
const mainOf11 = (S, i) => S.path[i] && S.path[i].side != null ? S.path[i].side : i;
const SIDE_MAX11 = 2, CORR_MAX11 = 4, CORR_COST11 = 40;
const sideCost11 = (S, fac) => fac === "dead" ? 30 : Math.round(digCost5(S) * 0.6);
// 部屋に背番号（地図は背番号で覚える：掘っても位置がずれない）
function uid11(S) { S.uidN = S.uidN || 1; S.path.forEach(r => { if (!r.uid) r.uid = S.uidN++; }); }
// 部屋を差しこむ（後ろの部屋の番号を全部ずらす）
function insertRoom11(S, at, room) {
  S.path.splice(at, 0, room);
  S.mons.forEach(m => { if (m.home != null && m.home >= at) m.home++; });
  S.path.forEach(r => { if (r !== room && r.side != null && r.side >= at) r.side++; });
  uid11(S);
}
// 脇道を掘る
function digSide11(S, i, fac, corr) {
  const r = S.path[i]; if (!r || r.side != null || r.kind === "lord" || sidesOf11(S, i).length >= SIDE_MAX11) return false;
  if (fac !== "dead" && !facUnlocked9(S, fac)) return false;
  const cost = sideCost11(S, fac) + (corr - 1) * 20; if (S.dp < cost) return false;
  S.dp -= cost;
  const sd = sidesOf11(S, i), at = (sd.length ? sd[sd.length - 1] : i) + 1;
  const room = fac === "dead" ? { kind: "dead", f: r.f || 0, side: i, corr, traps: [], stay: {} }
    : { kind: "den", f: r.f || 0, side: i, corr, fac, traps: [], role: "none", furn: [], marks: [], nest: 0, stay: {}, trait: randTrait() };
  insertRoom11(S, at, room); ensureRoom7(S); S.digOpts = null;
  return true;
}
// 本道をのばす（主の間の手前に部屋）
const _dig11 = dig9;
dig9 = function (S, theme, fac, corr) {
  if (!MAIN_FAC11.includes(fac)) fac = "hall";
  const ok = _dig11(S, theme, fac); if (!ok) return false;
  const li = lordIdx(S); S.path[li - 1].corr = corr || 2; uid11(S); return true;
};
// 通路をのばす
function extendCorr11(S, i) { const r = S.path[i]; if (!r || i === 0 || S.dp < CORR_COST11) return false; const c = r.corr || corr10base(S, i); if (c >= CORR_MAX11) return false; S.dp -= CORR_COST11; r.corr = c + 1; return true; }
// 改装は本道どうし／脇道どうしだけ
const _refit11 = refit9;
refit9 = function (S, i, fac) { const r = S.path[i]; if (!r) return false; if ((r.side != null) !== SIDE_FAC11.includes(fac) || fac === "dead") return false; return _refit11(S, i, fac); };
// 入れ替えも同じ種類どうし（場所の性質＝本道/脇道・通路の長さは場所に残る）
{ const _sw = swapRoom7; swapRoom7 = function (S, a, b) { const A = S.path[a], B = S.path[b]; if (!A || !B || (A.side == null) !== (B.side == null)) return false; const sa = A.side, sb = B.side, ca = A.corr, cb = B.corr; const ok = _sw(S, a, b); if (ok) { S.path[a].side = sa; S.path[b].side = sb; S.path[a].corr = ca; S.path[b].corr = cb; } return ok; }; }
// 本道の部屋数で層の広さを数える
const mainOn11 = (S, f) => S.path.filter(r => (r.f || 0) === f && r.side == null).length;
// 通路の長さ：決めた長さ＋泥沼スキル。層をまたぐと階段ぶん長い
function corr10base(S, i) { return 1 + Math.floor(h10(S, i, 1) * 3); }
corr10 = (S, i) => {
  if (i <= 0 || !S.path[i]) return 0; const r = S.path[i];
  const base = r.corr || corr10base(S, i), stair = r.side == null && floorOf(S, i) !== floorOf(S, prevMain11(S, i) ?? 0) ? 1 : 0;
  const mud = S.mons.reduce((a, m) => a + (m.home === i && !restLeft9(S, m) ? Math.floor(skSum11(m).mud || 0) : 0), 0);
  return base + stair + Math.min(2, mud);
};
alc10 = (S, i) => sidesOf11(S, i).some(j => S.path[j].kind === "dead");
known10 = (S, i) => !!(S.map10 && S.path[i] && S.map10[S.path[i].uid]);
mapCount10 = S => S.path.filter(r => S.map10 && S.map10[r.uid]).length;
// 地図が古くなる：改装・掘った部屋
// （11/15）施設を変えても勇者の地図は消えない
// はじめのダンジョン：入口（本道）と、その脇の鉱脈
const _newRun11 = newRun9;
newRun9 = function (meta) {
  const S = _newRun11(meta);
  S.path[1].side = 0; S.path[1].corr = 1; S.path[0].corr = 0;
  uid11(S); S.map10 = {};
  S.mons.forEach(m => { m.sk = rollSkills11(m.sp); });
  return S;
};

// ---------- スキル100：買った時に決まる ----------
const skStar11 = m => m.lv >= 20 ? 3 : m.lv >= 10 ? 2 : 1;
const SK_MAX11 = 4;
skOf10 = function (m) { if (!m.sk) { m.sk = {}; const k = INNATE10[m.sp]; if (k) m.sk[k] = 1; } Object.keys(m.sk).forEach(k => { if (!SK11[k]) delete m.sk[k]; }); return m.sk; };
skL10 = (m, k) => skOf10(m)[k] ? skStar11(m) : 0;
skList10 = m => Object.keys(skOf10(m)).map(k => [k, skStar11(m)]).sort((a, b) => SK11[b[0]].r - SK11[a[0]].r);
skSlots10 = m => SK_MAX11;
skPlan10 = () => null;   // 施設では覚えない
function skSum11(m) { const o = {}, L = skStar11(m); Object.keys(skOf10(m)).forEach(id => { const f = skFx11(id, L); Object.keys(f).forEach(k => { o[k] = (o[k] || 0) + f[k]; }); }); return o; }
skChip10 = (k, L, H) => { const D = H ? HSK10[k] : SK11[k]; return D ? `<span class="skc r${D.r || 1}" title="${D.name}">${D.icon}${D.name}${ROMAN22(L)}</span>` : ""; };
// 店：並んだ子はスキルつき
const _shop11 = shop5;
shop5 = function (S, rnd) { const r = _shop11(S, rnd); (S.shop || []).forEach(o => { if (o && !o.sk) o.sk = rollSkills11(o.sp); }); return r; };
const _buy11 = buy5;
buy5 = function (S, i) { const o = S.shop && S.shop[i]; const sk = o && o.sk; const m = _buy11(S, i); if (m && sk) m.sk = { ...sk }; return m; };
// 配合：親のスキルから最大2つ選ぶ（選ばなければ珍しい順におまかせ）＋1つ新しく
let PICK11 = null;
const _breed11 = breed5;
breed5 = function (S, idA, idB) {
  const A = S.mons.find(m => m.id === idA), B = S.mons.find(m => m.id === idB);
  const pool = A && B ? [...new Set([...Object.keys(skOf10(A)), ...Object.keys(skOf10(B))])] : [];
  const r = _breed11(S, idA, idB); if (!r) { PICK11 = null; return r; }
  const c = r.m; c.sk = {}; const inn = INNATE10[c.sp]; if (inn && SK11[inn]) c.sk[inn] = 1;
  const pick = (PICK11 && PICK11.length ? PICK11.filter(k => pool.includes(k)) : pool.filter(k => k !== inn).sort((a, b) => SK11[b].r - SK11[a].r)).filter(k => k !== inn).slice(0, 2);
  pick.forEach(k => { c.sk[k] = 1; });
  const extra = pickSkill11(MON[c.sp].fam, c.sk); if (extra) c.sk[extra] = 1;
  r.inherit = pick; r.extra = extra; PICK11 = null;
  return r;
};
// 仕事のスキル
jobGain9 = function (S, m, i = m.home) {
  const g = _jobGain10(S, m, i); if (!g) return g; const s = skSum11(m), r = S.path[i];
  if (g.dp) g.dp = Math.round(g.dp * (1 + (s.mine || 0)));
  if (g.xp && r && r.fac === "train") g.xp = Math.round(g.xp * (1 + (s.train || 0)));
  if (g.eye) g.eye += Math.round(s.watch || 0);
  return g;
};
intel9 = S => _intel10(S) + S.mons.reduce((a, m) => { const r = S.path[m.home]; return a + (r && r.kind === "den" && r.fac === "watch" && !restLeft9(S, m) ? Math.round(skSum11(m).watch || 0) : 0); }, 0);
// 寝つきがいい：寝床なら休みが早く明ける
{ const _dj = dayJobs9; dayJobs9 = function (S, rep) { _dj(S, rep); S.mons.forEach(m => { const r = S.path[m.home]; if (m.rest && r && r.fac === "bed" && skSum11(m).rest) m.rest = Math.max(0, m.rest - Math.floor(skSum11(m).rest)); }); }; }

// ---------- 夜：スキルを戦いに乗せる ----------
function applySk11(S, N) {
  const day = !N.scout && S.fc && S.fc.time === "day";
  N.mons.forEach(bm => {
    const s = bm.s11 = skSum11(bm.ref), fx = bm.fx = { ...bm.fx }, r = S.path[bm.home] || {}, tags = floorTags(S, bm.home);
    let a = 1 + (s.atk || 0);
    [["hot", "熱"], ["cold", "冷"], ["wet", "湿"], ["dark", "暗"], ["light", "光"]].forEach(([k, t]) => { if (s[k] && tags.includes(t)) a += s[k]; });
    if (s.night && !day) a += s.night; if (s.day && day) a += s.day;
    if (s.deep) a += s.deep * floorOf(S, bm.home);
    if (s.side && r.side != null) a += s.side; if (s.main && r.side == null) a += s.main;
    bm.atk = Math.round(bm.atk * a);
    if (s.hp) { bm.max = Math.round(bm.max * (1 + s.hp)); bm.hp = Math.round(bm.hp * (1 + s.hp)); }
    if (s.def) fx.taken = (fx.taken || 1) * (1 - Math.min(0.6, s.def));
    if (s.guard) { fx.taken = (fx.taken || 1) * (1 - s.guard); bm.guard = true; }
    if (s.first) fx.first = Math.max(fx.first || 1, 1 + s.first);
    if (r.fac === "hall") fx.first = Math.max(fx.first || 1, 1.2);
    if (s.heal) fx.heal = (fx.heal || 0) + s.heal;
    if (s.poison) fx.poison = (fx.poison || 0) + s.poison;
    if (s.stun) fx.net = (fx.net || 0) + s.stun;
    if (s.fear) fx.scare = (fx.scare || 0) + s.fear;
    if (s.drain) fx.steal = (fx.steal || 0) + s.drain;
    if (s.revive >= 1) bm.revive += Math.floor(s.revive);
    if (s.hex) fx.hexAtk = (fx.hexAtk || 1) * (1 - Math.min(0.5, s.hex));
    bm.aoe = s.aoe || 0; bm.sk = s; bm.kills = 0;
  });
  // 夜に駆けつける子：脇部屋の暮らす部屋ごとに、強い順で半分（切り上げ）。回復役・宝守りは残る
  // 魔物は基本、自分の部屋を守る。🏃駆けつけ（夜だけ）・🔦見回り（いつでも）を持つ子だけが、となりの戦いへ歩いていく
  N.mons.forEach(b => { const s = b.s11 || {}; if (s.roam || (s.rescue && !day)) b.rusher = true; });
  // 部屋の仲間に効くもの
  N.mons.forEach(bm => {
    const mates = N.mons.filter(o => o !== bm && o.home === bm.home);
    const au = mates.reduce((a, o) => a + (o.s11.aura || 0), 0), wl = mates.reduce((a, o) => a + (o.s11.wall || 0), 0);
    if (au) bm.atk = Math.round(bm.atk * (1 + au)); if (wl) bm.fx.taken = (bm.fx.taken || 1) * (1 - Math.min(0.4, wl));
  });
  const la = N.mons.reduce((a, o) => a + (o.s11.lordAtk || 0), 0); if (la) N.lord.atk = Math.round(N.lord.atk * (1 + la));
}
// 打たれた魔物：かわす・反撃・棘
hitMon5 = function (S, N, m, d, h) {
  const s = m.s11 || {};
  if (s.dodge && N.rnd() < Math.min(0.5, s.dodge)) { if (N.pops) N.pops.push({ k: "t", room: m.pos, text: "かわした！", cls: "info" }); return; }
  d = Math.round(d * (m.fx.taken || 1) * (m.role === "tank" ? 0.85 : 1));
  m.hp -= d; m.xp += 1; m.hit = N.t;
  if (h && h.st === "in") {
    const back = Math.round((s.counter || 0) * d + (s.thorn || 0) * (1 + 0.1 * (m.ref.lv - 1)));
    if (back > 0) { const bh = h.hp; hurtHero5(S, N, h, back, m); }
  }
  if (m.hp <= 0) {
    if (m.revive > 0) { m.revive--; m.hp = Math.round(m.max * 0.5); say5(N, m.ref.nick, "まだだ…！", m.pos); return; }
    m.hp = 0; m.down = true; const l = monLine(m, "down"); say5(N, m.ref.nick, l || "やられた…", m.pos, "bad");
  }
};
// 魔物の一撃（スキル込み）
function monHit11(S, N, m, h, d) {
  const s = m.s11 || {};
  if (s["vs_" + h.job]) d *= 1 + s["vs_" + h.job];
  if (s.berserk && m.hp < m.max * 0.5) d *= 1 + s.berserk;
  if (s.crit && N.rnd() < s.crit) { d *= 2; N._crit = true; }
  if (m.killAtk) d *= 1 + m.killAtk;
  const was = h.st;
  hurtHero5(S, N, h, Math.round(d), m); N._crit = false; m.xp += 1 + (s.xp || 0);
  if (s.bleed && h.st === "in") h.poison = (h.poison || 0) + s.bleed;
  if (was === "in" && h.st === "dead") {
    if (s.killHeal) m.hp = Math.min(m.max, m.hp + Math.round(m.max * s.killHeal));
    if (s.killAtk) m.killAtk = (m.killAtk || 0) + s.killAtk;
    if (s.gold) { const g = Math.round(10 * h.lv * s.gold); N.dp += g; }
  }
}
// 通路の罠
trapPow10 = function (S, N, i) { return (N.mons || []).filter(m => !m.down && m.home === i && m.s11 && m.s11.trap).reduce((a, m) => a + m.s11.trap * (8 + 2 * m.ref.lv), 0); };
trapRooms10 = S => S.path.map((r, i) => i).filter(i => S.mons.some(m => m.home === i && !m.rest && skSum11(m).trap));

// 2つの部屋をつなぐ通路の長さ（奥側の部屋の「手前の通路」）
const corrBetween11 = (S, a, b) => { const ra = S.path[a], rb = S.path[b]; if (rb && rb.side === a) return corr10(S, b); if (ra && ra.side === b) return corr10(S, a); return corr10(S, Math.max(a, b)); };
// ---------- 夜の進み方（本道と脇道） ----------
function stepNight5(S, N) {
  if (N.done) return;
  const rnd = N.rnd; N.t++;
  const L = lordIdx(S), F = N.flags10 || (N.flags10 = {});
  const live = () => N.heroes.filter(h => h.st === "in");
  const inRoom = () => N.heroes.filter(h => h.st === "in" && h.walk == null);
  const monsAt = i => N.mons.filter(m => !m.down && m.pos === i);
  const blocked = i => monsAt(i).length > 0 || (i === L && !N.lord.down);
  const partyEye = () => N.heroes.some(x => x.st === "in" && x.sk && x.sk.eye);
  const night = N.time !== "day";
  // 部屋に着いた
  const arrive = (h, i) => {
    h.pos = i; h.maxPos = Math.max(h.maxPos || 0, mainOf11(S, i)); enterSlot(S, N, h);
    const kn = known10(S, i), eye = partyEye(), here = monsAt(i), R = S.path[i] || {};
    if (R.kind === "dead") { h.stuck = Math.max(h.stuck, 2); if (!F["deadSay" + i]) { F["deadSay" + i] = 1; say5(N, h.name, "行き止まりだ…道をまちがえた", i); pop10(N, i, "迷った！", "info"); } return; }
    if (hasFac12(R, "alcove") && !kn && !eye && !F["lost" + i + ":" + h.id] && rnd() < 0.45 + here.reduce((a, m) => a + ((m.s11 && m.s11.lure) || 0), 0) + 0.15 * (typeof kkFx25 === "function" ? kkFx25(S, "lost") : 0)) { F["lost" + i + ":" + h.id] = 1; h.stuck = Math.max(h.stuck, 2); h.lostUntil = N.t + 3; if (!F["lostSay" + i]) { F["lostSay" + i] = 1; say5(N, h.name, "横穴だ…道をまちがえた", i); pop10(N, i, "迷った！", "info"); } }
    if (h.job === "thief" && hasFac12(R, "mine") && !here.length && !F["rob" + i + ":" + h.id]) { F["rob" + i + ":" + h.id] = 1; const g = Math.round(20 * (1 + 0.1 * h.lv)); N.stolen = (N.stolen || 0) + g; say5(N, h.name, `魔石を${g}いただいた！`, i, "esc"); pop10(N, i, `-${g}DP`, "bad"); }
    if (here.length && !kn && !eye && (here.some(m => m.job === "watch") || here.some(m => m.s11 && m.s11.ambush)) && !F["amb" + i]) {
      F["amb" + i] = N.t; inRoom().filter(x => x.pos === i).forEach(x => { x.stuck = Math.max(x.stuck, 1); }); say5(N, h.name, "待ち伏せだ！", i, "bad"); pop10(N, i, "待ち伏せ！");
      here.forEach(m => { if (m.s11 && m.s11.ambush) monHit11(S, N, m, h, m.atk * (1 + m.s11.ambush)); });
    }
    if (here.some(m => m.job === "bed") && N.time === "day" && !F["bed" + i] && !here.some(m => m.s11 && m.s11.ambush)) { F["bed" + i] = 1; here.forEach(m => { if (m.job === "bed") m.sleep = 2; }); say5(N, h.name, "寝てるぞ、今のうちだ！", i); pop10(N, i, "寝込みを襲われた！", "bad"); }
  };
  // 通路に入る（罠）
  const enterCorr = (h, to) => {
    h.cor = to; h.walk = corr10(S, to);
    const pw = trapPow10(S, N, to); if (!pw || h.off["c" + to]) return; h.off["c" + to] = 1;
    const dis = 0.35 * ((h.sk && h.sk.disarm) || 0) + (known10(S, to) ? 0.3 : 0) + (partyEye() ? 0.15 : 0);
    if (rnd() < dis) { say5(N, h.name, "罠を外したぜ", to); return; }
    const trapper = N.mons.find(m => !m.down && m.home === to && m.s11 && m.s11.trap) || null;
    hurtHero5(S, N, h, Math.round(pw * (0.85 + rnd() * 0.3)), trapper); say5(N, h.name, "痛っ、罠だ！", to); pop10(N, to, "罠！");
  };
  // 脇道に寄るか
  const detour = (h, i) => {
    h.vis = h.vis || {};
    const sides = sidesOf11(S, i).filter(j => !h.vis[j]); if (!sides.length) return null;
    const kn = known10(S, i), eye = partyEye(), lure = monsAt(i).reduce((a, m) => a + ((m.s11 && m.s11.lure) || 0), 0) + N.mons.filter(m => !m.down && m.home === i).reduce((a, m) => a + 0, 0);
    const tags = floorTags(S, i), lostP = (tags.includes("暗") ? 0.55 : tags.includes("光") ? 0.25 : 0.4) + lure;
    for (const j of sides) {
      const R = S.path[j]; h.vis[j] = 1; let p = 0;
      if (R.kind === "dead") p = kn || eye ? 0 : lostP;
      else if (R.fac === "mine") p = h.job === "thief" ? 0.7 : kn ? 0.1 : 0.2;
      else if (R.fac === "bed") p = N.time === "day" && kn ? 0.5 : kn ? 0 : 0.2;
      else p = kn ? 0 : 0.15;
      if (rnd() < p) return j;
    }
    return null;
  };
  // 勇者
  N.heroes.forEach(h => {
    if (h.st === "wait") { if (h.delay-- <= 0) { h.st = "in"; h.pos = 0; h.cor = 0; h.walk = 2; if (h.id < 2 || h.boss) say5(N, h.name, h.boss ? "この迷宮、俺が終わらせる！" : pick(HERO_LINES5.enter, rnd), 0); } return; }
    if (h.st !== "in") return;
    if (h.stuck > 0) { h.stuck--; return; }
    if (h.walk != null) { if (h.flee) { h.walk = null; h.cor = null; return; }
      if (h.walk === 1 && doorHit14(S, N, h, h.cor)) return;
      if (--h.walk <= 0) { const to = h.cor; h.walk = null; h.cor = null; arrive(h, to); } return; }
    const R = S.path[h.pos];
    if (h.flee) { if ((N.t % 2) || (monsAt(h.pos).length && rnd() < 0.5)) return; const back = R.side != null ? R.side : prevMain11(S, h.pos); if (back == null) { h.st = "escaped"; say5(N, h.name, h.loot ? "お宝いただき！" : "逃げきった…！", 0, "esc"); } else h.pos = back; return; }
    if (blocked(h.pos)) return;
    // 脇部屋：荒らして戻る
    if (R.side != null) {
      if (R.kind === "den" && R.fac === "mine" && !F["rob" + h.pos + ":" + h.id]) { F["rob" + h.pos + ":" + h.id] = 1; const g = Math.min(S.dp + N.dp, Math.round((h.job === "thief" ? 30 : 12) * (1 + 0.1 * h.lv))); if (g > 0) { N.stolen = (N.stolen || 0) + g; say5(N, h.name, `魔石を${g}いただいた！`, h.pos, "esc"); pop10(N, h.pos, `-${g}DP`, "bad"); } }
      enterCorr(h, R.side); h.cor = R.side; return;
    }
    if (h.pos === L) return;
    const d = detour(h, h.pos); if (d != null) { enterCorr(h, d); return; }
    const nx = nextMain11(S, h.pos); if (nx != null) enterCorr(h, nx);
  });
  // 魔物が動く：遊び役は隣へ、夜は脇部屋の子が本道へ駆けつける
  N.mons.forEach(m => {
    if (m.down) return;
    if (inRoom().some(h => h.pos === m.pos)) return;
    const R = S.path[m.home] || {};
    // 夜：脇部屋の半分（強い順）が、通路を歩いて本道へ駆けつける。残りは部屋を守る。通路が長いと間に合わない
    if (m.mto != null) { if (--m.mwalk <= 0) { m.pos = m.mto; m.mto = null; } return; }
    if (m.rusher) {
      const nb = R.side != null ? [R.side] : [prevMain11(S, m.home), nextMain11(S, m.home)].filter(x => x != null);
      const tgt = nb.find(j => inRoom().some(h => h.pos === j)), fight = tgt != null;
      if (fight && m.pos === m.home && !inRoom().some(h => h.pos === m.home)) { m.mto = tgt; m.mwalk = corrBetween11(S, m.home, tgt); if (!F["rush" + m.ref.id]) { F["rush" + m.ref.id] = 1; say5(N, m.ref.nick, "物音がする…行くぞ！", m.home); } return; }
      if (m.pos !== m.home && !inRoom().some(h => h.pos === m.pos)) { m.mto = m.home; m.mwalk = corrBetween11(S, m.pos, m.home); return; }
      if (m.pos !== m.home) return;
    }
    if (m.role === "rove" && m.pos === m.home) { const nb = [prevMain11(S, m.home), nextMain11(S, m.home), R.side, ...sidesOf11(S, m.home)].filter(x => x != null); const t = nb.find(j => inRoom().some(h => h.pos === j)); if (t != null) { m.mto = t; m.mwalk = corrBetween11(S, m.home, t); return; } }
    if (m.pos !== m.home && !inRoom().some(h => h.pos === m.pos)) { m.mto = m.home; m.mwalk = corrBetween11(S, m.pos, m.home); }
  });
  // 毒・出血
  const roomPoison = {}; N.mons.forEach(m => { if (!m.down && m.fx.poison) roomPoison[m.pos] = (roomPoison[m.pos] || 0) + m.fx.poison * (m.fx.poisonMul || 1) * (1 + 0.1 * (m.ref.lv - 1)); });
  inRoom().forEach(h => { const p = Math.round((roomPoison[h.pos] || 0) + (h.poison || 0)); if (p > 0) hurtHero5(S, N, h, p, roomPoison[h.pos] ? monsAt(h.pos).find(m => m.fx.poison) : null); });
  live().filter(h => h.walk != null && h.poison).forEach(h => hurtHero5(S, N, h, Math.round(h.poison), null));
  const acid = {}; N.mons.forEach(m => { if (!m.down && m.s11 && m.s11.acid) acid[m.pos] = (acid[m.pos] || 0) + m.s11.acid; });
  // 魔物の攻撃（前列だけが殴る。控えは待つ。入ったばかりの勇者は殴らない）
  if (typeof front19 === "function") front19(S, N);
  N.mons.forEach(m => {
    if (m.down) return;
    if (m.sleep > 0) { m.sleep--; return; }
    if (m.mto != null) return;
    const s = m.s11 || {}, ranged = m.role === "bow" || s.shot > 0 || m.job === "snipe";
    if (m.idle19) return;
    let tg = inRoom().filter(h => h.pos === m.pos && (h.arr19 !== N.t || ranged || F["amb" + m.pos] === N.t)), far = false;
    if (!tg.length && ranged) { tg = live().filter(h => h.walk != null && (h.cor === m.pos || h.pos === m.pos) && (h.cor !== 0 || m.job === "snipe")); far = true; }   // 見通せるのは自分の部屋につながる通路だけ
    if (!tg.length) return;
    let d = m.atk * (0.8 + rnd() * 0.4);
    if (m.first) { m.first = false; let f = (m.fx.first || 1) * m.quick; if (F["amb" + m.pos] === N.t) f *= 1.3; d *= f; if (f >= 2) say5(N, m.ref.nick, "ガブッ！", m.pos); }
    if (far) d *= Math.max(m.role === "bow" ? 0.6 + 0.2 * (m.fx.reach || 1) : 0, s.shot || 0, m.job === "snipe" ? 0.8 : 0);
    let targets;
    if (m.aoe && !far) { targets = tg; d *= m.aoe; }
    else targets = m.fx.all ? tg : m.fx.two ? tg.slice(0, 2) : [pick(tg, rnd)];
    targets.forEach(h => {
      const am = h.walk == null ? 1 + (acid[h.pos] || 0) : 1;
      N._shot = far ? { from: m.ref.id, kind: m.aoe || FIRE10.has(m.sp) ? "fire" : s.shot && m.sp === "goblin" ? "rock" : s.watch ? "eye" : "arrow" } : null;
      monHit11(S, N, m, h, d * (m.fx.all && !m.aoe ? 0.75 : 1) * am); N._shot = null;
      if (m.fx.steal) m.hp = Math.min(m.max, m.hp + Math.round(d * m.fx.steal));
      if (h.st !== "in") return;
      if (m.fx.net && rnd() < m.fx.net) h.stuck = Math.max(h.stuck, 1);
      /* 恐怖：hero30 の fear40（FEAR_ON40 で「逃げる」→「すくむ」）。リアルタイムで戦っている部屋は fp30 の一撃の側で当てるので、ここでは当てない（FEAR_ON40 のときだけ。エージェントF 11/30） */
      if (m.fx.scare && typeof fear40 === "function") { if (!(FEAR_ON40 && typeof rtOn30 === "function" && rtOn30(N, m.pos))) fear40(N, m, h, rnd); }
      else if (m.fx.scare && !h.boss && !h.flee && rnd() < m.fx.scare) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.scared, rnd), h.pos); }
    });
    if (rnd() < 0.08) { const l = monLine(m, "go"); if (l) say5(N, m.ref.nick, l, m.pos); }
  });
  N.mons.forEach(m => { if (m.down || !m.fx.heal) return; const al = N.mons.filter(o => !o.down && o.pos === m.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (al && al.hp < al.max) al.hp = Math.min(al.max, al.hp + Math.round(al.max * m.fx.heal)); });
  N.mons.forEach(m => { if (!m.down && m.s11 && m.s11.regen && m.hp < m.max) m.hp = Math.min(m.max, m.hp + Math.round(m.max * m.s11.regen)); });
  // 主
  if (!N.lord.down) { const tg = inRoom().filter(h => h.pos === L); if (tg.length) { if (!N.lordSpoke) { N.lordSpoke = 1; say5(N, tg[0].name, "お前がここの主か！", L); } hurtHero5(S, N, pick(tg, rnd), Math.round(N.lord.atk * (0.8 + rnd() * 0.4)), null); } }
  // 勇者の攻撃
  inRoom().forEach(h => {
    if (h.flee || h.stuck > 0) return;
    const sk = h.sk || {}, foes = monsAt(h.pos);
    const hex = foes.reduce((a, m) => a * (m.fx.hexAtk || 1), 1);
    let d = h.atk * (0.8 + rnd() * 0.4) * Math.max(0.75, hex) * (1 + 0.15 * (sk.sword || 0));
    if (sk.heal) { const low = inRoom().filter(o => o.pos === h.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (low && low.hp < low.max * 0.6 && rnd() < 0.7) { low.hp = Math.min(low.max, low.hp + Math.round(Math.pow(0.85, (h.hc23 = (h.hc23 || 0) + 1) - 1) * h.atk * 2.2 * (1 + 0.3 * (sk.heal - 1)))); low.poison = 0; return; } }
    if (foes.length) {
      const hit = (m, dd) => { let mul = 1; const s = m.s11 || {}; if (sk.holy && MON[m.sp].fam === "undead") mul = (1.3 + 0.3 * sk.holy) * (1 - Math.min(0.6, s.antiHoly || 0)); if (sk.fire) { mul = Math.max(mul, NATURE10.has(MON[m.sp].fam) ? 1.5 : 1) * (1 - Math.min(0.6, s.antiFire || 0)); } N._big = mul > 1; hitMon5(S, N, m, dd * mul, h); N._big = false; };
      if (sk.fire) { foes.forEach(m => hit(m, d * 0.7)); return; }
      if (typeof target19 === "function") { hit(target19(S, N, h, foes, rnd), d); return; }
      const guards = foes.filter(m => m.role === "tank" || m.guard);
      hit(pick(guards.length ? guards : foes, rnd), d);
    } else if (h.pos === L && !N.lord.down) { let dd = Math.round(d); if (N.lord.ward > 0) { const w = Math.min(N.lord.ward, dd); N.lord.ward -= w; dd -= w; } N.lord.hp -= dd; if (N.lord.hp <= 0) { N.lord.hp = 0; N.lord.down = true; } }
  });
  // 狩人：通路から、向かう部屋を撃つ
  live().forEach(h => { const sk = h.sk || {}; if (!sk.bow || h.flee || h.stuck > 0 || h.walk == null) return; const foes = monsAt(h.cor); if (!foes.length) return; N._big = false; hitMon5(S, N, pick(foes, rnd), h.atk * (0.8 + rnd() * 0.4) * 0.6, h); });
  live().forEach(h => { if (!h.flee && h.coward && h.hp < h.max * 0.2) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.flee, rnd), h.pos); } });
  if (N.lord.down || !N.heroes.some(h => h.st === "in" || h.st === "wait") || N.t >= MAX_T5) {
    N.done = true; N.heroes.filter(h => h.st === "in" || h.st === "wait").forEach(h => h.st = "escaped");
  }
}
// 地図（背番号で）と、盗まれた魔石
mapAfter10 = function (S, N, out) {
  S.map10 = S.map10 || {}; let add = 0; uid11(S);
  N.heroes.forEach(h => { if (h.st !== "escaped") return; (h.seen || []).forEach(i => { const r = S.path[i]; if (r && !S.map10[r.uid]) { S.map10[r.uid] = 1; add++; } }); });
  out.mapAdd = add; out.mapKnown = mapCount10(S);
  if (N.stolen) { const g = Math.min(S.dp, N.stolen); S.dp -= g; out.stolen = g; }
};
// 勇者が通った部屋を覚えておく
{ const _ent = enterSlot; enterSlot = function (S, N, h) { h.seen = h.seen || []; if (!h.seen.includes(h.pos)) h.seen.push(h.pos); return _ent(S, N, h); }; }
// 部屋に入る数は固定（ランダムな「高い天井」「狭い横穴」はなくす）
capOfSlot7 = (S, i) => capOfSlot(S, i);
TRAIT7_IDS.splice(0, TRAIT7_IDS.length, ...TRAIT7_IDS.filter(k => k !== "cavern" && k !== "narrow"));
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); S.path.forEach(r => { if (r.trait === "cavern" || r.trait === "narrow") r.trait = randTrait(Math.random, true); }); }; }

// ---------- 層の環境・部屋の特徴・機嫌はいったん全部なくす ----------
// 層の見た目（土の洞・墓所…）は残すが、ゲームには効かない。部屋の差は「用途」と「通路の長さ」だけ
moodAt = () => 0;
prefText = () => "";
floorTags = () => [];
MOOD_FACE = () => "";
{ const _er = ensureRoom7; ensureRoom7 = function (S) { _er(S); S.path.forEach((r, i) => { if (r.kind === "den" && i > 0) r.trait = "none"; }); }; }

// ---------- おまかせ配置 ----------
// 掘るのが得意な子（コボルト・掘削/宝石の鼻/働き者/怪力…）は鉱脈に固定。戦う子は本道。あとは空いている所へランダム
const MINERS11 = new Set(["kobold"]);
const mineApt11 = m => (skSum11(m).mine || 0) + (MINERS11.has(m.sp) ? 0.5 : 0);
function placeScore11(S, m, i) {
  const r = S.path[i]; if (!r || r.kind !== "den" || residents5(S, i).length >= capOfSlot7(S, i)) return null;
  const mine = mineApt11(m), role = MON[m.sp].role, fighter = ["tank", "sword", "bow", "hex", "rove"].includes(role);
  if (r.fac === "mine") return mine > 0 ? 10 + mine * 10 : 1 + Math.random();
  if (mine > 0) return 0;                       // 掘れる子はほかへ行かない
  if (r.side == null) return (fighter ? 4 : 2) + Math.random();
  if (r.fac === "train") return 1 + (skSum11(m).train || 0) * 5 + Math.random();
  if (r.fac === "bed") return 0.5 + Math.random();
  return Math.random();
}
bestRoom9 = function (S, sp, m) { m = m || { sp, sk: {}, lv: 1, evos: 0, plus: 0, quirk: "brave", exp: 0 }; let best = null, bv = -1; S.path.forEach((r, i) => { const v = placeScore11(S, m, i); if (v != null && v > bv) { bv = v; best = i; } }); return best; };
function autoPlace11(S) { let n = 0; S.mons.filter(m => m.home == null).sort((a, b) => mineApt11(b) - mineApt11(a)).forEach(m => { const b = bestRoom9(S, m.sp, m); if (b != null) { m.home = b; n++; } }); return n; }

// 魔王の書 → 主の刻印（主に刻んで強くする）
Object.assign(BOOK8.dp, { name: "蓄えの刻印" }); Object.assign(BOOK8.daily, { name: "魔脈の刻印" }); Object.assign(BOOK8.atk, { name: "牙の刻印" });
Object.assign(BOOK8.hp, { name: "鱗の刻印" }); Object.assign(BOOK8.xp, { name: "教えの刻印" }); Object.assign(BOOK8.lord, { name: "王の血" });

// ---------- 配合：レシピで新しい種族／同じ種族どうしで+1 ----------
const _bp11 = breedPreview5;
breedPreview5 = function (S, A, B) { const r = _bp11(S, A, B); if (r.sp && !r.special && A.sp !== B.sp) return { ok: false, why: "この2体の組み合わせはない（同じ種族どうしか、レシピの組み合わせ）" }; return r; };
// 今もっている魔物で作れる配合の一覧（作れる順）
function mixList11(S) {
  const best = (sp, not) => S.mons.filter(m => m.sp === sp && m !== not).sort((a, b) => b.lv - a.lv)[0];
  const out = [];
  HYB_IDS5.forEach(k => { const [x, y] = MON[k].parents, need = RECIPE_LV[MON[k].rank]; const a = best(x), b = best(y, a);
    const st = a && b ? (a.lv >= need && b.lv >= need ? "ok" : "lv") : a || b ? "one" : "none";
    out.push({ k, x, y, a, b, need, st, special: true }); });
  [...new Set(S.mons.map(m => m.sp))].forEach(sp => { const ms = S.mons.filter(m => m.sp === sp).sort((a, b) => b.lv - a.lv); if (ms.length < 2) return;
    out.push({ k: sp, x: sp, y: sp, a: ms[0], b: ms[1], need: 3, st: ms[1].lv >= 3 ? "ok" : "lv", special: false }); });
  const ord = { ok: 0, lv: 1, one: 2, none: 3 };
  return out.filter(o => o.st !== "none").sort((p, q) => ord[p.st] - ord[q.st] || (q.special - p.special));
}
