// ================= proto23：10人の試遊で見つかったことを直す =================
// ---------- 1) 閉じても、宝箱・卵・進化・襲撃の結果を取りこぼさない ----------
// 保存するたびに「まだ見ていない演出」を S.pend23 に書いておき、次に開いたら順番に見せる
const PEND23 = ["chest", "egg", "evo", "result"];
const ref23 = m => m && m.id != null ? { id: m.id, __ref23: 1 } : m, unref23 = m => m && m.__ref23 ? S.mons.find(o => o.id === m.id) || null : m;
const pendOut23 = q => { const o = { ...q }; delete o.step; delete o.out; delete o.auto23; o.m = ref23(o.m); if (o.more23) o.more23 = o.more23.map(e => ({ ...e, m: ref23(e.m) })); return o; };
const pendIn23 = q => { const o = { ...q }; o.m = unref23(o.m); if (o.more23) o.more23 = o.more23.map(e => ({ ...e, m: unref23(e.m) })).filter(e => e.m); return o; };
{ const _sv = save; save = function () {
  try { if (S) { const L = [];
    if (stage && stage.k === "chest" && stage.step > 0 && stage.out && stage.out.feed && !stage.out.fed) L.push({ ...stage, fsel: [], keep23: 1 });
    else if (stage && PEND23.includes(stage.k) && !(stage.k === "chest" && stage.step > 0) && !(stage.k === "egg" && !stage.m)) L.push(pendOut23(stage));
    queue.forEach(q => { if (PEND23.includes(q.k)) L.push(pendOut23(q)); });
    if (L.length) S.pend23 = L; else delete S.pend23; } } catch (e) {}
  return _sv.apply(this, arguments);
}; }
const PENDLOAD23 = S && Array.isArray(S.pend23) ? S.pend23.map(pendIn23).filter(q => q.k !== "egg" || q.m) : [];
// ---------- 2) 襲撃のとちゅうで閉じたら、その襲撃を最初から見せる（前は、見えないまま決着していた） ----------
{ const _eg = enterGame; enterGame = function () {
  _eg.apply(this, arguments);
  try {
    if (PENDLOAD23.length) { queue.unshift(...PENDLOAD23.splice(0)); delete S.pend23; if (!stage && !modal) { const k = queue[0] && queue[0].keep23 ? queue.shift() : null; if (k) { stage = k; render(); } else nextStage(); } }
    if (RESUME23 && S.raidPending && !N && !S.ended) { RESUME23 = false; dayRep = newRep9(); N = startRaid9(S); N.pops = []; view = "night"; CV.heroes = {}; caveFollow = true;
      stage = null; modal = null; render(); tick(); setTimeout(() => toast("閉じる前の襲撃のつづき"), 300); }
    RESUME23 = false;
  } catch (e) { console.error(e); RESUME23 = false; }
}; }
{ const _cd = closeDay; closeDay = function () { const r = _cd.apply(this, arguments); save(); return r; }; }
{ const _er = endRaid; endRaid = function () { const r = _er.apply(this, arguments); save(); return r; }; }
// ---------- 3) けがで休んでいる子も、襲撃が来たら無理をして戦う（体力半分・攻撃8割） ----------
// 前は休みの子が全員いなくなり、主がひとりで倒される夜があった（なにも起きないまま負ける）
{ const _sn7 = startNight7; startNight7 = function (S, rnd) {
  const hurt = S.mons.filter(m => m.rest && m.home != null && !fullHeal7(S, m.home)), keep = hurt.map(m => m.rest);
  hurt.forEach(m => { m.rest = 0; });
  try { const N = _sn7.call(this, S, rnd);
    N.mons.forEach(bm => { if (hurt.includes(bm.ref)) { bm.hp = Math.max(1, Math.round(bm.hp * 0.5)); bm.atk = Math.round(bm.atk * 0.8); bm.hurt23 = 1; } });
    return N;
  } finally { hurt.forEach((m, k) => { if (!m.rest) m.rest = keep[k]; }); }
}; }
const rng23 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// ---------- 4) 襲撃の前日から「危ない度」を出す：いまの並びで5回ためして、どこまで攻めこまれるか ----------
// 並べかえると変わる。見張る子がいなくても出す（ここで対策を考えるのが、このゲームのいちばんの判断）
// 襲撃の乱数の種：ゲームの種と、何回目の襲撃かで決まる（開き直しても同じ）
const seed23 = S => 1 + Math.abs(((S.seed || 7) * 2654435761 + ((S.contract && S.contract.lv) || 1) * 97 + (S.raidNo || 0) * 7919) | 0) % 1000000000;
let dng23 = { key: "", v: null };
function danger23() {
  if (S && !S.raidSeed23) S.raidSeed23 = seed23(S);
  const key = JSON.stringify([S.prep23 || {}, S.heat23 || 0, S.day, S.path.length, S.path.map(r => facsOf12(r).join()), S.mons.map(m => [m.id, m.home, m.job, m.job19, m.rest, m.lv, m.evos, m.hp, (m.sk || []).length]), (() => { try { return [lordMax5(S), lordAtk5(S), S.lordHp, JSON.stringify(S.lord || 0), JSON.stringify((S.meta && S.meta.book) || 0), (S.meta && S.meta.k25 && S.meta.k25.got || []).length, JSON.stringify(S.fc && S.fc.heroes ? S.fc.heroes.map(h => [h.job, h.lv]) : 0)]; } catch (e) { return 0; } })()]);   /* 主を鍛えた・刻印・かけら・勇者の顔ぶれでも出し直す（主を鍛えても予報が変わらなかった） */
  if (dng23.key === key) return dng23.v;
  const S0 = S, base = JSON.stringify(S0), U0 = UID5, res = [];
  const R0 = Math.random, seed0 = S0.raidSeed23 || (S0.seed || 1) * 31 + S0.day;
  try { for (let t = 0; t < 8; t++) { S = JSON.parse(base); S.sim23 = 1; S.fc = S0.fc ? JSON.parse(JSON.stringify(S0.fc)) : null;
      const g0 = rng23(seed0); Math.random = g0;   /* 来る勇者は本番と同じ顔ぶれ。戦いの運だけ8通り */
      const N2 = startRaid9(S, g0); const gr = t ? rng23(seed0 + t * 7919) : g0; Math.random = gr; N2.rnd = gr; let g = 0; while (!N2.done && g++ < 4000) stepNight5(S, N2); Math.random = R0;
      const li = S.path.findIndex(r => r.kind === "lord");
      res.push({ md: N2.mons.filter(b => b.down || b.hp <= 0).length, deep: Math.max(0, ...N2.heroes.map(h => h.maxPos || h.pos || 0)), li, lordLoss: N2.lord ? Math.max(0, (N2.lord.max || 0) - N2.lord.hp) / Math.max(1, N2.lord.max || 1) : 0, down: N2.lord && N2.lord.hp <= 0, esc: N2.heroes.filter(h => h.st === "escaped").length }); }
  } catch (e) { console.error(e); } finally { Math.random = R0; S = S0; UID5 = U0; }
  if (!res.length) return null;
  const li = res[0].li, dens = S.path.filter(r => r.kind === "den").length;
  const v = { downs: res.filter(o => o.down).length, lord: res.filter(o => o.lordLoss > 0).length, deep: Math.round(res.reduce((a, o) => a + Math.min(o.deep, li), 0) / res.length * 10) / 10, li, dens, esc: res.reduce((a, o) => a + o.esc, 0) / res.length };
  v.md = res.reduce((a, o) => a + o.md, 0) / res.length;
  const n = res.length; v.n = n;
  const nm = Math.max(1, S.mons.filter(m => m.home != null).length);
  v.lv = v.downs >= n * 0.5 ? 3 : v.downs >= 2 || v.lord >= n * 0.4 || v.md >= nm * 0.6 || v.esc >= 2 ? 2 : v.deep >= Math.max(1, li - 1) || v.lord || v.esc >= 0.6 || v.md >= 3 ? 1 : 0;
  // ひとこと理由
  const R = S.path[Math.min(li, Math.max(0, Math.round(v.deep)))];
  v.why = v.lv === 0 ? "" : v.lord ? "主の間まで来られそう" : v.esc >= 0.6 ? `平均${v.esc.toFixed(1)}人に逃げられそう` : v.md >= 3 ? `魔物が${Math.round(v.md)}体ほどやられそう` : `${R ? roomTitle(S, S.path.indexOf(R)) : "奥"}まで来られそう`;
  dng23 = { key, v }; return v;
}
const DNG23 = [["🟢", "余裕", "入口で止まりそう"], ["🟡", "注意", "魔物がやられるか、逃げられそう"], ["🟠", "危ない", "主まで届きそう"], ["🔴", "負けそう", "主が倒れることが多い"]];
{ const _rb = raidBox; raidBox = function () {
  let h = _rb(); try { const dr = daysToRaid9(S); if (!h || dr == null || dr > 0 || N) return h;   // 前の日は顔ぶれが決まらず外れやすいので、襲撃の当日だけ出す
    const v = danger23(); if (!v) return h; if (dr === 0) S.dlv23 = { day: S.day, lv: v.lv }; const D = DNG23[v.lv], hurt = S.mons.filter(m => m.home != null && restLeft9(S, m)).length;
    const add = `<div class="dng23 l${v.lv}"><b>${D[0]} 危ない度：${D[1]}</b><span>いまの並びで${v.n || 5}回ためすと：${v.why || D[2]}${v.downs ? `（${v.n || 5}回中${v.downs}回 主が倒れる）` : v.lord ? `（${v.n || 5}回中${v.lord}回 主が傷つく）` : ""}</span>${hurt ? `<span class="bad">💤 けがの子${hurt}体は、体力半分で戦う</span>` : ""}${v.lv >= 2 ? advice23(v) : ""}${v.lv >= 2 ? `<span class="bad">主が倒れると、この周回は終わり。DP（いま${fmt8(S.dp)}）は転生すると魂になる（💎400で1）。いま使って守るか、残して魂にするか</span>` : ""}<span class="hint">並べかえ・罠・寝床・準備で変わる</span></div>` + (typeof prepBox23 === "function" ? prepBox23() : "");
    const at = h.lastIndexOf("</div>"); return h.slice(0, at) + add + h.slice(at);
  } catch (e) { console.error(e); return h; } }; }
// ---------- 5) 楽勝が続くと、うわさが広まって勇者が強くなる（悪名の熱） ----------
// 入口の部屋だけで全員倒せた夜が続くと、次の勇者は強く（そのぶんLvが上がり、落とすDPと経験も増える）。
// 主まで届かれたら少し冷める。4回目の襲撃から。これで「9日目から先は何もしなくても勝てる」をなくす
const heat23 = S => 0;   /* 11/24：「楽勝が続くと次の勇者が強くなる」をやめた（勇者は何回目の襲撃かで決める。完封の次に急に崩れる崖の原因だった） */
{ const _sr = startRaid9; startRaid9 = function (S, rnd) { const N = _sr.apply(this, arguments);
  try { const k0 = heat23(S); if (N && !N.scout && k0 > 0) { N.heroes.forEach(h => { const k = k0 * (h.boss && S.day < CONTRACT_LEN9 ? 0.6 : 1); h.max = Math.round(h.max * (1 + k)); h.hp = h.max; h.atk = Math.round(h.atk * (1 + k * 0.7)); }); N.heat23 = k0; } } catch (e) {}   /* 27：ボスの夜は全員の熱を4割引き→ボスだけ4割引き（ボスの夜だけ楽で、次の夜に急にきつくなる崖をなくす） */
  // 26：回を重ねるほど勇者を少しずつ強く（テストで30日・10回の襲撃が考えなしで全勝できたため）
  try { if (N && !N.scout && S.day < CONTRACT_LEN9) { const rn = Math.max(0, (S.raidNo || 0) - 1), bm = 1 + 0.035 * rn, ba = 1 + 0.025 * rn; N.heroes.forEach(h => { h.max = Math.round(h.max * bm); h.hp = h.max; h.atk = Math.round(h.atk * ba); }); } } catch (e) {}
  return N; }; }
{ const _er = endRaid9; endRaid9 = function (S, N) {
  try { if (!N.scout) {
    const dens = S.path.map((r, i) => r.kind === "den" ? i : -1).filter(i => i >= 0), li = S.path.findIndex(r => r.kind === "lord");
    const deep = Math.max(0, ...N.heroes.map(h => h.maxPos || 0)), esc = N.heroes.filter(h => h.st === "escaped").length, hurt = N.lord && N.lord.hp < (N.lord.max || 0);
    let d = 0; if (N.lord && N.lord.down) d = -0.3; else if (hurt || N.lastStand23) d = -0.2; else { const fl = S.dlv23 && S.dlv23.day === S.day ? S.dlv23.lv : 0; d = [0.18, 0.09, 0.03, 0][fl] || 0; }   /* 主が無傷なら毎回すこし強く（逃げられても）。崖はボス4割・ぎりぎり生存・危ない度で和らげる */   // 押されている夜は熱を上げない（見えないまま溜まって最後に崖、をなくす）
    S.heat23 = Math.max(0, Math.min(1.2, heat23(S) + d));   /* 上限3→1.2：楽勝が続いたあと急に勇者が倍以上の強さになる崖（15→18日目）をなだらかに */ N.heatD23 = d; } } catch (e) {}
  return _er.apply(this, arguments); }; }
// ---------- 6) 店の値段はレア度で変わる（SSRとNが同じ値段だった）。DPの使いみちにもなる ----------
{ const _p = price5; price5 = (sp, o) => { const b = _p(sp, o); if (!o) return b; const v = b * [1, 1.5, 2.2, 3][Math.max(0, RARS19.indexOf(o.rar || "N"))] * (o.shiny19 ? 1.6 : 1); const cap = (typeof S !== "undefined" && S ? 400 + 30 * (S.day || 1) : 1e9); return Math.round(Math.min(v, Math.max(b, cap)) / 10) * 10; }; }   // SSRでも数日ためれば届く値段まで（💎2080で届かない、をなくす）
// ---------- 7) 夜の戦闘を見やすく：上の黒い帯をなくし、下に「勇者の体力・どこにいるか・できごと」を出す ----------
// ×1 はゆっくり（1歩0.45秒）。×3 は今までの×3と同じぐらい
tick = function () { clearTimeout(timer); if (!N) return; timer = setTimeout(() => { stepNight5(S, N); if (N.done) { render(); timer = setTimeout(() => { if (N && N.done) endRaid(); }, speed === 3 ? 600 : 1300); return; } if (Date.now() - touchT > 600) render(); else caveUpdate(); tick(); }, speed === 3 ? 150 : 450); };
function bpanel23() {
  if (!N) return "";
  const st = h => h.st === "dead" ? "💀" : h.st === "escaped" ? "🏃逃げた" : h.st === "wait" ? "入口の外" : (h.walk != null ? "🚶" : "") + (S.path[h.pos] ? (S.path[h.pos].kind === "lord" ? "👑主の間" : roomTitle(S, h.pos)) : "") + "";
  const bar = (v, m, c) => `<i class="hb23"><i style="width:${Math.max(0, Math.min(100, v / Math.max(1, m) * 100))}%;background:${c}"></i></i>`;
  const H = N.heroes.map(h => `<div class="br23 ${h.st}">${img(heroId(h), heroTier(h.lv, h.boss), "sp", "width:22px;height:22px")}<b>${esc(h.name)}</b>${bar(h.hp, h.max, h.st === "dead" ? "#555" : "#e05040")}<small>${st(h)}</small></div>`).join("");
  const L = N.lord ? `<div class="br23 lord">👑<b>主</b>${bar(N.lord.hp, N.lord.max || 300, "#e0b030")}<small>${N.lord.hp}/${N.lord.max || 300}</small></div>` : "";
  const rooms = [...new Set((N.mons || []).map(b => b.home))].filter(i => i != null && S.path[i]).sort((a, b) => a - b);
  const A = rooms.length ? `<div class="al23">${rooms.map(i => { const bs = N.mons.filter(b => b.home === i), up = bs.filter(b => !b.down && b.hp > 0), hp = up.reduce((a, b) => a + b.hp, 0), mx = bs.reduce((a, b) => a + b.max, 0);
    return `<span class="${up.length ? "" : "dead"}"><b>${esc(roomTitle(S, i)).replace(/[🛡🗺⛏]/gu, "").replace(/️/g, "")}</b> 👾${up.length}/${bs.length}${bar(hp, mx, "#50c070")}</span>`; }).join("")}</div>` : "";
  const ev = (N.events || []).slice(-3).reverse().map(e => `<div class="ev23 ${e.kind || ""}">${e.who ? `${esc(e.who)}「${esc(e.text)}」` : esc(e.text)}</div>`).join("");
  return `<div class="bp23">${L}${H}${A}<div class="evs23">${ev}</div></div>`;
}
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const host = document.getElementById("cavehost"), cv = host && host.querySelector(".cave"); if (!cv || !N) return;
  let bp = host.querySelector(".bp23"); const html = bpanel23(); if (!bp) { cv.insertAdjacentHTML("afterend", html); } else bp.outerHTML = html;
} catch (e) {} }; }
{ const _cu = caveUpdate; caveUpdate = function () { const r = _cu.apply(this, arguments); try { const bp = document.querySelector("#cavehost .bp23"); if (bp && N) bp.outerHTML = bpanel23(); } catch (e) {} return r; }; }
// ---------- 8) 何が効いたか：勇者へのダメージを「戦う・狙撃・罠/通路・毒」に分けて、結果に出す ----------
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer) {
  try { if (h.st === "in" && d > 0) { const D = N.dmg23 || (N.dmg23 = {}), k = killer === N.lord || (killer && killer.lord) ? "lord" : !killer ? (h.walk != null && N._tr24 && N._tr24.t === N.t ? "trap" : "poison") : h.walk != null ? "trap" : killer.job === "snipe" ? "snipe" : "fight";
    // 大盾：狙撃と罠のダメージを減らす（狙撃ばかりのダンジョンには、盾を持った勇者が来る）
    const sh = h.sk && h.sk.shield; if (sh && (k === "snipe" || k === "trap")) { d = Math.max(1, Math.round(d * (1 - (0.3 + 0.15 * sh)))); if (!(N.flags10 = N.flags10 || {})["sh" + h.name]) { N.flags10["sh" + h.name] = 1; pop10(N, h.pos, "🛡大盾で防いだ！", "warn"); } }
    D[k] = (D[k] || 0) + Math.min(d, Math.max(0, h.hp)); } } catch (e) {}
  return _hh.call(this, S, N, h, d, killer); }; }
{ const _rr = raidResult15; raidResult15 = function (S, N) { const r = _rr.apply(this, arguments); try { r.dmg23 = { ...(N.dmg23 || {}) }; r.combo23 = [...new Set(Object.values(N.combo19 || {}).flat())]; r.heat23 = N.heat23 || 0; r.heatD23 = null; } catch (e) {} return r; }; }
const DMGN23 = { fight: ["⚔️", "戦う", "#d06040"], snipe: ["🏹", "狙撃", "#40a0d0"], trap: ["🪤", "罠・通路", "#c0a030"], poison: ["☠️", "毒など", "#80c040"], lord: ["👑", "主", "#e0b030"] };
{ const _rs = resultStage15; resultStage15 = function (r) { let h = _rs(r); try {
  const D = r.dmg23 || {}, tot = Object.values(D).reduce((a, b) => a + b, 0); if (!tot) return h;
  const ks = Object.keys(DMGN23).filter(k => D[k] > 0).sort((a, b) => D[b] - D[a]);
  const add = `<div class="dmg23"><div class="lab2">何が効いた？（勇者へのダメージ）</div><div class="dbar23">${ks.map(k => `<i style="width:${D[k] / tot * 100}%;background:${DMGN23[k][2]}"></i>`).join("")}</div><div class="dl23">${ks.map(k => `<span>${DMGN23[k][0]}${DMGN23[k][1]} <b>${Math.round(D[k] / tot * 100)}%</b></span>`).join("")}</div>${(r.combo23 || []).length ? `<div class="hint">陣形：${r.combo23.map(c => COMBO19[c] ? COMBO19[c].icon + COMBO19[c].name : "").join("・")}</div>` : ""}</div>`;
  const at = h.indexOf('<div class="rs-grid">'); h = at >= 0 ? h.slice(0, at) + add + h.slice(at) : h + add;
  if (false && S.heat23 != null && (S.raidNo || 0) >= 3) h += `<div class="hint" style="text-align:center">🔥 うわさの熱：${Math.round((S.heat23 || 0) * 100)}%（楽勝が続くと、次の勇者が強くなる）</div>`;
} catch (e) {} return h; }; }
// 見おわった演出は、閉じて開き直しても出し直さない（次へ進むたびに保存）
{ const _ns = nextStage; nextStage = function () { const r = _ns.apply(this, arguments); try { save(); } catch (e) {} return r; }; }
// ---------- 9) 襲撃のとちゅうで閉じても、同じ勇者がもう一度来る（開き直して結果を変えるズルをなくす） ----------
const rng23_unused = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
{ const _nd = nextDay; nextDay = function () { if (S && !S.raidSeed23) S.raidSeed23 = seed23(S); return _nd.apply(this, arguments); }; }
{ const _er = endRaid; endRaid = function () { if (S) delete S.raidSeed23; return _er.apply(this, arguments); }; }
{ const _sr = startRaid9; startRaid9 = function (S, rnd) {
  if (rnd || !S.raidSeed23 || S.sim23) return _sr.apply(this, arguments);
  const R = Math.random, g = rng23(S.raidSeed23); Math.random = g; try { const N = _sr.call(this, S, g); N.rnd = g; return N; } finally { Math.random = R; } }; }
// ---------- 10) 掘る：表示した値段と、実際に減るDPをそろえる ----------
{ const _dt = digTpl13; digTpl13 = function (S, k, corr) { const want = tplCost13(S, k, corr || 1), d0 = S.dp; const r = _dt.apply(this, arguments); if (r !== false) S.dp = d0 - want; return r; }; }
// ---------- 11) 図鑑：出会っていない魔物は、黒いシルエットと「？？？」だけ（ネタバレしない） ----------
const divEnd23 = (h, at) => { let d = 0, i = at; const re = /<\/?div\b/g; re.lastIndex = at; let m; while ((m = re.exec(h))) { d += m[0] === "<div" ? 1 : -1; if (d === 0) return h.indexOf(">", m.index) + 1; } return h.length; };
{ const _dm = dexModal; dexModal = function () {
  const seen = new Set([...(S.dex || []), ...(metaOf8(S).dex || [])]);
  if (DX && !seen.has(DX)) { const D = MON[DX];
    return `<div class="card"><div class="big"><span class="sil23">${img(DX, 0, "sp", "width:112px;height:112px")}</span></div><div><div class="h2">？？？</div><div>${rk(DX)}</div><div class="hint">まだ出会っていない</div></div></div>
      <div class="hint">${D.parents ? "配合でしか生まれないらしい…" : "店にふらっと現れることがある"}</div><div class="pk"><button data-a="dex">← 図鑑</button><button data-a="close">閉じる</button></div>`; }
  const M = metaOf8(S), F = M.form23 || (M.form23 = {}); S.mons.forEach(m => { F[m.sp] = Math.max(F[m.sp] || 0, m.evos || 0); });
  const fseen = k => F[k] || 0;
  if (DX && seen.has(DX)) { let h = _dm.apply(this, arguments); const a = h.indexOf('<div class="forms">'); if (a < 0) return h; const D = MON[DX];
    const forms = `<div class="forms">${D.forms.map((Fm, k) => k <= fseen(DX) ? `<div class="f">${img(DX, k)}<div>${Fm[0]}</div><div>${k ? "Lv" + EVO_LV5[k - 1] : ""}</div><div class="hint" style="font-size:11px">${fxLine(Fm[1])}</div></div>` : `<div class="f"><span class="sil23">${img(DX, k)}</span><div>？？？</div><div>Lv${EVO_LV5[k - 1]}</div></div>`).join("")}</div>`;
    return h.slice(0, a) + forms + h.slice(divEnd23(h, a)); }
  let h = _dm.apply(this, arguments); const at = h.indexOf('<div class="dexg">'); if (at < 0) return h;
  const grid = `<div class="dexg">${MON_IDS.map(k => seen.has(k) ? `<div class="dexc have" data-a="dexsp" data-v="${k}"><div class="fs">${[0, 1, 2].map(f => f <= fseen(k) ? img(k, f) : `<span class="sil23">${img(k, f)}</span>`).join("")}</div><b>${MON[k].forms[0][0]}</b><span>${rk(k)}${roleTag(k)}</span></div>`
    : `<div class="dexc no" data-a="dexsp" data-v="${k}"><div class="fs"><span class="sil23">${img(k, 0)}</span></div><b>？？？</b><span>${rk(k)}</span></div>`).join("")}</div>`;
  return h.slice(0, at) + grid + h.slice(divEnd23(h, at));
}; }
// ---------- 12) 進化の演出は1タップで（「おや…？」は少し待つと自動で進む） ----------
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (stage && stage.k === "evo" && stage.step === 0 && !stage.auto23) { const st = stage; st.auto23 = 1; setTimeout(() => { if (stage === st && st.step === 0) { flash(); st.step = 1; render(); } }, 900); } } catch (e) {} }; }
// ---------- 13) 「迎え撃つ」は1回で：前の日から顔ぶれは見えているので、紹介をはさまずに始める（指令だけ上に出す） ----------
{ const _nd = nextDay; nextDay = function () { const r = _nd.apply(this, arguments);
  try { if (stage && stage.k === "raid" && N && !N.scout) { stage = null; render(); tick(); const od = N.order16 && N.order16.name, ht = N.heat23 || 0; if (od) setTimeout(() => toast(`📜 指令：${od}`), 200); if (ht) setTimeout(() => toast(`🔥 楽勝のうわさで、腕利きが来た（+${Math.round(ht * 100)}%）`), 1600); } } catch (e) {}
  return r; }; }
// ---------- 14) やること：同じボタン（全体おまかせ）は1つだけ ----------
{ const _t = todo13; todo13 = function (S) { const L = _t(S), seen = new Set(); return L.filter(t => { if (!t.a) return true; const k = t.a + ":" + (t.v ?? ""); if (seen.has(k)) return false; seen.add(k); return true; }); }; }

// ---------- 15) 進化がいくつも重なったら、1枚にまとめて1タップで ----------
{ const _ns = nextStage; nextStage = function () {
  if (queue.length && queue[0].k === "evo" && queue.filter(q => q.k === "evo").length >= 2) { const first = queue.shift(), more = queue.filter(q => q.k === "evo"); queue = queue.filter(q => q.k !== "evo"); queue.unshift({ ...first, more23: more }); }
  return _ns.apply(this, arguments); }; }
evoStage = (prev => function (e) { let h = prev(e); try { if (stage.step === 0 && e.more23 && e.more23.length) h = h.replace('<div class="hint">タップで見守る</div>', `<div class="hint">ほかに${e.more23.length}体も…！ タップで見守る</div>`);
  if (stage.step === 1 && e.more23 && e.more23.length) h = h.replace('<button class="main" data-a="stagenext">', `<div class="evm23">${e.more23.map(x => { const f = formOf(x.m); return `<div class="row">${img(x.m.sp, x.m.evos, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(x.m.nick)}</b>：${esc(x.before.name)} → <b class="gold">${esc(f[0])}</b><br><small>体力 ${x.before.hp}→${monHp5(x.m)}　攻撃 ${x.before.atk}→${monAtk5(x.m)}</small></div></div>`; }).join("")}</div><button class="main" data-a="stagenext">`);
} catch (e2) {} return h; })(evoStage);

// ---------- 16) 勇者は「何が効いたか」を覚えて、次の襲撃で対策してくる ----------
// 狙撃ばかり → 大盾（狙撃・罠が効きにくい）／罠ばかり → 盗賊をふやす／入口の殴り合いばかり → 戦士が剣術を鍛える
HSK10.shield = { name: "大盾", icon: "🛡", text: L => `狙撃・罠のダメージ -${30 + 15 * L}%` };
{ const _er = endRaid9; endRaid9 = function (S, N) { try { if (!N.scout) { const D = N.dmg23 || {}, t = Object.values(D).reduce((a, b) => a + b, 0); if (t > 0) S.last23 = { snipe: (D.snipe || 0) / t, trap: (D.trap || 0) / t, fight: (D.fight || 0) / t }; } } catch (e) {} return _er.apply(this, arguments); }; }
{ const _pa = prepApply9; prepApply9 = function (S, fc) { const first = !fc.prep9; _pa(S, fc); if (!first || (S.raidNo || 0) < 3 || !S.last23) return;
  try { const L = S.last23, n = fc.jobs.length; fc.hsk = fc.hsk || {}; const add = (i, k, v) => { const c = fc.hsk[i] = fc.hsk[i] || {}; c[k] = Math.min(3, (c[k] || 0) + v); };
    if (L.snipe >= 0.4) { const lv = L.snipe >= 0.6 ? 2 : 1; fc.jobs.forEach((j, i) => { if (j === "warrior" || (lv >= 2 && i % 2 === 0)) add(i, "shield", lv); });
      fc.events.push({ t: `「矢が雨のように降る」と聞いて、大盾を持ってきた`, bld: "smith", who: Math.max(0, fc.jobs.indexOf("warrior")) }); }
    if (L.trap >= 0.35) { const i = fc.jobs.findIndex(j => j !== "thief" && j !== "priest"); if (i >= 0) { fc.jobs[i] = "thief"; fc.events.push({ t: `罠だらけと聞いて、盗賊を雇った`, bld: "guild", who: i }); } }
    if (L.fight >= 0.75 && n >= 3) { fc.jobs.forEach((j, i) => { if (j === "warrior") add(i, "sword", 1); }); fc.events.push({ t: `入口の魔物が手ごわいと聞いて、剣を鍛え直した`, bld: "smith", who: Math.max(0, fc.jobs.indexOf("warrior")) }); }
  } catch (e) { console.error(e); } }; }
// ---------- 17) お金の表記を💎にそろえる（「DP 120」「120DP」→「💎120」）。言葉の「DP」はそのまま ----------
const dpTx23 = t => t.replace(/DP\s?([+\-−]?\d)/g, "💎$1").replace(/([+\-−]?[\d,]+)\s?DP(?![A-Za-z])/g, "💎$1").replace(/DP/g, "💎");
function dpFix23(root) { if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = n.nodeValue; if (v.includes("DP")) { const v2 = dpTx23(v); if (v2 !== v) n.nodeValue = v2; } } }
{ const _r = render; render = function () { _r.apply(this, arguments); try { dpFix23(document.body); } catch (e) {} }; }
{ const _t = toast; toast = function (m, ...a) { return _t.call(this, typeof m === "string" ? dpTx23(m) : m, ...a); }; }
// ---------- 18) 迎え撃つ準備：襲撃の前日と当日に、DPを使って一晩だけ守りを固める（たまったDPの使いみち） ----------
// 危ない度にもすぐ反映される（買うと🟠→🟡のように下がる）。襲撃が終わると消える
const PREP23 = { feast: ["🍖", "前夜のごちそう", "全員の体力+20%", 1.5], arrow: ["🏹", "矢の補充", "狙う子の攻撃+40%", 1], trap: ["🪤", "罠の追加", "罠の威力+60%", 1], ward: ["🔮", "主の結界", "主の結界が大きく増える（日ごとに強く）", 1.2] };
// 値段は日数と、いま持っているDPで上がる（ため込むほど高くつく＝ためずに使う理由）
let prepCost23 = (S, k) => { const P = S.prep23 || {}; if (P[k]) return P[k]; return Math.round(Math.max(60, 20 + 6 * S.day, S.dp * 0.15) * (1 + 0.6 * (((S.contract && S.contract.lv) || 1) - 1)) * PREP23[k][3] / 10) * 10; };
const prepOf23 = S => S.prep23 || (S.prep23 = {});
{ const _sr = startRaid9; startRaid9 = function (S, rnd) { const N = _sr.apply(this, arguments);
  try { const P = S.prep23 || {}; if (N && !N.scout) {
    if (P.feast) N.mons.forEach(b => { b.max = Math.round(b.max * 1.2); b.hp = Math.round(b.hp * 1.2); });
    if (P.arrow) N.mons.forEach(b => { if (b.job === "snipe") b.atk = Math.round(b.atk * 1.4); });
    if (P.ward && N.lord) { const w = 250 + 40 * (S.day || 1); N.lord.wardMax = (N.lord.wardMax || 0) + w; N.lord.ward = (N.lord.ward || 0) + w; }
    N.prep23 = { ...P }; } } catch (e) {} return N; }; }
trapPow10 = (prev => function (S, N, i) { const v = prev(S, N, i); return N && N.prep23 && N.prep23.trap ? Math.round(v * 1.6) : v; })(trapPow10);
{ const _er = endRaid9; endRaid9 = function (S, N) { const r = _er.apply(this, arguments); if (!N.scout) S.prep23 = {}; return r; }; }
function prepBox23() {
  const P = prepOf23(S);
  return `<div class="prep23"><div class="lab2">🛡 迎え撃つ準備<span class="hint">　今夜だけ。DPの使いみち</span></div><div class="pg23">${Object.keys(PREP23).map(k => { const D = PREP23[k], c = prepCost23(S, k), on = !!P[k];
    return `<button class="${on ? "on" : ""}" data-a="prep23" data-v="${k}" ${!on && S.dp < c ? "disabled" : ""}><b>${D[0]}${D[1]}</b><small>${D[2]}</small><i>${on ? "✓ 準備した（もどす）" : "💎" + fmt8(c)}</i></button>`; }).join("")}</div></div>`;
}
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="prep23"]'); if (!b || !S) return; ev.stopPropagation(); const k = b.dataset.v, P = prepOf23(S), c = prepCost23(S, k);
  if (P[k]) { S.dp += P[k]; delete P[k]; toast(`${PREP23[k][1]}をやめた（💎${fmt8(c)}もどった）`); } else if (S.dp >= c) { S.dp -= c; P[k] = c; sfx16("coin"); toast(`${PREP23[k][0]}${PREP23[k][1]}：${PREP23[k][2]}（今夜だけ）`); } else return;
  dng23.key = ""; save(); render(); }, true);

// ---------- 19) 細かい直し（3回目の試遊から） ----------
// 襲撃の前日・当日は「次に来る勇者」を毎日開いておく（準備ボタンに気づけるように）。開いたら中身が見えるところまで動かす
{ let fday = -1; const _r = render; render = function () { try { if (S && S.day !== fday && daysToRaid9(S) != null && daysToRaid9(S) <= 1) { fday = S.day; if (typeof fold21 !== "undefined") fold21.fc = true; } } catch (e) {} return _r.apply(this, arguments); }; }
// （開いたときに自動で動かすのはやめた：上の危ない度・準備が隠れるため）
// 「⏩ 襲撃の日まで」は進化で止めない（進化は着いた朝にまとめて出る）
{ const _rd = runDay9; let skip = false; skipToRaid = (prev => function () { skip = true; try { return prev.apply(this, arguments); } finally { skip = false; } })(skipToRaid);
  runDay9 = function () { const r = _rd.apply(this, arguments); if (skip && r && r.evos && r.evos.length) { queue.push(...r.evos.map(e => ({ k: "evo", ...e }))); r.evos = []; } return r; }; }
// 毎朝おまかせがオンなら、ごちそうは自分で選ばずに、おまかせで食べさせる
{ const _oc = openChest19; openChest19 = function (S, c) { const o = _oc(S, c); try { if (o && o.feed && o.awaken) { const { ms, rep, lv0 } = feedApply19(S, [], 1, true); o.fed = true; o.text = "👑 覚醒"; o.sub = ms.map(m => `${m.nick} Lv${lv0.get(m.id)}→<b>${m.lv}</b>！`).join("・"); o.sp = ms[0] ? ms[0].sp : null; (rep.evos || []).forEach(e => queue.push({ k: "evo", ...e })); }
    else if (o && o.feed && !o.awaken) { const ex0 = new Map(S.mons.map(m => [m.id, (m.exp || 0) / Math.max(1, expNext5(m))])); const { ms, rep, lv0 } = feedApply19(S, [], o.feed, false); o.fed = true; o.text = "🍖 ごちそう"; o.sub = ms.map(m => m.lv > lv0.get(m.id) ? `${m.nick} Lv${lv0.get(m.id)}→<b>${m.lv}</b>` : `${m.nick} 経験+${Math.max(1, Math.round(((m.exp || 0) / Math.max(1, expNext5(m)) - ex0.get(m.id)) * 100))}%`).join("・"); o.sp = ms[0] ? ms[0].sp : null; (rep.evos || []).forEach(e => queue.push({ k: "evo", ...e })); } } catch (e) {} return o; }; }
// 名前：案内役の「キキ」と勇者の名前を、魔物にはつけない
{ const ban = new Set(["キキ", ...HERO_NAMES5]); const _nm = newMon5; newMon5 = function () { const m = _nm.apply(this, arguments); try { let k = 0; while (m && ban.has(m.nick) && k++ < 20) { const m2 = _nm.apply(this, arguments); m.nick = m2.nick; } } catch (e) {} return m; }; }
// 店でSR以上を呼んだら光らせる
{ const _b = buy5; buy5 = function (S, i) { const o = S.shop && S.shop[i], rr = o && o.rar, sh = o && o.shiny19; const m = _b.apply(this, arguments);
  try { if (m && (rr === "SR" || rr === "SSR" || sh)) { setTimeout(() => { flash(); sfx16(rr === "SSR" ? "hatch" : "win"); const el = document.createElement("div"); el.className = "buy23 r" + (rr || "");
      el.innerHTML = `<div class="rays19"></div><b>${sh ? "✨色違い " : ""}${rr || ""}</b>${img(m.sp, 0, "sp", "width:120px;height:120px")}<i>${esc(m.nick)}（${monName5(m)}）が来た！</i><small>体力${monHp5(m)}・攻撃${monAtk5(m)}</small><span>タップで閉じる</span>`;
      el.addEventListener("click", () => el.remove()); document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }, 50); } } catch (e) {} return m; }; }
// ---------- 20) おまかせで並べ直しても、いま掘っている子はそのまま（稼ぎが落ちないように。動かしたいときは手で） ----------
{ const _aa = autoAll19; autoAll19 = function (S) {
  const keep = S.mons.filter(m => !m.job && m.home != null && !restLeft9(S, m) && jobOf12(S, m) === "mine");
  // けがの子も動かさない（休みは1日なので、寝床へ運ぶと治ったあと部屋がかたよる）
  const rest = S.mons.filter(m => !m.job && m.home != null && restLeft9(S, m)), rj = rest.map(m => m.job19);
  keep.forEach(m => { m.job = "mine"; m.keep23 = 1; }); rest.forEach(m => { m.job = "guard"; m.keep23 = 2; });
  try { return _aa.apply(this, arguments); }
  finally { keep.forEach(m => { if (m.keep23) { delete m.keep23; m.job = null; m.job19 = "mine"; m.job19h = m.home; } });
    rest.forEach((m, k) => { if (m.keep23) { delete m.keep23; m.job = null; m.job19 = rj[k]; } }); } }; }

// ---------- 21) 💎の入りを絞る：襲撃で落とす💎は6割に（中盤から💎があふれて「何でも買える」になっていた） ----------
{ const _er = endRaid9; endRaid9 = function (S, N) { const d0 = S.dp; const out = _er.apply(this, arguments);
  try { if (!N.scout) { const g = S.dp - d0; if (g > 0) { const k = gainK23(d0), keep = Math.round(g * k); S.dp = d0 + keep; S.gain23 = { n: S.raidNo, v: keep, k }; if (out) { out.dp = Math.round((out.dp || 0) * k); } } } } catch (e) {} return out; }; }   // 襲撃で入る💎（深さ・ボーナス込み）を6割に。ため込むほど減る
// ---------- 22) 夜のカメラ：いちばん奥まで来た勇者の階を映す（B2・主の間へ降りたら追いかける） ----------
{ const _r = render; render = function () { try { if (N && caveFollow && typeof floorOf === "function") { const hs = N.heroes.filter(h => h.st === "in"); if (hs.length) { const p = Math.max(...hs.map(h => h.pos || 0)), f = floorOf(S, Math.min(p, S.path.length - 1)); if (f != null && f >= 0 && caveFloor !== f) { caveFloor = f; } } } } catch (e) {} return _r.apply(this, arguments); }; }

// 危ない夜は「何をすれば下がるか」を、準備ごとに試して見せる
let adv23 = { key: "", h: "" };
function advice23(v) {
  const P = prepOf23(S), ks = Object.keys(PREP23).filter(k => !P[k]); if (!ks.length) return "";
  const key = dng23.key + "|" + ks.join(); if (adv23.key === key) return adv23.h;
  const save0 = dng23, out = [];
  try { ks.forEach(k => { S.prep23 = { ...P, [k]: 1 }; dng23 = { key: "", v: null }; const w = danger23(); out.push([k, w ? w.lv : v.lv]); });
    S.prep23 = { ...P, ...Object.fromEntries(ks.map(k => [k, 1])) }; dng23 = { key: "", v: null }; const all = danger23(); out.push(["all", all ? all.lv : v.lv]); }
  finally { S.prep23 = P; dng23 = save0; }
  const best = out.filter(([k]) => k !== "all").sort((a, b) => a[1] - b[1]);
  const h = `<span class="hint">💡 ためしてみると：${best.slice(0, 2).map(([k, l]) => `${PREP23[k][0]}${PREP23[k][1]}→${DNG23[l][0]}`).join("　")}${out.find(o => o[0] === "all") ? `　全部→${DNG23[out.find(o => o[0] === "all")[1]][0]}` : ""}</span>`;
  adv23 = { key, h }; return h;
}
// ---------- 23) 主の間に勇者が入ったら、速さを×1にもどして見せる（いちばんの見せ場を見のがさない）。ボスの夜も×1から ----------
{ const _r = render; render = function () { try { if (N && !N.scout) { const li = S.path.findIndex(r => r.kind === "lord");
  if (!N.boss23 && N.heroes.some(h => h.boss)) { N.boss23 = 1; speed = 1; }
  if (!N.lordSlow23 && li >= 0 && N.heroes.some(h => h.st === "in" && h.pos === li)) { N.lordSlow23 = 1; speed = 1; caveFloor = floorOf(S, li); setTimeout(() => { try { banner19("<small>⚠ 主の間</small><i>勇者が主の間に入った！</i>", "wipe", 1600); } catch (e) {} }, 0); } } } catch (e) {} return _r.apply(this, arguments); }; }
// ---------- 24) 色違いは、どの画面でも色違いの色で（店・MVP・配合・進化…）。ビルドで img(m.sp, m.evos…) をこれに置きかえる ----------
function simg23(m, f, cls = "sp", style = "") { const sp = m && m.sp; return img(sp, f, cls, m && m.shiny19 ? `${style};filter:hue-rotate(150deg) saturate(1.5) brightness(1.08)` : style); }

// ---------- 24b) 主の間の決戦は一瞬で終わらせない：主が1手で受けるダメージは最大の34%まで（少なくとも3手は打ち合う） ----------
{ const _st = stepNight5; stepNight5 = function (S, N) {
  const L = N && N.lord, on = L && !L.down && !N.scout, h0 = on ? L.hp : 0, BUF = 1e6;
  if (on) L.hp += BUF;
  const r = _st.apply(this, arguments);
  if (on) { try { const taken = h0 + BUF - L.hp, cap = Math.max(1, Math.round((L.max || h0) * 0.34)); L.hp = h0 - Math.min(taken, cap);
    if (L.hp <= 0) { L.hp = 0; L.down = true; N.done = true; N.heroes.filter(h => h.st === "in" || h.st === "wait").forEach(h => h.st = "escaped"); } } catch (e) { L.hp = Math.max(0, L.hp - BUF); } }
  return r; }; }
// ---------- 25) 主は、契約ごとに1回だけ「ぎりぎり生きのびる」。いきなり負けではなく、まず瀕死の夜が来る ----------
// 主の体力が0になった最初の夜：体力1で耐え、勇者は勝ったつもりで💎を3割持って帰る。次からは本当に倒れる
{ const _st = stepNight5; stepNight5 = function (S, N) { const r = _st.apply(this, arguments);
  try { if (N && !N.scout && !S.sim23 && N.lord && N.lord.down && S.lastStand23 !== ((S.contract && S.contract.lv) || 1)) { S.lastStand23 = (S.contract && S.contract.lv) || 1; N.lord.down = false; N.lord.hp = 1; N.lastStand23 = 1;
    N.heroes.forEach(h => { if (h.st === "in" || h.st === "wait") h.st = "escaped"; }); N.done = true;
    if (N.events) N.events.push({ t: N.t, who: "", text: "主はぎりぎり生きのびた…！ 勇者は勝ったと思って引き上げていく", kind: "bad" }); } } catch (e) {}
  return r; }; }
{ const _er = endRaid9; endRaid9 = function (S, N) { const out = _er.apply(this, arguments);
  try { if (N.lastStand23) { const lost = Math.round(S.dp * 0.3); S.dp -= lost; out.lastStand23 = lost; } } catch (e) {} return out; }; }
{ const _rr = raidResult15; raidResult15 = function (S, N) { const r = _rr.apply(this, arguments); try { if (N.lastStand23) r.lastStand23 = 1; } catch (e) {} return r; }; }
resultStage15 = (prev => function (r) { let h = prev(r); try { if (r.lastStand23) h = h.replace(/<div class="rb-h">[^<]*<\/div>/, '<div class="rb-h">😱 主が瀕死…！</div>') + `<div class="box bad" style="max-width:360px;margin:6px auto;text-align:left">主はぎりぎり生きのびた。勇者は💎を3割持ち去った。<b>次に主が倒れたら終わり</b>（この契約では、もう助からない）。🛡迎え撃つ準備・👑主を鍛える・奥の守りを</div>`; } catch (e) {} return h; })(resultStage15);
// ---------- 26) 契約の最後の夜は特別に：前の日から予告、夜は画面を赤く ----------
{ const _rb = raidBox; raidBox = function () { let h = _rb(); try { const last = S.day >= CONTRACT_LEN9 - 1 && daysToRaid9(S) != null && S.day + daysToRaid9(S) >= CONTRACT_LEN9; if (h && last) h = `<div class="final23">🔥 <b>契約の最後の夜</b>：いちばんの大軍と、名のある勇者が来る。これを越えれば契約達成</div>` + h; } catch (e) {} return h; }; }
{ const _r = render; render = function () { _r.apply(this, arguments); try { document.body.classList.toggle("finalN23", !!(N && !N.scout && S.day >= CONTRACT_LEN9)); } catch (e) {} }; }

// ---------- 27) 逃げた勇者は💎を持ち逃げする（1人につき手持ちの5%、最大3割）。「逃がさない」に意味を ----------
{ const _er = endRaid9; endRaid9 = function (S, N) { const out = _er.apply(this, arguments);
  try { if (!N.scout) S.runaway23 = null; } catch (e) {}   /* 12/3 監査：前の襲撃の「持ち逃げ」が消えずに、生きのびの夜や💎0の夜にも出ていた。毎回まず消す */
  try { if (!N.scout && !N.lastStand23) { const esc = N.heroes.filter(h => h.st === "escaped" && !h.out63).length; if (esc && S.dp > 0) { const lost = Math.round(S.dp * Math.min(0.3, 0.05 * esc)); S.dp -= lost; S.runaway23 = { day: S.day, n: S.raidNo, lost }; } } } catch (e) {} return out; }; }
resultStage15 = (prev => function (r) { let h = prev(r); try { const R = S.runaway23; if (R && R.lost && r.esc) h = h.replace('<div class="rs-grid">', `<div class="hint bad" style="text-align:center">🏃 逃げた勇者が💎${fmt8(R.lost)}を持ち逃げした</div><div class="rs-grid">`); } catch (e) {} return h; })(resultStage15);
// ---------- 28) 店：SSRの天井（並ばない回数を数える）と、入れかえ代の上がり方をゆるく ----------
{ const _sh = shop5; shop5 = function (S) { const r = _sh.apply(this, arguments); try { if ((S.shop || []).some(o => o && o.rar === "SSR")) S.pity23 = 0; else S.pity23 = (S.pity23 || 0) + 1; } catch (e) {} return r; }; }
{ const _rc = reroll5Cost; try { reroll5Cost = S => 40 + 20 * (S.rerolls || 0); } catch (e) {} }
// ---------- 29) 小さな直し：分かりにくい指令「すばやく片づけろ」はなくす／いなくなった子の名前は使い回さない／図鑑に色違いの印 ----------
try { delete ORD16.fast; } catch (e) {}
{ const _nm = newMon5; newMon5 = function () { const m = _nm.apply(this, arguments);
  try { if (S && m) { const used = new Set([...(S.names23 || []), ...S.mons.map(o => o.nick)]); let k = 0; while (used.has(m.nick) && k++ < 30) { const m2 = _nm.apply(this, arguments); m.nick = m2.nick; } (S.names23 = S.names23 || []).push(m.nick); if (S.names23.length > 200) S.names23.shift(); } } catch (e) {} return m; }; }
{ const _r = render; render = function () { try { if (S) { const M = metaOf8(S), sh = M.shiny23 || (M.shiny23 = {}); S.mons.forEach(m => { if (m.shiny19) sh[m.sp] = 1; }); } } catch (e) {} return _r.apply(this, arguments); }; }
{ const _dm = dexModal; dexModal = function () { let h = _dm.apply(this, arguments); try { const sh = metaOf8(S).shiny23 || {};
  Object.keys(sh).forEach(k => { h = h.replace(`<div class="dexc have" data-a="dexsp" data-v="${k}">`, `<div class="dexc have shx23" data-a="dexsp" data-v="${k}">`); });
  if (DX && sh[DX]) h = h.replace('<div class="h2">', '<div class="h2">✨ ') + `<div class="hint gold" style="text-align:center">✨ 色違いも手に入れた！ <span style="display:inline-block;filter:hue-rotate(150deg) saturate(1.5) brightness(1.08)">${img(DX, 0, "sp", "width:48px;height:48px")}</span></div>`; } catch (e) {} return h; }; }
// ---------- 30) 結果画面に「次の一手」を1行（逃げられた・やられた夜に、何を直せばいいか） ----------
{ const _rr = raidResult15; raidResult15 = function (S, N) { const r = _rr.apply(this, arguments);
  try { r.jobs23 = N.heroes.map(h => h.job); r.escJobs23 = N.heroes.filter(h => h.st === "escaped").map(h => h.job); r.lostN23 = N.mons.filter(b => b.down).length; r.lostNames23 = N.mons.filter(b => b.down && b.ref).map(b => b.ref.nick); r.monN23 = N.mons.length;
    const li = S.path.findIndex(x => x.kind === "lord"); r.deep23 = Math.max(0, ...N.heroes.map(h => h.maxPos || 0)); r.li23 = li; } catch (e) {} return r; }; }
function tip23(r) {
  const D = r.dmg23 || {}, t = Object.values(D).reduce((a, b) => a + b, 0) || 1, J = r.escJobs23 || [], all = r.jobs23 || [];
  if (!r.esc && !(r.lostN23 >= 3)) return "";
  if (J.includes("thief") && r.esc) return "🗝 盗賊に逃げられた → 入口に👁見張る子か🪤罠を。盗賊は罠を外すので、数で止める";
  if (all.filter(j => j === "priest").length >= 2 && r.esc) return "💖 僧侶が回復していた → ☠毒や🔥まとめて焼く子で、回復より速く削る";
  if ((D.fight || 0) / t > 0.8 && r.esc) return "⚔ ほぼ殴り合いだけ → 手前の通路に🪤罠・🏹狙う子を置くと、部屋に着く前に削れる";
  if (r.lostN23 >= Math.max(3, (r.monN23 || 0) * 0.5)) return "💤 魔物がたくさん倒れた → 💤寝床で回復、体力の高い子を前に。🍖前夜のごちそうも効く";
  if (r.deep23 >= (r.li23 || 99) - 1) return "👑 奥まで来られた → 奥の部屋にも戦う子を。🔮主の結界も効く";
  return "🛡 次の襲撃の前日に「迎え撃つ準備」を";
}
resultStage15 = (prev => function (r) { let h = prev(r); try { const tp = tip23(r); if (tp) { const at = h.indexOf('<div class="dmg23">'); const box = `<div class="tip23">💡 次の一手：${tp}${(r.lostNames23 || []).length ? `<br><small>💤 倒れた子：${r.lostNames23.slice(0, 8).map(esc).join('・')}${r.lostNames23.length > 8 ? ' ほか' : ''}（1日休めば戻る）</small>` : ''}</div>`; h = at >= 0 ? h.slice(0, at) + box + h.slice(at) : h + box; } } catch (e) {} return h; })(resultStage15);
// ---------- 31) 卵は自動で割れる（3回タップしなくていい）。演出は見せる ----------
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (stage && stage.k === "egg" && (stage.step || 0) < 3 && !stage.auto23b) { const st = stage; st.auto23b = 1;
  const go = () => { if (stage !== st || (st.step || 0) >= 3) return; st.step = (st.step || 0) + 1; if (st.step === 3) flash(); try { sfx16(st.step >= 3 ? "hatch" : "coin"); } catch (e) {} render(); if (st.step < 3) setTimeout(go, 550); }; setTimeout(go, 600); } } catch (e) {} }; }
// 危ない度と「迎え撃つ準備」は、たたまれた欄の中ではなく、日付のすぐ下に出す（気づけるように）
{ const _r = render; render = function () { _r.apply(this, arguments); try { const pn = document.getElementById("pn"); if (!pn || N) return; const db = pn.querySelector(".daybox"); if (!db) return;
  const d = pn.querySelector(".dng23"), p = pn.querySelector(".prep23"); [d, p].forEach(e => { if (e) db.before(e); }); } catch (e) {} }; }   // 日付より上（下ナビの裏に隠れないように）

{ const _b = banner19; banner19 = function (h, ...a) { return _b.call(this, typeof h === "string" ? dpTx23(h) : h, ...a); }; }

// ---------- 30) 8回目の試遊から ----------
// 襲撃で入る💎の割合（ため込むほど減る）。夜の帯「今夜+💎」もこの割合で見せる（結果とずれないように）
/* 12/3 監査9：「盗まれた」は実際に減った分で見せる。手に入れた💎には割合 k がかかるので、盗まれた分も k をかけないと二重に引いたように見えた */
function st23(raw) { try { const G = S.gain23; if (raw > 0 && G && G.n === S.raidNo && G.k) return Math.max(1, Math.round(raw * G.k)); } catch (e) {} return raw || 0; }
function gainK23(d0) { return 0.55 / (1 + Math.max(0, d0 || 0) / 2500); }
// 結果画面：「手に入れた」は実際に増えた💎（ボーナス込み）。持ち逃げは「盗まれた」に入れる
resultStage15 = (prev => function (r) { let h = prev(r); try {
  const G = S.gain23; if (G && G.n === S.raidNo) h = h.replace(/(<small>手に入れた<\/small><b class="gold">)💎\+[\d,]+/, `$1💎+${fmt8(G.v)}`);
  const R = S.runaway23, L = (R && R.lost && r.esc) ? R.lost : 0, sv = st23(r.stolen || 0) + L; if (sv > 0) h = h.replace(/(<small>盗まれた<\/small><b class=")[^"]*(">)[^<]*/, `$1bad$2-${fmt8(sv)}`);
} catch (e) {} return h; })(resultStage15);
// 指令「盗ませるな」：逃げた勇者がいたら失敗（持ち逃げされるので）
try { const o = ORD16.nosteal; if (o) { const ok = o.ok; o.ok = (r, N) => ok(r, N) && !N.heroes.some(h => h.st === "escaped"); } } catch (e) {}
// 危ない度が注意以上で、主のLvが日数に追いついていなければ「主を鍛える」を出す（21日目まで主Lv1のまま、をなくす）
{ const _rb = raidBox; raidBox = function () { let h = _rb(); try { const v = dng23.v; if (h && v && v.lv >= 1 && S.day >= 8 && S.lord && S.lord.lv < 1 + Math.floor(S.day / 5)) h = h.replace('<span class="hint">並べかえ・罠', `<button class="mini" data-a="lord" style="align-self:flex-start">👑 主を鍛える（いまLv${S.lord.lv}）→ 主が倒れにくくなる</button><span class="hint">並べかえ・罠`); } catch (e) {} return h; }; }

// 主が倒れた夜は「地図 守った」と出さない
resultStage15 = (prev => function (r) { let h = prev(r); try { if (S.ended || (S.lord && S.lord.hp <= 0)) h = h.replace(/(<small>地図<\/small><b class=")[^"]*(">)守った/, "$1bad$2主が倒れた"); } catch (e) {} return h; })(resultStage15);
// けがの子を寝床のある部屋へ運ぶ（やることの「寝床のない部屋で寝ている」から1タップで）
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="bedmove23"]'); if (!b || !S) return; ev.stopPropagation(); let n = 0;
  try { S.mons.forEach(m => { if (!m.rest || (m.home != null && hasFac12(S.path[m.home], "bed"))) return; const i = S.path.findIndex((r, k) => hasFac12(r, "bed") && residents5(S, k).length < capOfSlot7(S, k)); if (i < 0) return; if (m.home != null && m.home !== i && m.back27 == null) m.back27 = m.home; /* 治ったら元の部屋へ */ m.home = i; n++; }); } catch (e) { console.error(e); }
  toast(n ? `🛏 ${n}体を寝床へ運んだ（早く治る）` : "🛏 寝床に空きがない"); CV.sig = ""; save(); render(); }, true);
// 夜の速さは、前に選んだ速さで始める（主の間・ボスで×1になっても、次の夜はもどす）
{ const _sr = startRaid9; startRaid9 = function (S) { const N = _sr.apply(this, arguments); try { if (!S.sim23) { const v = +localStorage.getItem("chika-spd"); if (v === 1 || v === 3) speed = v; } } catch (e) {} return N; }; }
// 罠を1.5倍に（ダメージのほとんどが「戦う」で、罠・施設を置く意味が薄かった）
trapPow10 = (prev => function (S, N, i) { return Math.round(prev(S, N, i) * 1.5); })(trapPow10);
// 配合の確認画面：組み合わせられない2体なら、ボタンを押せなくして理由を出す（押しても何も起きない、をなくす）
mixSkillModal = (prev => function () { let h = prev(); try { const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); const p = A && B ? mixPreview7(S, A, B) : null;
  if (p && !p.ok) h = h.replace(/<button class="main" data-a="mixgo"[^>]*>/g, m => m.replace("<button", "<button disabled")) .replace(/(<div class="mixbtn18">|<div class="pk"><button class="main" data-a="mixgo")/, `<div class="hint bad" style="text-align:center;font-size:13px">🥚 配合できない：${p.why || "条件をみたしていない"}</div>$1`);
} catch (e) {} return h; })(mixSkillModal);

// 店：買えない子には「あと💎○・約○日」を出す（見せびらかしではなく、ためる目標に）
shopModal = (prev => function () { let h = prev(); try { const inc = typeof income15 === "function" ? income15(S) : 0, per = Math.max(15, inc + (((S.gain23 && S.gain23.v) || 0) / 3));
  h = h.replace(/<button class="main" data-a="buy" data-v="(\d+)" disabled>([^<]*)<\/button>/g, (m, i) => { const o = S.shop[+i]; if (!o) return m; const c = price5(o.sp, o), sh = c - S.dp; if (sh <= 0) return m;
    return m + `<small class="need23">あと💎${fmt8(sh)}・約${Math.max(1, Math.ceil(sh / per))}日</small>`; });
} catch (e) {} return h; })(shopModal);
// 店の取り置き：📌を付けた子は、買うまで残る（入れかえ・次の日でも消えない）。2体まで。📌は自分で付ける
const PIN23 = 2;
shop5 = (prev => function (S) { const keep = (S.shop || []).filter(o => o && !o.sold && o.pin23).slice(0, PIN23).map(o => { const c = { ...o, pin23: 1 }; delete c.kept23; return c; });
  const r = prev.apply(this, arguments);
  try { const fresh = (S.shop || []).filter(o => o);   /* 勝手には📌しない（枠のむだになる）。付けるのは自分で */
    S.shop = keep.concat(fresh).slice(0, Math.max(3, keep.length)); } catch (e) {} return r; })(shop5);
shopModal = (prev => function () { let h = prev(); try { let i = 0, j = 0;
  h = h.replace(/<span class="rarl19">/g, m => { const o = S.shop[i++]; return o && o.pin23 && !o.sold ? `<span class="kept23">📌買うまで残る</span>` + m : m; });
  h = h.replace(/<div class="sb">/g, m => { const k = j++, o = S.shop[k]; return o && !o.sold ? m + `<button class="mini pin23 ${o.pin23 ? "on" : ""}" data-a="pin23" data-v="${k}">${o.pin23 ? "📌残す中" : "📌残す"}</button>` : m; });
} catch (e) {} return h; })(shopModal);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="pin23"]'); if (!b || !S) return; ev.stopPropagation(); const o = S.shop[+b.dataset.v]; if (!o) return;
  if (o.pin23) { delete o.pin23; delete o.kept23; toast("📌はずした（入れかえ・次の日で消える）"); }
  else if (S.shop.filter(x => x && x.pin23 && !x.sold).length >= PIN23) { toast(`📌は${PIN23}体まで。どれかを外してから`); return; }
  else { o.pin23 = 1; toast("📌残す：買うまで店に残る"); }
  save(); render(); }, true);
// 26：配合の確認に「生まれる子のLv・強さ」を出す（強い子を知らずに弱くしてしまうのを防ぐ）。写しのデータでためしに配合して見る
mixConfirm = (prev => function (){ let h = prev(); try {
  const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return h;
  const S0 = S, R0 = Math.random, U0 = typeof UID5 !== "undefined" ? UID5 : 0; let kid = null;
  try { const T = JSON.parse(JSON.stringify(S0)); S = T; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const r = breed5(T, A.id, B.id); kid = r && r.m; }
  finally { S = S0; Math.random = R0; if (typeof UID5 !== "undefined") UID5 = U0; }
  if (!kid) return h;
  const HP = m => monHp5(m), AT = m => monAtk5(m), pw = m => HP(m) + AT(m) * 4, best = pw(A) > pw(B) ? A : B, weak = pw(kid) < pw(best) * 0.85;
  const row = `<div class="box ${weak ? "bad" : ""}" style="font-size:12px;line-height:1.5">生まれる子：<b>Lv${kid.lv}</b>　体力${HP(kid)}・攻撃${AT(kid)}<br>
    <small>親：${esc(A.nick)} Lv${A.lv}（体力${HP(A)}・攻撃${AT(A)}${A.evos ? "・進化" + A.evos : ""}）／${esc(B.nick)} Lv${B.lv}（体力${HP(B)}・攻撃${AT(B)}${B.evos ? "・進化" + B.evos : ""}）</small>
    ${weak ? `<br>⚠ 親の${esc(best.nick)}より弱くなる。進化と倒した数は引きつがない` : `<br><small>進化と倒した数は引きつがない</small>`}</div>`;
  const at = h.indexOf('<div class="hint">'); return at >= 0 ? h.slice(0, at) + row + h.slice(at) : h + row;
} catch (e) { return h; } })(mixConfirm);
// 26：主が倒れた夜は、そのあとの「進化した！」を見せない（すぐ全部消えるのに喜ばせない）
nextStage = (prev => function (){ try { const lost = (S && S.lord && S.lord.hp <= 0) || (typeof lastRep !== "undefined" && lastRep && (lastRep.lordDown || (lastRep.raid && lastRep.raid.win === false))) || queue.some(q => /rebirth|over|lose/.test(q.k || "")); if (lost) queue = queue.filter(q => q.k !== "evo"); } catch (e) {} return prev.apply(this, arguments); })(nextStage);

// 26：最後の夜（いちばんの大軍）は、4日前から予告する（前の日だけでは手が打てないため）
{ const _rb2 = raidBox; raidBox = function () { let h = _rb2(); try { const left = CONTRACT_LEN9 - S.day; if (!N && left >= 1 && left <= 4) h = `<div class="box bad" style="font-size:12px">⚠ あと${left}日で<b>最後の夜</b>：いちばんの大軍が来る。部屋を増やす・強い子を育てる・主を鍛えるなら今のうち</div>` + (h || ""); } catch (e) {} return h; }; }
