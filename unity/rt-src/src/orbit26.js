// ================= orbit26：部屋をポリゴンで描いて、指で360°回して見る（試作） =================
// 部屋の形と色は、こちらで前もって式からポリゴンに直したもの（bg26/<部屋>.m26.gz）。魔物は13方向の歩く絵を、見る向きに合わせて立てる
// CSSの filter（階の色）を色の行列にする
function cssMat26(str){ let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], O = [0, 0, 0];
  const mul = (A, Oa) => { const R = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * M[j] + A[i * 3 + 1] * M[3 + j] + A[i * 3 + 2] * M[6 + j];
    const RO = [0, 1, 2].map(i => A[i * 3] * O[0] + A[i * 3 + 1] * O[1] + A[i * 3 + 2] * O[2] + (Oa ? Oa[i] : 0)); M = R; O = RO; };
  (str || "").replace(/([a-z-]+)\(([-\d.]+)(deg)?\)/g, (m, f, v) => { v = +v;
    if (f === "saturate") mul([0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v]);
    else if (f === "hue-rotate") { const c = Math.cos(v * Math.PI / 180), s = Math.sin(v * Math.PI / 180); mul([0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072]); }
    else if (f === "sepia") { const a = v, S = [.393, .769, .189, .349, .686, .168, .272, .534, .131]; mul([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (i % 4 === 0 ? 1 - a : 0) + a * S[i])); }
    else if (f === "brightness") mul([v, 0, 0, 0, v, 0, 0, 0, v]);
    else if (f === "contrast") mul([v, 0, 0, 0, v, 0, 0, 0, v], [0.5 - 0.5 * v, 0.5 - 0.5 * v, 0.5 - 0.5 * v]); return m; });
  return { M, O }; }
const MESH26 = {};
async function meshLoad26(kind){ if (kind === "lordday") kind = "lord"; if (MESH26[kind]) return MESH26[kind];
  const r = await fetch(`bg26/${kind}.m26.gz?v=${(typeof MESHV26 !== "undefined" && MESHV26[kind + ".m26"]) || 1}`); if (!r.ok) throw new Error("部屋の形が読めない " + r.status);
  const ds = r.body.pipeThrough(new DecompressionStream("gzip")), buf = await new Response(ds).arrayBuffer(), dv = new DataView(buf);
  const N = dv.getUint32(4, true), T = dv.getUint32(8, true); let o = 16; const pos = new Int16Array(buf.slice(o, o + N * 6)); o += N * 6; const col = new Uint8Array(buf.slice(o, o + N * 3)); o += N * 3; const idx = new Uint32Array(buf.slice(o, o + T * 12));
  return MESH26[kind] = { N, T, pos, col, idx }; }
function orbit26(i){
  if (document.getElementById("orb26")) return;
  const kind = roomKind25(i), on = {}; ROOMSET25[kind].forEach(k => on[k] = true);
  const ms = S.mons.filter(m => m.home === i).slice(0, 8);
  let cast = []; try { cast = HAI25.place(on, ms.map(m => ({ sp: m.sp, evo: m.evos || 0, n: 1, act: "idle" })), 11 + i * 17); } catch (e) {}
  const acts = cast.map((c, k) => ({ sp: c.sp, evo: c.evo || 0, x: c.o[0], z: c.o[2], r: Math.random() * 6.28, hx: c.o[0], hz: c.o[2], tx: c.o[0], tz: c.o[2], wait: 1 + Math.random() * 3, ph: Math.random() * 6, walking: false, dist: 0 }));
  if (S.path[i].kind === "lord") acts.push({ lord: 1, sp: "lord", evo: typeof lordTier === "function" ? lordTier() : 0, x: 0, y: 1.3, z: 7.7, r: Math.PI, hx: 0, hz: 7.7, tx: 0, tz: 7.7, wait: 1e9, ph: 0, walking: false, dist: 0 });   /* 主の間に主がいなかった */

  const th = (() => { try { return (S.floors[floorOf(S, i)] || {}).theme; } catch (e) { return ""; } })(), CM = cssMat26((typeof THF25 !== "undefined" && THF25[th]) || "");
  const wrap = document.createElement("div"); wrap.id = "orb26";
  wrap.innerHTML = `<canvas></canvas><div class="o26top"><b>${S.path[i].kind === "lord" ? "主の間" : i === 0 ? "入口" : "第" + i + "の間"}</b><span class="o26fps"></span><button data-o="x">✕ とじる</button></div>
    <div class="o26msg">部屋を読みこんでいます…</div><div class="o26bar"><button data-o="auto" class="on">⟲ 自動で回す</button></div><div class="o26hint">ドラッグで回す・2本指で寄る</div>`;
  document.body.appendChild(wrap);
  const cv = wrap.querySelector("canvas"), msg = wrap.querySelector(".o26msg"), fpsEl = wrap.querySelector(".o26fps");
  const gl = cv.getContext("webgl", { antialias: true, alpha: false }); let alive = true;
  const close = () => { alive = false; wrap.remove(); try { const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); } catch (e) {} };
  wrap.querySelector('[data-o="x"]').onclick = close;
  if (!gl || !gl.getExtension("OES_element_index_uint")) { msg.textContent = "この端末では使えない"; return; }
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); const U = {}; return { p, U: n => U[n] !== undefined ? U[n] : (U[n] = gl.getUniformLocation(p, n)), A: n => gl.getAttribLocation(p, n) }; };
  const PM = prog(`attribute vec3 ap;attribute vec3 ac;uniform mat4 VP;uniform mat3 CM;uniform vec3 CO;varying vec3 vc;varying float vd;void main(){vec3 p=ap*0.01;gl_Position=VP*vec4(p,1.0);vc=clamp(CM*ac+CO,0.0,1.0);vd=gl_Position.w;}`,
    `precision mediump float;varying vec3 vc;varying float vd;void main(){float f=clamp((vd-60.0)/70.0,0.0,0.7);gl_FragColor=vec4(mix(vc,vec3(0.04,0.03,0.03),f),1.0);}`);
  const PB = prog(`attribute vec2 aq;uniform mat4 VP;uniform vec3 C;uniform vec3 R;uniform vec4 Q;varying vec2 uv;void main(){uv=vec2(aq.x,1.0-aq.y);vec3 p=C+R*(Q.x+aq.x*Q.z)+vec3(0.0,1.0,0.0)*(Q.y+aq.y*Q.w);gl_Position=VP*vec4(p,1.0);}`,
    `precision mediump float;uniform sampler2D tx;uniform float FL;uniform vec4 UR;varying vec2 uv;void main(){vec4 c=texture2D(tx,UR.xy+vec2(FL>0.5?1.0-uv.x:uv.x,uv.y)*UR.zw);if(c.a<0.5)discard;gl_FragColor=c;}`);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  let MB = null;
  meshLoad26(kind).then(m => { const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
    const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, m.col, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); MB = { pb, cb, ib, n: m.T * 3 }; msg.remove(); }).catch(e => { msg.textContent = String(e.message || e); });
  // 絵（キャンバス）→ テクスチャ。同じ絵は使いまわす
  const TX = new Map(); const texOf = im => { let t = TX.get(im); if (t) return t; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); if (TX.size > 400) TX.clear(); TX.set(im, t); return t; };
  // カメラ
  const TG = [0, 0.5, -1.2]; let yaw = 0.1, pit = 0.66, dist = 62, auto = true, lastT = performance.now(), ft = [];
  const pts = new Map(); let pd = 0;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); auto = false; wrap.querySelector('[data-o="auto"]').classList.remove("on"); if (pts.size === 2) { const [a, b] = [...pts.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId), n = [e.clientX, e.clientY];
    if (pts.size === 1) { yaw -= (n[0] - o[0]) * 0.008; pit = Math.max(0.2, Math.min(1.4, pit + (n[1] - o[1]) * 0.006)); }
    pts.set(e.pointerId, n); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) dist = Math.max(14, Math.min(110, dist * pd / d)); pd = d; } });
  const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); dist = Math.max(14, Math.min(110, dist * (1 + e.deltaY * 0.001))); }, { passive: false });
  wrap.querySelector('[data-o="auto"]').onclick = ev => { auto = !auto; ev.target.classList.toggle("on", auto); };
  const persp = (fy, as, n, f) => { const t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
  const look = (e, c) => { const f = V3.n(V3.s(c, e)), s = V3.n(V3.x(f, [0, 1, 0])), u = V3.x(s, f); return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -V3.d(s, e), -V3.d(u, e), V3.d(f, e), 1]; };
  const mm = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  // 魔物の暮らし（軽く）：ときどき近くへ歩いて、また立ち止まる
  const SH = SHAPE25[(ROOMS24[HAI25.room(on)] || {}).shape] || SHAPE25.base, OBS = (() => { try { return HAI25.foots(on).filter(o => o[2] >= 0.5); } catch (e) { return []; } })();
  const fl = (x, z) => shapeSd25(SH, x / SW25[0], z / SW25[1]) < -0.25 && !OBS.some(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or + 0.6);
  function stepActs(dt){ acts.forEach(a => { if (a.lord) return; if (!a.walking) { a.wait -= dt; if (a.wait <= 0) { for (let k = 0; k < 8; k++) { const ang = Math.random() * 6.28, d = 2 + Math.random() * 5, x = a.hx + Math.cos(ang) * d, z = a.hz + Math.sin(ang) * d; if (fl(x, z)) { a.tx = x; a.tz = z; a.walking = true; break; } } a.wait = 2 + Math.random() * 4; } return; }
    const dx = a.tx - a.x, dz = a.tz - a.z, L = Math.hypot(dx, dz); if (L < 0.1) { a.walking = false; return; } const s = Math.min(L, 2.2 * dt); a.x += dx / L * s; a.z += dz / L * s; a.dist = (a.dist || 0) + s; a.r = Math.atan2(dx, dz); a.ph = (a.ph + dt * 7.5) % 6; }); }
  function loop(now){ if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.max(0.001, Math.min(0.1, (now - lastT) / 1000)); lastT = now; ft.push(dt); if (ft.length > 20) ft.shift(); fpsEl.textContent = Math.round(ft.length / ft.reduce((x, y) => x + y, 0)) + "fps";
    if (auto) yaw += dt * 0.2; stepActs(dt);
    const dpr = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0.03, 0.025, 0.025, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!MB) return;
    const e = [TG[0] + Math.sin(yaw) * dist * Math.cos(pit), TG[1] + dist * Math.sin(pit), TG[2] + Math.cos(yaw) * dist * Math.cos(pit)];
    const VP = mm(persp(0.62, W / H, 1, 300), look(e, TG));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.useProgram(PM.p); gl.uniformMatrix4fv(PM.U("VP"), false, new Float32Array(VP)); gl.uniformMatrix3fv(PM.U("CM"), false, new Float32Array([0, 3, 6, 1, 4, 7, 2, 5, 8].map(j => CM.M[j]))); gl.uniform3fv(PM.U("CO"), CM.O);
    let l = PM.A("ap"); gl.bindBuffer(gl.ARRAY_BUFFER, MB.pb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.SHORT, false, 0, 0);
    l = PM.A("ac"); gl.bindBuffer(gl.ARRAY_BUFFER, MB.cb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, MB.ib); gl.drawElements(gl.TRIANGLES, MB.n, gl.UNSIGNED_INT, 0);
    gl.disableVertexAttribArray(PM.A("ac")); gl.disable(gl.CULL_FACE);
    // 魔物：カメラに向けて立てた板。向きは「魔物の向き − 見る向き」で13方向から選ぶ
    gl.useProgram(PB.p); gl.uniformMatrix4fv(PB.U("VP"), false, new Float32Array(VP)); l = PB.A("aq"); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    const Rr = V3.n([Math.cos(yaw), 0, -Math.sin(yaw)]);
    acts.forEach(a => { const o = dspr25(a.sp, a.evo); if (!o || !o.ok) return; const WS = dwalk25(a.sp, a.evo), view = Math.atan2(e[0] - a.x, e[2] - a.z); let rel = ((a.r - view) % 6.2832 + 9.4248) % 6.2832 - 3.1416;
      const ai = Math.min(12, Math.round(Math.abs(rel) / Math.PI * 12)), flip = rel < 0 && ai > 0 && ai < 12, ppu = o.ppu || 36; let im, cx, cy, cw, ch, hs, foot, bob = 0;
      if (WS && WS.ok && WS.im.height >= WS.ch * 13) { const ph = a.walking ? Math.floor(a.dist / 0.9 * 6) % 6 : 0; im = WS.im; hs = WS.hs || 1; cw = WS.cw; ch = WS.ch; cx = ph * cw; cy = ai * ch;   /* 前もって焼いた13方向×6コマの歩く絵 */
        foot = WS.foot != null ? WS.foot : o.foot; var ox = WS.ox / hs, oy = WS.oy / hs; if (!a.walking) bob = Math.sin(now / 1000 * 2.2 + a.ph) * 0.03; }
      else { hs = o.hs || 1; cw = ch = Math.round(128 * hs); im = o.im; cx = (Math.floor((now / 1000 + a.ph) / 0.4) % 4) * cw; cy = 0; foot = o.foot; var ox = 0, oy = 0; if (a.walking) bob = Math.abs(Math.sin(a.dist * 7)) * 0.18; }
      const k = 1 / ppu, w = cw / hs, h = ch / hs, x0 = flip ? 64 - (ox + w - 64) - 64 : ox - 64;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texOf(im)); gl.uniform1i(PB.U("tx"), 0); gl.uniform1f(PB.U("FL"), flip ? 1 : 0); gl.uniform4f(PB.U("UR"), cx / im.width, cy / im.height, cw / im.width, ch / im.height);
      gl.uniform3f(PB.U("C"), a.x, (a.y || 0) + (DHOV25[a.sp] ? 0.9 : 0) + bob, a.z); gl.uniform3fv(PB.U("R"), Rr);
      gl.uniform4f(PB.U("Q"), x0 * k, (foot - (oy + h)) * k, w * k, h * k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
  }
  requestAnimationFrame(loop);
}
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest(".o26go"); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); orbit26(+b.dataset.room); }, true);
