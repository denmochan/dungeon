/* vill81：侵略の村を、迷宮の3D（歩く画面）の中で見る試作（12/5 本人「a（迷宮の3Dに引っ越す）」「まず見た目と門をたたく所まで」）
   最初の層の絵（洞窟）を、草原の村（柵・門・櫓・家・たいまつ）の絵に差しかえ、迷宮と同じ立体の魔物と村人を置く。
   魔物は村の外から門へ歩き、門の前で振りかぶって打つ。門の体力が0で門がくずれる。戦いの計算（rt30Step）はまだ使わない。
   入り方：URL の最後に #vill（タイトルで「つづきから」を押さなくても、自動で歩く画面に入って村になる）。もう一度見るときは読み直し */
(() => {
  addEventListener("hashchange", () => { if (/vill/.test(location.hash) !== ON) location.reload(); });   /* 開いているページで #vill を足した／消したときは読み直す（URL の # だけ変えても読み直されず、村にならなかった） */
  const ON = /vill/.test(location.hash); if (!ON) return;
  const V = window.__vil81 = { st: null };
  /* ===== 形づくり：頂点に色（光は焼く）をのせた三角の束 ===== */
  function Mesh() { const P = [], C = [], Nn = [], I = []; const L = [0.35, 0.85, 0.4], Ll = Math.hypot(...L);
    const lit = (c, n) => { const d = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / Ll); const k = 0.5 + 0.5 * d; return c.map(v => Math.max(0, Math.min(255, v * k))); };
    const v = (x, y, z, n, c) => { P.push(x, y, z); Nn.push(n[0], n[1], n[2]); C.push(...lit(c, n)); return P.length / 3 - 1; };
    const quad = (a, b, c, d, n, col, jit) => { const cc = jit ? col.map(x => x * (1 + (Math.random() - 0.5) * jit)) : col; const i0 = v(...a, n, cc), i1 = v(...b, n, cc), i2 = v(...c, n, cc), i3 = v(...d, n, cc); I.push(i0, i1, i2, i0, i2, i3); };
    const box = (x0, y0, z0, x1, y1, z1, col, jit) => {
      quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], col, jit);
      quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, jit);
      quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, jit);
      quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, jit);
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, jit); };
    const cyl = (x, z, r, y0, y1, col, seg = 7, tip = 0) => { for (let k = 0; k < seg; k++) { const a0 = k / seg * 6.2832, a1 = (k + 1) / seg * 6.2832, n = [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)];
        const p0 = [x + Math.cos(a0) * r, z + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, z + Math.sin(a1) * r], cc = col.map(c => c * (0.92 + 0.16 * Math.random()));
        const i0 = v(p0[0], y0, p0[1], n, cc), i1 = v(p1[0], y0, p1[1], n, cc), i2 = v(p1[0], y1, p1[1], n, cc), i3 = v(p0[0], y1, p0[1], n, cc); I.push(i0, i2, i1, i0, i3, i2);
        if (tip) { const t = v(x, y1 + tip, z, [0, 1, 0], cc.map(c => c * 0.9)); I.push(i3, t, i2); } } };
    const roof = (x0, x1, z0, z1, y0, h, col) => { const xm = (x0 + x1) / 2, nl = [-h, (xm - x0), 0], nr = [h, (x1 - xm), 0];
      quad([x0, y0, z1], [x0, y0, z0], [xm, y0 + h, z0], [xm, y0 + h, z1], nl.map(q => q / Math.hypot(...nl)), col, 0.08);
      quad([x1, y0, z0], [x1, y0, z1], [xm, y0 + h, z1], [xm, y0 + h, z0], nr.map(q => q / Math.hypot(...nr)), col, 0.08);
      const cw = col.map(c => c * 0.8); const a = v(x0, y0, z1, [0, 0, 1], cw), b = v(x1, y0, z1, [0, 0, 1], cw), c = v(xm, y0 + h, z1, [0, 0, 1], cw); I.push(a, b, c);
      const d = v(x1, y0, z0, [0, 0, -1], cw), e = v(x0, y0, z0, [0, 0, -1], cw), f = v(xm, y0 + h, z0, [0, 0, -1], cw); I.push(d, e, f); };
    const ground = (x0, x1, z0, z1, step, colAt) => { for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) { const c = colAt(x + step / 2, z + step / 2); quad([x, 0, z], [x, 0, z + step], [x + step, 0, z + step], [x + step, 0, z], [0, 1, 0], c, 0.03); } };
    return { box, cyl, roof, ground, quad, buf(gl) { const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
      const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(C.map(Math.round)), gl.STATIC_DRAW);
      const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Nn), gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
      return { pb, cb, nb, ib, n: I.length, det: 0 }; } };
  }
  /* ===== 村の並び（層の中の座標：x 右、z は奥がマイナス。魔物は手前 z+ から来る） ===== */
  const GZ = -16, GW = 2.4;                       /* 門の位置と、開き口の半分の幅 */
  const TOW = [[-4.6, GZ - 0.6], [4.6, GZ - 0.6]];  /* 櫓 */
  const HOUSES = [[-9, -26, 6, 5], [6, -27, 5.5, 5], [-3, -33, 6, 5], [11, -36, 5, 4.5], [-13, -37, 5, 4.5]];
  const TORCHES = [[-GW - 0.6, 2.4, GZ + 0.5], [GW + 0.6, 2.4, GZ + 0.5], [-9, 2.2, -23], [6, 2.2, -24], [-3, 2.2, -30]];
  function village(gl) { const M = Mesh(), G = Mesh();
    const road = (x, z) => Math.abs(x - Math.sin(z * 0.08) * 1.2) < 2.2 + (z < GZ ? 1.5 : 0);
    M.ground(-44, 44, -56, 22, 1, (x, z) => road(x, z) ? [118 + 8 * Math.sin(x * 1.3 + z), 92, 64] : [62 + 8 * Math.sin(x * 0.31 + z * 0.17) + 5 * Math.sin(x * 1.7 - z * 1.3), 92 + 10 * Math.sin(x * 0.13 - z * 0.21) + 5 * Math.sin(z * 1.9 + x), 48]);
    const log = [112, 78, 46];
    for (let x = -22; x <= 22; x += 0.62) { if (Math.abs(x) < GW + 0.2) continue; const h = 3.1 + 0.35 * Math.sin(x * 3.7); M.cyl(x, GZ + 0.15 * Math.sin(x * 2.1), 0.3, 0, h, log, 6, 0.45); }   /* 前の丸太の柵（先がとがる） */
    for (const sx of [-1, 1]) for (let z = GZ - 0.6; z > -44; z -= 0.62) { const h = 3.0 + 0.3 * Math.sin(z * 3.1); M.cyl(sx * 22, z, 0.3, 0, h, log, 6, 0.45); }   /* 横の柵 */
    M.box(-22.3, 1.9, GZ - 0.55, -GW, 2.1, GZ - 0.25, [96, 66, 40]); M.box(GW, 1.9, GZ - 0.55, 22.3, 2.1, GZ - 0.25, [96, 66, 40]);   /* 柵の裏の横木 */
    for (const [tx, tz] of TOW) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.cyl(tx + dx * 1.15, tz + dz * 1.15, 0.22, 0, 4.4, [100, 70, 42], 6);   /* 櫓の4本の柱 */
      M.box(tx - 1.6, 3.6, tz - 1.6, tx + 1.6, 3.85, tz + 1.6, [120, 86, 52], 0.1);                 /* 床 */
      for (const s of [-1, 1]) { M.box(tx - 1.6, 3.85, tz + s * 1.6 - 0.08, tx + 1.6, 4.7, tz + s * 1.6 + 0.08, [104, 72, 44], 0.1); M.box(tx + s * 1.6 - 0.08, 3.85, tz - 1.6, tx + s * 1.6 + 0.08, 4.7, tz + 1.6, [104, 72, 44], 0.1); }
      M.roof(tx - 1.9, tx + 1.9, tz - 1.9, tz + 1.9, 5.9, 1.3, [128, 70, 44]); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.cyl(tx + dx * 1.45, tz + dz * 1.45, 0.12, 4.7, 5.95, [96, 66, 40], 5); }
    M.box(-GW - 0.5, 0, GZ - 0.5, -GW, 4.2, GZ + 0.4, [92, 62, 38]); M.box(GW, 0, GZ - 0.5, GW + 0.5, 4.2, GZ + 0.4, [92, 62, 38]); M.box(-GW - 0.5, 4.0, GZ - 0.5, GW + 0.5, 4.5, GZ + 0.4, [100, 68, 40]);   /* 門の柱とはり */
    for (const [hx, hz, w, d] of HOUSES) { M.box(hx - w / 2, 0, hz - d / 2, hx + w / 2, 2.6, hz + d / 2, [176, 156, 124], 0.06); M.box(hx - w / 2 - 0.05, 0, hz - d / 2 - 0.05, hx + w / 2 + 0.05, 0.5, hz + d / 2 + 0.05, [110, 104, 96], 0.1);
      M.roof(hx - w / 2 - 0.5, hx + w / 2 + 0.5, hz - d / 2 - 0.4, hz + d / 2 + 0.4, 2.6, 2.0, [124, 64, 40]);
      M.box(hx - 0.55, 0, hz + d / 2, hx + 0.55, 1.8, hz + d / 2 + 0.06, [84, 56, 34]);                    /* 戸 */
      for (const s of [-1, 1]) M.box(hx + s * w * 0.28 - 0.4, 1.2, hz + d / 2, hx + s * w * 0.28 + 0.4, 1.9, hz + d / 2 + 0.07, [255, 196, 110]); }   /* 灯りの窓 */
    for (const [x, y, z] of TORCHES) M.cyl(x, z, 0.08, 0, y - 0.2, [80, 56, 34], 5);                  /* たいまつの棒 */
    for (let k = 0; k < 40; k++) { const x = (Math.random() - 0.5) * 80, z = 18 - Math.random() * 70; if (Math.abs(x) < 25 && z < GZ + 3 && z > -46) continue; if (Math.abs(x) < 16 && z >= GZ) continue; if (road(x, z)) continue; M.cyl(x, z, 0.35, 0, 1.6, [70, 50, 34], 6); M.cyl(x, z, 1.6 + Math.random(), 1.4, 3.4 + Math.random() * 1.5, [40, 72, 40], 7, 1.6); }   /* 森の木 */
    /* 門の扉（別の束：こわれたら消す） */
    for (let k = 0; k < 6; k++) { const x0 = -GW + k * (GW * 2 / 6); G.box(x0 + 0.03, 0, GZ - 0.25, x0 + GW * 2 / 6 - 0.03, 3.7, GZ + 0.05, [104, 70, 42], 0.12); }
    for (const y of [0.8, 2.6]) G.box(-GW, y, GZ + 0.05, GW, y + 0.25, GZ + 0.15, [70, 72, 78]);
    return { base: M.buf(gl), gate: G.buf(gl) }; }
  /* ===== 立てる ===== */
  const heroAct = (job, x, z, y) => { const h = { id: 9000 + Math.floor(Math.random() * 999), job, name: "村人", lv: 3, hp: 60, max: 60 }; let sp = job; try { sp = heroSp25(h); } catch (e) {}
    return { hero: 1, hid: "v" + h.id, h, m: { nick: "", id: -1 - h.id }, sp, evo: 0, x, z, r: 0, hx: x, hz: z, tx: x, tz: z, wait: 99, ph: Math.random() * 6, walking: false, dist: 0, mode: "idle", y: y || 0, stay: true, fixd: 1, vil: 1 }; };
  const monAct = (m, x, z) => ({ m, sp: m.sp, evo: m.evos || 0, x, z, r: Math.PI, hx: x, hz: z, tx: x, tz: z, wait: 99, ph: Math.random() * 6, walking: false, dist: 0, mode: "idle", y: 0, stay: true, vil: 1 });
  function setup() { const F = window.__fp26; if (!F || !F.gl || !F.rooms || !F.rooms[0]) return false; const gl = F.gl, R = F.rooms[0];
    const mesh = village(gl); F.rooms.forEach((Rk, i) => { if (i === 0) return; Rk.mb = { pb: mesh.base.pb, cb: mesh.base.cb, ib: mesh.base.ib, n: 0, det: 0 }; Rk.pm = null; Rk.thr = null; Rk.acts = []; });
    R.mb = mesh.base; R.thr = mesh.gate; R.thrCM = { M: [1, 0, 0, 0, 1, 0, 0, 0, 1], O: [0, 0, 0] }; R.CM = { M: [1, 0, 0, 0, 1, 0, 0, 0, 1], O: [0, 0, 0] }; R.pm = null; R.vil81 = 1;
    try { if (window.__labProps3 && window.__labProps3.list) delete window.__labProps3.list[0]; } catch (e) {}
    F.TORCH.length = 0; TORCHES.forEach(t => F.TORCH.push([t[0], R.Y + t[1], R.Z + t[2]]));
    /* 村人：門の前に盾の列、櫓の上に弓、奥に魔法と僧侶 */
    const vs = []; for (let k = 0; k < 5; k++) vs.push(heroAct(k % 2 ? "knight" : "warrior", -2.6 + k * 1.3, GZ - 1.6));
    TOW.forEach(([tx, tz]) => { vs.push(heroAct("hunter", tx - 0.5, tz + 0.6, 3.85)); vs.push(heroAct("hunter", tx + 0.6, tz + 0.5, 3.85)); });
    vs.push(heroAct("mage", -1.5, GZ - 4.5)); vs.push(heroAct("priest", 1.5, GZ - 4.8));
    /* 魔物：手前に並ぶ（前列＝近くで戦う子、後列＝弓・魔法） */
    const back = m => { try { return typeof fr70 === "function" && /後衛/.test(fr70(m)); } catch (e) { return false; } };
    const pool = (S.mons || []).filter(m => m.sp).slice().sort((a, b) => (b.lv || 0) - (a.lv || 0)).slice(0, 12), fr = pool.filter(m => !back(m)), bk = pool.filter(back);
    const ms = []; fr.forEach((m, k) => ms.push(monAct(m, -4.5 + (k % 6) * 1.8, 6 + Math.floor(k / 6) * 2))); bk.forEach((m, k) => ms.push(monAct(m, -4 + (k % 6) * 1.8, 11 + Math.floor(k / 6) * 2)));
    R.acts = vs.concat(ms); vs.forEach(a => { a.r = 0; });   /* 村人は手前（魔物の方）を向く */
    V.st = { R, gate: 95 + 10 * ms.length, gmax: 95 + 10 * ms.length, ms, vs, t: 0, broke: 0 };
    /* カメラ：村の手前、少し高い所から門を見る */
    const P = F.P; P.x = 0; P.z = R.Z + 14; P.yaw = 0; P.pit = -0.45;
    V.cam = { x: 0, z: 14 }; window.__cam81 = (P0, dt) => { const st = V.st; if (!st) return; let ax = 0, az = 0, k = 0; st.ms.forEach(a => { ax += a.x; az += a.z; k++; }); if (k) { ax /= k; az /= k; }   /* 魔物の群れの後ろ・上から、門の方を見る */
      const tx = ax * 0.4, tz = Math.max(GZ + 6.5, az + 7.5), q = Math.min(1, (dt || 0.016) * 1.6); V.cam.x += (tx - V.cam.x) * q; V.cam.z += (tz - V.cam.z) * q;
      P0.x = V.cam.x; P0.z = st.R.Z + V.cam.z; P0.y = st.R.Y; P0.eye = 6.2; P0.yaw = 0; P0.pit = -0.5; };
    try { F.setCur(0); } catch (e) {}
    hud(); window.__frame81 = step; return true; }
  /* ===== 動き：門へ歩く → 振りかぶって打つ ===== */
  function step(dt, now) { const st = V.st; if (!st) return; st.t += dt; const R = st.R;
    const slots = st.ms.length; st.ms.forEach((a, k) => { const melee = k < st.ms.length && !(a.m && typeof fr70 === "function" && /後衛/.test(fr70(a.m)));
      const sx = melee ? -GW + 0.6 + (k % 5) * ((GW * 2 - 1.2) / 4) : -5 + (k % 7) * 1.7, sz = melee ? GZ + 1.3 + Math.floor(k / 5) * 1.4 : GZ + 7 + (k % 2) * 1.2;
      if (st.t < 1.2 + (k % 4) * 0.25) return;                                        /* 少しずつ動き出す */
      const dx = sx - a.x, dz = sz - a.z, L = Math.hypot(dx, dz);
      if (L > 0.15) { const sp = Math.min(L, (melee ? 2.6 : 2.2) * dt); a.x += dx / L * sp; a.z += dz / L * sp; a.dist += sp; a.walking = true; a.bst = null; a.r = Math.atan2(dx, dz); return; }
      a.walking = false; a.r = Math.atan2(0, GZ - a.z); if (st.broke) { a.bst = null; return; }
      if (!melee) { const T = (now / 1000 + k * 0.37) % 2.2; a.bst = T < 1.2 ? "windup" : T < 1.4 ? "strike" : "recover"; a.bk = T < 1.2 ? T / 1.2 : T < 1.4 ? (T - 1.2) / 0.2 : (T - 1.4) / 0.8; return; }
      const T = (now / 1000 + k * 0.29) % 1.3; const ph = T < 0.55 ? "windup" : T < 0.7 ? "strike" : "recover"; a.bst = ph; a.bk = ph === "windup" ? T / 0.55 : ph === "strike" ? (T - 0.55) / 0.15 : (T - 0.7) / 0.6;
      if (ph === "strike" && !a.hit81) { a.hit81 = 1; st.gate = Math.max(0, st.gate - (4 + Math.round((a.m.lv || 1) * 0.6))); pop(a); } if (ph !== "strike") a.hit81 = 0; });
    st.vs.forEach((a, k) => { if (a.y > 1) { const T = (now / 1000 + k * 0.5) % 2.6; a.bst = T < 1.4 ? "windup" : T < 1.6 ? "strike" : "recover"; a.bk = T < 1.4 ? T / 1.4 : T < 1.6 ? (T - 1.4) / 0.2 : (T - 1.6) / 1.0; }
      else if (st.broke) { a.bst = "stagger"; a.bk = 0.5; } });
    if (!st.broke && st.gate <= 0) { st.broke = 1; R.thr = null; say("門をこわした！"); }
    const g = document.getElementById("vil81g"); if (g) g.textContent = `門 ${st.gate}/${st.gmax}`; }
  /* ===== 画面の上の帯・数字 ===== */
  function hud() { const fp = document.getElementById("fp26"); if (!fp) return; fp.classList.add("vil81");
    const st = document.createElement("style"); st.textContent = `#fp26.vil81 .dm30,#fp26.vil81 .f26hint,#fp26.vil81 .f26stick,#fp26.vil81 .f26map,#fp26.vil81 .f26talk,#fp26.vil81 .f26where,#fp26.vil81 .dst30,#fp26.vil81 .f26menu{display:none!important}
#vil81b{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:30;background:rgba(20,12,8,.82);color:#f3e2c4;border:1px solid rgba(255,210,150,.4);border-radius:12px;padding:6px 14px;font:800 14px system-ui,sans-serif;display:flex;gap:14px;white-space:nowrap}
#vil81s{position:absolute;left:50%;top:22%;transform:translateX(-50%);z-index:31;color:#ffe3a0;font:900 30px system-ui,sans-serif;text-shadow:0 2px 6px #000;pointer-events:none;opacity:0;transition:opacity .4s}
.vil81p{position:absolute;z-index:29;color:#ffd27a;font:900 18px system-ui,sans-serif;text-shadow:0 1px 3px #000;pointer-events:none;transition:transform .7s ease-out,opacity .7s}`; document.head.appendChild(st);
    const b = document.createElement("div"); b.id = "vil81b"; b.innerHTML = `<span>⚔ 草原の村（試作）</span><span id="vil81g"></span><span>守り ${V.st.vs.length}人</span>`; fp.appendChild(b);
    const s = document.createElement("div"); s.id = "vil81s"; fp.appendChild(s); }
  function say(t) { const s = document.getElementById("vil81s"); if (!s) return; s.textContent = t; s.style.opacity = 1; setTimeout(() => { s.style.opacity = 0; }, 2200); }
  function pop(a) { try { const fp = document.getElementById("fp26"), cv = fp && fp.querySelector("canvas"); if (!cv) return; const n = 3 + Math.round(Math.random() * 3);
      const e = document.createElement("div"); e.className = "vil81p"; e.textContent = "-" + (4 + Math.round((a.m.lv || 1) * 0.6)); const r = cv.getBoundingClientRect(); e.style.left = (r.width * (0.5 + a.x / 22)) + "px"; e.style.top = (r.height * 0.42) + "px"; fp.appendChild(e);
      requestAnimationFrame(() => { e.style.transform = "translateY(-30px)"; e.style.opacity = 0; }); setTimeout(() => e.remove(), 800); } catch (e) {} }
  /* ===== 入る：タイトルを飛ばして歩く画面へ、層ができたら村に ===== */
  let tries = 0; const boot = () => { tries++; try { if (typeof title !== "undefined" && title) { const b = [...document.querySelectorAll("button")].find(x => /つづきから|はじめから/.test(x.textContent)); if (b) b.click(); } } catch (e) {}
    try { document.querySelectorAll(".kk25ov,.res28,.fs38,.lg39").forEach(e => e.remove()); if (typeof S !== "undefined" && S && S.meta && S.meta.k25) S.meta.k25.seen = 99; if (typeof modal !== "undefined" && modal) { modal = null; render(); } } catch (e) {}
    const F = window.__fp26; if (F && F.gl && F.rooms && F.rooms[0] && F.rooms[0].mb && setup()) return; if (tries < 80) setTimeout(boot, 500); };
  addEventListener("load", () => setTimeout(boot, 1500));
})();
