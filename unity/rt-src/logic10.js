// ================= proto10：スキル と「戦いで働くダンジョン」 =================
// ・魔物はスキルを持つ（生まれつき1つ＋働いた施設で覚える＋配合で親から受け継ぐ）。枠は 2＋進化回数
// ・ダンジョンの形が戦いに効く：通路の長さ（撃たれる・罠）、行き止まり（迷う）、見張り（待ち伏せ）、寝床（寝込みを襲われる）
// ・逃げた勇者は地図を持ち帰る。地図のある部屋では迷わず、待ち伏せも罠も見抜かれやすい
Object.assign(PREF7, { imp: { like: ["熱"], dis: ["湿"] }, kobold: { like: ["暗"], dis: ["光"] }, eye: { like: ["暗"], dis: ["光"] }, gargoyle: { like: ["冷"], dis: ["熱"] } });
const HAS_MAGIC10 = sp => MAGIC10.has(sp);

// ---------- スキルの持ち方 ----------
function skOf10(m) {
  if (!m.sk) { m.sk = {}; const k = INNATE10[m.sp]; if (k) m.sk[k] = 1; }
  if (!m.skp) m.skp = {};
  return m.sk;
}
let skL10 = (m, k) => skOf10(m)[k] || 0;
let skSlots10 = m => 2 + (m.evos || 0);
let skCount10 = m => Object.keys(skOf10(m)).length;
let skList10 = m => Object.entries(skOf10(m)).sort((a, b) => b[1] - a[1]);
let skChip10 = (k, L, H) => { const D = (H ? HSK10 : SK10)[k]; return D ? `<span class="skc" title="${D.name}">${D.icon}${D.name}${ROMAN22(L)}</span>` : ""; };
let skChips10 = m => skList10(m).map(([k, L]) => skChip10(k, L)).join("");
// その施設で覚えるスキルと、あと何日か
function skPlan10(S, m, i = m.home) {
  const r = S.path[i]; if (!r || r.kind !== "den") return null;
  const k = facSkill10(r.fac, m.sp); if (!k) return null;
  const L = skL10(m, k); if (L >= 3) return { k, L, max: true };
  if (!L && skCount10(m) >= skSlots10(m)) return { k, L, full: true };
  return { k, L, left: Math.max(1, SK_NEED10[L + 1] - (m.skp[k] || 0)) };
}
const _newMon10 = newMon5;
newMon5 = function (sp, lv, plus, rnd) { const m = _newMon10(sp, lv, plus, rnd); skOf10(m); return m; };
// 配合：子は生まれつきのスキル＋親のスキル（強い順に枠まで）を受け継ぐ
const _breed10 = breed5;
breed5 = function (S, idA, idB) {
  const A = S.mons.find(m => m.id === idA), B = S.mons.find(m => m.id === idB);
  const inh = A && B ? [...skList10(A), ...skList10(B)] : [];
  const r = _breed10(S, idA, idB); if (!r) return r;
  const c = r.m; skOf10(c); const got = [];
  inh.sort((a, b) => b[1] - a[1]).forEach(([k, L]) => { if (skL10(c, k) >= L) return; if (!c.sk[k] && skCount10(c) >= skSlots10(c)) return; c.sk[k] = L; got.push(k); });
  r.inherit = got;
  return r;
};
function forgetSkill10(S, id, k) { const m = S.mons.find(o => o.id === id); if (!m || !m.sk[k] || INNATE10[m.sp] === k) return false; delete m.sk[k]; delete m.skp[k]; return true; }

// ---------- 昼：働いた施設のスキルを覚える ----------
const _dayJobs10 = dayJobs9;
dayJobs9 = function (S, rep) {
  _dayJobs10(S, rep);
  rep.skills = rep.skills || []; rep.skFull = rep.skFull || [];
  S.mons.forEach(m => {
    if (rep.resting.includes(m)) return;
    const p = skPlan10(S, m); if (!p || p.max) return;
    if (p.full) { if (m.skFullNote !== p.k) { m.skFullNote = p.k; rep.skFull.push({ m, k: p.k }); } return; }
    m.skp[p.k] = (m.skp[p.k] || 0) + 1;
    if (m.skp[p.k] >= SK_NEED10[p.L + 1]) { m.sk[p.k] = p.L + 1; rep.skills.push({ m, k: p.k, L: p.L + 1 }); }
  });
};
// 怪力は掘る量も増やす。遠視の見張りはよく見える
const _jobGain10 = jobGain9;
jobGain9 = function (S, m, i = m.home) { const g = _jobGain10(S, m, i); if (g && g.dp) g.dp = Math.round(g.dp * (1 + 0.15 * skL10(m, "might"))); if (g && g.eye) g.eye += skL10(m, "eye"); return g; };
const _intel10 = intel9;
intel9 = S => _intel10(S) + S.mons.reduce((a, m) => { const r = S.path[m.home]; return a + (r && r.kind === "den" && r.fac === "watch" && !restLeft9(S, m) ? skL10(m, "eye") : 0); }, 0);

// ---------- ダンジョンの形（洞窟ビューと同じ乱数） ----------
function h10(S, i, k) { let x = ((S.seed || 7) * 73856093) ^ ((i + 1) * 19349663) ^ (k * 83492791); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) % 1000 / 1000; }
// 部屋 i の手前の通路の長さ（歩くターン数）。層をまたぐと階段ぶん長い
let corr10 = (S, i) => i <= 0 || !S.path[i] ? 0 : 1 + Math.floor(h10(S, i, 1) * 3) + (floorOf(S, i) !== floorOf(S, i - 1) ? 1 : 0);
// 部屋 i のわきに行き止まりがあるか（地図がないと迷う）
let alc10 = (S, i) => i > 0 && !!S.path[i] && S.path[i].kind === "den" && h10(S, i, 2) < 0.45;
let known10 = (S, i) => !!(S.map10 && S.map10[i]);
let mapCount10 = S => Object.keys(S.map10 || {}).filter(k => S.path[k]).length;
// 地図が古くなる：部屋の用途を変えた・掘った・入れ替えた所は分からなくなる
// 施設を変えても、勇者に知られた地図は消えない（11/15：安く地図をリセットできる穴をふさぐ）
const _dig10 = dig9; dig9 = function (S, theme, fac) { const li = lordIdx(S), ok = _dig10(S, theme, fac); if (ok && S.map10) { delete S.map10[li]; delete S.map10[lordIdx(S)]; } return ok; };
if (typeof swapRoom7 === "function") { const _sw = swapRoom7; swapRoom7 = function (S, a, b) { const ok = _sw(S, a, b); if (ok && S.map10) { delete S.map10[a]; delete S.map10[b]; } return ok; }; }
// 通路の罠：その部屋に住む「罠作り」が手前の通路に仕掛ける
function trapPow10(S, N, i) { return (N.mons || []).filter(m => !m.down && m.home === i && m.sk && m.sk.trap).reduce((a, m) => a + m.sk.trap * (8 + 2 * m.ref.lv), 0); }
let trapRooms10 = S => S.path.map((r, i) => i).filter(i => S.mons.some(m => m.home === i && !m.rest && skL10(m, "trap")));

// ---------- 夜：スキルを戦いに乗せる ----------
function heroSk10(S, h) {
  const sk = { ...(HJOB_SK10[h.job] || {}) }, fc = S.fc, add = fc && fc.hsk && fc.hsk[h.id];
  if (add) Object.entries(add).forEach(([k, L]) => { sk[k] = Math.min(3, (sk[k] || 0) + L); });
  return sk;
}
const _startNight10 = startNight8;
startNight8 = function (S, rnd) {
  const N = _startNight10(S, rnd);
  setupNight10(S, N);
  return N;
};
function setupNight10(S, N) {
  N.pops = N.pops || [];
  uid11(S); applySk11(S, N);
  N.heroes.forEach(h => { h.sk = heroSk10(S, h); h.walk = null; h.cor = null; h.maxPos = 0; });
  N.flags10 = {};
}
const _startScout10 = startScout9;
startScout9 = function (S, rnd) { const N = _startScout10(S, rnd); N.heroes.forEach(h => { h.sk = { ...(HJOB_SK10[h.job] || {}) }; h.walk = null; h.cor = null; h.maxPos = 0; }); return N; };

const pop10 = (N, room, text, cls = "warn") => { if (N.pops) N.pops.push({ k: "t", room, text, cls }); };
// 打たれた魔物（勇者のスキル込み）
hitMon5 = function (S, N, m, d, h) {
  d = Math.round(d * (m.fx.taken || 1) * (m.role === "tank" ? 0.85 : 1));
  m.hp -= d; m.xp += 1; m.hit = N.t;
  if (m.hp <= 0) {
    if (m.revive > 0) { m.revive--; m.hp = Math.round(m.max * 0.5); say5(N, m.ref.nick, "まだだ…！", m.pos); return; }
    m.hp = 0; m.down = true; const l = monLine(m, "down"); say5(N, m.ref.nick, l || "やられた…", m.pos, "bad");
  }
};
function stepNight5(S, N) {
  if (N.done) return;
  const rnd = N.rnd; N.t++;
  const L = lordIdx(S), F = N.flags10 || (N.flags10 = {});
  const live = () => N.heroes.filter(h => h.st === "in");
  const inRoom = () => N.heroes.filter(h => h.st === "in" && h.walk == null);
  const monsAt = i => N.mons.filter(m => !m.down && m.pos === i);
  const blocked = i => monsAt(i).length > 0 || (i === L && !N.lord.down);
  const partyEye = () => N.heroes.some(x => x.st === "in" && x.sk && x.sk.eye);
  // 部屋に着いたとき：迷う・待ち伏せ・寝込み
  const arrive = (h, i) => {
    h.pos = i; h.maxPos = Math.max(h.maxPos || 0, i); enterSlot(S, N, h);
    const kn = known10(S, i), eye = partyEye(), here = monsAt(i), R = S.path[i] || {};
    const tags = floorTags(S, i), lostP = tags.includes("暗") ? 0.55 : tags.includes("光") ? 0.25 : 0.4;
    if (alc10(S, i) && !kn && !eye && !F["lost" + i + ":" + h.id] && rnd() < lostP) { F["lost" + i + ":" + h.id] = 1; h.stuck = Math.max(h.stuck, 2); h.lostUntil = N.t + 3; if (!F["lostSay" + i]) { F["lostSay" + i] = 1; say5(N, h.name, "行き止まりだ…道をまちがえた", i); pop10(N, i, "迷った！", "info"); } }
    if (here.length && !kn && !eye && (R.fac === "watch" || here.some(m => m.sk && m.sk.eye)) && !F["amb" + i]) { F["amb" + i] = N.t; live().filter(x => x.pos === i && x.walk == null).forEach(x => { x.stuck = Math.max(x.stuck, 1); }); say5(N, h.name, "待ち伏せだ！", i, "bad"); pop10(N, i, "待ち伏せ！"); }
    if (here.length && R.fac === "bed" && N.time === "day" && !F["bed" + i] && !here.some(m => m.sk && m.sk.eye)) { F["bed" + i] = 1; here.forEach(m => { m.sleep = 2; }); say5(N, h.name, "寝てるぞ、今のうちだ！", i); pop10(N, i, "寝込みを襲われた！", "bad"); }
  };
  // 通路に入るとき：罠
  const enterCorr = (h, to) => {
    h.cor = to; h.walk = corr10(S, to);
    const pw = trapPow10(S, N, to); if (!pw || h.off["c" + to]) return; h.off["c" + to] = 1;
    const dis = 0.35 * ((h.sk && h.sk.disarm) || 0) + (known10(S, to) ? 0.3 : 0) + (partyEye() ? 0.15 : 0);
    if (rnd() < dis) { say5(N, h.name, "罠を外したぜ", to); return; }
    const trapper = N.mons.find(m => !m.down && m.home === to && m.sk && m.sk.trap) || null;
    hurtHero5(S, N, h, Math.round(pw * (0.85 + rnd() * 0.3)), trapper); say5(N, h.name, "痛っ、トゲ罠だ！", to); pop10(N, to, "トゲ罠！");
  };
  // 勇者が入る・進む・逃げる
  N.heroes.forEach(h => {
    if (h.st === "wait") { if (h.delay-- <= 0) { h.st = "in"; h.walk = null; h.cor = null; if (h.id < 2 || h.boss) say5(N, h.name, h.boss ? "この迷宮、俺が終わらせる！" : pick(HERO_LINES5.enter, rnd), 0); arrive(h, 0); } return; }
    if (h.st !== "in") return;
    if (h.stuck > 0) { h.stuck--; return; }
    if (h.walk != null) {
      if (h.flee) { h.walk = null; h.cor = null; return; }   // 引き返す
      if (--h.walk <= 0) { const to = h.cor; h.walk = null; h.cor = null; arrive(h, to); }
      return;
    }
    if (h.flee) { if ((N.t % 2) || (monsAt(h.pos).length && rnd() < 0.5)) return; h.pos--; if (h.pos < 0) { h.st = "escaped"; say5(N, h.name, h.loot ? "お宝いただき！" : "逃げきった…！", 0, "esc"); } return; }
    if (blocked(h.pos)) return;
    const r = S.path[h.pos];
    if (r.kind === "vault" && r.chest && (h.greedy || h.job === "thief")) { h.loot = r.chest; r.chest = 0; h.flee = true; say5(N, h.name, "宝箱だ！ ずらかるぞ！", h.pos, "esc"); return; }
    if (h.pos < L) enterCorr(h, h.pos + 1);
  });
  // 魔物が動く（遊び役はとなりの戦いに飛んでいく）
  N.mons.forEach(m => {
    if (m.down) return;
    if (inRoom().some(h => h.pos === m.pos)) return;
    if (m.role === "rove") {
      const R = m.fx.reach || 1; let best = null;
      inRoom().forEach(h => { const d = Math.abs(h.pos - m.home); if (d <= R && (best == null || Math.abs(h.pos - m.pos) < Math.abs(best - m.pos))) best = h.pos; });
      if (best != null && best !== m.pos) { m.pos += Math.sign(best - m.pos); return; }
    }
    if (m.pos !== m.home) m.pos += Math.sign(m.home - m.pos);
  });
  // 部屋の毒
  const roomPoison = {}; N.mons.forEach(m => { if (!m.down && m.fx.poison) roomPoison[m.pos] = (roomPoison[m.pos] || 0) + m.fx.poison * (m.fx.poisonMul || 1) * (1 + 0.1 * (m.ref.lv - 1)); });
  inRoom().forEach(h => { const p = Math.round((roomPoison[h.pos] || 0) + h.poison); if (p > 0) hurtHero5(S, N, h, p, roomPoison[h.pos] ? monsAt(h.pos).find(m => m.fx.poison) : null); });
  live().filter(h => h.walk != null && h.poison).forEach(h => hurtHero5(S, N, h, Math.round(h.poison), null));
  // 溶解：鎧が溶けた勇者はよく効く
  const acid = {}; N.mons.forEach(m => { if (!m.down && m.sk && m.sk.acid) acid[m.pos] = Math.max(acid[m.pos] || 0, m.sk.acid); });
  // 魔物の攻撃
  N.mons.forEach(m => {
    if (m.down) return;
    if (m.sleep > 0) { m.sleep--; return; }
    const sk = m.sk || {}, ranged = m.role === "bow" || sk.eye || sk.sling;
    let tg = inRoom().filter(h => h.pos === m.pos), far = false;
    if (!tg.length && ranged) {
      // 撃てるのは、この部屋の入口と出口から見通せる通路だけ（壁の向こうの部屋は撃てない）
      tg = live().filter(h => h.walk != null && (h.cor === m.pos || (h.cor === m.pos + 1 && h.pos === m.pos)));
      far = true;
    }
    if (!tg.length) return;
    let d = m.atk * (0.8 + rnd() * 0.4);
    if (m.first) { m.first = false; let f = (m.fx.first || 1) * m.quick; if (m.role === "gold" && S.path[m.pos].kind === "vault") f = Math.max(f, 3); if (F["amb" + m.pos] === N.t) f *= 1.3; d *= f; if (f >= 2) say5(N, m.ref.nick, "ガブッ！", m.pos); }
    if (far) d *= (m.role === "bow" ? 0.8 : sk.sling && !sk.eye ? 0.5 + 0.15 * sk.sling : 0.7) * (1 + 0.1 * (sk.eye || 0));
    let targets;
    if (sk.fire && !far) { targets = tg; d *= 0.55 + 0.1 * sk.fire; }
    else targets = m.fx.all ? tg : m.fx.two ? tg.slice(0, 2) : [pick(tg, rnd)];
    targets.forEach(h => {
      const am = h.walk == null ? 1 + 0.1 * (acid[h.pos] || 0) : 1;
      N._shot = far ? { from: m.ref.id, kind: sk.fire || FIRE10.has(m.sp) ? "fire" : sk.sling || m.sp === "goblin" ? "rock" : sk.eye ? "eye" : "arrow" } : null;
      hurtHero5(S, N, h, Math.round(d * (m.fx.all && !sk.fire ? 0.75 : 1) * am), m); m.xp += 1; N._shot = null;
      if (m.fx.steal) m.hp = Math.min(m.max, m.hp + Math.round(d * m.fx.steal));
      if (h.st !== "in") return;
      if (m.fx.net && rnd() < m.fx.net) h.stuck = Math.max(h.stuck, 1);
      if (sk.might && rnd() < 0.12 * sk.might) { h.stuck = Math.max(h.stuck, 1); if (!F["knock" + m.ref.id]) { F["knock" + m.ref.id] = 1; say5(N, h.name, "うっ…重い一撃だ", h.pos); } }
      if (m.fx.scare && typeof fear40 === "function") fear40(N, m, h, rnd);   /* 恐怖は hero30 の fear40 へ（この stepNight5 は logic11 の同名で上書きされていて今は使われない。そろえておくだけ） */
      else if (m.fx.scare && !h.boss && !h.flee && rnd() < m.fx.scare) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.scared, rnd), h.pos); }
    });
    if (rnd() < 0.08) { const l = monLine(m, "go"); if (l) say5(N, m.ref.nick, l, m.pos); }
  });
  // 回復役・再生
  N.mons.forEach(m => { if (m.down || !m.fx.heal) return; const al = N.mons.filter(o => !o.down && o.pos === m.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (al && al.hp < al.max) al.hp = Math.min(al.max, al.hp + Math.round(al.max * m.fx.heal)); });
  N.mons.forEach(m => { if (!m.down && m.sk && m.sk.regen && m.hp < m.max) m.hp = Math.min(m.max, m.hp + Math.round(m.max * (0.01 + 0.02 * m.sk.regen))); });
  // 主の攻撃
  if (!N.lord.down) { const tg = inRoom().filter(h => h.pos === L); if (tg.length) { if (!N.lordSpoke) { N.lordSpoke = 1; say5(N, tg[0].name, "お前がここの主か！", L); } hurtHero5(S, N, pick(tg, rnd), Math.round(N.lord.atk * (0.8 + rnd() * 0.4)), null); } }
  // 勇者の攻撃（スキル込み）
  inRoom().forEach(h => {
    if (h.flee || h.stuck > 0) return;
    const sk = h.sk || {}, foes = monsAt(h.pos);
    const hex = foes.reduce((a, m) => a * (m.fx.hexAtk || 1), 1);
    let d = h.atk * (0.8 + rnd() * 0.4) * Math.max(0.35, hex) * (1 + 0.15 * (sk.sword || 0));
    if (sk.heal) { const low = inRoom().filter(o => o.pos === h.pos).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (low && low.hp < low.max * 0.6 && rnd() < 0.7) { low.hp = Math.min(low.max, low.hp + Math.round(Math.pow(0.85, (h.hc23 = (h.hc23 || 0) + 1) - 1) * h.atk * 2.2 * (1 + 0.3 * (sk.heal - 1)))); low.poison = 0; return; } }
    if (foes.length) {
      const hit = (m, dd) => { let mul = 1; if (sk.holy && MON[m.sp].fam === "undead") mul = 1.3 + 0.3 * sk.holy; if (sk.fire && MON[m.sp].fam === "nature") mul = Math.max(mul, 1.5); N._big = mul > 1; hitMon5(S, N, m, dd * mul, h); N._big = false; };
      if (sk.fire) { foes.forEach(m => hit(m, d * 0.7)); return; }
      const guards = foes.filter(m => m.role === "tank" || (m.sk && m.sk.guard));
      hit(pick(guards.length ? guards : foes, rnd), d);
    } else if (h.pos === L && !N.lord.down) { N.lord.hp -= Math.round(d); if (N.lord.hp <= 0) { N.lord.hp = 0; N.lord.down = true; } }
  });
  // 狩人：通路から、またはとなりの部屋へ弓を撃つ
  live().forEach(h => {
    const sk = h.sk || {}; if (!sk.bow || h.flee || h.stuck > 0) return;
    const at = h.walk != null ? h.cor : null; if (at == null) return;   // 通路から、向かう部屋の中だけを狙える
    const foes = monsAt(at); if (!foes.length) return;
    N._big = false; hitMon5(S, N, pick(foes, rnd), h.atk * (0.8 + rnd() * 0.4) * 0.6, h);
  });
  // 逃げる判断
  live().forEach(h => { if (!h.flee && h.coward && h.hp < h.max * 0.2) { h.flee = true; say5(N, h.name, pick(HERO_LINES5.flee, rnd), h.pos); } });
  if (N.lord.down || !N.heroes.some(h => h.st === "in" || h.st === "wait") || N.t >= MAX_T5) {
    N.done = true; N.heroes.filter(h => h.st === "in" || h.st === "wait").forEach(h => h.st = "escaped");
  }
}
// 逃げた勇者が地図を持ち帰る
function mapAfter10(S, N, out) {
  S.map10 = S.map10 || {}; let add = 0;
  N.heroes.forEach(h => { if (h.st !== "escaped") return; for (let i = 0; i <= (h.maxPos || 0); i++) if (!S.map10[i] && S.path[i]) { S.map10[i] = 1; add++; } });
  out.mapAdd = add; out.mapKnown = mapCount10(S);
}
const _endRaid10 = endRaid9;
endRaid9 = function (S, N) { const out = _endRaid10(S, N); mapAfter10(S, N, out); return out; };
endScout9 = function (S, N) {
  const out = { scout: true, kills: N.kills.length, escaped: N.heroes.filter(h => h.st === "escaped" || h.st === "in" || h.st === "wait").length, dp: N.dp, lvups: [], evos: [], lordDown: N.lord.down };
  S.dp += N.dp; S.lord.hp = Math.max(0, N.lord.hp);
  N.mons.forEach(bm => { if (bm.xp) { const r = { lvups: out.lvups, evos: out.evos }; gainXp9(S, bm.ref, Math.round(bm.xp * XP_RATE7), r); } if (bm.down) bm.ref.rest = REST9; });
  mapAfter10(S, N, out);
  const fc = forecast9(S);
  if (out.escaped) fc.events.push({ t: `偵察が地図を持ち帰った（${out.mapKnown}部屋ぶん）`, bld: "guild", who: 0, day: S.day });
  else fc.events.push({ t: "偵察が帰ってこなかった…（中の様子が分からない）", bld: "inn", who: 0, day: S.day });
  if (N.lord.down) S.ended = true;
  return out;
};
// 新しい契約では勇者の地図もリセット
const _nextContract10 = nextContract9; nextContract9 = function (S) { S.map10 = {}; return _nextContract10(S); };

// ---------- 地上：勇者もスキルを磨いてくる（こちらの守りへの対策つき） ----------
function hskUp10(fc, jobs, k) {
  fc.hsk = fc.hsk || {};
  const idx = fc.jobs.map((j, i) => i).filter(i => jobs.includes(fc.jobs[i]));
  if (!idx.length) return false;
  const i = idx[Math.floor(Math.random() * idx.length)]; const cur = fc.hsk[i] = fc.hsk[i] || {};
  cur[k] = Math.min(2, (cur[k] || 0) + 1); fc.lastWho = i; return true;
}
const ALLJOB10 = ["warrior", "thief", "priest", "mage"];
PREP9.push(
  { t: "森で剣の修行をした（剣術+1）", bld: "forest", f: fc => hskUp10(fc, ["warrior"], "sword"), w: 0.7 },
  { t: "魔法屋で遠視の巻物を読んだ（遠視）", bld: "guild", f: fc => hskUp10(fc, ALLJOB10, "eye"), w: 0.4, k: "eye" },
  { t: "盗賊ギルドで罠外しを磨いた（罠外し+1）", bld: "guild", f: fc => hskUp10(fc, ["thief"], "disarm"), w: 0.4, k: "disarm" },
  { t: "教会で聖光を授かった（聖光+1）", bld: "church", f: fc => hskUp10(fc, ["priest"], "holy"), w: 0.4, k: "holy" },
  { t: "魔導書で火魔法を磨いた（火魔法+1）", bld: "guild", f: fc => hskUp10(fc, ["mage"], "fire"), w: 0.4, k: "fire" },
);
// こちらの守りに合わせて、効くスキルを選びやすくなる
const _prepDay10 = prepDay9;
prepDay9 = function (S) {
  if (!isRaid9(S) && (S.raidNo || 0) >= 2) {
    const tr = trapRooms10(S).length, eye = S.path.filter(r => r.kind === "den" && r.fac === "watch").length + S.mons.filter(m => skL10(m, "eye")).length;
    const und = S.mons.filter(m => m.home != null && MON[m.sp].fam === "undead").length, nat = S.mons.filter(m => m.home != null && MON[m.sp].fam === "nature").length;
    PREP9.forEach(e => { if (e.k === "disarm") e.w = 0.3 + 0.3 * tr; if (e.k === "eye") e.w = 0.3 + 0.2 * eye + 0.1 * S.path.filter((r, i) => alc10(S, i)).length; if (e.k === "holy") e.w = 0.3 + 0.25 * und; if (e.k === "fire") e.w = 0.3 + 0.3 * nat; });
  }
  const fc = S.fc, n0 = fc && fc.events ? fc.events.length : 0;
  _prepDay10(S);
  const f2 = S.fc; if (f2 && f2.events && f2.events.length > n0) { const e = f2.events[f2.events.length - 1], sk = PREP9.find(x => x.t === e.t && /\+1）|遠視/.test(x.t));
    if (sk && f2.lastWho == null) { e.t = "宿屋でぐっすり休んだ"; e.bld = "inn"; } else if (f2.lastWho != null) { e.who = f2.lastWho; } f2.lastWho = null; }
};
// 予報の勇者ひとりずつのスキル
const fcSk10 = (fc, i) => { const sk = { ...(HJOB_SK10[fc.jobs[i]] || {}) }; const add = fc.hsk && fc.hsk[i]; if (add) Object.entries(add).forEach(([k, L]) => { sk[k] = Math.min(3, (sk[k] || 0) + L); }); return sk; };

// ---------- 昼と夜を二択にしない：勇者は「いつ来るか」も選ぶ ----------
// 夜：魔物の時間。みんな起きていて攻撃+10%。寝床もちゃんと起きている
// 昼：魔物は仕事中。鉱脈・訓練場・巣の子は最初の1ターン出遅れる。寝床の子は寝込みを襲われる。見張り穴に誰かいれば出遅れない
// 勇者は寝床が多い・夜に強いダンジョンほど昼を選ぶ。見張りがいれば予報で分かる
const _forecast10 = forecast9;
forecast9 = function (S) {
  const fc = _forecast10(S);
  if (fc && !fc.time) {
    const beds = S.path.filter(r => r.kind === "den" && r.fac === "bed").length;
    const p = (S.raidNo || 0) < 2 ? 0 : 0.25 + 0.15 * Math.min(2, beds);
    fc.time = Math.random() < p ? "day" : "night";
  }
  return fc;
};
let watchOn10 = S => S.mons.some(m => m.home != null && S.path[m.home] && S.path[m.home].fac === "watch" && !restLeft9(S, m));
const _setup10 = setupNight10;
setupNight10 = function (S, N) {
  _setup10(S, N);
  const fc = S.fc, day = !N.scout && fc && fc.time === "day"; N.time = day ? "day" : "night";
  if (!day) { N.mons.forEach(bm => { bm.atk = Math.round(bm.atk * 1.1); }); return; }
  if (watchOn10(S)) { say5(N, "", "☀ 昼の襲撃！ 見張りの知らせで、みんな持ち場についた", 0, "combo"); return; }
  say5(N, "", "☀ 昼の襲撃！ 魔物たちは仕事中だ…", 0, "bad");
  N.mons.forEach(bm => { const r = S.path[bm.home] || {}; if (["mine", "train", "nest"].includes(r.fac)) bm.sleep = 1; });
};

// 狩人：行き止まりや見張りが多いダンジョンほど連れてくる
const _prepApply10 = prepApply9;
prepApply9 = function (S, fc) {
  const first = !fc.prep9; _prepApply10(S, fc);
  if (!first || (S.raidNo || 0) < 2) return;
  const alc = S.path.filter((r, i) => alc10(S, i)).length, wt = S.path.filter(r => r.kind === "den" && r.fac === "watch").length;
  const p = Math.min(0.75, 0.15 + 0.08 * alc + 0.2 * wt); let n = 0;
  for (let k = 0; k < (fc.jobs.length >= 5 ? 2 : 1); k++) if (Math.random() < p) { const i = fc.jobs.findIndex(j => j === "warrior" || j === "thief"); if (i >= 0) { fc.jobs[i] = "hunter"; n++; } }
  if (n) fc.events.push({ t: `入り組んだ迷宮だと聞いて、狩人を${n}人連れてきた`, bld: "guild", who: fc.jobs.indexOf("hunter") });
};
