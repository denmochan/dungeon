/* fx50：T5（意地悪なバグ探し 12/1）の不具合直し（エージェントFX 12/1）
   B1（重）静かな夜（yoru30 の夜の幕）の8秒のあいだに「⋯ほか → ⏩襲撃の日まで飛ばす」が押せた。押すと夜の幕のまま日が2つ進み、
      そのあと ☀朝にする で、幕を出したときの nextDay（＝襲撃の日の「迎え撃つ」）がそのまま走って、昼なしで即襲撃になった。
      直し方（2つ重ね）：
      1) 夜の幕が出ているあいだは skipToRaid を受けつけない（⋯ほか の「飛ばす」も隠す。2Dの画面の ⏩ も同じ関数なので止まる）
      2) 根本：夜が明けたとき、幕を出したときと日・周・契約・タイトルが変わっていたら、幕を出したときの nextDay は走らせず、幕だけ片付ける
         （yoru30 の morning が fxKey50 を見る。ほかの道で日が変わっても、二重に日が進まない）
   B4（小〜中）夜に「⋯ほか → タイトル」へ行くと、タイトルの上に夜の幕と ☀ が残った → 夜のあいだは「タイトル」も隠す。
      主の画面から転生するなどでタイトルになったときは、夜の幕を片付ける（日は進めない＝2) と同じ）
   B2（重）スマホの「戻る」でゲームから出てしまった（history を使っていなかった）。
      画面（店・配合・図鑑などの窓／育成・部屋の重ね／⋯ほか）を開いたら history に1つ積み、「戻る」ではその画面を閉じる。
      襲撃・結果・卵・進化などの途中は「戻る」を受けつけない（積みなおして小さく知らせる）。何も開いていないときは普通に戻る。
      窓をボタンで閉じたときは、積んだ1つを自分で戻しておく（次の「戻る」がふつうに効くように）
   B6（小）静かな夜に配合して、卵の画面のまま ☀朝にする と、朝の収穫が出なかった（morning28 は stage があると何もしない）。
      → 卵・進化などの画面のあとに出るよう、朝の収穫を queue に積む
   B7（小）「✨育った」で進化が5体あると、見出しが上に切れて、上へは戻れなかった（.mpp30 が overflow:auto なのに縦の真ん中寄せ＝はみ出した上の分は見えない）。
      → 真ん中寄せを「最初と最後の子の margin:auto」に変える（収まるときは今までどおり真ん中、はみ出すときは上から）
   T1 A1（重）育成の画面で、魔物カードの上からなぞるとスクロールしないことがあった。裏の計算（危ない度・おすすめ：fix27）が終わるたびに
      render() で #app を作り直すので、なぞっている最中に指の下のカードとスクロールの箱（#pg20）が別物に入れかわり、動きが切れる。
      prep37 の「閉じるが1回効かない」も同じ元。→ 指が #app の上に触れているあいだは render() を待たせ、離した瞬間に1回だけ描く
   T1 A2（重）右下「⚔迎え撃つ」→準備の1枚が出た所をもう一度押すと、窓の外を押したことになり黙って閉じた（夜が始まらない）。
      → 窓が出てから0.6秒は外側のタップで閉じない。準備の1枚（prepSheet37）は外側のタップで閉じない（「やめる」か「戻る」で閉じる）
   T1 A3（中）部屋がいっぱいで、買った子が控えに回っても気づかなかった → 買ったときに真ん中に「🪑 部屋がいっぱい → 控えへ」と出す
   スイッチ：FX_ON50（false で前のまま。?fx50=0 で試せる） */
var FX_ON50 = true;
try { const q = /[?&]fx50=(\d)/.exec(location.search); if (q) FX_ON50 = q[1] !== "0"; } catch (e) {}
function qnOn50() { try { const e = document.getElementById("qn30"); return !!e && !e.classList.contains("out"); } catch (e) { return false; } }
/* 日を決めるものの印。夜の幕を出したときと夜明けで違えば、夜の幕のあとの nextDay は走らせない（yoru30 が見る） */
function fxKey50() { try { return [S.day, (S.meta && S.meta.runs) || 0, (S.contract && S.contract.lv) || 1, title ? 1 : 0, S.ended ? 1 : 0, S.contractDone ? 1 : 0].join(":"); } catch (e) { return ""; } }
(() => {
  if (!FX_ON50) return;
  const say = m => { try { if (typeof toast === "function") toast(m); } catch (e) {} };

  /* ---------- B1・B4 ---------- */
  skipToRaid = (prev => function () { if (qnOn50()) { say("🌙 夜のあいだは飛ばせない。☀朝にしてから"); return; } return prev.apply(this, arguments); })(skipToRaid);
  { const st = document.createElement("style"); st.textContent = `body.qn50 .dmx30 [data-d="skipraid"],body.qn50 .dmx30 [data-d="title38"],body.qn50 [data-a="skipraid"]{display:none!important}`; document.head.appendChild(st); }
  /* 夜の幕のあいだにタイトルへ行った（主の転生など）：幕を片付ける。yoru30 の morning は fxKey50 が変わっているので日を進めない */
  setInterval(() => { try { const on = qnOn50(); document.body.classList.toggle("qn50", on);
    if (on && typeof title !== "undefined" && title && typeof window.__qnMorning30 === "function") { console.warn("fx50: 夜の幕のままタイトルになったので幕を片付けた"); window.__qnMorning30(); } } catch (e) {} }, 250);
  document.addEventListener("click", ev => { try { if (!qnOn50()) return; const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="skipraid"],.dmx30 [data-d="title38"],[data-a="skipraid"]'); if (!b) return;
    ev.stopImmediatePropagation(); ev.preventDefault(); say("🌙 夜のあいだはできない。☀朝にしてから"); } catch (e) {} }, true);

  /* ---------- B6：卵などの画面のあいだに夜が明けたら、朝の収穫をそのあとに ---------- */
  if (typeof morning28 === "function") morning28 = (prev => function () {
    try { if (typeof stage !== "undefined" && stage && ["egg", "evo", "chest"].includes(stage.k) && !S.ended && !S.contractDone && !(typeof tutOn === "function" && tutOn())) {
      const D = gather28(false); if (!D) return; const r = lastRep || {};
      queue.push({ k: "result", step: 0, dawnOnly: 1, d28: D, day: S.day, dp: (r.dp || 0) - (r.food || 0), lv: new Set(r.lvups || []).size }); save(); return; } } catch (e) { console.warn("fx50 morning", e); }
    return prev.apply(this, arguments); })(morning28);

  /* ---------- B7：はみ出す1枚は上から ---------- */
  { const st = document.createElement("style"); st.textContent = `.mpp30{justify-content:flex-start!important}.mpp30>:first-child{margin-top:auto}.mpp30>:last-child{margin-bottom:auto}
.fx50full{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:9500;pointer-events:none;background:rgba(40,24,8,.94);color:#ffe2a0;border:2px solid #e8b84a;border-radius:12px;padding:10px 18px;font:700 16px "Noto Sans JP",sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.6);animation:fx50in .18s ease-out}
@keyframes fx50in{from{opacity:0;transform:translate(-50%,-40%)}to{opacity:1;transform:translate(-50%,-50%)}}`; document.head.appendChild(st); }

  /* ---------- A3：控えに回ったら目立たせる ---------- */
  document.addEventListener("click", ev => { try { const b = ev.target.closest && ev.target.closest('[data-a="buy"]'); if (!b || !S) return; const ids = new Set(S.mons.map(m => m.id));
    setTimeout(() => { try { const nw = S.mons.filter(m => !ids.has(m.id)); if (!nw.length || !nw.some(m => m.home == null)) return;
      document.querySelectorAll(".fx50full").forEach(x => x.remove()); const d = document.createElement("div"); d.className = "fx50full"; d.textContent = "🪑 部屋がいっぱい → 控えへ"; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); } catch (e) {} }, 0); } catch (e) {} }, true);

  /* ---------- A1・A2：render を一番外側で包む（ほかの包みが全部済んでから） ---------- */
  let touching = 0, touchAt = 0, pendR = 0, lastM = null, mAt = 0;
  addEventListener("touchstart", e => { try { if (e.target.closest && e.target.closest("#app") && !(typeof N !== "undefined" && N)) { touching = 1; touchAt = performance.now(); } } catch (x) {} }, { capture: true, passive: true });
  const lift = e => { if (e.touches && e.touches.length) return; touching = 0; if (pendR) { pendR = 0; try { render(); } catch (x) { console.warn("fx50 render", x); } } };
  addEventListener("touchend", lift, { capture: true, passive: true }); addEventListener("touchcancel", lift, { capture: true, passive: true });
  setTimeout(() => { render = (prev => function () {
    if (touching && performance.now() - touchAt < 6000 && !(typeof N !== "undefined" && N)) { pendR = 1; return; }   /* 指が離れなかった（知らせが来ない）ときは6秒で待つのをやめる */
    const r = prev.apply(this, arguments); try { if (modal !== lastM) { lastM = modal; mAt = performance.now(); } } catch (e) {} return r; })(render); }, 0);
  document.addEventListener("click", ev => { try { if (!ev.target || !ev.target.classList || !ev.target.classList.contains("modal") || !modal) return;
    if (performance.now() - mAt < 600 || (typeof prepSheet37 === "function" && modal === prepSheet37)) { ev.stopImmediatePropagation(); ev.preventDefault(); } } catch (e) {} }, true);

  /* ---------- B2：スマホの「戻る」 ---------- */
  if (!(window.history && history.pushState)) return;
  const ours = () => !!(history.state && history.state.fx50);
  /* いちばん上に開いているもの。"" なら何も開いていない（ふつうに戻ってよい） */
  const layer = () => { try {
    if (typeof S === "undefined" || !S) return "";
    if (typeof N !== "undefined" && N) return "raid";
    if (document.querySelector(".kk25ov")) return "busy";
    if (typeof stage !== "undefined" && stage) return "busy";
    if (document.querySelector("#fp26 .dmx30")) return "menu";
    if (modal) return S.ended || S.contractDone ? "busy" : "modal";   /* 転生・契約の窓は閉じさせない（ui9 の外側タップと同じ） */
    if (document.body.classList.contains("pan30")) return "pan";
    return ""; } catch (e) { return ""; } };
  let pend = 0, pendT = 0;
  try { if (ours()) history.replaceState(null, ""); } catch (e) {}   /* 開き直した直後に前の印が残っていたら外す（戻すと前の文書へ読みこみ直しになるので、戻さない） */
  const close1 = L => {
    if (L === "menu") { const m = document.querySelector("#fp26 .dmx30"); if (m) m.remove(); return; }
    if (L === "modal") { const bs = [...document.querySelectorAll('.modal [data-a="close"]')]; const b = bs[bs.length - 1]; if (b) b.click(); if (modal) { modal = null; try { DX = null; } catch (e) {} render(); } return; }
    if (L === "pan") { const x = document.querySelector(".pan30x"); if (x) x.click(); else { try { pan30(false); page20 = null; roomSel = roomOpen = null; render(); } catch (e) {} } return; }
  };
  addEventListener("popstate", ev => { try {
    if (pend > 0) { pend--; return; }
    const L = layer(); if (!L) return;   /* 何も開いていない：ふつうに戻る（もう戻ったあと） */
    if (L === "raid" || L === "busy") { history.pushState({ fx50: 1 }, ""); say(L === "raid" ? "⚔ 襲撃のあいだは戻れない" : "画面の「つづける」で進めてね"); return; }
    close1(L);
    if (layer()) history.pushState({ fx50: 1 }, "");
  } catch (e) { console.warn("fx50 popstate", e); } });
  setInterval(() => { try {
    if (pend > 0 && performance.now() - pendT > 3000) pend = 0;   /* 戻した知らせが来なかった（もう戻れない）ときの保険 */
    if (pend > 0) return; const L = layer(), o = ours();
    if (L && !o) history.pushState({ fx50: 1 }, "");
    else if (!L && o) { pend++; pendT = performance.now(); history.back(); }   /* ボタンで閉じた：積んだ1つを戻しておく */
  } catch (e) {} }, 300);
})();
