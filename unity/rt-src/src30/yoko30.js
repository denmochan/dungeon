// ================= yoko30：横画面の並べ直し（エージェントK 11/29） =================
// 本人はスマホを横にして遊ぶ（844×390 前後）。卵から生まれた子・進化・宝箱・店のSR以上の画面は、縦長のスマホ用に
// 「見出し → 絵 → 名前 → ★ → 札 → スキル → セリフ → ボタン」と縦に積んであり、横画面では下が切れていた
// （配合で「生まれたのは…」の画面は高さ809pxで、名前の下が見えずスクロールが要った：本人のスクショ 11/29）。
// 絵を左、文字を右に並べ直す。縦持ちのときは今までどおり縦に積む（CSS の向きで切りかえるので、回しても作り直さなくてよい）。
// 文字は小さくしない（小さくすると読めない）。入りきらないときは右の列だけ動かせるようにして、ボタンは右の列の下に残す。
const Y30 = {
  // h（画面のHTML）を「左＝絵」「右＝それ以外」に分ける。root：分ける親（なければ一番外）。pic：左へ出す子の印
  split(h, pic, root, after) {
    try {
      const t = document.createElement("template"); t.innerHTML = h;
      const R0 = root ? t.content.querySelector(root) : t.content; if (!R0) return h;
      const kids = [...R0.childNodes]; if (!kids.some(n => n.nodeType === 1 && n.matches(pic))) return h;
      const W = document.createElement("div"), L = document.createElement("div"), R = document.createElement("div"); W.className = "y30"; L.className = "y30l"; R.className = "y30r";
      kids.forEach(n => (n.nodeType === 1 && n.matches(pic) ? L : R).appendChild(n));
      if (after) after(L, R);
      W.append(L, R); R0.appendChild(W); return t.innerHTML;
    } catch (e) { return h; }
  },
};
// 卵：生まれた子。右の列は「見出し → 名前と★ → 上位種・SSR・突然変異の札 → 種族の札とLv → スキル → セリフ → ボタン」
eggStage = (prev => function (e) {
  const h = prev(e); if (!e || !stage) return h;
  if (stage.step < 3) return h;   /* 割る前の卵は もともと1画面に入る（横に分けると卵が小さく見えた） */
  return Y30.split(h, ".bigsp,.shtag19", null, (L, R) => {
    const t2 = R.querySelector(":scope>.t2"), st = R.querySelector(":scope>.stars19");
    if (t2) { const nm = document.createElement("div"); nm.className = "y30n"; t2.before(nm); nm.append(t2); if (st) nm.append(st); }
    const bs = [...R.querySelectorAll(":scope>.up19,:scope>.rarb19,:scope>.mut19")];
    if (bs.length) { const b = document.createElement("div"); b.className = "y30b"; const nm = R.querySelector(":scope>.y30n"); (nm || R.firstChild).after(b); b.append(...bs); }
  });
})(eggStage);
// 進化：絵を左、「○○は スライム に進化した！」と数字を右
evoStage = (prev => function (e) { return Y30.split(prev(e), ".bigsp"); })(evoStage);
// 宝箱：開けた中身（ごちそうの配り画面はもともと横長の一覧なので、そのまま）
chestStage19 = (prev => function (st) { const h = prev(st); if (!st || h.indexOf("feed19") >= 0) return h;
  return st.step ? Y30.split(h, ".rays19,.chsp,.chbox,.shtag19", ".ch19") : h; })(chestStage19);   /* 閉じた宝箱は もともと1画面に入る（横に分けると間のびした） */
// 店でSR以上を呼んだとき（fix23 が body に足す）：出てきたらすぐ並べ直す
try { new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1 || !n.classList.contains("buy23") || n.querySelector(".y30")) return;
  const L = document.createElement("div"), R = document.createElement("div"), W = document.createElement("div"); W.className = "y30"; L.className = "y30l"; R.className = "y30r";
  [...n.children].forEach(c => { if (c.classList.contains("rays19")) return; (c.tagName === "B" || c.tagName === "I" || c.tagName === "SMALL" || (c.tagName === "SPAN" && /タップ/.test(c.textContent)) ? R : L).appendChild(c); });
  W.append(L, R); n.appendChild(W); }))).observe(document.body, { childList: true }); } catch (e) {}
(() => { const st = document.createElement("style"); st.id = "yoko30css"; st.textContent = `
.y30{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
.y30l,.y30r{display:flex;flex-direction:column;align-items:center;gap:12px;min-width:0}
.y30n{display:flex;flex-direction:column;align-items:center;gap:4px}.y30b{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 12px}.y30b>*{margin:0!important}
.buy23 .y30{gap:6px}.buy23 .y30l,.buy23 .y30r{gap:6px}
/* 11/30 V：「横長なら」横に並べる。前は (orientation:landscape) and (max-height:600px) で決めていたが、縦持ち（アプリ内ブラウザが縦のまま）だと
   main30 の land30 が体ごと90度まわすので、画面は横長に見えるのに縦長と判定され、縦に積んだまま「やった！」が画面の外へ出て進めなかった（友達の11日目の進化）。
   vh・vw も まわした画面では縦横が逆になるので、見えている高さ・幅（--yh30・--yw30）を使う。:has() のない古いブラウザでも効くよう、印は class で付ける */
html.yk30 .stage.y30s{padding:12px 20px;overflow:hidden;justify-content:center!important}   /* 動かすのは右の列だけ（画面ごと動くと絵が上へ消えた） */
html.yk30 .stage.y30s::before,html.yk30 .stage.y30s::after{display:none!important}   /* 下の空き（main30 の72px）で、ボタンが下へ押し出されていた */
html.yk30 .stage.y30s>.y30{margin:auto 0!important}
html.yk30 .stage>.y30,html.yk30 .stage>.ch19.y30c,html.yk30 .ch19>.y30{max-height:100%;min-height:0}
html.yk30 .y30{flex-direction:row;justify-content:center;gap:clamp(16px,calc(var(--yw30,100vw) * .04),40px);max-width:840px;margin:0 auto}
html.yk30 .y30l{flex:0 0 auto;width:min(calc(var(--yw30,100vw) * .38),290px);justify-content:center;position:relative}   /* 光の筋（rays19）は絵より大きく、はみ出すと画面ごとスクロールしていた → 画面（.stage）のほうで切る。左の列で切ると四角い切れ目が見えた */
html.yk30 .y30r{flex:0 1 460px;gap:8px;max-height:calc(var(--yh30,100vh) - 28px);overflow-y:auto;overscroll-behavior:contain;padding:2px 4px;scrollbar-width:none}
html.yk30 .y30r>button:last-child{position:sticky;bottom:0;flex:0 0 auto;box-shadow:0 -8px 14px 2px #0a0610c0}
html.yk30 .stage .y30l .bigsp{width:min(220px,calc(var(--yh30,100vh) * .56));height:min(220px,calc(var(--yh30,100vh) * .56))}
html.yk30 .stage .y30l .bigsp .rays19{width:min(400px,var(--yh30,100vh));height:min(400px,var(--yh30,100vh));margin:calc(min(400px,var(--yh30,100vh)) / -2) 0 0 calc(min(400px,var(--yh30,100vh)) / -2)}
html.yk30 .y30n{flex-direction:row;gap:12px;flex-wrap:wrap;justify-content:center}
html.yk30 .y30r .t1{margin:0}html.yk30 .y30r .egsk{max-width:100%}html.yk30 .y30r .quote,html.yk30 .y30r .hint{max-width:100%!important}
html.yk30 .ch19.y30c{max-width:840px}
html.yk30 .ch19>.y30 .chsp img,html.yk30 .ch19>.y30 .chsp .sp{width:min(170px,calc(var(--yh30,100vh) * .44))!important;height:min(170px,calc(var(--yh30,100vh) * .44))!important}
html.yk30 .ch19>.y30 .y30l .rays19{left:50%;top:50%}
html.yk30 .buy23 .y30{flex-direction:row;gap:36px;width:auto}html.yk30 .buy23 .y30l .sp,html.yk30 .buy23 .y30l img{width:min(170px,calc(var(--yh30,100vh) * .44))!important;height:min(170px,calc(var(--yh30,100vh) * .44))!important}
html.yk30 .buy23 .y30r{max-height:none;overflow:visible;align-items:flex-start;text-align:left}
.stage .tap30v{font-size:12px;color:#cbb;opacity:.8;margin-top:2px}
`; document.head.appendChild(st); })();
/* 横長かどうか・見えている高さと幅：まわしている（land30）ときは innerWidth が見えている高さ */
let yk30k = "";
function yk30() { try { const H = document.documentElement, rot = H.classList.contains("land30"), w = rot ? innerHeight : innerWidth, h = rot ? innerWidth : innerHeight, k = w + "x" + h + (w > h);
  if (k === yk30k && H.classList.contains("yk30") === (w > h)) return; yk30k = k;   /* 夜は描き直しが多い：変わったときだけ書く（毎回書くとスタイルの計算が走る） */
  H.classList.toggle("yk30", w > h); H.style.setProperty("--yh30", h + "px"); H.style.setProperty("--yw30", w + "px"); } catch (e) {} }
addEventListener("resize", () => setTimeout(yk30, 0)); addEventListener("orientationchange", () => setTimeout(yk30, 250)); setTimeout(yk30, 0); setInterval(() => { if (window.__pf45raf) window.__pf45raf(yk30); else yk30(); }, 1000);   /* PERF_ON45：1秒ごとの見回りは次のコマの描く直前に読む（main30 の land30 と同じ。perf45） */
/* 描いたあと：並べ直した画面に印（.stage.y30s・.ch19.y30c）。閉じ方の一言を足す */
{ const _r = render; render = function () { const v = _r.apply(this, arguments); try { yk30(); const st = document.querySelector(".stage");
  if (st) { st.classList.toggle("y30s", !!st.querySelector(":scope>.y30,:scope>.ch19>.y30")); st.querySelectorAll(".ch19").forEach(c => c.classList.toggle("y30c", !!c.querySelector(":scope>.y30")));
    if (tapClose30() && !st.querySelector(".tap30v")) { const b = st.querySelector('[data-a="stagenext"]'); if (b) b.insertAdjacentHTML("beforebegin", '<div class="tap30v">どこをタップしても閉じる</div>'); }   /* ボタンの前に（ボタンは右の列の最後＝下に貼りつく） */ } } catch (e) {} return v; }; }
/* 進化・生まれた子の画面は、どこをタップしても閉じる（ボタンが画面の外に出ても進めるように）。出てすぐ（0.6秒）は、前の画面のタップが続けて当たらないよう止める */
function tapClose30() { return !!(stage && ((stage.k === "evo" && stage.step >= 1) || (stage.k === "egg" && stage.step >= 3))); }
{ let key = null, t0 = 0; const chk = () => { const k = stage ? stage.k + ":" + stage.step + ":" + ((stage.m && stage.m.id) || "") : null; if (k !== key) { key = k; t0 = performance.now(); } };
  const _r = render; render = function () { const v = _r.apply(this, arguments); try { chk(); } catch (e) {} return v; };
  document.addEventListener("click", ev => { try { chk(); if (!tapClose30() || ev.target.closest("button,[data-a],a,input,select")) return; if (!ev.target.closest(".stage")) return;
    if (performance.now() - t0 < 600) return; ev.stopPropagation(); nextStage(); } catch (e) {} }, true); }
