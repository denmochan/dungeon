// ================= soul26：魂で迷宮を強くする（転生しても残る） =================
// 祭壇に「迷宮」の刻印を3つ足す。主の力（いままでの7つ）と迷宮の3つは祭壇の上のタブで切りかえ
BOOK8.room0 = { name: "はじめの部屋", icon: "🏚", base: 6, max: 3, grp: "d", text: lv => ["次の周回から部屋つきで始まる", "はじめから 📚育てる部屋（訓練台）", "はじめから 育てる部屋＋⛏稼ぐ部屋（採掘場・寝床）", "はじめの部屋が2つとも 広さ2"][lv] };
BOOK8.rooms = { name: "迷宮の奥行き", icon: "🗺", base: 10, max: 3, grp: "d", text: lv => `掘れる部屋の上限 ${10 + lv}` };
BOOK8.wide  = { name: "広い巣穴",   icon: "🏠", base: 8, max: 3, grp: "d", text: lv => `どの部屋も 定員+${lv}` };
BOOK8_IDS.push("room0", "rooms", "wide");
const bookMax26 = k => BOOK8[k].max || 99;
{ const _b = buyBook8; buyBook8 = function (S, k) { if (bookLv8(S, k) >= bookMax26(k)) return false; return _b(S, k); }; }
// 部屋の上限：いまのSで決まる
const maxPath26 = () => { try { return 10 + bookLv8(S, "rooms"); } catch (e) { return 10; } };
{ const _r = render; render = function () { try { MAX_PATH = maxPath26(); } catch (e) {} return _r.apply(this, arguments); }; }
{ const _d = dig7; dig7 = function (S) { MAX_PATH = 10 + bookLv8(S, "rooms"); return _d.apply(this, arguments); }; }
// 定員
/* 定員は logic18 の capOfSlot7 で足す（部屋ボードもそこを見ている） */
// はじめの部屋：Lv1=育てる部屋、Lv2=＋稼ぐ部屋、Lv3=2つとも広さ2。from→to の差だけ足す
function room0Apply26(S, from, to){ if (to <= from) return; const keep = S.dp, nl = window.__nolog19; window.__nolog19 = true; MAX_PATH = 10 + bookLv8(S, "rooms");
  try {
    const add = (k, facs) => { S.dp = 99999; const i = digTpl13(S, k, 1); if (i === false || i == null) return; const r = S.path[i]; r.facs = facs.slice(); r.pol = TPL13[k].pol; r.start26 = 1; };
    if (from < 1 && to >= 1) add("grow", ["train"]);
    if (from < 2 && to >= 2) add("earn", ["mine", "bed"]);
    if (to >= 3) S.path.forEach(r => { if (r.start26) r.sz = Math.max(2, r.sz || 1); });
  } catch (e) {}
  S.dp = keep; window.__nolog19 = nl; S.digOpts = null; }
{ const _nr = newRun9; newRun9 = function (meta) { const S = _nr(meta); room0Apply26(S, 0, bookLv8(S, "room0")); return S; }; }
// まだ何も進めていない周回（1日目・襲撃0回・自分で掘っていない）なら、刻んだその場で足す
const freshRun26 = S => S && S.day <= 1 && !S.raidsWon && ((S.contract && S.contract.lv) || 1) <= 1 && S.path.every(r => r.kind !== "den" || r.start26 || S.path.indexOf(r) === 0);
{ const _b2 = buyBook8; buyBook8 = function (S, k) { const L0 = bookLv8(S, k), ok = _b2(S, k); if (ok && k === "room0" && freshRun26(S)) { room0Apply26(S, L0, bookLv8(S, k)); try { CV.sig = ""; } catch (e) {} } return ok; }; }
// 祭壇：タブで「主の力／迷宮」
let altarGrp26 = "l";
altarScreen = function () {
  const M = metaOf8(S), ids = BOOK8_IDS.filter(k => (BOOK8[k].grp || "l") === altarGrp26);
  if (!ids.includes(altarSel)) altarSel = ids[0];
  const k0 = altarSel, B = BOOK8[k0], lv = bookLv8(S, k0), c = bookCost8(S, k0), mx = lv >= bookMax26(k0);
  const seals = ids.map((k, i) => { const a = (-90 + i * 360 / ids.length) * Math.PI / 180, L = bookLv8(S, k); return `<button class="seal ${k === k0 ? "on" : ""} ${L ? "lit" : ""}" data-a="altarsel" data-v="${k}" style="left:${50 + Math.cos(a) * 41}%;top:${50 + Math.sin(a) * 41}%"><span>${BOOK8[k].icon}</span><b>${L}${BOOK8[k].max ? "/" + BOOK8[k].max : ""}</b><i class="snm26">${BOOK8[k].name.replace(/の刻印$/, "")}</i></button>`; }).join("");
  const tot = BOOK8_IDS.reduce((a, k) => a + bookLv8(S, k), 0);
  const tab = (g, t) => `<button class="${altarGrp26 === g ? "on" : ""}" data-a="altgrp26" data-v="${g}">${t}</button>`;
  const now = k0 === "room0" ? (lv ? `いま：${B.text(lv)}` : "") : (lv || B.grp === "d" ? B.text(lv) + " → " : "");
  return `<div class="title altar">
    <div class="altop"><button data-a="altarback">← もどる</button><span class="gold">👻 魂 <b>${M.souls}</b></span></div>
    <div class="altab26">${tab("l", "👑 主の力")}${tab("d", "🏰 迷宮")}</div>
    <div class="tlord big">${circleSvg("spin glow")}<div class="tl-sp">${img("lord", Math.min(2, Math.floor(tot / 4)), "sp", "width:130px;height:130px")}</div>${seals}</div>
    <div class="aldesc"><div class="h2">${B.icon} ${B.name} <span class="gold">Lv${lv}${B.max ? "/" + B.max : ""}</span></div>
      ${mx ? `<div class="good">${k0 === "room0" ? B.text(lv) : B.text(lv)}（最大）</div>` : `<div>${k0 === "room0" ? (now ? now + "<br>" : "") + "次：" : now}<span class="good">${B.text(lv + 1)}</span></div>`}
      ${mx ? "" : `<button class="main" data-a="book" data-v="${k0}" ${M.souls >= c ? "" : "disabled"} style="width:100%;margin-top:8px">🔮 魂${c}で刻む</button>`}
      <div class="hint">${altarGrp26 === "d" ? (k0 === "room0" ? (freshRun26(S) ? "いまの周回はまだ1日目なので、刻むとすぐ部屋が増える" : "次の周回から効く（1日目のうちに刻めば、その周回にも効く）") : "刻んだらすぐ効く。転生しても残る") : "刻印は転生しても残る。魂は主が倒れたとき（または転生したとき）、しのいだ襲撃の数だけもらえる"}</div></div></div>`;
};
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="altgrp26"]'); if (!b) return; ev.stopImmediatePropagation(); altarGrp26 = b.dataset.v === "d" ? "d" : "l"; altarSel = null; render(); }, true);
// 転生・契約の確認を外側タップで閉じても、行き止まりにしない：「次の日へ」で確認を出し直す
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="nextday"]'); if (!b || typeof S === "undefined" || !S) return;
  if (S.ended || S.contractDone) { ev.stopImmediatePropagation(); modal = S.ended ? rebirthModal : contractModal; render(); } }, true);
// 名前がかぶらないように（同じ「ヌル」が2体いて、名札でもMVPでも区別できなかった）
{ const _nm = newMon5; newMon5 = function (sp, lv, plus, rnd) { const m = _nm.apply(this, arguments); try { if (typeof S !== "undefined" && S && S.mons) { const used = new Set(S.mons.map(x => x.nick)); if (used.has(m.nick)) { const free = NICK5.filter(n => !used.has(n)); if (free.length) m.nick = free[Math.floor(Math.random() * free.length)]; } } } catch (e) {} return m; }; }
// 勇者の人数は1回の襲撃で1人ずつしか増やさない（3人で完勝した次が5人になって🔴にはね上がっていた）
{ const _ps = partySize5; partySize5 = S => { const v = _ps(S); return S && S.psLast26 ? Math.min(v, S.psLast26 + 1) : v; }; }
{ const _sr = startRaid9; startRaid9 = function (S, rnd) { const N = _sr.apply(this, arguments); try { if (N && !N.scout && !S.sim23) S.psLast26 = N.heroes.filter(h => !h.boss).length; } catch (e) {} return N; }; }
