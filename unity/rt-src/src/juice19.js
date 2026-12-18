// ================= proto19 気持ちよさ：撃破コンボ・DPが飛ぶ・会心の光・全滅 =================
const KC19 = { n: 0, t: 0 };
// 見出し（大きな文字）：戦いの連続撃破はすぐ差しかえ、それ以外は順番に見せる
const BQ19 = []; let BUSY19 = 0;
function banner19(text, cls, ms = 1300) {
  if (typeof title !== "undefined" && title) { BQ19.length = 0; return; }   // タイトル画面には出さない（前の周回のお知らせがもれない）
  const quick = /^c\d/.test(cls || "");
  if (!quick && BUSY19 > performance.now()) { BQ19.push([text, cls, ms]); return; }
  // 演出（進化・結果・卵・宝箱など）の上にかぶせない：終わってから出す
  if (!quick && stage && !/fix21/.test(cls || "")) { BQ19.push([text, cls, ms]); if (!banner19.w21) banner19.w21 = setInterval(() => { if (stage) return; clearInterval(banner19.w21); banner19.w21 = null; const n = BQ19.shift(); if (n) banner19(...n); }, 300); return; }
  const over = !!(modal || stage), host = over ? document.body : (document.getElementById("dw") || document.body); document.querySelectorAll(".ban19").forEach(x => x.remove()); let b;
  b = document.createElement("div"); b.className = "ban19 " + (cls || "") + (over ? " fix" : ""); b.innerHTML = text; host.appendChild(b); setTimeout(() => b.remove(), ms);
  if (!quick) { BUSY19 = performance.now() + Math.min(ms, 1400); setTimeout(() => { const n = BQ19.shift(); if (n) banner19(...n); }, Math.min(ms, 1400) + 50); }
}
function coinFly19(e, gain) {
  const t = document.querySelector(".top .dpv") || document.querySelector(".top"); if (!t || !e) return;
  const r = e.getBoundingClientRect(), q = t.getBoundingClientRect();
  for (let k = 0; k < Math.min(8, 2 + Math.floor(gain / 40)); k++) {
    const c = document.createElement("div"); c.className = "coin19"; c.textContent = "💎"; document.body.appendChild(c);
    const x0 = r.left + r.width / 2 + (Math.random() - 0.5) * 30, y0 = r.top + r.height / 3 + (Math.random() - 0.5) * 20;
    c.style.left = x0 + "px"; c.style.top = y0 + "px";
    setTimeout(() => { c.style.transition = `left ${0.5 + k * 0.05}s cubic-bezier(.5,-0.4,.7,1), top ${0.5 + k * 0.05}s cubic-bezier(.2,-0.6,.6,1), opacity .2s ${0.45 + k * 0.05}s`; c.style.left = (q.left + q.width / 2) + "px"; c.style.top = (q.top + q.height / 2) + "px"; c.style.opacity = "0"; }, 30 + k * 40);
    setTimeout(() => c.remove(), 1200 + k * 60);
  }
  setTimeout(() => { t.classList.remove("bump19"); void t.offsetWidth; t.classList.add("bump19"); sfx16("coin"); night19(); }, 520);
}
function juice19(p, e, L) {
  const now = performance.now();
  if (p.k === "h" && p.crit && !p.kill) { const f = document.createElement("div"); f.className = "flash19"; f.style.left = e.style.left; f.style.top = e.style.top; L.appendChild(f); setTimeout(() => f.remove(), 400); sfx16("big"); }
  if (p.k !== "h" || !p.kill) return;
  KC19.n = now - KC19.t < 1600 ? KC19.n + 1 : 1; KC19.t = now;
  if (p.gain && false) { const g = document.createElement("div"); g.className = "cpop gain19"; g.textContent = `+${p.gain}💎`; g.style.left = e.style.left; g.style.top = `calc(${e.style.top} - 12%)`; L.appendChild(g); setTimeout(() => g.remove(), 1300); coinFly19(e, p.gain); }
  if (p.boss) { banner19(`<b>大将 撃破！！</b>`, "boss", 1800); sfx16("win"); return; }
  if (KC19.n >= 2) {
    const n = KC19.n, word = n >= 6 ? "鬼神" : n >= 5 ? "無双" : n >= 4 ? "猛攻" : n >= 3 ? "連撃" : "連続";
    banner19(`<b>${n}</b><small>連続撃破</small><i>${word}！</i>`, "c" + Math.min(6, n));
    try { tone16(440 * Math.pow(1.122, Math.min(10, n)), 0, 0.12, "square", 0.05); tone16(660 * Math.pow(1.122, Math.min(10, n)), 0.08, 0.16, "square", 0.05); } catch (err) {}
  }
}
// 勝ったとき：全滅させたら大きく
{ const _er = typeof endRaid === "function" ? endRaid : null; if (_er) endRaid = function () {
  try { if (N && N.heroes && N.heroes.length && N.heroes.every(h => h.st === "dead")) banner19(`<b>全滅！</b><small>ひとりも帰さなかった</small>`, "wipe", 2000); } catch (e) {}
  return _er.apply(this, arguments);
}; }
// 今夜の稼ぎ（勇者を倒すたびに増える）
function night19() {
  if (!N) return; const host = document.getElementById("dw"); if (!host) return; let e = host.querySelector(".nt19");
  if (!e) { e = document.createElement("div"); e.className = "nt19"; host.appendChild(e); }
  e.classList.toggle("lo21", (CV.maps || []).length >= 3); const v = Math.round((N.dp || 0) * gainK23(S.dp)); e.innerHTML = `今夜 <b>+${fmt8(v)}</b>💎`; e.classList.remove("bump19"); void e.offsetWidth; e.classList.add("bump19");
}
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (N && view === "night" && (N.dp || 0) > 0) { const e = document.querySelector("#dw .nt19"); if (!e) night19(); } } catch (e) {} }; }
// ---------- 宝箱の演出 ----------
let chestStage19 = function (st) {
  const C = CHEST19[st.c.tier];
  if (st.step === 0) return `<div class="ch19 shut t${st.c.tier}" style="--cc:${C.col}"><div class="chlab">${st.c.tier >= 2 ? "なにか光っている…！" : "朝の宝箱"}</div><div class="chbox"><img class="chimg19" src="${CHESTIMG19[C.k].shut}" alt=""></div><button class="main big" data-a="chopen">タップで開ける</button></div>`;
  const o = st.out;
  return `<div class="ch19 open t${st.c.tier}" style="--cc:${C.col}"><div class="rays19"></div><div class="chname">${C.name}</div>
    ${o.sp ? `<div class="chsp">${img(o.sp, 0, "sp", "width:120px;height:120px")}</div>` : `<div class="chbox big"><img class="chimg19" src="${CHESTIMG19[C.k].open}" alt=""><span class="chico19">${o.text.split(" ")[0]}</span></div>`}
    <div class="chtx">${o.text}</div><div class="hint">${o.sub}</div>${o.isNew ? '<div class="new19">NEW!</div>' : ""}
    <button class="main big" data-a="stagenext">受け取る</button></div>`;
}
document.addEventListener("click", ev => {
  if (!stage || stage.k !== "chest") return; const b = ev.target.closest("[data-a]"); if (!b) return;
  if (b.dataset.a === "chopen" && stage.step === 0) { ev.stopImmediatePropagation(); stage.out = openChest19(S, stage.c); (stage.out.evos || []).forEach(e => queue.push({ k: "evo", ...e })); stage.step = 1; save();
    if (stage.c.tier >= 2) { flash(); sfx16("hatch"); setTimeout(() => sfx16("win"), 250); } else sfx16("coin"); render(); }
}, true);
// 朝：日を閉じたら宝箱（襲撃の日も）。チュートリアル中と、契約達成・転生の画面が出るときはなし
{ const _cd = closeDay; closeDay = function () { _cd.apply(this, arguments);
  try { if (!S.ended && !S.contractDone && !(typeof tutOn === "function" && tutOn())) { const c = rollChest19(S, Math.random, S.chestBonus19 || 0); S.chestBonus19 = 0;
      if (c.kind !== "egg") { const o = openChest19(S, c); (o.evos || []).forEach(e => queue.push({ k: "evo", ...e })); save(); setTimeout(() => { banner19(`<small>${["銅の宝箱", "銀の宝箱", "金の宝箱", "虹の宝箱"][c.tier] || "宝箱"}</small><i>${o.text}</i><small>${o.sub}</small>`, "mis", 1500); sfx16("coin"); render(); }, 1350); }
      else queue.unshift({ k: "chest", c }); }
    const r = lastRep; let wait = 0;
    if (r && !r.raid && !modal) { const g = (r.dp || 0) - (r.food || 0), lv = new Set(r.lvups || []).size;
      if (g > 0) { countUp19(g, lv); wait = 1300; } }
    if (queue.length && queue[0].k === "chest") setTimeout(() => { if (!stage && !modal) nextStage(); }, wait);
  } catch (e) {} }; }
// 朝：今日の稼ぎを数字が増えるように見せて、💎が上へ飛ぶ
function countUp19(g, lv) {
  const host = document.getElementById("dw") || document.body; const b = document.createElement("div"); b.className = "ban19 cnt19";
  b.innerHTML = `<small>今日の稼ぎ</small><b>+0</b>${lv ? `<i>⬆ レベルアップ ${lv}体！</i>` : ""}`; host.appendChild(b);
  const el = b.querySelector("b"), t0 = performance.now(), dur = 700;
  const step = now => { const k = Math.min(1, (now - t0) / dur), v = Math.round(g * (1 - Math.pow(1 - k, 3))); el.textContent = "+" + fmt8(v); if (k < 1) requestAnimationFrame(step); else { coinFly19(b, g); if (lv) sfx16("lvup"); } };
  requestAnimationFrame(step); sfx16("coin"); setTimeout(() => b.remove(), 1500);
}
// ---------- 今日のミッション（下の画面の一番上） ----------
function misBar19() {
  const M = S && S.mis19; if (!M || !M.list) return "";
  return `<div class="mis19${M.all ? " all" : ""}"><div class="mh">🎯 今日のミッション${M.all ? '<b class="gold">　コンプ！明日の宝箱が豪華に</b>' : `<small>　${M.list.filter(m => m.done).length}/3・全部で明日の宝箱が豪華に</small>`}</div>`
    + M.list.map(m => `<div class="mi ${m.done ? "ok" : ""}"><span>${MIS19[m.k].icon}</span><div class="mt">${MIS19[m.k].t(m.need)}<i style="width:${Math.round(100 * m.got / m.need)}%"></i></div><b>${m.done ? "✔" : `${m.got}/${m.need}`}</b>${!m.done && MISGO23[m.k] ? `<button class="mini" data-a="${MISGO23[m.k][0]}">${MISGO23[m.k][1]}</button>` : ""}</div>`).join("") + `</div>`;
}
function misPop19() {
  const L = S && S.misDone19; if (!L || !L.length) return; const it = L.shift();
  if (it.raw) { banner19(it.raw, "mis", 1500); sfx16("lvup"); }
  else if (it.all) { banner19(`<b>コンプリート！</b><small>明日の宝箱が豪華になる</small>`, "wipe", 2000); sfx16("win"); }
  else { banner19(`<small>ミッション達成</small><i>${it.icon} ${it.text}</i><small>+${it.g}💎</small>`, "mis", 1600); sfx16("lvup"); }
  setTimeout(misPop19, 50);
}
{ const _r = render; let busy19 = false; render = function () { _r.apply(this, arguments);
  try {
    if (S && view === "day" && !title && roomSel == null) { const pn = document.getElementById("pn"); if (pn && !pn.querySelector(".mis19") && !N) pn.insertAdjacentHTML("afterbegin", misBar19()); }
    if (S && S.misDone19 && S.misDone19.length && !busy19) { busy19 = true; setTimeout(() => { busy19 = false; misPop19(); }, 300); }
  } catch (e) {} }; }
// ---------- 卵と進化：レア度の光・★が1つずつ点く ----------
function eggTier19(e) { const m = e.m; let t = (MON[m.sp].rank || 0) >= 1 ? 2 : 1; if (e.isNew) t++; if (Object.keys(m.sk || {}).length >= 4) t++; return Math.min(3, t); }
eggStage = (prev => function (e) {
  let h = prev(e); const t = eggTier19(e), C = CHEST19[t];
  if (stage.step < 3) {
    const hint = stage.step >= 2 ? `<div class="glowtx19" style="--cc:${C.col}">${t >= 3 ? "虹色に光っている…！！" : t >= 2 ? "金色に光っている…！" : "かすかに光っている"}</div>` : "";
    return h.replace(`<div class="egg ${stage.step ? "w" + stage.step : ""}"`, `${hint}<div style="--cc:${C.col}" class="egg ${stage.step ? "w" + stage.step : ""} ${stage.step >= 2 ? "eg19" : ""}"`);
  }
  const st = MON[e.m.sp].star || 1;
  h = h.replace('<div class="bigsp"><div class="burst"></div>', `<div class="bigsp ${t >= 3 ? "t3x" : ""}"><div class="rays19" style="--cc:${C.col}"></div><div class="burst"></div>`);
  h = h.replace('<div class="t1">生まれたのは…</div>', `<div class="t1">生まれたのは…</div><div class="stars19">${Array.from({ length: st }, (_, i) => `<span style="animation-delay:${0.25 + i * 0.22}s">★</span>`).join("")}</div>`);
  return h;
})(eggStage);
evoStage = (prev => function (e) {
  let h = prev(e); if (stage.step === 0) return h;
  return h.replace('<div class="bigsp glow"><div class="burst"></div>', `<div class="bigsp glow"><div class="rays19" style="--cc:#ffd34a"></div><div class="burst"></div>`).replace(/<div class="t2">/, '<div class="t2 evo19">');
})(evoStage);
// 割った瞬間の音
document.addEventListener("click", ev => { if (stage && stage.k === "egg" && ev.target.closest('[data-a="crack"]')) { const s = stage.step; setTimeout(() => { sfx16(s >= 2 ? "hatch" : "hit"); if (s >= 2 && eggTier19(stage) >= 2) setTimeout(() => sfx16("win"), 200); }, 10); } }, true);
try { const v = +localStorage.getItem("chika-spd"); if (v === 1 || v === 3) speed = v; } catch (e) {}
// ---------- 襲撃の結果：★が1つずつ・DPが数え上がる・連勝 ----------
resultStage15 = (prev => function (r) {
  let h = prev(r); if (r.stars == null) return h;
  const st = `<div class="rstars19">${[0, 1, 2].map(i => `<span class="${i < r.stars ? "on" : ""}" style="animation-delay:${0.35 + i * 0.35}s">◆</span>`).join("")}</div><div class="rsl19"><span class="${(r.ok19 ? r.ok19[0] : r.stars >= 1) ? "ok" : ""}">守りきる</span><span class="${(r.ok19 ? r.ok19[1] : r.stars >= 2) ? "ok" : ""}">逃がさない</span><span class="${(r.ok19 ? r.ok19[2] : r.stars >= 3) ? "ok" : ""}">誰も倒れない</span></div>`;
  h = h.replace(/(<div class="rb-h">[^]*?<\/div>)/, `$1${st}`);
  h = h.replace(/<b class="gold">💎\+(\d+)<\/b>/, (m, v) => `<b class="gold cu19" data-v="${v}">💎+0</b>`);
  if (r.streak >= 2 || r.streakBonus) h = h.replace('<div class="rs-grid">', `<div class="streak19">🔥 <b>${r.streak}連勝</b>${r.streakBonus ? `　ボーナス <b class="gold">💎+${r.streakBonus}</b>` : ""}</div><div class="rs-grid">`);
  return h;
})(resultStage15);
{ const _r = render; render = function () { _r.apply(this, arguments);
  try { document.querySelectorAll(".cu19:not(.done)").forEach(el => { el.classList.add("done"); const g = +el.dataset.v, t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = "💎+" + fmt8(Math.round(g * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); }; setTimeout(() => requestAnimationFrame(step), 300); });
    const ss = document.querySelectorAll(".rstars19 span.on:not(.snd)"); ss.forEach((e, i) => { e.classList.add("snd"); setTimeout(() => { try { tone16(660 + 220 * i, 0, 0.14, "square", 0.05); } catch (err) {} }, 350 + i * 350); });
  } catch (e) {} }; }
// ---------- 店：レア度の枠（N・R・SR・SSR） ----------
function shopRar19(o) { if (o.rar) return o.rar; const D = MON[o.sp], n = Object.keys(o.sk || {}).length, sc = n + 2 * (D.rank || 0) + (D.star || 1) - 1 + Object.keys(o.sk || {}).reduce((a, k) => a + ((SK11[k] && SK11[k].r) || 0), 0) * 0.5; return sc >= 7 ? "SSR" : sc >= 5 ? "SR" : sc >= 3 ? "R" : "N"; }
// 襲撃の日の朝：レベルアップをまとめて見せる
{ const _cd = closeDay; closeDay = function () { _cd.apply(this, arguments); try { const r = lastRep; if (r && r.raid && !modal) { const lv = new Set(r.lvups || []).size; if (lv) setTimeout(() => { banner19(`<small>夜の戦いで</small><i>⬆ レベルアップ ${lv}体！</i>`, "mis", 1400); sfx16("lvup"); }, 200); } } catch (e) {} }; }
// ---------- ログインボーナス（1日1回・7日でひとまわり） ----------
const LOGIN19 = [["dp", 100], ["chest", 1], ["dp", 250], ["chest", 2], ["dp", 400], ["chest", 2], ["chest", 3]];
function loginCheck19() {
  try { if (!S || title || window.__nologin || (typeof tutOn === "function" && tutOn())) return; const M = metaOf8(S), today = new Date().toLocaleDateString("ja-JP");
    const L = M.login19 = M.login19 || { last: "", n: 0 }; if (L.last === today) return;
    const y = new Date(Date.now() - 864e5).toLocaleDateString("ja-JP"); L.n = L.last === y ? (L.n % 7) + 1 : 1; L.last = today; save();
    modal = loginModal19; render(); } catch (e) {}
}
function loginModal19() {
  const L = metaOf8(S).login19;
  return `<h2>📅 ログインボーナス</h2><div class="hint">毎日ひらくと もらえる。7日目は虹の宝箱！（1日あくと1日目から）</div><div class="lg19">${LOGIN19.map(([k, v], i) => `<div class="ld ${i + 1 < L.n ? "got" : i + 1 === L.n ? "now" : ""}"><small>${i + 1}日目</small><span>${k === "dp" ? "💎" : "🎁"}</span><b style="${k === "chest" ? `color:${CHEST19[v].col}` : ""}">${k === "dp" ? v : CHEST19[v].name.replace("の宝箱", "")}</b></div>`).join("")}</div><button class="main big" data-a="login19">受け取る</button>`;
}
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="login19"]'); if (!b) return; ev.stopImmediatePropagation();
  const L = metaOf8(S).login19, [k, v] = LOGIN19[L.n - 1]; modal = null;
  if (k === "dp") { S.dp += v; save(); render(); countUp19(v, 0); }
  else { const c = rollChest19(S); c.tier = v; const pool = { 1: [["dp", 160], ["skill", 1]], 2: [["egg", 0], ["dp", 450]], 3: [["egg", 1]] }[v]; const [kk, vv] = pool[Math.floor(Math.random() * pool.length)]; c.kind = kk; c.val = vv; queue.unshift({ k: "chest", c }); save(); nextStage(); }
}, true);
{ const _eg = enterGame; enterGame = function () { _eg.apply(this, arguments); setTimeout(loginCheck19, 400); }; }
// 朝：レベルが上がった子の頭の上に「LV UP!」
{ const _cd = closeDay; closeDay = function () { _cd.apply(this, arguments); try { const r = lastRep; if (!r) return; const ids = [...new Set((r.lvups || []).map(m => m.id))];
  const go21 = f => { if (stage || modal) return setTimeout(() => go21(f), 400); f(); }; setTimeout(() => go21(() => ids.slice(0, 8).forEach((id, k) => setTimeout(() => { const e = CV.ents && CV.ents["m" + id]; if (!e || !e.parentNode) return; const d = document.createElement("div"); d.className = "cpop lvup19"; d.textContent = "LV UP!"; d.style.left = e.style.left; d.style.top = `calc(${e.style.top} - 9%)`; e.parentNode.appendChild(d); setTimeout(() => d.remove(), 1500); }, k * 160))), 500); } catch (e) {} }; }
// フィーバー：画面が赤く燃える
function fever19() {
  const host = document.getElementById("dw"); if (!host) return; host.classList.add("fever19"); clearTimeout(fever19.t);
  fever19.t = setTimeout(() => host.classList.remove("fever19"), speed === 3 ? 1200 : 2600);
  setTimeout(() => banner19(`<i>🔥 フィーバー！</i><small>魔物の攻撃 +30%</small>`, "c6", 1500), 700);
  try { [523, 659, 784, 1047, 1319].forEach((f, i) => tone16(f, i * 0.05, 0.1, "sawtooth", 0.04)); } catch (e) {}
}
// ---------- 色違い・突然変異の見せ方 ----------
eggStage = (prev => function (e) {
  let h = prev(e); const m = e.m; if (stage.step < 3) { if (stage.step >= 2 && m.shiny19) h = h.replace(/(<div class="glowtx19"[^>]*>)[^<]*/, "$1✨✨ キラキラ光っている…！！ ✨✨"); return h; }
  if (m.shiny19) h = h.replace('<div class="bigsp', '<div class="shtag19">✨ 色違い ✨</div><div class="shiny19 bigsp');
  if (e.mutant) h = h.replace('<div class="t1">生まれたのは…</div>', `<div class="t1">生まれたのは…</div><div class="mut19">🧬 突然変異！ ＋1${e.mutSkill && SK11[e.mutSkill] ? `・「${SK11[e.mutSkill].name}」も覚えた` : ""}</div>`);
  return h;
})(eggStage);
{ const _t = eggTier19; eggTier19 = e => Math.min(3, _t(e) + (e.m && e.m.shiny19 ? 2 : 0) + (e.mutant ? 1 : 0)); }
chestStage19 = (prev => function (st) { let h = prev(st); if (st.step && st.out && st.out.shiny) h = h.replace('<div class="chsp">', '<div class="shtag19">✨ 色違い ✨</div><div class="chsp shiny19">'); return h; })(chestStage19);
monCard = (prev => function (id) { let h = prev(id); const m = S.mons.find(o => o.id === id); if (m && m.shiny19) h = h.replace('class="big"', 'class="big shiny19"').replace(/(<h2[^>]*>)/, '$1<span class="shtag19 sm">✨色違い</span> '); return h; })(monCard);
shopModal = (prev => function () { let h = prev(); (S.shop || []).forEach((o, i) => { if (!o.shiny19) return; h = h.replace(`data-a="buy" data-v="${i}"`, `data-a="buy" data-v="${i}" data-sh="1"`); }); return h.replace(/<div class="shopc18 ([^"]*)"([^>]*)>(<span class="rarl19">[^<]*<\/span>)\s*<div class="sl"><div class="sim">/g, (all, cls, rest, rl, off) => all); })(shopModal);
// ---------- 大将のHPバー（ボス襲撃） ----------
function bossBar19() {
  if (!N || view !== "night") return; const b = N.heroes.find(h => h.boss); const host = document.getElementById("dw"); if (!host) return;
  let e = host.querySelector(".boss19"); if (!b) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement("div"); e.className = "boss19"; e.innerHTML = `<b></b><div class="bb"><i></i><u></u></div>`; host.appendChild(e); }
  const f = Math.max(0, b.hp) / Math.max(1, b.max); e.querySelector("b").textContent = `👑 ${b.name}　Lv${b.lv}${b.st === "dead" ? "　撃破！" : b.st === "escaped" ? "　逃げた" : ""}`;
  e.querySelector("i").style.width = (f * 100) + "%"; setTimeout(() => { const u = e.querySelector("u"); if (u) u.style.width = (f * 100) + "%"; }, 350);
  e.classList.toggle("dead", b.st === "dead");
}
{ const _cu = caveUpdate; caveUpdate = function () { _cu.apply(this, arguments); try { bossBar19(); } catch (e) {} }; }
{ const _r = render; render = function () { _r.apply(this, arguments); try { bossBar19(); } catch (e) {} }; }
// ---------- 図鑑のごほうび（25%・50%・75%・100%で魂） ----------
const DEXRW19 = [[0.25, 5], [0.5, 12], [0.75, 25], [1, 60]];
function dexCheck19() {
  if (!S || !S.dex) return; const M = metaOf8(S), f = S.dex.length / MON_IDS.length; let k = M.dexRw19 || 0;
  while (k < DEXRW19.length && f >= DEXRW19[k][0]) { const [p, s] = DEXRW19[k]; M.souls = (M.souls || 0) + s; k++; M.dexRw19 = k; save();
    setTimeout(() => { banner19(`<small>図鑑 ${Math.round(p * 100)}% 達成！</small><i>👻 魂 +${s}</i>`, "wipe", 2200); sfx16("win"); }, 600); }
}
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (!title) dexCheck19(); } catch (e) {} }; }
dexModal = (prev => function () {
  let h = prev(); const f = S.dex.length / MON_IDS.length, M = metaOf8(S);
  const bar = `<div class="dexbar19"><div class="db"><i style="width:${Math.round(f * 100)}%"></i>${DEXRW19.map(([p, s], i) => `<span class="${(M.dexRw19 || 0) > i ? "got" : ""}" style="left:${p * 100}%"><b>👻${s}</b></span>`).join("")}</div><small>${Math.round(f * 100)}%　集めるほど魂がもらえる</small></div>`;
  return h.replace(/(<h2>📖 図鑑[^<]*<\/h2>)/, "$1" + bar);
})(dexModal);
// 称号：結果画面と魔物の情報に
resultStage15 = (prev => function (r) { let h = prev(r); if (r.titles19 && r.titles19.length) h = h.replace('<button class="main big" data-a="stagenext"', r.titles19.map(t => `<div class="ttl19">${img(t.sp, t.evos, "sp", "width:36px;height:36px")}<span><b>${esc(t.nick)}</b>が称号「<b class="gold">${t.title}</b>」を手に入れた！<small>夜の攻撃 +${Math.round(t.up * 100)}%</small></span></div>`).join("") + '<button class="main big" data-a="stagenext"'); return h; })(resultStage15);
monCard = (prev => function (id) { let h = prev(id); const m = S.mons.find(o => o.id === id); if (!m) return h; const t = titleOf19(m), nx = TITLE19.find(x => (m.kt19 || 0) < x[0]);
  const line = `<div class="ttlc19">${t ? `🏅 称号「<b class="gold">${t[1]}</b>」夜の攻撃+${Math.round(t[2] * 100)}%` : "🏅 称号なし"}<small>　倒した勇者 ${m.kt19 || 0}人${nx ? `（あと${nx[0] - (m.kt19 || 0)}人で「${nx[1]}」）` : ""}</small></div>`;
  const i = h.indexOf('<div class="xp"'); if (i < 0) return h + line; const j = h.indexOf("</div>", i) + 6; return h.slice(0, j) + line + h.slice(j); })(monCard);
// ---------- 戦利品の見せ方 ----------
let EQM19 = null;
const itemTag19 = it => `<span class="it19" style="--ic:${IRAR19[it.ri][1]}">${ITEM19[it.k].icon} ${it.name}<small>${IRAR19[it.ri][0]}・${ITEM19[it.k].t(it.val)}</small></span>`;
function eqModal19() {
  const m = S.mons.find(o => o.id === EQM19), L = (S.items19 || []).slice().sort((a, b) => b.ri - a.ri || b.val - a.val);
  return `<h2>🎒 ${esc(m.nick)}に持たせる</h2><div class="hint">勇者が落とした戦利品。1体に1つ。持ちかえると、前の物は袋にもどる</div>${m.eq19 ? `<div class="box">いま：${itemTag19(m.eq19)}</div>` : ""}`
    + (() => { const g = {}; L.forEach(x => { const key = x.k + ":" + x.ri; g[key] = (g[key] || 0) + 1; }); const can = Object.keys(g).filter(key => g[key] >= 3 && +key.split(":")[1] < 3); return can.length ? `<div class="fuse19">${can.map(key => { const [k, ri] = key.split(":"); return `<button class="main" data-a="fuse19" data-v="${key}">✨ ${IRAR19[ri][0]}の${ITEM19[k].name}×3 → ${IRAR19[+ri + 1][0]}</button>`; }).join("")}</div>` : ""; })()
    + (L.length ? L.map(it => `<div class="row rsm" data-a="eqput" data-v="${it.id}">${itemTag19(it)}<span class="gold">持たせる</span></div>`).join("") : `<div class="box">袋はからっぽ。勇者を倒すと、ときどき落とす（大将は必ず）</div>`)
    + `<button data-a="close">閉じる</button>`;
}
monCard = (prev => function (id) { let h = prev(id); const m = S.mons.find(o => o.id === id); if (!m || !EQON19) return h;
  const n = (S.items19 || []).length, line = `<div class="eq19">🎒 ${m.eq19 ? itemTag19(m.eq19) + `<button class="mini" data-a="equn" data-id="${m.id}">外す</button>` : `<span class="hint">装備なし</span>`}<button class="mini up" data-a="eqopen" data-id="${m.id}">${m.eq19 ? "かえる" : "持たせる"}${n ? `（${n}）` : ""}</button></div>`;
  const i = h.indexOf('<div class="ttlc19"'); if (i < 0) return h + line; const j = h.indexOf("</div>", i) + 6; return h.slice(0, j) + line + h.slice(j); })(monCard);
resultStage15 = (prev => function (r) { let h = prev(r); if (r.drops19 && r.drops19.length) h = h.replace('<button class="main big" data-a="stagenext"', `<div class="drops19"><div class="lab2">戦利品！</div>${r.drops19.map(itemTag19).join("")}<small class="hint">魔物の情報から持たせられる</small></div><button class="main big" data-a="stagenext"`); return h; })(resultStage15);
// 掘った・広げた・施設を強くした：大きく見せる
{ const _d = digTpl13; digTpl13 = function (S, k, c) { const r = _d(S, k, c); if (r !== false && !window.__nolog19) setTimeout(() => { banner19(`<small>新しい部屋！</small><i>⛏ ${esc(roomTitle(S, r))}</i><small>部屋 ${S.path.length}/${MAX_PATH}</small>`, "wipe", 1500); const dw = document.getElementById("dw"); if (dw) { dw.classList.remove("shake"); void dw.offsetWidth; dw.classList.add("shake"); } try { [196, 262, 330, 392].forEach((f, i) => tone16(f, i * 0.08, 0.14, "square", 0.05)); } catch (e) {} }, 80); return r; }; }
{ const _e = expand18; expand18 = function (S, i) { const r = _e(S, i); if (r) setTimeout(() => { banner19(`<small>部屋が広くなった！</small><i>📐 ${esc(roomTitle(S, i))}</i><small>${COST_ON31 ? costLab31(S, i) : "定員" + capOfSlot7(S, i)}</small>`, "wipe", 1500); }, 80); return r; }; }
{ const _u = upgradeFac16; upgradeFac16 = function (S, i, k) { const r = _u(S, i, k); if (r) setTimeout(() => { banner19(`<small>強化！</small><i>Lv${flv16(S.path[i], k)}</i>`, "c4", 1100); sfx16("lvup"); }, 50); return r; }; }
// チュートリアル：毎日のたのしみを1つだけ足す（最後のあいさつの前）
TUT.splice(TUT.length - 1, 0, { sel: "#pn .mis19", t: "毎日<b>ミッション</b>が3つ出る。全部やると<b>次の朝の宝箱</b>が豪華に！ 勇者は<b>戦利品</b>を落とすし、まれに<b>✨色違い</b>の子も生まれるよ。", when: () => !modal && !stage });
// 魔物の一覧：色違い・称号・装備をひと目で
monRow = (prev => function (m) { let h = prev(m); if (m.shiny19) h = h.replace('class="row', 'class="shrow19 row'); const t = titleOf19(m), tag = (m.shiny19 ? "✨" : "") + (t ? "🏅" : "") + (EQON19 && m.eq19 ? ITEM19[m.eq19.k].icon : ""); if (!tag) return h; const nm = `${esc(m.nick)}</b>`; const i = h.indexOf(nm); return i < 0 ? h : h.slice(0, i + nm.length) + `<span class="tg19">${tag}</span>` + h.slice(i + nm.length); })(monRow);
// ================= レア度の表示（一覧・カード・配合・卵） =================
const rarTag19 = m => { const r = (m && m.rar19) || "N"; return r === "N" ? "" : `<span class="rt19 r-${r}">${r}</span>`; };
monRow = (prev => function (m) { const h = prev(m), t = rarTag19(m); if (!t) return h; const nm = `${esc(m.nick)}</b>`, i = h.indexOf(nm); return i < 0 ? h : h.slice(0, i + nm.length) + t + h.slice(i + nm.length); })(monRow);
monCard = (prev => function (id) { let h = prev(id); const m = S.mons.find(o => o.id === id); const t = rarTag19(m); if (!t) return h; return h.replace(/(<h2[^>]*>)/, `$1${t} `); })(monCard);
mixConfirm = (prev => function () { let h = prev(); const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return h;
  const ri = Math.min(rarI19(A), rarI19(B)), u = upInfo19(S, A, B);
  let n = ri ? `子のレア度は <b>${RARS19[ri]}</b>（親の低いほうになる・夜の強さ+${Math.round(RARB19[ri] * 100)}%）` : `子のレア度は N（2体とも同じ以上のレア度なら引きつぐ）`;
  if (u) n += `<br>✨ ${ri >= 3 ? "2体ともSSRなので" : "2体ともSR以上なので"} <b>${Math.round(u.p * 100)}%</b> で上位種に化ける：${u.cands.map(k => S.dex.includes(k) ? MON[k].forms[0][0] : "？").join("・")}${u.ok ? "" : `（2体ともLv${u.need}以上で）`}`;
  const ps = (A.shiny19 ? 1 : 0) + (B.shiny19 ? 1 : 0); n += `<br>✨ 色違いが生まれる確率 <b>${Math.round(SHINYBR19[ps] * 100)}%</b>${ps ? "" : "（親が色違いだと上がる）"}`;
  const box = `<div class="box rarn19">${n}</div>`, i = h.indexOf('<div class="lab2">生まれる子のスキル'); return i < 0 ? h + box : h.slice(0, i) + box + h.slice(i); })(mixConfirm);
mixSkillModal = function () { return mixConfirm(); };
eggStage = (prev => function (e) { let h = prev(e); if (!e) return h; let add = "";
  if (e.up19) add += `<div class="up19">⬆ 上位種に化けた！</div>`;
  if (e.rar19 && e.rar19 !== "N") add += `<div class="rarb19"><span class="rt19 r-${e.rar19}">${e.rar19}</span> を受け継いだ</div>`;
  return add ? h.replace('<div class="t1">生まれたのは…</div>', `<div class="t1">生まれたのは…</div>${add}`) : h; })(eggStage);
// 配合のスキル選び：SRは新しい1つが見える、SSRは4枠すべて自由
let mixPickMax19 = () => { const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); return (modal === mixConfirm || modal === mixSkillModal) && A && B && Math.min(rarI19(A), rarI19(B)) >= 3 ? SK_MAX11 : 2; };
mixSkillPick18 = (prev => function (A, B, pool) {
  const pr = preRoll19(S, A, B); if (!pr) return prev(A, B, pool);
  if (pr.ri === 2) { const k = pr.cands[0]; let h = prev(A, B, pool); return k ? h.replace(`<div class="cs18 new"><span>？</span><small>新しく1つ</small></div>`, `<div class="cs18 inn">${skChip10(k, 1)}<small>新しく（見えている）</small></div>`) + `<div class="hint seen19">新しく覚える：${skChip10(k, 1)} ${skText11(k, 1)}</div>` : h; }
  const P = ssrPool19(S, A, B), sel = PICKSEL11.filter(k => P.includes(k)), inn = (mixChildInn18(A, B) || {}).k;
  const tag = k => k === inn ? "生まれつき" : pr.cands.includes(k) ? "✨新しい候補" : [A, B].filter(m => skOf10(m)[k]).map(m => esc(m.nick)).join("・") + "が持っている";
  let h = `<div class="lab2">生まれる子のスキル <span class="rt19 r-SSR">SSR</span><span class="hint">　4枠ぜんぶ自由に選べる</span></div><div class="child18">`
    + [0, 1, 2, 3].map(n => sel[n] ? `<div class="cs18 on">${skChip10(sel[n], 1)}<small>${n + 1}つめ</small></div>` : `<div class="cs18 emp"><span>—</span><small>おまかせ</small></div>`).join("") + `</div>`;
  h += `<div class="lab2">候補<span class="hint">　タップで入れる／外す（4つまで）。空いた枠は生まれつき→新しい候補の順で埋まる</span></div>`
    + P.map(k => { const n = sel.indexOf(k); return `<div class="row pick18 ${n >= 0 ? "on" : ""} ${pr.cands.includes(k) ? "new19" : ""}" data-a="nestpick" data-v="${k}"><span class="pn18">${n >= 0 ? "①②③④"[n] : ""}</span>${skChip10(k, 1)}<div class="tx"><small>${skText11(k, 1)}</small><small class="hint">${tag(k)}</small></div></div>`; }).join("");
  h += `<div class="mixbtn18">${sel.length ? `<button data-a="mixclear">選び直す</button><button class="main" data-a="mixgo" data-v="pick">🥚 この${sel.length}つで配合</button>` : `<button class="main" data-a="mixgo" data-v="auto">🪄 おまかせで配合</button>`}</div>`;
  return h;
})(mixSkillPick18);
// 配合する親を自分で選ぶ（同じ種族が3体以上いるとき、どれとどれを使うか）
mixConfirm = (prev => function () { let h = prev(); const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return h;
  const alt = (n, P, O) => S.mons.filter(m => m.sp === P.sp && m !== O);
  const col = (n, P, O) => { const L = alt(n, P, O); if (L.length < 2) return "";
    return `<div class="pp19"><div class="lab2">${n ? "右" : "左"}の親を選ぶ</div>${L.sort((x, y) => rarI19(y) - rarI19(x) || y.lv - x.lv).map(m => `<div class="row pick18 ${m === P ? "on" : ""}" data-a="mixswap" data-v="${n}:${m.id}">${img(m.sp, m.evos, "sp", "width:30px;height:30px")}<div class="tx"><b>${esc(m.nick)}</b>${rarTag19(m)}${m.shiny19 ? "✨" : ""}<small>Lv${m.lv}　${Object.keys(skOf10(m)).map(k => SK11[k] ? SK11[k].icon : "").join("")}</small></div></div>`).join("")}</div>`; };
  const box = col(0, A, B) + col(1, B, A); if (!box) return h;
  const i = h.indexOf('<div class="box rarn19">'); return i < 0 ? h + box : h.slice(0, i) + `<div class="ppw19">${box}</div>` + h.slice(i); })(mixConfirm);
mixSkillModal = function () { return mixConfirm(); };
// 全体おまかせの画面
let autoAllModal19 = function () {
  const F = afOf19(S);
  return `<h2>⚙ おまかせの方針</h2><div class="hint">部屋をまたいで、住む場所と役目を決め直す。<b>📌自分で決めた子と、休んでいる子は動かさない</b></div>`
    + Object.keys(AF19).map(k => `<div class="row pick18 ${F[k] ? "on" : ""}" data-a="af19t" data-v="${k}"><span class="pn18">${F[k] ? "✓" : ""}</span><div class="tx"><b>${AF19[k][0]} ${AF19[k][1]}</b><small>${AF19[k][2]}</small></div></div>`).join("")
    + `<div class="mixbtn18"><button data-a="close">やめる</button><button class="main" data-a="af19go">🪄 この方針で並べる</button></div>`;
}
roleSlots18 = (prev => function (i) { return prev(i).replace(`<button class="mini" data-a="slotauto" data-v="${i}">🪄 全部おまかせ</button>`, `<button class="mini" data-a="slotauto" data-v="${i}">🪄 この部屋を全員戻す</button><button class="mini" data-a="af19open">🪄 全体</button>`); })(roleSlots18);
// ================= 役目の入れかえ：タップで選ぶ → 相手をタップで入れかえ／空き枠をタップでそこへ =================
let SW19 = null;
let sw19Bar = function (i) {
  const m = SW19 != null && S.mons.find(o => o.id === SW19);
  if (!m || (m.home !== i && m.home != null)) { if (SW19 != null) SW19 = null; return `<div class="hint swh19">👆 子をタップ → 入れかえたい子か「＋」をタップ</div>`; }
  return `<div class="swb19"><span>${img(m.sp, m.evos, "sp", "width:28px;height:28px")}<b>${esc(m.nick)}</b>を選んだ　<small>相手の子か「ここへ」をタップ</small></span><span class="sp"></span><button class="mini" data-a="swcard">くわしく</button>${m.job ? `<button class="mini" data-a="swfree">🪄戻す</button>` : ""}<button class="mini" data-a="swno">やめる</button></div>`;
}
function swapRole19(S, a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b); if (!A || !B) return false;
  const role = m => { const pl = roomPlan14(S, m.home); return pl[m.id] === "bed" ? "bed" : pl[m.id] || "fight"; };
  const ka = role(A), kb = role(B); if (ka === "bed" || kb === "bed") { toast("休んでいる子は入れかえられない"); return false; }
  if (ka === kb && A.home === B.home) { toast("同じ役目どうし"); return false; }
  const pin = k => k === "fight" ? "guard" : k;
  if (A.home !== B.home) { const h = A.home; A.home = B.home; B.home = h; }
  A.job = pin(kb); B.job = pin(ka); A.job19 = B.job19 = null;
  toast(`${A.nick}：${ROLEI18[kb][0]}${ROLEI18[kb][1]} ⇄ ${B.nick}：${ROLEI18[ka][0]}${ROLEI18[ka][1]}`); return true;
}
// ================= 夜の戦いは画面いっぱい。速さボタンだけ下に浮かべる =================
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const ma = document.querySelector(".main-area"); if (!ma || !N || view !== "night") return; ma.classList.add("ntfull19");
  const live = N.heroes.filter(h => h.st === "in" || h.st === "wait").length;
  ma.insertAdjacentHTML("beforeend", `<div class="nctl19"><span>👤残り${live}・⚔${N.kills.length}・👑${N.lord.hp}</span><button class="${speed === 1 ? "on" : ""}" data-a="spd" data-v="1">×1</button><button class="${speed === 3 ? "on" : ""}" data-a="spd" data-v="3">×3</button><button data-a="skip">最後まで</button></div>`);
} catch (e) {} }; }
// ================= 全体おまかせ v2：部屋ごとの「目的」（育てる・稼ぐ・守る）で一発で並べる =================
// 育てる＝Lvの低い子＋先生1体／稼ぐ＝掘るのが得意な子→Lvの上がってきた子／守る＝いちばん強い子
const purpose19 = (S, i) => { const r = S.path[i]; if (!r || r.kind !== "den") return null; if (r.pol) return r.pol; return hasFac12(r, "train") ? "grow" : hasFac12(r, "mine") ? "earn" : "guard"; };
// 調整：育てるLv上限(%)・強い子を回す順・部屋ごとの「戦う割合」(%)
const afc19 = S => { const c = S.afc19 || (S.afc19 = {}); if (c.thr == null) c.thr = 60; if (!c.order) c.order = ["guard", "earn", "grow"]; return c; };
const AFST19 = { teach: "🎓 育てる部屋の先生", train: "📚 鍛える子（Lv上限以下）", mine: "💎 掘るのが得意な子→稼ぐ部屋", strong: "⚔️ 強い子（下の順で部屋へ）", earn: "⛏ 稼ぐ部屋の残り（Lvの高い子）" };
const afSteps19 = S => { const C = afc19(S); const all = ["teach", "train", "mine", "strong", "earn"]; if (!C.steps || C.steps.length !== all.length) C.steps = all.slice(); return C.steps; };
const THR19 = [30, 45, 60, 75], FPCT19 = [null, 0, 25, 50, 75, 100];
let thrLv19 = S => Math.max(2, Math.floor(afc19(S).thr / 100 * Math.max(1, ...S.mons.map(m => m.lv))));
// 部屋の戦う枠の数：割合を決めていなければ、目的なり（守る＝全員、それ以外は枠の残り）
/* 11/29 エージェントM：戦う／働くの枠はコストで分ける（本人の決定）。返すのは「戦う子のコストの合計」。働く枠（掘る2つ…）は頭数なので、1枠をコスト2（ゴブリン1体ぶん）として引く */
function nFight19(S, i) { const r = S.path[i], cap = lim31(S, i).tot; if (r.fpct19 != null) return Math.round(cap * r.fpct19 / 100);
  if (purpose19(S, i) === "guard") return cap; const L = slotsOf18(S, i); return Math.max(0, cap - (COST_ON31 ? 2 : 1) * Object.values(L).reduce((a, b) => a + b, 0)); }
// 部屋の中：戦う割合に足りなければ、働く子のうち強い子から戦いに回す（📌は動かさない）
{ const _rp = roomPlan14; roomPlan14 = function (S, i) { const pl = _rp(S, i), r = S.path[i]; if (!r || r.kind !== "den" || r.fpct19 == null) return pl;
  const res = S.mons.filter(m => m.home === i), want = nFight19(S, i); let have = res.filter(m => pl[m.id] == null).reduce((a, m) => a + cost31(m), 0);   /* コストで数える */
  res.filter(m => pl[m.id] != null && pl[m.id] !== "bed" && pl[m.id] !== "teach" && !m.job).sort((a, b) => power13(b) - power13(a)).forEach(m => { if (have < want) { pl[m.id] = null; have += cost31(m); } });
  return pl; }; }
autoAll19 = function (S) {
  const C = afc19(S), dens = S.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0); if (!dens.length) return 0;
  dens.forEach(i => { S.path[i].pol = purpose19(S, i); });
  // 📌固定の子は動かさない。休んでいる子（💤）は、寝床のある部屋へ先に運ぶ（ひと晩で治る）
  /* 11/29 エージェントM：cap・fight・work は頭数ではなくコストの残り。1体の上限（天井）も見る。fitC：その子がその部屋の残り b に入るか */
  const fixed = m => !!m.job, cap = {}, fight = {}, work = {}, one = {}, cst = m => cost31(m), fitC = (m, i, b) => cst(m) <= one[i] && cst(m) <= cap[i] && (b == null || cst(m) <= b);
  dens.forEach(i => { const B = bed31(S, i), L = lim31(S, i); one[i] = L.one; cap[i] = L.tot - S.mons.filter(m => m.home === i && fixed(m) && !B.has(m)).reduce((a, m) => a + cst(m), 0); });
  const before = new Map(S.mons.map(m => [m.id, m.home]));
  const mine0 = S.mons.filter(m => m.home != null && !restLeft9(S, m) && jobOf12(S, m) === "mine").length;
  const resting = S.mons.filter(m => !fixed(m) && (m.rest || 0) > 0 && (m.home == null || dens.includes(m.home)));   /* 27：寝床の部屋にいるけが人は restLeft9 が0になり、元気な子あつかいで寝床から追い出されていた */
  const beds = dens.filter(i => hasFac12(S.path[i], "bed"));
  resting.sort((a, b) => b.lv - a.lv).forEach(m => { const i = (m.home != null && beds.includes(m.home) && fitC(m, m.home) ? m.home : null) ?? beds.find(i => fitC(m, i)) ?? (m.home != null && dens.includes(m.home) && fitC(m, m.home) ? m.home : dens.find(i => fitC(m, i)));
    if (i != null) { m.home = i; m.job19 = null; m.job19h = i; cap[i] -= cst(m); } else m.home = null; });
  dens.forEach(i => { const fx = S.mons.filter(m => m.home === i && fixed(m));
    fight[i] = Math.max(0, Math.min(cap[i], nFight19(S, i) - fx.filter(m => m.job === "guard").reduce((a, m) => a + cst(m), 0))); work[i] = Math.max(0, cap[i] - fight[i]); });
  let pool = S.mons.filter(m => !fixed(m) && !resting.includes(m) && (m.home == null || dens.includes(m.home)));
  pool.forEach(m => { m.home = null; m.job19 = null; });
  const put = (m, i, k) => { const c = cst(m); m.home = i; m.job19 = k || null; m.job19h = i; cap[i] -= c; if (k === "guard") fight[i] -= c; else work[i] -= c; pool = pool.filter(x => x !== m); };
  /* 大きい子から深い層へ（本人）：入口の天井に入らない大物（竜・城塞ゴーレムなど）は、先にいちばん深い入る層の戦う子に */
  pool.filter(m => cst(m) > (one[dens[0]] ?? 99)).sort((a, b) => cst(b) - cst(a) || power13(b) - power13(a)).forEach(m => { const i = dens.slice().reverse().find(i => fitC(m, i)); if (i != null) put(m, i, "guard"); });
  const of = p => dens.filter(i => S.path[i].pol === p), strong = (a, b) => power13(b) - power13(a);
  const miner = m => isApt18(m, "mine");
  // 決めた順に埋める（先生／鍛える子／掘る子／強い子／稼ぐ部屋の残り）
  const STEP = {
    teach: () => {
  of("grow").forEach(i => { if (!slotsOf18(S, i).teach || work[i] < 1 || S.mons.some(m => m.home === i && m.job === "teach")) return;
    // 先生は「実際の伸び（×いくつ）」がいちばん高い子。ただし全体で上位3体の強い子は、戦う・稼ぐ方が大事なので少し割り引く
    const th0 = thrLv19(S), lr = pool.filter(m => m.lv <= th0).concat(S.mons.filter(m => m.home === i && m.job === "train")), lo = lr.length ? lr.reduce((a, m) => a.lv < m.lv ? a : m) : { lv: 1 };
    const top3 = new Set(S.mons.slice().sort((a, b) => power13(b) - power13(a)).slice(0, 3).map(m => m.id));
    const score = c => teachMul18(c, lo) - (top3.has(c.id) ? 0.3 : 0);
    const t = pool.filter(c => (!lr.includes(c) || pool.length > 1) && fitC(c, i, work[i])).sort((a, b) => score(b) - score(a))[0];
    // 鍛える子がいないなら先生はいらない
    const th = thrLv19(S), learners = S.mons.some(m => m !== t && m.home === i && (m.job === "train")) || pool.some(m => m !== t && m.lv <= th);
    if (t && learners) put(t, i, "teach"); });
    },
    train: () => {
  const thr = thrLv19(S);
  of("grow").forEach(i => { let n = (slotsOf18(S, i).train || 0) - S.mons.filter(m => m.home === i && m.job === "train").length;
    while (n-- > 0) { const m = pool.filter(m => m.lv <= thr && fitC(m, i, work[i])).sort((a, b) => a.lv - b.lv || power13(a) - power13(b))[0]; if (!m) break; put(m, i, "train"); } });
    },
    mine: () => {
  of("earn").forEach(i => { while (work[i] > 0) { const m = pool.filter(m => miner(m) && fitC(m, i, work[i])).sort((a, b) => mineApt11(b) - mineApt11(a) || b.lv - a.lv)[0]; if (!m) break; put(m, i, null); } });
  // 得意な子が足りなくても、前より掘る子を減らさない（弱い子から掘りに回す＝おまかせで稼ぎが落ちないように）
  const mineNow = () => S.mons.filter(m => m.home != null && !restLeft9(S, m) && (m.job === "mine" || m.job19 === "mine" || (!m.job && !m.job19 && !pool.includes(m) && isApt18(m, "mine") && S.path[m.home].pol === "earn"))).length;
  let need = mine0 - mineNow();
  of("earn").forEach(i => { let n = (slotsOf18(S, i).mine || 0) - S.mons.filter(m => m.home === i && (m.job === "mine" || m.job19 === "mine" || (!m.job && !m.job19 && isApt18(m, "mine")))).length;
    while (n-- > 0 && need-- > 0) { const m = pool.filter(m => fitC(m, i, work[i])).sort((a, b) => mineApt11(b) - mineApt11(a) || power13(a) - power13(b))[0]; if (!m) break; put(m, i, "mine"); } });
    },
    strong: () => {
  // まだ鍛える枠が空いているなら、卒業Lv以下の子は「強い子」にしない（先に訓練へ）
  const thr = thrLv19(S), trainLeft = () => of("grow").reduce((a, i) => a + Math.max(0, Math.min(work[i], (slotsOf18(S, i).train || 0) - S.mons.filter(m => m.home === i && (m.job === "train" || m.job19 === "train")).length)), 0);
  const cand = () => { const tl = trainLeft(), lows = pool.filter(m => m.lv <= thr).length; return pool.filter(m => !(m.lv <= thr && tl > 0 && lows <= tl + 0 && afSteps19(S).includes("train"))); };
  C.order.forEach(p => of(p).forEach(i => { while (fight[i] > 0) { const m = cand().filter(m => fitC(m, i, fight[i])).sort(strong)[0]; if (!m) break; put(m, i, "guard"); } }));
    },
    earn: () => {
  of("earn").forEach(i => { while (work[i] > 0) { const m = pool.filter(m => fitC(m, i, work[i])).sort((a, b) => b.lv - a.lv)[0]; if (!m) break; put(m, i, null); } });
    },
  };
  afSteps19(S).forEach(k => STEP[k] && STEP[k]());
  // 6) まだ残った子は、空いている部屋へ（守る→稼ぐ→育てるの順）
  [...of("guard"), ...of("earn"), ...of("grow")].forEach(i => { while (cap[i] > 0) { const m = pool.filter(m => fitC(m, i)).sort(strong)[0]; if (!m) break; put(m, i, S.path[i].pol === "grow" ? "guard" : null); } });
  /* どの層の天井にも入らない大物は主の間へ（本人OK） */
  { const li = lordIdx(S); pool.filter(m => tooBig31(S, m)).forEach(m => { if (ok31(S, li, m)) { m.home = li; m.job19 = null; m.job19h = li; pool = pool.filter(x => x !== m); } }); }
  // 7) 控えに強い子を残さない
  pool.slice().sort(strong).forEach(L => {
    const W = S.mons.filter(m => m.home != null && !fixed(m) && !restLeft9(S, m) && ["earn", "guard"].includes(S.path[m.home].pol) && m.job19 !== "teach" && !isApt18(m, "mine")).sort((a, b) => power13(a) - power13(b))[0];
    if (W && power13(W) < power13(L) && cst(L) <= one[W.home] && cst(L) - cst(W) <= cap[W.home]) { const i = W.home, k = W.job19; cap[i] += cst(W) - cst(L); W.home = null; W.job19 = null; L.home = i; L.job19 = k; L.job19h = i; pool = pool.filter(x => x !== L).concat([W]); } });
  return S.mons.filter(m => before.get(m.id) !== m.home).length;
};
autoAllModal19 = function () {
  const C = afc19(S), dens = S.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0);
  const fx = i => facsOf12(S.path[i]).map(k => FAC9[k] ? FAC9[k].icon : "").join("");
  let h = `<h2>⚙ おまかせの方針</h2><div class="hint">部屋ごとの目的と優先を決める。「🪄 おまかせ」はこの方針で試算して並べる。<b>📌固定した子と、休んでいる子は動かさない</b></div>`;
  h += `<div class="lab2">部屋の目的と、戦う割合</div>` + dens.map(i => { const p = purpose19(S, i), r = S.path[i], cap = lim31(S, i).tot, nf = Math.min(cap, nFight19(S, i));
    return `<div class="afr19"><div class="tx"><b>${esc(roomTitle(S, i))}</b><small>${fx(i)}　${COST_ON31 ? "コスト" : "定員"}${cap} → ⚔戦う${nf}・働く${cap - nf}</small></div><div class="afb19">${["grow", "earn", "guard"].map(k => `<button class="mini ${p === k ? "on" : ""}" data-a="af19p" data-v="${i}:${k}">${POL13[k].icon}${POL13[k].name}</button>`).join("")}</div>
      <div class="afp19">⚔戦う割合 ${FPCT19.map(v => `<button class="mini ${r.fpct19 === v || (v == null && r.fpct19 == null) ? "on" : ""}" data-a="af19f" data-v="${i}:${v == null ? "a" : v}">${v == null ? "おまかせ" : v + "%"}</button>`).join("")}</div></div>`; }).join("");
  h += `<div class="lab2">📚育てる部屋で鍛えるのは<span class="hint">　この Lv までは得意に関係なくまず訓練。超えたら得意の部屋へ<b>卒業</b></span></div><div class="afp19">いちばん高いLvの ${THR19.map(v => `<button class="mini ${C.thr === v ? "on" : ""}" data-a="af19thr" data-v="${v}">${v}%</button>`).join("")} まで<small>（今ならLv${thrLv19(S)}以下）</small></div>`;
  h += `<div class="lab2">埋める順番<span class="hint">　タップで先頭へ。上の項目ほど先に子を取る</span></div><div class="afst19">${afSteps19(S).map((k, n) => `<button class="mini ${n === 0 ? "on" : ""}" data-a="af19s" data-v="${k}"><b>${n + 1}</b> ${AFST19[k]}</button>`).join("")}</div>`;
  h += `<div class="lab2">強い子を先に回す順<span class="hint">　タップで先頭へ</span></div><div class="afp19">${C.order.map((k, n) => `<button class="mini ${n === 0 ? "on" : ""}" data-a="af19o" data-v="${k}">${n + 1}. ${POL13[k].icon}${k === "grow" ? "育てる部屋の用心棒" : k === "earn" ? "稼ぐ部屋の戦う枠" : "守る部屋"}</button>`).join("")}</div>`;
  h += `<div class="row pick18 ${C.daily ? "on" : ""}" data-a="af19d"><span class="pn18">${C.daily ? "✓" : ""}</span><div class="tx"><b>🌅 毎朝この方針で並べ直す</b><small>育った子は自動で卒業していく（📌固定の子は動かさない）</small></div></div>`;
  const np = S.mons.filter(m => m.job).length; h += np ? `<button data-a="af19unpin">📌 全員の固定を外す（${np}体）</button>` : "";
  return h + `<div class="mixbtn18"><button data-a="close">やめる</button><button class="main" data-a="af19go">🪄 この方針で並べる</button></div>`;
};
// 選んでいる子のバー：画面の下に固定。📌固定もここで
sw19Bar = (prev => function (i) { const h = prev(i), m = SW19 != null && S.mons.find(o => o.id === SW19); if (!m || m.home !== i) return h;
  return h.replace('<button class="mini" data-a="swcard">', `${m.job ? "" : `<button class="mini" data-a="swpin">📌固定</button>`}<button class="mini" data-a="swcard">`).replace('<div class="swb19">', '<div class="swb19 fix19">'); })(sw19Bar);

// 毎朝の並べ直し：卒業した子を知らせる
{ const _nd = nextDay; nextDay = function () { try { if (S && !S.ended && !S.contractDone && afc19(S).daily) {
  const was = new Map(S.mons.map(m => [m.id, { h: m.home, tr: m.home != null && S.path[m.home] && S.path[m.home].pol === "grow" && roleOf18(S, m) === "train" }]));
  autoAll19(S); const grad = S.mons.filter(m => { const w = was.get(m.id); return w && w.tr && m.home != null && S.path[m.home].pol !== "grow"; });
  if (grad.length) banner19 ? banner19(`🎓 卒業！ ${grad.map(m => esc(m.nick)).join("・")} → ${grad.map(m => POL13[S.path[m.home].pol].icon).join("")}`) : toast(`🎓 卒業：${grad.map(m => m.nick).join("・")}`);
} } catch (e) {} return _nd.apply(this, arguments); }; }

// ================= ごちそうは食べさせる子を自分で選ぶ =================
{ const _oc = openChest19; openChest19 = function (S, c) {
  if (c.kind !== "xp") return _oc(S, c);
  return { text: `🍖 ごちそう ×${c.val}`, sub: `食べさせる子を${c.val}体まで選んでね（経験 たっぷり）`, sp: null, feed: c.val, evos: [] };
}; }
function feedApply19(S, ids, n, awaken) {
  let list = ids.map(id => S.mons.find(m => m.id === id)).filter(Boolean).slice(0, n);
  if (!list.length) list = awaken ? S.mons.slice().sort((x, y) => y.lv - x.lv).slice(0, 1) : S.mons.filter(m => m.home != null).sort(() => Math.random() - 0.5).slice(0, n);
  const rep = { lvups: [], evos: [] }, lv0 = new Map(list.map(m => [m.id, m.lv]));
  list.forEach(m => { if (awaken) { for (let k = 0; k < 3; k++) gainXp9(S, m, expNext5(m) - m.exp, rep); } else gainXp9(S, m, Math.round(expNext5(m) * 0.6), rep); });
  const ms = [...new Set(list)]; return { ms, rep, lv0 };
}
// 1皿＝次のLvまでの6割。同じ子に何皿でも（何回タップしても）あげられる
function feedPick19(st) {
  const o = st.out, sel = st.fsel || [], left = o.feed - sel.length, aw = !!o.awaken, ms = S.mons.slice().sort((a, b) => aw ? b.lv - a.lv : a.lv - b.lv || a.id - b.id);
  const cnt = id => sel.filter(x => x === id).length;
  const head = aw ? `<div class="chname">👑 覚醒</div><div class="hint">選んだ1体が <b>Lv+3</b></div>`
    : `<div class="chname">🍖 ごちそう ×${o.feed}皿</div><div class="hint">1回タップで1皿（次のLvまでの6割）。<b>同じ子に何皿でも</b>あげられる　のこり <b>${left}皿</b></div>`;
  return `<div class="ch19 open feed19">${head}
    <div class="fl19">${ms.map(m => { const c = cnt(m.id), p = Math.min(100, Math.round(100 * (m.exp || 0) / expNext5(m))), p2 = Math.min(100, p + 60 * c), up = aw ? (c ? 3 : 0) : Math.floor((p + 60 * c) / 100);
      return `<div class="row pick18 ${c ? "on" : ""}" data-a="feed19" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:34px;height:34px")}<div class="tx"><b>${esc(m.nick)}</b>${typeof rarTag19 === "function" ? rarTag19(m) : ""} ${monName5(m)} Lv${m.lv}${up ? ` <span class="good">→ Lv${m.lv + up}${aw || up < 2 ? "" : "くらい"}！</span>` : ""}<div class="fb19"><i style="width:${p}%"></i><i class="add" style="left:${p}%;width:${c ? p2 - p : 0}%"></i></div></div><span class="pn18">${c ? (aw ? "👑" : "🍖×" + c) : ""}</span></div>`; }).join("")}</div>
    ${sel.length ? `<button data-a="feedclr">↩ やり直す</button>` : ""}
    <button class="main big" data-a="feedgo">${sel.length ? (aw ? "👑 この子を覚醒させる" : `🍖 ${sel.length}皿 食べさせる${left ? `（のこり${left}皿はおまかせ）` : ""}`) : (aw ? "🪄 おまかせ（いちばんLvの高い子）" : "🪄 おまかせで食べさせる")}</button></div>`;
}
chestStage19 = (prev => function (st) { if (st.step === 1 && st.out && st.out.feed && !st.out.fed) return feedPick19(st); return prev(st); })(chestStage19);
document.addEventListener("click", ev => {
  if (!stage || stage.k !== "chest" || !stage.out || !stage.out.feed || stage.out.fed) return; const b = ev.target.closest("[data-a]"); if (!b) return;
  const o = stage.out, L = stage.fsel || (stage.fsel = []);
  if (b.dataset.a === "feed19") { ev.stopImmediatePropagation(); const id = +b.dataset.id;
    if (o.awaken) { stage.fsel = L[0] === id ? [] : [id]; } else if (L.length < o.feed) L.push(id); else toast(`ごちそうは${o.feed}皿まで。「やり直す」で配りなおせる`); render(); }
  else if (b.dataset.a === "feedclr") { ev.stopImmediatePropagation(); stage.fsel = []; render(); }
  else if (b.dataset.a === "feedgo") { ev.stopImmediatePropagation();
    let ids = L.slice(); if (!o.awaken && ids.length && ids.length < o.feed) { const rest = S.mons.filter(m => m.home != null).sort(() => Math.random() - 0.5); for (let k = 0; ids.length < o.feed && rest.length; k++) ids.push(rest[k % rest.length].id); }
    const { ms, rep, lv0 } = feedApply19(S, ids, o.feed, o.awaken);
    o.fed = true; o.text = o.awaken ? "👑 覚醒" : "🍖 ごちそう";
    o.sub = ms.map(m => `${m.nick} Lv${lv0.get(m.id)}→${m.lv}`).join("・") + (o.awaken ? "！" : "　たらふく食べた");
    o.sp = ms[0] ? ms[0].sp : null; (rep.evos || []).forEach(e => queue.push({ k: "evo", ...e })); sfx16("coin"); save(); render(); }
}, true);
// 覚醒も、自分で1体えらぶ
{ const _oc2 = openChest19; openChest19 = function (S, c) { if (c.kind !== "lvall") return _oc2(S, c); if (!S.mons.length) return _oc2(S, c);
  return { text: "👑 覚醒", sub: "Lv+3 する子を1体えらんでね", sp: null, feed: 1, awaken: true, evos: [] }; }; }
