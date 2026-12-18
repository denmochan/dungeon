/* perf73（12/3 本人「任せる」）：アドレスに ?perf を付けると、画面の左上に重さの目安を出す。iPhone で「重い」と感じた場面で見てもらい、原因を探すため。
   fps＝1秒に描けたコマ数／js＝1コマの計算の時間（ミリ秒・平均と最大）／魔物＝そのコマで3Dで描いた魔物の数／層＝掘った層の数。ゲームの動きは変えない */
(function () { let on = false; try { on = /[?&]perf(?:=1)?(?:&|$)/.test(location.search); } catch (e) {} if (!on) return;
  const P = { fr: 0, ms: 0, mx: 0, mon: 0, monF: 0, t0: performance.now() };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => { const t = performance.now(); P.monF = 0; try { cb(ts); } finally { const d = performance.now() - t; P.fr++; P.ms += d; if (d > P.mx) P.mx = d; if (P.monF > P.mon) P.mon = P.monF; } });
  const wrapMon = () => { const f = window.__labMonDraw; if (typeof f !== "function" || f.__pf73) return; const g = function () { P.monF++; return f.apply(this, arguments); }; g.__pf73 = 1; window.__labMonDraw = g; };
  const box = document.createElement("div"); box.style.cssText = "position:fixed;left:6px;top:6px;z-index:99999;font:600 11px/1.35 ui-monospace,monospace;color:#cfe;background:rgba(0,0,0,.62);padding:4px 7px;border-radius:6px;pointer-events:none;white-space:pre";
  const add = () => { if (document.body && !box.parentNode) document.body.appendChild(box); };
  setInterval(() => { try { add(); wrapMon(); const t = performance.now(), dt = (t - P.t0) / 1000, fps = P.fr / Math.max(0.001, dt), m = performance.memory;
    const night = typeof N !== "undefined" && N && !N.scout;
    box.textContent = `fps ${fps.toFixed(0)}  js ${(P.ms / Math.max(1, P.fr)).toFixed(1)}/${P.mx.toFixed(0)}ms\n魔物 ${P.mon}体  層 ${(typeof S !== "undefined" && S && S.path) ? S.path.length : "?"}  ${night ? "夜" : "昼"}${m && m.usedJSHeapSize > 0 ? "  mem " + Math.round(m.usedJSHeapSize / 1048576) + "MB" : ""}`;
    Object.assign(P, { fr: 0, ms: 0, mx: 0, mon: 0, t0: t }); } catch (e) {} }, 1000);
})();
