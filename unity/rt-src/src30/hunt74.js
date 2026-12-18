/* hunt74（12/3 本人「一体を最強にしたらいいゲームになってる」→ d：討伐隊＋育ちにくく）
   調べた数字：18〜24日目のセーブで、全員の経験を硬い子1体に注ぐと Lv6→16〜22。勇者（Lv5前後）を毎晩ひとりで全滅させ、自分は一度も倒れなかった。
   チームは毎晩、多い夜は20体以上倒されていた（36夜ずつ比べた。tools/runs/one73.txt）。勇者の強さは日数だけで決まり、こちらの最強の子を見ていなかった。

   1) 討伐隊（HUNT_ON74）：戦う子のなかに、勇者よりとびぬけて強い子（Lv が勇者の平均＋4 以上で、ほかの戦う子の真ん中の Lv の 1.8 倍以上）がいると、
      その夜の勇者のうち1〜2人が「〇〇討伐」の勇者になる（Lv をその子−2 まで上げ、Lv1 ごとに攻撃・体力 ×1.12。上げ幅は12まで）。
      予報の計算（startNight8 を使う）にも入るので、予報と本番がずれない。
   2) 育ちにくく（XPC_ON74）：Lv が「その日の目安」（4＋日数の半分）をこえると、Lv1 ごとに経験の効きが 1/1.5（次の Lv までの経験が ×1.5 と同じ）。ふつうに育てる子にはほぼ効かない。
   ?hunt74=0 / ?xpc74=0 で前のまま */
var HUNT_ON74 = true, XPC_ON74 = true, HK74 = 1.0;   /* HK74：討伐の勇者1人の攻撃・体力を、狙う魔物の何割にそろえるか（Lv で上げるだけでは、魔物有利の決まりのせいで届かなかった） */
try { const q = /[?&]hk74=([0-9.]+)/.exec(location.search); if (q) HK74 = +q[1]; } catch (e) {}
try { const q = /[?&]hunt74(?:=(\d))?/.exec(location.search); if (q) HUNT_ON74 = q[1] !== "0"; const q2 = /[?&]xpc74(?:=(\d))?/.exec(location.search); if (q2) XPC_ON74 = q2[1] !== "0"; } catch (e) {}
function lvCap74(S0) { try { if (typeof raidLevel9 === "function" && S0) return raidLevel9(S0) + 5; } catch (e) {} return 4 + Math.floor(((S0 && S0.day) || 1) / 2); }   /* 12/3 監査：日数だけだと2回目の契約（1日目に戻る・勇者は+10Lv）で魔物がほぼ育たなくなった。勇者の Lv＋5 を目安にする */
if (XPC_ON74 && typeof gainXp9 === "function") gainXp9 = (prev => function (S0, m, xp, rep) {   /* 目安の Lv をこえた子は、Lv1 ごとに経験の効きが 1/1.5（次の Lv までに要る経験が 1.5 倍になるのと同じ） */
  try { if (!m || !(xp > 0) || S0 && S0.sim23) return prev.apply(this, arguments); const c = lvCap74(S0); let left = xp, g = 0;
    while (left > 0 && g++ < 80) { const f = m.lv > c ? Math.pow(1.5, m.lv - c) : 1, need = Math.max(1, expNext5(m) - (m.exp || 0));
      if (left >= need * f) { prev.call(this, S0, m, need, rep); left -= need * f; } else { const give = Math.floor(left / f); if (give > 0) prev.call(this, S0, m, give, rep); left = 0; } }
    return; } catch (e) { console.warn("xpc74", e); return prev.apply(this, arguments); } })(gainXp9);
if (HUNT_ON74 && typeof startNight8 === "function") startNight8 = (prev => function (S0) { const N0 = prev.apply(this, arguments);
  try { if (window.__sc74) return N0; if (!N0 || N0.scout || !N0.heroes || !N0.heroes.length) return N0; const F = (S0.mons || []).filter(m => m.home != null); if (!F.length) return N0;
    const H = N0.heroes.filter(h => !h.boss), hl = H.reduce((a, h) => a + (h.lv || 1), 0) / Math.max(1, H.length); const fc = S0.fc; if (!fc || !fc.hunt74) return N0;   /* うわさ（予報）が出た夜だけ来る。うわさと本番を一致させる（12/3 監査） */
    const here = (N0.mons || []).filter(b => !b.down && b.ref).map(b => b.ref), top = here.find(m => m.id === fc.hunt74); if (!top) return N0;   /* 狙う子が今夜いなければ来ない */
    const want = Math.min(12, Math.max(1, top.lv - 2 - Math.round(hl))), n = want >= 4 ? 2 : 1;
    let ta = 0, th = 0; try { const bm = (N0.mons || []).find(q => q.ref === top || (q.ref && q.ref.id === top.id)); ta = bm ? bm.atk : monAtk5(top); th = bm ? bm.max : monHp5(top); } catch (e) {} H.slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)).slice(0, n).forEach((h, k) => { const k12 = Math.pow(1.12, want); h.lv = (h.lv || 1) + want; h.atk = Math.max(Math.round(h.atk * k12), Math.round(ta * HK74)); h.hp = h.max = Math.max(Math.round(h.max * k12), Math.round(th * HK74)); h.hunt74 = top.id;
      if (!S0.sim23 && k === 0) try { say5(N0, h.name, `${top.nick || "あの魔物"}を討ちに来た。噂どおりの強さか、確かめてやる！`, -1); } catch (e) {} });
    N0.hunt74 = { id: top.id, nick: top.nick, n, up: want }; } catch (e) { console.warn("hunt74", e); }
  return N0; })(startNight8);
/* 予報に出す：昼のうちに「討伐の勇者が加わった」と分かるようにする（勇者の準備・うわさの知らせ fc.events に足す。同じ条件） */
function away74(S0, m) { try { if (typeof restLeft9 === "function" && restLeft9(S0, m) && !(typeof fullHeal7 === "function" && fullHeal7(S0, m.home))) return true; } catch (e) {} try { if ((S0.guard30 || []).includes(m.id)) return true; } catch (e) {} return false; }   /* 今夜いない子（けがで休む・近衛） */
function hunt74Top(S0, hl, F0) { try { const F = (F0 || (S0.mons || []).filter(m => m.home != null && !away74(S0, m))); if (!F.length) return null; const top = F.slice().sort((a, b) => b.lv - a.lv)[0], rest = F.filter(m => m !== top).map(m => m.lv).sort((a, b) => a - b), med = rest.length ? rest[rest.length >> 1] : 0;
  return top.lv >= hl + 4 && !(rest.length && top.lv < med * 1.8) ? top : null; } catch (e) { return null; } }
if (HUNT_ON74 && typeof prepApply9 === "function") prepApply9 = (prev => function (S0, fc) { const had = fc && fc.prep9; const r = prev.apply(this, arguments);
  try { if (!had && fc && fc.events && !fc.hunt74) { const top = hunt74Top(S0, fc.lv || 1); if (top) { fc.hunt74 = top.id; fc.events.push({ t: `🎯 うわさ：「${monName5(top)}を討ちに、腕利きの勇者がまじって来る」`, bld: "guild", who: 0 }); } } } catch (e) {}
  return r; })(prepApply9);
/* 12/3 監査：夜明けの引き上げで、入口の外から入らずに帰った勇者（out63）まで「因縁の勇者」になり、次の夜「前は逃げたが…」と言っていた。数えない */
if (typeof rivalsAfter9 === "function") rivalsAfter9 = (prev => function (S0, N0, out) { const tmp = (N0 && N0.heroes || []).filter(h => h.out63 && h.st === "escaped"); tmp.forEach(h => { h.st = "gone63"; }); try { return prev.apply(this, arguments); } finally { tmp.forEach(h => { h.st = "escaped"; }); } })(rivalsAfter9);

/* 12/3 監査5：うわさは2Dの予報にしか出ず、歩く画面の「襲撃の前の1枚」では見えなかった。狙われる子が今夜いるときだけ、1枚の上に出す */
if (HUNT_ON74 && typeof prepSheet37 === "function") prepSheet37 = (prev => function () { let h = prev.apply(this, arguments);
  try { const fc = S.fc, m = fc && fc.hunt74 && (S.mons || []).find(x => x.id === fc.hunt74 && x.home != null && !away74(S, x));
    if (m) h = h.replace("</h2>", `</h2><div class="p37d l2" style="margin-top:4px"><b>🎯 うわさ</b><span>「${esc(monName5(m))}」を討ちに、腕利きの勇者がまじって来る</span></div>`); } catch (e) {}
  return h; })(prepSheet37);
/* 12/3 監査6：偵察は startNight8 を呼んでから偵察隊に差しかえるので、偵察の夜にも討伐のせりふ（いない勇者の名前）が入っていた。偵察のあいだは討伐を出さない */
if (typeof startScout9 === "function") startScout9 = (prev => function () { window.__sc74 = 1; try { return prev.apply(this, arguments); } finally { window.__sc74 = 0; } })(startScout9);
