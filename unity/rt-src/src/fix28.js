// ================= proto28：第7回テストの残り =================
// ---------- 1) 結果の「地図 +1部屋」が何のことか分からなかった ----------
resultStage15 = (prev => function (r) { let h = prev(r); try {
  h = h.replace(/<div><small>地図<\/small><b class="bad">\+(\d+)部屋<\/b><\/div>/, (_, n) => `<div><small>🗺 地図を持ち帰られた</small><b class="bad">+${n}部屋</b><i class="rsn28">知られた部屋は罠を見ぬかれやすい</i></div>`);
  h = h.replace(/<div><small>地図<\/small><b class="">守った<\/b><\/div>/, `<div><small>🗺 地図</small><b>守った</b><i class="rsn28">新しい部屋は知られなかった</i></div>`);
} catch (e) {} return h; })(resultStage15);

// ---------- 2) 特訓が魔物カードの奥にあって見つからない → 育成の画面から一覧で ----------
function tokList28() {
  if (!TOKL28 || !tokList28.ord) tokList28.ord = S.mons.slice().sort((a, b) => (b.home != null) - (a.home != null) || b.lv - a.lv).map(m => m.id);   /* 押しているあいだは並び順を変えない（進化で順番が動いて、別の子に払っていた） */
  const L = tokList28.ord.map(id => S.mons.find(m => m.id === id)).filter(Boolean).concat(S.mons.filter(m => !tokList28.ord.includes(m.id)));
  return `<h2>🔥 💎で特訓</h2><div class="hint">💎を払って、すぐLvを1上げる。同じ子を同じ日に続けると値段が上がる（ほかの子の値段は変わらない）。いま 💎${fmt8(S.dp)}</div>` +
    `<div class="tkl28">${L.map(m => { const c = tokCost27(m), ok = S.dp >= c; return `<div class="tkr28">${img(m.sp, m.evos, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(m.nick)}</b><small>Lv${m.lv}${m.home == null ? "・控え" : ""}</small></div><button data-a="tok27" data-v="${m.id}" ${ok ? "" : "disabled"}>Lv${m.lv + 1}へ<small>💎${fmt8(c)}</small></button></div>`; }).join("")}</div>` +
    `<button data-a="close" style="width:100%;margin-top:8px">閉じる</button>`;
}
let TOKL28 = false;
addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-a]"); if (!b) return;
  if (b.dataset.a === "tok28") { ev.stopImmediatePropagation(); ev.preventDefault(); TOKL28 = false; tokList28.ord = null; modal = tokList28; TOKL28 = true; render(); return; }
  if (b.dataset.a === "tok27" && TOKL28 && b.closest(".tkl28")) setTimeout(() => { if (typeof modal === "function" && !stage) { modal = tokList28; render(); } }, 0);   /* 特訓したあとも一覧のまま */
  if (b.dataset.a === "close") TOKL28 = false;
}, true);
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const g = document.querySelector(".ghb27"); if (g && !g.querySelector('[data-a="tok28"]')) { const x = document.createElement("button"); x.dataset.a = "tok28"; x.textContent = "🔥 💎で特訓"; g.appendChild(x); }
} catch (e) {} }; }
MIS19.lvup.t = n => `魔物を${n}回レベルアップ（🔥特訓・📚鍛える・夜の戦い）`;

// ---------- 3) 夜の途中で開き直すと「最初から」に見えた → 続きだとはっきり出す ----------
{ const _t = toast; let last = 0; toast = function (t) {
  if (t === "閉じる前の襲撃のつづき" || t === "閉じたところから続ける") { if (Date.now() - last < 3000) return; last = Date.now(); return resume28(); }
  return _t.apply(this, arguments); }; }
function resume28() { try { resume28.t = Date.now();
  setTimeout(() => { if (!N) return; const H = N.heroes || [], dead = H.filter(h => h.st === "dead").length, esc2 = H.filter(h => h.st === "escaped").length;
    const d = document.createElement("div"); d.className = "res28";
    d.innerHTML = `<b>▶ 閉じたところから再開</b><small>勇者 ${H.length}人のうち ${dead}人を倒した${esc2 ? `・${esc2}人に逃げられた` : ""}／主の体力 ${N.lord ? Math.round(N.lord.hp) : "?"}</small>`;
    document.body.appendChild(d); const go = () => { d.classList.add("out"); setTimeout(() => d.remove(), 600); }; setTimeout(go, 9000); document.addEventListener("pointerdown", go, { once: true }); }, 400);
} catch (e) {} }

// 夜の途中で開き直したら、倒した数が0でも必ず「再開」を出す（何も起きていないと出なかった）
{ const _eg = enterGame; enterGame = function () { const r = _eg.apply(this, arguments); try { setTimeout(() => { if (N && !N.scout && !N.done && !document.querySelector(".res28") && !(Date.now() - (resume28.t || 0) < 4000)) resume28(); }, 900); } catch (e) {} return r; }; }
// 偵察の夜も、閉じたら続きから（前は偵察の前の昼に戻り、夜が消えていた）
{ const _nd = nextDay; nextDay = function () { const r = _nd.apply(this, arguments);
  try { if (N && N.scout && S && !S.sim23) { S.scoutRun28 = { day: S.day, rep: JSON.parse(JSON.stringify(dayRep || {})) }; save(); } } catch (e) {} return r; }; }
{ const _er = endRaid; endRaid = function () { try { if (N && N.scout && S) delete S.scoutRun28; } catch (e) {} return _er.apply(this, arguments); }; }
{ const _eg = enterGame; enterGame = function () { const r = _eg.apply(this, arguments);
  try { const R = S && S.scoutRun28; if (R && R.day === S.day && S.scoutDay === S.day && !N && !S.ended) { dayRep = Object.assign(newRep9(), R.rep || {}); N = startScout9(S); N.pops = []; view = "night"; CV.heroes = {}; caveFollow = true; stage = null; render(); tick(); resume28(); }
    else if (R) delete S.scoutRun28; } catch (e) { console.error(e); }
  return r; }; }

// 主の体力：毎朝すこし自然に戻る（瀕死のあと3日たっても戻らず、そのまま負けた）。💎で全部戻す手はそのまま
/* 毎朝の回復は logic9/12 で 10%→20% に（⏩で日を飛ばしても効くように） */
// 守る部屋がないまま危なくなったら、大きく案内（⏩で飛ばす人が、守る部屋が要ることに気づけず詰んだ）
{ const _rb = raidBox; raidBox = function () { let h = _rb.apply(this, arguments); try { const v = dng23.v; const hasG = S.path.some((r, i) => typeof purpose19 === "function" && purpose19(S, i) === "guard");
  if (h && v && v.lv >= 2 && !hasG && S.path.length < MAX_PATH) h += `<div class="note20 bad" style="margin-top:6px">🛡 守る部屋がない。<b>⛏ 部屋を掘る（💎${fmt8(digCost7(S))}）</b>で「守る」部屋を作ると、勇者を手前で止めやすくなる</div>`; } catch (e) {} return h; }; }

// 保管庫から連れていく画面：選ぶまで何度でも出す（開き直したり、かけらの演出を閉じたタップで消えて、連れていけなかった）
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (S && !title && !N && !stage && !modal && !S.vaultAsked18 && !S.mons.some(m => m.vault18) && (S.day || 1) <= 1 && !S.raidNo && !(S.contract && S.contract.lv > 1) && vaultOf18(S).length && !document.querySelector(".kk25ov")) { VSEL18 = vaultAutoPick18(); modal = vaultBringModal18; _r.apply(this, arguments); } } catch (e) {} }; }

// 襲撃の翌朝も、主の体力を2割戻す（ふつうの朝だけ戻って、瀕死の翌朝が0のままだった）
{ const _er = endRaid; endRaid = function () { const sc = N && N.scout, r = _er.apply(this, arguments); try { if (!sc && S && S.lord && !S.ended) { const mx = lordMax5(S); S.lord.hp = Math.min(mx, Math.max(0, S.lord.hp) + Math.round(mx * 0.2)); save(); } } catch (e) {} return r; }; }
// 演出を閉じたら、すぐ保存（保存されないまま開き直すと、見た進化がまた出た）
{ const _ns = nextStage; nextStage = function () { const r = _ns.apply(this, arguments); try { save(); } catch (e) {} return r; }; }
// ⏩で日を飛ばしたときも、治った子は元の部屋へ（1日ずつ進めたときしか戻らなかった）
{ const _rd = runDay9; runDay9 = function (S2) { const r = _rd.apply(this, arguments); try { if (S2 === S && typeof fromBed27 === "function") fromBed27(S2); } catch (e) {} return r; }; }
