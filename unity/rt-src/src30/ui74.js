/* ui74（12/3 iPhone 横持ちの画面点検 tools/audit/ui_iphone.md の上位を直す）。?ui74=0 で前のまま
   1) 窓（店・配合・主・掘る・くわしく・転生）が左右の切り欠き（セーフエリア）にはみ出していた → 窓の余白にセーフエリアを足す
   2) 部屋：層のタブが8つになると「住む子／部屋の設備」が縦書きにつぶれた → 層のタブは横にすべらせる
   3) 施設の「✕（取りこわし）」が 21×19px で「強化」のすぐ横 → 押せる大きさにして離す
   4) 押す物が小さい（24〜33px）→ 横持ちでは小さいボタン・チップを 32px 以上に
   5) 夜の結果の上に「重くてカクついています」が重なった → 結果・幕が出ているときは聞かない（lod43 の ask をラップできないので、帯を隠す） */
(function () { let on = true; try { const q = /[?&]ui74(?:=(\d))?/.exec(location.search); if (q) on = q[1] !== "0"; } catch (e) {} if (!on) return;
  const st = document.createElement("style"); st.textContent = `
@media (orientation:landscape) and (max-height:500px){
  html body .modal{padding:6px max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))!important}
  html body .sheet20{padding-bottom:calc(10px + env(safe-area-inset-bottom))!important}
  html body button.mini,html body .chip20{min-height:32px!important}
  html body .mbox button{min-height:34px}
}
html body .pg20{grid-template-columns:minmax(0,1fr) auto!important}
html body .pg20>.tabs20{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;min-width:0;-webkit-overflow-scrolling:touch;scrollbar-width:none}
html body .pg20>.tabs20 .tab20{flex:0 0 auto}
html body .pg20>.sub20 button{white-space:nowrap}
html body button.x[data-a="facrm"]{min-width:36px;min-height:36px;margin-left:12px}
html body .ask43 button{white-space:nowrap;flex:0 0 auto}
body:has(.mpw30) .ask43,body:has(.stage) .ask43{display:none!important}
#fp26 .dmx30>*{flex-shrink:0}
html body .mpp30{justify-content:flex-start!important;padding-bottom:20px!important}
html body .mpp30>:first-child{margin-top:auto}
html body .mpp30>:last-child{margin-bottom:auto}`;   /* 監査UI18：結果の中身が長いと、まん中寄せのせいで最後の行が下の帯にかくれた（上はスクロールでも届かない）。あふれたときは上から並べる */   /* 「⋯ほか」：ジジの提案の2行目が下のボタンにかぶっていた（縮められていた） */
  (document.head || document.documentElement).appendChild(st); })();
/* 監査UI5：「⋯ほか」のメニューは、外（3Dの所など）を押すと閉じる（前はもう一度「ほか」を押すしかなかった） */
document.addEventListener("pointerdown", e => { try { const m = document.querySelector("#fp26 .dmx30"); if (!m || m.contains(e.target)) return; const b = e.target.closest && e.target.closest('[data-d="more30"]'); if (b) return; m.remove(); } catch (er) {} }, true);
/* 監査UI10：魔物の「くわしく」で、🏠引っ越し・控えへ・👋手放す が下に隠れて気づけなかった。開いたら「閉じる」のすぐ上に移して、いつも見えるように */
{ const st = document.createElement("style"); st.textContent = `.mbox .pk79{position:sticky;bottom:0;z-index:4;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:6px -4px 0;padding:6px 4px;background:var(--panel,#1c140e);border-top:1px solid rgba(255,220,170,.18)}
.mbox .pk79>button{min-height:36px;flex:1 1 0;white-space:nowrap}`; document.head.appendChild(st); }
{ const _r = render; render = function () { const r = _r.apply(this, arguments); try { document.querySelectorAll(".modal .mbox").forEach(mb => { const pk = mb.querySelector('.pk:not(.pk79)'); if (!pk || !pk.querySelector('[data-a="move"]')) return; const cl = [...mb.children].filter(e => e.tagName === "BUTTON").pop(); pk.classList.add("pk79"); if (cl && cl.parentElement === mb) { mb.insertBefore(pk, cl); const cs = getComputedStyle(cl); pk.style.bottom = (cs.position === "sticky" || cs.position === "fixed" ? cl.offsetHeight + (parseFloat(cs.bottom) || 0) : 0) + "px"; } else mb.appendChild(pk); });   /* 「閉じる」も下に貼りついているので、その高さぶん上に */ } catch (e) {} return r; }; }
/* 監査UI16：朝のふりかえりの窓が半透明で、後ろの3Dの文字（▼降り口 など）が透けて読みにくかった。中身の窓だけ不透明に近く
   監査UI17：右下の版の表示（ver）が難易度選びの縛りのボタンにかぶっていた。押せない飾りにして、窓が開いているときは隠す */
{ const st = document.createElement("style"); st.textContent = `.modal .mbox:has(.p37m){background:rgba(24,16,11,.97)!important;backdrop-filter:none!important}
.ver20{pointer-events:none!important}
body:has(.modal) .ver20{display:none!important}`; document.head.appendChild(st); }
/* 監査UI15：魔物の一覧の絞りこみ（並び・レア・得意）が1行で横にはみ出し、「得意」の右が画面の外で、横に動かせることも分からなかった。2行に折り返す */
{ const st = document.createElement("style"); st.textContent = `html body .mf21{flex-wrap:wrap!important;overflow-x:visible!important;row-gap:6px!important}
html body .mf21 .chips20 button{min-height:30px}`; document.head.appendChild(st); }
/* 監査UI20：10px 以下の文字が多く、iPhone で読みにくかった。よく見る所だけ 11〜11.5px に（歩く画面の右のメニュー・2Dの下の帯・魔物札のコスト・準備の札） */
{ const st = document.createElement("style"); st.textContent = `html body #fp26 .dm30 button small{font-size:11px!important}
html body.pan30 #app .bar20>button small{font-size:11px!important}
html body .tok20 .c31,html body .dc37{font-size:11px!important;line-height:15px!important}
html body .fpk small,html body .p37g button small{font-size:11px!important}
html body .slot4 .job,html body .rn small{font-size:11px!important}`; document.head.appendChild(st); }
/* 12/4 監査UI4（つづき）：iPhone 横で測ると、育成の部屋の行（23px）・魔物の一覧の上のボタン（26px）・絞りこみ（23px）が小さく押しにくかった。32px 以上に */
{ const st = document.createElement("style"); st.textContent = `html body .cr20[data-a="rt20"]{min-height:32px;display:flex;align-items:center}
html body .modal .pk>button{min-height:34px}
html body .chips20 .chip20{min-height:32px;min-width:36px}`; document.head.appendChild(st); }
