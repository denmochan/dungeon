// ================= 地上の村：勇者たちが準備しているところ（主からは見張り穴ごしに見える） =================
const SW = 13, SH = 16;
const SV = { el: null, ents: {}, st: {}, sig: "" };
// 村の地図：. 草  , 花  = 道  ~ 水  T 木
const TOWN_MAP = [
  "TTTTTTTTTTTTT",
  "T..,...=..,.T",
  "T.....,=....T",
  "T......=....T",
  "T..,...=..,.T",
  "T===========T",
  "T......=....T",
  "T.,....=..,.T",
  "T......=....T",
  "T..,...=....T",
  "T===========T",
  "TT.....=..~~T",
  "TTT..,.=..~~T",
  "TTT....=....T",
  "TT.....=...TT",
  "TTTTT.....TTT",
];
const TOWN_BLD = { inn: [1.2, 1.4], smith: [8.4, 1.4], guild: [1.2, 6.4], church: [8.4, 6.0] };
const TOWN_SPOT = { inn: [2.6, 4.2], smith: [9.8, 4.2], guild: [2.6, 9.3], church: [9.8, 9.3], forest: [2.6, 13.3], well: [6.0, 7.6], mouth: [6.0, 14.6], plaza: [6.0, 5.6] };
function townTiles(){
  let h = "";
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const c = TOWN_MAP[y][x], k = c === "=" ? "path" : c === "~" ? "water" : c === "T" ? "tree" : c === "," ? "grass2" : "grass";
    h += `<i style="background-image:url(${TOWN9.tiles[k].src})"></i>`;
  }
  return h;
}
const sPct = (x, y) => `left:${(x + 0.5) / SW * 100}%;top:${(y + 1) / SH * 100}%`;
function townStatic(){
  let h = `<div class="cgrid" style="grid-template-columns:repeat(${SW},1fr);grid-template-rows:repeat(${SH},1fr)">${townTiles()}</div><div class="clay">`;
  const bp = (k, x, y, w, lab) => `<img class="tbld" src="${TOWN9.props[k].src}" style="left:${x / SW * 100}%;top:${y / SH * 100}%;width:${w / SW * 100}%">${lab ? `<span class="tlab" style="left:${(x + w / 2) / SW * 100}%;top:${y / SH * 100}%">${lab}</span>` : ""}`;
  h += bp("inn", ...TOWN_BLD.inn, 2.6, "🍺宿屋") + bp("smith", ...TOWN_BLD.smith, 2.6, "⚒鍛冶屋") + bp("guild", ...TOWN_BLD.guild, 2.6, "📜ギルド") + bp("church", ...TOWN_BLD.church, 2.6, "⛪教会");
  h += bp("well", 5.6, 7.2, 0.9, "") + bp("mouth", 4.6, 13.9, 3.0, "");
  h += `<span class="tlab" style="left:${6.1 / SW * 100}%;top:${13.6 / SH * 100}%">🕳 あなたのダンジョン</span><span class="tlab" style="left:${2.2 / SW * 100}%;top:${12.2 / SH * 100}%">🌲森</span>`;
  return h + `</div><div class="cents"></div><div class="tfog"><div>👁 見張り台で魔物が見張ると<br>勇者たちの様子が見える</div></div>`;
}
function surfaceMount(host){
  if (!SV.el) { SV.el = document.createElement("div"); SV.el.className = "cave town"; SV.el.style.aspectRatio = `${SW} / ${SH}`; SV.el.innerHTML = townStatic(); SV.ents = {}; }
  host.appendChild(SV.el);
  surfaceUpdate();
}
// 勇者パーティ：次の襲撃に来る顔ぶれ
function townHeroes(){
  const fc = forecast9(S); if (!fc) return [];
  const rv = (S.rivals || []).slice(), list = fc.jobs.map((j, k) => { const r = rv.findIndex(x => x.job === j), o = { k, job: j, id: j + (k % 6 ? k % 6 : ""), lv: fc.lv }; if (r >= 0) { o.rival = rv[r]; rv.splice(r, 1); } return o; });
  if (fc.boss) list.push({ k: list.length, job: "knight", id: "knight", lv: fc.lv + 1, boss: true });
  return list;
}
function surfaceUpdate(){
  if (!SV.el || caveFloor !== -1) return;
  const eye = intel9(S), dr = daysToRaid9(S), fc = S.fc;
  SV.el.classList.toggle("fog", !eye);
  const L = SV.el.querySelector(".cents"), seen = new Set(), now = Date.now();
  townHeroes().forEach(h => {
    const key = "t" + h.k; seen.add(key);
    let s = SV.st[key];
    if (!s) { const p = TOWN_SPOT.plaza; s = SV.st[key] = { x: p[0] + (h.k % 3 - 1) * 0.8, y: p[1] + Math.floor(h.k / 3) * 0.6, until: 0, dur: 0, next: now + h.k * 400, bub: "", bubUntil: 0, right: false }; }
    let e = SV.ents[key];
    if (!e) { e = document.createElement("div"); e.innerHTML = `<div class="cfl">${img(h.id, heroTier(h.lv, h.boss), "sp")}</div><span class="tbub"></span>`; L.appendChild(e); SV.ents[key] = e; }
    e.className = "cent" + (now < s.until ? " walk" : "") + (s.right ? "" : " left");
    e.style.transition = now < s.until ? `left ${s.dur}ms linear,top ${s.dur}ms linear` : "";
    e.style.left = ((s.x + 0.5) / SW * 100) + "%"; e.style.top = ((s.y + 1) / SH * 100) + "%"; e.style.zIndex = 10 + Math.round(s.y * 2);
    const bb = e.querySelector(".tbub"); bb.textContent = eye && now < s.bubUntil ? s.bub : ""; bb.style.display = eye && now < s.bubUntil ? "" : "none";
  });
  Object.keys(SV.ents).forEach(k => { if (!seen.has(k)) { SV.ents[k].remove(); delete SV.ents[k]; delete SV.st[k]; } });
}
// 村の中を歩きまわる。準備したことは、その建物へ行って吹き出しで言う
function townTick(){
  if (!SV.el || caveFloor !== -1 || N || !S) return;
  const now = Date.now(), fc = S.fc, hs = townHeroes(), raidDay = daysToRaid9(S) === 0;
  const evs = (fc && fc.events) || [];
  hs.forEach(h => {
    const key = "t" + h.k, s = SV.st[key]; if (!s || now < s.until || now < s.next) return;
    let to, say = "";
    if (raidDay) { to = [TOWN_SPOT.mouth[0] + (h.k % 4 - 1.5) * 0.7, TOWN_SPOT.mouth[1] - 1.2 - Math.floor(h.k / 4) * 0.6]; if (Math.random() < 0.4) say = ["行くぞ！", "ここが噂のダンジョンか", "準備はいいか？", "宝はどこだ？"][h.k % 4]; }
    else {
      const mine = evs.filter(e => e.who === h.k).slice(-1)[0];
      if (mine && Math.random() < 0.55) { const sp = TOWN_SPOT[mine.bld] || TOWN_SPOT.plaza; to = [sp[0] + (Math.random() - 0.5), sp[1] + (Math.random() - 0.5) * 0.4]; say = mine.t.replace(/（.*?）/g, ""); }
      else if (h.rival && Math.random() < 0.35) { const sp = TOWN_SPOT.forest; to = [sp[0] + (Math.random() - 0.5), sp[1] + (Math.random() - 0.5) * 0.4]; say = `${h.rival.name}：「あのダンジョン…次こそは」`; }
      else { const ks = ["inn", "smith", "guild", "church", "well", "plaza", "forest"], sp = TOWN_SPOT[ks[Math.floor(Math.random() * ks.length)]]; to = [sp[0] + (Math.random() - 0.5) * 1.2, sp[1] + (Math.random() - 0.5) * 0.6]; if (Math.random() < 0.15) say = ["腹へった…", "魔物って強いのかな", "装備どうしよう", "今日はいい天気だ", `あと${daysToRaid9(S)}日で出発か`][Math.floor(Math.random() * 5)]; }
    }
    const d = Math.hypot(to[0] - s.x, to[1] - s.y); s.dur = Math.max(300, Math.round(d * 480)); s.right = to[0] > s.x; s.x = to[0]; s.y = to[1]; s.until = now + s.dur; s.next = s.until + 1500 + Math.random() * 3000;
    if (say) { s.bub = say; s.bubUntil = s.until + 2600; }
  });
  surfaceUpdate();
}
setInterval(townTick, 400);
