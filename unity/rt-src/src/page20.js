const VER20 = "No.350（11/25 00:49）";
// ================= proto20：ダンジョンを見る画面と、配置する画面を分ける =================
// ・ダンジョン画面：洞窟を大きく。部屋をタップ → 部屋ボード（全画面）
// ・🧭育成：育てる→稼ぐ／守るの流れで見る。卒業Lv・毎朝おまかせ
// ・閉じるはいつも下の「◀ ダンジョン」（左上の✕は使わない）
let page20 = null, rtab20 = "mons";
const dens20 = () => S.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0);
const roomLab20 = i => esc(roomTitle(S, i));
// 部屋が多いときのタブは短く（「第4の間📚」→「4📚」・入口は「入口」）
const roomShort20 = i => { const t = roomTitle(S, i); const m = t.match(/^第(\d+)の間(.*)$/); return esc(m ? m[1] + m[2] : t.replace(/^入口/, "入口")); };
const roleOfIn20 = m => { if (m.home == null) return null; const pl = roomPlan14(S, m.home); return pl[m.id] === "bed" ? "bed" : pl[m.id] || "fight"; };
function tok20(m) {
  const r = m.rar19 || "N";
  return `<div class="tok20 r-${r} ${SW19 === m.id ? "sel" : ""} ${SW19 != null && SW19 !== m.id ? "tgt" : ""}" data-a="tk20" data-id="${m.id}">${r !== "N" ? `<span class="rr">${r}</span>` : ""}${m.job ? '<span class="pn">📌</span>' : ""}${m.shiny19 ? '<span class="sh">✨</span>' : ""}${img(m.sp, m.evos, "sp", "width:40px !important;height:40px !important;flex:0 0 auto")}<b>${esc(m.nick)}</b><small>Lv${m.lv}${restLeft9(S, m) ? " 💤" : ""}</small></div>`;
}
const emp20 = (i, k, t) => `<div class="tok20 emp ${SW19 != null ? "tgt" : ""}" data-a="em20" data-v="${i}:${k}"><span>＋</span><small>${SW19 != null ? "ここへ" : t}</small></div>`;
// 部屋ボード：役目ごとのレーン
function board20(i) {
  const res = residents5(S, i), cap = capOfSlot7(S, i), L = slotsOf18(S, i), pl = roomPlan14(S, i);
  const roleM = m => pl[m.id] === "bed" ? "bed" : pl[m.id] || "fight";
  let h = `<div class="cnt20">住んでいる <b>${res.length}/${cap}</b>　<span class="hint">子をタップ → 下に操作。もう1体タップで入れかえ</span></div>`;
  ["fight", ...ROLE18.filter(k => k !== "fight" && L[k]), "bed"].forEach(k => {
    const ms = res.filter(m => roleM(m) === k); if (k === "bed" && !ms.length) return;
    const I = k === "bed" ? ["🛏", "休む", "けがを治している"] : ROLEI18[k], lim = k === "fight" ? null : L[k];
    h += `<div class="lane20 l-${k}"><div class="lh"><b>${I[0]} ${I[1]}</b><small>${lim != null ? ms.length + "/" + lim : ms.length + "体"}</small><span class="hint">${I[2]}</span></div><div class="toks20">${ms.map(tok20).join("")}`;
    if (lim != null) for (let n = ms.length; n < lim; n++) h += emp20(i, k, "入れる");
    if (k === "fight") for (let n = res.length; n < cap; n++) h += emp20(i, "fight", "空き");
    h += `</div></div>`;
  });
  const t = teacher18(S, i), st = res.find(m => jobOf12(S, m) === "train");
  if (t && st) h += `<div class="hint">🎓 ${esc(t.nick)}先生で、鍛える子の経験 ×${teachMul18(t, st).toFixed(1)}</div>`;
  const cs = roomCombos19(S, i); if (cs.length) h += `<div class="combo19">${cs.map(k => `<span class="cb19">${COMBO19[k].icon}陣形：${COMBO19[k].name}（組めている）<small>${COMBO19[k].text}</small></span>`).join("")}</div>`;
  const bench = S.mons.filter(m => m.home == null);
  if (bench.length) h += `<div class="lane20 l-bench"><div class="lh"><b>🪑 控え</b><small>${bench.length}体</small><span class="hint">タップして、この部屋へ</span></div><div class="toks20">${bench.map(tok20).join("")}</div></div>`;
  return h;
}
// 選んだ子の操作（下から出る）
function sheet20() {
  const m = SW19 != null && S.mons.find(o => o.id === SW19); if (!m) return "";
  const k0 = roleOfIn20(m), L = m.home != null ? slotsOf18(S, m.home) : {};
  const roles = m.home != null ? ["fight", ...ROLE18.filter(k => k !== "fight" && L[k])] : [];
  return `<div class="sheet20"><div class="hd">${img(m.sp, m.evos, "sp", "width:44px !important;height:44px !important;flex:0 0 auto")}<div class="tx"><b>${esc(m.nick)}</b>${rarTag19(m)}${m.shiny19 ? "✨" : ""} ${monName5(m)} Lv${m.lv}<small>得意 ${ROLEI18[aptOf18(m.sp)][0]}${ROLEI18[aptOf18(m.sp)][1]}　${m.home == null ? "控え" : "いま " + esc(roomTitle(S, m.home))}${typeof fr70 === "function" ? fr70(m) : ""}${m.job ? "　📌固定" : ""}</small></div><button class="mini" data-a="swno">やめる</button></div>`
    + (roles.length ? `<div class="chips20">${roles.map(k => `<button class="chip20 ${k0 === k ? "on" : ""}" data-a="sr20" data-v="${k}">${ROLEI18[k][0]}${ROLEI18[k][1]}</button>`).join("")}</div>` : "")
    + `<div class="chips20">${dens20().filter(i => i !== m.home).map(i => `<button class="chip20 ${why31(S, i, m) ? "full" : ""}" data-a="mv20" data-v="${i}">${(POL13[purpose19(S, i)] || {}).icon || "🏠"} ${roomLab20(i)} ${COST_ON31 ? used31(S, i) + "/" + lim31(S, i).tot : residents5(S, i).length + "/" + capOfSlot7(S, i)}</button>`).join("")}${m.home != null ? `<button class="chip20" data-a="mv20" data-v="-1">🪑 控えへ</button>` : ""}</div>`
    + `<div class="chips20">${m.home != null ? (m.job ? `<button class="chip20" data-a="swfree">🪄 固定を外す</button>` : `<button class="chip20" data-a="swpin">📌 固定</button>`) : ""}<button class="chip20" data-a="swcard">📋 くわしく</button></div></div>`;
}
function roomPage20(i) {
  const tabs = `<div class="tabs20">${dens20().map(j => `<button class="tab20 ${j === i ? "on" : ""}" data-a="rt20" data-v="${j}">${dens20().length > 5 && j !== i ? roomShort20(j) : roomLab20(j)}</button>`).join("")}</div>`;
  const sub = `<div class="sub20"><button class="${rtab20 === "mons" ? "on" : ""}" data-a="st20" data-v="mons">👥 住む子</button><button class="${rtab20 === "fac" ? "on" : ""}" data-a="st20" data-v="fac">🏗 部屋の設備</button></div>`;
  let body;
  if (slotPick18 && slotPick18.i === i) body = slotPickView18();
  else if (rtab20 === "fac") { noRoles20 = true; try { body = roomSheet(i).replace(/<button class="rsx" data-a="rsclose">✕<\/button>/g, ""); const k = body.indexOf('<div class="lab">ここに住ませる'); if (k >= 0) body = body.slice(0, k) + `<div class="hint">住む子を変えるときは「👥 住む子」のタブで</div>`; body += (typeof swapBox21 === "function" ? swapBox21(i) : ""); } finally { noRoles20 = false; } }
  else body = board20(i);
  return `<div class="pg20" id="pg20">${tabs}${sub}<div class="pgb20">${body}</div></div>${rtab20 === "mons" ? sheet20() : ""}<div class="bar20"><button data-a="pgback">◀ ダンジョン</button><button data-a="g20">🧭 育成</button><button class="main" data-a="af19go">🪄 おまかせ</button></div>`;
}
// 🧭 育成：流れで見る
function growPage20() {
  const C = afc19(S), D = dens20(), thr = thrLv19(S);
  // おまかせで並べたらどうなるかを先に計算（写しで試すだけ。本物は動かさない）
  /* 予告は、おまかせが本当に出す答え（先回りの試算）を使う。前は昔の並べ方で数えていて「1体が動く」→押すと「いまがいちばん」になっていた */
  let plan = (typeof plan27 === "function" && plan27()) || null; const busy = !plan; plan = plan || {};
  const moves = Object.keys(plan).length, rn = i => i == null ? "🪑控え" : ((POL13[purpose19(S, i)] || {}).icon || "") + roomTitle(S, i);
  const mini = m => { const tags = [restLeft9(S, m) ? "💤" : "", ROLEI18[aptOf18(m.sp)] ? ROLEI18[aptOf18(m.sp)][0] : ""].join("");
    const mv = plan[m.id] !== undefined ? `<i class="mv20">→ ${esc(rn(plan[m.id]))}</i>` : "";
    return `<div class="mini20 r-${m.rar19 || "N"} ${SW19 === m.id ? "sel" : ""}" data-a="gm20" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:30px !important;height:30px !important;flex:0 0 auto")}<div><b>${esc(m.nick)}</b><small>Lv${m.lv} ${tags}${m.job ? " 📌" : ""}</small>${mv}</div></div>`; };
  const col = p => { const rooms = D.filter(i => purpose19(S, i) === p); if (!rooms.length) return "";
    return `<div class="col20 c-${p}"><h4>${POL13[p].icon} ${POL13[p].name}</h4>${rooms.map(i => { const res = residents5(S, i), come = S.mons.filter(m => plan[m.id] === i);
      return `<div class="cr20 ${!res.length && p === "guard" ? "warn" : ""}" data-a="rt20" data-v="${i}"><small>${esc(roomTitle(S, i))}　${COST_ON31 ? costLab31(S, i) : res.length + "/" + capOfSlot7(S, i)}${come.length ? `<i class="in20">＋${come.length}</i>` : ""}</small></div>${res.sort((a, b) => a.lv - b.lv).map(mini).join("")}`; }).join("")}</div>`; };
  const bench = S.mons.filter(m => m.home == null);
  const guardEmpty = D.filter(i => purpose19(S, i) === "guard" && !residents5(S, i).length);
  const notes = [];
  if (guardEmpty.length) notes.push(`<div class="note20 bad">🛡 守る部屋に誰もいない。奥まで素通りされる。ただし少人数を奥に置くと各個に倒されやすい——🪄おまかせの試算で「守りの損」が減るかを見て決める${S.mons.some(m => plan[m.id] != null && guardEmpty.includes(plan[m.id])) ? "（おまかせで入る）" : ""}</div>`);
  let h = `<div class="pg20" id="pg20"><div class="gh20"><b>🧭 育成</b><span class="hint">カードを押すと、部屋を移す・手放す</span></div><div class="ghb27"><button data-a="mons">👾 魔物の一覧</button>${S.books27 > 0 ? `<button class="bk27" data-a="bookpick27">📜 スキルの書 ${S.books27}冊</button>` : ""}</div>${notes.join("")}`;
  h += `<div class="flow20">${col("grow")}${D.some(i => purpose19(S, i) === "grow") ? `<div class="ar20"><small>育ったら</small>▶</div>` : ""}${col("earn")}</div>${col("guard")}${col("rest")}`;   /* 休む部屋も出す（そこにいる子が見えなくなっていた） */
  if (bench.length) h += `<div class="col20 c-bench"><h4>🪑 控え ${bench.length}</h4><div class="mrow20">${bench.map(mini).join("")}</div></div>`;
  // なれてからの設定は、たたんでおく
  h += `<details class="adv20"><summary>⚙ 設定</summary>
    <div class="lane20"><div class="lh"><b>🎓 卒業のきまり</b><span class="hint">このLvまでは、まず訓練</span></div><div class="chips20">${[3, 5, 7, 10].map(v => `<button class="chip20 ${C.gradLv === v ? "on" : ""}" data-a="gl20" data-v="${v}">Lv${v}</button>`).join("")}<button class="chip20 ${!C.gradLv ? "on" : ""}" data-a="gl20" data-v="0">おまかせ</button></div><div class="hint">いま：Lv${thr}までは訓練、Lv${thr + 1}から得意の部屋へ</div></div>
    <div class="chips20"><button class="chip20 ${C.daily ? "on" : ""}" data-a="af19d">🌅 毎朝おまかせ ${C.daily ? "ON" : "OFF"}</button><button class="chip20" data-a="af19open">⚙ おまかせの方針</button></div></details>`;
  return h + `</div>${sheet20()}<div class="bar20"><button data-a="pgback">◀ ダンジョン</button><button class="main" data-a="af19go">🪄 おまかせで並べる${busy ? "<small>押すと試す</small>" /* 裏の先回りが終わる前。「試算中…」のままだと、後半は何分も消えず押せないように見えた（Q） */ : moves ? `<small>${moves}体が動く</small>` : `<small>いまがいちばん${(z => z ? `<br>💤${z}体は休み中` : "")(S.mons.filter(m => m.rest > 0).length)}</small>`}</button></div>`;   /* 「いまがいちばん」でも押せる（押すと、なぜ動かさないか＝休み中・📌固定の数が出る）。前は灰色で、空いた部屋があるのに理由が分からなかった（Q・エージェントT） */
}
// 部屋の設備タブでは、役目の枠を出さない
let noRoles20 = false;
roleSlots18 = (prev => function (i) { return noRoles20 ? "" : prev(i); })(roleSlots18);
// 卒業Lvを決めていれば、それを使う
thrLv19 = (prev => S => { const g = afc19(S).gradLv; return g ? Math.max(1, g - 1) : prev(S); })(thrLv19);
// 画面に差しこむ
{ const _r = render; render = function () {
  const keep = $("pg20") ? $("pg20").scrollTop : null;
  _r.apply(this, arguments);
  try {
    if (title || !S) return;
    const ma = document.querySelector(".main-area"); if (!ma) return;
    const nb = ma.querySelector('.nav button[data-a="mons"]'); if (nb) { nb.dataset.a = "g20"; nb.innerHTML = `🧭<br>育成${S.mons.some(m => m.home == null) ? '<span class="dot"></span>' : ""}`; }
    if (N) { page20 = null; return; }
    const inRoom = roomSel != null && S.path[roomSel] && S.path[roomSel].kind === "den";
    if (!inRoom && page20 !== "grow") { ma.classList.add("dg20"); return; }
    ma.classList.add("pgon20"); ma.innerHTML = inRoom ? roomPage20(roomSel) : growPage20();
    if (keep != null && $("pg20")) $("pg20").scrollTop = keep;
  } catch (e) { console.error(e); }
}; }
// 入れかえ（控えの子とも）
function swap20(a, b) {
  const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b); if (!A || !B) return;
  if (A.home != null && B.home != null) { swapRole19(S, a, b); return; }
  const In = A.home == null ? A : B, Out = A.home == null ? B : A, k = roleOfIn20(Out);
  if (k === "bed") { toast("休んでいる子とは入れかえられない"); return; }
  In.home = Out.home; In.job = k === "fight" ? "guard" : k; In.job19 = null; Out.home = null; Out.job = null; Out.job19 = null;
  toast(`${In.nick} ⇄ ${Out.nick}（控えへ）`);
}
// 役目を変える：枠がいっぱいなら、そこにいる子と入れかえ
function setRole20(m, k) {
  if (m.home == null) return;
  if (putRole18(S, m, m.home, k)) { toast(`${m.nick}：${ROLEI18[k][0]}${ROLEI18[k][1]}`); return; }
  const o = residents5(S, m.home).filter(x => x !== m && roleOfIn20(x) === k).sort((x, y) => (!!x.job) - (!!y.job))[0];
  if (o) swapRole19(S, m.id, o.id); else toast("そこには入れられない");
}
function act20(a, d) {
  switch (a) {
    case "g20": page20 = "grow"; roomSel = roomOpen = null; SW19 = null; slotPick18 = null; return true;
    case "pgback": page20 = null; roomSel = roomOpen = null; SW19 = null; slotPick18 = null; rtab20 = "mons"; return true;
    case "rt20": roomSel = roomOpen = +d.v; SW19 = null; slotPick18 = null; return true;
    case "st20": rtab20 = d.v; SW19 = null; slotPick18 = null; return true;
    case "gm20": { const m = S.mons.find(o => o.id === +d.id); if (m) SW19 = SW19 === m.id ? null : m.id; return true; }   /* 育成画面のまま、下から「移す・手放す」を出す */
    case "tk20": { const id = +d.id; if (SW19 == null) SW19 = id; else if (SW19 === id) SW19 = null; else { swap20(SW19, id); SW19 = null; CV.sig = ""; save(); } return true; }
    case "em20": { const [i, k] = d.v.split(":"); const m = SW19 != null && S.mons.find(o => o.id === SW19);
      if (m) { if (putRole18(S, m, +i, k)) { m.job19 = null; toast(`${m.nick}：${ROLEI18[k][0]}${ROLEI18[k][1]}`); CV.sig = ""; save(); } else toast("満室か、入れられない"); SW19 = null; }
      else slotPick18 = { i: +i, k }; return true; }
    case "sr20": { const m = S.mons.find(o => o.id === SW19); if (m) { setRole20(m, d.v); CV.sig = ""; save(); } SW19 = null; return true; }
    case "mv20": { const m = S.mons.find(o => o.id === SW19), i = +d.v; if (!m) return true;
      if (i < 0) { m.home = null; m.job = null; m.job19 = null; toast(`${m.nick}を控えへ`); }
      else if (residents5(S, i).length >= capOfSlot7(S, i)) { toast("満室。入れかえるなら、その部屋で相手をタップ"); return true; }
      else { m.home = i; m.job = null; m.job19 = null; toast(`${m.nick}を${roomTitle(S, i)}へ`); }
      SW19 = null; CV.sig = ""; save(); return true; }
    case "gl20": { const C = afc19(S); C.gradLv = +d.v || null; save(); return true; }
  }
  return false;
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"); if (!b || !S || title) return;
  if (["g20", "pgback", "rt20", "st20", "gm20", "tk20", "em20", "sr20", "mv20", "gl20"].includes(b.dataset.a)) {
    ev.stopImmediatePropagation(); ev.preventDefault();
    if (["gm20", "rt20"].includes(b.dataset.a) && modal) modal = null;
    if (act20(b.dataset.a, b.dataset)) render();
  }
}, true);
// ================= 引き継ぎコード：アーティファクト版 ⇄ ウェブ版でセーブを持ちはこぶ =================
const b64e20 = s => btoa(unescape(encodeURIComponent(s))), b64d20 = s => decodeURIComponent(escape(atob(s)));
function xferModal20() {
  let code = ""; try { code = "DM1" + b64e20(JSON.stringify(payload())); } catch (e) {}
  return `<h2>🔑 引き継ぎコード</h2><div class="hint">別の場所（ウェブ版など）で続きを遊ぶときに使う。<b>コピー</b>して、向こうで<b>貼りつけ</b>る</div>
    <div class="lab2">このデータのコード（${Math.round(code.length / 1024)}KB）</div><textarea id="xo20" readonly style="width:100%;height:70px;font-size:10px">${code}</textarea>
    <button class="main" data-a="xcopy20">📋 コピーする</button>
    <div class="lab2">コードを貼りつけて読みこむ</div><textarea id="xi20" placeholder="ここに貼りつけ" style="width:100%;height:70px;font-size:10px"></textarea>
    <div class="hint bad">読みこむと、いまのデータは上書きされる（その前にバックアップに残す）</div>
    <button class="main" data-a="xpaste20">📋 コピーしたコードを貼りつけて読みこむ</button><button data-a="xload20">⬇ 上の欄から読みこむ</button><button data-a="close">閉じる</button>`;
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
  if (a === "xopen20") { ev.stopImmediatePropagation(); modal = xferModal20; render(); }
  else if (a === "xcopy20") { ev.stopImmediatePropagation(); const t = $("xo20"); if (!t) return;
    const ok = () => toast("📋 コピーした"), ng = () => { t.focus(); t.select(); toast("選んだので、長押しでコピーして"); };
    try { navigator.clipboard.writeText(t.value).then(ok, ng); } catch (e) { ng(); } }
  else if (a === "xload20") { ev.stopImmediatePropagation(); const t = $("xi20"); const v = (t && t.value || "").trim();
    try { if (!v.startsWith("DM1")) throw 0; const d = JSON.parse(b64d20(v.slice(3))); if (!d.S || !d.S.day) throw 0;
      try { backup18("引き継ぎで上書きする前"); } catch (e) {}
      applySave(d); if (d.S.meta) S.meta = d.S.meta; SAVED_AT = Date.now(); save(); modal = null; title = true; toast("⬇ 読みこんだ"); render();
    } catch (e) { toast("コードが読めなかった"); } }
}, true);
// リンクで引き継ぐ：…/#load=DM1xxxx を開くと、確認してから読みこむ
function hashLoad20() {
  try { const h = location.hash || ""; if (!h.startsWith("#load=DM1")) return;
    const v = decodeURIComponent(h.slice(6)), d = JSON.parse(b64d20(v.slice(3))); if (!d.S || !d.S.day) return;
    window.__hashSave20 = d; history.replaceState(null, "", location.pathname);
    modal = () => `<h2>🔑 データを引き継ぐ</h2><div class="box">${d.S.day}日目・転生${(d.S.meta && d.S.meta.runs) || 0}回・魔物${(d.S.mons || []).length}体・DP${d.S.dp}</div><div class="hint">このデータで続きから遊ぶ？（いまのデータはバックアップに残る）</div><button class="main" data-a="hl20go">⬇ このデータで遊ぶ</button><button data-a="close">やめる</button>`;
    render();
  } catch (e) { console.error(e); }
}
document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || b.dataset.a !== "hl20go") return; ev.stopImmediatePropagation();
  const d = window.__hashSave20; if (!d) return; try { backup18("リンクで引き継ぐ前"); } catch (e) {}
  applySave(d); if (d.S.meta) S.meta = d.S.meta; SAVED_AT = Date.now(); save(); modal = null; title = true; toast("⬇ 引き継いだ"); render(); }, true);
setTimeout(hashLoad20, 300);

// 版の目印（ちゃんと新しい版が開けているか確かめる用）
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (title && !document.querySelector(".ver20")) document.body.insertAdjacentHTML("beforeend", `<div class="ver20">ver ${VER20}</div>`); if (!title) { const v = document.querySelector(".ver20"); if (v) v.remove(); } } catch (e) {} }; }

// 貼りつけボタン：クリップボードから読んで、そのまま読みこむ
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="xpaste20"]'); if (!b) return; ev.stopImmediatePropagation();
  const go = v => { const t = $("xi20"); if (t) t.value = v; const x = document.querySelector('[data-a="xload20"]'); if (x) x.click(); };
  try { navigator.clipboard.readText().then(v => { if (!v || !v.trim().startsWith("DM1")) { toast("コードがコピーされていない。先に向こうで「コピーする」を押して"); return; } go(v.trim()); }, () => toast("貼りつけできなかった。下の欄を長押しして「ペースト」して")); }
  catch (e) { toast("下の欄を長押しして「ペースト」して"); } }, true);
