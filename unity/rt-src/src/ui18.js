// ================= proto18 画面：役目の枠 =================
let slotPick18 = null;   // { i, k }：この枠に入れる子を選んでいるところ
function roleSlots18(i) {
  const r = S.path[i], res = residents5(S, i), cap = capOfSlot7(S, i), L = slotsOf18(S, i), pl = roomPlan14(S, i);
  const roleM = m => pl[m.id] === "bed" ? "bed" : pl[m.id] || "fight";
  const cell = m => { const rest = restLeft9(S, m); return `<div class="rc ${SW19 === m.id ? "sel19" : SW19 != null ? "tgt19" : ""}" data-a="rsw" data-id="${m.id}">${m.job ? '<i class="pin">📌</i>' : ""}<span>${img(m.sp, m.evos, "sp", "width:40px;height:40px")}</span><b>${esc(m.nick)}</b>${aptOf18(m.sp) !== "fight" || roleM(m) === "fight" ? `<i class="ap ${isApt18(m, roleM(m)) ? "on" : ""}">${ROLEI18[aptOf18(m.sp)][0]}</i>` : ""}<small>Lv${m.lv}${rest ? ' <span class="bad">💤' + rest + "</span>" : ""}</small></div>`; };
  let h = `<div class="lab">役目の枠<span class="hint">　住んでいる ${res.length}/${cap}</span><span class="sp"></span><button class="mini" data-a="slotauto" data-v="${i}">🪄 全部おまかせ</button></div>${sw19Bar(i)}<div class="roles18">`;
  const keys = ["fight", ...ROLE18.filter(k => k !== "fight" && L[k]), "bed"];
  keys.forEach(k => {
    const ms = res.filter(m => roleM(m) === k); if (k === "bed" && !ms.length) return;
    const I = ROLEI18[k], lim = k === "fight" ? null : L[k];
    h += `<div class="rrow r-${k}"><div class="rh"><b>${I[0]} ${I[1]}</b><small>${lim != null ? ms.length + "/" + lim : ms.length + "体"}</small><span class="hint">${I[2]}</span></div><div class="rcells">${ms.map(cell).join("")}`;
    if (lim != null) for (let n = ms.length; n < lim; n++) h += `<button class="rc emp ${SW19 != null ? "tgt19" : ""}" data-a="slotpick" data-v="${i}:${k}"><span>＋</span><small>${SW19 != null ? "ここへ" : "入れる"}</small></button>`;
    if (k === "fight") { for (let n = res.length; n < cap; n++) h += `<button class="rc emp ${SW19 != null ? "tgt19" : ""}" data-a="slotpick" data-v="${i}:fight"><span>＋</span><small>${SW19 != null ? "ここへ" : "空き"}</small></button>`; if (SW19 != null && !ms.length && res.length >= cap) h += `<div class="hint">満室：戦わせるなら、だれかと入れかえる</div>`; }
    h += `</div></div>`;
  });
  const cs = roomCombos19(S, i), W = front19W(S, i);
  h += `<div class="hint">⚔ 夜に殴り合えるのは<b>前列${W}体</b>まで（戦う子が前。残りは控えで、前が倒れたら入れかわる）。🏹撃つ子は後ろから撃てる</div>`;
  const sps = new Set(res.map(m => m.sp)), pairs = COMBOS.filter(c => sps.has(c.a) && sps.has(c.b));
  h += cs.length || pairs.length ? `<div class="combo19">${cs.map(k => `<span class="cb19">${COMBO19[k].icon}陣形：${COMBO19[k].name}<small>${COMBO19[k].text}</small></span>`).join("")}${pairs.map(c => `<span class="cb19 pr">💞連携：${c.name}<small>${c.text}</small></span>`).join("")}</div>` : `<div class="hint">陣形・連携なし（例：糸の子＋撃つ子＝🎯狙い撃ち／同じ種族3体＝🐺群れ）</div>`;
  const t = teacher18(S, i); if (t) { const st = res.find(m => jobOf12(S, m) === "train"); if (st) h += `<div class="hint">🎓 ${esc(t.nick)}先生がいるので、鍛える子の経験が ×${teachMul18(t, st).toFixed(1)}（${esc(st.nick)}の場合）</div>`; }
  return h + `</div>`;
}
function slotPickView18() {
  const { i, k } = slotPick18, I = ROLEI18[k], res = residents5(S, i), full = res.length >= capOfSlot7(S, i);
  const sc = m => (isApt18(m, k) ? 1e4 : 0) + (k === "mine" ? mineApt11(m) * 100 + m.lv : k === "teach" ? m.lv : k === "train" ? -m.lv : k === "fight" ? power13(m) : -power13(m));
  const inRoom = res.filter(m => roleOf18(S, m) !== k).sort((a, b) => sc(b) - sc(a));
  const others = full ? [] : S.mons.filter(m => m.home == null || (m.home !== i && S.path[m.home] && S.path[m.home].kind === "den")).sort((a, b) => (a.home != null) - (b.home != null) || sc(b) - sc(a)).slice(0, 10);
  const row = m => `<div class="row rsm" data-a="slotput" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:36px;height:36px")}<div class="tx"><b>${esc(m.nick)}</b>${typeof rarTag19 === "function" ? rarTag19(m) : ""}${m.shiny19 ? "✨" : ""} ${monName5(m)} Lv${m.lv}<small>${m.home === i ? "いま " + ROLEI18[roleOf18(S, m)].slice(0, 2).join("") : m.home == null ? "控え" : "いま " + esc(roomTitle(S, m.home))}${isApt18(m, k) ? `　<b class="good">${ROLEI18[k][0]}得意</b>` : `　<span class="hint">得意：${ROLEI18[aptOf18(m.sp)].slice(0, 2).join("")}</span>`}</small></div></div>`;
  let h = `<div class="lab">${I[0]} ${I[1]}に入れる子をえらぶ<span class="sp"></span><button class="mini" data-a="slotback">やめる</button></div><div class="hint">${I[2]}</div>`;
  if (inRoom.length) h += `<div class="lab2">この部屋の子</div>` + inRoom.map(row).join("");
  if (others.length) h += `<div class="lab2">ほかから連れてくる</div>` + others.map(row).join("");
  if (!inRoom.length && !others.length) h += `<div class="box">入れられる子がいない</div>`;
  return h;
}
// 魔物の情報：得意（2つめ）と熟練度★・覚えた技
{ const _mc = monCard; monCard = function (id) { const m = S.mons.find(o => o.id === id); let h = _mc(id); if (!m) return h; const t = roleTag(m.sp);
  const ks = Object.keys(m.mas || {}).filter(k => masOf18(m, k) > 0);
  const add = (m.apt2 ? `<span class="apt18 a-${m.apt2}">2つめの得意 ${ROLEI18[m.apt2][0]}${ROLEI18[m.apt2][1]}</span>` : "") + (m.evos ? `<span class="hint"> 得意のおまけ ×${aptK18(m)}</span>` : "") +
    (ks.length ? `<div class="aptl">${ks.map(k => `<span class="mas18" title="${tech18(m, k) ? TECH18[k][1] : "熟練●●で技を覚える"}">${ROLEI18[k][0]}${ROLEI18[k][1]}${MAS22(masOf18(m, k))}${tech18(m, k) ? "「" + TECH18[k][0] + "」" + TECH18[k][1] : ""}</span>`).join("")}</div>` : `<div class="hint">役目を続けると熟練●がたまり、●●で技を覚える</div>`);
  return h.includes(t) ? h.replace(t, t + add) : h + add; }; }
// 部屋を開いたら、ダンジョンの方はその部屋が見える位置へ
{ let last18 = null; const _r = render; render = function () { _r.apply(this, arguments);
  try { if (roomSel != null && roomSel !== last18) { const e = document.querySelector(`#dw .chall[data-room="${roomSel}"]`), dw = document.getElementById("dw");
    if (e && dw) { const er = e.getBoundingClientRect(), dr = dw.getBoundingClientRect(); dw.scrollTop += er.top - dr.top - Math.max(0, (dr.height - er.height) / 2); } }
    last18 = roomSel; } catch (e) {} }; }
// 店：1体ずつ横長のカード。スキル・役割・得意の説明を全部のせる
shopModal = function () {
  return `<h2>🛒 魔物を呼ぶ</h2><div class="hint">毎朝入れかわる（📌を付けた子は買うまで残る・2体まで）。同じ種族でもスキルが違う。買った子はおまかせで空いている部屋に住む</div>
    <div class="pk">${S.freeRoll19 !== S.day ? `<button class="main" data-a="reroll">🎲 入れかえ <b>無料！</b></button>` : `<button data-a="reroll" ${S.dp < reroll5Cost(S) ? "disabled" : ""}>🎲 入れかえ ${reroll5Cost(S)}</button>`}<button data-a="mixsel">🥚 配合の早見表</button></div>
    <div class="shop18">${S.shop.map((o, i) => { const D = MON[o.sp], R = ROLES[D.role], k = aptOf18(o.sp), sks = Object.keys(o.sk || {});
      const rr = shopRar19(o);
      return `<div class="shopc18 ${o.sold ? "sold" : ""} rar-${rr} " style="animation-delay:${i * 0.08}s"><span class="rarl19">${rr}</span>
        <div class="sl"><div class="sim ${o.shiny19 ? "shiny19" : ""}">${img(o.sp)}</div>${o.shiny19 ? '<span class="shtag19 sm">✨色違い</span>' : ""}<div class="gold">★${D.star}</div><button data-a="dexsp" data-v="${o.sp}" class="mini">くわしく</button></div>
        <div class="sr"><div class="sn"><b>${D.forms[0][0]}</b><span class="hint">体力${Math.round(D.hp * rarMul23({ rar19: o.rar, shiny19: o.shiny19 }) * bookMul23("hp"))}・攻撃${Math.round(D.atk * rarMul23({ rar19: o.rar, shiny19: o.shiny19 }) * bookMul23("atk"))}くらい・🍖${FOOD16({ sp: o.sp, lv: 1 })}/日</span></div>
          <div class="sline"><b>${R.icon}${R.name}</b></div>
          <div class="sline"><span class="apt18 a-${k}">得意 ${ROLEI18[k][0]}${ROLEI18[k][1]}</span></div>
          ${sks.length ? `<details class="sk23"><summary>${sks.map(s => skChip10(s, 1)).join("")}</summary>${sks.map(s => `<div class="skrow">${skChip10(s, 1)}<span class="hint">${skText11(s, 1)}</span></div>`).join("")}</details>` : `<div class="hint">スキルなし</div>`}
          ${shopWhy13(o)}${shopFit(o.sp, o)}
          <div class="sb">${o.sold ? "<b>買った</b>" : `<button class="main" data-a="buy" data-v="${i}" ${S.dp < price5(o.sp, o) ? "disabled" : ""}>DP ${price5(o.sp, o)} で呼ぶ</button>`}</div></div></div>`; }).join("")}</div>
    <button data-a="close">閉じる</button>`;
};
// 保管庫：転生のとき1体えらぶ／新しい周回で連れていく子をえらぶ
let VSEL18 = [];
// 最初から新しい子順に枠いっぱいまで選んでおく（外したい子だけタップ）
function vaultAutoPick18() { const V = vaultOf18(S), cap = vaultCap18(S), r = []; for (let n = V.length - 1; n >= 0 && r.length < cap; n--) r.push(n); return r; }
function vaultSaveModal18() {
  const ms = S.mons.slice().sort((a, b) => (typeof rarI19 === "function" ? rarI19(b) - rarI19(a) : 0) || (b.shiny19 ? 1 : 0) - (a.shiny19 ? 1 : 0) || power13(b) - power13(a)), V = vaultOf18(S);   // 全員出す（レア度→色違い→強さの順）
  return `<h2>🏺 1体だけ保管庫へ</h2><div class="hint">残した子は<b>種族とスキル</b>だけ持って、進化前・Lv1にもどる。次の周回から連れていける（保管庫 ${V.length}/${VAULT_MAX18}${V.length >= VAULT_MAX18 ? "・いっぱいなので一番古い子と入れかわる" : ""}）</div>`
    + ms.map(m => `<div class="row rsm" data-a="vsave" data-id="${m.id}">${img(m.sp, 0, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(m.nick)}</b>${typeof rarTag19 === "function" ? rarTag19(m) : ""}${m.shiny19 ? "✨" : ""} ${MON[m.sp].forms[0][0]} <span class="hint">← いま ${monName5(m)} Lv${m.lv}</span><div class="sks mini">${Object.keys(m.sk || {}).map(k => skChip10(k, 1)).join("")}</div></div><span class="gold">残す</span></div>`).join("")
    + `<button data-a="vskip">だれも残さない</button>`;
}
function vaultBringModal18() {
  const V = vaultOf18(S), cap = vaultCap18(S);
  return `<h2>🏺 保管庫から連れていく</h2><div class="hint">連れていけるのは <b class="gold">${cap}体</b>（🏺主の器と難易度で増える）。みんなLv1・進化前から</div>`
    + V.map((v, n) => { const on = VSEL18.includes(n); return `<div class="row pick ${on ? "on" : ""}" data-a="vpick" data-v="${n}">${img(v.sp, 0, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(v.nick)}</b> <span class="rt19 r-${v.rar19 || "N"} big21">${v.rar19 || "N"}</span>${v.shiny19 ? "✨" : ""} ${MON[v.sp].forms[0][0]} <span class="apt18 a-${aptOf18(v.sp)}">得意 ${ROLEI18[aptOf18(v.sp)][0]}</span><div class="sks mini">${Object.keys(v.sk || {}).map(k => skChip10(k, 1)).join("")}</div><small class="hint">${v.run}周目に残した子</small></div>${on ? "✅" : ""}</div>`; }).reverse().join("")
    + `<div class="pk"><button class="main" data-a="vgo">${VSEL18.length ? VSEL18.length + "体を連れて始める" : "連れていかずに始める"}</button></div>`;
}
{ const _eg = enterGame; enterGame = function () { _eg();
  if (S && !S.vaultAsked18 && (S.day || 1) <= 1 && !(S.raidNo) && !(S.contract && S.contract.lv > 1)) { if (vaultOf18(S).length && !modal) { VSEL18 = vaultAutoPick18(); modal = vaultBringModal18; render(); } } }; }
// 配合：生まれる子の「生まれつき」のスキルは必ずつく。選ぶ枠を使わないので、選ぶ一覧からは外す
function mixChildInn18(A, B) { try { const p = mixPreview7(S, A, B); return p && p.sp ? { sp: p.sp, k: INNATE10[p.sp], known: !p.special || S.dex.includes(p.sp) } : null; } catch (e) { return null; } }
function mixPool18(A, B) { const c = mixChildInn18(A, B), pool = [...new Set([...Object.keys(skOf10(A)), ...Object.keys(skOf10(B))])]; return c && c.k ? pool.filter(k => k !== c.k) : pool; }
function mixInnNote18(A, B) {
  const c = mixChildInn18(A, B); if (!c || !c.k || !SK11[c.k]) return "";
  return `<div class="box innk">${c.known ? `生まれる${MON[c.sp].forms[0][0]}は` : "生まれる子は"}生まれつき ${skChip10(c.k, 1)} を<b>必ず持つ</b>（選ぶ2つとは別）<br><span class="hint">子のスキル＝生まれつき1つ＋選んだ2つ＋新しく1つ（最大4つ）</span></div>`;
}
// ================= セーブを守る：クラウドは「時刻」でなく「進み具合」でくらべる。上書きの前は必ずバックアップ =================
const BAK18 = "chika-bak18", BAKMAX18 = 8;
function prog18(d) {
  try { const S2 = d.S, M = S2.meta || {}; return (M.runs || 0) * 1e6 + (M.diffMax || 0) * 2e5 + (((S2.contract && S2.contract.lv) || 1) - 1) * 5e4 + (S2.raidsWon || 0) * 1000 + (S2.day || 1) * 20 + Object.keys(M.ach || {}).length * 5 + (M.vault || []).length; } catch (e) { return 0; }
}
const gen18 = d => (d && d.S && d.S.meta && d.S.meta.wipeGen) || 0;
function backups18() { try { return JSON.parse(localStorage.getItem(BAK18)) || []; } catch (e) { return []; } }
function backup18(label, json) {
  try { json = json || JSON.stringify(payload()); const d = JSON.parse(json); if (!d.S || !d.S.day) return; if (prog18(d) < 30 && !(d.S.meta && d.S.meta.runs)) return;   // 始めたばかりは残さない
    const L = backups18(); if (L.length && L[0].json === json) return;
    L.unshift({ at: Date.now(), label, json, day: d.S.day, runs: (d.S.meta || {}).runs || 0, souls: (d.S.meta || {}).souls || 0, lv: (d.S.contract && d.S.contract.lv) || 1 });
    localStorage.setItem(BAK18, JSON.stringify(L.slice(0, BAKMAX18))); } catch (e) {}
}
// 日が変わるたびに1つ残す
{ let lastDay18 = null; const _sv = save; save = function () { _sv(); try { const k = S.day + ":" + ((S.contract && S.contract.lv) || 1) + ":" + ((S.meta && S.meta.runs) || 0); if (lastDay18 !== null && k !== lastDay18) backup18(`${S.day}日目`); lastDay18 = k; } catch (e) {} }; }
// どっちを残すか：全部消した新しい方 → 進んでいる方 → 新しい方
function pick18(local, cloud) {
  if (gen18(local) !== gen18(cloud)) return gen18(local) > gen18(cloud) ? "local" : "cloud";
  const a = prog18(local), b = prog18(cloud); if (a !== b) return a > b ? "local" : "cloud";
  return (local.at || 0) >= (cloud.at || 0) ? "local" : "cloud";
}
cloudInit = async function () {
  try {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    const id = user && await user.id(); if (!db || !id) return;
    const ref = db.doc("data/users/" + id + "/proto10"); const snap = await ref.get();
    const local = { ...JSON.parse(JSON.stringify(payload())), at: SAVED_AT };
    if (snap.exists) { const b = snap.data();
      if (b && b.json) { let cloud; try { cloud = { ...JSON.parse(b.json), at: b.at || 0 }; } catch (e) { cloud = null; }
        if (cloud && cloud.S && pick18(local, cloud) === "cloud" && view !== "night") {
          backup18("クラウドで上書きする前");
          applySave(cloud); SAVED_AT = Math.max(SAVED_AT, b.at || 0); cloudLast = b.json; try { localStorage.setItem(SAVE9, JSON.stringify({ ...payload(), at: SAVED_AT })); } catch (e) {} render();
        } else if (cloud && cloud.S) { backup18("クラウドの古いほう", b.json); cloudLast = ""; CLOUD = ref; cloudPush(); return; }
      } }
    CLOUD = ref; if (!snap.exists) cloudPush();
  } catch (e) {}
};
function backupModal18() {
  const L = backups18();
  return `<h2>🗂 バックアップ</h2><div class="hint">日が変わるたび・クラウドで上書きされる前に、自動で残している（最大${BAKMAX18}件）。タップで戻せる</div>`
    + (L.length ? L.map((b, i) => `<div class="row rsm" data-a="bakuse" data-v="${i}"><div class="tx"><b>${b.label}</b><small>${new Date(b.at).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}　契約${b.lv}回目 ${b.day}日目・転生${b.runs}回・👻${b.souls}</small></div><span class="gold">戻す</span></div>`).join("") : `<div class="box">まだない</div>`)
    + `<button data-a="close">閉じる</button>`;
}
// 配合のスキル選び：いつも開いたまま。子のスキル4枠を上に見せ、選んだものはそこに入る
function mixSkillPick18(A, B, pool) {
  const c = mixChildInn18(A, B), auto = pool.slice().sort((a, b) => SK11[b].r - SK11[a].r).slice(0, 2), sel = PICKSEL11.filter(k => pool.includes(k)), use = sel.length ? sel : auto;
  const from = k => [A, B].filter(m => skOf10(m)[k]).map(m => esc(m.nick)).join("・");
  const slot = (h, cls) => `<div class="cs18 ${cls}">${h}</div>`;
  let h = `<div class="lab2">生まれる子のスキル</div><div class="child18">`
    + (c && c.k && SK11[c.k] ? slot(`${skChip10(c.k, 1)}<small>生まれつき</small>`, "inn") : "")
    + [0, 1].map(n => use[n] ? slot(`${skChip10(use[n], 1)}<small>${sel.length ? "選んだ" : "おまかせ"}</small>`, sel.length ? "on" : "auto") : slot(`<span>—</span><small>なし</small>`, "emp")).join("")
    + slot(`<span>？</span><small>新しく1つ</small>`, "new") + `</div>`;
  h += pool.length ? `<div class="lab2">受け継ぐスキルを選ぶ<span class="hint">　タップで入れる／外す（2つまで）</span></div>` : `<div class="hint">親は受け継げるスキルを持っていない（生まれつきのスキルと、新しい1つだけ）</div>`;
  h += pool.map(k => { const n = sel.indexOf(k); return `<div class="row pick18 ${n >= 0 ? "on" : ""}" data-a="nestpick" data-v="${k}"><span class="pn18">${n >= 0 ? "①②"[n] : ""}</span>${skChip10(k, 1)}<div class="tx"><small>${skText11(k, 1)}</small><small class="hint">${from(k)}が持っている</small></div></div>`; }).join("");
  h += `<div class="mixbtn18">${sel.length ? `<button data-a="mixclear">選び直す</button><button class="main" data-a="mixgo" data-v="pick">🥚 この${sel.length}つで配合</button>` : `<button class="main" data-a="mixgo" data-v="auto">🪄 おまかせで配合</button>`}</div>`;
  return h;
}
mixSkillModal = function () { return mixConfirm(); };
