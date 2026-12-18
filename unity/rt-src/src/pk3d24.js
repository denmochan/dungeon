// ================= のぞく画面を3Dに：部屋を斜め上から見る箱にして、ドット絵を立て看板のように置く（指で回せる） =================
// ライブラリは使わず、CSSの3D変形だけで描く（iPhoneでも軽い）
let pk3dOn24 = (() => { try { return localStorage.getItem("pk3d24") !== "0"; } catch (e) { return true; } })();
let pk3dRz24 = -16, pk3dTl24 = 52;
const PK3D_P = 640;   // 遠近の強さ（CSS perspective と同じ値）
function pk3dWalls24(){ return ["n", "s", "w", "e"].map(k => `<div class="w3 w3${k}"></div>`).join(""); }
// 手前の壁は消す（部屋の中が見えるように）
function pk3dSync24(box){
  if (!box) return; box.style.setProperty("--rz", pk3dRz24 + "deg"); box.style.setProperty("--tl", pk3dTl24 + "deg");
  const r = pk3dRz24 * Math.PI / 180, out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
  Object.entries(out).forEach(([k, [dx, dy]]) => { const y = dx * Math.sin(r) + dy * Math.cos(r); const w = box.querySelector(".w3" + k); if (w) w.style.display = y > 0.25 ? "none" : ""; });
}
// 画面の点 → 床の上の位置（％）。回転と遠近を逆にたどる
function pk3dFloor24(sc, X, Y){
  const box = sc.closest(".pk3d"), b = box.getBoundingClientRect(), W = sc.offsetWidth, H = sc.offsetHeight;
  const sx = X - (b.left + b.width / 2), sy = Y - (b.top + b.height * 0.54) + 30;   // 床の中心＝箱の中心。指は体の上なので、足元は少し下
  const t = pk3dTl24 * Math.PI / 180, rz = pk3dRz24 * Math.PI / 180, P = PK3D_P;
  const y1 = sy * P / (P * Math.cos(t) + sy * Math.sin(t)), s = P / (P - y1 * Math.sin(t)), x1 = sx / s;
  const fx = x1 * Math.cos(rz) + y1 * Math.sin(rz), fy = -x1 * Math.sin(rz) + y1 * Math.cos(rz);
  return { x: (fx + W / 2) / W * 100, y: (fy + H / 2) / H * 100 };
}
peekScene24 = (prev => function (i){
  const h = prev(i); if (!pk3dOn24) return h;
  if (voxOk24()) return `<div class="vx24" data-room="${i}"></div><div class="pk3dhint">なぞって回す・子をつまんで施設へ運ぶと仕事が変わる</div>`;
  const gain = '<div class="pk24gain"></div>';
  let body = h.replace('<div class="pk24gain"></div>', "").replace(/<div class="pk24tip">[^<]*<\/div>/, "");
  body = body.replace('<div class="pk24fx"></div>', `<div class="pk24fx"></div>${pk3dWalls24()}<div class="flr3"></div>`);
  return `<div class="pk3d" style="--rz:${pk3dRz24}deg;--tl:${pk3dTl24}deg">${body}${gain}<div class="pk3dhint">なぞって回す・子はドラッグで仕事を変える</div></div>`;
})(peekScene24);
// 見出しに 2D/3D の切りかえ
peekModal24 = (prev => function (i){ let h = prev(i); try { h = h.replace('<button class="rsx" data-a="peek24x">', `<button class="mini pk3dt" data-a="pk3dt">${pk3dOn24 ? "2Dで見る" : "3Dで見る"}</button><button class="rsx" data-a="peek24x">`); } catch (e) {} return h; })(peekModal24);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="pk3dt"]'); if (!b) return; ev.stopPropagation(); pk3dOn24 = !pk3dOn24; try { localStorage.setItem("pk3d24", pk3dOn24 ? "1" : "0"); } catch (e) {} if (peek24 != null) peekOpen24(peek24); }, true);
// 開いたら壁の表示をあわせる
peekOpen24 = (prev => function (i){ prev(i); try { pk3dSync24(document.querySelector("#peek24 .pk3d")); vxMountHere24(); } catch (e) {} })(peekOpen24);
peekClose24 = (prev => function (){ vxStop24(); return prev.apply(this, arguments); })(peekClose24);
function vxMountHere24(){ const h = document.querySelector("#peek24 .vx24"); if (!h) { vxStop24(); return; } if (VX24 && VX24.cv.isConnected) return; vxMount24(h, +h.dataset.room); }
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { pk3dSync24(document.querySelector("#peek24 .pk3d")); if (peek24 != null) vxMountHere24(); } catch (e) {} return v; }; }
// なぞって回す（子をつまんだときは回さない）
document.addEventListener("pointerdown", ev => {
  const box = ev.target.closest && ev.target.closest("#peek24 .pk3d"); if (!box || ev.target.closest(".pk24m")) return;
  const x0 = ev.clientX, y0 = ev.clientY, r0 = pk3dRz24, t0 = pk3dTl24; box.setPointerCapture && box.setPointerCapture(ev.pointerId); ev.preventDefault();
  const mv = e => { pk3dRz24 = r0 + (e.clientX - x0) * 0.45; pk3dTl24 = Math.max(32, Math.min(70, t0 - (e.clientY - y0) * 0.25)); pk3dSync24(box); };
  const up = () => { box.removeEventListener("pointermove", mv); box.removeEventListener("pointerup", up); box.removeEventListener("pointercancel", up); };
  box.addEventListener("pointermove", mv); box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
}, true);
