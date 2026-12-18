// ================= 粘土のような3D：なめらかな体＋顔は今のドット絵をそのまま貼る =================
// ---------- 形（なめらかな面と、法線） ----------
function CG(){ const o = { P: [], N: [], U: [], C: [], I: [], n: 0 };
  // 楕円体：中心c・半径r。UVは「正面から見た位置」（顔を貼るため）
  o.ell = (c, r, col, seg = 22, tex = 0) => { const st = o.n;
    for (let i = 0; i <= seg; i++) { const v = i / seg, th = v * Math.PI; for (let j = 0; j <= seg; j++) { const u = j / seg, ph = u * Math.PI * 2;
      const x = Math.sin(th) * Math.sin(ph), y = Math.cos(th), z = Math.sin(th) * Math.cos(ph);
      o.P.push(c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2]); const nn = VN([x / r[0], y / r[1], z / r[2]]); o.N.push(...nn);
      o.U.push(tex ? 0.5 + x * 0.5 * tex : -1, tex ? 0.5 - (y + 0.12) * 0.5 * tex : -1, tex && z > 0 ? 1 : 0); o.C.push(...col); o.n++; } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) { const a = st + i * (seg + 1) + j, b = a + seg + 1; o.I.push(a, b, a + 1, b, b + 1, a + 1); } return o; };
  // 先の細くなる管（a→b、半径 ra→rb）。両はしは丸める
  o.tube = (a, b, ra, rb, col, seg = 14) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), w = VN(d), t0 = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = VN(VX(w, t0)), v = VX(w, u), st = o.n, rings = 8;
    for (let i = 0; i <= rings; i++) { const k = i / rings, r = ra + (rb - ra) * k; for (let j = 0; j <= seg; j++) { const ang = j / seg * Math.PI * 2, cs = Math.cos(ang), sn = Math.sin(ang);
      const nn = [u[0] * cs + v[0] * sn, u[1] * cs + v[1] * sn, u[2] * cs + v[2] * sn]; o.P.push(a[0] + d[0] * k + nn[0] * r, a[1] + d[1] * k + nn[1] * r, a[2] + d[2] * k + nn[2] * r); o.N.push(...nn); o.U.push(-1, -1, 0); o.C.push(...col); o.n++; } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const p = st + i * (seg + 1) + j, q = p + seg + 1; o.I.push(p, q, p + 1, q, q + 1, p + 1); }
    o.ell(a, [ra, ra, ra], col, 10); o.ell(b, [rb, rb, rb], col, 10); return o; };
  // とがった耳など：底の楕円から先へ細くなる、平たい角
  o.horn = (base, tip, r, flat, col, seg = 14) => { const d = [tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]], w = VN(d), u = VN(VX(w, [0, 0, 1])), v = VX(w, u), st = o.n, rings = 10;
    for (let i = 0; i <= rings; i++) { const k = i / rings, rr = r * Math.pow(1 - k, 0.8); for (let j = 0; j <= seg; j++) { const ang = j / seg * Math.PI * 2, cs = Math.cos(ang), sn = Math.sin(ang) * flat;
      const nn = VN([u[0] * cs + v[0] * sn / flat, u[1] * cs + v[1] * sn / flat, u[2] * cs + v[2] * sn / flat]); o.P.push(base[0] + d[0] * k + (u[0] * cs + v[0] * sn) * rr, base[1] + d[1] * k + (u[1] * cs + v[1] * sn) * rr, base[2] + d[2] * k + (u[2] * cs + v[2] * sn) * rr); o.N.push(...nn); o.U.push(-1, -1, 0); o.C.push(...col); o.n++; } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const p = st + i * (seg + 1) + j, q = p + seg + 1; o.I.push(p, q, p + 1, q, q + 1, p + 1); } return o; };
  // 箱（刃など）
  o.box = (c, s, col) => { [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(nn => { const st = o.n, ax = nn.map(Math.abs), t1 = ax[1] ? [1, 0, 0] : [0, 1, 0], t2 = VX(nn, t1);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { o.P.push(c[0] + (nn[0] + t1[0] * p + t2[0] * q) * s[0], c[1] + (nn[1] + t1[1] * p + t2[1] * q) * s[1], c[2] + (nn[2] + t1[2] * p + t2[2] * q) * s[2]); o.N.push(...nn); o.U.push(-1, -1, 0); o.C.push(...col); o.n++; });
    o.I.push(st, st + 1, st + 2, st, st + 2, st + 3); }); return o; };
  // ギザギザの腰布（筒の下のふちを三角に）
  o.skirt = (c, r, h, col, teeth = 14) => { const st = o.n, seg = teeth * 2;
    for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), drop = j % 2 ? h * 1.0 : h * 0.62; o.P.push(c[0] + x * r[0], c[1], c[2] + z * r[2]); o.N.push(x, 0.2, z); o.U.push(-1, -1, 0); o.C.push(...col); o.P.push(c[0] + x * r[0] * 1.12, c[1] - drop, c[2] + z * r[2] * 1.12); o.N.push(x, -0.1, z); o.U.push(-1, -1, 0); o.C.push(...shade24(col, 0.85)); o.n += 2; }
    for (let j = 0; j < seg; j++) { const p = st + j * 2; o.I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } return o; };
  return o; }
function cbuf24(gl, G){ const mk = (t, a) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, a, gl.STATIC_DRAW); return b; };
  const IA = G.n > 65000 ? new Uint32Array(G.I) : new Uint16Array(G.I);
  return { p: mk(gl.ARRAY_BUFFER, new Float32Array(G.P)), n: mk(gl.ARRAY_BUFFER, new Float32Array(G.N)), u: mk(gl.ARRAY_BUFFER, new Float32Array(G.U)), c: mk(gl.ARRAY_BUFFER, new Float32Array(G.C)), i: mk(gl.ELEMENT_ARRAY_BUFFER, IA), cnt: G.I.length, big: G.n > 65000 }; }
// ---------- 粘土のシェーダー：やわらかい光＋ふちの光＋顔の絵 ----------
const CVS24 = `attribute vec3 p;attribute vec3 n;attribute vec3 uv;attribute vec3 c;uniform mat4 M;uniform mat4 VP;varying vec3 wn;varying vec3 vuv;varying vec3 vc;varying vec3 wp;
void main(){vec4 w=M*vec4(p,1.0);wp=w.xyz;wn=normalize(mat3(M)*n);vuv=uv;vc=c;gl_Position=VP*w;}`;
const CFS24 = `precision mediump float;varying vec3 wn;varying vec3 vuv;varying vec3 vc;varying vec3 wp;uniform sampler2D tex;uniform vec3 eye;uniform vec3 key;uniform vec3 Lp[3];uniform vec3 Lc[3];uniform float ink;
void main(){vec3 col=vc;vec4 t=vec4(0.0);if(vuv.z>0.5&&vuv.x>=0.0&&vuv.x<=1.0&&vuv.y>=0.0&&vuv.y<=1.0){t=texture2D(tex,vuv.xy);}
col=mix(col,t.rgb,t.a);vec3 N=normalize(wn);vec3 V=normalize(eye-wp);
float k=dot(N,normalize(key));float wrap=clamp((k+0.45)/1.45,0.0,1.0);vec3 l=vec3(0.34,0.31,0.32)+vec3(0.78,0.72,0.66)*wrap*wrap;
for(int i=0;i<3;i++){vec3 d=Lp[i]-wp;float r=length(d);l+=Lc[i]*max(dot(N,d/r)*0.7+0.3,0.0)/(1.0+r*r*0.12);}
float rim=pow(1.0-max(dot(N,V),0.0),2.5);vec3 o=col*l+vec3(0.45,0.38,0.3)*rim*0.35;o+=t.a*t.rgb*0.12;
gl_FragColor=vec4(mix(o,vec3(0.0),ink),1.0);}`;
function cprog24(gl){
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, CVS24)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, CFS24)); gl.linkProgram(p);
  const U = {}; ["M", "VP", "eye", "key", "tex", "ink"].forEach(k => U[k] = gl.getUniformLocation(p, k)); U.Lp = gl.getUniformLocation(p, "Lp"); U.Lc = gl.getUniformLocation(p, "Lc");
  return { p, U, a: { p: gl.getAttribLocation(p, "p"), n: gl.getAttribLocation(p, "n"), u: gl.getAttribLocation(p, "uv"), c: gl.getAttribLocation(p, "c") } };
}
// ---------- 顔の絵：今のドット絵から頭の部分を切り抜き、肌の色を抜いて、目・歯・傷だけ残す ----------
const SPRCACHE24 = {};
function spriteImg24(sp, evo = 0){ return new Promise(res => { const key = sp + evo; if (SPRCACHE24[key]) return res(SPRCACHE24[key]);
  let url = null; try { const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText).find(t => t.includes(".a-" + sp + "-" + evo + " ")); if (css) url = css.match(/url\("([^"]+)"\)/)[1]; } catch (e) {}
  if (!url) return res(null); const im = new Image(); im.onload = () => { SPRCACHE24[key] = im; res(im); }; im.src = url; }); }
// 頭の絵（正方形）。box=[x0,y0,x1,y1] は1コマの中の頭の範囲（0〜1）。skin に近い色は透明にする
function faceTex24(gl, im, box, skin, tol = 0.16){
  const fw = im.width / 17, fh = im.height, cv = document.createElement("canvas"), S2 = 128; cv.width = cv.height = S2; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  x.drawImage(im, box[0] * fw, box[1] * fh, (box[2] - box[0]) * fw, (box[3] - box[1]) * fh, 0, 0, S2, S2);
  const d = x.getImageData(0, 0, S2, S2), a = d.data;
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn; let h = 0; if (dd > 1e-4) h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; return [(h * 60 + 360) % 360, mx ? dd / mx : 0, mx]; };
  const [sh, ss] = hsv(...skin), solid = k => a[k * 4 + 3] > 128;
  const keep = new Uint8Array(S2 * S2);
  for (let y = 0; y < S2; y++) for (let x2 = 0; x2 < S2; x2++) { const k = y * S2 + x2; if (!solid(k)) continue; const [h, sa, v] = hsv(a[k * 4] / 255, a[k * 4 + 1] / 255, a[k * 4 + 2] / 255);
    const dh = Math.min(Math.abs(h - sh), 360 - Math.abs(h - sh)); if (dh < 32 && sa > ss * 0.45 && v > 0.22) continue;   // 肌（明るさがちがっても抜く）
    if (v < 0.24) { let edge = false; for (let dy = -3; dy <= 3 && !edge; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy, xx = x2 + dx; if (yy < 0 || xx < 0 || yy >= S2 || xx >= S2 || !solid(yy * S2 + xx)) { edge = true; break; } } if (edge) continue; }   // ふちの黒い線
    keep[k] = 1; }
  for (let k = 0; k < S2 * S2; k++) { const y = (k / S2) | 0, x2 = k % S2, nx = (x2 + .5) / S2 * 2 - 1, ny = (y + .5) / S2 * 2 - 1; if (nx * nx + ny * ny > 0.8) keep[k] = 0; }   // 頭のふち（輪郭線・耳の根もと）は使わない
  for (let k = 0; k < S2 * S2; k++) a[k * 4 + 3] = keep[k] ? 255 : 0;
  x.putImageData(d, 0, 0);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { t, cv };
}
// ---------- いちばん多い色（肌の色を絵から取る） ----------
function domColor24(im, box){ const fw = im.width / 17, cv = document.createElement("canvas"); cv.width = 32; cv.height = 32; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  x.drawImage(im, box[0] * fw, box[1] * im.height, (box[2] - box[0]) * fw, (box[3] - box[1]) * im.height, 0, 0, 32, 32); const a = x.getImageData(0, 0, 32, 32).data, H = {};
  for (let k = 0; k < a.length; k += 4) { if (a[k + 3] < 200) continue; const lv = (a[k] + a[k + 1] + a[k + 2]) / 765; if (lv < 0.3 || lv > 0.75) continue; const q = (a[k] >> 4) + "," + (a[k + 1] >> 4) + "," + (a[k + 2] >> 4); H[q] = (H[q] || 0) + 1; }
  const best = Object.entries(H).sort((p, q) => q[1] - p[1])[0]; if (!best) return [0.5, 0.6, 0.3]; return best[0].split(",").map(v => (+v * 16 + 8) / 255); }
// ---------- ゴブリン型（人型）の粘土の体 ----------
function clayBiped24(gl, sp, skin, cloth, accent){
  const parts = {}, mk = (k, G, piv, par = "root", at = [0, 0, 0]) => { parts[k] = { m: cbuf24(gl, G), piv, par, at }; };
  const ear = /goblin|sapper|shaman|webgoblin|kobold/.test(sp), horns = /imp|ifrit|underlord|vampire|count/.test(sp);
  const claw = [0.9, 0.86, 0.74];
  // 頭：まるく、首なしで胴にのる。顔の絵は正面のまん中に小さめに貼る
  const head = CG().ell([0, 0.25, 0.04], [0.33, 0.3, 0.3], skin, 30, 1.32);
  head.ell([0, 0.16, 0.3], [0.07, 0.055, 0.05], shade24(skin, 1.04), 12);   // 鼻
  if (ear) { head.horn([-0.26, 0.3, -0.01], [-0.66, 0.42, -0.12], 0.12, 0.35, skin); head.horn([0.26, 0.3, -0.01], [0.66, 0.42, -0.12], 0.12, 0.35, skin); }
  if (horns) { head.horn([-0.15, 0.48, 0], [-0.22, 0.74, -0.04], 0.055, 1, accent); head.horn([0.15, 0.48, 0], [0.22, 0.74, -0.04], 0.055, 1, accent); }
  mk("head", head, [0, 0, 0], "body", [0, 0.3, 0.05]);
  // 胴：ずんぐり。腰布は茶色のギザギザ
  const body = CG().ell([0, 0.16, 0], [0.22, 0.2, 0.18], skin, 20).ell([0, 0.06, 0.02], [0.2, 0.12, 0.17], shade24(skin, 0.96), 16).skirt([0, 0.07, 0], [0.235, 0, 0.205], 0.15, cloth, 11);
  mk("body", body, [0, 0, 0], "root", [0, 0.3, 0]);
  // 腕：太め、手は大きく、つめ3本
  const arm = s => { const g = CG().tube([0, 0, 0], [s * 0.08, -0.24, 0.06], 0.08, 0.07, skin).ell([s * 0.09, -0.29, 0.08], [0.1, 0.09, 0.1], skin, 14);
    [-1, 0, 1].forEach(f => g.horn([s * 0.09 + f * 0.045, -0.34, 0.12], [s * 0.09 + f * 0.06, -0.43, 0.17], 0.028, 1, claw, 8)); return g; };
  mk("armL", arm(-1), [0, 0, 0], "body", [-0.21, 0.25, 0.02]); mk("armR", arm(1), [0, 0, 0], "body", [0.21, 0.25, 0.02]);
  // 足：がに股でひざを曲げる（もも→すね）、足は大きめ
  const leg = s => { const k = [s * 0.1, -0.13, 0.07]; const g = CG().tube([0, 0, 0], k, 0.09, 0.075, skin).tube(k, [s * 0.11, -0.25, 0.0], 0.075, 0.07, skin).ell([s * 0.12, -0.27, 0.06], [0.11, 0.05, 0.14], skin, 12);
    [-1, 0, 1].forEach(f => g.horn([s * 0.12 + f * 0.05, -0.28, 0.17], [s * 0.12 + f * 0.065, -0.3, 0.24], 0.026, 1, claw, 8)); return g; };
  mk("legL", leg(-1), [0, 0, 0], "root", [-0.1, 0.28, 0]); mk("legR", leg(1), [0, 0, 0], "root", [0.1, 0.28, 0]);
  return parts;
}
function clayTool24(gl, k){
  const g = CG();
  if (k === "knife") { g.box([0, 0, 0], [0.025, 0.06, 0.025], [0.35, 0.22, 0.12]).box([0, 0.16, 0], [0.012, 0.11, 0.035], [0.78, 0.8, 0.86]).box([0, 0.24, 0.01], [0.014, 0.03, 0.03], [0.75, 0.12, 0.12]); }
  if (k === "pick") { g.tube([0, -0.15, 0], [0, 0.55, 0], 0.022, 0.022, [0.45, 0.3, 0.16], 8); g.horn([0, 0.55, 0], [0, 0.6, 0.28], 0.04, 1, [0.62, 0.64, 0.7]); g.horn([0, 0.55, 0], [0, 0.58, -0.22], 0.035, 1, [0.62, 0.64, 0.7]); }
  return cbuf24(gl, g);
}
// ---------- ポーズ ----------
function clayPose24(ch, base, t, mode){
  const P = ch.parts, R = {}, M = {}; const s = Math.sin, bob = s(t * 2 * Math.PI / 1.6);
  let rootY = 0.0, sq = 1;
  if (mode === "idle") { rootY = bob * 0.012; sq = 1 + bob * 0.015; R.body = [0.16, s(t * 1.3) * 0.05, 0]; R.head = [-0.14 + s(t * 2.1) * 0.03, s(t * 0.9) * 0.12, s(t * 1.7) * 0.04];
    R.armL = [-0.25 + bob * 0.08, 0, -0.35]; R.armR = [-0.55 + bob * 0.06, 0, 0.3]; R.legL = [0, 0, -0.18]; R.legR = [0, 0, 0.18]; ch.tool = "knife"; }
  if (mode === "mine") { const c = (t % 1.1) / 1.1, e = c < 0.55 ? Math.pow(c / 0.55, 1.6) : 1 - Math.pow(Math.min(1, (c - 0.55) / 0.13), 0.6), sw = -3.0 * e + 0.5 * (1 - e);
    R.armL = [sw, 0, 0.15]; R.armR = [sw, 0, -0.15]; R.body = [c > 0.6 && c < 0.8 ? 0.28 : 0.05 - e * 0.12, 0, 0]; R.head = [c > 0.6 && c < 0.8 ? 0.15 : -0.1 * e, 0, 0];
    rootY = c > 0.6 && c < 0.75 ? -0.02 : e * 0.01; R.legL = [0, 0, -0.22]; R.legR = [0, 0, 0.22]; ch.tool = "pick"; }
  const order = ["body", "head", "armL", "armR", "legL", "legR"];
  const root = VM.mul(base, VM.mul(VM.tr(0, rootY, 0), VM.sc(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))));
  order.forEach(k => { const p = P[k]; if (!p) return; const r = R[k] || [0, 0, 0], par = p.par === "root" ? root : M[p.par];
    let L = VM.tr(p.at[0], p.at[1], p.at[2]); L = VM.mul(L, VM.ry(r[1])); L = VM.mul(L, VM.rx(r[0])); L = VM.mul(L, VM.rz(r[2])); M[k] = VM.mul(par, L); });
  return M;
}
// ---------- 1体だけ見る（形を確かめる） ----------
async function clayView24(canvas, sp, yawDeg = 20, mode = "idle", t = 0, opt = {}){
  const gl = canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true }); const P = cprog24(gl);
  const im = await spriteImg24(sp, 0), D = MON[sp] || {}, pal = D.pal || {};
  const bb = im ? sprBox24(im) : [0.25, 0.5, 0.75, 1], bw = bb[2] - bb[0], bh = bb[3] - bb[1], cx = (bb[0] + bb[2]) / 2;
  const hb = opt.box || [cx - bw * 0.25, bb[1], cx + bw * 0.25, bb[1] + bh * 0.5];
  const sk0 = im ? domColor24(im, hb) : hx24(pal.a), gy = (sk0[0] + sk0[1] + sk0[2]) / 3, skin = shade24(sk0.map(v => v * 0.8 + gy * 0.2), 0.85);
  let cloth = im ? domColor24(im, [cx - bw * 0.15, bb[1] + bh * 0.6, cx + bw * 0.15, bb[1] + bh * 0.74]) : hx24(pal.b); { const hu = c => { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn || 1e-4; return mx === c[0] ? 60 * (((c[1] - c[2]) / d) % 6) : mx === c[1] ? 60 * ((c[2] - c[0]) / d + 2) : 60 * ((c[0] - c[1]) / d + 4); }; const dh = Math.abs(((hu(cloth) - hu(sk0)) % 360 + 540) % 360 - 180); if (dh < 40) cloth = [0.42, 0.28, 0.17]; }
  const parts = clayBiped24(gl, sp, skin, cloth, hx24(pal.c)); const tex = im ? faceTex24(gl, im, hb, skin, opt.tol || 0.16) : null;
  const ch = { parts, tool: null }, tools = { knife: clayTool24(gl, "knife"), pick: clayTool24(gl, "pick") };
  const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h); gl.clearColor(0.17, 0.13, 0.12, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
  gl.useProgram(P.p); const yaw = yawDeg * Math.PI / 180, e = [Math.sin(yaw) * 3.4, 1.35, Math.cos(yaw) * 3.4], VP = VM.mul(VM.persp(0.5, w / h, 0.1, 30), VM.look(e, [0, 0.6, 0], [0, 1, 0]));
  gl.uniformMatrix4fv(P.U.VP, false, VP); gl.uniform3fv(P.U.eye, e); gl.uniform3fv(P.U.key, [-0.5, 1.0, 0.8]); gl.uniform3fv(P.U.Lp, [2, 2, 2, -2, 1.5, -1, 0, 3, -2]); gl.uniform3fv(P.U.Lc, [0.3, 0.25, 0.2, 0.15, 0.18, 0.25, 0.2, 0.2, 0.25]);
  if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.uniform1i(P.U.tex, 0); }
  const M = clayPose24(ch, VM.id(), t, mode);
  const draw = (m, MM, ink = 0, outline = 0) => { gl.uniformMatrix4fv(P.U.M, false, MM); gl.uniform1f(P.U.ink, ink);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(P.a.p); gl.vertexAttribPointer(P.a.p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(P.a.n); gl.vertexAttribPointer(P.a.n, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.u); gl.enableVertexAttribArray(P.a.u); gl.vertexAttribPointer(P.a.u, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.c); gl.enableVertexAttribArray(P.a.c); gl.vertexAttribPointer(P.a.c, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.cnt, gl.UNSIGNED_SHORT, 0); };
  Object.entries(parts).forEach(([k, p]) => draw(p.m, M[k]));
  if (ch.tool && M.armR) { const hand = VM.mul(M.armR, VM.tr(0.09, -0.31, 0.1)); draw(tools[ch.tool], ch.tool === "pick" ? VM.mul(VM.mul(M.armR, VM.tr(0, -0.31, 0.1)), VM.mul(VM.tr(-0.09, 0, 0), VM.rx(Math.PI / 2))) : VM.mul(hand, VM.rx(0.6))); }
  return tex ? tex.cv.toDataURL() : null;
}

// 1コマ目の中で絵がある範囲（0〜1）
function sprBox24(im){ const fw = im.width / 17, cv = document.createElement("canvas"); cv.width = fw; cv.height = im.height; const x = cv.getContext("2d"); x.drawImage(im, 0, 0, fw, im.height, 0, 0, fw, im.height);
  const a = x.getImageData(0, 0, fw, im.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < im.height; y++) for (let k = 0; k < fw; k++) if (a[(y * fw + k) * 4 + 3] > 128) { x0 = Math.min(x0, k); x1 = Math.max(x1, k); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0 / fw, y0 / im.height, (x1 + 1) / fw, (y1 + 1) / im.height]; }
