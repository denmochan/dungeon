/* yoru30：襲撃のない日にも夜を入れる（本人の案 11/28：昼→昼→昼 ではなく 昼→夜→昼→夜）
   - 「次の日へ」を押すと、歩く画面のまま8秒ほどの静かな夜になる。ふつうの子は寝床へ、夜行性の子だけ起きて働く（life30 が __qn30 を見る）
   - タップで朝まで飛ばせる（毎日8秒待たされるのはつらいので）
   - 夜行性の子が掘った分は、静かな夜に3割増し（夜行性を置く理由を少しだけ作る。襲撃の夜は今までどおり特性の night が効く） */
(() => {
  const QN_MS = 8000, NOCT_BONUS = 0.3;
  const noct = m => typeof window.__noct30 === "function" && window.__noct30(m);

  /* 稼ぎ：その日の仕事の計算（dayJobs9）の直後に、夜行性の掘り手へ3割足す。早送り（skipToRaid）でも同じ計算を通るので、見せ方で差が出ない */
  dayJobs9 = (prev => function (S, rep) { const r = prev.apply(this, arguments);
    try { if (!isRaid9(S) && S.scoutDay !== S.day) { let dp = 0, n = 0; (rep.mined || []).forEach(([m, g]) => { if (!noct(m) || !(g > 0)) return; const b = Math.round(g * NOCT_BONUS); if (b > 0) { dp += b; n++; } });
      if (dp > 0) { S.dp += dp; rep.dp += dp; rep.night30 = { dp, n }; } } } catch (e) { console.warn("yoru30", e); }
    return r; })(dayJobs9);

  /* ふりかえりに1行 */
  repBox = (prev => function () { let h = prev.apply(this, arguments); try { const q = lastRep && lastRep.night30; if (q) h = h.replace(/(💎 掘った[\s\S]*?<\/div>)/, `$1<div style="font-size:12px">🌙 夜行性 ${q.n}体が夜も掘った <span class="gold">+${fmt8(q.dp)}</span></div>`); } catch (e) {} return h; })(repBox);

  /* 見せ方：歩く画面の上に夜の幕。押した瞬間に計算はせず、夜が明けてから元の nextDay を呼ぶ */
  const st = document.createElement("style"); st.textContent = `
#qn30{position:fixed;inset:0;z-index:9000;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,rgba(14,22,60,.58),rgba(3,5,18,.9));opacity:0;transition:opacity .9s ease;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:calc(14px + env(safe-area-inset-top,0px));font-family:"Zen Antique","Noto Sans JP",serif;color:#dfe6ff}
#qn30.on{opacity:1}#qn30.out{opacity:0;transition:opacity 1.1s ease}
#qn30 .t{font-size:22px;letter-spacing:.2em;text-shadow:0 0 12px #6f86ff}
#qn30 .s{font-size:13px;margin-top:6px;opacity:.85;font-family:"Noto Sans JP",sans-serif}
#qn30 .k{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));pointer-events:auto;font:700 14px "Noto Sans JP",sans-serif;color:#2a1c06;background:linear-gradient(#ffe7a0,#f0b850);border:0;border-radius:10px;padding:10px 16px;box-shadow:0 2px 10px rgba(0,0,0,.5)}
#qn30 .h{font-size:12px;margin-top:4px;opacity:.7;font-family:"Noto Sans JP",sans-serif}
#qn30.walk{background:radial-gradient(ellipse at 50% 45%,rgba(14,22,60,.42),rgba(3,5,18,.86))}
#qn30.walk .t{font-size:14px;letter-spacing:.1em;margin-top:34px}#qn30.walk .s,#qn30.walk .bar,#qn30.walk .h{display:none}
#qn30 .bar{width:160px;height:3px;background:rgba(255,255,255,.15);margin-top:10px;border-radius:2px;overflow:hidden}#qn30 .bar i{display:block;height:100%;width:0;background:#9fb2ff;transition:width linear}
`; document.head.appendChild(st);

  let busy = false, qnAt = 0, dawnAt = -1e9;
  /* DS 12/1（層161・本人のPC 844×390：4日目「次の日へ」→静かな夜→☀朝にする で、5日目を飛ばして6日目になった）
     原因：☀朝にする（#qn30 .k、右下）は、歩く画面の「次の日へ」（.dm30、右下）の真上にある。夜は8秒で勝手に明けて、幕は1.2秒で消える。
     ☀を押すのが少し遅れて（重いPCではコマが1秒止まる）幕が消えたあとに届くと、その1回が下の「次の日へ」に落ちて5日目の夜が始まり、
     8秒後に勝手に明けて6日目になった（5日目は夜だけ見て終わる）。headless で、朝のあとに☀の場所を1回押すと 4→5→6 になるのを確かめた。
     直し方：夜が明けてから3秒（幕が消えて1.8秒）は、日を進めるボタン（次の日へ・迎え撃つ・⏩）の押しを捨てる。捨てたら「☀ 朝になった」と小さく出す
     （3秒より長いと、すぐ次の日へ進みたい人に「押しても反応しない」になる。幕が消えて朝の画面が見えてから押したのは、本当に進めたい押しとみなす） */
  const DAWN_GUARD = 3000, GSEL = '#fp26 .dm30 [data-d="nextday"], .dmx30 [data-d="skipraid"], [data-a="nextday"], [data-a="skipraid"], [data-n="nextday"]';
  let DAWN_ON = true; try { DAWN_ON = !/[?&]dawn=0/.test(location.search); } catch (e) {}   /* スイッチ：?dawn=0 で前のまま（試し用） */
  document.addEventListener("click", ev => { try { if (!DAWN_ON || performance.now() - dawnAt > DAWN_GUARD || !ev.isTrusted) return; const b = ev.target.closest && ev.target.closest(GSEL); if (!b) return;
    ev.stopImmediatePropagation(); ev.preventDefault(); if (typeof toast === "function") toast("☀ 朝になった"); } catch (e) {} }, true);
  nextDay = (prev => function () {
    try {
      /* ND 11/30：夜の幕がないのに busy のまま（幕が消された・朝の処理が途中で止まった）なら、もう二度と日が進まない。押しなおせるように戻す（友達「次の日へで必ず止まる」への備え） */
      if (busy && !document.getElementById("qn30")) { busy = false; window.__qnMorning30 = null; window.__qn30 = null; console.warn("yoru30: 夜の幕がないのに busy だったので戻した"); }
      if (busy) { if (window.__qnMorning30 && performance.now() - qnAt > 1200) window.__qnMorning30(); return; }   /* 夜のあいだに「次の日へ」を押した＝朝にする。ただし押した直後の2回目の呼び出しは無視（1回のタップで nextDay が2回呼ばれ、夜が一瞬で終わっていた：本人「夜来んかった」） */
      const fp = document.getElementById("fp26");
      const quiet = S && !S.ended && !S.contractDone && !N && !isRaid9(S) && S.scoutDay !== S.day && !(typeof tutOn === "function" && tutOn()) && !window.__noqn30;   /* 歩く画面でなくても夜にする（2Dの画面から押すと夜が来なかった） */
      if (!quiet) return prev.apply(this, arguments);
      busy = true; qnAt = performance.now(); const args = arguments, self = this, k50 = typeof fxKey50 === "function" ? fxKey50() : "";   /* fx50（B1）：幕を出したときの日の印 */
      let nn = 0, nw = 0; S.mons.forEach(m => { if (m.home == null) return; if (noct(m)) nn++; else nw++; });
      const el = document.createElement("div"); el.id = "qn30";
      el.innerHTML = `<div class="t">🌙 静かな夜</div><div class="s">${nn ? `夜行性 ${nn}体が起きて働いている・ほかの${nw}体は宿舎や部屋で眠る` : `みんな眠りにつく。夜行性の子がいれば、夜も働く`}</div><div class="bar"><i></i></div><div class="h">画面をさわると夜のまま歩ける</div><button class="k">☀ 朝にする</button>`;
      document.body.appendChild(el);
      window.__qn30 = { end: performance.now() + QN_MS + 400 }; if (window.__life30kick) window.__life30kick(false);
      /* 夜のあいだ、カメラが魔物のいる所を順に上から映す（入口に立っていると、寝ている子も夜行性の子も映らなかった）。夜行性の子を先に。画面をさわったら主の目線に戻す */
      let camIv = null; const F0 = window.__fp26, P0 = F0 && F0.P ? { x: F0.P.x, y: F0.P.y, z: F0.P.z, yaw: F0.P.yaw, pit: F0.P.pit, seg: F0.P.seg } : null;   /* 上から映すあいだは主の立ち位置が動くので、元の所を覚えておく */
      const camOff = () => { clearInterval(camIv); if (window.__ovh30 && window.__ovh30.qn30) { window.__ovh30 = null; try { if (P0) Object.assign(window.__fp26.P, P0); } catch (e) {} } };
      try { const F = window.__fp26, cr = F && F.cur ? F.cur() : 0, T = []; (F && F.rooms || []).forEach((R, ri) => { if (R.classic || Math.abs(ri - (F.rooms.findIndex(q => q === R))) > 9) return; (R.acts || []).forEach(a => { if (!a.m || a.hide || a.hero || a.lord) return; T.push({ t: [a.x, R.Y, R.Z + a.z], li: ri, nc: noct(a.m) ? 0 : 1, d: Math.abs(ri - (typeof cr === "number" ? cr : 0)) }); }); });
        T.sort((p, q) => p.nc - q.nc || p.d - q.d); const L = T.filter((o, i) => T.findIndex(q => q.li === o.li && Math.hypot(q.t[0] - o.t[0], q.t[2] - o.t[2]) < 3) === i).slice(0, 3);
        if (L.length) { let k = 0; const show = () => { const o = L[k++ % L.length]; window.__ovh30 = { free: 1, qn30: 1, yaw: Math.PI, up: 6.5, back: 11, cut: 2.4, big: 1.4, z: 0.6, t: o.t.slice(), li: o.li }; }; show(); camIv = setInterval(show, 2700); } } catch (e) { console.warn("yoru30 cam", e); }
      requestAnimationFrame(() => { el.classList.add("on"); const b = el.querySelector(".bar i"); b.style.transitionDuration = QN_MS + "ms"; b.style.width = "100%"; });
      let done = false; const morning = () => { if (done) return; done = true; dawnAt = performance.now(); clearTimeout(tm); camOff(); window.__qn30 = null; if (window.__life30kick) window.__life30kick(true);
        el.classList.add("out"); setTimeout(() => el.remove(), 1200); busy = false;
        /* fx50（B1・B4）：夜のあいだに日・周・タイトルが変わっていたら（飛ばした・転生した・タイトルへ行った）、幕を出したときの nextDay は走らせない（走らせると昼なしで次の日・襲撃になった） */
        if (typeof FX_ON50 !== "undefined" && FX_ON50 && k50 && fxKey50() !== k50) { console.warn("fx50: 夜のあいだに日が変わっていたので、夜明けの nextDay は止めた", k50, "→", fxKey50()); try { render(); } catch (e) {} return; }
        try { prev.apply(self, args); } catch (e) { console.warn("yoru30", e); } };
      /* 画面をさわったら（歩く・見回す）時計を止めて、夜のまま歩けるようにする。朝にするのは ☀ ボタンか「次の日へ」 */
      let tm = setTimeout(morning, QN_MS); const walk = e => { if (e.target.closest && e.target.closest("#qn30 .k")) return; if (el.classList.contains("walk")) return; clearTimeout(tm); camOff(); el.classList.add("walk"); window.__qn30 = { end: Infinity }; };
      document.addEventListener("pointerdown", walk, true); document.addEventListener("touchstart", walk, { capture: true, passive: true });
      const off = () => { document.removeEventListener("pointerdown", walk, true); document.removeEventListener("touchstart", walk, true); window.__qnMorning30 = null; };
      window.__qnMorning30 = () => { off(); morning(); };
      el.querySelector(".k").addEventListener("click", e => { e.stopPropagation(); off(); morning(); }); setTimeout(() => { if (done) off(); }, QN_MS + 50);
      return;
    } catch (e) { busy = false; console.warn("yoru30", e); return prev.apply(this, arguments); }
  })(nextDay);
})();
