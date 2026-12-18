/* perf45：かくつきの元を減らす（エージェントPF 11/30）
   本人 11/30 20:40（iPhone 横持ち）「やっぱりかくつくねー」。前任 LD の残り（昼：勇者の道さがし・stepNight5・land30／夜：bufferData・描く命令の数）。
   見た目・動きは変えない（同じ答えを速く出す・同じ絵を少ない命令で描く）だけ：
   1) 画面の大きさ（land30・yk30）：1秒ごとのタイマーで innerWidth/innerHeight を読むと、そのたびに画面の組み直し（レイアウト）が1回余分に走っていた。
      1秒ごとの見回りは、次のコマの描く直前（requestAnimationFrame の中）でまとめて読む＝どうせ走る組み直しに乗せる。大きさが変わっていなければ何も書かない。
      （resize・orientationchange のときは今までどおりすぐ）
   2) 道さがし（g30dist・hxDist30・hxDistF30・bfs30）：同じ層の形（G.c）・同じ出発点なら答えは同じなので、表を覚えて使い回す。
      勇者の「知っているマス」（M.kn）を使うものは、知っているマスが1つでも変わったら作り直す（毎回まるごと比べる＝取り違えない）。
      bfs30 は列の先頭を shift で取っていた（長い列で遅い）のを、同じ順番のまま添字で読む形に。道は毎回新しい配列で返す（呼んだ側が書きかえても表はこわれない）。
      ※「1コマの計算に上限」は入れていない：夜の1手（stepNight5）の中身を次のコマへ回すと、勇者の動きの順番が変わる（sim30 の数が変わる）。かわりに1手を軽くした
   3) 3Dの体を GPU に送る量（lab3d30 の drawSkin）：同じ種族の子が1つの入れ物を使い回していたので、毎コマ全員ぶん送り直していた。
      子ごとに入れ物を持ち、前のコマと同じ形なら送らない。変わったら変わった範囲だけ（bufferSubData）。
   4) 足もとの影・たいまつの炎：1つずつ描いていた（影20・炎13回）のを、同じ絵・同じ重ね方のまま1回の命令で描く（並び順も同じ）。
      魔物の輪郭（体と別に、裏返して太らせた殻を描く）はまとめると描き方が変わるので、そのまま。
   スイッチ：PERF_ON45（false で前のまま。?perf45=0 / ?perf45=1 で試せる）。数え方：window.__pf45st（使い回した回数など）。検査 scratchpad/PF/prof.js */
var PERF_ON45 = true;   /* 11/30 エージェントPF：precheck が通ったので true */
try { const q = /[?&]perf45(?:=(\d))?/.exec(location.search); if (q) PERF_ON45 = q[1] !== "0"; if (window.__perf45 != null) PERF_ON45 = !!window.__perf45; } catch (e) {}
window.__pf45st = { dHit: 0, dMiss: 0, hHit: 0, hMiss: 0, fHit: 0, fMiss: 0, bHit: 0, bMiss: 0, upSkip: 0, upSub: 0, upFull: 0, upB: 0, q: 0, qn: 0, rafChk: 0 };

/* ---------- 1) 画面の大きさの見回りを、次のコマの描く直前に ---------- */
window.__pf45raf = (() => { const want = new Set(); let on = false, dirty = true, lastFull = 0; const mark = () => { dirty = true; };
  /* 大きさが変わったかもしれない知らせ：resize・向き・見えている窓・html の大きさ（ResizeObserver はレイアウトのあとに来るので読み直しを起こさない）。
     知らせがなければ読まない。知らせをとりこぼす端末のために、10秒に1回は読む（次のコマの描く直前に） */
  try { addEventListener("resize", mark); addEventListener("orientationchange", mark); addEventListener("pageshow", mark); document.addEventListener("visibilitychange", mark); if (window.visualViewport) visualViewport.addEventListener("resize", mark);
    const mq = matchMedia("(orientation: portrait)"); (mq.addEventListener ? mq.addEventListener("change", mark) : mq.addListener(mark));
    if (window.ResizeObserver) { const ro = new ResizeObserver(mark); const go = () => { ro.observe(document.documentElement); if (document.body) ro.observe(document.body); }; document.body ? go() : addEventListener("DOMContentLoaded", go); } } catch (e) {}
  const run = () => { on = false; dirty = false; lastFull = performance.now(); const L = [...want]; want.clear(); L.forEach(f => { try { f(); } catch (e) {} }); };
  return fn => { if (!PERF_ON45 || typeof requestAnimationFrame !== "function" || document.hidden) return fn(); if (!dirty && performance.now() - lastFull < 10000) return; __pf45st.rafChk++; want.add(fn); if (!on) { on = true; requestAnimationFrame(run); } }; })();

/* ---------- 2b) 昼の試算（予報・おまかせの見積もり）を、歩く画面では1コマに少しずつ ----------
   runSliced27（fix27）は 30ms ずつ続けて回していた（1回の区切りも 25ms）。歩く画面では毎コマ 30ms 止まって、歩くのがかくついた。
   歩く画面（#fp26）が開いているときは、描いたコマのあとに1コマの4割（60fps なら約7ms）だけ回す（区切りも 6ms）。答えは同じ（区切るたびに元へ戻す作り）、出てくるのが少し遅くなるだけ */
(() => { const r0 = runSliced27, g0 = dngGen27, BUD = 6;
  dngGen27 = function (opt) { if (PERF_ON45 && opt && isFinite(opt.slice) && opt.slice > BUD) opt = Object.assign({}, opt, { slice: BUD }); return g0.call(this, opt); };
  runSliced27 = function (gen, ms, done, fail) { if (!PERF_ON45) return r0(gen, ms, done, fail); let dead = false;
    const walk = () => !!document.getElementById("fp26") && !document.hidden && typeof requestAnimationFrame === "function";
    let lf = 0, fi = 16.7; const next = () => { if (dead) return; if (PERF_ON45 && walk()) requestAnimationFrame(t => { if (lf) fi = fi * 0.7 + Math.min(200, t - lf) * 0.3; lf = t; setTimeout(tick, 0); }); else { lf = 0; setTimeout(tick, 0); } };   /* 描いたコマのすぐあとに1回 */
    const tick = () => { if (dead) return; if (typeof N !== "undefined" && N && !N.scout) return setTimeout(tick, 500); if (typeof BUSY27 !== "undefined" && BUSY27) return setTimeout(tick, 200);
      const t0 = performance.now(), b = PERF_ON45 && walk() ? Math.max(6, Math.min(ms, fi * 0.4)) : ms;   /* 1コマの4割まで（60fps の端末なら 6.7ms。もともと遅い端末では前と同じ 30ms まで） */ try { while (performance.now() - t0 < b) { const r = gen.next(); if (r.done) { dead = true; return done && done(r.value); } } } catch (e) { dead = true; console.error(e); return fail && fail(e); } next(); };
    setTimeout(tick, 0); return { stop() { if (dead) return; dead = true; try { gen.return(); } catch (e) {} } }; };
})();

/* ---------- 2) 道さがしの表を使い回す ---------- */
(() => {
  const ST = window.__pf45st, MAXG = 24;
  /* 層の形（文字列 G.c）ごとの「歩ける」表（g30at の真偽と同じ） */
  const OPEN = new Map(); const openOf = G => { let o = OPEN.get(G.c); if (o && o.W === G.W && o.H === G.H) return o; if (OPEN.size > MAXG) OPEN.clear(); const n = G.W * G.H, a = new Uint8Array(n); for (let k = 0; k < n; k++) a[k] = +G.c[k] ? 1 : 0; o = { W: G.W, H: G.H, a, d: new Map(), b: new Map() }; OPEN.set(G.c, o); return o; };
  const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];   /* g30dist・hxDist30 と同じ順（右・左・下・上） */
  /* g30dist：同じ形・同じ出発点なら同じ表（読むだけで使われている：night30・layer30） */
  const g0 = g30dist;
  g30dist = function (G, x0, y0) { if (!PERF_ON45) return g0(G, x0, y0); const o = openOf(G), W = G.W, H = G.H, key = (y0 + 1) * 4096 + (x0 + 1); let d = o.d.get(key); if (d) { ST.dHit++; return d; } ST.dMiss++;
    d = new Int16Array(W * H).fill(-1); if (x0 >= 0 && y0 >= 0 && x0 < W && y0 < H && o.a[y0 * W + x0]) { const q = new Int32Array(W * H); let qn = 0; q[qn++] = y0 * W + x0; d[q[0]] = 0;
      for (let qi = 0; qi < qn; qi++) { const c = q[qi], x = c % W, y = (c / W) | 0; for (let j = 0; j < 4; j++) { const nx = x + DX[j], ny = y + DY[j]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (o.a[k] && d[k] < 0) { d[k] = d[c] + 1; q[qn++] = k; } } } }
    if (o.d.size > 400) o.d.clear(); o.d.set(key, d); return d; };
  /* 勇者の記憶（M）ごとの表：知っているマス（M.kn）が前と1つでも違えば作り直す */
  const memOf = (G, M) => { let c = M.__pf45; const kn = M.kn; if (c && c.c === G.c && c.W === G.W && c.kn.length === kn.length) { let same = true; for (let k = 0, n = kn.length; k < n; k++) if (kn[k] !== c.kn[k]) { same = false; break; } if (same) return c; c.kn.set(kn); c.d.clear(); c.f.clear(); return c; }
    c = { c: G.c, W: G.W, kn: new Uint8Array(kn), d: new Map(), f: new Map() }; Object.defineProperty(M, "__pf45", { value: c, writable: true, configurable: true, enumerable: false }); return c; };   /* セーブに入らないよう enumerable:false */
  const hxBfs = (G, M, a, wantF) => { const W = G.W, H = G.H, n = W * H, kn = M.kn, d = new Int16Array(n).fill(-1), f = wantF ? new Int8Array(n).fill(-1) : null; const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && kn[y * W + x] === 1; if (!ok(a[0], a[1])) return { d, f };
    const q = new Int32Array(n); let qn = 0; q[qn++] = a[1] * W + a[0]; d[q[0]] = 0;
    for (let qi = 0; qi < qn; qi++) { const c = q[qi], x = c % W, y = (c / W) | 0; for (let j = 0; j < 4; j++) { const nx = x + DX[j], ny = y + DY[j]; if (!ok(nx, ny)) continue; const k = ny * W + nx; if (d[k] < 0) { d[k] = d[c] + 1; if (f) f[k] = qi === 0 ? j : f[c]; q[qn++] = k; } } } return { d, f }; };
  const h0 = hxDist30;
  hxDist30 = function (G, M, a, blk) { if (!PERF_ON45 || blk || !M || !M.kn) return h0(G, M, a, blk); const c = memOf(G, M), key = a[1] * 4096 + a[0]; let d = c.d.get(key); if (d) { ST.hHit++; return d; } ST.hMiss++; d = hxBfs(G, M, a, false).d; c.d.set(key, d); return d; };
  const f0 = hxDistF30;
  hxDistF30 = function (G, M, a) { if (!PERF_ON45 || !M || !M.kn) return f0(G, M, a); const c = memOf(G, M), key = a[1] * 4096 + a[0]; let r = c.f.get(key); if (r) { ST.fHit++; return r; } ST.fMiss++; r = hxBfs(G, M, a, true); c.f.set(key, r); return r; };
  /* bfs30：同じ順番（右・左・下・上、先に入れたものから）で、添字で読む。答えの道は覚えておき、毎回新しい配列にして返す */
  const b0 = bfs30, B4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  bfs30 = function (G, a, b) { if (!PERF_ON45) return b0(G, a, b); const o = openOf(G), W = G.W, H = G.H, key = a[0] + "," + a[1] + ">" + b[0] + "," + b[1]; let p = o.b.get(key);
    if (p === undefined) { ST.bMiss++; p = null; if (a[0] >= 0 && a[1] >= 0 && a[0] < W && a[1] < H && o.a[a[1] * W + a[0]]) { const prev = new Int32Array(W * H).fill(-2), q = new Int32Array(W * H); let qn = 0, qi = 0; q[qn++] = a[1] * W + a[0]; prev[q[0]] = -1;
        while (qi < qn) { const c = q[qi++], x = c % W, y = (c / W) | 0; if (x === b[0] && y === b[1]) { const out = []; let t = c; while (t >= 0) { out.push(t); t = prev[t]; } p = out.reverse(); break; }
          for (let j = 0; j < 4; j++) { const nx = x + B4[j][0], ny = y + B4[j][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const k = ny * W + nx; if (o.a[k] && prev[k] === -2) { prev[k] = c; q[qn++] = k; } } } }
      if (o.b.size > 600) o.b.clear(); o.b.set(key, p); } else ST.bHit++;
    return p ? p.map(t => [t % W, (t / W) | 0]) : null; };
})();

/* ---------- 3) 3Dの体：子ごとの入れ物（lab3d30 の drawSkin から呼ぶ） ----------
   key：その子の位置・向き・大きさ・足もとの傾き（RT と rootM）。same：骨の計算が前に送ったときと同じ回（SKC.f）で、key も同じ＝送った中身と同じ。
   up：前に送った中身（lp・ln）と比べて、変わった範囲だけ bufferSubData。upO：輪郭を細くする所（OWS）の殻の向き＝nor×OWS も同じ範囲だけ */
window.__pf45inst = (() => { const ST = window.__pf45st, REG = new Set(); let lastSweep = 0;
  const rng = (a, b) => { const n = a.length; let i0 = 0; while (i0 < n && a[i0] === b[i0]) i0++; if (i0 === n) return null; let i1 = n - 1; while (i1 > i0 && a[i1] === b[i1]) i1--; return [i0, i1]; };
  const put = (gl, buf, a, last) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); if (!last) { gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); ST.upFull++; ST.upB += a.byteLength; return [0, a.length - 1]; }
    const r = rng(a, last); if (!r) { ST.upSkip++; return null; } const s = a.subarray(r[0], r[1] + 1); gl.bufferSubData(gl.ARRAY_BUFFER, r[0] * 4, s); last.set(s, r[0]); ST.upSub++; ST.upB += s.byteLength; return r; };
  const free = I => { try { I.gl.deleteBuffer(I.pb); I.gl.deleteBuffer(I.nb); if (I.ob) I.gl.deleteBuffer(I.ob); } catch (e) {} I.dead = 1; REG.delete(I); };
  const mk = (gl, A, M, g) => { const I = { gl, M, g, NV: M.NV, pb: gl.createBuffer(), nb: gl.createBuffer(), ob: null, lp: null, ln: null, lo: null, obOK: 0, skc: null, skf: -1e9, k: null, t: 0,
    key(X, Y, Z, yaw, S, RT, RM) { const k = this.kb || (this.kb = new Float64Array(17)); k[0] = X; k[1] = Y; k[2] = Z; k[3] = yaw; k[4] = S; k[5] = RT ? RT.dx || 0 : 0; k[6] = RT ? RT.dy || 0 : 0; k[7] = RT ? RT.dz || 0 : 0; for (let i = 0; i < 9; i++) k[8 + i] = RM ? RM[i] : (i % 4 === 0 ? 1e9 : 0); return k; },
    same(SKC, k) { if (this.skc !== SKC || this.skf !== SKC.f || !this.k || !this.lp) return false; for (let i = 0; i < 17; i++) if (this.k[i] !== k[i] && !(this.k[i] !== this.k[i] && k[i] !== k[i])) return false; ST.upSkip += 2; return true; },
    up(gl, pos, nor, SKC, k) { const rp = put(gl, this.pb, pos, this.lp); if (!this.lp) this.lp = new Float32Array(pos); const rn = put(gl, this.nb, nor, this.ln); if (!this.ln) this.ln = new Float32Array(nor); else if (rn) this.rn = this.rn ? [Math.min(this.rn[0], rn[0]), Math.max(this.rn[1], rn[1])] : rn;
      if (!this.lo) this.rn = null; this.skc = SKC; this.skf = SKC ? SKC.f : -1e9; this.k = this.k || new Float64Array(17); this.k.set(k); },
    upO(gl, OWS) { const n = this.ln, nv = this.NV; if (!this.ob) this.ob = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ob);
      if (!this.lo) { const o = this.lo = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { const s = OWS[i]; o[i * 3] = n[i * 3] * s; o[i * 3 + 1] = n[i * 3 + 1] * s; o[i * 3 + 2] = n[i * 3 + 2] * s; } gl.bufferData(gl.ARRAY_BUFFER, o, gl.DYNAMIC_DRAW); ST.upFull++; ST.upB += o.byteLength; this.rn = null; return; }
      const r = this.rn; if (!r) { ST.upSkip++; return; } this.rn = null; const o = this.lo, v0 = (r[0] / 3) | 0, v1 = (r[1] / 3) | 0; for (let i = v0; i <= v1; i++) { const s = OWS[i]; o[i * 3] = n[i * 3] * s; o[i * 3 + 1] = n[i * 3 + 1] * s; o[i * 3 + 2] = n[i * 3 + 2] * s; }
      const s = o.subarray(v0 * 3, v1 * 3 + 3); gl.bufferSubData(gl.ARRAY_BUFFER, v0 * 12, s); ST.upSub++; ST.upB += s.byteLength; } };
    REG.add(I); Object.defineProperty(A, "__pf45i", { value: I, writable: true, configurable: true, enumerable: false }); return I; };
  return (gl, A, M, g) => { const now = performance.now(); let I = A.__pf45i; if (!I || I.dead || I.M !== M || I.g !== g || I.gl !== gl || I.NV !== M.NV) { if (I && !I.dead) free(I); I = mk(gl, A, M, g); } I.t = now;
    if (now - lastSweep > 5000) { lastSweep = now; REG.forEach(J => { if (now - J.t > 15000) free(J); }); }   /* 15秒使っていない子の入れ物は返す */
    return I; }; })();

/* 道具（toolDraw：剣・弓・杖・つるはし）：4つの入れ物（位置・色・輪郭の向き・向き）を子ごとに。前のコマと同じ所は送らない（色はふつう毎コマ同じ） */
window.__pf45tool = (() => { const ST = window.__pf45st, REG = new Set(); let lastSweep = 0;
  const free = T => { try { T.b.forEach(x => T.gl.deleteBuffer(x)); } catch (e) {} T.dead = 1; REG.delete(T); };
  const mk = (gl, A) => { const T = { gl, b: [gl.createBuffer(), gl.createBuffer(), gl.createBuffer(), gl.createBuffer()], last: [null, null, null, null], t: 0,
    use(gl, i, a) { const b = this.b[i], L = this.last[i]; gl.bindBuffer(gl.ARRAY_BUFFER, b);
      if (!L || L.length !== a.length) { gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); this.last[i] = new Float32Array(a); ST.upFull++; ST.upB += a.byteLength; return; }
      const n = a.length; let i0 = 0; while (i0 < n && a[i0] === L[i0]) i0++; if (i0 === n) { ST.upSkip++; return; } let i1 = n - 1; while (i1 > i0 && a[i1] === L[i1]) i1--;
      const s = a.subarray(i0, i1 + 1); gl.bufferSubData(gl.ARRAY_BUFFER, i0 * 4, s); L.set(s, i0); ST.upSub++; ST.upB += s.byteLength; } };
    REG.add(T); Object.defineProperty(A, "__pf45t", { value: T, writable: true, configurable: true, enumerable: false }); return T; };
  return (gl, A) => { const now = performance.now(); let T = A.__pf45t; if (!T || T.dead || T.gl !== gl) { if (T && !T.dead) free(T); T = mk(gl, A); } T.t = now;
    if (now - lastSweep > 5000) { lastSweep = now; REG.forEach(J => { if (now - J.t > 15000) free(J); }); } return T; }; })();

/* ---------- 4) 同じ絵の四角（足もとの影・たいまつの炎）を1回で描く ----------
   fp30 の PB（板の絵）と同じ計算：位置 = C + R*(Q.x+aq.x*Q.z) + UPV*(Q.y+aq.y*Q.w)、色 = 絵の色×LB（AM=1：薄い所は捨てる・重ね方はそのまま）。
   UR=(0,0,1,1)・FL=0・OL=0・DK=0 のときだけ使う（影と炎はいつもそう）。四角の並び順は今までと同じ＝重なり方も同じ */
window.__pf45q = (() => { let gl0 = null, P = null, buf = null, arr = new Float32Array(10 * 6 * 64); const L = []; const ST = window.__pf45st;
  const mk = gl => { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 aq;attribute vec3 aC;attribute vec4 aQ;attribute float aL;uniform mat4 VP;uniform vec3 R;uniform vec3 UPV;varying vec2 uv;varying float vL;void main(){uv=vec2(aq.x,1.0-aq.y);vL=aL;vec3 p=aC+R*(aQ.x+aq.x*aQ.z)+UPV*(aQ.y+aq.y*aQ.w);gl_Position=VP*vec4(p,1.0);}"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D tx;varying vec2 uv;varying float vL;void main(){vec4 c=texture2D(tx,uv);if(c.a<0.02)discard;gl_FragColor=vec4(c.rgb*vL,c.a);}")); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    P = { p, aq: gl.getAttribLocation(p, "aq"), aC: gl.getAttribLocation(p, "aC"), aQ: gl.getAttribLocation(p, "aQ"), aL: gl.getAttribLocation(p, "aL"), VP: gl.getUniformLocation(p, "VP"), R: gl.getUniformLocation(p, "R"), UPV: gl.getUniformLocation(p, "UPV"), tx: gl.getUniformLocation(p, "tx") }; buf = gl.createBuffer(); gl0 = gl; };
  const QV = [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]];   /* 帯（0,1,2）（2,1,3）と同じ2枚の三角 */
  return {
    on: () => !!PERF_ON45,
    add(cx, cy, cz, q0, q1, q2, q3, lb) { L.push(cx, cy, cz, q0, q1, q2, q3, lb); },
    /* PB を使っている途中で呼ぶ。描いたあと PB に戻し、C・Q・LB は最後の四角の値にしておく（あとの描き方が前のままの値を当てにしても同じ） */
    flush(gl, PB, VP, R, UPV, qb, lq) { const n = L.length / 8; if (!n) return 0; try { if (gl0 !== gl) mk(gl);
        if (arr.length < n * 60) arr = new Float32Array(n * 60 * 2); let w = 0; for (let i = 0; i < n; i++) { const b = i * 8; for (const [x, y] of QV) { arr[w++] = x; arr[w++] = y; arr[w++] = L[b]; arr[w++] = L[b + 1]; arr[w++] = L[b + 2]; arr[w++] = L[b + 3]; arr[w++] = L[b + 4]; arr[w++] = L[b + 5]; arr[w++] = L[b + 6]; arr[w++] = L[b + 7]; } }
        gl.useProgram(P.p); gl.uniformMatrix4fv(P.VP, false, VP instanceof Float32Array ? VP : new Float32Array(VP)); gl.uniform3fv(P.R, R); gl.uniform3fv(P.UPV, UPV); gl.uniform1i(P.tx, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, w), gl.STREAM_DRAW); const S = 40;
        [[P.aq, 2, 0], [P.aC, 3, 8], [P.aQ, 4, 20], [P.aL, 1, 36]].forEach(([loc, sz, off]) => { if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, S, off); });
        gl.drawArrays(gl.TRIANGLES, 0, n * 6); ST.q++; ST.qn += n;
        [P.aC, P.aQ, P.aL, P.aq].forEach(loc => { if (loc >= 0 && loc !== lq) gl.disableVertexAttribArray(loc); });
      } finally { gl.useProgram(PB.p); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
        const b = (n - 1) * 8; gl.uniform3f(PB.U("C"), L[b], L[b + 1], L[b + 2]); gl.uniform4f(PB.U("Q"), L[b + 3], L[b + 4], L[b + 5], L[b + 6]); gl.uniform1f(PB.U("LB"), L[b + 7]); L.length = 0; }
      return n; },
    drop() { L.length = 0; } }; })();
