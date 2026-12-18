/* ================= room83：部屋の画面を1つにする（本人 12/6「1枚目と2枚目の違いが腹立つ、1枚目固定でいい」「ここに主人の間も足して」） =================
   ・「🧭 育成」の流れ画面（育てる→稼ぐの列）は出さない。開くときはいつも部屋ごとの画面（住む子・部屋の設備）
   ・部屋のタブの最後に「👑 主の間」を足す。主の間の子もここで見て、移せる
   ・流れ画面にしかなかった「魔物の一覧」「スキルの書」は、下のボタンに移す
   スイッチ：ROOM_ON83（?room83=0 で前の2つの画面に戻る） */
var ROOM_ON83 = true;
try { const q = /[?&]room83(?:=(\d))?/.exec(location.search); if (q) ROOM_ON83 = q[1] !== "0"; } catch (e) {}
let lastDen83 = null;
const lordI83 = () => { try { return lordIdx(S); } catch (e) { return -1; } };
growPage20 = (prev => function () {
  if (!ROOM_ON83) return prev.apply(this, arguments);
  const li = lordI83();
  if (roomSel != null && roomSel === li && li >= 0) return roomPage20(li);
  const D = dens20(); const t = D.includes(lastDen83) ? lastDen83 : D[0];
  if (t == null) return prev.apply(this, arguments);
  roomSel = roomOpen = t; page20 = null; return roomPage20(t);
})(growPage20);
/* 主の間は「部屋の目的」を持たないので、描くあいだだけ「守る」として借りる（見出しは主の間に書きかえる） */
/* purpose19 は const で包めない。主の間では purpose19 が null を返すので、描くあいだだけ POL13["null"] に「守る」を借りる */
roomPage20 = (prev => function (i) {
  if (!ROOM_ON83) return prev.apply(this, arguments);
  const isL = i === lordI83(); if (isL) { POL13["null"] = POL13.guard; rtab20 = "mons"; }
  let h; try { h = prev.apply(this, arguments); } finally { if (isL) delete POL13["null"]; }
  if (isL) { try { const P = POL13.guard; h = h.replace(`${P.icon} <b>${/部屋$/.test(P.name) ? P.name : P.name + "部屋"}</b>`, `👑 <b>主の間</b>`).replace(/<div class="sub20">[\s\S]*?<\/div>/, `<div class="sub20"></div>`); } catch (e) {} }
  try {
    const li = lordI83(); if (S.path[i] && S.path[i].kind === "den") lastDen83 = i;
    if (li >= 0) { const tab = `<button class="tab20 ${i === li ? "on" : ""}" data-a="rt20" data-v="${li}">👑主</button>`; const k = h.indexOf('<div class="tabs20">'); if (k >= 0) { const e = h.indexOf("</div>", k); h = h.slice(0, e) + tab + h.slice(e); } }
    const more = `<button data-a="mons">👾 一覧</button>${S.books27 > 0 ? `<button data-a="bookpick27">📜 書 ${S.books27}</button>` : ""}`;
    h = h.replace('<button data-a="g20">🧭 育成</button>', more).replace('>👥 住む子</button>', '>👥 子</button>').replace('>🏗 部屋の設備</button>', '>🏗 設備</button>');   /* タブがはみ出さないよう短く */
  } catch (e) { console.error(e); }
  return h;
})(roomPage20);
/* 主の間を開くときは、前の「育成」の入口を通す（部屋の画面は「巣穴」の部屋しか開かないため） */
act20 = (prev => function (a, d) {
  if (ROOM_ON83 && a === "rt20" && +d.v === lordI83()) { roomSel = roomOpen = +d.v; page20 = "grow"; SW19 = null; slotPick18 = null; return true; }
  if (ROOM_ON83 && a === "rt20") page20 = null;
  return prev.apply(this, arguments);
})(act20);
/* 選んだ子の「移す先」に主の間も出す */
const wrapSheet83 = prev => { const f = function () {
  let h = prev.apply(this, arguments); if (!ROOM_ON83 || !h) return h;
  try { const li = lordI83(), m = SW19 != null && S.mons.find(o => o.id === SW19); if (!m) return h;
    const lab = li < 0 ? "" : typeof COST_ON31 !== "undefined" && COST_ON31 ? ` ${used31(S, li)}/${lim31(S, li).tot}` : "";
    const full = li >= 0 && typeof why31 === "function" && why31(S, li, m) ? "full" : "";
    const k = h.indexOf('data-a="mv20"'); if (k < 0) return h; const s = h.lastIndexOf("<button", k);
    /* 前衛・後衛を自分で決める（12/6 本人 b）。決めなければ自動（種族で） */
    if (m.home != null) { const auto = (() => { try { const v = m.fr83; delete m.fr83; const r = fr70(m); if (v) m.fr83 = v; return r.includes("後衛") ? "後衛" : "前衛"; } catch (e) { return ""; } })(), cur = m.fr83 || "";
      const row = `<div class="chips20 fr83"><button class="chip20 ${cur === "front" ? "on" : ""}" data-a="fr83" data-v="front">🛡 前衛</button><button class="chip20 ${cur === "back" ? "on" : ""}" data-a="fr83" data-v="back">🏹 後衛</button><button class="chip20 ${!cur ? "on" : ""}" data-a="fr83" data-v="">🪄 自動（${auto}）</button></div>`;
      const c0 = h.lastIndexOf('<div class="chips20"', s); if (c0 >= 0) h = h.slice(0, c0) + row + h.slice(c0); }
    const k2 = h.indexOf('data-a="mv20"'), s2 = h.lastIndexOf("<button", k2);
    if (li >= 0 && m.home !== li && k2 >= 0) h = h.slice(0, s2) + `<button class="chip20 ${full}" data-a="mv20" data-v="${li}">👑 主の間${lab}</button>` + h.slice(s2);
  } catch (e) {} return h;
}; f.__r83 = 1; return f; };
/* ui30 があとから sheet20 を包みなおすので、描くたびに一番外側か見て包む */
sheet20 = wrapSheet83(sheet20);
render = (prev => function () { try { if (ROOM_ON83 && !sheet20.__r83) sheet20 = wrapSheet83(sheet20); } catch (e) {} return prev.apply(this, arguments); })(render);
/* タブが多いと、層のタブが「住む子・部屋の設備」の下にもぐっていた（列が auto で広がる）。層のタブの列を縮められるようにして、横にすべらせる */
{ const st = document.createElement("style"); st.textContent = `html body .pg20{grid-template-columns:minmax(0,1fr) auto!important}html body .pg20>.tabs20{min-width:0!important;overflow-x:auto!important}`; document.head.appendChild(st); }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="fr83"]'); if (!b || !ROOM_ON83) return; ev.stopImmediatePropagation(); ev.preventDefault();
  const m = SW19 != null && S.mons.find(o => o.id === SW19); if (!m) return; if (b.dataset.v) m.fr83 = b.dataset.v; else delete m.fr83;
  try { if (S.f80) S.f80.k = null; } catch (e) {} try { toast(`${m.nick}：${b.dataset.v === "front" ? "前衛" : b.dataset.v === "back" ? "後衛" : "自動"}（夜の立ち位置）`); } catch (e) {} try { CV.sig = ""; } catch (e) {} save(); render(); }, true);
/* GATE_ON84 の関所（fp30 の __rtGate84）：昔の1手ずつの戦いの当たりを、3Dの体の位置で確かめる。リアルタイムの一撃（N._rt30）はそのまま */
monHit11 = (prev => function (S0, N0, m, h, d) { try { if (N0 && !N0._rt30 && window.__rtGate84 && !window.__rtGate84(m, h)) { (window.__gate84n = (window.__gate84n || 0) + 1); return; } } catch (e) {} return prev.apply(this, arguments); })(monHit11);
hitMon5 = (prev => function (S0, N0, m, d, h) { try { if (N0 && !N0._rt30 && h && window.__rtGate84 && !window.__rtGate84(m, h, 1)) { (window.__gate84n = (window.__gate84n || 0) + 1); return; } } catch (e) {} return prev.apply(this, arguments); })(hitMon5);   /* 勇者→魔物も関所に通す。立ちつくし（2→7）は、体が広間の外の勇者を止めないことで直す（night30 の __heroOut84） */

/* 12/16 本人の目視テスト（6）：「🏠部屋」と「🧭育成」が同じ部屋の画面を開いていた（12/6 に画面を1つにしたため）。歩く画面と朝のバーから「育成」を外す。?room83=0 のときは前のまま */
try { if (ROOM_ON83 && typeof DM30 !== "undefined") { const k = DM30.findIndex(x => x[0] === "g20"); if (k >= 0) DM30.splice(k, 1); } } catch (e) {}
render = (prev => function () { const r = prev.apply(this, arguments); try { if (ROOM_ON83) document.querySelectorAll('.bar20 [data-a="g20"], #dawn28 [data-n="g20"], .dawn28 [data-n="g20"]').forEach(b => b.remove()); } catch (e) {} return r; })(render);
/* 12/16 本人の目視テスト（9）：掘る画面などのダイアログの上に、魔物の名札や「降り口」の文字が重なっていた → ダイアログが開いている間は名札の板を隠す */
render = (prev => function () { const r = prev.apply(this, arguments); try { const on = typeof modal !== "undefined" && !!modal; document.querySelectorAll("#fp26 .f26lab").forEach(c => { c.style.visibility = on ? "hidden" : ""; }); } catch (e) {} return r; })(render);
/* 12/16 本人の目視テスト（10）：話しかける窓のボタン「詳しく」が「詳し/く」で折れていた */
(() => { const st = document.createElement("style"); st.textContent = "#fp26 .f26mb button{white-space:nowrap}"; document.head.appendChild(st); })();
/* 12/16 本人の目視テスト（14）：「⋯ほか」のメニューが Esc で閉じなかった */
addEventListener("keydown", e => { if (e.key !== "Escape") return; const m = document.querySelector("#fp26 .dmx30"); if (m) { m.remove(); e.stopPropagation(); } });
