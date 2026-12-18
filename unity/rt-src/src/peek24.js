// ================= 部屋を「のぞく」：大きな絵で、誰が何をしていて何が増えているか・罠の中身 =================
let peek24 = null, peekT24 = null;
const PKJOB24 = {   // 仕事ごとの動きと、ひとこと
  mine:  { an: "an-work",  say: ["⛏", "+💎", "いい石だ"] },
  train: { an: "an-fight", say: ["💥", "+経験", "もう一本！"] },
  teach: { an: "an-glare", say: ["🎓", "そこだ！"] },
  bed:   { an: "an-sleep", say: ["💤", "むにゃ…"] },
  watch: { an: "an-glare", say: ["👀", "上が静かだ"] },
  snipe: { an: "an-work",  say: ["🎯", "弓の手入れ"] },
  trapw: { an: "an-work",  say: ["🔧", "罠の手入れ"] },
  cook:  { an: "an-work",  say: ["🍖", "うまそう"] },
  nest:  { an: "an-hop",   say: ["💕", "たまご…"] },
  "":    { an: "an-glare", say: ["⚔", "来るなら来い"] },
};
function peekMon24(m, i){
  const job = jobOf12(S, m) || "", g = jobGain9(S, m, i) || {}, rest = restLeft9(S, m);
  const role = job ? FAC9[job].icon + FAC9[job].job : "🛡構え";
  let out = "", bar = null;
  if (rest) out = `💤 けが・あと${rest}日で治る`;
  else if (g.dp) out = `💎 +${g.dp}/日`;
  else if (g.xp) { const nx = expNext5(m); out = `📚 経験 +${g.xp}/日`; bar = Math.min(1, (m.xp || 0) / Math.max(1, nx)); }
  else if (g.eye) out = `👁 見張り +${g.eye}`;
  else if (job === "trapw") out = "🪤 罠の手入れ（罠+30%）";
  else if (job === "snipe") out = "🏹 夜、通路を撃つ";
  else if (job === "cook") out = "🍖 部屋のみんなの夜の体力+10%";
  else if (job === "nest") out = "🥚 配合できる";
  else out = "⚔ 夜、一番前で戦う";
  return { job, role, out, bar, rest };
}
// 施設の絵の位置（％）と、そのまわりの立ち位置
function pkLayout24(i){
  const R = S.path[i], F = facsOf12(R), n = Math.max(1, F.length), fac = {};
  F.forEach((f, k) => { const cx = (k + 0.5) / n * 100; fac[f] = { cx, spots: [[cx - 13, 64], [cx + 13, 64], [cx - 7, 80], [cx + 7, 80]] }; });
  return { F, n, fac };
}
function peekScene24(i){
  const R = S.path[i], th = themeOf7(S, i), T = CAVE8[th] || CAVE8.soil, res = residents5(S, i), L = pkLayout24(i);
  const floor = (T.hallV && T.hallV[0]) || T.hall, wall = (T.faceV && T.faceV[0]) || T.face;
  let h = `<div class="pk24scene" data-room="${i}" style="--fl:url(${floor});--wl:url(${wall})"><div class="pk24wall"></div>`;
  const TR = trapsOf24(R);
  h += `<div class="pk24corr">${TR.length ? TR.map(t => `<div class="pk24trap lv${t.lv}"><img src="${TRAP24IMG[t.k].src}">${t.lv ? `<i>${"★".repeat(t.lv)}</i>` : ""}</div>`).join("") : `<span class="pk24none">通路（罠なし）</span>`}</div>`;
  L.F.forEach(f => { const P = typeof PROP16 !== "undefined" && PROP16[f];
    h += `<div class="pk24fac" data-fac="${f}" style="left:${L.fac[f].cx}%">${P ? `<img src="${P}" style="width:${PROP16D[f][0] * 2.1}px">` : `<span class="pk24fi">${FAC9[f].icon}</span>`}<small>${FAC9[f].icon}${FAC9[f].name}${flv16(R, f) > 1 ? " " + "★".repeat(flv16(R, f)) : ""}</small></div>`; });
  if (R.kind === "lord") h += `<div class="pk24fac" style="left:50%"><img src="${ROOMIMG.throne.src}" style="width:90px"></div>`;
  // 立ち位置：同じ施設の子は施設のまわりの4か所に、構えの子は床の好きな場所（ドラッグで決めた所）に。重ならないように割りふる
  const used = {}, taken = [];
  const free = (x, y) => !taken.some(([a, b]) => Math.abs(a - x) < 14 && Math.abs(b - y) < 14);
  const ord = res.slice().sort((a, b) => (L.fac[peekMon24(b, i).job] ? 1 : 0) - (L.fac[peekMon24(a, i).job] ? 1 : 0));   // 施設で働く子を先に置いて、構えの子はあいた所へ
  ord.forEach(m => { const p = peekMon24(m, i); let x, y;
    const sp = L.fac[p.job] && L.fac[p.job].spots;
    if (sp) { const u = used[p.job] = (used[p.job] || 0); const s0 = sp.find((q, k) => k >= u && free(q[0], q[1])) || sp[u % 4]; used[p.job]++; [x, y] = s0; }
    else if (m.pk24 && m.pk24.r === i) { x = m.pk24.x; y = m.pk24.y; }
    else { const cand = [[20, 94], [80, 94], [50, 96], [35, 86], [65, 86], [10, 84], [90, 84]]; [x, y] = cand.find(q => free(q[0], q[1])) || [50, 92]; }
    for (let t = 0; t < 8 && !free(x, y); t++) { x += (x < 50 ? 10 : -10); if (t === 3) y = y > 88 ? 82 : 94; }
    taken.push([x, y]);
    const an = p.rest ? "an-sleep" : (PKJOB24[p.job] || PKJOB24[""]).an;
    h += `<div class="pk24m ${an}${p.rest ? " rest" : ""}" data-id="${m.id}" data-job="${p.rest ? "rest" : p.job}" data-x="${x}" data-y="${y}" style="left:${Math.max(7, Math.min(93, x))}%;top:${y}%">${img(m.sp, m.evos, "sp")}<b>${esc(m.nick)}</b></div>`; });
  if (!res.length && R.kind !== "lord") h += `<div class="pk24empty">だれも住んでいない</div>`;
  if (res.length) h += `<div class="pk24tip">子をドラッグ：施設の上で離すとその仕事に／床で離すとそこで構える</div>`;
  return h + `<div class="pk24fx"></div><div class="pk24gain"></div></div>`;
}
function peekModal24(i){
  const R = S.path[i]; if (!R) return "";
  const res = residents5(S, i), f = floorOf(S, i), TH = THEME7[themeOf7(S, i)];
  let dpSum = 0; res.forEach(m => { const g = jobGain9(S, m, i) || {}; if (!restLeft9(S, m) && g.dp) dpSum += g.dp; });
  let h = `<div class="pk24head"><b>🔍 ${esc(roomTitle(S, i))}</b><span class="hint">B${f + 1} ${TH.name}</span><span class="sp"></span><button class="rsx" data-a="peek24x">✕</button></div>`;
  h += peekScene24(i);
  h += `<div class="pk24sum">${dpSum ? `<span>💎 この部屋 +${dpSum}/日</span>` : ""}<span>👾 ${COST_ON31 ? costLab31(S, i) + "・1体のコスト" + lim31(S, i).one + "まで" : res.length + "/" + capOfSlot7(S, i)}</span>${corr10(S, i) ? `<span>🚶 通路 ${"▮".repeat(corr10(S, i))}</span>` : ""}</div>`;
  if (res.length) h += `<div class="lab2">いま何してる？</div><div class="pk24list">` + res.map(m => { const p = peekMon24(m, i);
    return `<div class="pk24row" data-a="mon" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:34px;height:34px")}<div class="tx"><b>${esc(m.nick)}</b> Lv${m.lv} <span class="pk24role">${p.role}</span><small>${p.out}</small>${p.bar != null ? `<span class="pk24bar"><i style="width:${Math.round(p.bar * 100)}%"></i></span>` : ""}</div></div>`; }).join("") + `</div>`;
  const TR = trapsOf24(R);
  if (R.kind === "den") {
    h += `<div class="lab2">🪤 手前の罠 ${TR.length}/${slots24(S, i)}</div>`;
    h += TR.length ? `<div class="pk24list">` + TR.map(t => `<div class="pk24row"><img src="${TRAP24IMG[t.k].src}" style="width:34px;image-rendering:pixelated"><div class="tx"><b>${TRAP24[t.k].ic}${TRAP24[t.k].n}${t.lv ? " " + TLVN24[t.lv] : ""}</b><small>${TRAP24[t.k].text}</small></div></div>`).join("") + `</div>` : `<div class="hint">まだ罠はない。住んでいる子が提案してくれる</div>`;
    const p = proposal24(S, i);
    if (p) h += `<div class="tp24 pk24prop"><div class="ti24"><img src="${TRAP24IMG[p.k].src}"></div><div class="tt24">${esc(propText24(S, p))}</div><button class="${S.dp >= p.cost ? "main" : ""}" data-a="trap24go" data-v="${i}" ${S.dp >= p.cost ? "" : "disabled"}>${S.dp >= p.cost ? "作らせる" : `あと💎${fmt8(S.dp < p.cost ? p.cost - S.dp : 0)}`}</button></div>`;
  }
  return h;
}
function peekOpen24(i){
  peek24 = i; let el = document.getElementById("peek24");
  if (!el) { el = document.createElement("div"); el.id = "peek24"; document.body.appendChild(el);
    el.addEventListener("click", ev => { if (ev.target === el) peekClose24(); });
    pkDragInit24(el); }
  el.innerHTML = `<div class="pk24box">${peekModal24(i)}</div>`; el.classList.add("on", "opening"); setTimeout(() => el.classList.remove("opening"), 300);
  clearInterval(peekT24); peekT24 = setInterval(peekLife24, 120); pkAct24 = {};
}
function peekClose24(){ peek24 = null; clearInterval(peekT24); const el = document.getElementById("peek24"); if (el) { el.classList.remove("on"); el.innerHTML = ""; } }
// ---------- 動き：仕事ごとに本当に働いて見える ----------
let pkAct24 = {}, pkGain24 = 0;
// 効果の文字・粒は「位置を持つ外側」と「動く内側」に分ける（3Dでは外側がこちらを向く）
const pkFx24 = (sc, cls, txt, x, y, ms = 1200, style = "") => { const fx = sc.querySelector(".pk24fx"); if (!fx) return null;
  const w = document.createElement("span"), d = document.createElement("span"); w.className = "fxw fxw-" + cls; d.className = cls; if (txt) d.textContent = txt; d.style.cssText = style; w.style.left = x + "%"; w.style.top = y + "%"; w.appendChild(d); fx.appendChild(w); setTimeout(() => w.remove(), ms); return w; };
const pkMove24 = (e, x, y, ms) => { e.style.transition = `left ${ms}ms linear,top ${ms}ms linear`; e.classList.toggle("left", x < parseFloat(e.style.left)); e.style.left = x + "%"; e.style.top = y + "%"; };
function peekLife24(){
  const el = document.getElementById("peek24"); if (!el || peek24 == null || !S) return peekClose24();
  const sc = el.querySelector(".pk24scene"); if (!sc || sc.dataset.drag) return;
  const now = Date.now();
  sc.querySelectorAll(".pk24m").forEach(e => {
    const id = e.dataset.id, job = e.dataset.job, A = pkAct24[id] = pkAct24[id] || { next: now + Math.random() * 900, ph: 0, x: +e.dataset.x, y: +e.dataset.y };
    if (now < A.next) return;
    const facEl = sc.querySelector(`.pk24fac[data-fac="${job}"]`), fx0 = facEl ? parseFloat(facEl.style.left) : 50;
    const say = (t, cls = "pk24pop") => pkFx24(sc, cls, t, parseFloat(e.style.left), parseFloat(e.style.top) - 30, 1500);
    if (job === "rest") { A.next = now + 1600; pkFx24(sc, "pk24zz", "z", parseFloat(e.style.left) + 4, parseFloat(e.style.top) - 24, 1800); return; }
    if (job === "mine") {   // 岩へ近づいて、つるはしを振る→かけらが飛ぶ→3回に1回、魔石が出て箱へ飛ぶ
      if (A.ph === 0) { pkMove24(e, fx0 + (A.x < fx0 ? -12 : 12), 60, 500); e.classList.remove("an-work"); A.ph = 1; A.next = now + 520; return; }
      e.classList.add("an-work"); e.classList.toggle("left", A.x > fx0);
      if (facEl) { facEl.classList.remove("hit24"); void facEl.offsetWidth; facEl.classList.add("hit24"); }
      for (let k = 0; k < 3; k++) pkFx24(sc, "pk24chip", "", fx0 + (Math.random() * 10 - 5), 44, 700, `--dx:${(Math.random() * 2 - 1) * 40}px;--dy:${-20 - Math.random() * 30}px`);
      A.sw = (A.sw || 0) + 1;
      if (A.sw % 3 === 0) { const g = pkFx24(sc, "pk24gem", "💎", fx0, 42, 1100); if (g) requestAnimationFrame(() => { g.style.left = "6%"; g.style.top = "8%"; }); setTimeout(() => pkCount24(sc), 900); }
      A.ph = A.sw % 6 === 0 ? 0 : 1; A.next = now + 700 + Math.random() * 300; return; }
    if (job === "train") {   // かかしへ踏みこんで打つ→かかしが揺れる→「+経験」
      const tx = fx0 + (A.x < fx0 ? -9 : 9);
      if (A.ph === 0) { pkMove24(e, tx, 62, 220); e.classList.add("an-fight"); e.classList.toggle("left", A.x > fx0); A.ph = 1; A.next = now + 300; return; }
      if (facEl) { facEl.classList.remove("wob24"); void facEl.offsetWidth; facEl.classList.add("wob24"); }
      pkFx24(sc, "pk24hit", "💥", fx0 + (A.x < fx0 ? -3 : 3), 40, 500);
      if (Math.random() < 0.35) say("+経験");
      pkMove24(e, A.x, A.y, 380); A.ph = 0; A.next = now + 700 + Math.random() * 500; return; }
    if (job === "watch") { e.classList.toggle("left"); if (Math.random() < 0.3) say("👀"); A.next = now + 1400 + Math.random() * 900; return; }
    if (job === "snipe") {   // 壁の的へ矢を放つ
      const ar = pkFx24(sc, "pk24arrow", "➶", parseFloat(e.style.left), parseFloat(e.style.top) - 18, 700);
      if (ar) requestAnimationFrame(() => { ar.style.left = (A.x < 50 ? 92 : 8) + "%"; ar.style.top = "24%"; });
      e.classList.add("an-work"); A.next = now + 1500 + Math.random() * 800; return; }
    if (job === "cook") { for (let k = 0; k < 2; k++) pkFx24(sc, "pk24steam", "", fx0 + (k ? 3 : -3), 40, 1600); if (Math.random() < 0.3) say("🍖"); A.next = now + 900; return; }
    if (job === "trapw") { pkFx24(sc, "pk24spark", "✦", parseFloat(e.style.left) + 6, parseFloat(e.style.top) - 10, 500); if (Math.random() < 0.25) say("🔧"); A.next = now + 650; return; }
    if (job === "nest") { if (Math.random() < 0.4) say("💕"); A.next = now + 1200; return; }
    if (job === "teach") { if (Math.random() < 0.5) say("そこだ！"); A.next = now + 1800; return; }
    // 構え：床を見まわって、ときどき素振り
    if (Math.random() < 0.5) { const nx = Math.max(8, Math.min(92, A.x + (Math.random() * 24 - 12))), ny = Math.max(80, Math.min(96, A.y + (Math.random() * 8 - 4))); e.classList.remove("an-fight"); pkMove24(e, nx, ny, 900); A.next = now + 1500 + Math.random() * 1500; }
    else { e.classList.add("an-fight"); setTimeout(() => e.classList.remove("an-fight"), 700); A.next = now + 1800; }
  });
}
function pkCount24(sc){ const g = sc.querySelector(".pk24gain"); if (!g) return; pkGain24++; g.textContent = `💎 +${pkGain24}`; g.classList.remove("bump"); void g.offsetWidth; g.classList.add("bump"); }
// ---------- ドラッグで置き場所・仕事を決める ----------
function pkDragInit24(root){
  let D = null;
  root.addEventListener("pointerdown", ev => { const e = ev.target.closest(".pk24m"); if (!e || e.classList.contains("rest")) return; const sc = e.closest(".pk24scene"); if (!sc) return;
    D = { e, sc, id: +e.dataset.id, x0: ev.clientX, y0: ev.clientY, moved: false, r: sc.getBoundingClientRect() }; e.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  root.addEventListener("pointermove", ev => { if (!D) return; const dx = ev.clientX - D.x0, dy = ev.clientY - D.y0; if (!D.moved && Math.hypot(dx, dy) < 6) return;
    D.moved = true; D.sc.dataset.drag = 1; D.e.classList.add("drag24"); D.e.style.transition = "none";
    const P = typeof pk3dFloor24 === "function" && D.sc.closest(".pk3d") ? pk3dFloor24(D.sc, ev.clientX, ev.clientY) : { x: (ev.clientX - D.r.left) / D.r.width * 100, y: (ev.clientY - D.r.top + 40) / D.r.height * 100 }, x = P.x, y = P.y; D.e.style.left = Math.max(5, Math.min(95, x)) + "%"; D.e.style.top = Math.max(30, Math.min(99, y)) + "%";
    D.sc.querySelectorAll(".pk24fac").forEach(f => f.classList.toggle("tgt24", Math.abs(parseFloat(f.style.left) - x) < 14 && y < 72)); });
  const end = ev => { if (!D) return; const { e, sc, id, moved } = D; D = null; delete sc.dataset.drag; e.classList.remove("drag24");
    const m = S.mons.find(o => o.id === id); if (!m) return;
    if (!moved) { const p = peekMon24(m, peek24); pkFx24(sc, "pk24pop", `${m.nick}：${p.role}　${p.out}`, parseFloat(e.style.left), parseFloat(e.style.top) - 32, 2200); return; }
    const x = parseFloat(e.style.left), y = parseFloat(e.style.top), tgt = sc.querySelector(".pk24fac.tgt24"); sc.querySelectorAll(".tgt24").forEach(f => f.classList.remove("tgt24"));
    if (tgt && tgt.dataset.fac) { const k = tgt.dataset.fac; if (typeof ROLEI18 !== "undefined" && ROLEI18[k]) setRole20(m, k); else toast("その施設では働けない"); }
    else { m.pk24 = { r: peek24, x: Math.round(x), y: Math.round(Math.max(76, y)) }; if (jobOf12(S, m)) setRole20(m, "fight"); else toast(`${m.nick}：ここで構える`); }
    CV.sig = ""; save(); render(); };
  root.addEventListener("pointerup", end); root.addEventListener("pointercancel", end);
}
// 開きかた：部屋のシートの🔍、または選んでいる部屋をもう一度タップ
roomSheet = (prev => function (i){ let h = prev(i); try { h = h.replace('<button class="rsx" data-a="rsclose">', `<button class="mini pk24btn" data-a="peek24" data-v="${i}">🔍 のぞく</button><button class="rsx" data-a="rsclose">`); } catch (e) {} return h; })(roomSheet);
document.addEventListener("click", ev => {
  const b = ev.target.closest('[data-a="peek24"],[data-a="peek24x"]');
  if (b) { ev.stopPropagation(); ev.preventDefault(); if (b.dataset.a === "peek24x") peekClose24(); else peekOpen24(+b.dataset.v); return; }
  if (ev.target.closest('#peek24 [data-a="mon"]')) { peekClose24(); return; }
  if (N || peek24 != null) return;
  const r = ev.target.closest("#dw .chall[data-room]"); if (r && roomSel === +r.dataset.room && !ev.target.closest("button")) { ev.stopPropagation(); peekOpen24(+r.dataset.room); }
}, true);
// 罠を作ったり、ほかの画面が動いたら中身を作りなおす（開いたまま）
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { if (peek24 != null) { if (N || !S.path[peek24]) peekClose24(); else { const el = document.getElementById("peek24"); if (el) el.innerHTML = `<div class="pk24box">${peekModal24(peek24)}</div>`; } } } catch (e) {} return v; }; }
// 部屋のページ（住む子／設備のタブ）にも「のぞく」
roomPage20 = (prev => function (i){ let h = prev(i); try { h = h.replace(/(<div class="sub20">[\s\S]*?)(<\/div>)/, `$1<button class="pk24btn" data-a="peek24" data-v="${i}">🔍 のぞく</button>$2`); } catch (e) {} return h; })(roomPage20);
