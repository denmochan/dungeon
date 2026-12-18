// ================= proto28：夜明けを1枚に・歩く画面から管理 =================
// ---------- 1) 襲撃の朝：結果・宝箱・進化・かけら・記憶・書を、結果の1枚にまとめる ----------
// 前は「結果→宝箱（開ける）→中身→かけら→記憶→進化→書」と最大6〜7回タップ。いまは結果の1枚で全部見えて「つづける」1回
let DAWN28 = 0, DBAN28 = 0; const DCH28 = [];
const CHN28 = ["銅の宝箱", "銀の宝箱", "金の宝箱", "虹の宝箱"];
{ const _oc = openChest19; openChest19 = function (S2, c) { const o = _oc.apply(this, arguments); try { if (DAWN28 && o) DCH28.push({ c, o }); } catch (e) {} return o; }; }
/* 宝箱の中身は結果の1枚に出すので、あとから出る宝箱の見出しは出さない */
{ const _b = banner19; banner19 = function (text, cls, ms) { if (DBAN28 > 0 && cls === "mis" && /宝箱/.test(String(text))) { DBAN28--; return; } if (cls === "mis" && /宝箱/.test(String(text))) return _b.call(this, text, cls + " chb28", Math.max(ms || 0, 3600)); return _b.apply(this, arguments); }; }
/* 朝にたまった演出（宝箱・進化・かけら・記憶・書）を1つにまとめる。何もなければ null */
function gather28(withPlain) {
  const D = { ch: DCH28.splice(0), evo: [], kk: [], mem: [], book: 0 };
  const plain = D.ch.length;
  // 卵の宝箱（ふつうは「タップで開ける」画面）も、ここで開けておく
  const eggs = queue.filter(q => q.k === "chest" && !q.keep23);
  const evq = queue.filter(q => q.k === "evo"); let kq = 0, memN = 0;
  try { const K = kk25(S); if (K.pro) { kq = K.q.length; memN = Math.max(0, Math.min(MEM25.length, Math.floor(kkN25(S) / 4)) - K.seen); } } catch (e) {}
  if (!withPlain && !eggs.length && !evq.length && !kq && !memN) { D.ch.length = 0; return null; }   /* ふつうの宝箱だけなら、今までどおり見出しで */
  queue = queue.filter(q => !(q.k === "chest" && !q.keep23));
  eggs.forEach(q => { const o = openChest19(S, q.c); (o.evos || []).forEach(e => queue.push({ k: "evo", ...e })); D.ch.push({ c: q.c, o }); });
  D.evo = queue.filter(q => q.k === "evo"); queue = queue.filter(q => q.k !== "evo");
  try { const K = kk25(S); if (K.pro) { D.kk = K.q.splice(0); const to = Math.min(MEM25.length, Math.floor(kkN25(S) / 4)); for (let i = K.seen; i < to; i++) D.mem.push(i); } } catch (e) {}
  D.book = D.ch.some(x => x.c && x.c.kind === "skill") || (S.bookNew27 && bkList27().length) ? 1 : 0;
  if (!D.ch.length && !D.evo.length && !D.kk.length && !D.mem.length && !D.book) return null;
  if (D.book) delete S.bookNew27;   /* 書の一覧は勝手に出さない（この1枚のボタンから） */
  DBAN28 = plain;
  return D;
}
function fanfare28(D) { const big = D.ch.some(x => (x.c.tier || 0) >= 2) || D.evo.length || D.kk.length;
  if (big) setTimeout(() => { try { if (stage && stage.d28 === D) { sfx16("hatch"); setTimeout(() => sfx16("win"), 250); } } catch (e) {} }, 700); }
function dawnFold28() {
  if (!stage || stage.k !== "result" || S.ended) { DCH28.length = 0; return; }
  const D = gather28(true); if (!D) return;
  stage.d28 = D; save(); render(); fanfare28(D);
}
/* ふつうの朝：卵の宝箱・進化・かけらが重なったら、「朝の収穫」1枚に */
function morning28() {
  if (stage || modal || S.ended || S.contractDone || (typeof tutOn === "function" && tutOn())) { DCH28.length = 0; return; }
  const D = gather28(false); if (!D) return;
  const r = lastRep || {}; stage = { k: "result", step: 0, dawnOnly: 1, d28: D, day: S.day, dp: (r.dp || 0) - (r.food || 0), lv: new Set(r.lvups || []).size };
  save(); render(); fanfare28(D);
}
{ const _cd = closeDay; closeDay = function () {
  if (DAWN28) return _cd.apply(this, arguments);
  DCH28.length = 0; DAWN28 = 2; let r;
  try { r = _cd.apply(this, arguments); } finally { DAWN28 = 0; }
  try { morning28(); } catch (e) { console.error(e); }
  return r; }; }
{ const _er = endRaid; endRaid = function () {
  if (N && N.scout) return _er.apply(this, arguments);
  DAWN28 = 1; DCH28.length = 0; let r;
  try { r = _er.apply(this, arguments); } finally { DAWN28 = 0; }
  try { dawnFold28(); } catch (e) { console.error(e); }
  return r; }; }
function dawnHtml28(D) {
  const rows = [];
  D.ch.forEach(({ c, o }) => { const t = c.tier || 0, C = CHEST19[t] || {};
    const tt = String(o.text || "🎁"), sp1 = tt.indexOf(" "), ic = o.sp ? `<span class="pic28">${img(o.sp, 0, "sp", "width:72px;height:72px")}</span>` : `<span class="ic28">${sp1 > 0 ? tt.slice(0, sp1) : "🎁"}</span>`, lab = !o.sp && sp1 > 0 ? tt.slice(sp1 + 1) : tt;
    rows.push(`<div class="dr28 ch t${t}${o.sp ? " big" : ""}" style="--cc:${C.col || "#c9a"}">${ic}<div class="tx"><small>${CHN28[t] || "宝箱"}</small><b>${lab}</b><i>${o.sub || ""}</i></div>${o.isNew ? '<span class="new28">NEW!</span>' : ""}</div>`); });
  D.evo.forEach(e => { const m = e.m; if (!m) return; let f; try { f = formOf(m); } catch (x) { f = [m.sp]; }
    rows.push(`<div class="dr28 ev big" data-a="d28evo" data-v="${D.evo.indexOf(e)}"><span class="evp28">${img(m.sp, e.before.evos || 0, "sp", "width:48px;height:48px")}<b>▶</b><span class="pic28">${img(m.sp, m.evos, "sp", "width:72px;height:72px")}</span></span><div class="tx"><small>✨ 進化した！<em>タップで見る</em></small><b>${esc(m.nick)}：${esc(e.before.name)} → <span class="gold">${esc(f[0])}</span></b><i>体力 ${e.before.hp}→${monHp5(m)}　攻撃 ${e.before.atk}→${monAtk5(m)}</i></div></div>`); });
  if (D.kk.length) { let n0 = 0; try { n0 = kkN25(S) - D.kk.length; } catch (e) {}
    D.kk.forEach((id, j) => { const k = KK25.find(o => o.id === id); if (!k) return;
      rows.push(`<div class="dr28 kk"><span class="ic28 kk">✦</span><div class="tx"><small>魔王のかけら　${n0 + j + 1}/${KKMAX25}</small><b>${k.nm}</b><i>${kkEff25(k)}</i></div></div>`); }); }
  let btn = "";
  if (D.mem.length) btn += `<button class="d28b mem" data-a="d28mem">📜 記憶がもどった<small>読む</small></button>`;
  if (D.book) btn += `<button class="d28b" data-a="d28book">📜 書を読ませる<small>あとで育成からも</small></button>`;
  return `<div class="dw28"><div class="dh28">☀ 朝の収穫</div>${rows.join("")}${btn ? `<div class="db28">${btn}</div>` : ""}</div>`;
}
/* 見落とさないよう、MVPのすぐ下（「次の一手」より上）に出す */
resultStage15 = (prev => function (r) { if (r.dawnOnly) { try { return `<div class="dm28h"><small>${Math.min(r.day || S.day, CONTRACT_LEN9)}日目の朝</small><b>☀ 朝の収穫</b>${r.dp ? `<i>今日の稼ぎ 💎${r.dp > 0 ? "+" : ""}${fmt8(r.dp)}${r.lv ? `・⬆ ${r.lv}体レベルアップ` : ""}</i>` : ""}</div>` + (r.d28 ? dawnHtml28(r.d28).replace('<div class="dh28">☀ 朝の収穫</div>', "") : "") + '<button class="main big" data-a="stagenext" style="width:100%;max-width:360px">つづける</button>'; } catch (e) { console.error(e); } } let h = prev(r); try { if (r.d28) { const x = dawnHtml28(r.d28), at = ['<div class="tip23">', '<div class="dmg23">', '<div class="rs-grid">', '<button class="main big" data-a="stagenext"'].map(k => h.indexOf(k)).find(i => i > 0); h = at > 0 ? h.slice(0, at) + x + h.slice(at) : h + x; } } catch (e) { console.error(e); } return h; })(resultStage15);
/* 閉じたら：記憶は読んだことに（タイトルの「記憶とかけら」でいつでも読める）、書の案内は出さない */
function dawnDone28() { try { const D = stage && stage.d28; if (!D) return; const K = kk25(S); if (D.mem.length) K.seen = Math.max(K.seen, D.mem[D.mem.length - 1] + 1); delete S.bookNew27; if (modal && /bookListModal27\(\)/.test(String(modal))) modal = null; stage.d28 = null; save(); } catch (e) {} }
function dawnMem28(list) { const ov = document.createElement("div"); ov.className = "kk25ov"; document.body.appendChild(ov); let i = 0, until = 0;
  const show = () => { if (i >= list.length) { ov.remove(); kkBlock25(); return; } ov.innerHTML = `<div class="kkmemwrap"><div class="kkmt">記憶がもどる</div>${kkMemHtml25(list[i])}<div class="kktap">タップで${i + 1 < list.length ? "次へ" : "閉じる"}</div></div>`; until = Date.now() + 1200; };
  ov.onclick = () => { if (Date.now() < until) return; i++; show(); }; show(); }
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-a]"); if (!b || !stage || stage.k !== "result" || !stage.d28) return;
  const a = b.dataset.a;
  if (a === "d28evo") { ev.stopImmediatePropagation(); const e = stage.d28.evo[+b.dataset.v]; if (!e || !e.m) return; const back = stage; queue.unshift(back); stage = { k: "evo", ...e, step: 0, replay28: 1 }; render(); return; }
  if (a === "d28mem") { ev.stopImmediatePropagation(); dawnMem28(stage.d28.mem.slice()); return; }
  if (a === "d28book") { ev.stopImmediatePropagation(); dawnDone28(); nextStage(); if (!stage) { const B = [...new Set(bkList27())]; modal = B.length === 1 ? () => bookWhoModal27(B[0]) : () => bookListModal27(); render(); } else S.bookNew27 = 1; return; }
  if (a === "stagenext") dawnDone28();
}, true);
// かけらの画面：結果の1枚が出ているあいだ（と、閉じた直後）は出さない
{ const _k = kkShow25; kkShow25 = function () { if (typeof stage !== "undefined" && stage && stage.d28) return; return _k.apply(this, arguments); }; }

// ---------- 2) 歩く画面から、そのまま管理（部屋・育成・店・次の日へ） ----------
let FPRET28 = null;
function fpAct28(a) { const b = document.createElement("button"); b.dataset.a = a; b.style.display = "none"; ($("app") || document.body).appendChild(b); b.click(); b.remove(); }
{ const _fo = fpOpen26; fpOpen26 = function () {
  const had = !!document.getElementById("fp26"); const r = _fo.apply(this, arguments);
  try { const w = document.getElementById("fp26"); if (had || !w) return r; FPRET28 = null; document.querySelectorAll(".fpret28").forEach(x => x.remove());
    const top = w.querySelector(".f26top"), x = top && top.querySelector('[data-f="x"]'); if (!top || !x) return r;
    const nb = document.querySelector('.nav button.main[data-a="nextday"]'), dl = nb ? nb.textContent.replace("🎁", "").trim() : "☀️ 次の日へ";
    const g = document.createElement("span"); g.className = "f26nav";
    g.innerHTML = `<button data-n="room">🏠 部屋</button><button data-n="g20">🧭 育成</button><button data-n="shop">🛒 店</button><button data-n="nextday" class="day${/迎え撃つ/.test(dl) ? " raid" : ""}">${esc(dl)}</button>`;
    top.insertBefore(g, x);
    g.addEventListener("click", ev => { const t = ev.target.closest("button[data-n]"); if (!t) return; ev.stopPropagation();
      const n = t.dataset.n, sel0 = roomSel; let ri = null;
      /* いま立っている部屋：左上の部屋名で。通路なら近いほうの部屋 */
      try { const F = window.__fp26, nm = (w.querySelector(".f26where b") || {}).textContent || "", Rs = (F && F.rooms) || []; const hit = Rs.find(R => R.name === nm); if (hit) ri = hit.i; else if (F && F.P) ri = Rs.slice().sort((a, b) => Math.abs(a.Z - F.P.z) - Math.abs(b.Z - F.P.z))[0].i; } catch (e) {}
      x.click();   // 歩く画面を閉じる（いた場所は覚えている）
      FPRET28 = { sel: sel0, auto: n === "nextday" ? Date.now() : 0 };   /* 次の日へ・迎え撃つのあとも、終わったら戻れる */
      if (n === "room") { if (ri != null && S.path[ri] && S.path[ri].kind === "den") { page20 = null; roomSel = roomOpen = ri; } else { page20 = "grow"; roomSel = roomOpen = null; } modal = null; render(); }
      else if (n === "g20") { page20 = "grow"; roomSel = roomOpen = null; modal = null; render(); }
      else fpAct28(n);
    });
  } catch (e) { console.error(e); }
  return r; }; }
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const show = FPRET28 && S && !title && !N && !stage && !document.getElementById("fp26"); let b = document.querySelector(".fpret28");
  if (!show) { if (b) b.remove(); return; }
  /* 歩く画面から「次の日へ／迎え撃つ」を押したときは、夜と朝が終わったら自動で歩く画面にもどる */
  if (FPRET28.auto && !modal && !queue.length && !document.querySelector(".kk25ov")) { const s = FPRET28; if (b) b.remove(); setTimeout(() => { if (FPRET28 !== s || stage || N || modal || title) return; FPRET28 = null; page20 = null; roomSel = roomOpen = s.sel; render(); fpOpen26(); }, 600); return; }
  if (!b) { b = document.createElement("button"); b.className = "fpret28"; b.innerHTML = "🚶 歩く画面にもどる"; document.body.appendChild(b);
    b.addEventListener("click", ev => { ev.stopPropagation(); const s = FPRET28 || { sel: null }; FPRET28 = null; b.remove(); page20 = null; roomSel = roomOpen = s.sel; modal = null; addPick = null; render(); fpOpen26(); }); }
} catch (e) {} }; }

// ---------- 3) 開き直したときに残っていた演出（宝箱・進化・卵）は、1枚にまとめて出す（開くたびに卵を3回たたく・進化を1枚ずつ、で操作がつまった） ----------
{ const _eg = enterGame; enterGame = function () { const r = _eg.apply(this, arguments);
  try { setTimeout(() => { if (!S || N || title) return; const all = (stage ? [stage] : []).concat(queue); const P = all.filter(q => q && ["chest", "evo", "egg"].includes(q.k) && !q.keep23);
      if (P.length < 1 || (stage && !["chest", "evo", "egg"].includes(stage.k))) return;
      const D = { ch: [], evo: [], kk: [], mem: [], book: 0 };
      P.forEach(q => { if (q.k === "chest") { const o = q.out || openChest19(S, q.c); (o.evos || []).forEach(e => D.evo.push(e)); D.ch.push({ c: q.c, o }); }
        else if (q.k === "evo" && q.m) { D.evo.push(q); (q.more23 || []).forEach(x => D.evo.push(x)); }
        else if (q.k === "egg" && q.m) { const f = (() => { try { return formOf(q.m); } catch (e) { return [q.m.sp]; } })(); D.ch.push({ c: { tier: 2, kind: "egg" }, o: { sp: q.m.sp, text: `🥚 ${esc(q.m.nick)}（${esc(f[0])}）が生まれた`, sub: (q.inherit || []).length ? "受け継いだスキル " + q.inherit.map(k => (SK11[k] || {}).name || k).join("・") : "" } }); } });
      queue = queue.filter(q => !P.includes(q)); D.book = S.bookNew27 && bkList27().length ? 1 : 0; if (D.book) delete S.bookNew27;
      stage = { k: "result", step: 0, dawnOnly: 1, d28: D, day: S.day, dp: 0, lv: 0, resume28: 1 }; save(); render(); }, 700); } catch (e) { console.error(e); }
  return r; }; }
resultStage15 = (prev => function (r) { let h = prev(r); try { if (r.resume28) h = h.replace(/<small>\d+日目の朝<\/small><b>☀ 朝の収穫<\/b>/, "<small>閉じる前のつづき</small><b>✨ まだ見ていなかったもの</b>"); } catch (e) {} return h; })(resultStage15);
// 結果を閉じた直後のタップは0.45秒止める（同じ場所の「⏩襲撃の日まで」が押されて2日飛んだ）
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="stagenext"]'); if (!b || !stage || stage.k !== "result") return;
  setTimeout(() => { const d = document.createElement("div"); d.style.cssText = "position:fixed;inset:0;z-index:9998"; document.body.appendChild(d); setTimeout(() => d.remove(), 450); }, 0); }, true);
