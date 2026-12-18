// ================= proto28：難易度テスト（第9回）のあとの調整 =================
// ---------- 1) 転生するとき、余った💎を魂に（11/14に外した上納を、転生のときだけ戻す）。400💎で1（難易度の倍率がかかる） ----------
const DP2SOUL28 = 400, DPKEEP28 = 0;
const dpSoul28 = S0 => Math.floor(Math.max(0, (S0.dp || 0) - DPKEEP28) / DP2SOUL28);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="rebirth"]'); if (!b || !S) return;
  try { if (!S.vaultDone18 && S.mons.length && vaultOk22(S)) return;   /* 先に保管庫の画面が出る。そのあとの「転生」で換える */
    const n = soulsRate15(S, dpSoul28(S)); if (n > 0) { metaOf8(S).souls += n; S.dp = 0; setTimeout(() => { try { toast(`💎 余った💎を魂に：👻+${n}`); } catch (e) {} }, 600); } } catch (e) {} }, true);
rebirthModal = (prev => function () { let h = prev(); try { const n = dpSoul28(S); if (n > 0) h = h.replace(/(<div class="box gold"[^>]*>👻 魂 \+\d+<\/div>)/, `$1<div class="box" style="text-align:center">＋ 余った💎${fmt8(S.dp)} → 👻 +${soulsRate15(S, n)}<small>（💎${DP2SOUL28}で1・難易度の倍率つき）</small></div>`); } catch (e) {} return h; })(rebirthModal);

// ---------- 2) 配合：子は強いほうの親と同じLv、世代を重ねるほど＋10%（前は子が親より弱く、配合を重ねる意味がなかった） ----------
{ const _br = breed5; breed5 = function (S0, a, b) {
  const A = S0.mons.find(m => m.id === a), B = S0.mons.find(m => m.id === b); const lv = Math.max(A ? A.lv : 1, B ? B.lv : 1), pl = Math.max(A ? A.plus || 0 : 0, B ? B.plus || 0 : 0), ev = Math.max(A ? A.evos || 0 : 0, B ? B.evos || 0 : 0), RK = ['N', 'R', 'SR', 'SSR'], rr = [A, B].filter(Boolean).map(x => x.rar19 || 'N').sort((x, y) => RK.indexOf(y) - RK.indexOf(x))[0];
  const r = _br.apply(this, arguments);
  try { if (r && r.m) { const m = r.m; if (m.lv < lv) { m.lv = lv; m.exp = 0; } m.evos = Math.max(m.evos || 0, lv >= EVO_LV5[1] ? 2 : lv >= EVO_LV5[0] ? 1 : 0); m.plus = Math.max(m.plus || 0, pl + 1); m.gen28 = (m.plus || 0); if (m.sp === (A && A.sp) || m.sp === (B && B.sp)) { m.evos = Math.max(m.evos || 0, ev); if (rr && RK.indexOf(rr) > RK.indexOf(m.rar19 || 'N')) m.rar19 = rr; }   /* 同じ種族どうしは、進化とレア度も強いほうの親から（子が親より弱かった） */ } } catch (e) { console.error(e); }
  return r; }; }
mixConfirm = (prev => function () { let h = prev(); try { h = h.replace(/進化と倒した数は引きつがない/g, "Lvは強いほうの親と同じ。世代を重ねるほど＋10%（倒した数は引きつがない）"); } catch (e) {} return h; })(mixConfirm);

// ---------- 3) 難しさの形：前半を少し重く、18〜24日目の崖をなだらかに ----------
// 勇者の強さ＝こちらの戦力×ALPHA。前は 0.20→（7回目で）0.62 と急に上がり、試練1より上はさらに4回目から6回で倍率が跳ねた（2つが重なって崖）
ALPHA17 = n => Math.min(0.62, 0.30 + 0.04 * n);
/* むずかしいの強さはそのまま（勇者が日にちで決まるようになり、機械では18〜30日目に負けるくらいになった） */

// 転生のあと、難易度の選択は前回の難易度から（毎回「ふつう」に戻っていた）
{ const _sd = setDiff15; setDiff15 = function (S0, i) { const ok = _sd.apply(this, arguments); try { if (ok) metaOf8(S0).lastDiff28 = i; } catch (e) {} return ok; }; }
// 店で呼んだ子は、群れの平均Lvの6割から（💎570のSRがLv1で来て、後半は💎を戦力に変えられなかった）
{ const _b = buy5; buy5 = function (S0) { const L = S0.mons.filter(m => m.home != null), avg = L.length ? L.reduce((a, m) => a + m.lv, 0) / L.length : 1; const m = _b.apply(this, arguments);
  try { if (m) { const lv = Math.max(m.lv || 1, Math.round(avg * 0.6)); if (lv > m.lv) { m.lv = lv; m.exp = 0; m.evos = Math.max(m.evos || 0, lv >= EVO_LV5[1] ? 2 : lv >= EVO_LV5[0] ? 1 : 0); } } } catch (e) {} return m; }; }
