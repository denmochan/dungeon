// ================= proto29：第11回テストの残り =================
// ---------- 1) 見た進化が、開き直すたびにまた出た → 見た進化を覚えて、二度と出さない ----------
const evoKey29 = q => q && q.m && q.before ? q.m.id + ">" + (q.before.evos || 0) : null;
const evoSeen29 = () => (S.evoSeen29 = S.evoSeen29 || []);
const evoMark29 = q => { const k = evoKey29(q); if (k && S && !evoSeen29().includes(k)) { S.evoSeen29.push(k); if (S.evoSeen29.length > 200) S.evoSeen29.splice(0, 50); } };
const evoOld29 = q => q && q.k === "evo" && !q.replay28 && evoSeen29().includes(evoKey29(q));
{ const _r = render; render = function () { try { if (S && stage) { if (stage.k === "evo") evoMark29(stage); if (stage.d28 && stage.d28.evo) stage.d28.evo.forEach(evoMark29); } } catch (e) {} return _r.apply(this, arguments); }; }
{ const _ns = nextStage; nextStage = function () { try { if (S) queue = queue.filter(q => !evoOld29(q)); } catch (e) {} return _ns.apply(this, arguments); }; }
{ const _eg = enterGame; enterGame = function () { const r = _eg.apply(this, arguments); try { if (S) { queue = queue.filter(q => !evoOld29(q)); if (stage && evoOld29(stage)) { stage = null; nextStage(); } } } catch (e) {} return r; }; }

// ---------- 2) 記憶がたまっていると、開くたびに1枚ずつ出た → いちばん新しい1枚だけ。残りは「記憶とかけら」で読める ----------
{ const _k = kkShow25; kkShow25 = function () { try { if (S && !document.querySelector(".kk25ov")) { const K = kk25(S), want = Math.min(MEM25.length, Math.floor(kkN25(S) / 4)); if (K.pro && want - K.seen >= 2) { K.seen = want - 1; save(); } } } catch (e) {} return _k.apply(this, arguments); }; }

// ---------- 3) 特訓の一覧：押した途中で進化の演出が割りこみ、続けて押したぶんが空振りした → 進化は一覧を閉じてからまとめて ----------
{ const _ns = nextStage; nextStage = function () { if (typeof TOKL28 !== "undefined" && TOKL28 && !stage && queue.length && queue.every(q => q.k === "evo")) { setTimeout(() => { if (typeof modal === "function" || stage) return; modal = tokList28; render(); }, 0); return; } return _ns.apply(this, arguments); }; }
addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="close"]'); if (!b || typeof TOKL28 === "undefined" || !TOKL28) return; setTimeout(() => { if (!stage && !modal && queue.length) nextStage(); }, 0); }, true);

// ---------- 4) 難しさ：むずかしい以上は、ボスのいない「ふだんの襲撃」を約2割強く（ふだんはぬるく、ボスの日だけ壁だった） ----------
const NORM29 = 1.1;   /* 体力・攻撃それぞれ×1.1 ＝ 強さ約1.2倍 */
startRaid9 = (prev => function (S0, rnd) { const N0 = prev.apply(this, arguments);
  try { if (N0 && !N0.scout && (S0.diff || 0) >= 1 && !N0.heroes.some(h => h.boss)) N0.heroes.forEach(h => { h.max = Math.round(h.max * NORM29); h.hp = h.max; h.atk = Math.round(h.atk * NORM29); }); } catch (e) {}
  return N0; })(startRaid9);

// ---------- 5) 💎の大きい使い道：「📯 大物を呼ぶ」SR以上が確定、群れの平均Lvで来る。呼ぶたびに値上がり（その周回のあいだ） ----------
const bigCost29 = S0 => 600 + 500 * ((S0.big29 && S0.big29.n) || 0);
function bigCands29(S0) { const all = Object.keys(MON).filter(sp => (MON[sp].star || 1) >= 3 && MON[sp].forms), seen = all.filter(sp => (S0.dex || []).includes(sp)); return seen.length >= 3 ? seen : all; }
function bigSummon29(S0) { const c = bigCost29(S0); if (S0.dp < c) return null; const L = bigCands29(S0); if (!L.length) return null;
  const sp = L[(Math.random() * L.length) | 0], rar = Math.random() < 0.25 ? "SSR" : "SR", o = { sp, sk: {}, rar, big29: 1 };
  S0.shop = S0.shop || []; S0.shop.push(o); const i = S0.shop.length - 1, p = price5(sp, o); S0.dp += p; let m = null;
  try { m = buy5(S0, i); } finally { S0.shop.splice(i, 1); if (!m) S0.dp -= p; }
  if (!m) return null; S0.dp -= c; m.rar19 = rar;
  const P = S0.mons.filter(x => x.home != null && x !== m), avg = P.length ? P.reduce((a, x) => a + x.lv, 0) / P.length : 1, lv = Math.max(m.lv || 1, Math.round(avg));
  if (lv > m.lv) { m.lv = lv; m.exp = 0; } m.evos = Math.max(m.evos || 0, m.lv >= EVO_LV5[1] ? 2 : m.lv >= EVO_LV5[0] ? 1 : 0);
  S0.big29 = { n: ((S0.big29 && S0.big29.n) || 0) + 1 }; save(); return m; }
shopModal = (prev => function () { let h = prev(); try { const c = bigCost29(S);
  h = h.replace('<div class="pk">', `<div class="big29"><button class="main" data-a="big29" ${S.dp < c ? "disabled" : ""}>📯 大物を呼ぶ <b>💎${fmt8(c)}</b><small>SR以上が確定・群れの平均Lvで来る（呼ぶたびに+500）</small></button></div><div class="pk">`); } catch (e) {} return h; })(shopModal);
/* 11/30 エージェントT3（Y2：💎600 が1回押しただけで払われた。来た子が主の間行きなのも、買う前に分からない）：
   押したら確かめを1枚。住む所は、来るかもしれない子（bigCands29）を1体ずつ buyRoom9 で見積もる（買ったときと同じ決め方）。
   みんな同じ所ならその名前、ばらばらなら「○○ か 👑主の間（来た子の大きさしだい）」。横持ちで1画面に収まるよう、文は2行・ボタンは下 */
function bigWhere29(S0) { const P = new Map(); try { bigCands29(S0).forEach(sp => { const h = buyRoom9(S0, sp, { sp, sk: {}, lv: 1, evos: 0, plus: 0, quirk: "brave", exp: 0 }); P.set(h === undefined ? null : h, 1); }); } catch (e) {}
  const li = lordIdx(S0), nm = i => i == null ? "🪑控え" : i === li ? "👑主の間" : roomTitle(S0, i), K = [...P.keys()];
  if (!K.length) return "空いている層（満員なら👑主の間）";
  if (K.length === 1) return nm(K[0]) + (K[0] === li ? (typeof tooBig31 === "function" && tooBig31(S0, { sp: bigCands29(S0)[0] }) ? "（大物は層の天井に入らない）" : "（層が満員）") : "");
  const den = K.filter(i => i != null && i !== li);
  return (den.length ? den.slice(0, 2).map(nm).join("・") + " か " : "") + (K.includes(li) ? "👑主の間" : "🪑控え") + "（来た子の大きさしだい）"; }
const bigAsk29 = () => { const c = bigCost29(S); return `<h2>📯 大物を呼ぶ</h2><div class="box big29ask"><div>💎<b>${fmt8(c)}</b> で大物を呼ぶ（手持ち 💎${fmt8(S.dp)}）</div><div class="hint">住む所：<b>${esc(bigWhere29(S))}</b></div></div>
  <div class="mixbtn18"><button data-a="shop">やめる</button><button class="main" data-a="big29" data-ok="1" ${S.dp < c ? "disabled" : ""}>📯 💎${fmt8(c)} で呼ぶ</button></div>`; };
addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="big29"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault();
  if (!b.dataset.ok) { if (S.dp < bigCost29(S)) { toast("💎が足りない"); return; } modal = bigAsk29; render(); return; }
  modal = shopModal;   /* 来た画面を閉じたら店にもどる */
  const m = bigSummon29(S); if (!m) { toast("💎が足りない"); render(); return; }
  try { if (m.home == null && typeof buyRoom9 === "function") m.home = buyRoom9(S, m.sp, m); } catch (e) {}   /* 層が満員なら主の間へ（ui9 の buyRoom9） */
  try { sfx16("win"); } catch (e) {}
  /* 何が来たかを大きく見せる（前はトースト1行だけで、💎600払ったのに見のがした：Q）。配合で生まれたときと同じ画面（割る前を飛ばす）。閉じると店にもどる（エージェントT） */
  if (!stage) { stage = { k: "egg", m, step: 3, inherit: [], big37: 1 }; render(); } else { toast(`📯 ${m.rar19} ${esc(m.nick)}（Lv${m.lv}）がやってきた！`); render(); } }, true);

// ---------- 6) 歩く画面を基本に：つづきから・はじめるで、まず歩く画面を開く（見下ろしは「🗺 見下ろしへ」で行ける。2Dは段階的になくす） ----------
{ const _eg = enterGame; enterGame = function () { const r = _eg.apply(this, arguments);
  try { const go = (k = 0) => { if (!S || title || N || document.getElementById("fp26")) return; if (stage || modal || queue.length || document.querySelector(".kk25ov,.tut,.tutov") || (typeof S.tut === "number" && S.tut < TUT.length)) { if (k < 40) setTimeout(() => go(k + 1), 800); return; } fpOpen26(); }; setTimeout(go, 1200); } catch (e) {}
  return r; }; }
