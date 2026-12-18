// ---- proto8 から引き継いだ部品 ----
const heroTier = (lv, boss) => Math.max(boss ? 1 : 0, lv <= 6 ? 0 : lv <= 12 ? 1 : 2);
const lordTier = () => S && S.lord ? (S.lord.lv <= 3 ? 0 : S.lord.lv <= 6 ? 1 : 2) : 0;
function moodWhy(sp, i){
  const o = moodParts(S, sp, i), bits = [];
  o.hit.forEach(x => bits.push(`<span class="mk good">${TAG7[x]}${x}○</span>`));
  o.bad.forEach(x => bits.push(`<span class="mk bad">${TAG7[x]}${x}×</span>`));
  o.miss.forEach(x => bits.push(`<span class="mk off">${TAG7[x]}${x}ほしい</span>`));
  if (o.fav) bits.push(`<span class="mk good">好物○</span>`);
  if (o.role < 0) bits.push(`<span class="mk bad">訓練-1</span>`);
  if (o.role > 0) bits.push(`<span class="mk good">わら床○</span>`);
  if (!bits.length) bits.push(`<span class="mk off">好き嫌いなし</span>`);
  return { face: MOOD_FACE(o.total), total: o.total, html: bits.join("") };
}
const heroId = x => { let v = 0; for (const ch of String(x.name || "")) v = (v + ch.charCodeAt(0)) % 6; return x.job + (v ? v : ""); };
const rk = sp => { const r = rankOf(sp); return `<span class="rk r${r}">${RANK_NAME[r]}</span>`; };
const roleTag = sp => { const R = ROLES[MON[sp].role], k = typeof aptOf18 === "function" ? aptOf18(sp) : null; return `<span class="role">${R.icon}${R.name}</span>` + (k ? `<span class="apt18 a-${k}">得意 ${ROLEI18[k][0]}${ROLEI18[k][1]}</span>` : ""); };
function toast(t){ let el = document.querySelector(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); } el.textContent = t; el.style.display = "block"; clearTimeout(toastT); toastT = setTimeout(() => el.style.display = "none", 2600); }
function monCard(id){
  const m = S.mons.find(o => o.id === id); if (!m) return `<button data-a="close">閉じる</button>`;
  const D = MON[m.sp], f = formOf(m), fx = monFx5(m), Q = QUIRK[m.quirk];
  const friends = COMBOS.filter(c => c.a === m.sp || c.b === m.sp);
  const ms = mates(S, m).map(o => o.sp);
  return `<div class="card"><div class="big">${img(m.sp, m.evos, "sp", "width:112px;height:112px")}</div><div style="flex:1;min-width:0">
      <div class="h2" style="flex-wrap:wrap">${m.nick}<span style="font-size:12px;color:var(--text)">${f[0]}${m.plus ? "+" + m.plus : ""}</span></div>
      <div>Lv${m.lv} ${rk(m.sp)}${roleTag(m.sp)} <span class="chip">${Q.name}：${Q.text}</span></div>
      <div class="hint">体力${monHp5(m)}　攻撃${monAtk5(m)}</div><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>
    <div class="quote">「${esc(f[2].go)}」</div>
    <div class="box"><b>${ROLES[D.role].icon}${ROLES[D.role].name}</b>：${ROLES[D.role].text}<br><span class="gold">${fxLine(fx)}</span></div>
    <div class="forms">${D.forms.map((F, k) => `<div class="f ${k === m.evos ? "now" : ""}">${img(m.sp, k)}<div>${F[0]}</div><div>${k === 0 ? "" : "Lv" + EVO_LV5[k - 1]}</div></div>`).join("")}</div>
    <div class="box">${prefText(m.sp)}${m.home != null ? `　この部屋では ${MOOD_FACE(moodOf(S, m))}` : ""}</div><div class="hint">${esc(D.bio)}</div>
    ${(() => { const ks = Object.entries(S.known).filter(([k]) => k.split("|").includes(m.sp)); return ks.length ? `<div class="hint gold">分かっている相性</div><div class="chips">${ks.map(([k, v]) => { const o = k.split("|").find(x => x !== m.sp) || m.sp; return `<span class="chip">${REL7[v].icon}${MON[o].forms[0][0]}</span>`; }).join("")}</div>` : ""; })()}
    <div class="pk"><button class="main" data-a="move" data-id="${m.id}">🏠 引っ越し</button>${m.home != null ? `<button data-a="out" data-id="${m.id}">控えへ</button>` : ""}<button data-a="rel21open" data-id="${m.id}">👋 手放す</button></div>
    <button data-a="close">閉じる</button>`;
}
function speciesCard(sp){
  const D = MON[sp];
  const friends = COMBOS.filter(c => c.a === sp || c.b === sp);
  const kids = HYB_IDS5.filter(k => MON[k].parents.includes(sp));
  return `<div class="card"><div class="big">${img(sp, 0, "sp", "width:112px;height:112px")}</div><div><div class="h2">${D.forms[0][0]}</div><div>${rk(sp)}${roleTag(sp)}</div>
    <div class="hint">種族の元：体力${D.hp} 攻撃${D.atk}${D.star ? `・元の値段💎${price5(sp)}（${D.star === 1 ? "最初から" : D.star === 2 ? "3夜目から" : "6夜目から"}）` : "・配合でしか生まれない"}</div></div></div>
    <div class="hint">${esc(D.bio)}</div>
    <div class="forms">${D.forms.map((F, k) => `<div class="f">${img(sp, k)}<div>${F[0]}</div><div>${k ? "Lv" + EVO_LV5[k - 1] : ""}</div><div class="hint" style="font-size:9px">${fxLine(F[1])}</div></div>`).join("")}</div>
    ${D.parents ? (S.dex.includes(sp) ? `<div class="rec">${img(D.parents[0])}<span class="tw">＋</span>${img(D.parents[1])}<span class="tw">→</span>${img(sp)}<span class="hint">仲良しの卵から</span></div>` : `<div class="hint">仲良しの2体から生まれるらしい…</div>`) : ""}

    ${prefText(sp) ? `<div class="box">${prefText(sp)}</div>` : ""}
    <div class="pk"><button data-a="dex">← 図鑑</button><button data-a="close">閉じる</button></div>`;
}
function dexModal(){
  if (DX) return speciesCard(DX);
  const have = new Set(S.dex);
  return `<h2>📖 図鑑 ${S.dex.length}/${MON_IDS.length}</h2><div class="hint">全部の魔物と進化した姿。タップで詳しく</div><div class="dexg">${MON_IDS.map(k => `<div class="dexc ${have.has(k) ? "have" : "no"}" data-a="dexsp" data-v="${k}"><div class="fs">${[0, 1, 2].map(f => img(k, f)).join("")}</div><b>${MON[k].forms[0][0]}</b><span>${rk(k)}${roleTag(k)}</span></div>`).join("")}</div><button data-a="close">閉じる</button>`;
}
let MX = [];
function mixSelModal(){
  const a = S.mons.find(m => m.id === MX[0]), b = S.mons.find(m => m.id === MX[1]), p = a && b ? mixPreview7(S, a, b) : null;
  const known = p && p.sp && (S.dex.includes(p.sp) || !p.special);
  let h = `<h2>🥚 配合</h2><div class="hint">2体えらぶ。2体はいなくなり、1体の子が生まれる。決まった組み合わせは新しい種族に</div>`;
  h += `<div class="box mixp">${a ? img(a.sp, a.evos, "sp", "width:48px;height:48px") : "<b>？</b>"}<b>＋</b>${b ? img(b.sp, b.evos, "sp", "width:48px;height:48px") : "<b>？</b>"}<b>→</b>${p && p.sp ? (known ? img(p.sp, 0, "sp", "width:48px;height:48px") : '<b style="font-size:34px">❔</b>') : "<b>？</b>"}
    <div class="mixt">${p && p.sp ? `<b>${known ? MON[p.sp].forms[0][0] : "？？？"}</b>${p.plus ? ` <span class="gold">+${p.plus}</span>` : ""}${p.altar ? " 🕯️祭壇" : ""}<br>${p.ok ? '<span class="good">配合できる</span>' : `<span class="bad">${p.why}</span>`}` : "2体えらんでね"}</div></div>`;
  h += S.mons.slice().sort((x, y) => y.lv - x.lv).map(m => { const on = MX.includes(m.id), q = !on && a && !b ? mixPreview7(S, a, m) : null;
    return `<div class="row pick ${on ? "on" : ""}" data-a="mixpick" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:36px;height:36px")}<div class="tx"><b>${esc(m.nick)}</b> ${monName5(m)}${m.plus ? `<span class="gold">+${m.plus}</span>` : ""} Lv${m.lv}${q && q.special ? ` <span class="gold">✨新種族</span>` : ""}</div></div>`; }).join("");
  return h + `<div class="pk"><button data-a="mons">もどる</button><button class="main" data-a="mixask" ${p && p.ok ? "" : "disabled"}>配合する</button></div>`;
}
function evoStage(e){
  const m = e.m;
  if (stage.step === 0) return `<div class="t1">おや…？ ${esc(m.nick)}（${esc(e.before.name)}）の様子が…</div><div class="bigsp shake">${img(m.sp, e.before.evos)}</div><div class="hint">タップで見守る</div>`;
  const f = formOf(m);
  return `<div class="t1">${esc(m.nick)}は</div><div class="bigsp glow"><div class="burst"></div>${img(m.sp, m.evos)}</div><div class="t2">${esc(f[0])}</div><div class="t1">に進化した！</div>
    <div class="quote">「${esc(f[2].up || f[2].go)}」</div>
    <div class="stat">体力 ${e.before.hp} → <b>${monHp5(m)}</b>　攻撃 ${e.before.atk} → <b>${monAtk5(m)}</b></div><div class="hint" style="color:#cbb">${esc(fxLine(f[1]))}</div><button class="main" data-a="stagenext">やった！</button>`;
}
function eggStage(e){
  if (stage.step < 3) return `<div class="t1">卵が生まれた！</div><div class="egg ${stage.step ? "w" + stage.step : ""}" data-a="crack">${img("egg", 0, "sp", "width:150px;height:150px")}</div><div class="gold" style="font-size:20px;letter-spacing:6px">${"⚡".repeat(stage.step)}${"・".repeat(3 - stage.step)}</div><div class="hint">タップして割る</div>`;
  const m = e.m, f = formOf(m);
  return `<div class="t1">生まれたのは…</div><div class="bigsp"><div class="burst"></div>${img(m.sp, m.evos)}</div><div class="t2">${esc(f[0])}</div><div>${rk(m.sp)}${roleTag(m.sp)}${m.apt2 ? `<span class="apt18 a-${m.apt2}">受け継いだ得意 ${ROLEI18[m.apt2][0]}${ROLEI18[m.apt2][1]}</span>` : ""} ${e.isNew ? '<span class="newb">はじめて！</span>' : ""} ${m.plus ? `<span class="gold">+${m.plus}</span>` : ""} Lv${m.lv}</div>
    <div class="egsk">${Object.keys(m.sk || {}).map(k => `<div class="skrow">${skChip10(k, skStar11(m))}<span class="hint">${skText11(k, skStar11(m))}${(e.inherit || []).includes(k) ? '　<b class="gold">受け継いだ</b>' : k === e.extra ? '　<b class="good">新しく覚えた</b>' : ""}</span></div>`).join("")}</div>
    <div class="quote">「${esc(f[2].go)}」</div><div class="hint" style="color:#cbb;max-width:320px">${esc(MON[m.sp].bio)}</div><button class="main" data-a="stagenext">よろしく！</button>`;
}
function nextStage(){ stage = queue.length ? { ...queue.shift(), step: 0 } : null; render(); }
function flash(){ document.body.insertAdjacentHTML("beforeend", `<div class="flash"></div>`); setTimeout(() => { const f = document.querySelector(".flash"); if (f) f.remove(); }, 750); }
function bookModal(){
  const M = metaOf8(S);
  return `<h2>📕 魔王の書</h2><div class="box">👻 魂 <b class="gold">${M.souls}</b>　転生${M.runs}回・最高${Math.max(M.bestNight, S.best)}夜</div><div class="hint">転生しても残る強化。魂は主が倒れたとき・契約を達成したときに、守りきった夜の数でもらえる（契約の途中で自分から転生すると1/4）</div>`
    + BOOK8_IDS.map(k => { const B = BOOK8[k], lv = bookLv8(S, k), c = bookCost8(S, k);
      return `<div class="row" style="cursor:default"><span style="font-size:24px">${B.icon}</span><div class="tx"><b>${B.name}</b> Lv${lv}<small>${typeof bookMax26 === "function" && lv >= bookMax26(k) ? `${B.text(lv)}（最大）` : `${lv ? B.text(lv) + " → " : ""}<span class="good">${B.text(lv + 1)}</span>`}${(() => { if (!S.mons.length || (k !== "atk" && k !== "hp")) return ""; const f = k === "atk" ? monAtk5 : monHp5, v = S.mons.reduce((a, m) => a + f(m), 0), v2 = Math.round(v * (1 + 0.08 * (lv + 1)) / (1 + 0.08 * lv)); return `<br>いまの魔物${S.mons.length}体の${k === "atk" ? "攻撃" : "体力"}の合計 ${v} → <b class="good">${v2}</b>`; })()}</small></div><div class="fb">${typeof bookMax26 === "function" && lv >= bookMax26(k) ? "" : `<button class="main" data-a="book" data-v="${k}" ${M.souls < c ? "disabled" : ""}>👻${c}</button>`}</div></div>`; }).join("")
    + `<button data-a="lord">← 主へ</button>`;
}
function rebirthModal(){
  const got = soulsFor8(S), M = metaOf8(S);
  return `<h2>👑 主が倒れた…</h2><div class="box">${S.best}夜を守りきった（これまでの最高 ${Math.max(M.bestNight, S.best)}夜）</div><div class="hint" style="text-align:left">💡 次はこうしよう：🔴の前の日に「🛡迎え撃つ準備」（ごちそう・結界）を買う／👑主を鍛える／入口の守りを厚くする。下の刻印で、魔物そのものも強くなる</div>
    <div class="box gold" style="text-align:center;font-size:18px">👻 魂 +${got}</div>
    <div class="hint">魔物も部屋もゼロにもどる。でも魂と📕魔王の書の強化と図鑑は残る。次はもっと奥まで行ける</div>
    <button class="main" data-a="rebirth" style="width:100%">転生する</button>`;
}
function propImg(key, scale = PX, style = ""){ const P = PROPIMG[key]; if (!P) return ""; return `<img class="pimg" src="${P.src}" style="width:${P.w * scale}px;height:${P.h * scale}px;${style}" alt="">`; }
const rimg = (key, scale = PX, style = "") => { const P = ROOMIMG[key]; return P ? `<img class="pimg" src="${P.src}" style="width:${P.w * scale}px;height:${P.h * scale}px;${style}" alt="">` : ""; };
function tutEls(st){ if (!st.sel) return []; const a = [...document.querySelectorAll(st.sel)].filter(e => e.getClientRects().length); return st.one ? a.slice(0, st.one) : a; }
function tutFrame(){
  requestAnimationFrame(tutFrame);
  if (!tutOn()) { if (tutEl) { tutEl.remove(); tutEl = null; } return; }
  let st = TUT[S.tut];
  if (st.skip && st.skip()) { tutNext(); return; }
  if (st.done && st.done()) { tutNext(); return; }
  const ok = !st.when || st.when(), els = ok ? tutEls(st) : [];
  const vis = ok && (!st.sel || els.length);
  if (!vis) { if (tutEl) tutEl.style.display = "none"; return; }
  if (!tutEl || tutShown !== S.tut) {
    if (tutEl) tutEl.remove();
    tutEl = document.createElement("div");
    tutEl.className = "tutov" + (st.wait ? "" : " block") + (st.quiet ? " quiet" : "") + (st.sel ? "" : " nohole");
    tutEl.innerHTML = `<div class="tuth"></div><div class="tutb">${img("bat", 0, "sp tutg")}<div class="tutt"><div class="tutn">キキ</div>${st.t}</div><div class="tutbt">${st.wait ? "" : `<button class="main" data-tut="next">${S.tut === TUT.length - 1 ? "OK！" : "つぎへ"}</button>`}${S.tut < TUT.length - 1 ? `<button data-tut="skip">スキップ</button>` : ""}</div></div>`;
    document.body.appendChild(tutEl); tutShown = S.tut;
  }
  tutEl.style.display = "";
  if (els.length && tutScrolled !== S.tut) { tutScrolled = S.tut; els[0].scrollIntoView({ block: "nearest", inline: "nearest" }); }
  const h = tutEl.querySelector(".tuth"), b = tutEl.querySelector(".tutb");
  if (els.length) {
    const R = els.map(e => e.getBoundingClientRect()), l = Math.min(...R.map(r => r.left)) - 5, t = Math.min(...R.map(r => r.top)) - 5, rr = Math.max(...R.map(r => r.right)) + 5, bb = Math.max(...R.map(r => r.bottom)) + 5;
    Object.assign(h.style, { left: l + "px", top: t + "px", width: (rr - l) + "px", height: (bb - t) + "px", display: "" });
    const below = (t + bb) / 2 < innerHeight / 2;
    if (below) { b.style.top = Math.min(innerHeight - b.offsetHeight - 10, bb + 10) + "px"; b.style.bottom = ""; }
    else { b.style.top = Math.max(10, t - b.offsetHeight - 10) + "px"; b.style.bottom = ""; }
  } else { h.style.display = "none"; b.style.top = st.quiet ? "auto" : (innerHeight / 2 - b.offsetHeight / 2) + "px"; b.style.bottom = st.quiet ? "90px" : ""; }
}
function tutNext(){ S.tut++; if (S.tut >= TUT.length) S.tut = TUT.length; tutShown = -1; save(); }
const PX = 2.3;   // 部屋の中のドット1つぶんの大きさ（魔物とそろえる）
