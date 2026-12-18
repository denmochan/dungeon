// ================= BGM（その場で合成する小さなループ）：昼はのんびり、夜は速くて不穏、ボスはもっと =================
let BGMON19 = true; try { BGMON19 = localStorage.getItem("chika-bgm") !== "0"; } catch (e) {}
const BGM19 = {
  day:   { bpm: 92,  root: 57, scale: [0, 3, 5, 7, 10], bass: [0, 0, 5, 3], arp: [0, 2, 4, 2, 1, 3, 4, 3], vol: 0.018, wave: "triangle" },
  night: { bpm: 138, root: 52, scale: [0, 1, 5, 7, 8], bass: [0, 0, 1, 0, 5, 5, 3, 1], arp: [0, 2, 3, 4, 3, 2, 1, 2], vol: 0.022, wave: "square" },
  boss:  { bpm: 160, root: 50, scale: [0, 1, 4, 6, 7], bass: [0, 0, 0, 1, 0, 0, 6, 4], arp: [4, 3, 2, 1, 4, 3, 2, 0], vol: 0.026, wave: "sawtooth" },
};
let bgmCur19 = null, bgmStep19 = 0, bgmNext19 = 0, bgmTimer19 = null;
const midi19 = n => 440 * Math.pow(2, (n - 69) / 12);
function bgmTick19() {
  const a = AC16; if (!a || !bgmCur19 || !BGMON19 || !SFXON16) { bgmTimer19 = setTimeout(bgmTick19, 200); return; }
  const T = BGM19[bgmCur19], dt = 60 / T.bpm / 2;   // 8分音符
  if (bgmNext19 < a.currentTime) bgmNext19 = a.currentTime + 0.05;
  while (bgmNext19 < a.currentTime + 0.25) {
    const s = bgmStep19++, t0 = bgmNext19 - a.currentTime;
    if (s % 2 === 0) { const b = T.bass[(s / 2) % T.bass.length]; tone16(midi19(T.root - 12 + T.scale[b % T.scale.length] + (b >= T.scale.length ? 12 : 0)), t0, dt * 1.8, "triangle", T.vol * 1.6); }
    const ai = T.arp[s % T.arp.length], bar = Math.floor(s / 16) % 4, shift = [0, 0, 5, 3][bar];
    if (s % 8 !== 7) tone16(midi19(T.root + 12 + T.scale[ai % T.scale.length] + shift), t0, dt * 0.8, T.wave, T.vol);
    if (bgmCur19 !== "day" && s % 4 === 2) noise16(t0, 0.03, T.vol * 1.2, 4000);
    bgmNext19 += dt;
  }
  bgmTimer19 = setTimeout(bgmTick19, 80);
}
function bgmSet19(k) { if (bgmCur19 === k) return; bgmCur19 = k; bgmStep19 = 0; if (!bgmTimer19) bgmTick19(); }
// 画面に合わせて切りかえ（音は最初のタップのあとから鳴る）
{ const _r = render; render = function () { _r.apply(this, arguments);
  try { const k = title ? "day" : N && view === "night" ? (N.heroes && N.heroes.some(h => h.boss && h.st !== "dead") ? "boss" : "night") : "day"; bgmSet19(k); } catch (e) {} }; }
document.addEventListener("click", () => { if (AC16) return; ac16(); }, { once: true, capture: true });
