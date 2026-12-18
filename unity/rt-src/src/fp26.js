// ================= fp26：主の目でダンジョンを歩く（試作） =================
// 部屋はこちらで式から作ったポリゴン（bg26/<部屋>.fp26.gz：天井つき・前に出入口・奥に坑道）。部屋と部屋は通路でつなぎ、階がかわる所は下りの通路（階段）。
// 魔物は13方向×6コマの歩く絵を、見る向きに合わせて立てる。近づいてタップ → その場のメニュー。部屋の入口の看板 → 部屋の設備・掛り。
const FPMESH26 = {};
async function fpMesh26(kind){ if (kind === "lordday") kind = "lord"; if (FPMESH26[kind]) return FPMESH26[kind];
  const v = (typeof MESHV26 !== "undefined" && MESHV26[kind + ".fp26"]) || 1, r = await fetch(`bg26/${kind}.fp26.gz?v=${v}`); if (!r.ok) throw new Error("部屋の形が読めない " + kind);
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), dv = new DataView(buf);
  const N = dv.getUint32(4, true), T = dv.getUint32(8, true); let o = 16; const pos = new Int16Array(buf.slice(o, o + N * 6)); o += N * 6; const col = new Uint8Array(buf.slice(o, o + N * 3)); o += N * 3; const idx = new Uint32Array(buf.slice(o, o + T * 12));
  /* 色の手直し：①床に貼られた真っ黒な板（門の影）を床の色に ②くりぬいたトンネルの壁は通路と同じ岩の色に（白っぽい筒に見えた） */
  for (let i = 0; i < N; i++) { const x = pos[i * 3] / 100, y = pos[i * 3 + 1] / 100, zf = -pos[i * 3 + 2] / 100, c = i * 3, mx = Math.max(col[c], col[c + 1], col[c + 2]), h = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    if (y < 0.25 && mx < 30) { col[c] = 64 + h * 14; col[c + 1] = 48 + h * 10; col[c + 2] = 35 + h * 8; continue; }
    const qx = Math.abs(x) - 2.4 + 0.75, qy = Math.abs(y - 1.47) - 1.43 + 0.75, csd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 0.75;   /* くりぬいた面の上だけ */
    if (y > 0.2 && Math.abs(csd) < 0.22 && (zf < -2.5 || zf > 7.1)) { const fl = y < 0.3, b = fl ? [80, 64, 50] : [58, 48, 42], w = 0.75 + 0.45 * h; col[c] = b[0] * w; col[c + 1] = b[1] * w; col[c + 2] = b[2] * w; } }
  return FPMESH26[kind] = { N, T, pos, col, idx }; }
/* 当たり判定の地図（ポリゴンから作った 0.25 マス：床の高さと、床から上に何もない高さ）。小石は無視、壁・岩・柱は形どおり */
const FPGRID26 = {};
async function fpGrid26(kind){ if (kind === "lordday") kind = "lord"; if (FPGRID26[kind]) return FPGRID26[kind];
  const v = (typeof MESHV26 !== "undefined" && MESHV26[kind + ".g26"]) || 1, r = await fetch(`bg26/${kind}.g26.gz?v=${v}`); if (!r.ok) throw new Error("grid " + kind);
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), dv = new DataView(buf), W = dv.getUint16(4, true), H = dv.getUint16(6, true);
  return FPGRID26[kind] = { W, H, x0: dv.getFloat32(8, true), z0: dv.getFloat32(12, true), c: dv.getFloat32(16, true), fl: new Uint8Array(buf, 24, W * H), cl: new Uint8Array(buf, 24 + W * H, W * H) }; }
/* 仕事の絵（13方向）：まわりこんで見ても、掘る・打つ・寝るの向きが合う */
const FPJOB27 = {};
function djob27(sp, evo){ const k = sp + "_" + evo; if (FPJOB27[k] !== undefined) return FPJOB27[k]; const J8 = typeof JOB28 !== "undefined" && JOB28[k], J = J8 || (typeof JOB27 !== "undefined" && JOB27[k]); if (!J) return FPJOB27[k] = null;
  const im = new Image(), o = FPJOB27[k] = { im, ok: false, cw: J[0], ch: J[1], ox: J[2], oy: J[3], hs: J[4] / 128, n: J[5], foot: J[6] / (J[4] / 128), bip: !!J[7], v28: !!J8 }; im.onload = () => { o.ok = true; }; im.src = `${J8 ? "job28" : "job27"}/${k}.webp?v=${J[8]}`; return o; }
/* 出口の穴をあける深さ（部屋のローカル、奥が−）。採掘場・稽古場は奥の壁が手前にあり、穴が壁の向こうにかくれて「道が空いてない」に見えていた */
const FPYS26 = 3.75;   /* 天井 4.4 → 6.6。ドラゴンが頭をぶつけない高さ */
/* 部屋の模型そのものに、出入口を通路と同じアーチ形で式からくりぬいた（奥は z<-2.6、手前は z>7.2）。もう絵の上で穴をあけない */
const fpBZ26 = k => -2.6;
const FPK26 = { RZ0: -16, RZ1: 17, CH: 2.55, CW: 2.6 };   // 部屋の格子の前後のはし（ローカル）・通路の半分の幅
function fpOpen26(){
  if (document.getElementById("fp26")) return;
  const n = S.path.length, rooms = [];
  // 部屋の並べ方：奥（−z）へ一列。階がかわる所は通路が下り坂
  { let Z = 0; for (let i = 0; i < n; i++) { const f = floorOf(S, i), Y = -f * 4.5; if (i) { const p = rooms[i - 1], cl = Math.max(1, Math.min(3, (typeof corr10 === "function" && corr10(S, i)) || 1)), L = (Y !== p.Y ? 16 : 12) + 5 * cl;   /* 通路は長めに、うねらせる（部屋が並んでいるだけに見えた）。罠のマスが多いほど長い */ Z = p.Z + FPK26.RZ0 - L - FPK26.RZ1; p.L = L; }
    const kind = roomKind25(i), on = {}; ROOMSET25[kind].forEach(k => on[k] = true);
    const th = (S.floors[f] || {}).theme, SH = SHAPE25[(ROOMS24[HAI25.room(on)] || {}).shape] || SHAPE25.base;
    let OBS = []; try { const on2 = {}; Object.keys(on).forEach(k => { if (!/^(barr|gate)/.test(k)) on2[k] = 1; }); OBS = HAI25.foots(on2).filter(o => o[2] >= 0.5); } catch (e) {}   /* 柵と門は主がまたいで通れる */
    rooms.push({ i, kind, on, Z, Y, f, th, SH, OBS, CM: cssMat26((typeof THF25 !== "undefined" && THF25[th]) || ""), name: S.path[i].kind === "lord" ? "主の間" : i === 0 ? "入口" : "第" + i + "の間" }); } }
  const wrap = document.createElement("div"); wrap.id = "fp26";
  wrap.innerHTML = `<canvas></canvas><div class="f26top"><div class="f26where"><b></b><small></small></div><span class="f26fps"></span><button data-f="x">🗺 見下ろしへ</button></div>
    <div class="f26msg">ダンジョンを組み立てています…</div><div class="f26stick"><i></i></div><div class="f26hint">左で歩く・右をなぞって見回す・魔物や看板をタップ</div><div class="f26menu" hidden></div><canvas class="f26lab"></canvas><canvas class="f26map" width="300" height="220"></canvas><button class="f26talk" hidden></button>`;
  document.body.appendChild(wrap);
  /* 横持ち：スマホが縦のままなら、画面ごと90度まわして横長で出す（主の目は横の方が見通せる） */
  const ROT = () => portrait77(), VW = () => ROT() ? innerHeight : innerWidth, VH = () => ROT() ? innerWidth : (box78() ? box78().h : innerHeight);
  const loc = e => ROT() ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY - (box78() ? box78().top : 0)];
  const fit = () => { const r = ROT(); wrap.classList.toggle("rot", r); if (r) { wrap.style.width = innerHeight + "px"; wrap.style.height = innerWidth + "px"; } else { wrap.style.width = wrap.style.height = ""; } };
  fit(); addEventListener("resize", fit);
  if (ROT()) { const tip = document.createElement("div"); tip.className = "f26rotip"; tip.textContent = "📱 スマホを横にして遊ぶ"; wrap.appendChild(tip); setTimeout(() => tip.remove(), 1600); }
  const cv = wrap.querySelector("canvas"), msg = wrap.querySelector(".f26msg"), fpsEl = wrap.querySelector(".f26fps"), menu = wrap.querySelector(".f26menu"), whereB = wrap.querySelector(".f26where b"), whereS = wrap.querySelector(".f26where small");
  const gl = cv.getContext("webgl", { antialias: true, alpha: false }); let alive = true;
  const close = () => { alive = false; removeEventListener("resize", fit); wrap.remove(); try { const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); } catch (e) {} };
  wrap.querySelector('[data-f="x"]').onclick = close;
  if (!gl || !gl.getExtension("OES_element_index_uint")) { msg.textContent = "この端末では使えない"; return; }
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); const U = {}; return { p, U: k => U[k] !== undefined ? U[k] : (U[k] = gl.getUniformLocation(p, k)), A: k => gl.getAttribLocation(p, k) }; };
  // 部屋と通路：頂点の色（光は焼いてある）×主のまわりのほのかな明かり、遠くは闇
  const PM = prog(`attribute vec3 ap;attribute vec3 ac;uniform mat4 VP;uniform vec3 OFF;uniform float PSC;uniform vec3 SC;uniform mat3 CM;uniform vec3 CO;uniform vec3 EYE;uniform float YS;varying vec3 vc;varying vec3 vw;varying vec3 vl;varying float vd;
    void main(){vl=ap*PSC*SC;if(vl.y>3.6)vl.y=3.6+(vl.y-3.6)*YS;vec3 w=vl+OFF;gl_Position=VP*vec4(w,1.0);vc=clamp(CM*ac+CO,0.0,1.0);vw=w;vd=distance(w,EYE);}`,
    `precision mediump float;varying vec3 vc;varying vec3 vw;varying vec3 vl;varying float vd;uniform vec4 DR;uniform vec3 LT[6];uniform float LF[6];
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
    void main(){if(DR.z>0.5){if(DR.y>0.5&&abs(vl.x)<2.3&&vl.y>0.12&&vl.y<2.2+0.62*(1.0-vl.x*vl.x/5.3)&&vl.z<DR.w)discard;if(DR.x>0.5&&vl.z>7.0&&vl.z<11.5&&abs(vl.x)<2.6&&vl.y>-0.6&&vl.y<3.5&&max(vc.r,max(vc.g,vc.b))<0.1)discard;}
    float g=0.9+0.2*h(floor(vw*13.0));vec3 c=vc*g*(0.55+0.8*exp(-vd/7.0));c+=vec3(0.05,0.03,0.012)*exp(-vd/4.0);
    vec3 L=vec3(0.0);for(int i=0;i<6;i++){vec3 q=vw-LT[i];L+=vec3(1.0,0.56,0.24)*LF[i]/(1.0+0.22*dot(q,q));}c+=vc*L*1.05+L*0.02;c=1.0-exp(-c*1.35);
    c=mix(c,vec3(0.012,0.01,0.01),smoothstep(18.0,48.0,vd));gl_FragColor=vec4(c,1.0);}`);   /* 部屋の出入口の壁をくりぬく（門の黒い板も）／たいまつの明かり */
  const PB = prog(`attribute vec2 aq;uniform mat4 VP;uniform vec3 C;uniform vec3 R;uniform vec3 UPV;uniform vec4 Q;varying vec2 uv;void main(){uv=vec2(aq.x,1.0-aq.y);vec3 p=C+R*(Q.x+aq.x*Q.z)+UPV*(Q.y+aq.y*Q.w);gl_Position=VP*vec4(p,1.0);}`,
    `precision mediump float;uniform sampler2D tx;uniform float FL;uniform vec4 UR;uniform float LB;uniform float AM;varying vec2 uv;void main(){vec4 c=texture2D(tx,UR.xy+vec2(FL>0.5?1.0-uv.x:uv.x,uv.y)*UR.zw);if(AM>0.5){if(c.a<0.02)discard;gl_FragColor=vec4(c.rgb*LB,c.a);return;}if(c.a<0.5)discard;gl_FragColor=vec4(c.rgb*LB,1.0);}`);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const TX = new Map(); const texOf = im => { let t = TX.get(im); if (t) return t; t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); TX.set(im, t); return t; };
  // 通路（部屋 i の奥 → 部屋 i+1 の前）。岩の筒。階がかわるときは下りの段
  function corridor(a, b){ const z0 = a.Z - 16.2, z1 = b.Z + 15.2, sg = (b.i % 2 ? 1 : -1), AMP = Math.min(3.4, (z0 - z1) * 0.13), off = z => { const t = Math.max(0, Math.min(1, (z0 - z) / (z0 - z1))); return sg * AMP * Math.sin(Math.PI * t) ** 2 + sg * 0.6 * AMP * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t) ** 2; },   /* 部屋の中のトンネルは模型の側にあるので、通路は部屋の外だけ（部屋の中に筒が立っていた） */ y0 = a.Y, y1 = b.Y, P = [], C = [], I = [];
    const ring = [[-2.6, 0], [-1.3, 0], [0, 0], [1.3, 0], [2.6, 0], [2.75, 1.3], [2.5, 2.35], [1.3, 2.9], [0, 3.05], [-1.3, 2.9], [-2.5, 2.35], [-2.75, 1.3]], R = ring.length;
    const hs = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
    const steps = Math.max(2, Math.round((z0 - z1) / 0.5)), nst = Math.abs(y1 - y0) / 0.38;
    for (let k = 0; k <= steps; k++) { const t = k / steps, z = z0 + (z1 - z0) * t, tq = nst ? Math.round(t * nst) / nst : t, yb = y0 + (y1 - y0) * tq;
      const fq = d => d < 1.8 ? (1 - d / 1.8) ** 2 : 0, fr = 0, nar = Math.min(z0 - z, z - z1) < 1.3;   /* 両はしは部屋のトンネルより少し細くして、つなぎ目のすき間（黒い三角）を消す */   /* 手前の部屋の門の側は門の柱が口の縁になるので広げない */   /* 口はラッパ形に広げて岩肌になじませる（筒の切り口が見えていた） */
      const ox = off(z), wv2 = nar ? 1 : 1 + 0.18 * Math.sin(t * 17 + b.i) + 0.12 * Math.sin(t * 41), hv = nar ? 1 : 1 + 0.15 * Math.sin(t * 23 + b.i * 2); ring.forEach(([x, y], j) => { const fl = j <= 4, jx = fl ? 0 : (hs(k, j) - 0.5) * 0.7, jy = fl ? 0 : (hs(j, k) - 0.5) * 0.55; P.push(ox + (x + jx * Math.sign(x || 1)) * (nar ? 0.88 : wv2), yb + (y + jy) * (nar ? 0.9 : (fl ? 1 : hv)), z);
        const tor = Math.abs(((z - z0) % 8 + 8) % 8 - 4) < 1.6 ? 1 : 0, wv = 0.7 + 0.5 * hs(k * 3, j * 7), stp = nst && fl ? (Math.round(t * nst) % 2 ? 0.85 : 1) : 1;
        const base = fl ? [80, 64, 50] : [58, 48, 42]; C.push(...base.map((v, q) => Math.min(255, (v * wv * stp + tor * [40, 22, 8][q] * (fl ? 0.6 : 1)) * (1 - 0.5 * fr)))); }); }
    for (let k = 0; k < steps; k++) for (let j = 0; j < R; j++) { const a0 = k * R + j, a1 = k * R + (j + 1) % R, b0 = a0 + R, b1 = a1 + R; I.push(a0, b0, a1, a1, b0, b1); }
    /* 通路の口のまわりの岩の壁（穴のまわりの黒いすき間をふさぐ）。でこぼこの岩肌で、まん中に通路の形の穴 */
    const inHole = (x, y) => { const ax = Math.abs(x); return ax < 2.55 && y < (ax < 2.4 ? 2.4 + 0.62 * (1 - (ax / 2.4) ** 2) : 2.3); };
    /* 両はしに、細い所から部屋のトンネルの壁まで届く縁をつける（段差のすき間から外の闇が見えていた） */
    [[z0, y0], [z1, y1]].forEach(([zc, yc]) => { const b0 = P.length / 3; ring.forEach(([x, y]) => { [0.85, 1.25].forEach(sc => { P.push(x * sc, yc + (y ? (y - 1.45) * sc + 1.45 : -0.02) * (sc > 1 && y ? 1 : 1), zc); C.push(46, 38, 33); }); });
      for (let j = 0; j < R; j++) { const a0 = b0 + j * 2, a1 = b0 + ((j + 1) % R) * 2; I.push(a0, a0 + 1, a1, a1, a0 + 1, a1 + 1); } });
    /* （通路の口の岩の輪は、近くで見ると大きな板に見えたのでやめた。穴を通路の内側より少し小さくして、すき間ができないようにした） */
    const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
    const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(C), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW); return { pb, cb, ib, n: I.length, z0, z1, y0, y1, off, i: a.i }; }
  const CORR = []; for (let i = 0; i + 1 < n; i++) CORR.push(corridor(rooms[i], rooms[i + 1]));
  // たいまつ：部屋の出入口の両わきと、通路に6歩ごと（通路が真っ暗だった）
  const TORCH = []; rooms.forEach((Rm, i) => { if (i > 0) TORCH.push([-3.35, Rm.Y + 2.3, Rm.Z + 7.6, i, 1], [3.35, Rm.Y + 2.3, Rm.Z + 7.6, i, 1]); if (i < n - 1) TORCH.push([-3.35, Rm.Y + 2.3, Rm.Z - 7.6, i, -1], [3.35, Rm.Y + 2.3, Rm.Z - 7.6, i, -1]); });
  CORR.forEach(C => { const L = C.z0 - C.z1, k = Math.max(1, Math.round(L / 6)); for (let j = 1; j < k; j++) { const t = j / k, z = C.z0 - L * t, y = C.y0 + (C.y1 - C.y0) * t; TORCH.push([C.off(z) + (j % 2 ? -2.2 : 2.2), y + 2.0, z]); } });
  const mkTex = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
  const FLAME = mkTex(32, 64, (g, w, h) => { const gr = g.createRadialGradient(16, 44, 1, 16, 40, 22); gr.addColorStop(0, "rgba(255,250,210,1)"); gr.addColorStop(0.3, "rgba(255,190,80,.9)"); gr.addColorStop(0.7, "rgba(230,90,20,.35)"); gr.addColorStop(1, "rgba(120,30,0,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(16, 40, 11, 24, 0, 0, 6.3); g.fill(); });
  /* 通路の罠（床の絵と、立っている部分）。部屋の手前の通路に、置いた数だけ並ぶ */
  const TRT = {
    spike: mkTex(64, 64, (g) => { g.fillStyle = "#3a332d"; g.fillRect(6, 6, 52, 52); g.strokeStyle = "#191512"; g.lineWidth = 3; g.strokeRect(6, 6, 52, 52); g.fillStyle = "#0d0b09"; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(14 + x * 12, 14 + y * 12, 2.6, 0, 7); g.fill(); } }),
    pit: mkTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 4, 32, 32, 30); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.7, "rgba(6,4,3,1)"); gr.addColorStop(0.85, "rgba(70,52,36,.95)"); gr.addColorStop(1, "rgba(40,30,22,0)"); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = "rgba(110,80,50,.8)"; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(10 + k * 9, 6 + (k % 2) * 4); g.lineTo(14 + k * 8, 58 - (k % 3) * 3); g.stroke(); } }),
    poison: mkTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 3, 32, 32, 30); gr.addColorStop(0, "rgba(120,220,80,.95)"); gr.addColorStop(0.6, "rgba(60,140,40,.85)"); gr.addColorStop(1, "rgba(30,70,20,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 32, 30, 26, 0, 0, 7); g.fill(); g.fillStyle = "rgba(200,255,160,.7)"; [[22, 26, 3], [40, 36, 2], [30, 42, 2.5]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }),
    net: mkTex(64, 64, (g) => { g.fillStyle = "rgba(60,50,38,.5)"; g.fillRect(0, 0, 64, 64); }) };
  const TRU = {
    spike: mkTex(64, 32, (g) => { g.fillStyle = "#c9c2b6"; g.strokeStyle = "#2a2420"; g.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const x = 5 + k * 9, h = 18 + (k % 3) * 6; g.beginPath(); g.moveTo(x - 3, 32); g.lineTo(x, 32 - h); g.lineTo(x + 3, 32); g.closePath(); g.fill(); g.stroke(); } }),
    net: mkTex(64, 96, (g) => { g.strokeStyle = "#e6ddc6"; g.lineWidth = 2.4; for (let k = 0; k <= 6; k++) { g.beginPath(); g.moveTo(4 + k * 9.3, 0); g.quadraticCurveTo(4 + k * 9.3 + (k - 3) * 2, 50, 4 + k * 9.3 + (k - 3) * 3, 92); g.stroke(); } for (let m = 0; m <= 7; m++) { g.beginPath(); g.moveTo(2, m * 13); g.quadraticCurveTo(32, m * 13 + 5, 62, m * 13); g.stroke(); } g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 64, 5); }) };
  const trapSpots = C => { let T = []; try { T = (typeof trapsOf24 === "function" ? trapsOf24(S.path[C.i + 1]) : []) || []; } catch (e) {} const L = C.z0 - C.z1; return T.map((tp, k) => { const t = 0.3 + 0.4 * (T.length > 1 ? k / (T.length - 1) : 0.5), z = C.z0 - L * t, nst = Math.abs(C.y1 - C.y0) / 0.38; return { k: tp.k, lv: tp.lv || 0, x: C.off(z), z, y: C.y0 + (C.y1 - C.y0) * (nst ? Math.round(t * nst) / nst : t) }; }); };
  CORR.forEach(C => { C.traps = trapSpots(C); });
  const SHADOW = mkTex(64, 32, (g) => { const gr = g.createRadialGradient(32, 16, 2, 32, 16, 30); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 32); });
  // 部屋の形を読む（近い部屋から）
  const loadRoom = R => { if (R.mb || R.loading) return; R.loading = 1; fpGrid26(R.kind).then(g => { R.G = g; }).catch(() => {}); fpMesh26(R.kind).then(m => { const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
    const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, m.col, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); R.mb = { pb, cb, ib, n: m.T * 3 }; }).catch(e => { R.err = String(e.message || e); }); };
  // 魔物（部屋ごと）
  const mkActs = R => { const ms = S.mons.filter(m => m.home === R.i).slice(0, 10); let cast = [];
    /* 仕事どおりに置く：掘る子は岩の前、稽古の子は打ちこみ台のまわり、休む子は寝床（昼の見下ろしと同じ） */
    const job = m => { try { if (typeof restLeft7 === "function" && restLeft7(S, m)) return "sleep"; } catch (e) {} let j = null; try { j = peekMon24(m, R.i).job; } catch (e) {} return j === "mine" ? "mine" : j === "train" ? "train" : j === "watch" ? "watch" : j === "nest" ? "nest" : j === "bed" ? "sleep" : "idle"; };
    try { cast = HAI25.place(R.on, ms.map(m => ({ sp: m.sp, evo: m.evos || 0, n: 1, act: job(m), id: m.id })), 11 + R.i * 17); } catch (e) {}
    R.acts = cast.map((c, k) => ({ m: ms.find(x => x.id === c.id) || ms[k],   /* 並べると順番が変わる：名前がちがう子に出ていた */ sp: c.sp, evo: c.evo || 0, x: c.o[0], z: -c.o[2], r: Math.random() * 6.28, hx: c.o[0], hz: -c.o[2], tx: c.o[0], tz: -c.o[2], wait: 1 + Math.random() * 3, ph: Math.random() * 6, walking: false, dist: 0, mode: c.mode || "idle", y: c.y || 0, look: c.look ? [c.look[0], -c.look[1]] : null, rk: c.rk ? [c.rk[0], -c.rk[1], c.rk[2], c.rk[3]] : null, boss: !!c.boss,
      stay: /^(mine|slash|lift|spar|sleep|nest|watch)$/.test(c.mode) || !!c.boss }));
    /* 稽古：2人1組の手合わせと、人形を叩く子をまぜる（3人以上なら1人は人形へ） */
    const tr = R.acts.filter(a => /^(slash|lift|spar)$/.test(a.mode)), np = Math.floor((tr.length - (tr.length >= 3 ? 1 : 0)) / 2);
    for (let p = 0; p < np; p++) { const A = tr[p * 2], B = tr[p * 2 + 1], ph = Math.random() * 9; A.mode = B.mode = "duel"; A.pt = B; B.pt = A; A.role = 0; B.role = 1; A.dph = B.dph = ph; A.stay = B.stay = true; } };
  rooms.forEach(mkActs);
  /* 罠番は昼、自分の部屋の手前の通路で罠を手入れしている（罠が置いてあるだけに見えた） */
  const keepers = () => CORR.forEach(C => { const R = rooms[C.i + 1], tp = (C.traps || [])[0]; if (!R || !tp || typeof keeper24 !== "function") return; let k = null; try { k = keeper24(S, R.i); } catch (e) {} if (!k) return; const a = (R.acts || []).find(x => x.m && x.m.id === k.id); if (!a) return;
    a.x = a.hx = a.tx = tp.x + 1.1; a.z = a.hz = a.tz = tp.z - R.Z + 0.4; a.stay = true; a.walking = false; a.mode = "mine"; a.rk = null; a.r = Math.atan2(-1.1, -0.4); a.keep29 = 1; });
  keepers();
  // 看板（部屋の入口の右）
  const signCv = R => { const c = document.createElement("canvas"); c.width = 128; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#5a3a22"; g.fillRect(58, 40, 12, 56); g.fillStyle = "#7a5432"; g.fillRect(6, 6, 116, 46); g.strokeStyle = "#2a1a0e"; g.lineWidth = 4; g.strokeRect(6, 6, 116, 46);
    g.fillStyle = "#f3e2c0"; g.font = "bold 20px sans-serif"; g.textAlign = "center"; g.fillText(R.name, 64, 37); return c; };
  rooms.forEach(R => { R.sign = signCv(R); R.sx = 4.4; R.sz = 10.5; });
  // 主（プレイヤー）
  const r0 = (typeof roomSel === "number" && rooms[roomSel]) ? roomSel : 0, P = (window.__fpLast26 && window.__fpLast26.n === n && roomSel === window.__fpLast26.sel) ? window.__fpLast26.P : { x: 0, y: rooms[r0].Y, z: rooms[r0].Z + 3, yaw: 0, pit: -0.18, eye: 3.3, seg: "r0" }; window.__fpLast26 = { n, sel: roomSel, P };   /* 前に歩いていた所から。選んだ部屋があればそこから */   /* 部屋の中ほどから。入口の穴の中から始まって、壁しか見えなかった */
  if (!P.set) { P.set = 1; const A = []; if (A.length) {   /* 奥（次の部屋の方）を向いて始める */ const cx = A.reduce((s, a) => s + a.x, 0) / A.length, cz = A.reduce((s, a) => s + a.z, 0) / A.length - 3; P.yaw = Math.atan2(cx - P.x, -(cz)); } } window.__fp26 = { P, where: (x, z) => where(x, z), rooms };
  /* (x, zl) のまわり半径 rad に、高さ h の体が入るか */
  const gAt = (G, x, zl) => { const ix = Math.floor((x - G.x0) / G.c), iz = Math.floor((zl - G.z0) / G.c); return ix < 0 || iz < 0 || ix >= G.W || iz >= G.H ? -1 : iz * G.W + ix; };
  const gFree = (G, x, zl, rad, h) => { for (let k = 0; k < 9; k++) { const an = k * 0.785, rr = k === 8 ? 0 : rad, j = gAt(G, x + Math.cos(an) * rr, zl + Math.sin(an) * rr); if (j < 0 || G.fl[j] === 255 || G.cl[j] / 20 < h) return false; } return true; };
  const floorY = (R, x, zl) => { const G = R.G; if (!G) return 0; const j = gAt(G, x, zl); return j < 0 || G.fl[j] === 255 ? 0 : Math.max(-0.3, Math.min(0.5, G.fl[j] / 100 - 0.5)); };
  const sepOK = (R, a, x, zl, useT) => (R.acts || []).every(b => b === a || b === a.pt || Math.hypot((useT ? b.tx : b.x) - x, (useT ? b.tz : b.z) - zl) >= 0.45 + ((a.H || 1.6) + (b.H || 1.6)) * 0.22);   /* ほかの子と重ならない */
  const fitsM = (R, a, x, zl) => { if (Math.abs(x) < 2.9 && (zl < -2.2 || zl > 7.0)) return false;   /* 出入口のトンネルには入らない（通り道をふさいで進めなかった） */ const G = R.G; if (!G) return floorOK(R, x, zl); return gFree(G, x, zl, Math.max(0.3, (a.H || 1.6) * 0.3), (a.H || 1.6) * 0.9 + (DHOV25[a.sp] ? 0.9 : 0)); };
  const floorOK = (R, x, zl, me) => { if (R.G) return gFree(R.G, x, zl, me ? 0.45 : 0.5, me ? P.eye + 0.2 : 1.5);   /* 壁の手前で止まる（顔が壁にくっついて茶色一色になった） */ const sd = shapeSd25(R.SH, x / SW25[0], -zl / SW25[1]); return sd < -0.2 && (!R.OBS.some(([ox, oz, or]) => Math.hypot(x - ox, -zl - oz) < or + 0.55)); };   /* 部屋の形の前後は、主が進む向きと逆（門が手前・玉座が奥） */   /* 主は真ん中の道（入口→奥の坑道）なら柵もまたいで通れる */
  // ある場所が歩けるか。どこにいるか（部屋 i ／ 通路 i）と床の高さを返す
  function where(x, z){ for (let i = 0; i < n; i++) { const R = rooms[i], zl = z - R.Z; if (zl > FPK26.RZ0 - 0.01 && zl <= FPK26.RZ1) {
        const door = Math.abs(x) < 2.2 && ((zl > 7.5 && i > 0) || (zl < fpBZ26(R.kind) + 0.4 && i < n - 1));   /* 入口の部屋の前の穴（外）へは出られない */
        return (floorOK(R, x, zl, 1) || door) ? { k: "r", i, y: R.Y + (door ? 0 : floorY(R, x, zl)), tight: door } : null;   /* トンネルの中はいつも「通路あつかい」（目線を下げ、真ん中へ寄せる） */ } }
    for (let i = 0; i + 1 < n; i++) { const C = CORR[i]; if (z <= Math.max(C.z0, rooms[i].Z + FPK26.RZ0 + 0.05) && z >= Math.min(C.z1, rooms[i + 1].Z + FPK26.RZ1 - 0.05)) {   /* 部屋のはしと通路の入口のあいだで止まらない */ const cx = C.off(z); if (Math.abs(x - cx) >= 2.2) return null;   /* 部屋のトンネルと同じ幅（境目で引っかかって止まった）。通路はうねるので、真ん中は cx */ const t = (C.z0 - z) / (C.z0 - C.z1), nst = Math.abs(C.y1 - C.y0) / 0.38; return { k: "c", i, cx, y: C.y0 + (C.y1 - C.y0) * (nst ? Math.round(t * nst) / nst : t), tight: true }; } }
    return null; }
  const los = (wx, wz) => { const dx = wx - P.x, dz = wz - P.z, L = Math.hypot(dx, dz), k = Math.ceil(L / 0.8); for (let j = 1; j < k; j++) { const t = j / k; if (!where(P.x + dx * t, P.z + dz * t)) return false; } return true; };   /* 壁の向こうの子の名札は出さない */
  // 指：左は歩く（スティック）、右は見回す。動かさずに離したらタップ
  const stick = wrap.querySelector(".f26stick"), knob = stick.querySelector("i"); const mv = { x: 0, y: 0 }; const touches = new Map();
  cv.style.touchAction = "none";
  wrap.addEventListener("pointerdown", e => { if (e.target.closest(".f26menu,.f26top,button")) return; const [ex, ey] = loc(e), left = ex < VW() * 0.42 && ey > VH() * 0.45; if (left) P.auto = null;
    touches.set(e.pointerId, { left, x0: ex, y0: ey, x: ex, y: ey, t0: performance.now(), moved: 0 }); try { wrap.setPointerCapture(e.pointerId); } catch (er) {}
    if (left) { stick.style.left = (ex - 60) + "px"; stick.style.top = (ey - 60) + "px"; stick.classList.add("on"); } });
  wrap.addEventListener("pointermove", e => { const T = touches.get(e.pointerId); if (!T) return; const [ex, ey] = loc(e), dx = ex - T.x, dy = ey - T.y; T.moved += Math.abs(dx) + Math.abs(dy); T.x = ex; T.y = ey;
    if (T.left) { let ax = T.x - T.x0, ay = T.y - T.y0; const L = Math.hypot(ax, ay), m = 50; if (L > m) { ax *= m / L; ay *= m / L; } mv.x = ax / m; mv.y = ay / m; knob.style.transform = `translate(${ax}px,${ay}px)`; }
    else { P.yaw += dx * 0.0022; P.pit = Math.max(-0.9, Math.min(0.6, P.pit - dy * 0.002)); } });   /* 見回しはゆっくり */
  const up = e => { const T = touches.get(e.pointerId); if (!T) return; touches.delete(e.pointerId);
    if (T.left) { mv.x = mv.y = 0; knob.style.transform = ""; stick.classList.remove("on"); stick.style.left = stick.style.top = ""; }
    if (T.moved < 10 && performance.now() - T.t0 < 400) { const [ex, ey] = loc(e); tap(ex, ey); } };
  wrap.addEventListener("pointerup", up); wrap.addEventListener("pointercancel", up);
  // 画面に映す
  const persp = (fy, as, nn, ff) => { const t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (ff + nn) / (nn - ff), -1, 0, 0, 2 * ff * nn / (nn - ff), 0]; };
  const look = (e, c) => { const f = V3.n(V3.s(c, e)), s = V3.n(V3.x(f, [0, 1, 0])), u = V3.x(s, f); return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -V3.d(s, e), -V3.d(u, e), V3.d(f, e), 1]; };
  const mm = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  let VP = null, W = 1, H = 1, EYE = [0, 0, 0], SHK = 0;
  const toScr = (x, y, z) => { const v = [x, y, z, 1], o = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) o[i] += VP[k * 4 + i] * v[k]; if (o[3] <= 0.1) return null; return [(o[0] / o[3] * 0.5 + 0.5) * VW(), (0.5 - o[1] / o[3] * 0.5) * VH(), o[3]]; };
  // タップ：近くの魔物 → その場のメニュー、看板 → 部屋の画面
  function tap(sx, sy){ if (!VP) return; let best = null;
    /* 「▼次の部屋へ／▲前の部屋へ」の札を押すと、そこまで自動で歩く */ { const D = (window.__fpDoor26 || []).find(d => Math.abs(sx - d.x) < 70 && Math.abs(sy - d.y) < 26); if (D) { P.auto = { to: curRoom + D.dir }; toast(D.dir > 0 ? "▼ 次の部屋へ歩く（スティックで止まる）" : "▲ 前の部屋へ歩く（スティックで止まる）"); return; } }
    rooms.forEach(R => { if (Math.abs(R.i - curRoom) > 1) return;
      (R.acts || []).forEach(a => { const s = toScr(a.x, R.Y + (a.H || 2) * 0.5, R.Z + a.z); if (!s) return; const d = Math.hypot(s[0] - sx, s[1] - sy), wd = Math.hypot(a.x - P.x, R.Z + a.z - P.z); if (wd < 15 + (a.H || 0) && d < 70 + (a.H || 0) * 18 && (!best || d < best.d)) best = { d, a, R }; });
      const s = toScr(R.sx, R.Y + 1.8, R.Z + R.sz); if (s) { const d = Math.hypot(s[0] - sx, s[1] - sy), wd = Math.hypot(R.sx - P.x, R.Z + R.sz - P.z); if (wd < 14 && d < 60 && (!best || d < best.d)) best = { d, sign: R }; } });
    if (!best) { menu.hidden = true; return; }
    if (best.sign) { menu.hidden = true; try { peekOpen24(best.sign.i); } catch (e) {} return; }
    monMenu(best.a, best.R, sx, sy); }
  const SAY = ["主さま！", "今日も掘ってます", "勇者なんか怖くない", "腹へった…", "訓練がんばります", "ここ、住みやすいです", "眠いです…", "次の夜も任せて"];
  function monMenu(a, R, sx, sy){ const m = a.m; if (!m) return; a.walking = false; a.wait = 6; a.r = Math.atan2(P.x - a.x, P.z - (R.Z + a.z));
    const lv = m.lv || 1, nm = (typeof esc === "function" ? esc(m.nick || "") : (m.nick || "")), T0 = typeof talk28 === "function" ? talk28(m) : { line: SAY[(m.id || 0) % SAY.length], top: "idle" }, ico = t => (typeof TKICON28 !== "undefined" && TKICON28[t]) || "", qn = (typeof QUIRK !== "undefined" && QUIRK[m.quirk]) ? QUIRK[m.quirk].name : "";
    const sayH = o => `<span class="f26ico">${ico(o.top)}</span>「${typeof esc === "function" ? esc(o.line) : o.line}」`;
    menu.innerHTML = `<div class="f26mh"><b>${nm}</b> <small>Lv${lv}${qn ? "・" + qn : ""}</small></div><div class="f26say">${sayH(T0)}</div><div class="f26mb"><button data-m="more">💬 もっと話す</button><button data-m="card">📋 詳しく</button><button data-m="move">🏠 部屋を変える</button><button data-m="x">✕</button></div><div class="f26rooms" hidden></div>`;
    /* 話している子の顔を隠さないよう、画面の右側に出す */ menu.style.left = (sx > VW() * 0.55 ? 8 : Math.max(8, VW() - 262)) + "px"; menu.style.top = Math.max(70, VH() - 262) + "px"; menu.hidden = false;
    menu.querySelector('[data-m="x"]').onclick = () => { menu.hidden = true; };
    menu.querySelector('[data-m="more"]').onclick = () => { a.wait = 6; const o = typeof talk28 === "function" ? talk28(m) : T0, el = menu.querySelector(".f26say"); el.classList.remove("pop28"); void el.offsetWidth; el.classList.add("pop28"); el.innerHTML = sayH(o); try { tone16(520 + Math.random() * 200, 0, 0.05, "square", 0.03); tone16(700 + Math.random() * 200, 0.06, 0.05, "square", 0.03); } catch (e) {} };
    menu.querySelector('[data-m="card"]').onclick = () => { menu.hidden = true; try { modal = () => monCard(m.id) + ""; render(); } catch (e) {} };
    menu.querySelector('[data-m="move"]').onclick = () => { const L = menu.querySelector(".f26rooms"); L.hidden = !L.hidden;
      L.innerHTML = rooms.filter(Q => Q.i !== m.home && S.path[Q.i].kind !== "lord").map(Q => { const full = residents5(S, Q.i).length >= capOfSlot7(S, Q.i); return `<button data-r="${Q.i}" ${full ? "disabled" : ""}>${Q.name}${full ? "（満）" : ""}</button>`; }).join("") || "<small>行ける部屋がない</small>";
      L.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { const j = +b.dataset.r; m.home = j; m.job19 = null; m.job19h = j; try { save(); } catch (e) {} mkActs(rooms[R.i]); mkActs(rooms[j]); menu.hidden = true; toast(`${m.nick || ""} を ${rooms[j].name} へ`); }); }; }
  const toast = t => { const d = document.createElement("div"); d.className = "f26toast"; d.textContent = t; wrap.appendChild(d); setTimeout(() => d.remove(), 1800); };
  // 魔物の暮らし（軽く）
  function stepActs(R, dt){ (R.acts || []).forEach(a => { if (a.stay) return;
    /* 近くに来たら足を止めて、こちらを向く（気づいたら ♪） */ { const dx = P.x - a.x, dz = P.z - (R.Z + a.z), d = Math.hypot(dx, dz); if (R.i === curRoom && d < 3.4 + (a.H || 0) * 0.45) { a.walking = false; a.wait = Math.max(a.wait, 1.5); const tr = Math.atan2(dx, dz), dr = ((tr - a.r) % 6.2832 + 9.4248) % 6.2832 - 3.1416; a.r += dr * Math.min(1, dt * 5); if (!a.nt) a.nt = performance.now(); return; } else if (d > 6 + (a.H || 0) * 0.45) a.nt = 0; }
    if (!a.walking) { a.wait -= dt; if (a.wait <= 0) { for (let k = 0; k < 8; k++) { const ang = Math.random() * 6.28, d = 2 + Math.random() * 5, x = a.hx + Math.cos(ang) * d, z = a.hz + Math.sin(ang) * d; let okp = fitsM(R, a, x, z) && sepOK(R, a, x, z, 1); for (let t = 0.25; okp && t < 1; t += 0.25) okp = fitsM(R, a, a.x + (x - a.x) * t, a.z + (z - a.z) * t); if (okp) { a.tx = x; a.tz = z; a.walking = true; break; }   /* 体の大きさで通れる所だけ（大きい子が壁にめりこんでいた） */ } a.wait = 2 + Math.random() * 4; } return; }
    const dx = a.tx - a.x, dz = a.tz - a.z, L = Math.hypot(dx, dz); if (L < 0.1) { a.walking = false; return; } const s = Math.min(L, 2.2 * Math.sqrt(a.mult || 1) * dt); a.x += dx / L * s; a.z += dz / L * s; a.dist += s; a.r = Math.atan2(dx, dz); }); }
  let curRoom = 0, lastT = performance.now(), ft = [];
  const FPQ = window.__FPQ29 = window.__FPQ29 || { q: 1, t: 0 };
  function loop(now){ if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.max(0.001, Math.min(0.1, (now - lastT) / 1000)); lastT = now; ft.push(dt); if (ft.length > 20) ft.shift(); fpsEl.textContent = Math.round(ft.length / ft.reduce((x, y) => x + y, 0)) + "fps";
    const busy = !!document.querySelector("#peek24[style*='flex'], .modal") ; if (busy) return;
    // 歩く（壁で止まったら、横すべり）
    /* 重い端末でも同じ速さで歩けるように、1コマで進む量は細かく分けて当たりを見る（前は10fps以下だとほとんど進まなかった） */
    if (P.auto) { const T = rooms[P.auto.to]; if (!T) P.auto = null; else { const dir = Math.sign(T.Z - rooms[curRoom].Z) || -1, zl = P.z - T.Z;
        if (P.auto.lz != null && Math.abs(P.z - P.auto.lz) < 0.05 && (P.auto.st = (P.auto.st || 0) + dt) > 1.2) { P.auto = null; mv.x = mv.y = 0; }   /* 進めなくなったら止める（部屋の入口で歩き続けていた） */
        else if (curRoom === P.auto.to && (dir < 0 ? zl < 7 : zl > -1)) { P.auto = null; mv.x = mv.y = 0; } else { const tz = P.z + dir * 5, tx = (() => { const w = where(0, tz); if (w && w.cx != null) return w.cx; for (const C of CORR) if (tz <= C.z0 && tz >= C.z1) return C.off(tz); return 0; })(), want = Math.atan2(tx - P.x, -(tz - P.z)), dy = Math.atan2(Math.sin(want - P.yaw), Math.cos(want - P.yaw)); P.yaw += dy * Math.min(1, dt * 4); mv.x = 0; mv.y = -1; if (P.auto) { if (P.auto.lz == null || Math.abs(P.z - P.auto.lz) >= 0.05) { P.auto.lz = P.z; P.auto.st = 0; } } } } }
    const dtw = Math.min(0.3, Math.max(0.001, (now - (P.lastW || now)) / 1000)); P.lastW = now; const nSub = Math.max(1, Math.ceil(8 * dtw / 0.3));
    for (let sub = 0; sub < nSub; sub++) { const sp = 8 * dtw / nSub, fx = Math.sin(P.yaw), fz = -Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = Math.sin(P.yaw);
    if (mv.x || mv.y) { const dx = (-mv.y * fx + mv.x * rx) * sp, dz = (-mv.y * fz + mv.x * rz) * sp;
      const hitM = (x, z) => { const R = rooms[curRoom]; return (R.acts || []).some(a => Math.hypot(R.Z + a.z - z, a.x - x) < Math.max(1.5, (a.H || 0) * 0.4) && Math.hypot(R.Z + a.z - z, a.x - x) < Math.hypot(R.Z + a.z - P.z, a.x - P.x)); };   /* 魔物に重ならない */
      if (!where(P.x, P.z)) { for (let r = 0.25; r < 6; r += 0.25) { let f = 0; for (let k = 0; k < 16; k++) { const an = k / 16 * 6.2832; if (where(P.x + Math.cos(an) * r, P.z + Math.sin(an) * r)) { P.x += Math.cos(an) * r; P.z += Math.sin(an) * r; f = 1; break; } } if (f) break; } }   /* 岩の中に立っていたら外へ出す */
      let ok = false; for (const an of [0, 0.5, -0.5, 1.0, -1.0]) { const c = Math.cos(an), sn = Math.sin(an), ex = dx * c - dz * sn, ez = dx * sn + dz * c; if (where(P.x + ex, P.z + ez) && !hitM(P.x + ex, P.z + ez)) { P.x += ex; P.z += ez; ok = true; break; } }   /* ぶつかったら少し向きを変えて回りこむ */
      if (!ok) { if (where(P.x + dx, P.z)) P.x += dx; else if (where(P.x, P.z + dz)) P.z += dz; } } }
    if (mv.x || mv.y) { const W1 = where(P.x, P.z); if (W1 && W1.tight) { const cx = W1.cx || 0; P.x = cx + (P.x - cx) * Math.max(0, 1 - dt * 2.5); } }   /* 坑道・通路では真ん中へ寄せる（ふちで引っかかって進めなかった） */
    const W0 = where(P.x, P.z) || { k: "r", i: curRoom, y: rooms[curRoom].Y, tight: false }; P.y += (W0.y - P.y) * Math.min(1, dt * 10); P.eye += ((W0.tight ? 1.75 : 2.35) - P.eye) * Math.min(1, dt * 4);
    if (W0.k === "r") curRoom = W0.i; const R0 = rooms[curRoom]; whereB.textContent = W0.k === "c" || W0.tight ? "通路" : R0.name; whereS.textContent = `B${R0.f + 1}`;
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 1, curRoom + 1); i++) { loadRoom(rooms[i]); stepActs(rooms[i], dt); }
    if (msg.isConnected && R0.mb) msg.remove(); if (R0.err) msg.textContent = R0.err;
    if (ft.length >= 20) { const fps = ft.length / ft.reduce((x, y) => x + y, 0); FPQ.t += dt; if (FPQ.t > 1.5) { FPQ.t = 0; if (fps < 26 && FPQ.q > 0.5) FPQ.q = Math.max(0.5, FPQ.q - 0.15); else if (fps > 50 && FPQ.q < 1) FPQ.q = Math.min(1, FPQ.q + 0.1); } }   /* 重い端末では自動で解像度を下げる（なめらかさを優先） */
    const dpr = Math.min(2, window.devicePixelRatio || 1) * FPQ.q, r = { width: cv.clientWidth, height: cv.clientHeight }; W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0.01, 0.008, 0.008, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    P.walk = (P.walk || 0) + ((mv.x || mv.y) ? Math.hypot(mv.x, mv.y) * dt * 8 : 0); const bob = (mv.x || mv.y) ? Math.sin(P.walk * 1.9) * 0.07 : 0; EYE = [P.x, P.y + P.eye + bob + SHK * Math.sin(now / 1000 * 47), P.z]; SHK *= Math.pow(0.02, dt); const dir = [Math.sin(P.yaw) * Math.cos(P.pit), Math.sin(P.pit), -Math.cos(P.yaw) * Math.cos(P.pit)];
    VP = mm(persp(1.15, W / H, 0.15, 120), look(EYE, [EYE[0] + dir[0], EYE[1] + dir[1], EYE[2] + dir[2]]));
    gl.enable(gl.DEPTH_TEST); gl.useProgram(PM.p); gl.uniformMatrix4fv(PM.U("VP"), false, new Float32Array(VP)); gl.uniform3fv(PM.U("EYE"), EYE);
    /* 出入口のたいまつは、地図が読めたら本当の壁の位置へ（宙に浮いていた） */ TORCH.forEach(t => { if (t[3] == null || t[5]) return; const R = rooms[t[3]]; if (!R.G) return; t[5] = 1; const sg = t[4], z0 = sg < 0 ? -2.8 : 7.3; for (let k = 0; k < 60; k++) { const zl = z0 + sg * k * 0.25, j = gAt(R.G, t[0], zl); if (j < 0 || R.G.fl[j] === 255 || R.G.cl[j] / 20 < 2.6) { t[2] = R.Z + zl - sg * 0.55; return; } } });
    const LT6 = TORCH.map(t => [t, (t[0] - EYE[0]) ** 2 + (t[1] - EYE[1]) ** 2 + (t[2] - EYE[2]) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 6); while (LT6.length < 6) LT6.push([[0, -999, 0], 1e9]);
    gl.uniform3fv(PM.U("LT"), new Float32Array(LT6.flatMap(o => o[0]))); gl.uniform1fv(PM.U("LF"), new Float32Array(LT6.map((o, j) => o[0][1] < -900 ? 0 : 1.0 * (0.86 + 0.1 * Math.sin(now / 1000 * 11 + j * 2.1) + 0.04 * Math.sin(now / 1000 * 27 + j)))));
    const la = PM.A("ap"), lc = PM.A("ac"); gl.enableVertexAttribArray(la); gl.enableVertexAttribArray(lc);
    const draw = (B, off, psc, short, CM, ri) => { gl.uniform3fv(PM.U("OFF"), off); gl.uniform1f(PM.U("PSC"), psc); gl.uniform3fv(PM.U("SC"), short ? [1, 1, -1] : [1, 1, 1]); gl.uniform1f(PM.U("YS"), ri != null ? FPYS26 : 1);   /* 部屋の天井を高く（腰より上だけのばす：置き物の形はそのまま） */ gl.uniform4f(PM.U("DR"), 0, 0, 0, ri != null ? fpBZ26(rooms[ri].kind) : -7); gl.uniformMatrix3fv(PM.U("CM"), false, new Float32Array([0, 3, 6, 1, 4, 7, 2, 5, 8].map(j => CM.M[j]))); gl.uniform3fv(PM.U("CO"), CM.O);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pb); gl.vertexAttribPointer(la, 3, short ? gl.SHORT : gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, B.cb); gl.vertexAttribPointer(lc, 3, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.ib); gl.drawElements(gl.TRIANGLES, B.n, gl.UNSIGNED_INT, 0); };
    const ID = { M: [1, 0, 0, 0, 1, 0, 0, 0, 1], O: [0, 0, 0] };
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 1, curRoom + 1); i++) { const R = rooms[i]; if (R.mb) draw(R.mb, [0, R.Y, R.Z], 0.01, true, R.CM, i); if (CORR[i]) draw(CORR[i], [0, 0, 0], 1, false, R.CM); if (i > 0 && CORR[i - 1]) draw(CORR[i - 1], [0, 0, 0], 1, false, rooms[i - 1].CM); }
    gl.disableVertexAttribArray(lc);
    // 魔物と看板
    gl.useProgram(PB.p); gl.uniformMatrix4fv(PB.U("VP"), false, new Float32Array(VP)); const lq = PB.A("aq"); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
    const Rr = [Math.cos(P.yaw), 0, Math.sin(P.yaw)];
    // 足もとの影（ドット絵が浮いて見えた）
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(PB.U("AM"), 1); gl.uniform1f(PB.U("FL"), 0); gl.uniform4f(PB.U("UR"), 0, 0, 1, 1); gl.uniform1f(PB.U("LB"), 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texOf(SHADOW)); gl.uniform1i(PB.U("tx"), 0); gl.uniform3f(PB.U("UPV"), 0, 0, 1); gl.uniform3f(PB.U("R"), 1, 0, 0);
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 1, curRoom + 1); i++) { const R = rooms[i]; (R.acts || []).forEach(a => { if (DHOV25[a.sp]) return; const ss = Math.max(1, (a.H || 1.6) * 0.42); gl.uniform3f(PB.U("C"), a.x, R.Y + floorY(R, a.x, a.z) + 0.05, R.Z + a.z); gl.uniform4f(PB.U("Q"), -0.9 * ss, -0.5 * ss, 1.8 * ss, 1.0 * ss); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); }
    /* 通路の罠：床の絵（毒はゆらゆら光る） */
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 2, curRoom + 1); i++) (CORR[i].traps || []).forEach(tp => { const tx = TRT[tp.k]; if (!tx) return; const d = Math.hypot(tp.x - P.x, tp.z - P.z), sz = tp.k === "pit" ? 3.4 : tp.k === "net" ? 2.6 : 3.0;
      gl.bindTexture(gl.TEXTURE_2D, texOf(tx)); gl.uniform1f(PB.U("LB"), (0.45 + 0.8 * Math.exp(-d / 6)) * (tp.k === "poison" ? 0.85 + 0.25 * Math.sin(now / 300 + tp.z) : 1)); gl.uniform3f(PB.U("C"), tp.x, tp.y + 0.03, tp.z); gl.uniform4f(PB.U("Q"), -sz / 2, -sz / 2, sz, sz); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    gl.uniform1f(PB.U("LB"), 1);
    gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(PB.U("AM"), 0); gl.uniform3f(PB.U("UPV"), 0, 1, 0);
    /* 通路の罠：立っている部分（トゲ・つるした網）。こちらを向く板 */
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 2, curRoom + 1); i++) (CORR[i].traps || []).forEach(tp => { const tx = TRU[tp.k]; if (!tx) return; const d = Math.hypot(tp.x - P.x, tp.z - P.z);
      gl.bindTexture(gl.TEXTURE_2D, texOf(tx)); gl.uniform1f(PB.U("LB"), 0.45 + 0.8 * Math.exp(-d / 6)); gl.uniform3fv(PB.U("R"), Rr);
      if (tp.k === "spike") { gl.uniform3f(PB.U("C"), tp.x, tp.y, tp.z); gl.uniform4f(PB.U("Q"), -1.3, 0, 2.6, 0.55 + 0.15 * tp.lv); }
      else { gl.uniform3f(PB.U("C"), tp.x, tp.y, tp.z); gl.uniform4f(PB.U("Q"), -1.4, 1.1, 2.8, 2.2); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(n - 1, curRoom + 1); i++) { const R = rooms[i];
      { const d = Math.hypot(R.sx - P.x, R.Z + R.sz - P.z); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texOf(R.sign)); gl.uniform1i(PB.U("tx"), 0); gl.uniform1f(PB.U("FL"), 0); gl.uniform4f(PB.U("UR"), 0, 0, 1, 1); gl.uniform1f(PB.U("LB"), 0.55 + 0.6 * Math.exp(-d / 6));
        gl.uniform3f(PB.U("C"), R.sx, R.Y, R.Z + R.sz); gl.uniform3fv(PB.U("R"), Rr); gl.uniform4f(PB.U("Q"), -1.3, 0, 2.6, 1.95); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      (R.acts || []).forEach(a => { const o = dspr25(a.sp, a.evo); if (!o || !o.ok) return;
        /* 大きい種族はもっと大きく（ドラゴンが人の背丈くらいでがっかりした）。天井 6.6 の手前で止める */
        if (!a.mult) { const H0 = ((o.foot || 122) - (o.top || 0)) / (o.ppu || 36), q = Math.min(1, Math.max(0, (H0 - 2.2) / 2.4)), m0 = 1 + 0.55 * q * q * (3 - 2 * q); a.mult = Math.min(m0, 5.9 / H0); a.H = H0 * a.mult; }
        /* 置いた場所が壁や岩にかかっていたら、近くの入れる所へずらす（昼の配置は2Dの形なので3Dではめりこむことがあった） */
        if (R.G && !a.fixd && !(a.y > 0) && a.mode !== "duel" && (a.mode !== "mine" || a.rkSet || !o.bip)) { a.fixd = 1; if (!fitsM(R, a, a.x, a.z) || !sepOK(R, a, a.x, a.z)) { let got = null; for (let r = 0.25; r < 9 && !got; r += 0.25) for (let k = 0; k < 16; k++) { const an = k / 16 * 6.2832, x = a.x + Math.cos(an) * r, z = a.z + Math.sin(an) * r; if (fitsM(R, a, x, z) && sepOK(R, a, x, z)) { got = [x, z]; break; } } if (got) { a.x = a.hx = a.tx = got[0]; a.z = a.hz = a.tz = got[1]; } } }
        /* 手合わせの2人：向かい合わせに置く（体の大きさぶん離す） */
        if (a.mode === "duel" && R.G && !a.duelSet && a.pt && a.mult && a.pt.mult) { const A = a.role ? a.pt : a, B = a.role ? a : a.pt, gap = 1.5 + (A.H + B.H) * 0.3; let got = null;
          for (let r = 0; r < 6 && !got; r += 0.5) for (let k = 0; k < 12 && !got; k++) { const an = k / 12 * 6.2832, cx = A.x + Math.cos(an * 1.7) * r, cz = A.z + Math.sin(an * 1.7) * r, dx = Math.cos(an) * gap / 2, dz = Math.sin(an) * gap / 2;
            if (fitsM(R, A, cx - dx, cz - dz) && fitsM(R, B, cx + dx, cz + dz) && sepOK(R, A, cx - dx, cz - dz) && sepOK(R, B, cx + dx, cz + dz)) got = [cx - dx, cz - dz, cx + dx, cz + dz]; }
          if (got) { A.x = A.hx = A.tx = got[0]; A.z = A.hz = A.tz = got[1]; B.x = B.hx = B.tx = got[2]; B.z = B.hz = B.tz = got[3]; } A.duelSet = B.duelSet = A.fixd = B.fixd = 1; }
        if (a.mode === "mine" && a.rk && !a.rkSet && !o.bip && a.mult) { a.rkSet = 1; const [cx, cz, hw, hz] = a.rk, dx = a.x - cx, dz = a.z - cz, e = Math.hypot(dx / hw, dz / hz) || 1, L = Math.hypot(dx, dz) || 1, off = 0.35 + (a.H || 1) * 0.25; a.x = cx + dx / e * 1.25 + dx / L * off; a.z = cz + dz / e * 1.25 + dz / L * off; a.look = [cx, cz]; }   /* 手のない子も岩のそばへ */
        if (a.mode === "duel" && a.pt) a.look = [a.pt.x, a.pt.z];
        if (a.look && !a.walking && a.mode !== "idle") a.r = Math.atan2(a.look[0] - a.x, a.look[1] - a.z);   /* 仕事の相手の方を向く（13方向の絵で正しく見えるように） */
        const gy = floorY(R, a.x, a.z); const wx = a.x, wz = R.Z + a.z, WS = dwalk25(a.sp, a.evo), view = Math.atan2(EYE[0] - wx, EYE[2] - wz); let rel = ((a.r - view) % 6.2832 + 9.4248) % 6.2832 - 3.1416;
        const ai = Math.min(12, Math.round(Math.abs(rel) / Math.PI * 12)), flip = rel < 0 && ai > 0 && ai < 12, ppu = o.ppu || 36; let im, cx, cy, cw, ch, hs, foot, ox = 0, oy = 0, bob = 0;
        /* 仕事中の子：横向きの「掘る」「打ちこむ」「寝る」コマ。向きは相手（岩・台）が画面の右か左かで決める */
        const T = now / 1000 + a.ph, lx = a.look ? a.look[0] : a.x + Math.sin(a.r), lz = a.look ? a.look[1] : a.z + Math.cos(a.r), s1 = toScr(a.x, R.Y + 0.8, R.Z + a.z), s2 = toScr(lx, R.Y + 0.8, R.Z + lz), side = s1 && s2 ? s2[0] < s1[0] : (lx - a.x) * Rr[0] + (lz - a.z) * Rr[2] < 0;   /* 相手が画面の左なら左を向く（真正面・真うしろのときに向きをまちがえた） */
        let job = null; if (!a.walking && o.bip) { if (a.mode === "mine") { const M = dmine25(a.sp, a.evo); if (M && M.ok && a.mult) { job = { im: M.im, f: Math.floor(T / 1.1 * 4) % 4, hs: 1 };
          /* 岩のふちに立たせて、つるはしの先がちょうど岩に当たるように（離れて空を掘っていた） */ if (a.rk && !a.rkSet) { a.rkSet = 1; const [cx, cz, hw, hz] = a.rk, dx = a.x - cx, dz = a.z - cz, e = Math.hypot(dx / hw, dz / hz) || 1, L = Math.hypot(dx, dz) || 1, off = Math.max(0.3, (M.hx - 64) / ppu * a.mult); a.x = cx + dx / e * 1.25 + dx / L * off; a.z = cz + dz / e * 1.25 + dz / L * off; a.look = [cx, cz];   /* 3Dでは岩の真ん中を向いて、まわりから叩く */ } } } else if (a.mode === "slash" || a.mode === "lift" || a.mode === "train") job = { im: o.im, f: 5 + Math.floor(T / 0.55 * 4) % 4, hs: o.hs || 1 }; else if (a.mode === "sleep") job = { im: o.im, f: 4, hs: o.hs || 1 }; }
        if (a.mode === "duel" && a.duelSet && !a.walking) { const T2 = now / 1000 + a.dph, q = (T2 % 1.8) / 1.8, mine = a.role ? q >= 0.5 : q < 0.5, lq = (q % 0.5) / 0.5; a.dq = { mine, lq }; job = { im: o.im, hs: o.hs || 1, f: o.bip ? (mine ? 5 + Math.min(3, Math.floor(lq * 4)) : Math.floor(T2 / 0.4) % 4) : (mine && lq < 0.7 ? 11 + Math.min(3, Math.floor(lq / 0.7 * 4)) : Math.floor(T2 / 0.4) % 4) }; }   /* 交互に打ちこむ */
        if (!a.walking && a.mode === "sleep" && !o.bip) job = { im: o.im, f: 0, hs: o.hs || 1, slow: 1 };
        a.fr = job ? job.f : -1;
        if (job) { hs = job.hs; cw = ch = Math.round(128 * hs); im = job.im; cx = job.f * cw; cy = 0; foot = o.foot; }
        else if (a.mode === "spar" && a.look && !a.walking) { const q = (T % 2.6) / 2.6; hs = o.hs || 1; cw = ch = Math.round(128 * hs); im = o.im; cx = (q < 0.34 ? 11 + Math.floor(q / 0.34 * 4) % 4 : Math.floor(T / 0.4) % 4) * cw; cy = 0; foot = o.foot; a.sq = q; }
        else if (WS && WS.ok && WS.im.height >= WS.ch * 13) { const ph = a.walking ? Math.floor(a.dist / 0.9 * 6) % 6 : 0; im = WS.im; hs = WS.hs || 1; cw = WS.cw; ch = WS.ch; cx = ph * cw; cy = ai * ch; foot = WS.foot != null ? WS.foot : o.foot; ox = WS.ox / hs; oy = WS.oy / hs; if (!a.walking) bob = Math.sin(now / 1000 * 2.2 + a.ph) * 0.03; }
        else { hs = o.hs || 1; cw = ch = Math.round(128 * hs); im = o.im; cx = (Math.floor((now / 1000 + a.ph) / 0.4) % 4) * cw; cy = 0; foot = o.foot; if (a.walking) bob = Math.abs(Math.sin(a.dist * 7)) * 0.18; }
        { const JB = djob27(a.sp, a.evo); a.dir13 = 0; if (JB && JB.ok && (!a.walking || JB.v28)) { let col;   /* 目の高さで撮り直した絵（No.346〜）は歩くときも使う。前は歩くと見下ろしの絵になり、斜めに傾いて見えた */
            if (a.walking) { if (JB.bip && JB.n >= 19) col = 13 + Math.floor(a.dist / 0.9 * 6) % 6; else { col = Math.floor(T / 0.4) % 4; bob = Math.abs(Math.sin(a.dist * 7)) * 0.12; } }
            else if (a.mode === "mine" && JB.bip) col = 8 + Math.floor(T / 1.1 * 4) % 4; else if (a.mode === "mine") col = 4 + Math.floor(T / 0.8 * 4) % 4;   /* 手のない子は岩にかじりつく */ else if (/^(slash|lift|train)$/.test(a.mode)) col = 4 + Math.floor(T / 0.55 * 4) % 4;
            else if (a.mode === "duel" && a.dq) col = a.dq.mine ? 4 + Math.min(3, Math.floor(a.dq.lq * 4)) : Math.floor(T / 0.4) % 4; else if (a.mode === "spar" && a.sq != null) col = a.sq < 0.34 ? 4 + Math.floor(a.sq / 0.34 * 4) % 4 : Math.floor(T / 0.4) % 4;
            else if (a.mode === "sleep") col = JB.bip ? 12 : 0; else col = Math.floor(T / 0.4) % 4; if (col >= JB.n) col = 0;
            im = JB.im; hs = JB.hs; cw = JB.cw; ch = JB.ch; cx = col * cw; cy = ai * ch; foot = JB.foot; ox = JB.ox / hs; oy = JB.oy / hs; a.dir13 = 1; } }   /* 13方向の仕事の絵があれば、それを使う（横向きの絵の左右反転だけだと、正面や背中から見ると変だった） */
        const jobF = a.fr >= 0 || (a.mode === "spar" && a.look && !a.walking), fl2 = a.dir13 ? flip : jobF ? side : flip; let jx = 0, jz = 0; if (a.mode === "spar" && a.sq != null && a.sq < 0.34 && a.look) { const f = Math.sin(a.sq / 0.34 * Math.PI), dx = a.look[0] - a.x, dz = a.look[1] - a.z, L = Math.hypot(dx, dz) || 1; jx = dx / L * 0.4 * f; jz = dz / L * 0.4 * f; bob = 0.55 * f; }
        if (a.mode === "duel" && a.dq && a.pt) { const dx = a.pt.x - a.x, dz = a.pt.z - a.z, L = Math.hypot(dx, dz) || 1, pq = a.pt.dq; let k = 0; if (a.dq.mine) { k = Math.sin(Math.min(1, a.dq.lq / 0.7) * Math.PI) * (o.bip ? 0.28 : 0.45); if (!o.bip) bob = 0.5 * k; } else if (pq && pq.mine && pq.lq > 0.45 && pq.lq < 0.85) k = -Math.sin((pq.lq - 0.45) / 0.4 * Math.PI) * 0.16; jx = dx / L * k; jz = dz / L * k; }   /* 打つ側は踏みこみ、受ける側は少し下がる */
        const br = a.walking || jobF ? 1 : 1 + 0.018 * Math.sin(now / 1000 * 2.3 + a.ph), k = (a.mult || 1) / ppu, w = cw / hs, h = ch / hs, x0 = fl2 ? 64 - ox - w : ox - 64, d = Math.hypot(wx - P.x, wz - P.z);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texOf(im)); gl.uniform1i(PB.U("tx"), 0); gl.uniform1f(PB.U("FL"), fl2 ? 1 : 0); gl.uniform4f(PB.U("UR"), cx / im.width, cy / im.height, cw / im.width, ch / im.height); gl.uniform1f(PB.U("LB"), 0.5 + 0.7 * Math.exp(-d / 7));
        gl.uniform3f(PB.U("C"), wx + jx, R.Y + gy + (a.y || 0) + (DHOV25[a.sp] ? 0.9 : 0) + bob, wz + jz); gl.uniform3fv(PB.U("R"), Rr); gl.uniform4f(PB.U("Q"), x0 * k, (foot - (oy + h)) * k * br, w * k, h * k * br); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (a.walking && (a.H || 0) > 3.6) { const st = Math.abs(Math.sin(a.dist * 1.4)); if (st > 0.97) SHK = Math.max(SHK, 0.09 * Math.min(1, (a.H - 3.6) / 1.6) * Math.exp(-d / 8)); }   /* 大きい子の足音で少しゆれる */ }); }
    // たいまつの火（足し算で光らせる）
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.uniform1f(PB.U("AM"), 1); gl.uniform1f(PB.U("FL"), 0); gl.uniform4f(PB.U("UR"), 0, 0, 1, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texOf(FLAME)); gl.uniform1i(PB.U("tx"), 0); gl.uniform3fv(PB.U("R"), Rr);
    TORCH.forEach((t, j) => { const d2 = (t[0] - EYE[0]) ** 2 + (t[2] - EYE[2]) ** 2; if (d2 > 900) return; const fl = 0.85 + 0.15 * Math.sin(now / 1000 * 13 + j * 3.7); gl.uniform1f(PB.U("LB"), 1.2 * fl); gl.uniform3f(PB.U("C"), t[0], t[1] - 0.35, t[2]); gl.uniform4f(PB.U("Q"), -0.22, 0, 0.44, 0.75 * fl); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(PB.U("AM"), 0);
    // 近くの子に「話しかける」ボタン（動く子をタップで当てるのは難しかった）
    { const R = rooms[curRoom], fx = Math.sin(P.yaw), fz = -Math.cos(P.yaw); let best = null; (R.acts || []).forEach(a => { if (!a.m) return; const dx = a.x - P.x, dz = R.Z + a.z - P.z, d = Math.hypot(dx, dz); if (d < 5.5 + (a.H || 0) * 0.6 && (dx * fx + dz * fz) / (d || 1) > 0.3 && (!best || d < best.d)) best = { a, d }; });
      const tb = wrap.querySelector(".f26talk"); if (best && menu.hidden) { tb.hidden = false; if (tb.dataset.id != best.a.m.id) { tb.dataset.id = best.a.m.id; tb.textContent = `💬 ${best.a.m.nick || ""}に話しかける`; tb.onclick = () => monMenu(best.a, R, VW() / 2, VH() * 0.55); } } else tb.hidden = true; }
    // 名前の札（近くの子）。画面の外にいる子は、端に矢印
    { const lc = wrap.querySelector(".f26lab"), dp = Math.min(2, window.devicePixelRatio || 1); if (lc.width !== Math.round(VW() * dp)) { lc.width = Math.round(VW() * dp); lc.height = Math.round(VH() * dp); } const g = lc.getContext("2d"); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, VW(), VH()); g.textAlign = "center"; g.font = "bold 12px system-ui,sans-serif"; const DOORS = window.__fpDoor26 = [], LBL = [], lfree = (x, y, w, h) => !LBL.some(r => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1]);   /* 名札どうしが重ならないように */
      const R = rooms[curRoom];
      [[0, fpBZ26(R.kind) - 2.5, curRoom < n - 1 ? "▼ 次の部屋へ" : ""], [0, 13, curRoom > 0 ? "▲ 前の部屋へ" : ""]].forEach(([ex, ez, t]) => { if (!t) return; const pz = P.z - R.Z; if (t[0] === "▼" ? pz < ez + 1 : pz > ez - 1) return;   /* 通り過ぎた札は出さない（通路でふり返ると2枚重なった） */ const s = toScr(ex, R.Y + 1.4, R.Z + ez); if (s && s[0] > 0 && s[0] < VW() && s[1] > 40 && s[1] < VH()) { g.fillStyle = "rgba(255,200,110,.85)"; g.font = "bold 13px system-ui,sans-serif"; g.fillText(t, s[0], s[1]); LBL.push([s[0] - 50, s[1] - 14, 100, 18]); DOORS.push({ x: s[0], y: s[1] - 5, dir: t[0] === "▼" ? 1 : -1 }); } });   /* 出口の場所 */
      /* 仕事の手ごたえ：つるはしが当たると石のかけらと光、打ちこむと火花、寝ている子は Zz */
      (R.acts || []).forEach(a => { const wx = a.x, wz = R.Z + a.z, d = Math.hypot(wx - P.x, wz - P.z); if (d > 18 || !los(wx, wz)) return; const u = Math.max(0.7, Math.min(2.2, 7 / Math.max(2, d))), T = now / 1000 + a.ph;
        if (a.mode === "sleep" && !a.walking) { const s = toScr(wx, R.Y + (a.y || 0) + (a.H || 1.8) * 0.72, wz); if (!s) return; g.save(); g.fillStyle = "#d8e4ff"; for (let j = 0; j < 3; j++) { const q = (T * 0.35 + j / 3) % 1; g.globalAlpha = Math.sin(q * Math.PI) * 0.85; g.font = `bold ${Math.round((9 + 7 * q) * u)}px system-ui`; g.fillText(j % 2 ? "z" : "Z", s[0] + (6 + q * 16) * u, s[1] - q * 26 * u); } g.restore(); return; }
        if (!a.look || a.walking) return; const dx = a.look[0] - a.x, dz = a.look[1] - a.z, L = Math.hypot(dx, dz) || 1;
        if (a.mode === "mine" && a.fr === 2) { const ph = (T / 1.1 * 4) % 1, s = toScr(wx + dx / L * 0.9, R.Y + 0.9, wz + dz / L * 0.9); if (!s) return; g.save(); g.globalAlpha = 1 - ph * 0.8; g.fillStyle = "rgba(255,245,200,.9)"; g.beginPath(); g.arc(s[0], s[1], (3 + 7 * (1 - ph)) * u, 0, 7); g.fill();
          for (let j = 0; j < 6; j++) { const an = -2.8 + j * 0.5 + a.ph % 1 * 0.3, dd = (6 + 16 * ph) * u; g.fillStyle = j % 2 ? "#8a7a68" : (j === 2 ? "#c9a8ff" : "#9fe4ff"); g.fillRect(s[0] + Math.cos(an) * dd, s[1] + Math.sin(an) * dd * 0.8 + ph * ph * 14 * u, 2.4 * u, 2.4 * u); } g.restore(); }
        if (a.mode === "duel" && a.dq && a.dq.mine && a.dq.lq > 0.42 && a.dq.lq < 0.72 && a.pt) { const q = (a.dq.lq - 0.42) / 0.3, s = toScr(a.x + (a.pt.x - a.x) * 0.55, R.Y + Math.min(a.H || 1.6, a.pt.H || 1.6) * 0.55, R.Z + a.z + (a.pt.z - a.z) * 0.55); if (s) { g.save(); g.globalAlpha = 1 - q; g.strokeStyle = "rgba(255,236,190,.95)"; g.lineWidth = 2.2 * u; g.beginPath(); for (let j = 0; j < 7; j++) { const an = j * 0.9 + a.dph; g.moveTo(s[0] + Math.cos(an) * 3 * u, s[1] + Math.sin(an) * 3 * u); g.lineTo(s[0] + Math.cos(an) * (8 + 12 * q) * u, s[1] + Math.sin(an) * (8 + 12 * q) * u); } g.stroke(); g.restore(); } }
        if ((a.mode === "slash" || a.mode === "lift") && a.fr === 7) { const q = (T / 0.55 * 4) % 1, s = toScr(wx + dx / L * 1.0, R.Y + 0.9, wz + dz / L * 1.0); if (!s) return; g.save(); g.globalAlpha = 1 - q; g.strokeStyle = "rgba(255,240,200,.95)"; g.lineWidth = 2 * u; g.beginPath(); for (let j = 0; j < 6; j++) { const an = j * 1.05 + a.ph; g.moveTo(s[0] + Math.cos(an) * 3 * u, s[1] + Math.sin(an) * 3 * u); g.lineTo(s[0] + Math.cos(an) * (7 + 9 * q) * u, s[1] + Math.sin(an) * (7 + 9 * q) * u); } g.stroke(); g.restore(); }
        if (a.mode === "spar" && a.sq != null && a.sq >= 0.3 && a.sq < 0.5) { const q = (a.sq - 0.3) / 0.2, s = toScr(wx + dx / L * 0.9, R.Y + 0.1, wz + dz / L * 0.9); if (!s) return; g.save(); g.globalAlpha = 0.5 * (1 - q); g.fillStyle = "#b89a78"; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(s[0] + (j - 1.5) * (7 + 8 * q) * u, s[1] - q * 4 * u, (3 + 3 * q) * u, 0, 7); g.fill(); } g.restore(); } });
      /* 音：足音・つるはしのカン・打ち合いのキン・大きい子のドスン・しずく。近いほど大きい */
      if (typeof SFXON16 !== "undefined" && SFXON16 && typeof tone16 === "function") { const Tn = now / 1000;
        { const st = Math.floor((P.walk || 0) * 1.9 / Math.PI); if (st !== P.stp) { if (P.stp != null && (mv.x || mv.y)) { noise16(0, 0.05, 0.035, 220); tone16(70 + Math.random() * 20, 0, 0.05, "triangle", 0.025); } P.stp = st; } }
        (R.acts || []).forEach(a => { const d = Math.hypot(a.x - P.x, R.Z + a.z - P.z), vol = Math.max(0, 1 - d / 16); if (vol <= 0.02) return; const T = Tn + a.ph;
          let ev = null; if (a.mode === "mine" && !a.walking) { const f = Math.floor(T / 1.1 * 4) % 4; if (f !== a.sf) { if (f === 2) ev = "mine"; a.sf = f; } }
          else if (/^(slash|lift|train)$/.test(a.mode) && !a.walking) { const f = Math.floor(T / 0.55 * 4) % 4; if (f !== a.sf) { if (f === 2) ev = "clash"; a.sf = f; } }
          else if (a.mode === "duel" && a.dq) { const hit = a.dq.mine && a.dq.lq > 0.45; if (hit && !a.sf) ev = "clash"; a.sf = hit ? 1 : 0; }
          if (a.walking && (a.H || 0) > 3.6) { const f = Math.floor(a.dist * 1.4 / Math.PI); if (f !== a.sf2) { a.sf2 = f; ev = ev || "thud"; } }
          if (ev === "mine") { tone16(2100 + Math.random() * 300, 0, 0.05, "triangle", 0.035 * vol); tone16(1500, 0.012, 0.08, "triangle", 0.02 * vol); noise16(0, 0.04, 0.03 * vol, 1500); }
          if (ev === "clash") { noise16(0, 0.05, 0.04 * vol, 2200); tone16(1250 + Math.random() * 200, 0, 0.06, "square", 0.015 * vol, 0.7); }
          if (ev === "thud") { tone16(55, 0, 0.18, "triangle", 0.09 * vol, 0.7); noise16(0, 0.1, 0.05 * vol, 120); } });
        if (!P.drip || Tn > P.drip) { if (P.drip) { const f = 1500 + Math.random() * 900; tone16(f, 0, 0.05, "sine", 0.018, 0.55); tone16(f * 0.8, 0.09, 0.05, "sine", 0.008, 0.55); } P.drip = Tn + 5 + Math.random() * 9; } }
      /* 気づいた子の頭に ♪（1.6秒） */
      (R.acts || []).forEach(a => { if (!a.nt || !a.m) return; const t = (performance.now() - a.nt) / 1600; if (t > 1) return; const wx = a.x, wz = R.Z + a.z; if (!los(wx, wz)) return; const s = toScr(wx, R.Y + (a.y || 0) + (a.H || 2) + 0.2, wz); if (!s) return; g.save(); g.globalAlpha = Math.min(1, (1 - t) * 3); g.font = "bold 20px system-ui"; g.fillStyle = "#ffd98a"; g.strokeStyle = "rgba(40,20,10,.8)"; g.lineWidth = 3; const yy = s[1] - 18 - Math.sin(Math.min(1, t * 4) * Math.PI) * 10; g.strokeText("♪", s[0] + 12, yy); g.fillText("♪", s[0] + 12, yy); g.restore(); });
      /* 宙をただようほこり（明かりのまわりで光る）。部屋の空気が見えるように */
      { if (!window.__fpDust26) window.__fpDust26 = Array.from({ length: 46 }, () => ({ x: 0, y: 0, z: 0, p: Math.random() * 9, dead: 1 })); const T = now / 1000;
        g.save(); window.__fpDust26.forEach(q => { if (q.dead || Math.hypot(q.x - P.x, q.z - P.z) > 9) { const an = Math.random() * 6.28, r = 1.5 + Math.random() * 7; q.x = P.x + Math.cos(an) * r; q.z = P.z + Math.sin(an) * r; q.y = P.y + 0.4 + Math.random() * 3.4; q.dead = 0; }
          q.x += Math.sin(T * 0.3 + q.p) * 0.004; q.y += Math.sin(T * 0.21 + q.p * 2) * 0.002 - 0.0008; q.z += Math.cos(T * 0.27 + q.p) * 0.004; if (q.y < P.y + 0.1) q.dead = 1;
          let lt = 0; TORCH.forEach(t => { const d2 = (t[0] - q.x) ** 2 + (t[1] - q.y) ** 2 + (t[2] - q.z) ** 2; if (d2 < 30) lt = Math.max(lt, 1 - d2 / 30); }); const s = toScr(q.x, q.y, q.z); if (!s) return; const dd = Math.hypot(q.x - EYE[0], q.y - EYE[1], q.z - EYE[2]);
          g.globalAlpha = (0.12 + 0.55 * lt) * (0.6 + 0.4 * Math.sin(T * 2 + q.p * 5)); g.fillStyle = lt > 0.2 ? "#ffd9a0" : "#c8bba8"; const r = Math.max(0.6, 2.2 / Math.max(1, dd)); g.beginPath(); g.arc(s[0], s[1], r, 0, 7); g.fill(); }); g.restore(); }
      g.font = "bold 12px system-ui,sans-serif";
      (R.acts || []).slice().sort((p, q) => Math.hypot(p.x - P.x, R.Z + p.z - P.z) - Math.hypot(q.x - P.x, R.Z + q.z - P.z)).forEach(a => { if (!a.m) return; const wx = a.x, wz = R.Z + a.z, d = Math.hypot(wx - P.x, wz - P.z); const s = toScr(wx, R.Y + (a.y || 0) + (a.H || 2) + 0.45, wz);
        if (s && s[0] > 0 && s[0] < VW() && s[1] > 40 && s[1] < VH()) { if (d > 22 || !los(wx, wz)) return; const t = a.m.nick || "", w = g.measureText(t).width + 10; let ly = s[1]; for (let k = 0; k < 3 && !lfree(s[0] - w / 2, ly - 15, w, 18); k++) ly -= 19; if (!lfree(s[0] - w / 2, ly - 15, w, 18)) return; LBL.push([s[0] - w / 2, ly - 15, w, 18]); s[1] = ly; g.globalAlpha = Math.max(0.35, 1 - d / 22); g.fillStyle = "rgba(14,10,8,.7)"; g.fillRect(s[0] - w / 2, s[1] - 15, w, 18); g.fillStyle = "#e8f5d8"; g.fillText(t, s[0], s[1] - 2); g.globalAlpha = 1; }
        else { const ang = Math.atan2(wx - P.x, -(wz - P.z)) - P.yaw, a2 = Math.atan2(Math.sin(ang), Math.cos(ang)), sx0 = Math.sin(a2), sy0 = -Math.cos(a2), kk = Math.min((VW() / 2 - 26) / Math.max(0.01, Math.abs(sx0)), (VH() / 2 - 70) / Math.max(0.01, Math.abs(sy0))), x = VW() / 2 + sx0 * kk, y = VH() * 0.5 + sy0 * kk;   /* 画面のふちに寄せる（床の真ん中に浮いて見えた） */
          const mx = Math.max(22, Math.min(VW() - 22, x)); let my = Math.max(70, Math.min(VH() - 140, y)); for (let k = 0; k < 4 && !lfree(mx - 22, my - 12, 44, 32); k++) my += 30; const showN = lfree(mx - 22, my - 12, 44, 32); LBL.push([mx - 22, my - 12, 44, 32]);   /* 画面の外の子の印も、重なったらずらす */
          g.save(); g.globalAlpha = 0.8; g.translate(mx, my); g.rotate(a2); g.fillStyle = "#e8f5d8"; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 4); g.lineTo(-7, 4); g.closePath(); g.fill(); g.rotate(-a2); g.font = "10px system-ui,sans-serif"; if (showN) g.fillText(a.m.nick || "", 0, 16); g.restore(); } }); }
    // 小さな地図（右上）：部屋と通路、自分の位置と向き、魔物
    { const mc = wrap.querySelector(".f26map"), g = mc.getContext("2d"), MW = mc.width, MH = mc.height, sc = 2.2, cx = MW / 2, cz = MH / 2, X = x => cx + (x - P.x) * sc, Z = z => cz + (z - P.z) * sc;
      g.clearRect(0, 0, MW, MH); g.fillStyle = "rgba(10,7,5,.72)"; g.fillRect(0, 0, MW, MH);
      CORR.forEach(C => { g.fillStyle = "rgba(150,120,90,.55)"; g.fillRect(X(-1.8), Z(C.z0 + 6), 3.6 * sc, (C.z1 - C.z0 - 12) * sc); });
      rooms.forEach(Rm => { const on = Rm.i === curRoom; g.fillStyle = on ? "rgba(200,160,100,.45)" : "rgba(140,110,80,.32)"; g.strokeStyle = on ? "#f0c070" : "rgba(220,190,140,.5)"; g.lineWidth = on ? 3 : 1.5;
        g.beginPath(); g.roundRect ? g.roundRect(X(-15), Z(Rm.Z - 13), 30 * sc, 26 * sc, 14) : g.rect(X(-15), Z(Rm.Z - 13), 30 * sc, 26 * sc); g.fill(); g.stroke();
        g.fillStyle = "#f3e2c0"; g.font = "bold 20px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(Rm.name, X(0), Z(Rm.Z) + 7);
        (Rm.acts || []).forEach(a => { g.fillStyle = "#9fe08a"; g.beginPath(); g.arc(X(a.x), Z(Rm.Z + a.z), 4.5, 0, 6.3); g.fill(); }); });
      g.save(); g.translate(cx, cz); g.rotate(P.yaw); g.fillStyle = "#ffd36a"; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 9); g.lineTo(0, 4); g.lineTo(-9, 9); g.closePath(); g.fill(); g.restore(); }
  }
  requestAnimationFrame(loop);
}
// 昼の画面に入口ボタン
{ const _cs = caveShell; caveShell = function (){ let h = _cs.apply(this, arguments); try { if (!N && caveFloor >= 0) h = h.replace('<div class="ctabs">', '<button class="d3t fp26go" data-a="fp26">👁 歩く</button><div class="ctabs">'); } catch (e) {} return h; }; }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="fp26"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); fpOpen26(); }, true);
