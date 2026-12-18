// ================= weapon30：武器の道（全員1つ必ず持つ）。剣術→剣豪→剣聖 のように3段 =================
// 決定（2026-11-25 本人）：武器は生まれつき固定（変えるのは配合）。種族ごとに使える武器をしばる。
// 段は「夜に戦った回数」「昼の訓練」「配合で受け継ぐ」「書」で上がる。名前は和風の漢字。
const WPN30 = {
  sword:  { ic: "🗡", n: ["剣術", "剣豪", "剣聖"], fx: [{ atk: 0.06 }, { atk: 0.15, crit: 0.04 }, { atk: 0.28, crit: 0.08 }], t: "連続で斬る。剣聖は三日月の斬撃を飛ばす" },
  axe:    { ic: "🪓", n: ["斧術", "豪斧", "斧鬼"], fx: [{ atk: 0.08, stun: 0.02 }, { atk: 0.18, stun: 0.05 }, { atk: 0.32, stun: 0.09 }], t: "一撃が重い。たまに気絶させる" },
  spear:  { ic: "🔱", n: ["槍術", "槍豪", "槍聖"], fx: [{ atk: 0.05, first: 0.12 }, { atk: 0.13, first: 0.25 }, { atk: 0.24, first: 0.4 }], t: "長い間合い。最初の一突きが強い" },
  bow:    { ic: "🏹", n: ["弓術", "弓豪", "弓聖"], fx: [{ shot: 0.35 }, { shot: 0.55, crit: 0.04 }, { shot: 0.85, crit: 0.08 }], t: "離れて撃つ。見通しのない相手には当たらない" },
  magic:  { ic: "🔮", n: ["魔術", "魔導", "大魔導"], fx: [{ aoe: 0.2 }, { aoe: 0.35, hex: 0.03 }, { aoe: 0.55, hex: 0.06 }], t: "まとめて焼く。見通しのない相手には当たらない" },
  fang:   { ic: "🐾", n: ["爪術", "狩猟", "獣王"], fx: [{ atk: 0.05, bleed: 2 }, { atk: 0.12, bleed: 4 }, { atk: 0.22, bleed: 7, first: 0.15 }], t: "飛びかかって引き裂く。出血させる" },
  fist:   { ic: "👊", n: ["拳術", "拳豪", "拳聖"], fx: [{ atk: 0.05, stun: 0.03 }, { atk: 0.12, stun: 0.06 }, { atk: 0.22, stun: 0.1 }], t: "体ごとぶつかる。ふっとばす" },
  shield: { ic: "🛡", n: ["盾術", "鉄壁", "不動"], fx: [{ guard: 0.05, def: 0.03 }, { guard: 0.09, def: 0.06 }, { guard: 0.14, def: 0.1 }], t: "仲間をかばう。狙いを引きつける" },
  dagger: { ic: "🔪", n: ["短剣術", "暗殺", "影"], fx: [{ crit: 0.06, ambush: 0.15 }, { crit: 0.1, ambush: 0.3 }, { crit: 0.16, ambush: 0.5 }], t: "急所を突く。入ってきた瞬間が強い" },
};
const WXP30 = [0, 40, 130];   /* 段が上がる経験：段2で40、段3で130 */
// 種族ごとに使える武器（種族らしさ）。名前と一族と役割から決める
function wpAllowed30(sp) { const D = (typeof MON !== "undefined" && MON[sp]) || {}, fam = D.fam || "", role = D.role || "", s = sp || "";
  if (/slimeknight/.test(s)) return ["sword", "shield"]; if (/wolfrider/.test(s)) return ["spear", "bow"];
  if (/slime/.test(s) || fam === "slime") return ["fist"];
  if (/wolf|jackal|rat|bat|spider|chimera|salamander|dragon/.test(s)) return /dragon|salamander|chimera/.test(s) ? ["fang", "magic"] : ["fang"];
  if (/golem|gargoyle|mimic|chest|stone/.test(s) || fam === "matter") return ["fist", "shield"];
  if (/ghost|wraith|eye|lich|mind|fungus|myconid|spore|imp|ifrit|shaman|mage|count|vampire|maou/.test(s)) return /vampire|count/.test(s) ? ["magic", "sword"] : ["magic"];   /* 魔王は杖だけ（11/29 本人「魔王は杖でしょ」）。前のセーブで剣の子は wp30() が杖に直す（経験はそのまま） */
  if (/skeleton|bone|emberskel|warden/.test(s)) return ["sword", "shield", "bow", "spear"];
  if (/goblin|kobold|orc|sapper|ogre|ghoul|webgoblin|wolfrider|berserker|underlord|vaultkeeper/.test(s)) return /ogre|orc|berserker/.test(s) ? ["axe", "fist", "sword"] : ["sword", "axe", "bow", "spear", "dagger"];
  if (fam === "beast") return ["fang", "fist"]; if (fam === "undead") return ["sword", "magic"]; if (fam === "demon") return ["magic", "dagger"]; if (fam === "nature") return ["fang", "magic"]; if (fam === "dragon") return ["fang", "magic"];
  return role === "bow" ? ["bow"] : ["sword", "fist"]; }
// まだ武器のない子に決める：持っているスキルや役割に合う武器を優先、なければ種族の武器から（idで決まる）
function wpPick30(m) { const al = wpAllowed30(m.sp), sk = m.sk || {}, D = (typeof MON !== "undefined" && MON[m.sp]) || {}, pref = [];
  if (sk.sword || sk.twin) pref.push("sword"); if (sk.heavy || sk.might || sk.giantslayer) pref.push("axe"); if (sk.archer || sk.sling || sk.eye || D.role === "bow") pref.push("bow");
  if (sk.fire || sk.ice || sk.thunder || sk.dark || sk.inferno || sk.blizzard || D.role === "hex" || D.role === "heal") pref.push("magic"); if (sk.guard || sk.bastion || sk.phalanx || D.role === "tank") pref.push("shield");
  if (sk.assassin || sk.shadowstep || sk.ambush) pref.push("dagger"); if (sk.fang || sk.claw || sk.venomfang) pref.push("fang"); if (sk.rush || sk.quick) pref.push("spear");
  const ok = pref.find(k => al.includes(k)); if (ok) return ok; const al2 = WB_ON74 && wpMelee74(m) ? al.filter(k => k !== "bow") : al; const L = al2.length ? al2 : al; return L[Math.abs((m.id | 0) * 7 + 3) % L.length]; }
/* WB_ON74（12/3 監査）：近くで戦う体の子（ゴブリン・骸骨など）にも、番号で弓が当たり、勇者の目の前まで駆けよって弓を射ていた（矢が1mだけ飛ぶ）。近くで戦う体の子には弓を選ばない。
   すでに弓で、まだ武器の経験が0の子は選び直す（育てた弓はそのまま）。?wb74=0 で前のまま */
var WB_ON74 = true; try { const q = /[?&]wb74(?:=(\d))?/.exec(location.search); if (q) WB_ON74 = q[1] !== "0"; } catch (e) {}
function wpMelee74(m) { try { const b = body30({ sp: m.sp, role: m.role, s11: m.s11, job: m.job, ref: m, fx: m.fx }, false); return !b.ranged && !b.heal; } catch (e) { return false; } }
function wp30(m) { if (!m) return null; if (!m.wp30 || !WPN30[m.wp30.k] || !wpAllowed30(m.sp).includes(m.wp30.k) || (WB_ON74 && m.wp30.k === "bow" && !(m.wp30.xp > 0) && !m.wp30.keep74 && !(m.wp30.keep74 = !(wpMelee74(m) && wpPick30(m) !== "bow")))) m.wp30 = { k: wpPick30(m), xp: (m.wp30 && m.wp30.xp) || 0 }; return m.wp30; }
const wpTier30 = m => { const w = wp30(m); return w ? (w.xp >= WXP30[2] ? 3 : w.xp >= WXP30[1] ? 2 : 1) : 1; };
const wpName30 = m => { const w = wp30(m); return w ? WPN30[w.k].n[wpTier30(m) - 1] : ""; };
// 経験を足す。段が上がったら知らせる
function wpGain30(m, n, why) { const w = wp30(m); if (!w || !(n > 0)) return; const t0 = wpTier30(m); w.xp = Math.min(9999, w.xp + n); const t1 = wpTier30(m);
  if (t1 > t0 && !(typeof S !== "undefined" && S && S.sim23)) { const nm = WPN30[w.k].n[t1 - 1]; (S.wpNews30 = S.wpNews30 || []).push(`${m.nick}が「${nm}」になった！`); try { toast(`${WPN30[w.k].ic} ${m.nick}が「${nm}」になった！`); } catch (e) {} } }
// 強さ：スキルの合計に、武器の道のぶんを足す
skSum11 = (prev => function (m) { const o = prev.apply(this, arguments) || {}; try { const w = wp30(m); if (w) { const f = WPN30[w.k].fx[wpTier30(m) - 1]; Object.keys(f).forEach(k => { o[k] = (o[k] || 0) + f[k]; }); } } catch (e) {} return o; })(skSum11);
// 夜：たたいた回数・倒した数で経験
stepNight5 = (prev => function (S0, N0) { const r = prev.apply(this, arguments); try { const H = N0 && N0.hit25 || []; N0.wpi30 = N0.wpi30 || 0; while (N0.wpi30 < H.length) { const e = H[N0.wpi30++]; if (!e.a || e.a[0] !== "m") continue; const m = S0.mons.find(q => "m" + q.id === e.a); if (m) wpGain30(m, e.kill ? 6 : 1, "night"); } } catch (e) {} return r; })(stepNight5);
// 昼：訓練台のある層に住む子は毎朝すこし上がる（教え上手がいるともっと）
nextDay = (prev => function () { try { if (S && !N) S.mons.forEach(m => { const R = S.path[m.home]; if (!R) return; const tr = typeof hasFac12 === "function" && hasFac12(R, "train"); if (!tr) return; const tut = S.mons.some(o => o !== m && o.home === m.home && o.sk && o.sk.tutor); wpGain30(m, tut ? 6 : 4, "train"); }); } catch (e) {} return prev.apply(this, arguments); })(nextDay);
// 配合：子は親のどちらかの武器（種族で使えるもの）を受け継ぎ、親の経験の半分から始まる
breed5 = (prev => function (S0, idA, idB) { const a = S0.mons.find(m => m.id === idA), b = S0.mons.find(m => m.id === idB), wa = a && wp30(a), wb = b && wp30(b); const r = prev.apply(this, arguments);
  try { if (r && r.m) { const al = wpAllowed30(r.m.sp), cand = [wa, wb].filter(w => w && al.includes(w.k)).sort((p, q) => q.xp - p.xp); r.m.wp30 = cand[0] ? { k: cand[0].k, xp: Math.floor(cand[0].xp / 2) } : { k: wpPick30(r.m), xp: 0 }; } } catch (e) {} return r; })(breed5);
// 魔物のカードに武器の道を出す
monCard = (prev => function (id) { const h = prev.apply(this, arguments); try { const m = S.mons.find(o => o.id === id); if (!m) return h; const w = wp30(m), D = WPN30[w.k], t = wpTier30(m), nx = WXP30[t] != null ? WXP30[t] : null;
  const bar = nx ? Math.round(100 * (w.xp - WXP30[t - 1]) / (nx - WXP30[t - 1])) : 100, line = `<div class="box wp30"><div class="lab" style="margin:0 0 4px">武器の道</div><div style="display:flex;align-items:center;gap:8px"><b style="font-size:16px">${D.ic} ${D.n[t - 1]}</b><span class="hint">${D.n.map((x, k) => k < t ? `<b>${x}</b>` : x).join(" → ")}</span></div><div style="height:6px;border-radius:3px;background:#3a2c22;margin:6px 0"><i style="display:block;height:100%;width:${bar}%;background:#e8b84a;border-radius:3px"></i></div><div class="hint">${D.t}。${nx ? `次の段まで あと${nx - w.xp}（夜に戦う・訓練・配合・書で上がる）` : "極めた"}</div></div>`;
  return h.replace('<div class="box"><div class="lab" style="margin:0 0 4px">スキル', line + '<div class="box"><div class="lab" style="margin:0 0 4px">特技'); } catch (e) { return h; } })(monCard);
// 📖 武器の書：読ませると武器の道の経験+60（どの武器でも使える）。宝箱のスキルの書のうち3割がこれになる
openChest19 = (prev => function (S2, c) { if (c && c.kind === "skill" && Math.random() < 0.3) { S2.wbk30 = (S2.wbk30 || 0) + 1; return { text: "📖 武器の書", sub: "読ませた子の武器の道が進む（経験+60）。魔物のカードから読ませる", sp: null, evos: [] }; } return prev.apply(this, arguments); })(openChest19);
monCard = (prev => function (id) { const h = prev.apply(this, arguments); try { const m = S.mons.find(o => o.id === id); if (!m || N || !(S.wbk30 > 0) || wpTier30(m) >= 3) return h; return h.replace('<div class="box wp30">', `<div class="tok27"><button data-a="wbk30" data-v="${m.id}" style="background:#3a2a14;border-color:#d0a050;color:#ffe0a0">📖 武器の書を読ませる（${S.wbk30}冊）</button></div><div class="box wp30">`); } catch (e) { return h; } })(monCard);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="wbk30"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault(); const m = S.mons.find(o => o.id === +b.dataset.v); if (!m || !(S.wbk30 > 0)) return; S.wbk30--; wpGain30(m, 60, "book"); try { toast(`📖 ${m.nick}の${WPN30[wp30(m).k].n[0]}が進んだ`); save(); } catch (e) {} modal = () => monCard(m.id); render(); }, true);
// 「剣術」は武器の道になったので、特技としてはもう出ない（持っている子はそのまま）
pickSkill11 = (prev => function (fam, have, rnd) { const h2 = Object.assign({}, have || {}, { sword: 1 }); return prev.call(this, fam, h2, rnd); })(pickSkill11);
/* 配合の頂点を少し見せる（本人「配合は見えすぎもダメだが、頂点は少し見えていた方がいい」）：いちばん上の2体を影で、あと何世代かと、知っている親だけ見せる */
function apex30() { try { const ids = HYB_IDS5.filter(k => MON[k].rank === Math.max(...HYB_IDS5.map(q => MON[q].rank))), own = new Set(S.mons.map(m => m.sp)), known = sp => S.dex.includes(sp) || own.has(sp);
  const dep = (sp, seen = new Set()) => { if (own.has(sp)) return 0; const P = MON[sp] && MON[sp].parents; if (!P || seen.has(sp)) return 0; seen.add(sp); return 1 + Math.max(...P.map(x => dep(x, seen))); };
  const sil = sp => `<span style="display:inline-block;filter:brightness(0) drop-shadow(0 0 6px #e8b84a88)">${img(sp, 0, "sp", "width:54px;height:54px")}</span>`, face = sp => known(sp) ? `<span title="${esc(MON[sp].forms[0][0])}">${img(sp, 0, "sp", "width:28px;height:28px")}</span>` : `<span class="q" style="display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;border:1px dashed #6a5444;border-radius:8px">？</span>`;
  return `<div class="box" style="background:linear-gradient(135deg,#2a1d12,#1a120c);border:1px solid #8a6a3a;margin:8px 0"><div style="display:flex;align-items:baseline;gap:8px"><b>🏔 配合の頂点</b><small class="hint">いちばん上の魔物。まだ姿は見えない</small></div><div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:6px">${ids.map(k => { const d = dep(k), nm = known(k) ? MON[k].forms[0][0] : MON[k].forms[0][0].slice(0, 1) + "？".repeat(Math.max(1, MON[k].forms[0][0].length - 1)), P = MON[k].parents;
    return `<div style="display:flex;align-items:center;gap:8px">${known(k) ? img(k, 0, "sp", "width:54px;height:54px") : sil(k)}<div><b style="font-size:15px">${esc(nm)}</b><div class="hint">${d ? `あと<b>${d}</b>世代` : "作れる！"}</div><div style="display:flex;gap:4px;align-items:center;margin-top:3px">${face(P[0])}<small>＋</small>${face(P[1])}</div></div></div>`; }).join("")}</div></div>`; } catch (e) { return ""; } }
mixScreen = (prev => function () { const h = prev.apply(this, arguments); try { return h.replace("</div>", "</div>" + apex30()); } catch (e) { return h; } })(mixScreen);
/* 教師の効き目を見せる（本人「教師役を作ってもどれだけ伸びたか分からない」）：朝の報告に、だれがだれに教えて経験が何倍になったかを出す */
function teachNote30() { try { const out = []; S.path.forEach((r, i) => { const t = teacher18(S, i); if (!t) return; const kids = S.mons.filter(m => m.home === i && m !== t && !restLeft9(S, m) && jobOf12(S, m) === "train"); if (!kids.length) { out.push(`🎓 <b>${esc(t.nick)}</b>：教える子がいない（📚鍛える役の子を同じ部屋に）`); return; }
    const mul = kids.map(m => teachMul18(t, m)), av = mul.reduce((a, b) => a + b, 0) / mul.length; let add = 0; kids.forEach(m => { try { const g = jobGain9(S, m, i); if (g && g.xp) add += g.xp - Math.round(g.xp / teachMul18(t, m)); } catch (e) {} });
    out.push(`🎓 <b>${esc(t.nick)}</b>が${kids.map(m => esc(m.nick)).join("・")}に教えた：経験 <b>×${av.toFixed(2)}</b>${add > 0 ? `（教えた分 +${add}）` : ""}`); });
  return out.length ? `<div class="box" style="text-align:left;margin:6px auto;max-width:520px;font-size:13px;line-height:1.6">${out.join("<br>")}</div>` : ""; } catch (e) { return ""; } }
resultStage15 = (prev => function (r) { let h = prev(r); try { if (r.dawnOnly || r.d28) { const n = teachNote30(); if (n) { const at = h.indexOf('<button class="main big" data-a="stagenext"'); h = at > 0 ? h.slice(0, at) + n + h.slice(at) : h + n; } } } catch (e) {} return h; })(resultStage15);
/* 主の間に魔物を1〜2体（本人「主の間にも魔物を1〜2体置けるようにしていいのでは」）：近衛。昼はいつもの部屋で働き、夜だけ主のそばで戦う（そのぶん元の部屋は手薄になる） */
/* 11/29 エージェントM：2体まで → 主の間のコスト32まで（本人の決定：LORD_CAP を合計32に）。主の間に住む大物もこの32に入る */
const guards30 = () => ((S && S.guard30) || []).filter(id => S.mons.some(m => m.id === id)).slice(0, COST_ON31 ? 99 : 2);
startNight8 = (prev => function (S0, rnd) { const N0 = prev.apply(this, arguments); try { const LI = S0.path.findIndex(r => r.kind === "lord"), G = (S0.guard30 || []).slice(0, COST_ON31 ? 99 : 2); if (LI >= 0 && G.length && N0 && N0.mons) N0.mons.forEach(bm => { if (bm.ref && G.includes(bm.ref.id)) { bm.home = bm.pos = LI; bm.guard30 = 1; } }); } catch (e) {} return N0; })(startNight8);
lordModal = (prev => function () { let h = prev.apply(this, arguments); try { const G = guards30(), cand = S.mons.filter(m => m.home != null).sort((a, b) => b.lv - a.lv).slice(0, 12);
  const box = `<div class="box" style="margin:8px 0"><b>🛡 近衛（主の間で一緒に戦う）</b> <small class="hint">${COST_ON31 ? costLab31(S, lordIdx(S)) + "・1体まで" + lim31(S, lordIdx(S)).one : "2体まで"}。昼はいつもの部屋で働き、夜は主のそばへ。元の部屋はそのぶん手薄になる</small><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${cand.map(m => `<button data-a="gd30" data-v="${m.id}" class="${G.includes(m.id) ? "main" : ""}" style="display:flex;align-items:center;gap:4px;padding:4px 8px">${img(m.sp, m.evos || 0, "sp", "width:26px;height:26px")}<span>${esc(m.nick)}<small> Lv${m.lv}${COST_ON31 ? "・コスト" + cost31(m) : ""}</small></span>${G.includes(m.id) ? "✔" : ""}</button>`).join("")}</div></div>`;
  const ci = h.indexOf("📜"), at = ci > 0 ? h.lastIndexOf("<div", ci) : h.lastIndexOf("<button"); return at > 0 ? h.slice(0, at) + box + h.slice(at) : h + box; } catch (e) { return h; } })(lordModal);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="gd30"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault(); const id = +b.dataset.v; let G = guards30(); if (G.includes(id)) G = G.filter(x => x !== id); else { const m = S.mons.find(o => o.id === id), w = COST_ON31 ? (m ? why31(S, lordIdx(S), m) : "") : (G.length >= 2 ? "2体まで" : ""); if (w) { try { toast(COST_ON31 ? `近衛にできない：${w}` : "近衛は2体まで"); } catch (e) {} return; } G.push(id); } S.guard30 = G; try { save(); } catch (e) {} render(); }, true);
