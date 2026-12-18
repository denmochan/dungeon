// ================= 効果音（その場で合成。ファイルなし） =================
let AC16 = null, SFXON16 = true;
try { SFXON16 = localStorage.getItem("chika-sfx") !== "0"; } catch (e) {}
function ac16() { if (!AC16) { try { AC16 = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC16.state === "suspended") AC16.resume(); return AC16; }
function tone16(f, t0, dur, type = "square", vol = 0.06, slide = 0) {
  const a = ac16(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise16(t0, dur, vol = 0.08, hp = 800) {
  const a = ac16(); if (!a) return; const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t0);
}
const SFX16 = {
  tap: () => tone16(660, 0, 0.04, "square", 0.025),
  hit: () => { noise16(0, 0.07, 0.07, 1200); tone16(180, 0, 0.06, "square", 0.04, 0.5); },
  big: () => { noise16(0, 0.12, 0.1, 600); tone16(120, 0, 0.12, "sawtooth", 0.05, 0.4); },
  kill: () => { noise16(0, 0.18, 0.1, 400); tone16(330, 0, 0.08, "square", 0.05); tone16(220, 0.07, 0.14, "square", 0.05, 0.5); },
  down: () => { tone16(300, 0, 0.25, "triangle", 0.06, 0.3); },
  coin: () => { tone16(988, 0, 0.06, "square", 0.04); tone16(1319, 0.06, 0.12, "square", 0.04); },
  lvup: () => [523, 659, 784, 1047].forEach((f, i) => tone16(f, i * 0.07, 0.1, "square", 0.04)),
  horn: () => { tone16(220, 0, 0.35, "sawtooth", 0.05); tone16(277, 0.3, 0.5, "sawtooth", 0.05); tone16(110, 0, 0.8, "triangle", 0.06); },
  win: () => [523, 659, 784, 659, 1047].forEach((f, i) => tone16(f, i * 0.11, i === 4 ? 0.4 : 0.12, "square", 0.045)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone16(f, i * 0.18, 0.25, "triangle", 0.06)),
  dig: () => { noise16(0, 0.15, 0.08, 300); tone16(90, 0, 0.15, "triangle", 0.07, 0.6); },
  hatch: () => [784, 988, 1175, 1568].forEach((f, i) => tone16(f, i * 0.06, 0.15, "triangle", 0.05)),
  door: () => { noise16(0, 0.1, 0.09, 200); tone16(70, 0, 0.12, "square", 0.06); },
  shot: () => tone16(1400, 0, 0.08, "triangle", 0.03, 0.4),
};
let lastSfx16 = {};
function sfx16(k) { if (!SFXON16 || !SFX16[k]) return; const now = performance.now(); if (now - (lastSfx16[k] || 0) < 60) return; lastSfx16[k] = now; try { SFX16[k](); } catch (e) {} }
// ボタンを押したとき
document.addEventListener("click", ev => { if (ev.target.closest("button,[data-a]")) sfx16("tap"); }, true);
