// ================= off26：オフライン（Wi-Fiなし）で遊べるように、絵と本体をスマホに保存 =================
const OFF26 = { done: 0, N: 0, fin: false, fail: 0 };
function offBadge26(){ let el = document.getElementById("off26"); if (!el) { el = document.createElement("div"); el.id = "off26"; document.body.appendChild(el); }
  const p = OFF26.N ? Math.floor(OFF26.done / OFF26.N * 100) : 0;
  if (OFF26.fin && !OFF26.fail) { el.innerHTML = "✈ オフラインで遊べます"; el.className = "ok"; clearTimeout(OFF26.t); OFF26.t = setTimeout(() => { el.className = "ok small"; }, 5000); }
  else if (OFF26.fin) { el.innerHTML = `⚠ 保存できなかった絵が${OFF26.fail}こ（電波のよい所で開き直すと続きから）`; el.className = "ng"; }
  else el.innerHTML = `📥 オフライン用に保存中 ${p}%<i style="width:${p}%"></i>`; }
if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
  navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {}; if (d.t !== "sw26") return; Object.assign(OFF26, { done: d.done, N: d.N, fin: d.fin, fail: d.fail }); offBadge26(); });
  navigator.serviceWorker.register("sw.js").then(reg => { const go = () => { const w = reg.active || reg.waiting || reg.installing; if (w) w.postMessage("precache26"); };
    if (reg.active) go(); else navigator.serviceWorker.ready.then(go); }).catch(() => {});
}
