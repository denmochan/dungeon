// ================= proto17：悪名（ダンジョンが強いほど、腕の立つ勇者が来る） =================
// これまで：入口の部屋だけで全員倒せてしまい、奥の部屋・罠・通路・寝床が意味を持たなかった
// これから：勇者の強さを「ダンジョン全体の強さ」に合わせる。入口だけでは止まらず、奥へ奥へと削られていく
const fame17 = N => N.mons.reduce((a, m) => a + m.atk * 2 + m.max * 0.3, 0);
// 11/24：勇者の強さは「こちらの戦力」ではなく「何回目の襲撃か」で決める（強くしても勇者が同じだけ強くなり、判断が効かなかった）
// 目安の戦力＝ふつうに遊んだときの中央値（機械に何周も遊ばせて測った）。ふつうは少しやさしめ
const expP28 = (S, n) => 700 * (1 + 0.6 * n + 0.08 * n * n)   /* 機械は魔物を30体以上並べるので、人より強めに出ていた。人の手ざわりに合わせて後半を下げる */ * ((S && (S.diff || 0)) === 0 ? 0.85 : 1);
const expPM28 = (S, n) => Math.max(380, 380 + 300 * n - 8 * Math.min(n, 15) * Math.min(n, 15)) * ((S && (S.diff || 0)) === 0 ? 0.85 : 1);
const heroPow17 = h => h.atk * 2 + h.max * 0.3;
// 襲撃の何回目か（契約の中）で、勇者の強さの目安（ダンジョン全体の何割か）
let ALPHA17 = n => Math.min(0.62, 0.2 + 0.06 * n);
let FAMEK17 = 0.6;   // 調整用
function scaleParty17(S, N) {
  N.heroes.forEach((h, i) => { if (!h.rival) h.delay = Math.floor(i / 3); });   // パーティーでまとまって入ってくる
  const d = DIFF15[S.diff || 0], c = (S.contract && S.contract.lv) || 1, n = (S.raidNo || 0) + 10 * (c - 1);   // 悪名は契約をまたいで積もる
  const P = expP28(S, n), H = N.heroes.reduce((a, h) => a + heroPow17(h), 0); if (!P || !H) return;
  const want = P * ALPHA17(n) * (d.fame || 1 + d.add / 40) * FAMEK17 * (1 + 0.8 * (c - 1));
  if (want <= H) return;
  const s = want / H, k = Math.sqrt(s);
  N.heroes.forEach(h => { h.max = Math.round(h.max * k); h.hp = h.max; h.atk = Math.round(h.atk * k); h.lv += Math.max(0, Math.round(Math.log2(s) * 1.6)); });
  N.fame17 = Math.round(P);
}
startRaid9 = (prev => function (S, rnd) { const N = prev(S, rnd); if (N && !N.scout) scaleParty17(S, N); return N; })(startRaid9);
// 守りの重ねがけに上限：受けるダメージは最低65%、勇者の攻撃を下げる呪いは最低75%まで
{ const _sn = setupNight10; setupNight10 = function (S, N) { _sn(S, N); N.mons.forEach(b => { b.fx.taken = Math.max(0.65, b.fx.taken || 1); if (b.fx.hexAtk) b.fx.hexAtk = Math.max(0.85, b.fx.hexAtk); }); }; }
// 昼の予報で見せるLv（悪名を見込んだ目安）
function estLv17(S, fc) {
  try {
    const mul = heroMul5(fc.lv), H = fc.jobs.reduce((a, j) => a + (JOB5[j].atk * 2 + JOB5[j].hp * 0.3) * mul, 0);
    const d = DIFF15[S.diff || 0], c = (S.contract && S.contract.lv) || 1, P = expP28(S, (S.raidNo || 0) + 10 * (c - 1)), want = P * ALPHA17((S.raidNo || 0) + 10 * (c - 1)) * (d.fame || 1 + d.add / 40) * FAMEK17 * (1 + 0.8 * (c - 1));
    return want > H ? fc.lv + Math.max(0, Math.round(Math.log2(want / H) * 1.6)) : fc.lv;
  } catch (e) { return fc.lv; }
}
