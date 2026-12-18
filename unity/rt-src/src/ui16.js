// ================= proto16 UI：食費・腹ぺこ =================
{ const _rb = repBox; repBox = function () {
  let h = _rb(); const r = lastRep; if (!r || !h) return h;
  const at = h.indexOf("</div>", h.indexOf("💎 掘った")); if (at < 0) return h;
  const line = `<div style="font-size:12px">🍖 食費 <span class="bad">-${fmt8(r.food || 0)}</span>${foodCut16(S) ? ` <span class="hint">（餌場で${Math.round(foodCut16(S) * 100)}%引き）</span>` : ""}</div>` + (r.hungry ? `<div class="bad">😫 DPが足りず<b>腹ぺこ</b>：今日の仕事は6割。採掘をふやすか、魔物を減らそう</div>` : "");
  return h.slice(0, at + 6) + line + h.slice(at + 6);
}; }
{ const _mc = monCard; monCard = function (id) { const m = S.mons.find(o => o.id === id); let h = _mc(id); if (!m) return h; return h.replace("体力" + monHp5(m) + "　攻撃" + monAtk5(m), "体力" + monHp5(m) + "　攻撃" + monAtk5(m) + "　🍖" + FOOD16(m) + "/日"); }; }
// ---------- QAの指摘を直す ----------
// 二度押しで2日進まないように
{ const _nd = nextDay; let at = 0; nextDay = function () { const t = Date.now(); if (t - at < 600) return; at = t; return _nd(); }; }
// 襲撃中に閉じても、なかったことにならないように：襲撃の前に保存し、次に開いたときに決着させる
{ const _nd = nextDay; nextDay = function () { const r = _nd(); if (N && !N.scout) { S.raidPending = S.day; save(); } return r; }; }
{ const _er = endRaid; endRaid = function () { if (S) delete S.raidPending; return _er(); }; }
// 開いたとき：襲撃のとちゅうで閉じていたら、その襲撃を最初から見せる（fix23.js）
var RESUME23 = !!(S && S.raidPending && !N);
// 報告を閉じたあとに、契約達成・転生の画面を必ず出す
{ const _r = render; render = function () { if (S && !title && !N && !stage && !modal && !queue.length) { if (S.ended) modal = rebirthModal; else if (S.contractDone) modal = contractModal; } return _r(); }; }
// 施設の✕は2回押しで外す
{ let arm = null, armT = 0; document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="facrm"]'); if (!b) return; const k = b.dataset.v, t = Date.now(); if (arm === k && t - armT < 3000) { arm = null; return; } arm = k; armT = t; ev.stopPropagation(); ev.preventDefault(); toast("もう一度✕で外す（返金なし）"); }, true); }
