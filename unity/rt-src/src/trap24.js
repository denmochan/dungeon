// ================= 罠（種類×置き場所）：罠番の魔物に一任。魔物が提案し、こちらは💎を出して「作らせる」だけ =================
// 罠は部屋の手前の通路に置く（通路が長いほどマスが多い。最大3）。部屋オブジェクトに R.trap24 = [{k, lv}] で持つ
const TRAP24 = {
  spike:  { n: "トゲ床",   ic: "🔺", dmg: 1.0,  text: "踏むと刺さる。いちばん痛い" },
  poison: { n: "毒沼",     ic: "🟢", dmg: 0.45, psn: 0.06, text: "毒がしみこみ、そのあとも削れ続ける（数が多い夜に強い）" },
  pit:    { n: "落とし穴", ic: "🕳", dmg: 0.7,  stuck: 2, text: "落ちた勇者は足止め。そのあいだ狙撃台・後ろの部屋が有利" },
  net:    { n: "網",       ic: "🕸", dmg: 0.25, stuck: 3, thief: 3, text: "からまって動けない。盗賊はとくに抜けにくい（逃げられ対策）" },
  rock:   { n: "落石",     ic: "🪨", dmg: 0.75,  stuck: 1, aoe: 1, text: "岩が落ちて、まわりの勇者にも当たる。かたまって歩く隊列に強い" },
  fire:   { n: "炎の床",   ic: "🔥", dmg: 0.6,  psn: 0.09, text: "焼けて、そのあともしばらく燃え続ける" },
  alarm:  { n: "鳴子",     ic: "🔔", dmg: 0.2,  amb: 5, text: "痛みは小さいが、魔物が気づいてしばらく勇者が大きく傷つく。広間の手前に"},
};
const TLV24 = [1, 1.5, 2.1], TLVN24 = ["", "改", "極"];
const trapsOf24 = R => (R && R.trap24) || [];
const slots24 = (S, i) => Math.max(1, Math.min(3, corr10(S, i) || 1));
const trapBase24 = S => 12 + 2.5 * (S.day || 1);
// 罠番：この部屋で仕掛け台で働く子・罠スキル持ち（休んでいない）
const keeper24 = (S, i) => S.mons.find(m => m.home === i && !restLeft7(S, m) && jobOf12(S, m) === "trapw") || S.mons.find(m => m.home === i && !restLeft7(S, m) && skSum11(m).trap);
// 提案するのは罠番。いなければ部屋の誰か（罠番がいないと手入れの+30%はつかない）
const proposer24 = (S, i) => keeper24(S, i) || S.mons.find(m => m.home === i && !restLeft7(S, m));
const trapCost24 = (S, lv) => Math.round((60 + 15 * (S.day || 1)) * [1, 1.4, 2.2][lv] / 10) * 10;   // lv = これから作る段（0=新設, 1=改, 2=極）
// 魔物の提案：空きマスがあれば新設、なければいちばん弱い罠を強化。種類は「次に来る勇者」と罠番の得意で決める
function pick24(S, i){
  const jobs = (S.fc && S.fc.jobs) || [], has = k => trapsOf24(S.path[i]).some(t => t.k === k);
  const want = [];
  if (jobs.includes("thief") || (S.runaway23 && S.runaway23.lost)) want.push("net");
  if (jobs.length >= 4) want.push("poison");
  if (jobs.some(j => ["knight", "paladin", "warrior"].includes(j))) want.push("pit");
  if (jobs.length >= 3) want.push("rock"); if (jobs.some(j => ["knight", "paladin", "warrior"].includes(j))) want.push("alarm"); want.push("spike", "poison", "pit", "net", "rock", "fire", "alarm");
  const prevK = (trapsOf24(S.path[i - 1])[0] || {}).k;   // となりの部屋と同じ罠ばかりにしない
  return want.find(k => !has(k) && k !== prevK) || want.find(k => !has(k)) || "spike";
}
function proposal24(S, i){
  const R = S.path[i]; if (!R || R.kind !== "den") return null;
  const m = proposer24(S, i); if (!m) return null;
  const T = trapsOf24(R);
  if (T.length < slots24(S, i)) { const k = pick24(S, i); return { i, m, k, slot: T.length, lv: 0, cost: trapCost24(S, 0) }; }
  const w = T.map((t, s) => ({ t, s })).filter(o => o.t.lv < 2).sort((a, b) => a.t.lv - b.t.lv)[0];
  return w ? { i, m, k: w.t.k, slot: w.s, lv: w.t.lv + 1, cost: trapCost24(S, w.t.lv + 1) } : null;
}
function proposals24(S){ return S.path.map((r, i) => proposal24(S, i)).filter(Boolean); }
const propText24 = (S, p) => p.lv ? `${p.m.nick}「💎${fmt8(p.cost)}あれば、${roomTitle(S, p.i)}の${TRAP24[p.k].n}を強くできる（${TLVN24[p.lv]}）」` : `${p.m.nick}「💎${fmt8(p.cost)}あれば、${roomTitle(S, p.i)}の手前に${TRAP24[p.k].ic}${TRAP24[p.k].n}を作れる」`;
function build24(S, i){
  const p = proposal24(S, i); if (!p || S.dp < p.cost) return false;
  const R = S.path[i]; R.trap24 = trapsOf24(R).slice();
  if (p.lv) R.trap24[p.slot] = { ...R.trap24[p.slot], lv: p.lv }; else R.trap24.push({ k: p.k, lv: 0 });
  S.dp -= p.cost; return p;
}
// ---------- 夜：罠の強さと効きめ ----------
trapPow10 = (prev => function (S, N, i){
  const v = prev(S, N, i), R = S.path[i], T = trapsOf24(R); if (!T.length) return v;
  const add = trapBase24(S) * T.reduce((a, t) => a + TRAP24[t.k].dmg * TLV24[t.lv], 0) * (v > 0 ? 1.3 : 1);   // 罠番がいると手入れが行き届いて+30%
  if (N) N._tr24 = { to: i, t: N.t };
  return Math.round(v + add);
})(trapPow10);
hurtHero5 = (prev => function (S, N, h, d, killer){
  const tr = N && N._tr24, hit = tr && tr.t === N.t && h && h.cor === tr.to && h.walk != null && h.st === "in" && !(h.t24 || {})[tr.to];
  prev.apply(this, arguments);
  if (!hit) return;
  try { (h.t24 = h.t24 || {})[tr.to] = 1;
    const T = trapsOf24(S.path[tr.to]); let stuck = 0, psn = 0, top = T[0];
    T.forEach(t => { const D = TRAP24[t.k], L = TLV24[t.lv]; if (D.stuck) stuck = Math.max(stuck, Math.round(D.stuck * L + (h.job === "thief" && D.thief ? D.thief : 0))); if (D.psn) psn += trapBase24(S) * D.psn * L; if (TRAP24[t.k].dmg * TLV24[t.lv] > TRAP24[top.k].dmg * TLV24[top.lv]) top = t; });
    if (h.st === "in") { if (stuck) h.stuck = Math.max(h.stuck || 0, stuck); if (psn) h.poison = (h.poison || 0) + Math.round(psn); }
    const name = T.map(t => TRAP24[t.k].ic + TRAP24[t.k].n + (t.lv ? TLVN24[t.lv] : "")).join("＋");
    pop10(N, tr.to, `${name}！`, "warn");
    if (stuck && h.st === "in") say5(N, h.name, h.job === "thief" && T.some(t => t.k === "net") ? "くそっ、網だ！逃げられねえ！" : "うわっ、足が…動けない！", tr.to, "bad");
    else if (psn) say5(N, h.name, "毒だ…体がしびれる", tr.to, "bad");
    N.trapHits24 = (N.trapHits24 || 0) + 1;
    if (!S.sim23 && typeof document !== "undefined") document.querySelectorAll(`.trap24[data-r="${tr.to}"]`).forEach(e => { e.classList.remove("fire"); void e.offsetWidth; e.classList.add("fire"); });
  } catch (e) {}
})(hurtHero5);
// ---------- 地図に描く（通路のマスに置く） ----------
function trapSpots24(M, i, n){
  const h = M.halls[i]; if (!h || h.dead) return [];
  if (h.side) { const left = h.tx < SPX, xa = left ? h.tx + 1 : SPX + 1, xb = left ? SPX - 1 : h.tx - 1, out = [];
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; out.push([xa + (xb - xa) * (left ? 1 - t : t), h.py1]); } return out; }
  const ya = h.py1 + 1, yb = Math.max(ya, h.y0 - 2), out = [];   // いちばん下のマスは部屋の名札がかぶるので空ける
  for (let k = 0; k < n; k++) { const t = n === 1 ? 0.5 : k / (n - 1); out.push([SPX, ya + (yb - ya) * t]); } return out;
}
caveStatic = (prev => function (M){
  let h = prev(M).replace(/<img class="cprop ctrap"[^>]*>/g, "");
  let add = "";
  Object.keys(M.halls).forEach(i => { i = +i; const R = S.path[i], T = trapsOf24(R); if (!T.length) return;
    trapSpots24(M, i, T.length).forEach(([x, y], s) => { const t = T[s], im = TRAP24IMG[t.k];
      add += `<div class="trap24 lv${t.lv}" data-r="${i}" style="${cPct(M, x, y - 0.75)};width:${0.95 / CW * 100}%"><img src="${im.src}">${t.lv ? `<i>${"★".repeat(t.lv)}</i>` : ""}</div>`; }); });
  return h.replace('</div><div class="cents"></div>', add + '</div><div class="cents"></div>');
})(caveStatic);
// ---------- 画面：部屋の説明・やること・襲撃前の箱 ----------
function trapLine24(S, i){
  const T = trapsOf24(S.path[i]), m = keeper24(S, i);
  if (!T.length) return "";
  return `🪤 ${T.map(t => TRAP24[t.k].ic + TRAP24[t.k].n + (t.lv ? TLVN24[t.lv] : "")).join("・")}${m ? `（罠番 ${esc(m.nick)}：+30%）` : ""}`;
}
roomDungeonLine10 = (prev => function (i){ let h = prev(i); try { const t = trapLine24(S, i); h = h.replace("🪤手前にトゲ罠", ""); if (t) h = h ? h.replace("</div>", `　${t}</div>`) : `<div class="dline">${t}</div>`; } catch (e) {} return h; })(roomDungeonLine10);
todo13 = (prev => function (S){ const L = prev(S); try { const P = proposals24(S).filter(p => S.dp >= p.cost * 0.6).sort((a, b) => a.cost - b.cost)[0];
  if (P) L.unshift({ t: `🪤 ${propText24(S, P)}`, a: "trap24go", v: P.i, b: S.dp >= P.cost ? "作らせる" : `あと💎${fmt8(P.cost - S.dp)}` }); } catch (e) {} return L; })(todo13);
function trapBox24(){
  const P = proposals24(S); if (!P.length) return "";
  return `<div class="trapbox24"><div class="lab2">🪤 罠番の提案</div>${P.slice(0, 2).map(p => `<div class="tp24"><div class="ti24"><img src="${TRAP24IMG[p.k].src}"></div><div class="tt24">${esc(propText24(S, p))}<small>${TRAP24[p.k].text}</small></div><button class="${S.dp >= p.cost ? "main" : ""}" data-a="trap24go" data-v="${p.i}" ${S.dp >= p.cost ? "" : "disabled"}>${S.dp >= p.cost ? "作らせる" : `あと💎${fmt8(p.cost - S.dp)}`}</button></div>`).join("")}</div>`;
}
raidBox = (prev => function (){ let h = prev(); try { if (h && daysToRaid9(S) <= 1) { const b = trapBox24(); if (b) h += b; } } catch (e) {} return h; })(raidBox);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="trap24go"]'); if (!b || !S) return; ev.stopPropagation(); ev.preventDefault();
  const i = +b.dataset.v, p = build24(S, i);
  if (!p) { const q = proposal24(S, i); toast(q ? `💎が足りない（あと${fmt8(q.cost - S.dp)}）` : "いまは作れない"); return; }
  try { sfx16 && sfx16("build"); } catch (e) {}
  toast(`🪤 ${p.m.nick}が${roomTitle(S, i)}の手前に${TRAP24[p.k].n}${p.lv ? "を" + TLVN24[p.lv] + "にした" : "を作った"}`);
  CV.sig = ""; save(); render();
  setTimeout(() => { try { document.querySelectorAll(`.trap24[data-r="${i}"]`).forEach(e => e.classList.add("new")); } catch (e) {} }, 60);
}, true);
// 地図の通路は、罠の数だけマスを用意する（歩く長さ＝ゲームの中身は変えない。絵だけ）
caveGen = (prev => function (S){ const c0 = corr10; corr10 = (S2, i) => { const n = trapsOf24(S2.path[i]).length; return n ? Math.max(c0(S2, i), n + 1) : c0(S2, i); }; try { return prev.apply(this, arguments); } finally { corr10 = c0; } })(caveGen);
// 入口の手前の罠：勇者は最初から入口の通路にいるので、入った瞬間に踏ませる
stepNight5 = (prev => function (S, N){
  const w = N.heroes.filter(h => h.st === "wait"); const r = prev.apply(this, arguments);
  try { if (trapsOf24(S.path[0]).length) w.forEach(h => { if (h.st !== "in" || h.cor !== 0 || h.walk == null) return; h.off = h.off || {}; if (h.off.c0) return; h.off.c0 = 1;
    const rr = N.rnd || Math.random; if (rr() < 0.35 * ((h.sk && h.sk.disarm) || 0)) { say5(N, h.name, "罠を外したぜ", 0); return; }
    const pw = trapPow10(S, N, 0); if (pw > 0) hurtHero5(S, N, h, Math.round(pw * (0.85 + rr() * 0.3)), null); }); } catch (e) {}
  return r; })(stepNight5);
