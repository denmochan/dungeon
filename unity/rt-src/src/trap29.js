// ================= proto29：罠が「生きて」見える（夜の3D） =================
// 勇者が通路の罠を踏んだ瞬間を記録して、3Dの夜で「トゲが飛び出す・穴が開いて落ちる・網がかぶさる・毒がぶくぶく」を見せる。罠を外されたら🔧
{ const _hh = hurtHero5; hurtHero5 = function (S0, N0, h, d, killer) {
  try { if (N0 && h && h.st === "in" && h.walk != null && h.cor != null && !N0._shot && h.off && h.off["c" + h.cor]) { const seen = N0.tseen29 || (N0.tseen29 = {}), key = h.id + ":" + h.cor;
    if (!seen[key]) { seen[key] = 1; const T = (typeof trapsOf24 === "function" ? trapsOf24(S0.path[h.cor]) : []).map(t => t.k); (N0.trap29 || (N0.trap29 = [])).push({ b: "h" + h.id, ks: T.length ? T : ["spike"], t: N0.t }); } } } catch (e) {}
  return _hh.apply(this, arguments); }; }
const TFX29 = { spike: { n: "トゲ床", col: "#ffb070" }, poison: { n: "毒沼", col: "#8de07a" }, pit: { n: "落とし穴", col: "#d8b48a" }, net: { n: "網", col: "#e8e2d0" }, rock: { n: "落石", col: "#c8b090" }, fire: { n: "炎の床", col: "#ff9040" }, alarm: { n: "鳴子", col: "#ffe08a" } };
frame25 = (prev => function (tm) { const out = prev.apply(this, arguments);
  try { if (!B3 || !N) return out; const now = B3.now;
    const L = N.trap29 || []; B3.ti29 = B3.ti29 || 0; B3.tfx = B3.tfx || [];
    B3.tq29 = B3.tq29 || []; while (B3.ti29 < L.length) B3.tq29.push(Object.assign({ seen: now }, L[B3.ti29++]));
    B3.tq29 = B3.tq29.filter(e => { const a = B3.A[e.b]; if (now - e.seen > 3) return false; if (!a || a.al < 0.6) return true;   /* 勇者の絵が見えてから動かす（入ってくる前に罠だけ動いていた） */
      e.ks.forEach((k, j) => { B3.tfx.push({ k, who: e.b, x: a.x, z: a.z, room: B3.room, at: now + 0.05 + j * 0.25 }); });
      if (e.ks.includes("pit")) a.pit29 = now + 0.12; if (e.ks.includes("net")) a.net29 = now + 0.12;
      if (!B3.pops.some(q => q.trap29 && now - q.at < 0.8)) B3.pops.push({ trap29: 1, who: e.b, txt: e.ks.map(k => (TFX29[k] || TFX29.spike).n).join("・") + "！", at: now + 0.1, col: (TFX29[e.ks[0]] || TFX29.spike).col, big: true });
      B3.shake = Math.max(B3.shake || 0, 0.18); return false; });
    // 罠を外された
    const E = N.events || []; B3.ei29 = B3.ei29 ?? E.length; while (B3.ei29 < E.length) { const ev = E[B3.ei29++]; if (ev.text !== "罠を外したぜ") continue; const h = N.heroes.find(x => x.name === ev.who), a = h && B3.A["h" + h.id]; if (!a) continue;
      B3.tfx.push({ k: "disarm", who: "h" + h.id, x: a.x, z: a.z, room: B3.room, at: now }); B3.pops.push({ who: "h" + h.id, txt: "🔧 罠を外された", at: now, col: "#9fd0ff", big: false }); }
    // 落ちる・からまる：絵を沈める／止める
    out.forEach(o => { const a = Object.values(B3.A).find(x => x.key === o.key && Math.abs(x.x - o.x) < 2.5 && Math.abs(x.z - o.z) < 2.5 && (x.pit29 || x.net29)); if (!a) return;
      if (a.pit29) { const q = (now - a.pit29) / 1.1; if (q >= 0 && q < 1) o.y -= 1.1 * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2) * (q < 0.6 ? 1 : (1 - q) / 0.4); else if (q >= 1) a.pit29 = 0; }
      if (a.net29) { const q = (now - a.net29) / 1.6; if (q >= 1) a.net29 = 0; else if (q >= 0) o.tint = [0.85, 0.85, 0.8]; } });
    B3.tfx = B3.tfx.filter(f => now - f.at < 1.4 && f.room === B3.room);   /* 部屋を切りかえたら消す */
  } catch (e) { console.error(e); }
  return out; })(frame25);
overlay25 = (prev => function (now) { prev.apply(this, arguments);
  try { if (!B3 || !B3.tfx || !B3.tfx.length) return; const ov = B3.ov, dpr = Math.min(2, window.devicePixelRatio || 1), g = ov.getContext("2d"); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    B3.tfx.forEach(f => { const t = now - f.at; if (t < 0) return; const a = B3.A[f.who], x = a ? a.x : f.x, z = a ? a.z : f.z, c = B3.C.toScreen([x, 0.05, z]), c2 = B3.C.toScreen([x + 1.2, 0.05, z]), R = Math.max(14, Math.abs(c2[0] - c[0])), k = Math.min(1, t / 1.4), al = 1 - k;
      if (f.k === "spike") { const up = Math.min(1, t / 0.12) * (t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.5) : 1); g.fillStyle = `rgba(60,48,40,${0.7 * al})`; g.beginPath(); g.ellipse(c[0], c[1], R, R * 0.35, 0, 0, 7); g.fill();
        g.fillStyle = `rgba(215,210,200,${al})`; g.strokeStyle = `rgba(40,30,25,${al})`; g.lineWidth = 1.2; for (let n = 0; n < 7; n++) { const px = c[0] + (n - 3) * R * 0.28, py = c[1] + ((n % 2) - 0.5) * R * 0.18, hh = R * (0.9 + (n % 3) * 0.25) * up; g.beginPath(); g.moveTo(px - R * 0.09, py); g.lineTo(px, py - hh); g.lineTo(px + R * 0.09, py); g.closePath(); g.fill(); g.stroke(); } }
      if (f.k === "pit") { const o = t < 0.15 ? t / 0.15 : t > 1.0 ? Math.max(0, 1 - (t - 1.0) / 0.4) : 1; g.fillStyle = `rgba(8,5,4,${0.92 * o})`; g.beginPath(); g.ellipse(c[0], c[1], R * 1.1 * o, R * 0.4 * o, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(120,90,60,${o})`; g.lineWidth = 2; g.stroke();
        for (let n = 0; n < 5; n++) { const an = n * 1.3 + t * 4; g.fillStyle = `rgba(150,120,90,${o * 0.8})`; g.fillRect(c[0] + Math.cos(an) * R * 0.9, c[1] + Math.sin(an) * R * 0.3 - t * 18, 3, 3); } }
      if (f.k === "net") { const s = Math.min(1, t / 0.25), top = c[1] - R * 2.6 * (1 - s) - R * 1.2, w = R * (1.6 - 0.5 * s); g.strokeStyle = `rgba(235,228,205,${al})`; g.lineWidth = 1.4; g.beginPath();
        for (let n = -3; n <= 3; n++) { g.moveTo(c[0] + n * w / 3, top); g.quadraticCurveTo(c[0] + n * w / 4.5, c[1] - R * 0.6, c[0] + n * w / 3.4, c[1]); } for (let m = 0; m <= 4; m++) { const yy = top + (c[1] - top) * m / 4; g.moveTo(c[0] - w, yy); g.quadraticCurveTo(c[0], yy + R * 0.25, c[0] + w, yy); } g.stroke(); }
      if (f.k === "poison") { g.fillStyle = `rgba(70,140,50,${0.55 * al})`; g.beginPath(); g.ellipse(c[0], c[1], R * 1.2, R * 0.4, 0, 0, 7); g.fill();
        for (let n = 0; n < 9; n++) { const ph = (t * 1.4 + n * 0.37) % 1, bx = c[0] + Math.sin(n * 2.1) * R * 0.9, by = c[1] - ph * R * 1.8, br = (2 + (n % 3) * 1.5) * (1 - ph * 0.5); g.strokeStyle = `rgba(160,240,120,${(1 - ph) * al})`; g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, br, 0, 7); g.stroke(); } }
      if (f.k === "disarm") { g.font = "bold 18px system-ui"; g.globalAlpha = al; g.fillText("🔧", c[0] + Math.sin(t * 20) * 4, c[1] - R * 1.6); g.globalAlpha = 1; } });
    g.restore(); } catch (e) { console.error(e); } })(overlay25);
