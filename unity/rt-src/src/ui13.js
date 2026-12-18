// ================= proto13 画面：管理を楽に =================
// 部屋の方針（施設の枠の上に）
function polRow13(i){
  const r = S.path[i]; if (!r || r.kind !== "den") return "";
  const p = polOf13(r);
  return `<div class="lab">部屋の方針<span class="hint">　住む子の仕事と、おまかせ配置が決まる</span></div><div class="roles pol">${["earn", "guard", "grow"].map(k => `<button class="${p === k ? "on" : ""}" data-a="pol" data-v="${k}">${POL13[k].icon}${POL13[k].name}</button>`).join("")}<button class="${!p ? "on" : ""}" data-a="pol" data-v="">🪄おまかせ</button></div>${p ? `<div class="hint">${POL13[p].text}</div>` : ""}`;
}
const _facSlots12 = facSlots12;
facSlots12 = function (i){ return polRow13(i) + _facSlots12(i); };
// 朝のやること
const _dayPanel9 = dayPanel;
dayPanel = function (){
  let h = _dayPanel9(); if (tutOn() || roomSel != null) return h;
  const T = todo13(S); if (!T.length) return h;
  const box = `<div class="todo"><div class="lab2">📝 やること</div>${T.map(t => `<div class="todor"><span>${t.t}</span>${t.a ? `<button class="mini" data-a="${t.a}" ${t.v != null ? `data-v="${t.v}"` : ""}>${t.b}</button>` : ""}</div>`).join("")}</div>`;
  const at = h.indexOf("</div>", h.indexOf('class="daybox"')); 
  const end = h.indexOf('<div class="box', at); return end < 0 ? box + h : h.slice(0, end) + box + h.slice(end);
};
// 魔物の一覧：部屋ごとにまとめる。全体おまかせ・戻す
function monsModal(){
  const groups = {}; S.mons.forEach(m => { const k = m.home == null ? -1 : m.home; (groups[k] = groups[k] || []).push(m); });
  const keys = Object.keys(groups).map(Number).sort((a, b) => (a < 0) - (b < 0) || a - b);
  return `<h2>👾 魔物（${S.mons.length}）</h2><div class="pk"><button class="main" data-a="af19open">🪄 全体おまかせ</button><button data-a="benchall19">🪑 全員控えへ</button>${S.undo13 ? `<button data-a="undo13">↩ 戻す</button>` : ""}<button data-a="mixopen">🥚 配合</button></div><div class="hint">全員控えへ：📌固定した子以外を、みんな部屋から出す。↩戻すで元どおり</div>`
    + keys.map(k => `<div class="lab2">${k < 0 ? "控え" : esc(roomTitle(S, k)) + (polOf13(S.path[k]) ? " " + POL13[polOf13(S.path[k])].icon + POL13[polOf13(S.path[k])].name : "")}（${groups[k].length}）</div>` + groups[k].sort((a, b) => b.lv - a.lv).map(m => monRow(m)).join("")).join("") + `<button data-a="close">閉じる</button>`;
}
const _monRow11 = monRow;
monRow = function (m){ const h = _monRow11(m); return m.lock ? h.replace(`<b>${esc(m.nick)}</b>`, `<b>🔒${esc(m.nick)}</b>`) : h; };
const _monCard11 = monCard;
monCard = function (id){ const m = S.mons.find(o => o.id === id); let h = _monCard11(id); if (!m) return h; return h.replace('<button data-a="release"', `<button data-a="lock" data-id="${m.id}">${m.lock ? "🔓固定をやめる" : "🔒固定"}</button><button data-a="release"`); };
// 掘る：型を選ぶ（施設つきで一度に）
const _digModal12 = digModal;
digModal = function (){
  digSel.tpl = digSel.tpl || "earn";
  if (S.path.length >= MAX_PATH) return `<h2>⛏ 部屋はもう掘れない</h2><div class="box">部屋は最大${MAX_PATH}（いま${S.path.length}）。これからは部屋を<b>広げて</b>育てる：部屋を開いて「広げる」→ 定員と施設の枠が増える</div><div class="pk"><button class="main" data-a="close">わかった</button></div>`;
  if (digSel.tpl === "free") { const h = _digModal12(); return h.replace(`<h2>⛏ 大部屋を掘る`, `${tplRow13()}<h2 style="display:none">`).replace('<div class="pk"><button data-a="close">やめる</button>', '<div class="pk"><button data-a="close">やめる</button>'); }
  const T = TPL13[digSel.tpl], cost = tplCost13(S, digSel.tpl, digSel.corr || 1);
  let h = tplRow13() + `<div class="box">${T.facs.map(f => facUnlocked9(S, f) || f === "alcove" ? `${FAC9[f].icon}${FAC9[f].name}` : `<s>${FAC9[f].name}</s>🔒`).join("＋")}　方針：${POL13[T.pol].icon}${POL13[T.pol].name}<div class="hint">${POL13[T.pol].text}</div></div>`;
  h += `<div class="lab2">手前の通路の長さ<span class="hint">　長いほど、勇者が部屋に着くまでに罠・狙撃を多く受ける</span></div><div class="roles">${[1, 2, 3].map(c => `<button class="${digSel.corr === c ? "on" : ""}" data-a="digcorr" data-v="${c}">${"▮".repeat(c)} ${["短い", "ふつう", "長い"][c - 1]}${CORR_DIG13[c] ? ` +${CORR_DIG13[c]}` : ""}</button>`).join("")}</div>`;
  if (needNewFloor(S)) h += `<div class="hint">⬇ この部屋から新しい層（B${lastFloor(S) + 2}）になる</div>`;
  h += `<div class="hint">部屋はあと${MAX_PATH - S.path.length}つ掘れる（最大${MAX_PATH}）。掘ったあとは「広げる」で大きく育つ</div>`;
  return h + `<div class="pk"><button data-a="close">やめる</button><button class="main" data-a="dig13" ${S.dp >= cost ? "" : "disabled"}>⛏ 掘る DP${cost}</button></div>`;
};
function tplRow13(){ return `<h2>⛏ 大部屋を掘る</h2><div class="roles">${Object.keys(TPL13).map(k => `<button class="${digSel.tpl === k ? "on" : ""}" data-a="digtpl" data-v="${k}">${TPL13[k].name}</button>`).join("")}</div>`; }
function shopWhy13(o){ const L = shopWhy13List(S, o); return L.length ? `<div class="why">${L.map(t => `<span>${t}</span>`).join("")}</div>` : ""; }

// ---------- 襲撃の始まり（キングダムラッシュの「次の波」と、Slay the Spire の「意図」） ----------
function raidStage15(){
  if (!N) { stage = null; return ""; }
  const day = N && N.time === "day", mk = mapCount10(S), boss = N.heroes.some(h => h.boss);
  return `<div class="raidban"><div class="rb-t">${day ? "☀ 昼の襲撃" : "🌙 夜の襲撃"}${boss ? "　👑 ボス" : ""}</div><div class="rb-h">⚔ 勇者が来た！</div></div>
    ${N.heat23 ? `<div class="hint" style="color:#f0b0a0;text-align:center">🔥 楽勝のうわさが広まり、腕利きが来た（強さ+${Math.round(N.heat23 * 100)}%・落とすDPも増える）</div>` : N.fame17 ? `<div class="hint" style="color:#f0b0a0">😈 悪名 ${fmt8(N.fame17)}：ダンジョンが強くなるほど、腕利きの勇者が集まってくる</div>` : ""}${N.order16 ? `<div class="order">📜 魔王さまの指令：<b>${N.order16.name}</b>　<span class="gold">💎+${N.order16.reward}</span></div>` : ""}<div class="rb-list">${N.heroes.map(h => `<div class="rb-row">${img(heroId(h), heroTier(h.lv, h.boss), "sp", "width:44px;height:44px")}<div class="tx"><b>${esc(h.name)}</b> <small>${h.boss ? "聖騎士" : (JOB5[h.job] || {}).name || ""} Lv${h.lv}</small><div class="rb-sk">${Object.entries(h.sk || {}).map(([k, L]) => skChip10(k, L, true)).join("")}</div><div class="rb-in">🎯 ${heroIntent15(S, h.job, h.boss)}</div></div></div>`).join("")}</div>
    ${mk ? `<div class="hint bad" style="text-align:center">🗺 ${mk}部屋ぶんの地図を持っている</div>` : ""}
    <button class="main big" data-a="raidgo" style="width:100%;max-width:360px">⚔ 迎え撃つ！</button>`;
}
// ---------- 戦いのあと ----------
function resultStage15(r){
  const perfect = r.win && !r.esc && !r.stolen && !r.lost;
  return `<div class="raidban ${r.win ? "win" : "lose"}"><div class="rb-h">${!r.win ? "💀 主が倒れた…" : perfect ? "🏆 完全勝利！" : r.esc && r.esc * 2 >= r.total ? "😓 逃げられた…" : "⚔ 撃退！"}</div><div class="rb-t">${r.kills}/${r.total}人を倒した${r.esc ? `・${r.esc}人に逃げられた` : ""}</div></div>
    ${r.mvp && r.mvp.kills > 0 ? `<div class="mvp"><div class="mvp-t">MVP</div>${img(r.mvp.sp, r.mvp.evos, "sp", "width:96px;height:96px")}<b>${esc(r.mvp.nick)}</b><small>${r.mvp.kills}人を倒した</small></div>` : ""}
    <div class="rs-grid"><div><small>手に入れた</small><b class="gold">💎+${r.dp}</b></div><div><small>倒れた魔物</small><b>${r.lost}</b></div><div><small>盗まれた</small><b class="${r.stolen ? "bad" : ""}">${r.stolen ? "-" + r.stolen : "0"}</b></div><div><small>地図</small><b class="${r.map ? "bad" : ""}">${r.map ? "+" + r.map + "部屋" : "守った"}</b></div></div>
    ${r.order ? `<div class="order ${r.order.ok ? "ok" : "ng"}">📜 指令「${r.order.name}」 ${r.order.ok ? `達成！ <b class="gold">💎+${r.order.reward}</b>` : "失敗"}</div>` : ""}
    ${(r.ach || []).map(a => `<div class="achpop">🏅 実績「${a.name}」　👻+${a.souls}</div>`).join("")}
    <button class="main big" data-a="stagenext" style="width:100%;max-width:360px">つづける</button>`;
}
// ---------- 部屋の画面（作り直し）：上から「住人4枠」「方針」「施設」「ここに住ませる（おすすめ順）」 ----------
function whyTag15(m, i){
  const r = S.path[i], p = polOf13(r), t = [];
  if (mineApt11(m) > 0 && (hasFac12(r, "mine") || p === "earn")) t.push("⛏掘るのが得意");
  if (p === "guard" && ["tank", "sword", "bow"].includes(MON[m.sp].role)) t.push("🛡守り向き");
  if (p === "grow" && m.lv < 10) t.push("📚伸びしろ");
  if (m.home == null) t.push("控え");
  return t.map(x => `<span>${x}</span>`).join("");
}
roomSheet = function (i){
  const r = S.path[i]; if (!r) return "";
  const f = floorOf(S, i), res = residents5(S, i), cap = capOfSlot7(S, i);
  let h = `<div class="rshead"><b>${esc(roomTitle(S, i))}</b><span class="hint">B${f + 1}</span><span class="sp"></span><button class="rsx" data-a="rsclose">✕</button></div>`;
  if (r.kind === "lord") return h + `<div class="hint">主の間。主が倒れたら負け。手前の大部屋で止めよう</div>`;
  h += roomDungeonLine10(i);
  if (addPick != null) {
    const a = S.mons.find(o => o.id === addPick);
    if (a) return h + `<div class="lab">満室。${esc(a.nick)}と、だれを入れ替える？</div><div class="slots4">${res.map(o => `<button class="slot4" data-a="rswap" data-id="${o.id}">${img(o.sp, o.evos, "sp", "width:48px;height:48px")}<b>${esc(o.nick)}</b><small>Lv${o.lv}</small></button>`).join("")}</div><button data-a="rsback">やめる</button>`;
    addPick = null;
  }
  if (slotPick18 && slotPick18.i === i) return h + slotPickView18();
  slotPick18 = null;
  h += roleSlots18(i);
  h += facSlots12(i);
  // ここに住ませる：おすすめ順（部屋の方針に合う子が上）
  const cand = S.mons.filter(m => m.home !== i).map(m => ({ m, v: placeScore11(S, m, i) ?? (placeScore11(S, { ...m, home: null }, i) || 0) })).sort((a, b) => (a.m.home != null) - (b.m.home != null) || b.v - a.v).slice(0, 12);
  if (cand.length) h += `<div class="lab">ここに住ませる<span class="hint">　おすすめ順</span></div>` + cand.map(({ m }) => `<div class="row rsm" data-a="radd" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:36px;height:36px")}<div class="tx"><b>${esc(m.nick)}</b> ${monName5(m)} Lv${m.lv}<div class="why">${whyTag15(m, i)}</div><small>${m.home == null ? "" : "いま " + esc(roomTitle(S, m.home))}</small></div><button class="mini">${res.length >= cap ? "入れ替え" : "ここへ"}</button></div>`).join("");
  if (i > 0 && (r.corr || corr10base(S, i)) < CORR_MAX11) h += `<div class="pk"><button data-a="corrx">🚶 手前の通路をのばす DP${CORR_COST11}</button></div>`;
  return h;
};
// ---------- 記録の画面（タイトルから） ----------
function recordModal15(){
  const st = stats15(S), M = metaOf8(S); checkAch15(S);
  const done = ACH15.filter(a => M.ach[a[0]]).length;
  return `<h2>📜 記録</h2><div class="rs-grid"><div><small>倒した勇者</small><b>${st.kills}</b></div><div><small>契約達成</small><b>${st.contracts}</b></div><div><small>配合</small><b>${st.breeds}</b></div><div><small>完全勝利</small><b>${st.perfect}</b></div><div><small>図鑑</small><b>${dexAll15(S)}/${MON_IDS.length}</b></div><div><small>最高Lv</small><b>${st.maxLv}</b></div></div>
    <div class="lab2">実績 ${done}/${ACH15.length}<span class="hint">　達成すると魂がもらえる</span></div>
    ${ACH15.map(([id, name, text, f, souls]) => `<div class="row ach ${M.ach[id] ? "got" : ""}"><span class="ai">${M.ach[id] ? "🏅" : "▫️"}</span><div class="tx"><b>${name}</b><small>${text}</small></div><span class="gold">👻${souls}</span></div>`).join("")}
    <button data-a="close">閉じる</button>`;
}
