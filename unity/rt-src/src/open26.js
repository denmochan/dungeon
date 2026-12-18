// ================= open26：侵略は最初の契約（30日）を終えたら解放 =================
const invOpen26 = () => { try { return /invade/.test(location.hash) || !!metaOf8(S).invOpen; } catch (e) { return false; } };
// 契約を終えた瞬間に解放（転生しても残る）
{ const _r = render; render = function () { try { if (S && S.contractDone && !metaOf8(S).invOpen) { metaOf8(S).invOpen = 1; save(); setTimeout(() => { try { banner19("<small>🗺 新しい遊び</small><i>侵略が解放された！</i>", "wipe", 2200); } catch (e) {} }, 600); } } catch (e) {} return _r.apply(this, arguments); }; }
// タイトルと「主」の画面に入口（浮いたボタンはほかのボタンに重なっていた）
{ const _ts = titleScreen; titleScreen = function () { const h = _ts(); if (altar || diffScr || !invOpen26()) return h; return h.replace('<button data-a="dex">', '<button data-a="inv26" class="inv26">⚔ 侵略<small>魔物を連れて人間の村を攻める（スマホを横に）</small></button><button data-a="dex">'); }; }
{ const _lm = lordModal; lordModal = function () { const h = _lm(); return invOpen26() ? h + '<button class="main" data-a="inv26" style="width:100%;margin-top:8px">⚔ 侵略へ（人間の村を攻める）</button>' : h; }; }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="inv26"]'); if (!b) return; ev.stopImmediatePropagation(); modal = null; title = false; render(); if (typeof invOpenMap25 === "function") invOpenMap25(); }, true);
// 契約達成の画面にひとこと
{ const _cm = contractModal; contractModal = function () { const h = _cm(); return h + (metaOf8(S).invOpen ? '<div class="hint">🗺 侵略が解放された（タイトルと「主」の画面から）</div>' : ""); }; }
