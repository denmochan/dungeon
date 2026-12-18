// ================= のぞく画面を「3Dの洞窟」で見る（お試し・最初は切ってある） =================
let cave3dOn24 = (() => { try { return localStorage.getItem("cave3d24") === "1"; } catch (e) { return false; } })();
let CV3D24 = null;   // { cv, C, key, peek }
const cv3dInfo24 = { set textContent(v){ const e = document.querySelector("#peek24 .cv3dinfo"); if (e) e.textContent = v; } };
function cave3dPlan24(i){ const L = pkLayout24(i), res = residents5(S, i);
  return castGame24(L.F, res.map(m => { const p = peekMon24(m, i); return { sp: m.sp, evo: m.evos || 0, job: p.job, rest: !!p.rest, nick: m.nick }; })); }
peekScene24 = (prev => function (i){
  if (!cave3dOn24) return prev(i);
  let plan; try { plan = cave3dPlan24(i); } catch (e) { return prev(i); }
  const sk = plan.skipped.length ? `<div class="cv3dnote">3Dはまだ：${plan.skipped.map(m => esc(m.nick)).join("・")}</div>` : "";
  return `<div class="cv3d24" data-room="${i}"><div class="cv3dslot"></div><div class="cv3dinfo"></div>${sk}</div><div class="pk3dhint">2本指で寄せ・引き、1本指で動かす（3D洞窟はお試し中）</div>`;
})(peekScene24);
peekModal24 = (prev => function (i){ let h = prev(i); try { h = h.replace('<button class="rsx" data-a="peek24x">', `<button class="mini cv3dt${cave3dOn24 ? " on" : ""}" data-a="cv3dt">${cave3dOn24 ? "3D洞窟●" : "3D洞窟"}</button><button class="rsx" data-a="peek24x">`); } catch (e) {} return h; })(peekModal24);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="cv3dt"]'); if (!b) return; ev.stopPropagation(); cave3dOn24 = !cave3dOn24; try { localStorage.setItem("cave3d24", cave3dOn24 ? "1" : "0"); } catch (e) {} if (peek24 != null) peekOpen24(peek24); }, true);
function cave3dMount24(){
  const slot = document.querySelector("#peek24 .cv3d24 .cv3dslot");
  if (!slot) { if (CV3D24 && !CV3D24.cv.isConnected) { CV3D24.C && CV3D24.C.destroy(); CV3D24 = null; } return; }
  let plan; try { plan = cave3dPlan24(peek24); } catch (e) { cv3dInfo24.textContent = "3Dの準備に失敗：" + e.message.slice(0, 80); return; }
  const key = plan.room + "|" + plan.cast.map(c => [c.sp, c.mode, c.o.map(v => v.toFixed(2)).join(",")].join(":")).join(";");
  if (CV3D24 && CV3D24.peek !== peek24) { CV3D24.C && CV3D24.C.destroy(); CV3D24 = null; }
  if (!CV3D24) { const cv = document.createElement("canvas"); slot.appendChild(cv);
    const C = Cave3D24(cv, cv3dInfo24, { vk: window.__CV3DVK || 1, onInfo: st => { cv3dInfo24.textContent = st.fps ? `${st.fps.toFixed(0)}コマ/秒` : ""; } });
    CV3D24 = { cv, C, key: null, peek: peek24 }; if (!C) return; }
  else if (CV3D24.cv.parentNode !== slot) slot.appendChild(CV3D24.cv);
  if (CV3D24.key !== key && CV3D24.C) { try { CV3D24.C.setCast(plan.room, plan.cast); CV3D24.key = key; } catch (e) { cv3dInfo24.textContent = "3Dの準備に失敗：" + e.message.slice(0, 80); } }
}
peekOpen24 = (prev => function (i){ prev(i); try { cave3dMount24(); } catch (e) { console.error(e); } })(peekOpen24);
peekClose24 = (prev => function (){ const v = prev.apply(this, arguments); if (CV3D24) { CV3D24.C && CV3D24.C.destroy(); CV3D24 = null; } return v; })(peekClose24);
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { if (peek24 != null && cave3dOn24) cave3dMount24(); } catch (e) {} return v; }; }
