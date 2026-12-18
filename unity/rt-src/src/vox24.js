// ================= のぞく画面の本物の3D：ボクセル（小さな立方体）で部屋・施設・魔物を組み立て、WebGLで描く =================
// 魔物は「頭・胴・腕・足・しっぽ・羽」の部品を関節でつないだ人形。関節を回して、掘る・打つ・寝る・見張る…をさせる
// ---------- 行列 ----------
const VM = {
  id: () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  tr(x, y, z) { const m = VM.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  sc(x, y, z) { const m = VM.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
  rx(a) { const m = VM.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  ry(a) { const m = VM.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  rz(a) { const m = VM.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
  persp(f, asp, n, fa) { const t = 1 / Math.tan(f / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (fa + n) / (n - fa); m[11] = -1; m[14] = 2 * fa * n / (n - fa); return m; },
  look(e, c, u) { const z = VN([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = VN(VX(u, z)), y = VX(z, x), m = VM.id();
    m[0] = x[0]; m[4] = x[1]; m[8] = x[2]; m[1] = y[0]; m[5] = y[1]; m[9] = y[2]; m[2] = z[0]; m[6] = z[1]; m[10] = z[2];
    m[12] = -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]); m[13] = -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]); m[14] = -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]); return m; },
  ap(m, p) { const x = p[0], y = p[1], z = p[2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; },
};
const VN = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const VX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const VS = 0.068;   // ボクセル1つの大きさ（床1マス=1）
// ---------- 色 ----------
const hx24 = h => { h = (h || "#888").replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };
const shade24 = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
const mix24 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// ---------- ボクセルの箱（部品ひとつ） ----------
function VG(){ const g = new Map(); const o = {
  set(x, y, z, c, e = 0) { g.set(x + "," + y + "," + z, [c, e]); return o; },
  box(x, y, z, w, h, d, c, e = 0, jit = 0.06) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) o.set(x + i, y + j, z + k, jit ? shade24(c, 1 + (hash24(x + i, y + j, z + k) - 0.5) * jit * 2) : c, e); return o; },
  ell(cx, cy, cz, rx, ry, rz, c, e = 0, jit = 0.06) { for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) { const d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 + ((z + .5 - cz) / rz) ** 2; if (d <= 1) o.set(x, y, z, shade24(c, 1 + (hash24(x, y, z) - 0.5) * jit * 2 - (y < cy ? 0.08 : 0)), e); } return o; },
  del(x, y, z) { g.delete(x + "," + y + "," + z); return o; },
  map: g };
  return o; }
const hash24 = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h & 0xffff) / 0xffff; };
// 面を作る（となりが空の面だけ）。pivot はボクセル座標で、その点が部品の原点になる
const FACES24 = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], 0.86], [[-1, 0, 0], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], 0.8], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.0], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.55], [[0, 0, 1], [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], 0.92], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], 0.75]];
function mesh24(gl, G, pivot = [0, 0, 0], vs = VS){
  const P = [], Nn = [], C = [], I = []; let n = 0; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  G.map.forEach(([c, e], k) => { const [x, y, z] = k.split(",").map(Number);
    FACES24.forEach(([d, q, sh]) => { if (G.map.has((x + d[0]) + "," + (y + d[1]) + "," + (z + d[2]))) return;
      q.forEach(v => { P.push((x + v[0] - pivot[0]) * vs, (y + v[1] - pivot[1]) * vs, (z + v[2] - pivot[2]) * vs); Nn.push(d[0], d[1], d[2]); C.push(c[0] * sh, c[1] * sh, c[2] * sh, e); });
      I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }); });
  for (let k = 0; k < P.length; k += 3) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[k + a]); hi[a] = Math.max(hi[a], P[k + a]); }
  const b = vbuf24(gl, P, Nn, C, I); b.ctr = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]; b.ext = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]]; return b;
}
function vbuf24(gl, P, Nn, C, I){
  const mk = (t, a) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, a, gl.STATIC_DRAW); return b; };
  return { p: mk(gl.ARRAY_BUFFER, new Float32Array(P)), n: mk(gl.ARRAY_BUFFER, new Float32Array(Nn)), c: mk(gl.ARRAY_BUFFER, new Float32Array(C)), i: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)), cnt: I.length };
}
// ---------- シェーダー：たいまつの点光源4つ＋上からのうす明かり＋霧 ----------
const VSH24 = `attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 M;uniform mat4 VP;varying vec3 wp;varying vec3 wn;varying vec4 vc;
void main(){vec4 w=M*vec4(p,1.0);wp=w.xyz;wn=normalize(mat3(M)*n);vc=c;gl_Position=VP*w;}`;
const FSH24 = `precision mediump float;varying vec3 wp;varying vec3 wn;varying vec4 vc;uniform vec3 Lp[4];uniform vec3 Lc[4];uniform vec3 amb;uniform vec4 tint;uniform vec3 eye;
void main(){vec3 col=vc.rgb*tint.rgb;vec3 l=amb*(0.6+0.4*max(wn.y,0.0))+vec3(0.42,0.38,0.36)*max(dot(wn,normalize(vec3(0.25,1.0,0.75))),0.0);
for(int i=0;i<4;i++){vec3 d=Lp[i]-wp;float r=length(d);float k=max(dot(wn,d/r),0.0)*0.85+0.15;l+=Lc[i]*k/(1.0+r*r*0.09);}
vec3 o=mix(col*l,col*1.25,vc.a);float f=clamp((length(eye-wp)-9.0)/14.0,0.0,0.75);o=mix(o,vec3(0.05,0.035,0.03),f);gl_FragColor=vec4(o,tint.a);}`;
function prog24(gl){
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VSH24)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FSH24)); gl.linkProgram(p);
  const U = {}; ["M", "VP", "amb", "tint", "eye"].forEach(k => U[k] = gl.getUniformLocation(p, k)); U.Lp = gl.getUniformLocation(p, "Lp"); U.Lc = gl.getUniformLocation(p, "Lc");
  return { p, U, a: { p: gl.getAttribLocation(p, "p"), n: gl.getAttribLocation(p, "n"), c: gl.getAttribLocation(p, "c") } };
}
// ---------- 魔物の体の作り方（種族から体つきを決める） ----------
function plan24(sp){
  if (/slime|gemeater/.test(sp)) return sp === "slimeknight" ? "biped" : "blob";
  if (/mimic|vaultkeeper|hauntchest/.test(sp)) return "chest";
  if (/spider/.test(sp)) return "spider";
  if (/bat$|eyebat/.test(sp)) return "bat";
  if (/ghost|wraith|sporewraith/.test(sp)) return "ghost";
  if (/^eye$|stoneeye/.test(sp)) return "eye";
  if (/wolf|rat|salamander|chimera|jackal|dragon/.test(sp) && sp !== "wolfrider") return "quad";
  return "biped";
}
// 部品：{ g: ボクセル, pv: 関節の位置（ボクセル）, at: 親の中での位置（ボクセル）, kids }
function body24(sp){
  const D = MON[sp] || {}, P = D.pal || {}, A = hx24(P.a), B = hx24(P.b), C = hx24(P.c), plan = plan24(sp), parts = {};
  const big = /orc|golem|troll|ogre|underlord|berserker|dragon|chimera/.test(sp) ? 1.25 : /rat|kobold|imp|goblin|sapper/.test(sp) ? 0.9 : 1;
  const eyeC = /undead|skeleton|lich|bone|ghoul/.test((D.fam || "") + sp) ? hx24("#5af0ff") : hx24("#ff4a3a");
  const add = (k, g, pv, at, par = "root") => { parts[k] = { g, pv, at, par }; };
  const eyes = (g, x0, y, z, gap = 3) => { g.set(x0, y, z, [1, 1, 1], 0.6).set(x0 + gap, y, z, [1, 1, 1], 0.6).set(x0, y, z + 0, eyeC, 0.9); g.set(x0 + gap, y, z, eyeC, 0.9); return g; };
  if (plan === "biped") {
    const skel = /skeleton|bone|emberskel|lich/.test(sp), shroom = /myconid|fungus|spore/.test(sp);
    const torso = VG(); if (skel) { torso.box(0, 0, 1, 6, 7, 2, A).box(1, 1, 0, 4, 5, 1, shade24(A, .7)); for (let y = 1; y < 7; y += 2) torso.box(0, y, 0, 6, 1, 1, A); }
    else torso.ell(3, 3.5, 2, 3.4, 4, 2.4, A).box(0, 0, 0, 6, 2, 4, B);
    if (/orc|berserker|minerorc|troll|ogre/.test(sp)) torso.box(-1, 5, 0, 8, 2, 4, shade24(C, .9));
    add("body", torso, [3, 0, 2], [0, 9, 0]);
    const head = VG();
    if (shroom) { head.ell(3.5, 2, 2.5, 3, 2.4, 2.5, B).ell(3.5, 5.5, 2.5, 6, 3, 5.5, A); for (let k = 0; k < 6; k++) head.set(Math.round(1 + hash24(k, 1, 2) * 5), 8, Math.round(hash24(k, 3, 1) * 5), [1, 1, 1]); eyes(head, 2, 2, 5); }
    else if (skel) { head.box(0, 0, 0, 7, 6, 6, A).box(1, -1, 1, 5, 1, 4, A).del(1, 3, 5).del(4, 3, 5); head.set(1, 3, 5, eyeC, 1).set(4, 3, 5, eyeC, 1); }
    else { head.ell(3.5, 3, 3, 3.6, 3.4, 3.4, A); eyes(head, 2, 3, 6, 3); head.box(2, 1, 6, 3, 1, 1, shade24(B, .8));
      if (/goblin|sapper|shaman|webgoblin/.test(sp)) { head.box(-3, 3, 2, 3, 2, 1, A).box(7, 3, 2, 3, 2, 1, A); }
      if (/imp|ifrit|underlord|vampire|count/.test(sp)) { head.box(1, 7, 2, 1, 2, 1, C).box(5, 7, 2, 1, 2, 1, C); }
      if (/kobold|jackal/.test(sp)) { head.box(2, 1, 6, 3, 2, 2, shade24(A, .9)).box(1, 6, 2, 1, 2, 1, A).box(5, 6, 2, 1, 2, 1, A); }
      if (/orc|troll|ogre|berserker/.test(sp)) { head.set(2, 0, 6, [1, 1, .9]).set(4, 0, 6, [1, 1, .9]); }
      if (/golem|gargoyle/.test(sp)) head.box(0, 5, 0, 7, 2, 7, B);
      if (/knight/.test(sp)) head.box(0, 3, 0, 7, 4, 7, hx24("#c0c8d8")).box(1, 3, 6, 5, 1, 1, [.1, .1, .15]); }
    add("head", head, [3.5, 0, 3], [0, 8, 0], "body");
    const arm = () => VG().box(0, 0, 0, 2, 6, 2, skel ? A : shade24(A, .95)).box(0, -1, 0, 2, 1, 2, shade24(B, 1));
    add("armL", arm(), [1, 6, 1], [-4, 6, 0], "body"); add("armR", arm(), [1, 6, 1], [4, 6, 0], "body");
    const leg = () => VG().box(0, 0, 0, 2, 5, 2, B).box(0, 0, 0, 2, 1, 3, shade24(B, .7));
    add("legL", leg(), [1, 5, 1], [-1.5, 0, 0], "body"); add("legR", leg(), [1, 5, 1], [1.5, 0, 0], "body");
    if (/imp|gargoyle|ifrit|vampire|count|underlord/.test(sp)) { const w = s => VG().box(0, 0, 0, 5, 4, 1, B).box(s > 0 ? 0 : 3, 4, 0, 2, 2, 1, B).box(1, -2, 0, 3, 2, 1, shade24(B, .8)); add("wingL", w(-1), [5, 2, 0], [-3, 6, -2], "body"); add("wingR", w(1), [0, 2, 0], [3, 6, -2], "body"); }
    if (/imp|kobold|ifrit/.test(sp)) add("tail", VG().box(0, 0, 0, 1, 1, 5, B).box(-1, 0, 4, 3, 2, 1, C), [0.5, 0.5, 0], [0, 2, -2], "body");
    parts.root = { y: 0, scale: big };
  } else if (plan === "blob") {
    const g = VG().ell(5, 4.5, 5, 5.2, 4.6, 5.2, A, 0.05).ell(5, 1, 5, 5.6, 1.4, 5.6, B); eyes(g, 3, 5, 10, 4); g.box(4, 3, 10, 3, 1, 1, shade24(B, .6));
    if (/knight/.test(sp)) g.box(2, 9, 2, 7, 2, 7, hx24("#c0c8d8")); if (/gemeater/.test(sp)) g.box(4, 9, 4, 2, 2, 2, C, 0.8);
    add("body", g, [5, 0, 5], [0, 0, 0]); parts.root = { scale: big };
  } else if (plan === "chest") {
    const bx = VG().box(0, 0, 0, 10, 6, 8, A).box(0, 5, 0, 10, 1, 8, C).box(4, 3, 8, 2, 2, 1, C, 0.5);
    const lid = VG().box(0, 0, 0, 10, 3, 8, A).box(0, 0, 0, 10, 1, 8, C); for (let x = 1; x < 10; x += 2) lid.set(x, -1, 7, [1, 1, .95]);
    eyes(bx, 3, 4, 8, 4); add("body", bx, [5, 0, 4], [0, 0, 0]); add("head", lid, [5, 0, 0], [0, 6, -4], "body"); parts.root = {};
  } else if (plan === "quad" || plan === "spider") {
    const sp8 = plan === "spider", g = sp8 ? VG().ell(4, 3, 5, 4, 3, 5, A).ell(4, 4, 0, 3, 2.5, 3, B) : VG().ell(4, 3, 6, 3.5, 3, 7, A).ell(4, 1.5, 6, 3, 1.5, 6, B);
    add("body", g, [4, 0, 6], [0, sp8 ? 3 : 5, 0]);
    const h = VG(); if (sp8) { h.ell(3, 2, 2, 3, 2.5, 2.5, A); for (let k = 0; k < 4; k++) h.set(1 + k, 3, 4, eyeC, 1); }
    else { h.ell(3, 3, 3, 3.2, 3, 3.4, A).box(1.5, 1, 6, 3, 2, 3, shade24(A, .9)).box(2, 2, 9, 2, 1, 1, [.1, .08, .08]); eyes(h, 1, 4, 6, 4);
      if (/wolf|jackal|chimera/.test(sp)) h.box(0, 6, 1, 1, 2, 1, A).box(5, 6, 1, 1, 2, 1, A); if (/rat/.test(sp)) h.box(-1, 5, 2, 2, 2, 1, C).box(5, 5, 2, 2, 2, 1, C); if (/dragon|salamander/.test(sp)) h.box(1, 6, 0, 1, 2, 1, C).box(4, 6, 0, 1, 2, 1, C); }
    add("head", h, [3, 0, 0], [0, sp8 ? 1 : 3, sp8 ? 6 : 11], "body");
    const lg = () => VG().box(0, 0, 0, 2, sp8 ? 1 : 5, 2, sp8 ? A : B);
    if (sp8) for (let k = 0; k < 4; k++) { add("lgL" + k, VG().box(0, 0, 0, 6, 1, 1, B).box(-1, -3, 0, 1, 4, 1, B), [6, 0, 0.5], [-3, 3, 2 + k * 2], "body"); add("lgR" + k, VG().box(0, 0, 0, 6, 1, 1, B).box(6, -3, 0, 1, 4, 1, B), [0, 0, 0.5], [3, 3, 2 + k * 2], "body"); }
    else { add("legL", lg(), [1, 5, 1], [-2.5, 0, 4], "body"); add("legR", lg(), [1, 5, 1], [2.5, 0, 4], "body"); add("armL", lg(), [1, 5, 1], [-2.5, 0, -4], "body"); add("armR", lg(), [1, 5, 1], [2.5, 0, -4], "body");
      add("tail", VG().box(0, 0, 0, 2, 2, 6, B).box(0, 0, 5, 2, 2, 2, /salamander|dragon/.test(sp) ? C : B, /salamander|dragon/.test(sp) ? 0.7 : 0), [1, 1, 6], [0, 4, -6], "body");
      if (/dragon|chimera/.test(sp)) { const w = () => VG().box(0, 0, 0, 7, 1, 6, B).box(0, 1, 0, 1, 1, 6, C); add("wingL", w(), [7, 0, 3], [-3, 6, 0], "body"); add("wingR", w(), [0, 0, 3], [3, 6, 0], "body"); } }
    parts.root = { scale: big * (sp8 ? 0.95 : 0.85) };
  } else if (plan === "bat") {
    const g = VG().ell(3, 3, 3, 3, 3.2, 3, A); eyes(g, 1, 4, 6, 3); g.box(0, 6, 2, 1, 2, 1, A).box(5, 6, 2, 1, 2, 1, A);
    add("body", g, [3, 0, 3], [0, 14, 0]);
    const w = () => VG().box(0, 0, 0, 8, 1, 4, B).box(0, -1, 1, 7, 1, 2, shade24(B, .8));
    add("wingL", w(), [8, 0, 2], [-3, 4, 0], "body"); add("wingR", w(), [0, 0, 2], [3, 4, 0], "body"); parts.root = { fly: 1 };
  } else if (plan === "ghost") {
    const g = VG().ell(4, 6, 4, 4.5, 6, 4.5, A); for (let x = 0; x < 9; x += 2) g.del(x, 0, 8).del(x, 0, 0); eyes(g, 2, 8, 8, 4); g.box(3, 5, 8, 3, 2, 1, [.08, .06, .1]);
    add("body", g, [4, 0, 4], [0, 4, 0]); add("armL", VG().box(0, 0, 0, 2, 4, 2, A), [1, 4, 1], [-4, 7, 0], "body"); add("armR", VG().box(0, 0, 0, 2, 4, 2, A), [1, 4, 1], [4, 7, 0], "body"); parts.root = { fly: 1, alpha: 0.82 };
  } else {   // 目玉
    const g = VG().ell(5, 5, 5, 5, 5, 5, A); g.ell(5, 5, 9.5, 2.6, 2.6, 1, [1, 1, 1], 0.3).set(5, 5, 10, [.05, .05, .05]).set(4, 5, 10, eyeC, 1);
    for (let k = 0; k < 4; k++) g.box(1 + k * 2, -3, 3, 1, 3, 1, B);
    add("body", g, [5, 0, 5], [0, 8, 0]); parts.root = { fly: 1 };
  }
  return { plan, parts, eyeC };
}
// ---------- 施設・道具・罠の形 ----------
const WOOD24 = hx24("#8a5a30"), WOODD24 = hx24("#5a3a1e"), IRON24 = hx24("#8a92a6"), STONE24 = hx24("#7a7480"), STRAW24 = hx24("#d8b860");
function fac24(k, R){
  const g = VG(), cr = { soil: "#7ae0ff", damp: "#7affd0", tomb: "#c08aff", lava: "#ff8a3a", fungal: "#ff7ad8", crystal: "#9ad0ff" };
  if (k === "mine") { g.ell(10, 7, 8, 10, 8, 7.5, STONE24, 0, .12); [[4, 12, 6, 3, 6], [12, 13, 7, 2, 7], [16, 9, 9, 2, 5], [8, 10, 13, 2, 4], [14, 6, 13, 2, 3]].forEach(([x, y, z, w, h], n) => { const c = hx24(n % 2 ? "#c08aff" : "#7ae0ff"); for (let j = 0; j < h; j++) g.box(x, y + j, z, Math.max(1, w - (j >> 1)), 1, Math.max(1, w - (j >> 1)), mix24(c, [1, 1, 1], j / h * .5), 0.75, 0); });
    g.box(19, 0, 2, 7, 4, 5, WOODD24).box(19, 3, 2, 7, 1, 5, WOOD24).box(20, 4, 3, 2, 1, 2, hx24("#7ae0ff"), .8).box(23, 4, 3, 1, 1, 1, hx24("#c08aff"), .8); g.box(18, -1, 2, 1, 1, 1, IRON24).box(26, -1, 6, 1, 1, 1, IRON24); return { g, pv: [10, 0, 8], h: 1.3, glow: hx24("#7ae0ff") }; }
  if (k === "train") { g.box(6, 0, 4, 2, 22, 2, WOOD24).ell(7, 16, 5, 4, 5, 3, STRAW24).ell(7, 23, 5, 2.8, 2.8, 2.8, STRAW24).box(0, 16, 4, 14, 2, 2, WOOD24).box(5, 0, 1, 6, 1, 8, WOODD24);
    g.box(5, 16, 7, 4, 1, 1, hx24("#a03a2a")); g.box(14, 0, 0, 1, 16, 1, WOODD24).box(20, 0, 0, 1, 16, 1, WOODD24).box(14, 14, 0, 7, 1, 1, WOODD24); for (let x = 15; x < 20; x += 2) g.box(x, 4, 1, 1, 12, 1, IRON24).box(x, 15, 1, 1, 2, 1, hx24("#d0d8e8"));
    return { g, pv: [7, 0, 5], h: 1.7, dummy: 1 }; }
  if (k === "bed") { g.box(0, 0, 0, 14, 2, 22, WOODD24).box(1, 2, 1, 12, 2, 20, STRAW24).box(1, 4, 8, 12, 1, 13, hx24("#8a2a4a")).box(2, 4, 2, 10, 2, 5, hx24("#e8e0d0")); return { g, pv: [7, 0, 11], h: .45, bed: 1 }; }
  if (k === "watch") { [[0, 0], [12, 0], [0, 12], [12, 12]].forEach(([x, z]) => g.box(x, 0, z, 2, 26, 2, WOOD24)); g.box(-1, 26, -1, 16, 2, 16, WOODD24); for (let y = 2; y < 26; y += 4) g.box(13, y, 6, 1, 1, 3, WOOD24); g.box(-1, 28, -1, 16, 3, 1, WOOD24).box(-1, 28, 14, 16, 3, 1, WOOD24).box(-1, 28, -1, 1, 3, 16, WOOD24);
    return { g, pv: [7, 0, 7], h: 2.2, top: 28 * 0.07 }; }
  if (k === "snipe") { g.ell(6, 14, 2, 6, 6, 1.2, [.95, .9, .85]).ell(6, 14, 2.6, 4, 4, 1, hx24("#c03a2a")).ell(6, 14, 3, 2, 2, 1, [.95, .9, .85]).box(5, 0, 1, 2, 9, 2, WOODD24).box(14, 0, 0, 1, 14, 1, WOOD24).box(14, 5, 1, 1, 1, 6, WOOD24); for (let y = 2; y < 13; y += 3) g.box(15, y, 1, 3, 1, 1, hx24("#d8c8a0"));
    return { g, pv: [6, 0, 2], h: 1.4, target: [6 * .07, 14 * .07, 3 * .07] }; }
  if (k === "cook") { g.box(2, 0, 2, 10, 2, 10, STONE24).box(4, 2, 4, 6, 2, 6, hx24("#ff7a2a"), .95).ell(7, 7, 7, 5, 4, 5, hx24("#2a2a30")).box(4, 9, 4, 6, 1, 6, hx24("#7a5a2a")); g.box(0, 0, 6, 14, 1, 1, WOODD24).box(0, 0, 8, 14, 1, 1, WOODD24); return { g, pv: [7, 0, 7], h: .8, fire: [7 * .07, 3 * .07, 7 * .07] }; }
  if (k === "trapw") { g.box(0, 8, 0, 18, 2, 10, WOOD24).box(1, 0, 1, 2, 8, 2, WOODD24).box(15, 0, 1, 2, 8, 2, WOODD24).box(1, 0, 7, 2, 8, 2, WOODD24).box(15, 0, 7, 2, 8, 2, WOODD24).box(3, 10, 3, 4, 2, 2, IRON24).box(10, 10, 2, 5, 1, 5, hx24("#c0a070"));
    for (let k2 = 0; k2 < 4; k2++) g.box(9 + k2, 10, 6, 1, 3, 1, IRON24); return { g, pv: [9, 0, 5], h: .8 }; }
  if (k === "nest") { for (let a = 0; a < 18; a++) { const t = a / 18 * Math.PI * 2; g.box(Math.round(8 + Math.cos(t) * 7), 0, Math.round(8 + Math.sin(t) * 7), 2, 3, 2, STRAW24); } g.ell(8, 2, 8, 6, 1, 6, hx24("#a88a40")); [[6, 7], [10, 8], [8, 11]].forEach(([x, z]) => g.ell(x, 4, z, 1.8, 2.4, 1.8, hx24("#f0e8d8"))); return { g, pv: [8, 0, 8], h: .5 }; }
  if (k === "teach") { g.box(0, 6, 0, 16, 10, 1, hx24("#2a3a2a")).box(-1, 5, -1, 18, 1, 2, WOOD24).box(1, 0, 0, 1, 6, 1, WOOD24).box(14, 0, 0, 1, 6, 1, WOOD24); for (let x = 2; x < 14; x += 3) g.box(x, 10 + (x % 2), 1, 2, 1, 1, [.9, .9, .9]); return { g, pv: [8, 0, 0], h: 1.2 }; }
  if (k === "altar") { g.box(0, 0, 0, 14, 7, 8, STONE24).box(-1, 7, -1, 16, 1, 10, hx24("#5a4a60")); [[1, 1], [12, 1], [6, 6]].forEach(([x, z]) => g.box(x, 8, z, 1, 2, 1, [.95, .9, .8]).set(x, 10, z, hx24("#ffcc40"), 1)); return { g, pv: [7, 0, 4], h: .6 }; }
  if (k === "grave") { [[0, 0], [8, 2], [16, 0]].forEach(([x, z]) => g.box(x, 0, z, 6, 10, 2, STONE24).box(x + 1, 10, z, 4, 1, 2, STONE24).box(x + 2, 6, z + 2, 2, 1, 1, [.3, .3, .3])); return { g, pv: [11, 0, 1], h: .8 }; }
  if (k === "door") return null;
  if (k === "throne") { g.box(0, 0, 0, 16, 8, 12, hx24("#6a1a2a")).box(0, 8, 0, 16, 18, 3, hx24("#8a1a2a")).box(-1, 8, 0, 2, 8, 12, hx24("#c8a030")).box(15, 8, 0, 2, 8, 12, hx24("#c8a030")).box(2, 26, 0, 12, 2, 3, hx24("#e0b040"), .3); return { g, pv: [8, 0, 6], h: 1.8 }; }
  return null;
}
function tool24(k){
  const g = VG();
  if (k === "mine") { g.box(0, 0, 0, 1, 9, 1, WOOD24).box(-3, 9, 0, 7, 1, 1, IRON24).box(-4, 8, 0, 1, 1, 1, IRON24).box(4, 8, 0, 1, 1, 1, IRON24); return g; }
  if (k === "train" || k === "") { g.box(0, -2, 0, 1, 3, 1, WOODD24).box(-1, 1, 0, 3, 1, 1, hx24("#c8a030")).box(0, 2, 0, 1, 9, 1, hx24("#d8dee8")); return g; }
  if (k === "snipe") { for (let y = 0; y < 11; y++) g.set(Math.round(Math.sin(y / 10 * Math.PI) * 2), y - 5, 0, WOOD24); for (let y = -5; y <= 5; y++) g.set(0, y, 0, [.9, .9, .8]); return g; }
  if (k === "cook") { g.box(0, 0, 0, 1, 10, 1, WOOD24).box(-1, -2, 0, 3, 2, 1, WOOD24); return g; }
  if (k === "trapw") { g.box(0, 0, 0, 1, 7, 1, WOOD24).box(-2, 7, 0, 5, 2, 2, IRON24); return g; }
  return null;
}
function trapMesh24(k){
  const g = VG();
  if (k === "spike") { g.box(0, 0, 0, 12, 1, 12, STONE24); for (let x = 1; x < 12; x += 3) for (let z = 1; z < 12; z += 3) g.box(x, 1, z, 1, 3, 1, IRON24).set(x, 4, z, [.95, .95, 1]); }
  else if (k === "poison") { g.ell(6, 0.5, 6, 6.5, 1, 6.5, hx24("#4f9a2c"), 0.55); [[3, 4], [8, 7], [5, 9]].forEach(([x, z]) => g.set(x, 1, z, hx24("#b4ff6a"), 0.9)); }
  else if (k === "pit") { g.box(0, 0, 0, 12, 1, 12, STONE24); for (let x = 2; x < 10; x++) for (let z = 2; z < 10; z++) g.set(x, 0, z, [.03, .02, .02]); g.box(2, 1, 4, 8, 1, 1, WOODD24).box(4, 1, 7, 6, 1, 1, WOODD24); }
  else { for (let x = 0; x < 12; x++) for (let z = 0; z < 12; z++) if ((x + z) % 3 === 0 || (x - z + 12) % 3 === 0) g.set(x, 0, z, hx24(((x * z) % 2) ? "#c4a678" : "#9a7c54")); [[0, 0], [11, 0], [0, 11], [11, 11]].forEach(([x, z]) => g.box(x, 0, z, 1, 3, 1, WOODD24)); }
  return g;
}
// ---------- 部屋をまるごと組み立てて描く ----------
const VW24 = 8, VD24 = 6;   // 床の広さ（横・奥）
const THC24 = { soil: ["#6a5440", "#4e3e30", "#7e6a56"], damp: ["#4a5a58", "#34403e", "#6a7a72"], tomb: ["#6a6670", "#4a4650", "#8a8690"], lava: ["#4a2a22", "#2e1a16", "#7a3a22"], fungal: ["#4a3a52", "#30243a", "#6a4a6a"], crystal: ["#3a4a6a", "#26304a", "#5a6a9a"] };
let VX24 = null;   // いま開いている3D
function voxOk24(){ try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch (e) { return false; } }
function Vox24(host, i){
  const cv = document.createElement("canvas"); cv.className = "vx24c"; host.appendChild(cv);
  const ui = document.createElement("div"); ui.className = "vx24ui"; host.appendChild(ui);
  const gl = cv.getContext("webgl", { antialias: true, alpha: false }) || cv.getContext("experimental-webgl"); if (!gl) return null;
  const P = prog24(gl), R = S.path[i], th = themeOf7(S, i), TC = (THC24[th] || THC24.soil).map(hx24), me = { gl, cv, ui, i, objs: [], acts: [], fx: [], t0: performance.now(), alive: true, gain: 0 };
  // 床・壁（0.25の粗いボクセル）
  const fl = VG(); for (let x = 0; x < VW24 * 4; x++) for (let z = 0; z < VD24 * 4; z++) { const tile = ((x >> 2) + (z >> 2)) % 2, grout = x % 4 === 0 || z % 4 === 0; fl.set(x, 0, z, shade24(grout ? shade24(TC[1], 1.15) : TC[0], (tile ? 1.0 : 1.07) * (0.94 + hash24(x >> 2, 0, z >> 2) * 0.1) * (0.97 + hash24(x, 1, z) * 0.06))); }
  me.objs.push({ m: mesh24(gl, fl, [0, 1, 0], 0.25), M: VM.id() });
  const wall = VG(), WH = 13; for (let x = -1; x <= VW24 * 4; x++) for (let y = 0; y < WH; y++) { const dc = VW24 * 2, door = x >= dc - 3 && x <= dc + 2 && y < 9; for (let z = -2; z < 0; z++) if (!door) wall.set(x, y, z, shade24(TC[2], (y + (x + (y % 2) * 2) % 4 === 0 ? 0.7 : 1) * (0.85 + hash24(x, y, z) * 0.2))); }
  for (let z = -2; z < VD24 * 4; z++) for (let y = 0; y < WH; y++) { for (const x of [-2, -1]) wall.set(x, y, z, shade24(TC[2], (z + (y % 2) * 2) % 4 === 0 ? 0.7 : 0.9 + hash24(x, y, z) * 0.15)); for (const x of [VW24 * 4, VW24 * 4 + 1]) wall.set(x, y, z, shade24(TC[2], (z + (y % 2) * 2) % 4 === 0 ? 0.7 : 0.9 + hash24(x, y, z) * 0.15)); }
  for (let x = VW24 * 2 - 4; x <= VW24 * 2 + 3; x++) wall.set(x, 9, -1, shade24(TC[1], .8)); for (let x = VW24 * 2 - 4; x <= VW24 * 2 + 3; x++) for (let z = -8; z < -2; z++) wall.set(x, -1, z, shade24(TC[1], .7 + hash24(x, 0, z) * .2));
  me.wall = { m: mesh24(gl, wall, [0, 0, 0], 0.25), M: VM.id() }; me.objs.push(me.wall);
  // 通路の罠
  trapsOf24(R).forEach((t, k) => me.objs.push({ m: mesh24(gl, trapMesh24(t.k), [6, 0, 6], 0.07), M: VM.mul(VM.tr(VW24 / 2, 0.01, -0.9 - k * 0.95), VM.sc(1, 1, 1)) }));
  // たいまつ
  const torch = VG().box(0, 0, 0, 1, 6, 1, WOOD24).box(-1, 6, -1, 3, 1, 3, IRON24); const flame = VG().ell(1, 1.5, 1, 1.4, 2.2, 1.4, hx24("#ffb030"), 1, 0).ell(1, 1.2, 1, .8, 1.4, .8, hx24("#fff0a0"), 1, 0);
  const tm = mesh24(gl, torch, [0, 0, 0], 0.08), fm = mesh24(gl, flame, [1, 0, 1], 0.08); me.torches = [[VW24 * .22, 1.6, -0.15], [VW24 * .78, 1.6, -0.15], [-0.1, 1.6, VD24 * .6], [VW24 + 0.1, 1.6, VD24 * .6]];
  me.torches.forEach(([x, y, z]) => { me.objs.push({ m: tm, M: VM.tr(x - .04, y, z) }); me.objs.push({ m: fm, M: VM.tr(x, y + .55, z), flame: 1 }); });
  // 施設（施設の区画の真ん中・奥）
  const F = facsOf12(R), n = Math.max(1, F.length); me.facs = {};
  F.forEach((f, k) => { const d = fac24(f, R); if (!d) return; const x = (k + 0.5) / n * VW24, z = 1.7; const o = { m: mesh24(gl, d.g, d.pv, 0.095), M: VM.tr(x, 0, z), x, z, d, k: f, hit: 0 }; if (d.top) d.top *= 0.095 / 0.07; if (d.target) d.target = d.target.map(v => v * 0.095 / 0.07); me.objs.push(o); me.facs[f] = o; });
  if (R.kind === "lord") { const d = fac24("throne"); me.objs.push({ m: mesh24(gl, d.g, d.pv, 0.07), M: VM.tr(VW24 / 2, 0, 1.6) }); }
  // 床の小物（骨・石）
  const deco = VG(); for (let k = 0; k < 14; k++) { const x = Math.floor(hash24(i, k, 1) * 130), z = Math.floor(hash24(i, k, 2) * 100); if (hash24(k, i, 3) < .5) deco.box(x, 0, z, 2, 1, 1, [.85, .82, .72]).set(x + 2, 0, z + 1, [.85, .82, .72]); else deco.box(x, 0, z, 2, 1, 2, shade24(TC[1], 1.1)); }
  me.objs.push({ m: mesh24(gl, deco, [0, 0, 0], 0.075), M: VM.id() });
  // 粒（立方体1つ）
  me.cube = mesh24(gl, VG().set(0, 0, 0, [1, 1, 1]), [.5, .5, .5], 1); me.cubeE = mesh24(gl, VG().set(0, 0, 0, [1, 1, 1], 1), [.5, .5, .5], 1);
  // 影（暗い円盤）
  { const P2 = [0, 0, 0], N2 = [0, 1, 0], C2 = [0, 0, 0, 0], I2 = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2; P2.push(Math.cos(a) * .32, 0, Math.sin(a) * .32); N2.push(0, 1, 0); C2.push(0, 0, 0, 0); if (k) I2.push(0, k, k + 1); } me.shadow = vbuf24(gl, P2, N2, C2, I2); }
  me.P = P; vxActs24(me); return me;
}
// ---------- 魔物：部品の行列を関節の角度から作る ----------
function vxChar24(gl, m){
  const B = body24v2(m.sp), parts = {}, root = B.parts.root || {}, vs = root.vs || VS;
  Object.entries(B.parts).forEach(([k, p]) => { if (k === "root") return; parts[k] = { ...p, m: mesh24(gl, p.g, p.pv, vs) }; });
  return { B, parts, root, rot: {}, tool: null, vs };
}
function vxPose24(ch, base){   // 部品ごとの最終行列
  const out = [], P = ch.parts, M = {}, s = (ch.root.scale || 1);
  const order = ["body", ...Object.keys(P).filter(k => k !== "body")];
  order.forEach(k => { const p = P[k]; if (!p) return; const r = ch.rot[k] || [0, 0, 0];
    const parent = p.par === "root" || !M[p.par] ? VM.mul(base, VM.sc(s, s, s)) : M[p.par];
    const vs = ch.vs || VS; let L = VM.tr(p.at[0] * vs, p.at[1] * vs, p.at[2] * vs); L = VM.mul(L, VM.ry(r[1])); L = VM.mul(L, VM.rx(r[0])); L = VM.mul(L, VM.rz(r[2]));
    M[k] = VM.mul(parent, L); out.push([p.m, M[k]]); });
  if (ch.tool && M.armR) out.push([ch.tool, VM.mul(M.armR, VM.mul(VM.tr(0, -6 * VS, 1 * VS), VM.rx(Math.PI / 2 * (ch.toolTilt || 1))))]);
  return { out, M };
}
// ---------- 住む子の動き ----------
function vxActs24(me){
  const gl = me.gl, i = me.i, res = residents5(S, i), L = pkLayout24(i), used = {};
  me.acts = res.map((m, n) => { const p = peekMon24(m, i), job = p.rest ? "rest" : p.job, ch = vxChar24(gl, m);
    const tk = tool24(job === "rest" ? "x" : job); if (tk && ch.parts.armR) ch.tool = mesh24(gl, tk, [0, 0, 0], VS);
    const fo = me.facs[job]; let x, z;
    if (fo) { const u = used[job] = (used[job] || 0) + 1; const side = u % 2 ? -1 : 1, ring = u > 2 ? 1 : 0; x = fo.x + side * (1.15 + ring * 0.5); z = fo.z + 0.9 + ring * 0.8; }
    else if (m.pk24 && m.pk24.r === i) { x = m.pk24.x / 100 * VW24; z = m.pk24.y / 100 * VD24; }
    else { x = 1.0 + (n * 2.3) % (VW24 - 2); z = VD24 - 1.4 + (n % 2) * 0.7; }
    if (job === "rest" || job === "bed") { const b = me.facs.bed; if (b) { const u = used.bedS = (used.bedS || 0) + 1; x = b.x + (u - 1.5) * 0.6; z = b.z + 0.2; } }
    return { m, ch, job, x, z, x0: x, z0: z, face: 0, ph: 0, t: Math.random() * 3, next: 0, tx: x, tz: z, walk: 0, sw: 0 }; });
}
const VJ24 = { sing: (t, f = 1) => Math.sin(t * Math.PI * 2 * f) };
function vxStep24(me, dt, now){
  me.acts.forEach(A => { const ch = A.ch, r = ch.rot = {}, t = (A.t += dt), fo = me.facs[A.job];
    const lookAt = (x, z) => { A.face = Math.atan2(x - A.x, z - A.z); };
    const walkTo = (x, z, sp = 1.6) => { const dx = x - A.x, dz = z - A.z, d = Math.hypot(dx, dz); if (d < 0.05) { A.walk = 0; return true; } const s = Math.min(d, sp * dt); A.x += dx / d * s; A.z += dz / d * s; A.face = Math.atan2(dx, dz); A.walk += dt; return false; };
    const legs = a => { r.legL = [a, 0, 0]; r.legR = [-a, 0, 0]; r.armL = [-a * .8, 0, 0]; r.armR = [a * .8, 0, 0]; };
    let lift = 0;
    if (A.job === "rest" || A.job === "bed") { // 寝床で横になる。息で胸がふくらむ
      A.lie = 1; lift = 0.5; r.body = [-Math.PI / 2, 0, 0]; if (t > A.next) { A.next = t + 1.6; vxPop24(me, A, "z", "zz"); } }
    else if (A.job === "mine" && fo) {   // 岩へ向いて、つるはしを振りおろす→かけら→3回に1回💎
      lookAt(fo.x, fo.z); const c = (t % 0.9) / 0.9; const sw = c < 0.55 ? -2.6 * (c / 0.55) : -2.6 + 3.3 * Math.min(1, (c - 0.55) / 0.12);
      r.armR = [sw, 0, 0]; r.armL = [sw * 0.6, 0, 0]; r.body = [c > 0.6 && c < 0.75 ? 0.15 : -0.05, 0, 0];
      if (c > 0.66 && A.ph === 0) { A.ph = 1; fo.hit = now; for (let k = 0; k < 4; k++) vxFx24(me, "chip", fo.x + (A.x - fo.x) * .35, 0.9, fo.z + (A.z - fo.z) * .35); A.sw++; if (A.sw % 3 === 0) { vxFx24(me, "gem", fo.x, 1.2, fo.z); setTimeout(() => vxGain24(me), 700); } }
      if (c < 0.3) A.ph = 0; }
    else if ((A.job === "train" || A.job === "teach") && fo) {   // かかしへ踏みこんで斬る
      const c = (t % 1.2) / 1.2, tx = fo.x + (A.x0 < fo.x ? -0.75 : 0.75); if (A.job === "teach") { lookAt(fo.x, fo.z); r.armR = [-1.2 + .3 * VJ24.sing(t, .5), 0, 0]; if (t > A.next) { A.next = t + 2.2; vxPop24(me, A, "そこだ！"); } }
      else { const lunge = c < 0.35 ? c / 0.35 : c < 0.6 ? 1 : 1 - (c - 0.6) / 0.4; A.x = A.x0 + (tx - A.x0) * lunge * 0.6; A.z = A.z0 + (fo.z + 0.5 - A.z0) * lunge * 0.6; lookAt(fo.x, fo.z);
        r.armR = [c < 0.35 ? -2.4 : c < 0.5 ? -2.4 + 3.2 * (c - 0.35) / 0.15 : 0.8, 0, c < 0.5 ? 0.4 : -0.3]; legs(lunge * 0.5);
        if (c > 0.45 && A.ph === 0) { A.ph = 1; fo.hit = now; vxFx24(me, "spark", fo.x, 1.1, fo.z + 0.2); if (Math.random() < 0.4) vxPop24(me, A, "+経験"); } if (c < 0.3) A.ph = 0; } }
    else if (A.job === "watch" && fo) { A.x = fo.x; A.z = fo.z; lift = fo.d.top || 1.9; r.head = [0, Math.sin(t * 0.8) * 1.1, 0]; A.face = Math.PI; if (t > A.next) { A.next = t + 3; vxPop24(me, A, "👀"); } }
    else if (A.job === "snipe" && fo) { lookAt(fo.x, fo.z - 3); const c = (t % 2.2) / 2.2; r.armR = [-1.5, 0, 0]; r.armL = [-1.5 + (c < 0.6 ? c : 0.6) * 0.4, 0.3, 0]; if (c > 0.62 && A.ph === 0) { A.ph = 1; vxFx24(me, "arrow", A.x, 1.0, A.z, fo.x + fo.d.target[0] - .42, fo.d.target[1], fo.z + .3); } if (c < 0.3) A.ph = 0; }
    else if (A.job === "cook" && fo) { lookAt(fo.x, fo.z); r.armR = [-1.3, 0, Math.sin(t * 4) * 0.5]; if (t > A.next) { A.next = t + 0.5; vxFx24(me, "steam", fo.x, 0.9, fo.z); } }
    else if (A.job === "trapw" && fo) { lookAt(fo.x, fo.z); const c = (t % 0.5) / 0.5; r.armR = [c < 0.6 ? -1.8 * c / 0.6 : -1.8 + 2.3 * (c - 0.6) / 0.4, 0, 0]; if (c > 0.95 && A.ph === 0) { A.ph = 1; vxFx24(me, "spark", fo.x, 0.85, fo.z); } if (c < 0.5) A.ph = 0; }
    else if (A.job === "nest" && fo) { lookAt(fo.x, fo.z); lift = Math.abs(Math.sin(t * 3)) * 0.25; if (t > A.next) { A.next = t + 2; vxPop24(me, A, "💕"); } }
    else {   // 構え：見まわり、ときどき素振り
      if (A.walking) { if (walkTo(A.tx, A.tz)) { A.walking = 0; A.next = t + 1.5 + Math.random() * 2; } legs(Math.sin(A.walk * 10) * 0.7); }
      else if (t > A.next) { if (Math.random() < 0.6) { A.tx = Math.max(.8, Math.min(VW24 - .8, A.x0 + (Math.random() - .5) * 3)); A.tz = Math.max(VD24 - 2.4, Math.min(VD24 - .4, A.z0 + (Math.random() - .5) * 1.6)); A.walking = 1; } else { A.slash = t; A.next = t + 1.8; } }
      if (A.slash && t - A.slash < 0.5) { const c = (t - A.slash) / 0.5; r.armR = [c < .4 ? -2.2 : -2.2 + 3 * (c - .4) / .6, 0, 0]; } }
    // 体つきごとの味つけ
    const pl = ch.B.plan;
    if (pl === "blob") { const b = Math.abs(Math.sin(t * 2.4)); A.sq = 1 + b * 0.12; lift += b * 0.12; }
    if (pl === "bat") { r.wingL = [0, 0, Math.sin(t * 14) * 0.8]; r.wingR = [0, 0, -Math.sin(t * 14) * 0.8]; lift += 0.1 * Math.sin(t * 3); }
    if (pl === "ghost" || pl === "eye") lift += 0.25 + 0.12 * Math.sin(t * 2);
    if (pl === "chest") r.head = [-Math.max(0, Math.sin(t * 1.3)) * 0.6, 0, 0];
    if (pl === "spider") Object.keys(ch.parts).filter(k => k.startsWith("lg")).forEach((k, n) => { r[k] = [0, 0, Math.sin(t * 6 + n) * 0.25]; });
    if (r.wingL == null && ch.parts.wingL) { r.wingL = [0, 0.3 + Math.sin(t * 2) * .15, 0]; r.wingR = [0, -0.3 - Math.sin(t * 2) * .15, 0]; }
    if (ch.parts.tail && !r.tail) r.tail = [0, Math.sin(t * 2.5) * 0.4, 0];
    if (!r.head && !A.lie) r.head = [Math.sin(t * 1.7) * 0.06, 0, 0];
    A.lift = lift;
  });
  me.objs.forEach(o => { if (o.d && o.d.dummy && o.hit) { const k = Math.max(0, 1 - (now - o.hit) / 500); o.M = VM.mul(VM.tr(o.x, 0, o.z), VM.rz(Math.sin((now - o.hit) / 40) * 0.25 * k)); }
    else if (o.d && o.hit && o.k === "mine") { const k = Math.max(0, 1 - (now - o.hit) / 200); o.M = VM.tr(o.x + Math.sin(now / 15) * 0.03 * k, 0, o.z); } });
}
function vxFx24(me, k, x, y, z, tx, ty, tz){
  const R = (a, b) => a + Math.random() * (b - a);
  if (k === "chip") me.fx.push({ k, x, y, z, vx: R(-1.5, 1.5), vy: R(1.5, 3), vz: R(-1.5, 1.5), life: .7, c: [.62, .58, .55], s: .05 });
  if (k === "gem") me.fx.push({ k, x, y, z, vx: R(-.4, .4), vy: 3.2, vz: R(-.2, .6), life: 1.1, c: hx24("#7ae0ff"), s: .1, e: 1 });
  if (k === "spark") for (let n = 0; n < 5; n++) me.fx.push({ k, x, y, z, vx: R(-2, 2), vy: R(.5, 2.5), vz: R(-2, 2), life: .35, c: hx24("#ffd76a"), s: .04, e: 1 });
  if (k === "steam") me.fx.push({ k, x: x + R(-.15, .15), y, z: z + R(-.15, .15), vx: 0, vy: .5, vz: 0, life: 1.6, c: [.9, .9, .9], s: .12, a: .45, grow: 1 });
  if (k === "arrow") me.fx.push({ k, x, y, z, tx, ty, tz, life: .5, t0: .5, c: [.9, .85, .7], s: .05, arrow: 1 });
}
function vxGain24(me){ me.gain++; const g = me.ui.querySelector(".vxgain") || (() => { const d = document.createElement("div"); d.className = "vxgain"; me.ui.appendChild(d); return d; })(); g.textContent = `💎 +${me.gain}`; g.classList.remove("bump"); void g.offsetWidth; g.classList.add("bump"); }
function vxPop24(me, A, text, cls = ""){ const d = document.createElement("div"); d.className = "vxpop " + cls; d.textContent = text; d._a = A; d._t = performance.now(); me.ui.appendChild(d); setTimeout(() => d.remove(), 1500); }
// ---------- 1コマ描く ----------
function vxCam24(me){
  const w = me.cv.clientWidth, h = me.cv.clientHeight, yaw = (pk3dRz24 || 0) * Math.PI / 180, el = (90 - (pk3dTl24 || 52)) * Math.PI / 180 + 0.25, dist = 10.3;
  const c = [VW24 / 2, 0.4, VD24 / 2 + 0.6], e = [c[0] + Math.sin(-yaw) * Math.cos(el) * dist, c[1] + Math.sin(el) * dist, c[2] + Math.cos(-yaw) * Math.cos(el) * dist];
  const V = VM.look(e, c, [0, 1, 0]), Pm = VM.persp(0.72, w / Math.max(1, h), 0.1, 60); me.eye = e; me.VP = VM.mul(Pm, V); me.camYaw = yaw; return me.VP;
}
function vxFrame24(me, now){
  const gl = me.gl, cv = me.cv, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
  if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const dt = Math.min(0.05, (now - (me.last || now)) / 1000); me.last = now; vxStep24(me, dt, now);
  gl.viewport(0, 0, W, H); gl.clearColor(0.05, 0.035, 0.03, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  const P = me.P; gl.useProgram(P.p); const VP = vxCam24(me);
  gl.uniformMatrix4fv(P.U.VP, false, VP); gl.uniform3fv(P.U.eye, me.eye);
  // 光：たいまつ2つ（揺れる）＋施設の光＋ほのかな上の光
  const fl = k => 0.85 + 0.15 * Math.sin(now / 90 + k * 1.7) + 0.08 * Math.sin(now / 37 + k);
  const Lp = [], Lc = []; me.torches.slice(0, 3).forEach(([x, y, z], k) => { Lp.push(x, y + 0.7, z + 0.4); const f = fl(k) * 1.3; Lc.push(1.0 * f, 0.74 * f, 0.5 * f); });
  const gf = Object.values(me.facs).find(o => o.d.glow || o.d.fire); if (gf) { Lp.push(gf.x, 1.2, gf.z + 0.6); const c = gf.d.glow || [1, .5, .2], f = gf.d.fire ? fl(9) * 1.6 : 1.3; Lc.push(c[0] * f, c[1] * f, c[2] * f); } else { Lp.push(VW24 / 2, 3, VD24); Lc.push(.25, .22, .2); }
  gl.uniform3fv(P.U.Lp, Lp); gl.uniform3fv(P.U.Lc, Lc); gl.uniform3fv(P.U.amb, [0.34, 0.31, 0.34]);
  const draw = (m, M, tint = [1, 1, 1, 1]) => { gl.uniformMatrix4fv(P.U.M, false, M); gl.uniform4fv(P.U.tint, tint);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(P.a.p); gl.vertexAttribPointer(P.a.p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(P.a.n); gl.vertexAttribPointer(P.a.n, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.c); gl.enableVertexAttribArray(P.a.c); gl.vertexAttribPointer(P.a.c, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.cnt, gl.UNSIGNED_SHORT, 0); };
  // 手前の壁は消す（中が見えるように）
  const yaw = me.camYaw, sideHide = Math.sin(yaw);
  vxOutline24(gl, P, me.objs.filter(o => o.d).map(o => [o.m, o.M]), 0.04);
  me.objs.forEach(o => { if (o === me.wall) return; if (o.flame) { const s = 0.85 + 0.25 * Math.sin(now / 70 + o.M[12] * 3); draw(o.m, VM.mul(o.M, VM.sc(s, 0.8 + 0.4 * Math.abs(Math.sin(now / 110 + o.M[12])), s))); } else draw(o.m, o.M); });
  draw(me.wall.m, me.wall.M);
  // 魔物
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  me.acts.forEach(A => { const lift = A.lift || 0; draw(me.shadow, VM.mul(VM.tr(A.x, 0.02, A.z), VM.sc(1 + (A.lie ? .6 : 0), 1, 1)), [1, 1, 1, Math.max(0.15, 0.45 - lift * 0.15)]); });
  me.acts.forEach(A => { let base = VM.mul(VM.tr(A.x, A.lift || 0, A.z), VM.ry(A.face)); if (A.sq) base = VM.mul(base, VM.sc(1 + (A.sq - 1) * .5, 2 - A.sq, 1 + (A.sq - 1) * .5));
    const pose = vxPose24(A.ch, base); A.headM = pose.M.head || pose.M.body; const tint = [1, 1, 1, A.ch.root.alpha || 1]; if (!A.ch.root.alpha) { gl.disable(gl.BLEND); vxOutline24(gl, P, pose.out, 0.035); gl.enable(gl.BLEND); } pose.out.forEach(([m, M]) => draw(m, M, tint)); });
  // 粒
  me.fx = me.fx.filter(f => (f.life -= dt) > 0);
  me.fx.forEach(f => { if (f.arrow) { const k = 1 - f.life / f.t0; const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k + Math.sin(k * Math.PI) * 0.3, z = f.z + (f.tz - f.z) * k; draw(me.cube, VM.mul(VM.tr(x, y, z), VM.mul(VM.ry(Math.atan2(f.tx - f.x, f.tz - f.z)), VM.sc(.04, .04, .45))), [...f.c, 1]); return; }
    f.vy -= (f.k === "steam" ? -0.2 : 6) * dt; f.x += f.vx * dt; f.y = Math.max(0.02, f.y + f.vy * dt); f.z += f.vz * dt; const s = f.s * (f.grow ? 1 + (1.6 - f.life) * 1.5 : 1);
    draw(f.e ? me.cubeE : me.cube, VM.mul(VM.tr(f.x, f.y, f.z), VM.mul(VM.ry(f.life * 9), VM.sc(s, s, s))), [...f.c, f.a ? f.a * (f.life / 1.6) : 1]); });
  gl.disable(gl.BLEND);
  // 名札と吹き出し（画面の上に重ねる）
  const toScr = p => { const q = VM.ap(me.VP, p); return [(q[0] * .5 + .5) * cv.clientWidth, (1 - (q[1] * .5 + .5)) * cv.clientHeight, q[3]]; };
  me.acts.forEach(A => { const top = A.headM ? [A.headM[12], A.headM[13] + 0.55, A.headM[14]] : [A.x, 1.6, A.z]; const [sx, sy] = toScr(top); A.sx = sx; A.sy = sy;
    let tag = A.tag; if (!tag) { tag = A.tag = document.createElement("div"); tag.className = "vxtag"; tag.textContent = A.m.nick; me.ui.appendChild(tag); } tag.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`; });
  me.ui.querySelectorAll(".vxpop").forEach(d => { const A = d._a; if (!A) return; const k = (performance.now() - d._t) / 1500; d.style.transform = `translate(${A.sx}px,${A.sy - 16 - k * 26}px) translate(-50%,-100%)`; d.style.opacity = String(1 - Math.max(0, k - .6) / .4); });
}
// 画面の点 → 床（y=0）の上の点
function vxFloorAt24(me, X, Y){
  const r = me.cv.getBoundingClientRect(), nx = (X - r.left) / r.width * 2 - 1, ny = 1 - (Y - r.top) / r.height * 2;
  const e = me.eye, c = [VW24 / 2, 0.4, VD24 / 2 + 0.6], f = VN([c[0] - e[0], c[1] - e[1], c[2] - e[2]]), rt = VN(VX(f, [0, 1, 0])), up = VX(rt, f), th = Math.tan(0.36), asp = r.width / r.height;
  const d = VN([f[0] + rt[0] * nx * th * asp + up[0] * ny * th, f[1] + rt[1] * nx * th * asp + up[1] * ny * th, f[2] + rt[2] * nx * th * asp + up[2] * ny * th]);
  if (Math.abs(d[1]) < 1e-4) return null; const t = -e[1] / d[1]; return [e[0] + d[0] * t, e[2] + d[2] * t];
}
function vxMount24(host, i){
  vxStop24(); const me = Vox24(host, i); if (!me) return false; VX24 = me;
  const loop = now => { if (!me.alive) return; try { vxFrame24(me, now); } catch (e) { console.error(e); me.alive = false; } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  // さわる：子をつまむ→ドラッグで仕事・立ち位置／それ以外→なぞって回す
  let D = null;
  me.cv.addEventListener("pointerdown", ev => { ev.preventDefault(); me.cv.setPointerCapture(ev.pointerId); const r = me.cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
    const hit = me.acts.filter(A => A.job !== "rest").map(A => ({ A, d: Math.hypot(A.sx - px, A.sy + 28 - py) })).sort((a, b) => a.d - b.d)[0];
    D = hit && hit.d < 40 ? { A: hit.A, x0: ev.clientX, y0: ev.clientY, mv: 0 } : { rot: 1, x0: ev.clientX, y0: ev.clientY, r0: pk3dRz24, t0: pk3dTl24 }; });
  me.cv.addEventListener("pointermove", ev => { if (!D) return;
    if (D.rot) { pk3dRz24 = D.r0 + (ev.clientX - D.x0) * 0.45; pk3dTl24 = Math.max(30, Math.min(72, D.t0 - (ev.clientY - D.y0) * 0.25)); return; }
    if (!D.mv && Math.hypot(ev.clientX - D.x0, ev.clientY - D.y0) < 6) return; D.mv = 1; const p = vxFloorAt24(me, ev.clientX, ev.clientY + 30); if (!p) return;
    const A = D.A; A.x = Math.max(.5, Math.min(VW24 - .5, p[0])); A.z = Math.max(.6, Math.min(VD24 - .3, p[1])); A.lift = 0.3; A.held = 1; A.job = "_held";
    Object.values(me.facs).forEach(o => o.tgt = Math.hypot(o.x - A.x, o.z - A.z) < 1.6); });
  const up = () => { if (!D) return; const d = D; D = null; if (d.rot) return; const A = d.A, m = A.m;
    if (!d.mv) { const p = peekMon24(m, i); vxPop24(me, A, `${p.role}　${p.out}`); return; }
    const tg = Object.entries(me.facs).find(([k, o]) => o.tgt); Object.values(me.facs).forEach(o => o.tgt = 0);
    if (tg && typeof ROLEI18 !== "undefined" && ROLEI18[tg[0]]) setRole20(m, tg[0]);
    else { m.pk24 = { r: i, x: Math.round(A.x / VW24 * 100), y: Math.round(Math.max(60, A.z / VD24 * 100)) }; if (jobOf12(S, m)) setRole20(m, "fight"); else toast(`${m.nick}：ここで構える`); }
    CV.sig = ""; save(); render(); };
  me.cv.addEventListener("pointerup", up); me.cv.addEventListener("pointercancel", up);
  return true;
}
function vxStop24(){ if (VX24) { VX24.alive = false; try { const ext = VX24.gl.getExtension("WEBGL_lose_context"); ext && ext.loseContext(); } catch (e) {} VX24 = null; } }
// =================== 2代目：ちびキャラの体（形を目で確かめながら作る） ===================
// 角の丸い箱：中心の箱からの距離が r 以内なら埋める
VG.rbox = (g, x, y, z, w, h, d, r, c, e = 0) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) {
  const dx = Math.max(0, r - i - 0.5, i + 0.5 - (w - r)), dy = Math.max(0, r - j - 0.5, j + 0.5 - (h - r)), dz = Math.max(0, r - k - 0.5, k + 0.5 - (d - r));
  if (dx * dx + dy * dy + dz * dz <= r * r + 0.01) g.set(x + i, y + j, z + k, typeof c === "function" ? c(i, j, k) : c, e); } return g; };
const grad24 = (c, h, lo = 0.82) => (i, j) => shade24(c, lo + (1 - lo) * Math.min(1, j / Math.max(1, h - 1)));
// 目：白目＋黒目＋光（正面＝+z）。x,y は左下
function eye24(g, x, y, z, big = 1){
  const W = [0.97, 0.96, 0.94], K = [0.06, 0.05, 0.08];
  if (big) { g.box(x, y, z, 3, 4, 1, W, 0, 0).box(x + 1, y, z, 2, 3, 1, K, 0, 0).set(x + 2, y + 2, z, [1, 1, 1], 0.6); }
  else { g.box(x, y, z, 2, 3, 1, W, 0, 0).box(x + 1, y, z, 1, 2, 1, K, 0, 0); }
  return g;
}
const VS2 = 0.034;   // 2代目は細かいボクセル（なめらかに見える）
// 正面（+z）のいちばん手前のボクセルに色をぬる：fn(x,y) が色を返したらぬる
function paintFront24(g, fn){ const top = {}; g.map.forEach((v, k) => { const [x, y, z] = k.split(",").map(Number), kk = x + "," + y; if (top[kk] == null || z > top[kk]) top[kk] = z; });
  Object.entries(top).forEach(([kk, z]) => { const [x, y] = kk.split(",").map(Number), c = fn(x, y); if (c) g.set(x, y, z, c[0], c[1] || 0); }); return g; }
const inEl24 = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
// 目（白目・黒目・光）をぬる関数を作る
function eyes24(L, R, y, rx, ry, look = 0.6){
  return (x, yy) => { for (const cx of [L, R]) { if (!inEl24(x, yy, cx, y, rx, ry)) continue;
    if (inEl24(x, yy, cx + (cx === L ? look : -look) * 0 + 0.4, y + ry * 0.45, rx * 0.34, ry * 0.3)) return [[1, 1, 1], 0.7];
    if (inEl24(x, yy, cx + 0.3, y - 0.3, rx * 0.62, ry * 0.7)) return [[0.05, 0.04, 0.07]];
    return [[0.97, 0.96, 0.95]]; } return null; };
}
function body24v2(sp){
  const D = MON[sp] || {}, P = D.pal || {}, A = hx24(P.a), B = hx24(P.b), C = hx24(P.c), plan = plan24(sp), parts = {};
  const add = (k, g, pv, at, par = "root") => { parts[k] = { g, pv, at, par }; };
  if (plan === "blob") {
    const base = mix24(A, [1, 1, 1], 0.22), g = VG(), W = 32, H = 26;
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < W; z++) { const nx = (x + .5 - W / 2) / (W / 2), ny = (y + .5) / H, nz = (z + .5 - W / 2) / (W / 2), r = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, ny - 0.28) / 0.72, 2))) * (1 + 0.06 * (1 - ny)); if (nx * nx + nz * nz <= r * r) g.set(x, y, z, shade24(base, 0.78 + 0.34 * ny)); }
    const ey = eyes24(10.5, 21.5, 11, 3.4, 4.4); paintFront24(g, (x, y) => ey(x, y) || (y === 7 && x >= 14 && x <= 17 ? [shade24(B, 0.45)] : (inEl24(x, y, 9, 20, 2.2, 1.6) ? [shade24(base, 1.5), 0.3] : null)));
    add("body", g, [W / 2, 0, W / 2], [0, 0, 0]); parts.root = { scale: 1, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "biped") {
    const skel = /skeleton|bone|emberskel|lich/.test(sp), shroom = /myconid|fungus|spore/.test(sp), brute = /orc|troll|ogre|berserker/.test(sp), stone = /golem|gargoyle/.test(sp);
    const skin = mix24(A, [1, 1, 1], 0.06), cloth = skel ? shade24(A, 0.8) : B, acc = C;
    const head = VG();
    if (shroom) { head.ell(14, 8, 12, 9, 8, 9, mix24(B, [1, 1, 1], .3), 0, 0); for (let y = 12; y < 26; y++) for (let x = -4; x < 32; x++) for (let z = -4; z < 28; z++) { const nx = (x + .5 - 14) / 18, nz = (z + .5 - 12) / 16, ny = (y - 12) / 13; if (nx * nx + nz * nz + ny * ny * 1.6 <= 1 && ny >= 0) head.set(x, y, z, (hash24(x >> 2, y >> 2, z >> 2) > 0.8 && ny > .2) ? [0.97, 0.95, 0.9] : shade24(A, 0.85 + ny * .25)); } }
    else if (stone) VG.rbox(head, 0, 0, 0, 26, 22, 22, 4, grad24(skin, 22, 0.8));
    else VG.rbox(head, 0, 0, 0, 28, 24, 24, 9, grad24(skin, 24, 0.86));
    const ey = skel ? ((x, y) => (inEl24(x, y, 8.5, 12, 3.6, 4.4) || inEl24(x, y, 19.5, 12, 3.6, 4.4)) ? (inEl24(x, y, 8.5, 12, 1.4, 1.6) || inEl24(x, y, 19.5, 12, 1.4, 1.6) ? [hx24("#5af0ff"), 1] : [[0.05, 0.04, 0.06]]) : null) : shroom ? eyes24(10, 18, 7, 2.6, 3.2) : eyes24(8.5, 19.5, 11, 3.6, 4.6);
    if (skel) paintFront24(head, (x, y) => ey(x, y) || (y >= 3 && y <= 5 && x >= 9 && x <= 18 ? [x % 2 ? [0.96, 0.94, 0.86] : [0.2, 0.18, 0.2]] : (inEl24(x, y, 14, 8, 1.4, 1.4) ? [[0.15, 0.13, 0.15]] : null)));
    else if (shroom) paintFront24(head, (x, y) => ey(x, y) || (y === 3 && x >= 12 && x <= 15 ? [shade24(B, .5)] : null));
    else paintFront24(head, (x, y) => ey(x, y) || (brute && (y === 5 || y === 6) && (x === 9 || x === 18) ? [[0.97, 0.95, 0.85]] : null) || (y === 5 && x >= 11 && x <= 16 ? [shade24(skin, 0.45)] : (y === 6 && (x === 11 || x === 16) ? [[0.96, 0.95, 0.88]] : (y === 17 && ((x >= 5 && x <= 11) || (x >= 16 && x <= 22)) ? [shade24(skin, 0.6)] : null))));
    if (/goblin|sapper|shaman|webgoblin/.test(sp)) for (let k = 0; k < 11; k++) { const hh = Math.max(1, 6 - (k >> 1)), y0 = 11 + (k >> 1); head.box(-1 - k, y0, 9, 1, hh, 5, shade24(skin, 0.95), 0, 0); head.box(28 + k, y0, 9, 1, hh, 5, shade24(skin, 0.95), 0, 0); }
    if (/imp|ifrit|underlord|vampire|count/.test(sp)) for (let k = 0; k < 7; k++) { head.box(5 - (k >> 2), 23 + k, 10, 3 - (k >> 2), 1, 3, acc, 0, 0); head.box(20 + (k >> 2), 23 + k, 10, 3 - (k >> 2), 1, 3, acc, 0, 0); }
    add("head", head, [14, 0, 12], [0, 19, 0], "body");
    const torso = VG(); VG.rbox(torso, 0, 0, 0, 20, 18, 15, 6, (i, j) => skel ? ((j % 4 === 1 && j > 6) ? [0.2, 0.18, 0.2] : skin) : j < 8 ? shade24(cloth, 0.86 + j * 0.02) : shade24(skin, 0.86 + j * 0.01)); for (let x = 0; x < 20; x++) for (let z = 0; z < 15; z++) if (torso.map.has(x + ",7," + z)) torso.set(x, 7, z, shade24(acc, 0.6)).set(x, 6, z, shade24(acc, 0.7));
    add("body", torso, [10, 0, 7.5], [0, 10, 0]);
    const arm = () => { const g = VG(); VG.rbox(g, 0, 0, 0, 6, 12, 6, 2.6, skin); g.ell(3, -2, 3, 4, 3.6, 4, shade24(skin, 1.04), 0, 0); return g; };
    add("armL", arm(), [3, 12, 3], [-12, 17, 0], "body"); add("armR", arm(), [3, 12, 3], [12, 17, 0], "body");
    const leg = () => { const g = VG(); VG.rbox(g, 0, 3, 0, 7, 8, 7, 2.6, cloth); VG.rbox(g, -1, 0, -1, 9, 4, 10, 2, shade24(cloth, 0.55)); return g; };
    add("legL", leg(), [3.5, 10, 3.5], [-5, 0, 0], "body"); add("legR", leg(), [3.5, 10, 3.5], [5, 0, 0], "body");
    if (/knight/.test(sp)) { const hm = VG(); VG.rbox(hm, 0, 0, 0, 30, 14, 26, 6, hx24("#c0c8d8")); hm.box(4, 4, 25, 22, 2, 1, [0.08, 0.08, 0.12], 0, 0); add("helm", hm, [15, 0, 13], [0, 12, 0], "head"); }
    parts.root = { scale: brute || stone ? 0.82 : /rat|kobold|imp|goblin|sapper/.test(sp) ? 0.68 : 0.74, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  const EYE = (g, L, R, y, rx = 3, ry = 3.8, extra) => paintFront24(g, (x, yy) => eyes24(L, R, y, rx, ry)(x, yy) || (extra ? extra(x, yy) : null));
  if (plan === "quad") {
    const fur = mix24(A, [1, 1, 1], 0.05), g = VG(); VG.rbox(g, 0, 0, 0, 18, 15, 30, 6, (i, j) => shade24(fur, 0.85 + j * 0.012)); add("body", g, [9, 0, 15], [0, 10, 0]);
    const h = VG(); VG.rbox(h, 0, 0, 0, 20, 18, 18, 7, fur); VG.rbox(h, 5, 1, 14, 10, 8, 9, 3, shade24(fur, 1.08)); h.box(8, 6, 22, 4, 2, 1, [0.06, 0.05, 0.06], 0, 0);
    EYE(h, 5.5, 14.5, 12, 2.8, 3.4);
    if (/wolf|jackal|chimera|nightwolf/.test(sp)) for (let k = 0; k < 6; k++) { h.box(1 + (k >> 1), 17 + k, 6, 4 - (k >> 1), 1, 3, fur, 0, 0); h.box(15, 17 + k, 6, 4 - (k >> 1), 1, 3, fur, 0, 0); }
    if (/rat/.test(sp)) { h.ell(1, 16, 8, 4, 4, 1.5, mix24(C, [1, 1, 1], .2), 0, 0); h.ell(19, 16, 8, 4, 4, 1.5, mix24(C, [1, 1, 1], .2), 0, 0); }
    if (/dragon|salamander/.test(sp)) for (let k = 0; k < 6; k++) { h.box(4, 17 + k, 6, 2, 1, 2, C, 0, 0); h.box(14, 17 + k, 6, 2, 1, 2, C, 0, 0); }
    add("head", h, [10, 0, 6], [0, 7, 22], "body");
    const lg = () => { const q = VG(); VG.rbox(q, 0, 0, 0, 6, 11, 6, 2.6, shade24(fur, .9)); VG.rbox(q, -1, -1, 0, 8, 3, 8, 2, shade24(B, .8)); return q; };
    add("legL", lg(), [3, 11, 3], [-6, 0, 9], "body"); add("legR", lg(), [3, 11, 3], [6, 0, 9], "body"); add("armL", lg(), [3, 11, 3], [-6, 0, -9], "body"); add("armR", lg(), [3, 11, 3], [6, 0, -9], "body");
    const tl = VG(); for (let k = 0; k < 14; k++) tl.ell(3, 3 + k * 0.4, k, 2.6 - k * 0.08, 2.6 - k * 0.08, 1.2, k > 10 && /salamander|dragon|flame/.test(sp) ? C : fur, k > 10 && /salamander|dragon|flame/.test(sp) ? 0.7 : 0, 0);
    add("tail", tl, [3, 3, 0], [0, 9, -15], "body"); parts.tail.at = [0, 9, -14]; parts.tail.pv = [3, 3, 0]; parts.tail.flip = 1;
    if (/dragon|chimera/.test(sp)) { const w = side => { const q = VG(); for (let i = 0; i < 16; i++) q.box(side < 0 ? -i : i, 0, 0, 1, 1, Math.max(2, 14 - i), shade24(B, .9), 0, 0); return q; }; add("wingL", w(-1), [0, 0, 6], [-8, 14, 0], "body"); add("wingR", w(1), [0, 0, 6], [8, 14, 0], "body"); }
    parts.root = { scale: /dragon|chimera/.test(sp) ? 0.9 : /rat/.test(sp) ? 0.6 : 0.75, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "spider") {
    const g = VG(); g.ell(14, 10, 10, 13, 10, 12, A, 0, 0); for (let k = 0; k < 5; k++) g.set(8 + k * 3, 19, 10, C, 0.5); add("body", g, [14, 0, 10], [0, 6, -6]);
    const h = VG(); h.ell(10, 8, 8, 10, 8, 9, shade24(A, 1.05), 0, 0); EYE(h, 5.5, 14.5, 9, 2.6, 3.2, (x, y) => (inEl24(x, y, 10, 13, 1.5, 1.5) ? [C, 0.8] : null)); add("head", h, [10, 0, 8], [0, 2, 18], "body");
    for (let k = 0; k < 4; k++) { const l = s2 => { const q = VG(); for (let i = 0; i < 14; i++) q.box(s2 * i, Math.round(Math.sin(i / 13 * Math.PI) * 6), 0, 1, 2, 2, B, 0, 0); for (let j = 0; j < 8; j++) q.box(s2 * 14, 6 - j, 0, 2, 1, 2, B, 0, 0); return q; }; add("lgL" + k, l(-1), [0, 0, 1], [-11, 6, -2 + k * 5], "body"); add("lgR" + k, l(1), [0, 0, 1], [11, 6, -2 + k * 5], "body"); }
    parts.root = { scale: 0.75, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "bat") {
    const g = VG(); g.ell(10, 10, 10, 10, 10, 9, A, 0, 0); EYE(g, 5.5, 14.5, 11, 2.8, 3.4, (x, y) => (y === 5 && (x === 8 || x === 12) ? [[0.97, 0.96, 0.9]] : null)); for (let k = 0; k < 6; k++) { g.box(2 + (k >> 1), 18 + k, 8, 3 - (k >> 1), 1, 3, A, 0, 0); g.box(15 + (k >> 1), 18 + k, 8, 3 - (k >> 1), 1, 3, A, 0, 0); }
    add("body", g, [10, 0, 10], [0, 26, 0]);
    const w = side => { const q = VG(); for (let i = 0; i < 18; i++) { const hh = Math.round(8 - Math.abs(i - 9) * 0.5 + (i % 6 === 5 ? -3 : 0)); q.box(side < 0 ? -i : i, -hh + 6, 0, 1, Math.max(1, hh), 2, shade24(B, 0.9), 0, 0); } return q; };
    add("wingL", w(-1), [0, 4, 1], [-9, 10, 0], "body"); add("wingR", w(1), [0, 4, 1], [9, 10, 0], "body"); parts.root = { fly: 1, scale: 0.8, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "ghost") {
    const g = VG(), W = 24; for (let x = 0; x < W; x++) for (let y = 0; y < 32; y++) for (let z = 0; z < W; z++) { const nx = (x + .5 - 12) / 12, nz = (z + .5 - 12) / 12, ny = y / 32, r = y > 20 ? Math.sqrt(Math.max(0, 1 - ((y - 20) / 12) ** 2)) : 1; if (nx * nx + nz * nz <= r * r && !(y < 3 && ((x + z) >> 2) % 2)) g.set(x, y, z, shade24(A, 0.86 + ny * 0.2)); }
    EYE(g, 8.5, 15.5, 20, 2.6, 3.8, (x, y) => (inEl24(x, y, 12, 13, 2.4, 2.8) ? [[0.1, 0.08, 0.14]] : null));
    add("body", g, [12, 0, 12], [0, 6, 0]); const arm = () => { const q = VG(); VG.rbox(q, 0, 0, 0, 5, 9, 5, 2.4, A); return q; };
    add("armL", arm(), [2.5, 9, 2.5], [-13, 20, 0], "body"); add("armR", arm(), [2.5, 9, 2.5], [13, 20, 0], "body"); parts.root = { fly: 1, alpha: 0.86, scale: 0.85, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "eye") {
    const g = VG(); g.ell(14, 14, 14, 14, 14, 14, A, 0, 0); g.ell(14, 14, 25, 8, 8, 4, [0.97, 0.96, 0.95], 0, 0); g.ell(14, 14, 28, 4.5, 4.5, 1.5, C, 0.4, 0); g.ell(14, 14, 29, 2.4, 2.4, 1, [0.04, 0.03, 0.05], 0, 0); g.set(16, 17, 29, [1, 1, 1], 0.8);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 9; j++) g.box(4 + k * 5, -j, 12 + (j % 2), 2, 1, 2, B, 0, 0);
    add("body", g, [14, 0, 14], [0, 16, 0]); parts.root = { fly: 1, scale: 0.85, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  if (plan === "chest") {
    const wd = mix24(A, [1, 1, 1], 0.05), bx = VG(); VG.rbox(bx, 0, 0, 0, 28, 16, 20, 2, wd); for (let x = 0; x < 28; x++) for (let z = 0; z < 20; z++) for (const y of [0, 15]) if (bx.map.has(x + "," + y + "," + z)) bx.set(x, y, z, C);
    EYE(bx, 8, 20, 9, 3, 3.6, (x, y) => (y >= 13 && x >= 12 && x <= 15 ? [C, 0.3] : null));
    const lid = VG(); VG.rbox(lid, 0, 0, 0, 28, 8, 20, 3, wd); for (let x = 1; x < 27; x += 3) lid.box(x, -2, 17, 2, 2, 1, [0.96, 0.95, 0.9], 0, 0); lid.box(0, 0, 0, 28, 1, 20, C, 0, 0);
    add("body", bx, [14, 0, 10], [0, 0, 0]); add("head", lid, [14, 0, 0], [0, 16, -10], "body"); parts.root = { scale: 0.8, vs: VS2 }; return { plan, parts, v2: 1 };
  }
  return body24(sp);
}
// ---------- 1体だけ大きく見る（形を確かめる用） ----------
function vxView24(canvas, sp, yawDeg = 25, pose = "idle", t = 0, v2 = 1){
  const gl = canvas.getContext("webgl", { antialias: true, preserveDrawingBuffer: true }); const P = prog24(gl);
  const B = v2 ? body24v2(sp) : body24(sp), parts = {}, vs0 = (B.parts.root && B.parts.root.vs) || VS; Object.entries(B.parts).forEach(([k, p]) => { if (k !== "root") parts[k] = { ...p, m: mesh24(gl, p.g, p.pv, vs0) }; });
  const ch = { B, parts, root: B.parts.root || {}, rot: {}, vs: vs0 };
  if (pose === "mine") { const c = t % 1; ch.rot.armR = [c < 0.55 ? -2.6 * c / 0.55 : 0.7, 0, 0]; }
  if (pose === "walk") { const a = Math.sin(t * Math.PI * 2) * 0.7; ch.rot = { legL: [a, 0, 0], legR: [-a, 0, 0], armL: [-a * .8, 0, 0], armR: [a * .8, 0, 0] }; }
  const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h); gl.clearColor(0.16, 0.13, 0.12, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
  gl.useProgram(P.p); const yaw = yawDeg * Math.PI / 180, e = [Math.sin(yaw) * 4.2, 1.9, Math.cos(yaw) * 4.2], VP = VM.mul(VM.persp(0.6, w / h, 0.1, 30), VM.look(e, [0, 0.85, 0], [0, 1, 0]));
  gl.uniformMatrix4fv(P.U.VP, false, VP); gl.uniform3fv(P.U.eye, e); gl.uniform3fv(P.U.Lp, [2, 3, 3, -3, 2, 1, 0, 3, -3, 0, -5, 0]); gl.uniform3fv(P.U.Lc, [1.2, 1.0, .9, .4, .45, .6, .5, .5, .55, 0, 0, 0]); gl.uniform3fv(P.U.amb, [0.35, 0.33, 0.36]);
  const pose2 = vxPose24(ch, VM.id());
  vxOutline24(gl, P, pose2.out);
  pose2.out.forEach(([m, M]) => { gl.uniformMatrix4fv(P.U.M, false, M); gl.uniform4fv(P.U.tint, [1, 1, 1, 1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(P.a.p); gl.vertexAttribPointer(P.a.p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(P.a.n); gl.vertexAttribPointer(P.a.n, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.c); gl.enableVertexAttribArray(P.a.c); gl.vertexAttribPointer(P.a.c, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.cnt, gl.UNSIGNED_SHORT, 0); });
}

// 輪郭線：部品を少し大きくして裏側だけ黒で描く（アニメの線のように）
function vxOutline24(gl, P, out, k = 0.05){
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
  out.forEach(([m, M]) => { const c = m.ctr || [0, 0, 0], e = m.ext || [1, 1, 1], s = [1 + k / Math.max(.05, e[0]) * .6, 1 + k / Math.max(.05, e[1]) * .6, 1 + k / Math.max(.05, e[2]) * .6];
    const MM = VM.mul(M, VM.mul(VM.tr(c[0], c[1], c[2]), VM.mul(VM.sc(s[0], s[1], s[2]), VM.tr(-c[0], -c[1], -c[2]))));
    gl.uniformMatrix4fv(P.U.M, false, MM); gl.uniform4fv(P.U.tint, [0, 0, 0, 1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(P.a.p); gl.vertexAttribPointer(P.a.p, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(P.a.n); gl.vertexAttribPointer(P.a.n, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.c); gl.enableVertexAttribArray(P.a.c); gl.vertexAttribPointer(P.a.c, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.cnt, gl.UNSIGNED_SHORT, 0); });
  gl.disable(gl.CULL_FACE);
}
