// ================= 3Dの子を、今のコマアニメと同じ並び（17コマ）の絵に焼く（開発用・ページ内で実行） =================
// 0-3 待機 / 4 まばたき・寝る / 5-8 攻撃 / 9-10 被弾 / 11-14 跳ねる / 15-16 歩き
(() => {
  const FACESP = {};
  const BIPED = { goblin: 1, skeleton: 1, imp: 1, kobold: 1, orc: 1, golem: 1, human: 1, demon: 1, gobx: 1, lich: 1, noble: 1, lordk: 1 };
  // 勇者の色ちがい（1〜5）と段階（0〜2）
  const HEROJOB = { warrior: 1, thief: 1, priest: 1, mage: 1, knight: 1, hunter: 1 };
  const HERO_TINT = [[1, 1, 1], [0.75, 0.85, 1.15], [1.15, 0.8, 0.75], [0.8, 1.1, 0.8], [1.1, 1.0, 0.7], [0.9, 0.75, 1.1]];
  const HAIR = [[0.45, 0.28, 0.15], [0.95, 0.8, 0.4], [0.15, 0.12, 0.1], [0.75, 0.3, 0.12], [0.6, 0.6, 0.62], [0.35, 0.2, 0.12]];
  function look(key, evo){
    const m = key.match(/^([a-z]+?)(\d?)$/), base = HEROJOB[m[1]] ? m[1] : key, vi = HEROJOB[m[1]] ? +(m[2] || 0) : 0;
    let sp = base, col = spCol24(sp), vr = typeof varOf24 !== 'undefined' ? varOf24(sp, evo) : spVar24(sp), scl = spScl24(sp);
    if (HEROJOB[base]) { const T = HERO_TINT[vi % 6]; col = [col[0], col[1].map((v, i) => Math.min(1, v * T[i]))]; vr = [vr[0].slice(), vr[1].slice()];
      if (vr[0][0] === 4) vr[1] = HAIR[vi % 6];
      if (base === "warrior" && evo >= 1) vr[0][0] = evo >= 2 ? 3 : 2;
      if (base === "knight" && evo >= 2) col = [col[0], [0.9, 0.75, 0.3]]; }
    scl *= (typeof EVOSCL25 !== 'undefined' ? EVOSCL25 : [1, 1.06, 1.12])[evo] || 1;
    if (typeof EVOCOL25 !== 'undefined' && EVOCOL25[base] && EVOCOL25[base][evo]) col = EVOCOL25[base][evo];
    return { sp: base, col, vr, scl, face: FACESP[base] };
  }
  const studio = s => { const i = s.indexOf("  float fog="), j = s.indexOf("\n", i);
    s = s.slice(0, i) + "  if(STUDIO>0.5){float o2=ao(p,n);vec3 Ls=normalize(vec3(-0.45,0.85,0.55));float s2=shadow(p+n*0.005,Ls);vec3 Fl=normalize(vec3(0.75,0.25,0.6));"
      + "col=c*(vec3(1.05,0.98,0.9)*1.15*clamp(dot(n,Ls),0.0,1.0)*s2+mix(vec3(0.14,0.12,0.13),vec3(0.36,0.36,0.42),n.y*0.5+0.5)*o2+vec3(0.3,0.3,0.36)*clamp(dot(n,Fl)*0.5+0.5,0.0,1.0)*o2*0.6)"
      + "+vec3(0.5,0.45,0.4)*pow(1.0-clamp(dot(n,-rd),0.0,1.0),3.0)*0.35*o2+c*emi;}else{" + s.slice(i + 2, j) + "}" + s.slice(j);
    s = s.replace("uniform float clr;", "uniform float clr;uniform float STUDIO;uniform vec3 LXZ;").replace("vec3 Ls=normalize(vec3(-0.45,0.85,0.55))", "vec3 Ls=normalize(vec3(-0.45*LXZ.x+0.55*LXZ.z,0.85,0.55*LXZ.x+0.45*LXZ.z))").replace("vec3 Fl=normalize(vec3(0.75,0.25,0.6))", "vec3 Fl=normalize(vec3(0.75*LXZ.x-0.6*LXZ.z,0.25,0.6*LXZ.x+0.75*LXZ.z))"); return s; };   // LXZ：光をカメラと一緒に回す（cos,0,sin）
  // 描き方（シェーダー）の準備。gl ごとに持つ。KHR_parallel_shader_compile があれば裏で組み立てて、画面を止めない
  function progStart(gl, kit){ const C = gl.__prog || (gl.__prog = {}); if (C[kit]) return C[kit];
    const ext = gl.getExtension("KHR_parallel_shader_compile"), mk = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const vs = mk(gl.VERTEX_SHADER, SDF_VS), fs = mk(gl.FRAGMENT_SHADER, studio(makeFS24("train", [{ sp: kit }], 1))), p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    return C[kit] = { p, vs, fs, ext, ok: false, U: n => gl.getUniformLocation(p, n) }; }
  function progFor(gl, kit){ const P = progStart(gl, kit); if (!P.ok) { if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { if (gl.isContextLost()) throw new Error("context lost"); throw new Error("link: " + (gl.getProgramInfoLog(P.p) || gl.getShaderInfoLog(P.fs))); } P.ok = true; } return P; }
  function progReady(gl, kit){ const P = progStart(gl, kit); if (P.ok) return true; if (P.ext && !gl.getProgramParameter(P.p, P.ext.COMPLETION_STATUS_KHR)) return false; progFor(gl, kit); return true; }
  // 1コマの設定
  function frames(kit, sp){
    const bip = !!BIPED[kit], mage = /mage|priest|shaman|lich|ogremage|mindlord|lord/.test(sp), F = [];
    for (let i = 0; i < 4; i++) F.push({ mode: "idle", t: i * 0.9 });
    F.push({ mode: bip ? "sleep" : "idle", t: 0.3, dy: bip ? 0 : -0.03 });
    if (bip) (mage ? [0.1, 0.3, 0.45, 0.62].map(t => ({ mode: "cast", t })) : [0.3, 0.5, 0.62, 0.78].map(t => ({ mode: "slash", t }))).forEach(f => F.push(f));
    else [[0.1, 0.02], [0.28, 0.06], [0.42, 0.03], [0.16, 0]].forEach(([dz, dy], i) => F.push({ mode: "idle", t: 1 + i * 0.2, dz, dy }));
    if (bip) [0.15, 0.3].forEach(t => F.push({ mode: "hurt", t })); else [[-0.12, 0.05], [-0.2, 0.02]].forEach(([dz, dy]) => F.push({ mode: "idle", t: 0.5, dz, dy }));
    [0, 0.12, 0.22, 0.08].forEach((dy, i) => F.push({ mode: "idle", t: 2 + i * 0.15, dy }));
    if (bip) [0.2, 0.6].forEach(t => F.push({ mode: "walk", t })); else [0.05, 0].forEach((dy, i) => F.push({ mode: "idle", t: 2.5 + i * 0.4, dy }));
    return F; }
  // 足のない子の歩き：跳ねる（箱・キノコ・石像）／ふわふわ浮き沈み（目玉・幽霊・マント）。止まった絵が床を滑るだけ、をなくす
  const WHOP24 = { mimic: [0, 0.05, 0.22, 0.32, 0.18, 0.03], myconid: [0, 0.03, 0.12, 0.18, 0.1, 0.02], gargoyle: [0, 0.04, 0.2, 0.28, 0.15, 0.02] }, WBOB24 = { eye: 0.14, ghost: 0.16, mindlord: 0.12, noble: 0.06, serpent: 0.05 };
  function WDY24(kit, k){ if (WHOP24[kit]) return WHOP24[kit][k]; if (WBOB24[kit]) return WBOB24[kit] * (0.5 + 0.5 * Math.sin(k / 6 * Math.PI * 2)); return 0; }
  async function bakeStrip(gl, key, evo, S = 128, fsel, measure, mine, fit){
    const L = look(key, evo), kit = kitOf24(L.sp), P = progFor(gl, kit), U = P.U, F = frames(kit, key);
    const im = await spriteImg24(key, evo); let pal = im && !window.__SMOOTH ? sprPal24(im) : null;   /* __SMOOTH：歩く画面用。色を減らさず、ふちどりもしない（ドット絵に見えないように） */
    // 進化の角・冠の色（金・象牙・赤）は、2Dの絵の色にないことが多いので足しておく
    if (pal && evo > 0 && typeof EVOSKIP25 !== 'undefined' && !EVOSKIP25[kitOf24(L.sp)]) pal = pal.concat([[255, 222, 110], [238, 182, 60], [196, 128, 34], [120, 76, 22], [255, 246, 196], [236, 226, 200], [198, 184, 152], [140, 126, 100], [236, 46, 66], [150, 20, 40]]);
    const pitch = (window.__SPITCH ?? 0.62), d = 20, msc = Math.min(2.2, 1 + (L.scl - 1) * 0.6);
    let ppu = 36 * msc / L.scl, lift = 0, fl, ty, tg, e, fw, rt, up;
    const cam = () => { fl = ppu * d / S; ty = (58 - lift) / (ppu * Math.cos(pitch)) * (S / 128); tg = [0, ty, 0]; e = [0, ty + d * Math.sin(pitch), d * Math.cos(pitch)]; fw = V3.n(V3.s(tg, e)); rt = V3.n(V3.x(fw, [0, 1, 0])); up = V3.x(rt, fw); };
    cam(); const __unused = 0, __u2 = 0;
    const out = document.createElement("canvas"); out.width = S * (fsel ? fsel.length : 17); out.height = S; const ox = out.getContext("2d");
    const buf = new Uint8Array(S * S * 4);
    gl.useProgram(P.p); gl.viewport(0, 0, S, S);
    if (!gl.__q) { gl.__q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gl.__q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.__q); { const al = gl.getAttribLocation(P.p, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0); }
    // 掘るコマ用：横から（右を向いた 3/4）見るカメラ。つるはしの当たる点も、絵の中の位置として返す
    const SIDE = 1.0, sideCam = () => { const dc = d * Math.cos(pitch), es = [tg[0] - Math.sin(SIDE) * dc, ty + d * Math.sin(pitch), Math.cos(SIDE) * dc], f2 = V3.n(V3.s(tg, es)), r2 = V3.n(V3.x(f2, [0, 1, 0])), u2 = V3.x(r2, f2); return { e: es, fw: f2, rt: r2, up: u2 }; };
    const rotCam = A => { const dc = d * Math.cos(pitch), es = [tg[0] + Math.sin(A) * dc, ty + d * Math.sin(pitch), Math.cos(A) * dc], f2 = V3.n(V3.s(tg, es)), r2 = V3.n(V3.x(f2, [0, 1, 0])), u2 = V3.x(r2, f2); return { e: es, fw: f2, rt: r2, up: u2 }; };
    let lastR = null, lastC = null;
    const draw = fr => {
      const R = rigSp24(L.sp, fr.mode, fr.t), o = [0, (fr.dy || 0), (fr.dz || 0)]; lastR = R;
      const VA = typeof fr.view === "number" ? { [fr.view]: fr.view } : {}, C = fr.side ? sideCam() : VA[fr.view] !== undefined ? rotCam(VA[fr.view]) : fr.view === "back" ? rotCam(Math.PI) : fr.view === "side" ? rotCam(-Math.PI / 2) : (window.__STRIPBACK ? rotCam(window.__STRIPBACK === 1 ? Math.PI : window.__STRIPBACK) : { e, fw, rt, up }); lastC = C;
      const ang = fr.side ? -SIDE : VA[fr.view] !== undefined ? VA[fr.view] : fr.view === "back" ? Math.PI : window.__STRIPBACK ? (window.__STRIPBACK === 1 ? Math.PI : window.__STRIPBACK) : fr.view === "side" ? -Math.PI / 2 : 0; gl.uniform3f(U("LXZ"), Math.cos(ang), 0, Math.sin(ang));
      gl.uniform2f(U("res"), S, S); gl.uniform3fv(U("cam"), C.e); gl.uniformMatrix3fv(U("camM"), false, new Float32Array([...C.rt, ...C.up, ...C.fw])); gl.uniform1f(U("fl"), fl);
      gl.uniform1f(U("PASS"), 5); gl.uniform1f(U("STUDIO"), 1); gl.uniform2f(U("vres"), S, S); gl.uniform2f(U("crop"), 0, 0); gl.uniform1f(U("zoom"), 1); gl.uniform1f(U("tA"), d); gl.uniform1f(U("tR"), 6);
      gl.uniform3fv(U("J"), new Float32Array(R.J.flat())); gl.uniformMatrix3fv(U("HR"), false, new Float32Array(R.HR)); gl.uniformMatrix3fv(U("TR"), false, new Float32Array(R.TR)); gl.uniform1f(U("tool"), R.tool);
      const db = new Float32Array(24); (R.deb || []).forEach((q, i) => db.set(q, i * 4)); gl.uniform4fv(U("deb"), db);
      gl.uniform3fv(U("OC"), new Float32Array(o)); gl.uniform1fv(U("RC"), new Float32Array([fr.rc ?? 0.45])); gl.uniform1fv(U("LIE"), new Float32Array([0]));
      gl.uniform3fv(U("SKIN"), new Float32Array(L.col[0])); gl.uniform3fv(U("CLOTH"), new Float32Array(L.col[1])); gl.uniform1fv(U("FI"), new Float32Array([L.face ?? (FACEIDX24[kit] ?? -1)]));
      gl.uniform1fv(U("EV"), new Float32Array([evo || 0])); gl.uniform1fv(U("SCL"), new Float32Array([L.scl])); gl.uniform4fv(U("VAR"), new Float32Array(L.vr[0])); gl.uniform3fv(U("ACC"), new Float32Array(L.vr[1]));
      gl.uniform1f(U("tm"), fr.t); gl.uniform1f(U("CS"), 1); gl.uniform1f(U("idm"), 0); gl.uniform1f(U("hasFace"), 2);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.__facet || (gl.__facet = faceAtlas24(gl))); gl.uniform1i(U("face"), 0);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    };
    // はみ出す大きい子は縮める（待機・攻撃のコマで測る）
    if (fit) { ppu = fit.ppu; lift = fit.lift; cam(); } else for (let pass = 0; pass < 6; pass++) { let top = S, bot = 0, lft = S, rgt = 0, nb = 0;
      [F[0], F[6], F[11]].forEach(fr => { draw(fr); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (buf[((S - 1 - y) * S + x) * 4 + 3]) { top = Math.min(top, y); bot = Math.max(bot, y); lft = Math.min(lft, x); rgt = Math.max(rgt, x); if (y === S - 1) nb++; } });
      if (bot <= top) break; const k = Math.min(1, (bot - 3) / Math.max(1, bot - top), (S / 2 - 3) / Math.max(1, S / 2 - lft, rgt - S / 2));
      const edge = top <= 0 || lft <= 0 || rgt >= S - 1, low = nb > 12 && lift < 30; if (k >= 0.999 && !edge && !low) break; if (low) lift += 6; if (k < 0.999 || edge) ppu *= Math.min(k * 0.98, edge ? 0.85 : 1); cam(); }
    if (measure) return { ppu, lift };
    const MF = [0.2, 0.42, 0.6, 0.76].map(c => ({ mode: "mine", t: c * 1.35, side: 1 })); let hit = null;
    const proj = (P, C) => { const v = V3.s(P, C.e), z = V3.d(v, C.fw); return [S / 2 + S * fl * V3.d(v, C.rt) / z, S / 2 - S * fl * V3.d(v, C.up) / z]; };
    // 歩く18コマ：正面6・背中6・横6（足の運び0.8秒を6つに分ける）
    const WF = Array.isArray(mine) ? mine : []; if (mine === "walk" || mine === "walk2") (mine === "walk2" ? (window.__WANG || [-Math.PI / 4, -Math.PI * 3 / 4]) : ["front", "back", "side"]).forEach(v => { for (let k = 0; k < 6; k++) WF.push({ mode: "walk", t: k / 6 * 0.8, view: v, rc: mine === "walk2" ? 0 : undefined, dy: WDY24(kit, k) }); });
    const LST = WF.length ? WF : mine ? MF : (fsel ? fsel.map(i => F[i]) : F);
    if (mine) ox.canvas.width = S * (WF.length ? WF.length : MF.length);
    LST.forEach((fr, fi) => { draw(fr); if (mine === true && fi === 2 && lastR.strike) hit = proj(V3.m(lastR.strike, L.scl), lastC);
      const id = ox.createImageData(S, S), a = id.data, al = new Uint8Array(S * S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const si = ((S - 1 - y) * S + x) * 4, di = (y * S + x) * 4; if (buf[si + 3] === 0) continue; al[y * S + x] = 1;
        const br = v => v * 1.08 + 34 * (v / 255) * (v / 255); let r = br(buf[si]), g = br(buf[si + 1]), b = br(buf[si + 2]);
        if (pal) { let bi = 0, bd = 1e9; for (let j = 0; j < pal.length; j++) { const q = pal[j], dr = r - q[0], dg = g - q[1], db2 = b - q[2], dd = dr * dr * 0.3 + dg * dg * 0.59 + db2 * db2 * 0.11; if (dd < bd) { bd = dd; bi = j; } } [r, g, b] = pal[bi]; }
        a[di] = r; a[di + 1] = g; a[di + 2] = b; a[di + 3] = 255; }
      if (!window.__SMOOTH) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = y * S + x; if (al[q]) continue;
        if ((x > 0 && al[q - 1]) || (x < S - 1 && al[q + 1]) || (y > 0 && al[q - S]) || (y < S - 1 && al[q + S])) { a[q * 4] = 26; a[q * 4 + 1] = 18; a[q * 4 + 2] = 16; a[q * 4 + 3] = 255; } }
      ox.putImageData(id, fi * S, 0); });
    if (Array.isArray(mine)) return out;
    if (WF.length) return { url: out.toDataURL("image/png") };
    if (mine) return { url: out.toDataURL("image/png"), hit: hit && hit.map(v => Math.round(v * 10) / 10) };
    return out.toDataURL("image/png"); }
  window.STRIP24 = { bakeStrip, look, frames, progFor, progReady };
})();
