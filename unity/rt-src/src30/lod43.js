/* lod43：絵を途中で入れかえない（エージェントLD 11/30）
   本人 11/30 20:21（層158を遊んで）「やっぱりなんか戦闘中とかに絵が切り替わるの嫌すぎる」。
   前：fp30 の LOD30 が重さで段を上げ下げしていた（26fps を4秒切ると1段軽く＝遠い子→全員を2Dの焼いた絵、45fps が8秒で1段戻す）。
       夜の戦いの途中で、同じ子が3D→2D→3Dと入れかわって見えた。昼の歩く画面も同じ。
   今：
   1) 描き方は「いつも3D」（既定）と「軽い（2D）」の2つだけ。夜のあいだは変えない＝夜の始めに決めた描き方のまま夜明けまで。
      昼の歩く画面も、途中で勝手には変えない（⋯ほか で自分で変えたときだけ。夜に変えたら次の夜から）。
   2) 重さには「描く細かさ」で合わせる。どれも途中で見た目が入れかわらないものだけ：
      ・描く倍率の上限：スマホ（指で触る端末）は 1.5（前は 2。iPhone 横持ちで 1688×780 → 1266×585＝描く点が 44% 減る）。文字・ボタンの HTML はくっきりのまま
      ・自動の画質下げ（FPQ）：夜の途中・歩いている途中では変えない。重さを数えておいて、夜の始め・夜明け・歩く画面を開き直したときに1段だけ（下げ 0.15・上げ 0.1、0.5まで）
        （前は 1.5秒ごとに上げ下げ。キャンバスの大きさを変えると描く面を作り直すので、そのたびにぼやけ方が変わり、重い端末ではそのコマが止まった）
      ・画面の外の子（体と足もとの影）は描かない。3Dのままなので「重くなったとき用に先に焼いておく」（1コマ8ms）もやめる
      ・文字の板（名札など）は、前のコマに何も描いていなければ消さない（夜の文字すくなめでは、ほこりも描かない）
      ・勇者の絵を読みこむときの getImageData を willReadFrequently に（day3d25。夜の始めの大きな止まりの原因だった）
   3) それでも重い端末のために ⋯ほか →「🧊 絵：いつも3D／軽い（2D）」。軽い（2D）は全員を3Dから焼いた絵（lab3d30）で描く。
      まだ焼けていない子は、前の2Dの絵を出さずに一瞬待つ（次のコマで急いで焼く）。見下ろす角度が変わって焼き直す間は、同じ子の別の角度の焼いた絵のまま。
      自動で変えるのは「昼に1回だけ聞く」まで：前の夜の半分以上が 20fps 未満だったら、昼の歩く画面で「重いので軽い（2D）にしますか？」。断ったら もう聞かない。
   4) 3Dの形を読みこんでいる一瞬は、前の2Dの絵を出さずに待つ（3Dの形がない種族・キャラ3D OFF は、ずっと前の2Dの絵）。
      待つ時間を短くするため、歩く画面を開いたら 自分の魔物の全種族と勇者6職の3Dの形を先に読みはじめる。
   種族ごとの描き方は、決めたら その夜（昼なら歩く画面を閉じるか設定を変えるまで）変えない。
   数え方：window.__ld43st（sw＝描き方が入れかわった回数 夜/昼、fr＝描いたコマの数）。検査 scratchpad/LD/ld.js
   スイッチ：LOD_ON43（false で前の LOD30 のまま。?lod43=0 / ?lod43=1 で試せる） */
var LOD_ON43 = true;   /* 11/30 エージェントLD：precheck が通ったので true */
try { const q = /[?&]lod43(?:=(\d))?/.exec(location.search); if (q) LOD_ON43 = q[1] !== "0"; } catch (e) {}
(() => {
  const KEY = "dm43pic", ASK = "dm43ask";   /* KEY："2d"＝軽い（2D）・それ以外＝いつも3D。ASK："no"＝もう聞かない */
  let pref = "3d"; try { pref = localStorage.getItem(KEY) === "2d" ? "2d" : "3d"; } catch (e) {}
  const isNight = () => typeof N !== "undefined" && N && !N.scout && !N.done;
  const L = window.__lod43 = { cur: null, on: () => !!LOD_ON43, sp: {}, night: false, hv: { t: 0, slow: 0 }, last: null, askDay: -1, lt: 0, gen: 1 };
  if (LOD_ON43) window.__ld43alt = true;   /* lab3d30：焼き直しの間は別の角度の焼いた絵で描きつづける */
  const LBL = () => "絵：" + (pref === "2d" ? "軽い（2D）" : "いつも3D") + "（押すと切りかえ）";

  /* 夜と昼の切りかわり・設定の反映（fp30 の LOD30 の代わりに毎コマ呼ばれる） */
  L.tick = (fps, now) => { if (L.lt && now - L.lt > 5000 && !isNight()) qStep(); const dt = L.lt ? Math.min(0.2, (now - L.lt) / 1000) : 0; L.lt = now; const ni = isNight();   /* 昼に5秒以上コマが来なかった＝歩く画面を閉じて開き直した（画面が出なおすところで倍率を変える） */
    if (ni !== L.night) { qStep(); if (!ni && L.hv.t > 20) L.last = { t: L.hv.t, slow: L.hv.slow }; L.hv = { t: 0, slow: 0 }; L.night = ni; L.sp = {}; L.gen++; }   /* 夜の始め・終わりで種族ごとの決めを捨てる */
    if (!ni && L.cur !== pref) { L.cur = pref; L.sp = {}; L.gen++; }   /* 設定は昼のあいだだけ反映（夜は夜の始めの描き方のまま） */
    if (L.cur == null) L.cur = pref;
    if (!L.pre && window.__lab3dSt) { L.pre = 1; try { [...new Set([...(typeof S !== "undefined" && S && S.mons || []).map(m => m.sp), "warrior", "knight", "thief", "hunter", "mage", "priest"])].forEach(s => window.__lab3dSt(s)); } catch (e) {} }   /* 3Dの形を先に読む */
    if (ni && isFinite(fps) && dt > 0 && !document.hidden) { L.hv.t += dt; if (fps < 20) L.hv.slow += dt; }
    if (!ni) ask(); };

  /* 1体ごとの描き方。種族（と描き方）ごとに1回決めたら、その夜は変えない */
  L.pick = a => { if (L.cur == null) L.cur = pref; if (window.__no3d30) return "old";
    const key = String(a.sp || "").replace(/\d+$/, ""), S0 = L.sp[key] || (L.sp[key] = { k: null, t0: performance.now() }); if (S0.k) return S0.k;
    const st = window.__lab3dSt ? window.__lab3dSt(a.sp) : "ok";
    if (st === "load") return "hide";   /* 読みこみは必ず ok か bad で終わる。時間で「前の2D」に決めると（15秒・60秒で試した）、CPU 4倍遅くの検査で間に合わず、あとで3Dへ入れかわっていた */
    S0.k = st === "bad" ? "old" : L.cur === "2d" ? (window.__labBakeOff ? "old" : "bake") : "3d"; return S0.k; };
  /* 軽い（2D）：1体ごとに、はじめて描くときに「焼いた絵」か「3D」かを決めて、その夜（昼は設定を変えるまで）変えない。
     焼けるまで最大1.5秒は描かずに待つ（急いで焼く。ふつうのスマホで約0.25秒）。それでも焼けなければ、その子はその夜ずっと3D（入れかえるよりよい） */
  const kOf = (a, k) => a.k43g === L.gen ? a.k43 : k;
  const pick0 = L.pick; L.pick = a => { const k = pick0(a); return k === "bake" ? kOf(a, "bake") : k; };
  L.bakeOk = a => { if (a.k43g !== L.gen) { a.k43 = "bake"; a.k43g = L.gen; } };
  L.bakeMiss = (a, now) => { if (a.k43g === L.gen) return; if (a.k43tg !== L.gen) { a.k43tg = L.gen; a.k43t = now; } if (now - a.k43t > 1500) { a.k43 = "3d"; a.k43g = L.gen; st.b3d = (st.b3d || 0) + 1; } };

  /* 描く倍率（fp30 の FPQ の代わり）：夜の途中・歩いている途中では変えない。重さを数えておき、夜の始め・夜明け・歩く画面を開き直したときにだけ1段変える。
     はじめは 0.05 きざみで夜の途中にゆっくり下げたが、キャンバスの大きさを変えるたびに描く面を作り直すので、CPU 4倍遅くの検査でそのコマが大きく止まった（27秒のコマ）。 */
  const QS = { t: 0, slow: 0, fast: 0 };
  L.fpq = (FPQ, fps, dt) => { QS.t += dt; if (fps < 26) QS.slow += dt; else if (fps > 50) QS.fast += dt; };
  const qStep = () => { const F = window.__FPQ29; if (F && QS.t > 8) { const q0 = F.q; if (QS.slow > QS.t * 0.5) F.q = Math.max(0.5, Math.round((F.q - 0.15) * 100) / 100); else if (QS.fast > QS.t * 0.7) F.q = Math.min(1, Math.round((F.q + 0.1) * 100) / 100); if (F.q !== q0) st.q = (st.q || 0) + 1; } QS.t = QS.slow = QS.fast = 0; };

  /* 描く倍率の上限：スマホ（指で触る端末）は 1.5、ほかは 2（前はどれも 2。iPhone の横持ち 844×390 で 1688×780 を毎コマ描いていた）。開いたときに1回決めて変えない */
  let DM = 2; try { if (matchMedia("(pointer: coarse)").matches) DM = 1.5; const q = /[?&]dpr43=([\d.]+)/.exec(location.search); if (q) DM = +q[1]; } catch (e) {}
  L.dprMax = () => DM;
  /* 文字の板（fp30 の .f26lab）：前のコマに何か描いたときだけ消す。描く命令を包んで「描いた」の印をつける */
  L.labDirty = (lc, g) => { if (!g.__w43) { g.__w43 = 1; for (const k of ["fillText", "strokeText", "fill", "stroke", "fillRect", "strokeRect", "drawImage", "putImageData"]) { const f = g[k]; if (typeof f === "function") g[k] = function () { lc.__d43 = 1; if (st.ops) st.ops[k] = (st.ops[k] || 0) + 1; return f.apply(this, arguments); };   /* st.ops：検査のときだけ（window.__ld43st.ops = {} で数える） */ } }
    const d = lc.__d43 !== 0; lc.__d43 = 0; if (st) st[d ? "labClr" : "labSkip"] = (st[d ? "labClr" : "labSkip"] || 0) + 1; return d; };

  /* 数え方（検査用・軽い）：描き方が前のコマと変わった回数（読みこみ中の hide は数えない） */
  const st = window.__ld43st = { sw: { night: 0, day: 0 }, fr: {}, log: [] }, lastK = new WeakMap();
  window.__ld43see = (a, k) => { st.fr[k] = (st.fr[k] || 0) + 1; if (k === "hide") return; const p = lastK.get(a); if (p && p !== k) { const ni = isNight(); st.sw[ni ? "night" : "day"]++; if (st.log.length < 40) st.log.push([(a.hero ? "H:" : "M:") + a.sp, p, k, ni ? "n" : "d"]); } lastK.set(a, k); };

  const setPref = v => { pref = v; try { localStorage.setItem(KEY, v); } catch (e) {} const X = typeof DM30X !== "undefined" && DM30X.find(x => x[0] === "pic43"); if (X) X[2] = LBL(); };
  /* ⋯ほか に切りかえ */
  if (typeof DM30X !== "undefined" && LOD_ON43 && !DM30X.some(x => x[0] === "pic43")) DM30X.push(["pic43", "🧊", LBL()]);
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="pic43"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault();
    try { const m = b.closest(".dmx30"); if (m) m.remove(); } catch (e) {}
    setPref(pref === "2d" ? "3d" : "2d"); try { toast((pref === "2d" ? "絵：軽い（2D）" : "絵：いつも3D") + (isNight() ? "。次の夜から" : "")); } catch (e) {} }, true);

  /* 昼に1回だけ聞く（前の夜の半分以上が 20fps 未満だったとき） */
  { const s = document.createElement("style"); s.textContent = `.ask43{position:fixed;left:50%;bottom:calc(64px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:95;background:rgba(24,14,9,.94);color:#ffe9c8;border:1px solid rgba(255,200,120,.6);border-radius:12px;padding:8px 12px;font:600 13px system-ui,sans-serif;display:flex;gap:8px;align-items:center;max-width:92vw}
.ask43 button{white-space:nowrap;flex:0 0 auto;font:700 13px system-ui,sans-serif;border-radius:8px;padding:5px 10px;border:1px solid #c9965a;background:#5a3a1e;color:#fff}.ask43 button.n{background:transparent;color:#d8c0a0}`; document.head.appendChild(s); }
  function ask(){ try { if (!LOD_ON43 || pref !== "3d" || !L.last || L.last.slow < L.last.t * 0.5 || document.querySelector(".ask43")) return;
      if (localStorage.getItem(ASK) === "no") return; const day = typeof S !== "undefined" && S ? S.day : 0; if (L.askDay === day) return;
      const fp = document.getElementById("fp26"); if (!fp || document.querySelector(".modal,.mpw30,.mp30,.stage")) return; try { if ((typeof stage !== "undefined" && stage) || (typeof N !== "undefined" && N)) return; } catch (x) {}   /* 監査UI6：夜の結果の上にも出ていた（結果は .modal を使わない）。昼の歩く画面だけで聞く */ L.askDay = day; L.last = null;
      const d = document.createElement("div"); d.className = "ask43"; d.innerHTML = `<span>重くてカクついています。絵を軽く（2D）しますか？</span><button data-k="y">軽くする</button><button class="n" data-k="n">このまま</button>`;
      d.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; if (k === "y") { setPref("2d"); try { toast("絵：軽い（2D）。⋯ほか で戻せる"); } catch (x) {} } else { try { localStorage.setItem(ASK, "no"); } catch (x) {} } d.remove(); };
      document.body.appendChild(d); setTimeout(() => d.remove(), 15000); } catch (e) {} }
})();
