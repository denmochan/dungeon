// ================= 第6回テストのあと：壊れの修正 =================
// ---------- 1) 夜のとちゅうで閉じたら、閉じたところから続ける（前は夜が最初からになっていた） ----------
// 勇者は同じ種（raidSeed23）で来るので、進んでいた手数ぶんを見せずに進めてから再開する
{ const _sn = stepNight5; stepNight5 = function (S2, N2) {
  const r = _sn.apply(this, arguments);
  try { if (typeof N !== "undefined" && N2 === N && !N2.scout && !N2.ff27 && S2 === S && !S2.sim23) { N2.step27 = (N2.step27 || 0) + 1; S.raidStep27 = N2.step27; if (N2.step27 % 3 === 0) save(); } } catch (e) {}
  return r; }; }
{ const _er = endRaid; endRaid = function () { try { if (S) delete S.raidStep27; } catch (e) {} return _er.apply(this, arguments); }; }
{ const _nd = nextDay; nextDay = function () { try { if (S && !N) delete S.raidStep27; } catch (e) {} return _nd.apply(this, arguments); }; }
{ const _eg = enterGame; const want = (typeof S !== "undefined" && S && S.raidPending && S.raidStep27) || 0;
  enterGame = function () { const r = _eg.apply(this, arguments);
    try { if (want > 0 && N && !N.scout && !N.done && !N.step27) { N.ff27 = 1; let k = 0; while (k < want && !N.done) { stepNight5(S, N); k++; } N.ff27 = 0; N.step27 = k; S.raidStep27 = k; if (N.pops) N.pops.length = 0;
      try { if (typeof B3 !== "undefined" && B3) { B3.pt = []; } } catch (e) {}
      render(); setTimeout(() => toast("閉じたところから続ける"), 700); } } catch (e) { console.error(e); }
    return r; }; }
addEventListener("pagehide", () => { try { if (S && N && !N.scout && S.raidPending) save(); } catch (e) {} });
document.addEventListener("visibilitychange", () => { try { if (document.hidden && S && N && !N.scout && S.raidPending) save(); } catch (e) {} });
// ---------- 2) 案内（キキ）が光らせたボタンは、押せばそのまま進む（前は案内の幕にふさがれて反応しなかった） ----------
document.addEventListener("click", ev => { try {
  const ov = ev.target.closest && ev.target.closest(".tutov.block"); if (!ov || ev.target.closest(".tutb")) return;
  const h = ov.querySelector(".tuth"); if (!h || h.style.display === "none") return;
  const R = h.getBoundingClientRect(), x = ev.clientX, y = ev.clientY; if (x < R.left || x > R.right || y < R.top || y > R.bottom) return;
  ev.stopPropagation(); ev.preventDefault();
  ov.style.pointerEvents = "none"; const el = document.elementFromPoint(x, y); ov.style.pointerEvents = "";
  if (typeof tutNext === "function") tutNext();
  if (el && el !== ov && !ov.contains(el)) el.click();
} catch (e) {} }, true);
// ================= 難しさの崖と予報（第6回：予報が悲観側に外れる／前ぶれなく🔴になる） =================
// 予報は「朝の仕事（けがの回復・主の回復・経験・毎朝の並べ直し）」をすませた後の並びで試す。
// 前は朝の仕事の前の、けがのまま・主の体力が減ったままで試していたので、悲観側に外れていた
const HEAT27 = [0.12, 0.06, 0.02, 0], HEATCAP27 = 0.9;
/* ---------- 見積もりの夜を、いまのリアルタイムの夜に合わせる（エージェントL 11/29） ----------
   予報・おまかせ・戦いおまかせの試算（下の dngRun27）は、絵のない「1手ずつの戦い」で夜を回す。rt版の本当の夜は、体どうしのリアルタイムの戦い（fp30 の rt30Step）で、
   1手ずつの戦い（monHit11・hitMon5）はそのあいだ止まっている。つまり試算は、本番では使っていない古い戦いのまま。
   後半のセーブ（late30 の1・15、15日目）で、同じ並び・同じ勇者を本当の夜（sim30）で回してくらべたら、
     ・入口に強い子を集めた並びほど、試算が甘い（15の今の並び：試算 やられる魔物6.3・入口で止まる → 本当 18体全部・主の間まで・主が1351削られた）
     ・入口が薄い並び（勇者が奥まで歩く）は、試算と本当がよく合う（1の入口0：試算12.1体・盗み144 → 本当13体・盗み144）
   リアルタイムでは勇者が隊で動き、近くの魔物から順に（RTJ30）、横・背中（×1.3・×1.6）をとって倒していく。1手ずつの戦いは入口の広間の待ち伏せ（×1.6）・囲み（+40%/体）が強く出て、勇者を弱く見積もっていた。
   そこで試算の夜だけ、勇者が魔物に与える傷を RTK27.h 倍、魔物が勇者に与える傷を RTK27.m 倍にする（値は本当の夜との突き合わせで決めた。下の行）。rt版でないとき（いつもの版）は今までどおり */
const rtOn27 = () => { try { return /\/rtx?\//.test(location.pathname) || /[?&]rt\b/.test(location.search) || localStorage.getItem("rt30") === "1"; } catch (e) { return false; } };
/* 値の決め方：late30 の1・15（15日目）で6つの並び（今・おまかせ・入口0・入口に弱い子 ほか）を本当の夜で回し（1つの並びにつき1〜3夜）、
   倒れた魔物の数が合う倍率を探した（scratchpad/L/calib2.log）。倒れた魔物の数のずれの合計：h1・m1（前）37.2体 → h2・m0.6 6.2体。
   h2・m0.6 だと、15の今の並び（本当は主が倒れた）は「主まで届いて大きく削られる」、入口0（本当は主は無傷）は「主は無傷」と、本当の夜と同じ向きになる */
const RTK27 = (typeof window !== "undefined" && window.__rtk27) || { h: 2.0, m: 0.6 };
/* 勇者の人数で倍率を変える：1日目（勇者2人・bot28_b の4・9）は、前の試算（倍率1）が本当の夜とよく合っていた（倒れた魔物 試算2.8〜3.6体／本当 平均2.8体、勇者は毎回全滅）。
   h2・m0.6 をそのままかけると「魔物5体全滅・主の間まで」と悲観に外れた。リアルタイムで勇者が強く出るのは、隊が大きくて回りこみ・とどめ・交代が効くとき。
   なので勇者2人以下は倍率1、6人以上で RTK27 そのまま、そのあいだはなめらかに（2点で合わせただけ。人数の中間は測っていない） */
/* エージェントOM 11/30 夜：上の倍率のままだと、勇者3人以上の夜で予報が悲観しすぎていた（その後、柱の遮蔽・恐怖などで本当の夜の勇者が弱くなった）。
   本当の夜（sim30・SEED 1〜8）とくらべて：CMP の6日目（勇者3人）予報 やられる魔物2.1〜2.3・🟠 → 本当 0.5〜0.9体・主は8回とも無傷、
   late30 の1（15日目・勇者7人）予報 18体全部・主が8回中6回倒れる → 本当 10体・主は無傷・入口で止まる。late30 の9・17（勇者6〜7人）は予報も本当も「全部やられて主が残り1」で合っていた。
   なので勇者3人以上は、上の倍率にさらに RTC41（勇者の傷を減らす・魔物の傷を増やす）を掛ける。2人以下（1日目、bot28_b の4・9）は今までどおり（そこは合っていた）。前後の表は報告に */
const RTC41 = (typeof window !== "undefined" && window.__rtc41) || [[1, 1], [1, 1], [1, 1], [0.8, 1.2], [0.75, 1.25], [0.7, 1.3]];   /* 勇者の人数ごと [勇者→魔物, 魔物→勇者]。5人以上は最後の値 */
const rtK27 = N2 => { const n = (N2 && N2.heroes && N2.heroes.length) || 0, t = Math.max(0, Math.min(1, (n - 2) / 4)), c = fcC49(N2, n, RTC41[Math.min(n, RTC41.length - 1)] || [1, 1]); return { h: (1 + (RTK27.h - 1) * t) * c[0], m: (1 + (RTK27.m - 1) * t) * c[1] }; };
{ const _hm = hitMon5; hitMon5 = function (S2, N2, m, d, h) { if (S && S.rtk27 && h && d > 0) d *= rtK27(N2).h * ((S.jit27 && S.jit27.h) || 1); return _hm.call(this, S2, N2, m, d, h); }; }
{ const _hh = hurtHero5; hurtHero5 = function (S2, N2, h, d, k) { if (S && S.rtk27 && d > 0 && S.jit27 && (!k || k === N2.lord || k.lord)) d = Math.round(d * S.jit27.l); if (S && S.rtk27 && k && k !== N2.lord && !k.lord && d > 0) d = Math.round(d * rtK27(N2).m * ((S.jit27 && S.jit27.m) || 1)); return _hh.call(this, S2, N2, h, d, k); }; }
/* ---------- 試算の夜の「時間」を本当の夜に合わせる（エージェントFC 12/1 朝。スイッチ FC_ON49） ----------
   後半（勇者6〜9人）で予報が「8回中8回 主が倒れる」なのに、本当の夜（sim30）は主が無傷の夜がまざる件。勝ち負けの倍率ではなく、夜の時間がずれていた。
   本当の夜は手数の上限（MAX_T5＝600手＋のばしたぶんで約730手）で明けて終わる。リアルタイムの打ち合い・体の歩き・見た目待ちで手数を食うので、
   late30 の9・17（25体）では、勇者が主の間に着くのは夜の9割をすぎてから（着いた手 約620〜700／上限 約730）。間に合えば主が倒れ、間に合わなければ主は無傷。
   試算の夜（1手ずつ）は同じ道を約290手で歩ききって、上限600手のまだ半分で主の間に着くので、毎回 主まで行って倒していた。
   そこで試算の夜だけ、勇者が中にいるあいだ1手ごとに FC49.k 手ぶん時を進める（主の間に着く手が、夜の長さに対して本当の夜と同じ割合になるように）。
   勇者が途中で倒れる・逃げる夜（中盤）は上限まで行かないので、ほとんど変わらない。値の決め方と前後の表は scratchpad/FC/ */
var FC_ON49 = (typeof window !== "undefined" && window.__fc49on != null) ? !!window.__fc49on : true;
const FC49 = () => (typeof window !== "undefined" && window.__fc49) || { k: 2.2, r0: 1.45, r1: 1.8, c: [1.15, 0.9], kj: 0.3 };   /* 値の決め方（FC 12/1）：k 1.7〜2.2・c [1,1]〜[2,0.5] を late30 の 7・9・14・17 の本当の夜（SEED 1〜4）とくらべて選んだ。k 1.9 では9が8回中8回 主まで届き、2.2 で5回（本当は4夜中2夜） */
/* もうひとつ：勇者3人以上の倍率 RTC41（OM）は「勇者の人数」で決めていたが、本当の夜とのずれは人数より「勇者と魔物のLvの差」で決まっていた。
     CMP 6日目（勇者3人 Lv2・魔物 Lv2）本当：勇者が負ける／late30 の1（7人 Lv8.4・魔物 Lv6＝1.4倍）本当：勇者が負ける
     late30 の7・14（12日目 4人 Lv9〜10・魔物 Lv4.8〜5.4＝1.85倍）本当：魔物を全部倒して主の間まで（予報は「勇者が途中で倒れる・主は無傷 🟡🟠」と逆に外れていた）
   リアルタイムでは、Lvが上の隊は回りこみ・とどめ・交代で一方的に押し切るが、1手ずつの戦いはその差が小さく出る。
   なので勇者の平均Lvが魔物の平均Lvの r0 倍をこえたら、RTC41 の弱め分を r1 倍までで FC49.c（弱めない）へなめらかに戻す。r0 以下（人数で合わせた夜）は今までどおり */
const fcC49 = (N2, n, c) => { if (!FC_ON49 || n < 3 || !N2 || !N2.heroes) return c; try { if (N2.fcw49 == null) { const av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1, F = FC49(), r = av(N2.heroes.map(h => h.lv || 1)) / Math.max(1, av((N2.mons || []).map(m => (m.ref && m.ref.lv) || m.lv || 1))); N2.fcr49 = r; N2.fcw49 = Math.max(0, Math.min(1, (r - F.r0) / Math.max(0.01, F.r1 - F.r0))); } const w = N2.fcw49, C = FC49().c; return w ? [c[0] + (C[0] - c[0]) * w, c[1] + (C[1] - c[1]) * w] : c; } catch (e) { return c; } };
/* 時の進み方も「その夜の運」でゆらす：勇者の傷が大きい夜（jit27.h が大きい）は打ち合いが短く、早く奥へ着く。本当の夜も、主の間に着くか明けるかは紙一重で夜ごとに分かれる（late30 の9：4夜中2夜） */
{ const _sn = stepNight5; stepNight5 = function (S2, N2) { try { if (FC_ON49 && S2 && S2.sim23 && S2.rtk27 && N2 && !N2.done && !N2.scout && N2.heroes.some(h => h.st === "in")) { N2.fc49 = (N2.fc49 || 0) + FC49().k * Math.pow((S2.jit27 && S2.jit27.h) || 1, -(FC49().kj ?? 0.3)) - 1; while (N2.fc49 >= 1) { N2.t++; N2.fc49--; } } } catch (e) {} return _sn.apply(this, arguments); }; }   /* 上限の判定は「N.t >= MAX_T5」なので、飛ばして進めても越えたところで明ける */
/* ---------- 試算の夜に「その夜の運」を入れる（エージェントL 11/30 朝。スイッチ JIT27） ----------
   本当の夜（リアルタイム）は、同じ並び・同じ勇者でも、入口で勝って魔物3体で済む夜と、入口が崩れて18体倒れ主が残り1になる夜に分かれる（late30 の1、11/29）。
   試算の夜は戦いの乱数だけがちがうので、8回ためしても8回とも同じ側に倒れ、「🔴 8回中8回 主が倒れる」と言い切っていた。
   本当は勝つ夜（層142 むずかしい9日目：3/3倒して主 232/300）にも、準備を全部しても🔴のまま数字が動かなかった（Q）。
   そこで1回目（おまかせが探すときに使う夜）はそのままにして、2回目からは夜ごとに 勇者の傷・魔物の傷・主のまわりの傷を、ふだんの±25%ほどの幅でゆらす。
   どちらにも転びうる夜は「8回中3〜5回」のように割れて出て、準備の効き目も回数に出る */
var JIT27 = (typeof window !== "undefined" && window.__jit27 != null) ? +window.__jit27 : 0.25;
const jit27 = (seed, t) => { if (!JIT27 || !t) return null; const r = rng23(seed + t * 104729), z = () => { let s = 0; for (let k = 0; k < 3; k++) s += r() * 2 - 1; return s / 1.73; };   /* 平均0・幅1くらいの山なり */ const a = z(), b = z(); return { h: Math.exp(JIT27 * a), m: Math.exp(JIT27 * b), l: Math.exp(JIT27 * 0.6 * (b - a)) }; };   /* l：主・罠の傷（勇者が強い夜は主の側が押される） */
/* ---------- 試算の夜を小分けに回す（エージェントL 11/29 夕） ----------
   本人「おまかせ押すとすぐ反応しなくなる」（層134）：試算の夜1回は、後半＋勇者が奥まで来る今の見積もりで、遅いスマホだと0.5〜1.5秒（CPU 4倍遅くした検査）。
   おまかせはそれを何十回、予報は8＋6回、続けて回していて、そのあいだ画面が止まっていた。
   dngGen27 は dngRun27 と同じ計算を、opt.slice ミリ秒ごとに区切って yield する（区切るたびに S・Math.random・UID5 を元に戻すので、そのあいだ画面は普通に動く）。
   dngRun27 は今までどおり一気に回す（区切らない）。opt.noDaily：試算の朝に「毎朝並べ直す」をしない（写しの方で止める） */
function* dngGen27(opt) {
  if (S && !S.raidSeed23) S.raidSeed23 = seed23(S);
  const S0 = S, base = JSON.stringify(S0), U0 = UID5, res = [], R0 = Math.random, seed0 = S0.raidSeed23 || (S0.seed || 1) * 31 + S0.day, n = opt.n || 8, sl = opt.slice || Infinity, now = () => performance.now();
  let t0 = now(), sw = false, Sr = S0, Rr = R0, Ur = U0;   /* 区切りから戻るときの「元」：区切りのあいだに本物の S が入れかわっても（つづきから・先回りの写し）、そのときの S へ戻す */
  const out = () => { Math.random = Rr; S = Sr; UID5 = Ur; sw = false; }, back = () => { Sr = S; Rr = Math.random; Ur = UID5; t0 = now(); sw = true; };
  try { for (let t = opt.t0 || 0; t < n; t++) { sw = true; S = JSON.parse(base);   /* opt.t0：何夜目から回すか（エージェントOM 11/30：候補の確かめで、もう回した1夜目を回し直さない） */ S.sim23 = 1; if (rtOn27()) { S.rtk27 = 1; S.jit27 = jit27(seed0, t); } S.fc = S0.fc ? JSON.parse(JSON.stringify(S0.fc)) : null; if (opt.noDaily) { try { afc19(S).daily = false; } catch (e) {} } if (opt.prep) S.prep23 = opt.prep;
      const g0 = rng23(seed0); Math.random = g0;
      if (opt.morning && daysToRaid9(S) === 0) { try { if (afc19(S).daily) autoAll19(S); } catch (e) {} try { dayJobs9(S, newRep9()); } catch (e) {} }
      const N2 = startRaid9(S, g0);
      if (opt.nextRaid) { /* 同じ顔ぶれを、次の襲撃のぶんだけ強くする（Lv・うわさの熱・回数）。人数が増える見込みなら1人足す */
        const L0 = raidLevel9(S), L1 = raidLevel9({ ...S, raidNo: (S.raidNo || 0) + 1 }), lr = heroMul5(L1) / heroMul5(L0), h0 = S.heat23 || 0, h1 = opt.nextRaid.heat;
        const c9 = (S.contract && S.contract.lv) || 1, n0 = (S.raidNo || 0) + 10 * (c9 - 1), pr = (expP28(S, n0 + 1) * ALPHA17(n0 + 1)) / Math.max(1, expP28(S, n0) * ALPHA17(n0)), fh = Math.sqrt(pr), fa = Math.sqrt(pr);   /* 勇者は日にちで決まる（No.342〜）。前の「熱＋Lv」の見積もりのままで、つぎの襲撃がいつも🔴に出ていた */
        N2.heroes.forEach(h => { h.max = Math.round(h.max * fh); h.hp = h.max; h.atk = Math.round(h.atk * fa); });
        const reg = N2.heroes.filter(h => !h.boss); if (reg.length && reg.length < Math.min(8, partySize5({ ...S, psLast26: reg.length, raidNo: (S.raidNo || 0) + 1, night: L1 }))) { const src = reg[reg.length - 1]; N2.heroes.push({ ...src, id: Math.max(...N2.heroes.map(h => h.id)) + 1, delay: Math.max(...N2.heroes.map(h => h.delay || 0)) + 2, off: {} }); } }
      if (opt.grow) N2.heroes.forEach(h => { h.max = Math.round(h.max * opt.grow.hp); h.hp = h.max; h.atk = Math.round(h.atk * opt.grow.atk); });
      const gr = t ? rng23(seed0 + t * 7919) : g0; Math.random = gr; N2.rnd = gr; let g = 0; const Sc = S;
      while (true) { while (!N2.done && g < 4000 && now() - t0 < sl) { g++; stepNight5(S, N2); } if (N2.done || g >= 4000) break;
        const Uc = UID5; out(); yield; back(); S = Sc; Math.random = gr; UID5 = Uc; }   /* 区切り：画面へ返す */
      Math.random = Rr;
      const li = S.path.findIndex(r => r.kind === "lord");
      res.push({ md: N2.mons.filter(b => b.down || b.hp <= 0).length, deep: Math.max(0, ...N2.heroes.map(h => h.maxPos || h.pos || 0)), li, lordLoss: N2.lord ? Math.max(0, (N2.lord.max || 0) - N2.lord.hp) / Math.max(1, N2.lord.max || 1) : 0, lordLeft: N2.lord ? Math.max(0, N2.lord.hp) / Math.max(1, N2.lord.max || 1) : 1, down: N2.lord && N2.lord.hp <= 0, esc: N2.heroes.filter(h => h.st === "escaped").length, stolen: N2.stolen || 0, lossHP: N2.lord ? Math.max(0, (N2.lord.max || 0) - Math.max(0, N2.lord.hp)) * ((N2.lord.floor27 ? N2.lord.floor27.max : N2.lord.max) / Math.max(1, N2.lord.max)) : 0 });
      if (t < n - 1 && now() - t0 >= sl) { out(); yield; back(); } }
  } catch (e) { console.error(e); } finally { if (sw) out(); }   /* 区切りで止めたまま捨てられたとき（持ち時間切れ）は、もう元に戻してあるので何もしない */
  if (!res.length) return null;
  const li = res[0].li, N = res.length, nm = Math.max(1, S.mons.filter(m => m.home != null).length);
  const v = { n: N, li, downs: res.filter(o => o.down).length, lord: res.filter(o => o.lordLoss > 0.05).length, deep: Math.round(res.reduce((a, o) => a + Math.min(o.deep, li), 0) / N * 10) / 10,
    esc: res.reduce((a, o) => a + o.esc, 0) / N, md: res.reduce((a, o) => a + o.md, 0) / N, left: res.reduce((a, o) => a + o.lordLeft, 0) / N, minLeft: Math.min(...res.map(o => o.lordLeft)), stolen: res.reduce((a, o) => a + o.stolen, 0) / N, lossHP: res.reduce((a, o) => a + o.lossHP, 0) / N };
  /* 🔴 半分以上で主が倒れる／🟠 主が倒れることがある・主が大きく削られる・魔物が多く倒れる／🟡 主まで届く・逃げられる・魔物が倒れる／🟢 それ以外 */
  v.lv = v.downs >= N * 0.5 ? 3 : v.downs >= 1 || v.left < 0.55 || v.md >= nm * 0.6 || v.esc >= 2 ? 2 : v.lord >= N * 0.25 || v.esc >= 0.6 || v.md >= Math.max(2, nm * 0.3) ? 1 : 0;
  const R = S.path[Math.min(li, Math.max(0, Math.round(v.deep)))];
  /* エージェントOM 11/30：8回中1回だけ主がかすった（残り9.9割）でも「主の体力が約10割まで減りそう」と出ていた（CMP の6日目）。主の話は4回に1回以上届くときだけ、言い方も「残り約○割」に */
  v.why = v.lv === 0 ? "" : v.downs ? "主が倒れることがある" : v.lord >= N * 0.25 && v.left < 0.95 ? `主の間まで来て、主の体力が残り約${Math.max(1, Math.round(v.left * 10))}割まで減りそう` : v.esc >= 0.6 ? `平均${v.esc.toFixed(1)}人に逃げられそう` : v.md >= 2 ? `魔物が${Math.round(v.md)}体ほどやられそう` : `${R ? roomTitle(S, S.path.indexOf(R)) : "奥"}まで来られそう`;
  return v;
}
function dngRun27(opt) { const g = dngGen27(opt); let r; do { r = g.next(); } while (!r.done); return r.value; }   /* 一気に回す（今までどおり） */
/* 区切って回すための道具：gen を、1回 ms ミリ秒までずつ setTimeout で進める。done(値)。stop() で止める（止めたら done は呼ばない） */
/* BUSY27：おまかせ・戦いおまかせを押して探しているあいだは、裏の予報・「ためしてみると」を止めて、計算を全部そちらへ回す（エージェントL 11/30。層139で押してから結果まで8.7秒だった） */
let BUSY27 = 0;
/* 押した直後の「くらべています…」の札（エージェントL 11/30）：画面の描き直し（render）を通さず、軽い札を1枚だけ出しておく。
   前は押した直後と探し始めに描き直しが2回入り、後半・CPU4倍遅くで最初の画面まで約4秒なにも出なかった（Q の層139）。set(文)・close()・cancelled（「やめる」を押した） */
function wait27(title, tx) { const ov = document.createElement("div"); ov.className = "modal wait27"; ov.style.zIndex = "75";
  ov.innerHTML = `<div class="mbox"><h2>${title}</h2><div class="box">${tx}</div><div class="mixbtn18"><button class="w27x">やめる</button></div></div>`; document.body.appendChild(ov);
  const W = { cancelled: false, set(t) { const b = ov.querySelector(".box"); if (b && b.textContent !== t) b.textContent = t; }, close() { ov.remove(); } };
  ov.querySelector(".w27x").addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); W.cancelled = true; W.close(); }, true); return W; }
function runSliced27(gen, ms, done, fail) { let dead = false; const tick = () => { if (dead) return; if (typeof N !== "undefined" && N && !N.scout) return setTimeout(tick, 500);   /* 夜のあいだは回さない（夜の画面の邪魔をしない） */ if (BUSY27) return setTimeout(tick, 200); const t0 = performance.now(); try { while (performance.now() - t0 < ms) { const r = gen.next(); if (r.done) { dead = true; return done && done(r.value); } } } catch (e) { dead = true; console.error(e); return fail && fail(e); } setTimeout(tick, 0); }; setTimeout(tick, 0); return { stop() { if (dead) return; dead = true; try { gen.return(); } catch (e) {} } }; }
const dngKey27 = () => JSON.stringify([S.prep23 || {}, S.heat23 || 0, S.day, S.lord && S.lord.hp, S.path.length, S.path.map(r => facsOf12(r).join()), S.mons.map(m => [m.id, m.home, m.job, m.job19, m.rest, m.lv, m.evos, m.hp, (m.sk || []).length]), (() => { try { return [lordMax5(S), lordAtk5(S), JSON.stringify(S.lord || 0), JSON.stringify((S.meta && S.meta.book) || 0), (S.meta && S.meta.k25 && S.meta.k25.got || []).length, JSON.stringify(S.fc && S.fc.heroes ? S.fc.heroes.map(h => [h.job, h.lv]) : 0)]; } catch (e) { return 0; } })()]);
/* おまかせ（ふつう・戦い）で並べた朝は「毎朝この方針で並べ直す」が止まる（S.bat30。ui30 の nextDay）。予報もその形で試す。
   前は予報だけ並べ直したあとの並びで試していて、おまかせの「守りの損」と画面の予報が食い違っていた（エージェントH 11/29） */
const dngDaily27 = f => S && S.bat30 === S.day ? noDaily27(f) : f();
function dngNext27(v) {
  /* 次の襲撃の目安：熱・回数・人数ぶん強くなった勇者で同じ並びを試す（前ぶれなく🔴、をなくす） */
  try { if (!S.prep23 || !Object.keys(S.prep23).length) {
    const h0 = S.heat23 || 0, h1 = Math.min(HEATCAP27, h0 + Math.max(HEAT27[v.lv], 0.12) + 0.06);   /* 勝つほど熱が上がり、勇者も対策してくる。少し厳しめに見積もる（「余裕」の予報が当日「危ない」に変わった） */
    if (RAID_DAYS9.some(d => d > S.day)) { const w = dngDaily27(() => dngRun27({ morning: 1, n: 6, nextRaid: { heat: h1 } })); if (w) v.next = w; } } } catch (e) { console.error(e); } }
/* advice23（予報の下の「ためしてみると：〇〇→🟡」）は、準備ごとに予報をまるごと（夜8回）計算しなおしていて、後半は並びを1つ変えるたびに
   夜30回以上＝5〜10秒画面が止まっていた（おまかせの後も）。そこでは危ない度の段階だけ見るので、夜3回で試す（エージェントH 11/29） */
let ADV27 = 0;
/* ---------- 予報も区切って計算する（エージェントL 11/29 夕） ----------
   予報（夜8回＋つぎの襲撃の夜6回）と「ためしてみると」（準備ごとに夜3回×4〜5）は、画面を描くたびに一気に回していて、
   層134・遅いスマホでは並びを1つ変えるたびに数秒〜十数秒固まっていた。今は裏で区切って回し、出たら描き直す。
   計算中は前の予報を「計算しなおし中」の印つきで出す（何も出さないと予報の箱が消えたり出たりする） */
let DJ27 = null, LASTV27 = null, AJ27 = null;
function* dngNextG27(v, nd) { try { if (!S.prep23 || !Object.keys(S.prep23).length) {
    const h0 = S.heat23 || 0, h1 = Math.min(HEATCAP27, h0 + Math.max(HEAT27[v.lv], 0.12) + 0.06);
    if (RAID_DAYS9.some(d => d > S.day)) { const w = yield* dngGen27({ morning: 1, n: 6, nextRaid: { heat: h1 }, noDaily: nd, slice: SL27 }); if (w) v.next = w; } } } catch (e) { console.error(e); } }
danger23 = function () {
  const key = dngKey27();
  if (dng23.key === key) return dng23.v;
  if (!DJ27 || DJ27.key !== key) { if (DJ27) DJ27.stop(); const nd = !!(S && S.bat30 === S.day), j = DJ27 = { key, stop() {} };
    /* 今夜の予報（夜8回）が出たら、つぎの襲撃の目安（夜6回）を待たずに先に見せる（エージェントT 11/29夜：準備を買っても危ない度がなかなか変わらず、
       「計算しなおし中」のまま、と Q。後半は2つ合わせて夜14回ぶん待っていた）。つぎの襲撃の目安は、出たら v.next に入って描き直される */
    const g = (function* () { const v = yield* dngGen27({ morning: 1, n: 8, noDaily: nd, slice: SL27 });
      try { if (v && S && DJ27 === j && dngKey27() === key) { LASTV27 = v; dng23 = { key, v }; j.early = 1; if (!N && !(typeof stage !== "undefined" && stage)) { CV.sig = ""; render(); } } } catch (e) { console.error(e); }
      if (v) yield* dngNextG27(v, nd); return v; })();
    const r = runSliced27(g, 30, v => { if (DJ27 === j) DJ27 = null; if (!v || !S) return; LASTV27 = v; if (dngKey27() === key) { dng23 = { key, v }; if (!N && !(typeof stage !== "undefined" && stage)) { CV.sig = ""; render(); } } }, () => { if (DJ27 === j) DJ27 = null; });
    j.stop = () => r.stop(); }
  return LASTV27 ? { ...LASTV27, stale27: 1 } : null;
};
{ const _ad = advice23; advice23 = function (v) { try { if (!v || v.stale27) return "";
    const P = prepOf23(S), ks = Object.keys(PREP23).filter(k => !P[k]); if (!ks.length) return "";
    const key = dng23.key + "|" + ks.join(); if (adv23.key === key) return adv23.h;
    if (!AJ27 || AJ27.key !== key) { if (AJ27) AJ27.stop(); const nd = !!(S.bat30 === S.day), j = AJ27 = { key, stop() {} };
      const g = (function* () { const out = []; for (const k of ks) { const w = yield* dngGen27({ morning: 1, n: 3, noDaily: nd, slice: SL27, prep: { ...P, [k]: 1 } }); out.push([k, w ? w.lv : v.lv]); }
        const all = yield* dngGen27({ morning: 1, n: 3, noDaily: nd, slice: SL27, prep: { ...P, ...Object.fromEntries(ks.map(k => [k, 1])) } }); out.push(["all", all ? all.lv : v.lv]); return out; })();
      const r = runSliced27(g, 30, out => { if (AJ27 === j) AJ27 = null; if (!S) return;
        const best = out.filter(([k]) => k !== "all").sort((a, b) => a[1] - b[1]), al = out.find(o => o[0] === "all");
        const h = `<span class="hint">💡 ためしてみると：${best.slice(0, 2).map(([k, l]) => `${PREP23[k][0]}${PREP23[k][1]}→${DNG23[l][0]}`).join("　")}${al ? `　全部→${DNG23[al[1]][0]}` : ""}</span>`;   /* fix23 の advice23 と同じ文 */
        adv23 = { key, h }; if (dng23.key + "|" + ks.join() === key && !N && !modal) { CV.sig = ""; render(); } }, () => { if (AJ27 === j) AJ27 = null; });
      j.stop = () => r.stop(); }
    return ""; } catch (e) { console.error(e); return ""; } }; }
{ const _rb = raidBox; raidBox = function () { let h = _rb.apply(this, arguments); try { if (DJ27 && !DJ27.early && h && !N) h = h.replace(/(<div class="dng23[^"]*"><b>[^<]*<\/b>)/, '$1<span class="hint">⏳ 並びが変わったので計算しなおし中…</span>'); } catch (e) {} return h; }; }
// 予報の文：主の体力の残りの目安と、次の襲撃の目安を足す
{ const _rb = raidBox; raidBox = function () { let h = _rb(); try { const v = dng23.v; if (!v || !h || h.indexOf('class="dng23') < 0 || N) return h;
  const add = [];
  if (v.lord && !v.downs) add.push(`<span>主の体力：平均で残り約${Math.max(1, Math.round(v.left * 10))}割</span>`);
  if (S.lord && lordMax5(S) && S.lord.hp < lordMax5(S) * 0.7) add.push(`<span class="bad">主の体力が${Math.round(S.lord.hp / lordMax5(S) * 10)}割しかない（朝に1割ずつ戻る）</span>`);
  if (v.next) { const nx = nextRaid9({ ...S, day: S.day + 1 }); add.push(`<span class="nx27 l${v.next.lv}">つぎの襲撃${nx ? `（${nx}日目）` : ""}は、いまの並びのまま育てなかったら ${DNG23[v.next.lv][0]}${DNG23[v.next.lv][1]}${v.next.lv > v.lv ? "　→ それまでに強くしておく" : ""}<small>（目安。それまでの育ちは入れていない）</small></span>`); }
  if ((v.lv >= 1 || (v.next && v.next.lv >= 2)) && S.dp >= 200) add.push(`<span class="hint">💡 💎がたまっているなら、魔物をタップ →「🔥 💎で特訓」でLvを上げられる</span>`);
  if (add.length) h = h.replace(/(<div class="dng23[^"]*">[\s\S]*?)(<span class="hint">並べかえ)/, `$1${add.join("")}$2`);
  } catch (e) { console.error(e); } return h; }; }
// 楽勝が続いたときの熱の上がり方をゆるく（🟢で+18%→+12%、上限120%→90%）。次の襲撃の目安で前もって見える
{ const _er = endRaid9; endRaid9 = function (S2, N2) { const h0 = S2 && S2.heat23 || 0; const r = _er.apply(this, arguments);
  try { if (N2 && !N2.scout && N2.heatD23 > 0) { const fl = S2.dlv23 && S2.dlv23.day === S2.day ? S2.dlv23.lv : 0; S2.heat23 = Math.max(0, Math.min(HEATCAP27, h0 + (HEAT27[fl] || 0))); N2.heatD23 = HEAT27[fl] || 0; } else if (S2 && S2.heat23 > HEATCAP27) S2.heat23 = HEATCAP27; } catch (e) {}
  return r; }; }
// 迎え撃つ準備の値段：持っている💎に比例しない（ためるほど高い、が納得できなかった）
prepCost23 = (S, k) => { const P = S.prep23 || {}; if (P[k]) return P[k]; return Math.round(Math.max(60, 30 + 7 * S.day) * (1 + 0.6 * (((S.contract && S.contract.lv) || 1) - 1)) * PREP23[k][3] / 10) * 10; };
// ================= 戦いを「ほどほど」に：入口で全滅→主ひとりで倒れる、をなくす =================
const V27 = () => (typeof window !== "undefined" && window.__v27) || { rout: 1, rage: 1, throne: 1, sweep: 1, floor: 1 };
function mid27(S2, N2) {
  const L = lordIdx(S2), v = V27(), rnd = N2.rnd || Math.random;
  // 勇者：深手（体力3割未満）を負うと、逃げ帰ることがある（ボスは逃げない）。逃げ帰った勇者は何も持ち帰らない
  if (v.rout) N2.heroes.forEach(h => { if (h.st !== "in" || h.flee || h.boss || h.hp >= h.max * 0.3 || h.walk != null) return;
    if (rnd() < v.rout * 0.3) { h.flee = true; h.rout27 = 1; h.loot = 0; say5(N2, h.name, "深手だ…退くぞ！", h.pos); } });
  // 逃げ帰った深手の勇者は「追い払った」あつかい（盗み・逃げられた、には数えない）
  N2.heroes.forEach(h => { if (h.rout27 && h.st === "escaped") { h.st = "dead"; h.routed27 = 1; h.loot = 0; } });
  // 主：追いつめられると本気を出す（体力半分から、攻撃が上がる）
  if (v.rage && N2.lord && !N2.lord.down && N2.lord.hp < N2.lord.max * 0.5 && !N2.rage27) { N2.rage27 = 1; N2.lord.atk = Math.round(N2.lord.atk * (1 + 0.6 * v.rage)); say5(N2, "主", "……図に乗るな！", L); }
}
{ const _sn = stepNight5; stepNight5 = function (S2, N2) {
  const on = N2 && !N2.done && !N2.scout && !(typeof window !== "undefined" && window.__no27), v = V27(), L = on ? lordIdx(S2) : -1;
  let w0 = null;
  // 玉座の間はせまい：一度に主へ届くのは2人まで（5人がかりで1手で倒される、をなくす）。3人目からの分は届かない
  try { if (on && v.throne && N2.lord && !N2.lord.down) { const at = N2.heroes.filter(h => h.st === "in" && h.walk == null && h.pos === L && !h.flee && !(h.stuck > 0)); if (at.length > 2) { const ex = at.map(h => h.atk).sort((a, b) => b - a).slice(2).reduce((a, b) => a + b, 0) * 1.2; w0 = N2.lord.ward || 0; N2.lord.ward = w0 + Math.round(ex); } } } catch (e) {}
  const r = _sn.apply(this, arguments);
  try { if (w0 != null && N2.lord) N2.lord.ward = Math.min(N2.lord.ward || 0, w0); } catch (e) {}
  try { if (on && N2.lord && !N2.lord.down) {
    const at = N2.heroes.filter(h => h.st === "in" && h.walk == null && h.pos === L);
    // 主のなぎ払い：主の間にいる勇者みんなに少しずつ
    if (v.sweep && at.length > 1 && !N2.lord.down && N2.lord.hp > 0) at.forEach(h => { if (h.st === "in") hurtHero5(S2, N2, h, Math.round(N2.lord.atk * 0.35 * v.sweep), null); });
    mid27(S2, N2);
  } else if (on) mid27(S2, N2); } catch (e) {} return r; }; }
// 主の底力：勇者が強くなっても、主の間が「一瞬で終わる」場所にならないように、主の体力・攻撃に下限をつける
// （勇者の平均の体力×1.2・攻撃×0.7。主を鍛えればそれより上に伸びる）
{ const _sr = startRaid9; startRaid9 = function (S2, rnd) { const N2 = _sr.apply(this, arguments);
  try { const v = V27(); if (v.floor && N2 && !N2.scout && N2.lord && N2.heroes.length && !(typeof window !== "undefined" && window.__no27)) {
    const hs = N2.heroes, mh = hs.reduce((a, h) => a + h.max, 0) / hs.length, ma = hs.reduce((a, h) => a + h.atk, 0) / hs.length;
    const want = Math.round(mh * 1.2 * v.floor), ratio = N2.lord.max ? N2.lord.hp / N2.lord.max : 1;
    if (N2.lord.max < want) { N2.lord.floor27 = { max: N2.lord.max }; N2.lord.max = want; N2.lord.hp = Math.round(want * ratio); }
    const wa = Math.round(ma * 0.7 * v.floor); if (N2.lord.atk < wa) N2.lord.atk = wa; } } catch (e) {}
  return N2; }; }
{ const _er = endRaid9; endRaid9 = function (S2, N2) { const r = _er.apply(this, arguments); try { const f = N2 && N2.lord && N2.lord.floor27; if (f && S2.lord) S2.lord.hp = Math.max(0, Math.round(N2.lord.hp / N2.lord.max * f.max)); } catch (e) {} return r; }; }
// ================= 💎を戦力に：魔物の特訓（💎でLv+1） =================
// 勇者は襲撃ごとに強くなるのに、こちらは💎がたまるだけで強くならなかった（15日目で💎1900）
const tokCost27 = m => { const T = (S.tok27 && S.tok27.day === S.day && S.tok27.by) ? (S.tok27.by[m.id] || 0) : 0; /* 11/24：値上がりは「同じ子を同じ日に」だけ（前は誰か1体を上げると全員の値段が上がった） */ return Math.round((10 * m.lv + 3 * m.lv * m.lv) * (1 + 0.5 * T) / 10) * 10; };
monCard = (prev => function (id) { let h = prev(id); try { const m = S.mons.find(o => o.id === id); if (!m || N) return h; const c = tokCost27(m), ok = S.dp >= c;
  const line = `<div class="tok27"><button data-a="tok27" data-v="${m.id}" ${ok ? "" : "disabled"}>🔥 💎で特訓：Lv${m.lv}→${m.lv + 1}（💎${fmt8(c)}）</button><span class="hint">同じ子を同じ日に続けると値段が上がる（ほかの子は上がらない）。勇者に追いつくための💎の使いみち</span></div>`;
  const i = h.indexOf('<div class="xp"'); if (i < 0) return h + line; const j = h.indexOf("</div>", i) + 6; return h.slice(0, j) + line + h.slice(j); } catch (e) { return h; } })(monCard);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="tok27"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault(); if (performance.now() - (window.__tok27t || 0) < 700) return; window.__tok27t = performance.now();   /* 連打で2Lv上がらないように */
  const m = S.mons.find(o => o.id === +b.dataset.v); if (!m || N) return; const c = tokCost27(m); if (S.dp < c) { toast("💎が足りない"); return; }
  S.dp -= c; if (!(S.tok27 && S.tok27.day === S.day && S.tok27.by)) S.tok27 = { day: S.day, n: 0, by: {} }; S.tok27.n++; S.tok27.by[m.id] = (S.tok27.by[m.id] || 0) + 1;
  const rep = newRep9(); gainXp9(S, m, Math.max(1, expNext5(m) - (m.exp || 0)), rep); sfx16 && sfx16("lvup"); toast(`🔥 ${m.nick} が Lv${m.lv} になった`);
  try { dng23 = { key: "", v: null }; } catch (e) {}
  save(); const id = m.id; if (rep.evos.length) { modal = null; rep.evos.forEach(e => queue.push({ k: "evo", ...e })); if (!stage) nextStage(); else render(); } else { modal = () => monCard(id); render(); } }, true);
// ================= 寝床は「休む部屋」として別に（稼ぐ部屋に寝床がセットで付いていて分かりにくかった） =================
POL13.rest = { icon: "💤", name: "休む", text: "けがをした子が寝床で休む部屋。ひと晩で治る。元気な子は入れない（おまかせでも入れない）" };
TPL13.earn.facs = ["mine"];
TPL13.rest = { name: "💤 休む部屋", facs: ["bed"], pol: "rest" };
{ const _d = digTpl13; digTpl13 = function (S2, k, corr) { const i = _d.apply(this, arguments);
  try { if (i !== false && i != null && k === "rest") { const r = S2.path[i]; r.fac = "none"; r.facs = ["bed"]; r.flv = r.flv || {}; r.flv.bed = Math.max(r.flv.bed || 1, 3); r.pol = "rest"; } } catch (e) {} return i; }; }
const restRooms27 = S2 => S2.path.map((r, i) => r && r.kind === "den" && hasFac12(r, "bed") && (r.pol === "rest" || facsOf12(r).length === 1) ? i : -1).filter(i => i >= 0);
const freeBeds27 = (S2, i) => bedCap21(S2.path[i]) - S2.mons.filter(m => m.home === i && (m.rest || 0) > 0).length;
// 襲撃のあと：けがをした子（📌固定以外）を休む部屋の寝床へ。治ったら次の朝、元の部屋へもどる
function toBed27(S2) { const R = restRooms27(S2); if (!R.length) return [];
  const moved = []; S2.mons.filter(m => (m.rest || 0) > 0 && !m.job && m.home != null && !R.includes(m.home)).sort((a, b) => (b.rest || 0) - (a.rest || 0) || b.lv - a.lv).forEach(m => {
    const i = R.find(i => freeBeds27(S2, i) > 0); if (i == null) return; m.back27 = m.home; m.home = i; m.job19 = null; m.job19h = i; moved.push(m); });
  return moved; }
function fromBed27(S2) { const back = []; S2.mons.filter(m => m.back27 != null && !(m.rest > 0)).forEach(m => { const j = m.back27; delete m.back27;
  if (S2.path[j] && S2.path[j].kind === "den" && ok31(S2, j, m)) { m.home = j; m.job19h = j; back.push(m); } else m.home = null; }); return back; }
{ const _er = endRaid; endRaid = function () { const r = _er.apply(this, arguments); try { const mv = toBed27(S); if (mv.length) { save(); setTimeout(() => toast(`💤 ${mv.map(m => m.nick).join("・")} を休む部屋の寝床へ`), 1200); } } catch (e) {} return r; }; }
{ const _cd = closeDay; closeDay = function () { const r = _cd.apply(this, arguments); try { const b = fromBed27(S); if (b.length) { save(); setTimeout(() => toast(`☀ 元気になった ${b.map(m => m.nick).join("・")} がもとの部屋へ`), 900); } } catch (e) {} return r; }; }
// おまかせ：けが人は先に休む部屋へ（寝床の数まで）。元気な子は休む部屋に入れない
autoAll19 = (prev => function (S2) { const R = restRooms27(S2); if (!R.length) return prev.apply(this, arguments);
  const tmp = []; S2.mons.filter(m => (m.rest || 0) > 0 && !m.job).sort((a, b) => (b.rest || 0) - (a.rest || 0) || b.lv - a.lv).forEach(m => { const i = R.includes(m.home) ? m.home : R.find(i => freeBeds27(S2, i) > 0); if (i == null) return; if (m.home !== i && m.back27 == null && m.home != null) m.back27 = m.home; m.home = i; m.job = "bed21"; tmp.push(m); });
  try { return prev.apply(this, arguments); } finally { tmp.forEach(m => { if (m.job === "bed21") m.job = null; }); } })(autoAll19);
// ================= スキルの書：書ごとに中身が決まっている（「📜 鉄壁の書」）。だれに読ませるかを選ぶ =================
// 前は「読む子によって覚えるものが変わる」作りで、初めての人にはわけがわからなかった
const bkList27 = S2 => { S2 = S2 || S; if (!S2.bk27) { S2.bk27 = []; for (let i = 0; i < (S2.books27 || 0); i++) { const k = pickSkill11("", {}); if (k) S2.bk27.push(k); } } S2.books27 = S2.bk27.length; return S2.bk27; };
{ const _oc = openChest19; openChest19 = function (S2, c) { if (!c || c.kind !== "skill") return _oc.apply(this, arguments);
  const k = pickSkill11("", {}) || Object.keys(SK11)[0]; bkList27(S2).push(k); S2.books27 = S2.bk27.length; S2.bookNew27 = 1;
  return { text: `📜 ${SK11[k].name}の書`, sub: `読ませた子が「${SK11[k].name}」を覚える。このあと、だれに読ませるか選べる`, sp: null, evos: [] }; }; }
const bkStar27 = m => { try { return skStar11(m); } catch (e) { return 1; } };
/* 書の一覧（forId があれば、その子に読ませる書を選ぶ） */
function bookListModal27(forId) { const B = bkList27(), m = forId != null ? S.mons.find(o => o.id === forId) : null, cnt = {}; B.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
  let h = `<h2>📜 スキルの書（${B.length}冊）</h2><div class="hint">書ごとに覚えるスキルが決まっている。${m ? `${esc(m.nick)} に読ませる書を選ぶ` : "書を選んで、読ませる子を決める"}</div>`;
  h += Object.keys(cnt).map(k => { const has = m && (m.sk || {})[k]; return `<button class="bkrow27" ${has ? "disabled" : ""} data-a="${m ? "bk27who" : "bk27sel"}" data-v="${m ? k + "|" + m.id : k}">${skChip10(k, m ? bkStar27(m) : 1)} ×${cnt[k]}<br><span class="hint">${skText11(k, m ? bkStar27(m) : 1)}${has ? "（もう持っている）" : ""}</span></button>`; }).join("") || `<div class="box">書を持っていない</div>`;
  return h + `<button data-a="${m ? "mcard27" : "close"}" ${m ? `data-v="${m.id}"` : ""} style="width:100%;margin-top:8px">${m ? "もどる" : "あとで（書は取っておく）"}</button>`; }
/* この書をだれに読ませる？ */
function bookWhoModal27(k) { const L = S.mons.slice().sort((a, b) => b.lv - a.lv);
  return `<h2>📜 ${SK11[k].name}の書</h2><div class="box">${skChip10(k, 1)}<div class="hint">${skText11(k, 1)}</div></div><div class="lab2">だれに読ませる？</div>` +
    L.map(m => { const has = (m.sk || {})[k], full = Object.keys(m.sk || {}).length >= 4; return `<button class="bkrow27" ${has ? "disabled" : ""} data-a="bk27who" data-v="${k}|${m.id}">${img(m.sp, m.evos, "sp", "width:34px !important;height:34px !important;flex:0 0 auto")}<span style="flex:1"><b>${esc(m.nick)}</b> <small>Lv${m.lv}　${Object.keys(m.sk || {}).map(x => SK11[x] ? SK11[x].name : "").join("・")}</small><br><small>${has ? "もう持っている" : full ? "スキルが4つ：1つ忘れて覚える" : `覚えられる（あと${4 - Object.keys(m.sk || {}).length}つ）`}</small></span></button>`; }).join("") +
    `<button data-a="bookpick27" style="width:100%;margin-top:8px">◀ 書の一覧へ</button>`; }
/* 読ませる前の確認（4つ埋まっていたら、忘れるものを選ぶ） */
function bookGoModal27(k, id) { const m = S.mons.find(o => o.id === id); if (!m) return `<button data-a="close">閉じる</button>`; const have = Object.keys(m.sk || {}), full = have.length >= 4, L = bkStar27(m);
  let h = `<h2>📜 ${esc(m.nick)} に読ませる</h2><div class="box">覚える：${skChip10(k, L)}<div class="hint">${skText11(k, L)}</div></div>`;
  if (!full) return h + `<div class="mixbtn18"><button data-a="bk27sel" data-v="${k}">やめる</button><button class="main" data-a="bk27go" data-v="${k}|${id}">📜 読ませる</button></div>`;
  return h + `<div class="lab2">スキルは4つまで。かわりに忘れるのは？</div>` + have.map(x => `<button class="bkrow27" data-a="bk27go" data-v="${k}|${id}|${x}">✖ ${skChip10(x, L)}<span class="hint">　${skText11(x, L)}</span></button>`).join("") + `<button data-a="bk27sel" data-v="${k}" style="width:100%;margin-top:8px">やめる</button>`; }
monCard = (prev => function (id) { let h = prev(id); try { const m = S.mons.find(o => o.id === id); if (!m || N || !(bkList27().length > 0)) return h;
  const line = `<div class="tok27"><button data-a="bk27for" data-v="${m.id}" style="background:#24304a;border-color:#6a8ad0;color:#cfe0ff">📜 スキルの書を読ませる（${S.bk27.length}冊）</button></div>`;
  const i = h.indexOf('<div class="tok27"'); if (i >= 0) return h.slice(0, i) + line + h.slice(i); const j = h.indexOf('<div class="xp"'); if (j < 0) return h + line; const e = h.indexOf("</div>", j) + 6; return h.slice(0, e) + line + h.slice(e); } catch (e) { return h; } })(monCard);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="bookpick27"],[data-a="bk27sel"],[data-a="bk27who"],[data-a="bk27go"],[data-a="bk27for"],[data-a="mcard27"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault();
  const a = b.dataset.a, v = String(b.dataset.v || ""); S.bookNew27 = 0;
  if (a === "bookpick27") { modal = () => bookListModal27(); render(); return; }
  if (a === "mcard27") { modal = () => monCard(+v); render(); return; }
  if (a === "bk27for") { modal = () => bookListModal27(+v); render(); return; }
  if (a === "bk27sel") { modal = () => bookWhoModal27(v); render(); return; }
  const [k, id0, forget] = v.split("|"), id = +id0, m = S.mons.find(o => o.id === id); if (!m || !SK11[k]) return;
  if (a === "bk27who") { modal = () => bookGoModal27(k, id); render(); return; }
  const B = bkList27(), bi = B.indexOf(k); if (bi < 0 || (m.sk || {})[k]) return; m.sk = m.sk || {};
  if (Object.keys(m.sk).length >= 4) { if (!forget || !m.sk[forget]) return; delete m.sk[forget]; }
  m.sk[k] = 1; B.splice(bi, 1); S.books27 = B.length; try { dng23 = { key: "", v: null }; } catch (e) {}
  save(); try { sfx16("lvup"); } catch (e) {} toast(`📜 ${m.nick} が「${SK11[k].name}」を覚えた${forget && SK11[forget] ? `（「${SK11[forget].name}」を忘れた）` : ""}`); modal = B.length ? () => bookListModal27() : null; render(); }, true);
// ================= おまかせ（試算で一番よい並びを探す） =================
// 点数はすべて💎に換算して足す：
//   稼ぎ＝次の襲撃までの日数 ×（1日に掘れる💎 ＋ 1日に上がるLv × そのLvを特訓で買う値段）
//   守り＝次の襲撃を試した平均で「主が倒れる確率×(4000＋いまの💎)＋主の体力の減り（1体力＝💎1で回復）＋倒れる魔物×60＋逃げられる勇者×(30＋💎の5%)＋盗まれる💎」
//   点数＝稼ぎ − 守りの損
// 今までのおまかせの並びを出発点に、「空いている部屋へ移す」「2体を入れかえる」を全部ためして、点数が上がる手を順に採る
const lvPrice27 = lv => 10 * lv + 3 * lv * lv;
function econ27() { const S0 = S, R0 = Math.random, U0 = UID5; let out = { dp: 0, lv: 0, val: 0 };
  try { S = JSON.parse(JSON.stringify(S0)); S.sim23 = 1; Math.random = rng23(777 + (S.day || 0)); const before = new Map(S.mons.map(m => [m.id, m.lv + (m.exp || 0) / Math.max(1, expNext5(m))]));
    const rep = newRep9(); dayJobs9(S, rep); out.dp = (rep.dp || 0) - (rep.base || 0);
    S.mons.forEach(m => { const b = before.get(m.id), a = m.lv + (m.exp || 0) / Math.max(1, expNext5(m)), g = Math.max(0, a - b); out.lv += g; out.val += g * lvPrice27(Math.floor(b)); });
  } catch (e) { console.error(e); } finally { S = S0; Math.random = R0; UID5 = U0; }
  return out; }
/* score27G：score27 を区切って回す形（エージェントL 11/29 夕）。nd：試算の朝に毎朝の並べ直しをしない。sl：区切りのミリ秒 */
const SL27 = 25;
function* score27G(n, dd, nd, sl) { const d = dd || (yield* dngGen27({ morning: 1, n: n || 4, noDaily: nd, slice: sl || SL27 })); if (sl !== Infinity) yield; return score27(n, d || 0); }
function score27(n, dd) { const d = dd === 0 ? null : dd || dngRun27({ morning: 1, n: n || 4 }), e = econ27(), H = Math.max(1, (daysToRaid9(S) ?? 2) + 1);
  if (!d) return { total: H * (e.dp + e.val), d: null, e, H };
  const loss = d.downs / d.n * (4000 + S.dp) + d.lossHP + d.md * 60 + d.esc * (30 + 0.05 * S.dp) + d.stolen;
  /* 守る部屋と入口を空にする並びは選ばない（試算で勇者が来なくても、警告と食い違って怖い） */
  const guardEmpty = S.path.reduce((n, r, i) => n + (r && r.kind === "den" && (i === 0 || (typeof purpose19 === "function" && purpose19(S, i) === "guard")) && !S.mons.some(m => m.home === i && !(m.rest > 0)) ? 1 : 0), 0);
  return { total: H * (e.dp + e.val) - loss, loss, d, e, H, guardEmpty }; }
/* 探す手順（1回試すごとに一息つける形）。押したときにその場で回すのにも、先回りで少しずつ回すのにも使う */
function* optSteps27(out) { const dens = S.path.map((r, i) => r && r.kind === "den" && r.pol !== "rest" && !(hasFac12(r, "bed") && facsOf12(r).length === 1) ? i : -1).filter(i => i >= 0);
  const mov = () => S.mons.filter(m => !m.job && !(m.rest > 0) && (m.home == null || dens.includes(m.home)));
  const fit = (m, i) => ok31(S, i, m);   /* 11/29 エージェントM：空きは頭数でなくコスト（その子が入るか） */
  /* 同じ並びは二度計算しない。探すあいだは試す夜を3回に減らし、最後のくらべだけ6回 */
  const memo = new Map(), key = () => S.mons.map(m => m.home + ":" + (m.job19 || "")).join(",") + "|" + S.path.map(r => r && r.pol || "").join(",");
  /* 11/29 夕 エージェントL：試算は区切って回す（score27G）。夜は1回（層134で夜3回だと押したあと何秒も固まった）。試した並びは acc27 で覚え、持ち時間で止めてもそこまでの一番を出す */
  const sc3 = function* () { const k = key(); if (memo.has(k)) return memo.get(k); dng23 = { key: "", v: null }; const v = acc27(yield* score27G(1, null, 1)); memo.set(k, v); out.evals++; return v; };
  out.evals = 0; out.rounds = 0; let cur = yield* sc3(); yield;
  /* 形ごと変える出発点（shapes27。エージェントL）：子が少ないときも、1体ずつの手では届かない形を先に試す（夜1回ずつ） */
  { const sv = S.mons.map(m => [m, m.home, m.job19, m.job19h]), back = () => sv.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); let best = null;
    for (const [nm, f] of shapes27(S, dens)) { back(); let ok = false; try { ok = f(); } catch (e) {} if (!ok) continue; const v = yield* sc3(); if (v.total > (best ? best.v.total : cur.total) + 5) best = { v, nm, pl: S.mons.map(m => [m, m.home, m.job19, m.job19h]) }; yield; }
    back(); if (best) { best.pl.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); cur = best.v; out.shape = best.nm; } }
  while (out.rounds < 8) { out.rounds++; let best = null; const M = mov(), C = [];
    for (const m of M) for (const i of dens) { if (m.home === i || !fit(m, i)) continue; const h0 = m.home, j0 = m.job19, jh0 = m.job19h; C.push([() => { m.home = i; m.job19 = null; m.job19h = i; }, () => { m.home = h0; m.job19 = j0; m.job19h = jh0; }]); }
    for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) { const x = M[a], y = M[b]; if (x.home === y.home || !swapOk31(S, x, y)) continue; const hx = x.home, hy = y.home, xj = [x.job19, x.job19h], yj = [y.job19, y.job19h]; C.push([() => { x.home = hy; y.home = hx; x.job19 = y.job19 = null; x.job19h = hy; y.job19h = hx; }, () => { x.home = hx; y.home = hy; [x.job19, x.job19h] = xj; [y.job19, y.job19h] = yj; }]); }
    for (const [ap, un] of C) { ap(); let sc; try { sc = yield* sc3(); } finally { un(); } if (sc.total > (best ? best.sc.total : cur.total) + 5) best = { sc, ap }; yield; }
    if (!best) break; best.ap(); cur = best.sc; }
  out.cur = cur; }
/* ---------- 子が多いとき（後半）の探し方（エージェントH 11/29） ----------
   上の optSteps27 は「空いた部屋へ移す・2体を入れかえる」を全部ためす。子が30体前後になると1周の候補が700通りをこえ、
   1回の試算（夜3回）も0.3〜0.5秒かかるので、持ち時間のうちに1通りも終わらず「動かして試せる並びがなかった」で何もしなかった（後半のセーブで全部）。
   そこで候補を、試算せずに見積もれる2つのものさしで先にしぼり、1周14通りまでだけ本当に試す：
     ・稼ぎの見積もり：その子がその部屋で1日に掘る💎・もらう経験（jobGain9。部屋の画面の「💎+○/日」と同じ式）を、score27 と同じく💎に換算
     ・守りの見積もり：勇者が来る部屋（前の試算で勇者が届いた深さまで）にいる強さ（power13）の増え減り。戦いおまかせ（ui30）と同じ考え
   稼ぎの良い手7つ（守りを減らさないものを先に）と、守りの良い手7つを試す。試算は夜1回（並びが同じなら毎回同じ結果になる種なので、少ない回数でもくらべられる）。
   最後のくらべ（前と後の夜6回・keep27）は今までどおり。出発点は「いまの並び」と「方針どおりに並べ直した並び」を1回ずつ試して良いほうから */
/* ---------- 形ごとの並べ方（エージェントL 11/29）。おまかせ・戦いおまかせの出発点の候補 ----------
   本当の夜（rt30）でくらべると、良い形は勇者の強さしだいで逆になる（late30 の15日目2つ）：
     ・入口で止められる強さ → 入口に戦う子を集める（「前」）
     ・入口で止めきれない強さ → 入口は通して、主の手前で囲む（「通す」。本人の「入口に戦う子0」の形）
   1体ずつ動かす探し方では、形ごと変わる手（5体まとめて奥へ）は1手目で点が下がるので見つからなかった。そこで形をまるごと作って試す。返り値：並びが変わったか */
function shapes27(S2, dens) { const mv = m => !m.job && !(m.rest > 0), P = m => power13(m), inR = i => S2.mons.filter(m => m.home === i), fit = (m, i) => ok31(S2, i, m), put = (m, i) => { m.home = i; m.job19 = null; m.job19h = i; };   /* 11/29 エージェントM：入るかはコストで */
  const mine = m => m.job19 === "mine", D = dens.filter(i => i > 0).sort((a, b) => b - a);
  return [
    ["通す", () => { let n = 0; inR(0).filter(m => mv(m) && !mine(m)).sort((a, b) => P(b) - P(a)).forEach(m => { const i = D.find(i => fit(m, i)); if (i == null) return; put(m, i); n++; }); return n > 0; }],
    ["前", () => { let n = 0, g = 0; while (g++ < 12) { const w = inR(0).filter(m => mv(m) && !mine(m)).sort((a, b) => P(a) - P(b))[0], s = S2.mons.filter(m => mv(m) && m.home !== 0 && (m.home == null || dens.includes(m.home)) && m.job19 !== "teach").sort((a, b) => P(b) - P(a))[0];
      if (!s) break; if (fit(s, 0)) { put(s, 0); n++; continue; } if (!w || P(s) <= P(w) * 1.05 || !swapOk31(S2, s, w)) break; const h = s.home; put(s, 0); put(w, h); n++; } return n > 0; }],
    ["主の手前", () => { const T = D[0]; if (T == null) return false; let n = 0, g = 0; while (g++ < 12) { const w = inR(T).filter(mv).sort((a, b) => P(a) - P(b))[0], s = S2.mons.filter(m => mv(m) && m.home !== T && (m.home == null || dens.includes(m.home)) && !mine(m) && m.job19 !== "teach").sort((a, b) => P(b) - P(a))[0];
      if (!s) break; if (fit(s, T)) { put(s, T); n++; continue; } if (!w || P(s) <= P(w) * 1.05 || !swapOk31(S2, s, w)) break; const h = s.home; put(s, T); put(w, h); n++; } return n > 0; }]]; }
const BIG27 = S2 => { const n = S2.mons.filter(m => !m.job && !(m.rest > 0)).length; return n * (n - 1) / 2 > 36; };   /* 動かせる子が9体より多いと、全部ためす探し方は持ち時間に入らない */
/* 試算の朝に「毎朝並べ直す」で並びが上書きされないように（上書きされると、どの並びも同じ結果になってくらべられない。戦いおまかせと同じ） */
const noDaily27 = f => { const C = afc19(S), dl = C.daily; C.daily = false; try { return f(); } finally { C.daily = dl; } };
/* 試した並びのうち一番良かったもの（エージェントL 11/29 夕）。持ち時間で探すのを途中で止めても、そこまでの一番を出す。
   REC27 は探す人（先回り PRE27）が置く。sc0：最初に試した並び（＝押す前の並び、夜1回・同じ種なので、あとの並びとそのままくらべられる） */
let REC27 = null;
const plSnap27 = () => ({ m: S.mons.map(m => [m.id, m.home, m.job, m.job19, m.job19h]), p: S.path.map(r => r && r.pol) });
const plLoad27 = sn => { const M = new Map(sn.m.map(v => [v[0], v])); S.mons.forEach(m => { const v = M.get(m.id); if (v) [, m.home, m.job, m.job19, m.job19h] = v; }); S.path.forEach((r, i) => { if (r) r.pol = sn.p[i]; }); };
const acc27 = sc => { const R = REC27; if (!R || !sc) return sc; if (!R.sc0) { R.sc0 = sc; R.p0 = plSnap27(); } if (!R.bs || sc.total > R.bs.total) { R.bs = sc; R.bp = plSnap27(); } return sc; };
function* optFast27(out, start) { const dens = S.path.map((r, i) => r && r.kind === "den" && r.pol !== "rest" && !(hasFac12(r, "bed") && facsOf12(r).length === 1) ? i : -1).filter(i => i >= 0);
  const mov = () => S.mons.filter(m => !m.job && !(m.rest > 0) && (m.home == null || dens.includes(m.home)));
  const inR = i => S.mons.filter(m => m.home === i), fit = (m, i) => ok31(S, i, m), P = m => power13(m), H = Math.max(1, (daysToRaid9(S) ?? 2) + 1);   /* 11/29 エージェントM：空きはコストで */
  const ev = (m, i) => { if (i == null) return 0; try { const g = jobGain9(S, m, i) || {}; return (g.dp || 0) + (g.xp ? g.xp / Math.max(1, expNext5(m)) * lvPrice27(Math.floor(m.lv)) : 0); } catch (e) { return 0; } };
  const memo = new Map(), key = () => S.mons.map(m => m.home + ":" + (m.job19 || "")).join(",") + "|" + S.path.map(r => r && r.pol || "").join(",");
  const sc2 = function* () { const k = key(); if (memo.has(k)) return memo.get(k); dng23 = { key: "", v: null }; const v = acc27(yield* score27G(1, null, 1)); memo.set(k, v); out.evals++; return v; };   /* 探すあいだは夜1回（後半は夜1回で0.1〜0.5秒。2回だと持ち時間に5〜8通りしか試せなかった。勇者の顔ぶれは並びによらず同じ種なので、くらべる役には立つ）。11/29 夕：区切って回す（エージェントL） */
  out.evals = 0; out.rounds = 0; out.cand = 0; let cur = yield* sc2(); yield;
  /* 形ごと変える出発点（shapes27）：1体ずつの手では、たとえば「入口の戦う子5体を奥へ」は1手目で点が下がるので見つからなかった（エージェントL）。
     11/29 夕：持ち時間3秒では数通りしか試せないので、いちばん効く形を「方針どおりに並べ直す」より先に試す */
  { const sv = S.mons.map(m => [m, m.home, m.job19, m.job19h]), back = () => sv.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); let best = null;
    for (const [nm, f] of shapes27(S, dens)) { back(); let ok = false; try { ok = f(); } catch (e) {} if (!ok) continue; const v = yield* sc2(); if (v.total > (best ? best.v.total : cur.total) + 5) best = { v, nm, pl: S.mons.map(m => [m, m.home, m.job19, m.job19h]) }; yield; }   /* 形も夜1回（11/29 夕：夜3回×形3つ＋前後で、層134は押したあと固まった） */
    back(); if (best) { best.pl.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); cur = best.v; out.shape = best.nm; } }
  if (start) { const sv = S.mons.map(m => [m, m.home, m.job, m.job19, m.job19h]), sp = S.path.map(r => r && r.pol); start(); const v = yield* sc2();
    if (v.total > cur.total + 5) { cur = v; out.start = 1; } else { sv.forEach(([m, h, j, j9, jh]) => { m.home = h; m.job = j; m.job19 = j9; m.job19h = jh; }); S.path.forEach((r, i) => { if (r) r.pol = sp[i]; }); } yield; }
  while (out.rounds < 4) { out.rounds++;
    const M = mov(), deep = cur.d ? Math.ceil(cur.d.deep) : 99, hot = new Set(dens.filter(i => i <= deep)), E = new Map(M.map(m => [m, new Map(dens.map(i => [i, ev(m, i)]))])), e = (m, i) => i == null ? 0 : (E.get(m).has(i) ? E.get(m).get(i) : ev(m, i)), pw = (m, i) => hot.has(i) ? P(m) : 0, C = [];
    for (const m of M) for (const i of dens) { if (m.home === i || !fit(m, i)) continue; C.push({ ge: H * (e(m, i) - e(m, m.home)), gd: pw(m, i) - pw(m, m.home), m, i }); }
    for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) { const x = M[a], y = M[b]; if (x.home === y.home || !swapOk31(S, x, y)) continue;
      C.push({ ge: H * (e(x, y.home) + e(y, x.home) - e(x, x.home) - e(y, y.home)), gd: pw(x, y.home) + pw(y, x.home) - pw(x, x.home) - pw(y, y.home), m: x, i: y.home, w: y }); }
    /* 勇者が来る部屋どうしで、奥の強い子と手前の弱い子の入れかえ（入口で数を減らす。戦いおまかせで効いた手）は、守りの見積もりに差が出ないので少し上げる */
    C.forEach(c => { if (c.w && hot.has(c.m.home) && hot.has(c.i) && c.i < c.m.home && P(c.m) > P(c.w) * 1.15) c.gd += (P(c.m) - P(c.w)) * 0.8; });
    out.cand = C.length; const PE = [], has = c => PE.includes(c);
    C.filter(c => c.ge > 0 && c.gd >= 0).sort((a, b) => b.ge - a.ge).slice(0, 4).forEach(c => PE.push(c));
    C.filter(c => c.ge > 0 && !has(c)).sort((a, b) => b.ge - a.ge).slice(0, 7 - PE.length).forEach(c => PE.push(c));
    const PD = C.filter(c => c.gd > 0 && !has(c)).sort((a, b) => (b.gd + b.ge * 0.01) - (a.gd + a.ge * 0.01)).slice(0, 14 - PE.length);
    /* 稼ぎの手と守りの手を交互に試す。守りの損が大きい（稼ぎの3割より大きい）ときは守りの手から。
       持ち時間で数通りしか試せない重いセーブでも、両方を見られるように（前は稼ぎの手7つで時間切れになり、守りの手を1つも試さなかった） */
    const dFirst = (cur.loss || 0) > 0.3 * Math.abs(cur.total + (cur.loss || 0)), pick = [];
    for (let k = 0; k < Math.max(PE.length, PD.length); k++) (dFirst ? [PD[k], PE[k]] : [PE[k], PD[k]]).forEach(c => { if (c) pick.push(c); });
    let best = null;
    for (const c of pick) { const h0 = [c.m.home, c.m.job19, c.m.job19h], w0 = c.w && [c.w.home, c.w.job19, c.w.job19h]; const put = (m, i) => { m.home = i; m.job19 = null; m.job19h = i; };
      put(c.m, c.i); if (c.w) put(c.w, h0[0]); let sc; try { sc = yield* sc2(); } finally { [c.m.home, c.m.job19, c.m.job19h] = h0; if (c.w) [c.w.home, c.w.job19, c.w.job19h] = w0; }
      if (sc.total > (best ? best.sc.total : cur.total) + 5) best = { sc, c }; yield; }
    if (!best) break; const c = best.c, h = c.m.home; c.m.home = c.i; c.m.job19 = null; c.m.job19h = c.i; if (c.w) { c.w.home = h; c.w.job19 = null; c.w.job19h = h; } cur = best.sc; out.moves = (out.moves || 0) + 1; }
  out.cur = cur; }
/* 2つの出発点から探して良いほうを採る：①いまの並び ②方針どおりに並べ直した並び（片方だけだと、出発点しだいで見落としがあった）。点がほぼ同じなら守りの損が少ないほう */
function* optMulti27(out) { const snap = () => ({ m: S.mons.map(m => [m.id, m.home, m.job, m.job19, m.job19h]), p: S.path.map(r => r && r.pol) }), load = sn => { const M = new Map(sn.m.map(v => [v[0], v])); S.mons.forEach(m => { const v = M.get(m.id); if (v) [, m.home, m.job, m.job19, m.job19h] = v; }); S.path.forEach((r, i) => { if (r) r.pol = sn.p[i]; }); dng23 = { key: "", v: null }; };
  if (BIG27(S)) { out.fast = 1; yield* optFast27(out, () => autoAll19(S)); S.mons.forEach(m => { if (m.home != null && !m.job) m.job19h = m.home; }); dng23 = { key: "", v: null }; out.best = out.cur; return; }   /* 子が多いとき：しぼった探し方（上） */
  const base = snap(), res = []; out.evals = 0;
  for (const start of [0, 1]) { load(base); if (start) autoAll19(S); const o = {}; yield* optSteps27(o); out.evals += o.evals || 0; S.mons.forEach(m => { if (m.home != null && !m.job) m.job19h = m.home; }); dng23 = { key: "", v: null }; const sc = o.cur; res.push({ sc, sn: snap() }); yield; }   /* 11/29 夕：くらべ直し（夜6回）をやめ、探したときの夜1回の点で（同じ種なのでそのままくらべられる。押したあと固まらないように） */
  res.sort((a, b) => Math.abs(a.sc.total - b.sc.total) <= Math.max(10, Math.abs(a.sc.total) * 0.01) ? (a.sc.loss || 0) - (b.sc.loss || 0) : b.sc.total - a.sc.total);
  load(res[0].sn); out.best = res[0].sc; }
function optimize27(budget) { const t0 = performance.now(), out = {}, g = optSteps27(out); while (!g.next().done) if (performance.now() - t0 > budget) break;
  S.mons.forEach(m => { if (m.home != null && !m.job) m.job19h = m.home; }); dng23 = { key: "", v: null };
  return { evals: out.evals, rounds: out.rounds, ms: Math.round(performance.now() - t0) }; }
/* はっきり良くなり、予報も悪くならないときだけ並びを変える（押すたびに変わらないように） */
const keep27 = (a, b) => !(((typeof daysToRaid9 === "function" ? daysToRaid9(S) : 9) ?? 9) <= 2 && a.loss != null && b.loss != null && b.loss > a.loss * 1.02 + 20) /* 襲撃が近いのに守りを弱める並びは選ばない */ && b.total > a.total + Math.max(20, Math.abs(a.total) * 0.03) && !(a.d && b.d && b.d.lv > a.d.lv) && !(a.e && b.e && a.e.dp > 10 && b.e.dp < a.e.dp * 0.5 && !(a.d && b.d && b.d.lv < a.d.lv));   /* 予報が良くならないのに稼ぎを半分以下にする並びは選ばない */
/* 先回りの試算：ふだんの画面のすきまに、写しのデータで少しずつ探しておく。押したときに答えが出ていれば待たずに見せる */
const PRE27 = { key: null, done: false };
const key27 = () => JSON.stringify([S.day, S.dp > 0, S.lord && S.lord.lv, S.lord && S.lord.hp, S.mons.map(m => [m.id, m.sp, m.evos, m.lv, m.home, m.job, m.job19, m.rest, m.hp]), S.path.map(r => r && [r.kind, r.fac, r.facs, r.pol, r.flv])]);
/* 子が多いとき（BIG27）は1回の試算が0.2〜0.8秒かかり、50msごとの先回りが毎回それだけ画面を止めていた（後半は育成の画面がずっとカクカク）。
   そこで重いときは、指が1.5秒はなれているあいだだけ、1回に1歩だけ進める（押したときは fg を立てて、持ち時間いっぱい回す）（エージェントH 11/29） */
let touch27 = 0; ["pointerdown", "touchstart", "keydown", "wheel"].forEach(t => addEventListener(t, () => { touch27 = performance.now(); }, { capture: true, passive: true }));
function preStep27(slice, fg) { try {
  if (!S || N || S.ended) return;
  const k = key27(); if (PRE27.key !== k) { Object.assign(PRE27, { key: k, done: false, clone: JSON.parse(JSON.stringify(S)), phase: 0, out: {}, gen: null, big: BIG27(S), t0: performance.now(), rec: null, cg: null, conf: null, work: 0 }); }
  if (PRE27.done) return;
  if (PRE27.big && !fg) { if (performance.now() - touch27 < 1000 || performance.now() - (PRE27.last || 0) < 100) return; slice = 1; }   /* 11/29 夕：試算が区切れる（1歩25ms前後）ようになったので、指がはなれて1秒たてば0.1秒ごとに1歩（前は0.3秒ごと：1歩が0.2〜0.8秒かかっていたため）。押す前に答えが出ていれば、押してすぐ結果が出る */
  PRE27.last = performance.now();
  /* 裏の先回りにも持ち時間（エージェントT 11/29夜）：押したとき（fg）は3〜6秒で仕上げるのに、裏は終わりがなく、後半（late30 #13・38体）は
     育成の画面の「試算中…」が3分以上消えなかった（46通り×夜1回を1歩ずつ）。使った計算時間（work）が押したときの持ち時間をこえたら、試したなかの一番で仕上げる */
  if (!fg && (PRE27.phase === 1 || PRE27.phase === 3)) { const R = PRE27.rec || {}, w = PRE27.work || 0, ev = (PRE27.out && PRE27.out.evals) || 0;
    if ((w > AUTO27.hard && R.sc0 && (R.bs !== R.sc0 || ev >= 4)) || w > AUTO27.hard * 2.5) PRE27.phase = 2; }
  const real = S, d0 = dng23, sv = save, t0 = performance.now(); S = PRE27.clone; save = () => {};
  try {
    /* 11/29 夕 エージェントL：前（sc0）と後（sc1）も、探すときと同じ夜1回の点で（前は夜6回ずつを一気に回し、層134では押したあと何秒も固まった）。
       試算は区切って回るので、1回の preStep27 は slice ミリ秒＋1区切り（25ms）ほどで返る */
    if (PRE27.phase === 0) { PRE27.rec = {}; PRE27.gen = optMulti27(PRE27.out); PRE27.phase = 1; }
    else if (PRE27.phase === 1) { REC27 = PRE27.rec; try { do { if (PRE27.gen.next().done) { PRE27.phase = fg ? 2 : 3; break; } } while (performance.now() - t0 < slice); } finally { REC27 = null; } }   /* 少なくとも1歩は進める */
    /* phase 3：押される前（裏で先回り）に探し終わったときだけ、前と後を夜3回でたしかめなおす（夜1回の点だけだと「主が倒れる／倒れない」の1回でゆれる）。
       押されて急いでいるとき（fg）は、たしかめずに夜1回の点で仕上げる */
    else if (PRE27.phase === 3) { const R = PRE27.rec || {}; if (!R.bp || !R.p0 || R.bs === R.sc0) PRE27.phase = 2; else {
      if (!PRE27.cg) PRE27.cg = (function* () { plLoad27(R.p0); const a = yield* score27G(3, null, 1); plLoad27(R.bp); const b = yield* score27G(3, null, 1); return [a, b]; })();
      do { const r = PRE27.cg.next(); if (r.done) { PRE27.conf = r.value; PRE27.phase = 2; break; } } while (performance.now() - t0 < slice); } }
    else { try { if (PRE27.gen) PRE27.gen.return(); } catch (e) {} PRE27.gen = null; try { if (PRE27.cg) PRE27.cg.return(); } catch (e) {} PRE27.cg = null;   /* 持ち時間で止めたときは、探しかけの並びを捨てて、試したなかの一番を置く */
      const R = PRE27.rec || {}; if (R.bp) plLoad27(R.bp); S.mons.forEach(m => { if (m.home != null && !m.job) m.job19h = m.home; }); dng23 = { key: "", v: null };
      PRE27.sc0 = R.sc0 || null; PRE27.sc1 = R.bs || R.sc0 || null; if (PRE27.conf && PRE27.conf[0] && PRE27.conf[1]) { PRE27.sc0 = PRE27.conf[0]; PRE27.sc1 = PRE27.conf[1]; }   /* たしかめなおした点があればそれで */
      PRE27.res = PRE27.sc0 ? { m: new Map(S.mons.map(m => [m.id, [m.home, m.job, m.job19, m.job19h]])), p: S.path.map(r => r && r.pol) } : null; PRE27.keep = !!(PRE27.sc0 && keep27(PRE27.sc0, PRE27.sc1)); PRE27.done = true; PRE27.fresh = 1; }
  } finally { S = real; dng23 = d0; save = sv; PRE27.work = (PRE27.work || 0) + (performance.now() - t0); }
} catch (e) { console.error(e); PRE27.done = true; PRE27.res = null; } }
setInterval(() => { if (typeof stage !== "undefined" && stage) return; preStep27(14); if (PRE27.fresh) { PRE27.fresh = 0; if (!modal && document.getElementById("pg20")) { CV.sig = ""; render(); } } }, 50);   /* 答えが出たら育成の画面の「○体が動く」を書きかえる */
/* 育成の画面の予告用：おまかせを押したら本当に動く子（先回りの答え）。まだなら null */
function plan27() { if (!(PRE27.done && PRE27.res && PRE27.key === key27())) return null; const p = {}; if (!PRE27.keep) return p; S.mons.forEach(m => { const v = PRE27.res.m.get(m.id); if (v && v[0] !== m.home) p[m.id] = v[0]; }); return p; }
/* 押したときに途中なら、そこから続けて仕上げる（はじめからやり直さない） */
function finishPre27(budget) { const t0 = performance.now(); while (!PRE27.done && performance.now() - t0 < budget) preStep27(budget, 1); return PRE27.done && !!PRE27.res; }
/* 押したときに答えがまだなら、画面を固めずに少しずつ回す（1回120msずつ。待つ画面は文字だけなので、こまかく区切るより計算に回す。40msだと半分しか計算に使えなかった）。
   持ち時間をこえたら、そこまでで見つかった並びで仕上げる（エージェントH 11/29） */
/* 11/29 夕 エージェントL（本人「おまかせ押すとすぐ反応しなくなる」）：
   ・1かたまりは40ms まで（試算も区切って回る）。かたまりのあいだに画面が動くので、ボタン・「やめる」が効く
   ・3秒たったら、試したなかの一番で仕上げる（1つも試し終わっていなければ、6秒まで待つ）。前は6秒＋「14通りまでは2.5倍＝15秒まで待つ」で、層134は固まって見えた
   ・「やめる」を押したら、探すのをやめて何も変えない */
const AUTO27 = { soft: 3000, hard: 6000 };
function finishPreAsync27(budget, done, W) { const T0 = performance.now(), hard = Math.min(budget || AUTO27.hard, AUTO27.hard), soft = Math.min(AUTO27.soft, hard);
  let my = null;
  const tick = () => { try { if (!S || N) { if (W) W.close(); modal = null; return render(); } if (W ? W.cancelled : (my && modal !== my)) return;   /* やめた・ほかの画面を開いた */
      const t0 = performance.now(); while (!PRE27.done && performance.now() - t0 < 40) preStep27(15, 1);
      if (!PRE27.done && (PRE27.phase === 1 || PRE27.phase === 3)) { const el = performance.now() - T0, R = PRE27.rec || {}; if ((el > soft && R.sc0 && (R.bs !== R.sc0 || ((PRE27.out && PRE27.out.evals) || 0) >= 4)) || el > hard) PRE27.phase = 2; }   /* 3秒：良い並びが1つでも見つかったか、今の並び＋形3つを試し終えていれば仕上げる。まだなら6秒まで */
      if (!PRE27.done) { const o = PRE27.out || {}, tx = `いろいろな並びで勇者と戦わせて、くらべています… ${o.evals || 0}通り`;
        if (W) W.set(tx); else { const el = document.querySelector(".box.pre27"); if (el && my && modal === my) el.textContent = tx; else { my = modal = () => `<h2>🪄 おまかせ</h2><div class="box pre27">${tx}</div><div class="mixbtn18"><button data-a="close">やめる</button></div>`; render(); } }   /* 札（W）があれば数だけ書きかえる。描き直しはしない */
        return setTimeout(tick, 0); }
      if (W ? W.cancelled : (my && modal !== my)) return;
    } catch (e) { console.error(e); } done(); };
  tick(); }
// 「おまかせ」ボタン：今までの並べ方 → 試算で詰める → 前と後をくらべて見せる
function smartAuto27() {
  const prevH = new Map(S.mons.map(m => [m.id, m.home])); S.undo13 = S.mons.map(m => [m.id, m.home, m.job]);
  /* 並びだけでなく、仕事の希望・部屋の方針もまとめて覚えておく（前は「悪くなったら戻す」で部屋だけ戻り、方針や仕事は変わったまま→全部の値が下がっていた） */
  const snap = { m: S.mons.map(m => [m, m.home, m.job, m.job19, m.job19h]), p: S.path.map(r => [r, r && r.pol]) }, restore = () => { snap.m.forEach(([m, h, j, j9, jh]) => { m.home = h; m.job = j; m.job19 = j9; m.job19h = jh; }); snap.p.forEach(([r, p]) => { if (r) r.pol = p; }); dng23 = { key: "", v: null }; };
  const dk0 = dng23;   /* 変えなかったときは予報を計算しなおさない（後半は予報1回が夜14回ぶんで、押したあと数秒止まっていた） */
  /* 11/30 エージェントL（Q：おまかせは「主の体力 残り約1割」、直後の戦いおまかせは同じ並びで「残り約8割」）：探す試算は夜1回で、主が倒れる／倒れないの1回で大きくゆれる。
     画面に出す「次の襲撃」「主の体力」は、押す前の並びなら画面の予報（夜8回）を使う。ふつう・戦いのどちらで押しても同じ数になる */
  const fc0 = dk0 && dk0.v && !dk0.v.stale27 && dk0.key === dngKey27() ? dk0.v : null;
  let sc0, sc1, r; const pre = PRE27.done && PRE27.res && PRE27.key === key27() ? PRE27 : null;
  if (pre) { sc0 = pre.sc0; sc1 = pre.sc1; r = pre.out; S.mons.forEach(m => { const v = pre.res.m.get(m.id); if (v) [m.home, m.job, m.job19, m.job19h] = v; }); S.path.forEach((rm, i) => { if (rm) rm.pol = pre.res.p[i]; }); dng23 = { key: "", v: null }; }   /* 先回りで出ていた答え：すぐ見せる */
  else { modal = () => `<h2>🪄 おまかせ</h2><div class="box">時間内に試し終わらなかったので、並びは変えなかった</div><div class="mixbtn18"><button class="main" data-a="close">OK</button></div>`; render(); return; }   /* 11/29 夕：ここで一気に探し直すと、また画面が固まる（前は2.5秒＋夜12回） */
  const keep = keep27(sc0, sc1);   /* 予報が悪くなる並びは選ばない */   /* はっきり良くなるときだけ変える（押すたびに並びが変わらないように） */
  if (!keep) { restore(); dng23 = dk0; } else { const b30 = S.bat30; window.__undo27 = () => { restore(); if (b30 === undefined) delete S.bat30; else S.bat30 = b30; }; S.bat30 = S.day;
    /* 予報は、いま試した夜6回（同じ種・並べ直しなし）をそのまま使う。後半は予報の計算（夜14回）だけで押したあと3〜7秒止まっていた。
       「つぎの襲撃」の目安は、結果を閉じて指がはなれているときに足す */
    dng23 = { key: "", v: null }; }   /* 予報は、画面の予報（danger23）が区切って計算しなおす（11/29 夕。前はここで夜1回の結果を予報にして、あとで「つぎの襲撃」の夜6回を一気に回していた）。この朝は「毎朝この方針で並べ直す」をしない（ui30 の nextDay が見る） */
  try { window.__auto27 = { evals: r.evals, rounds: r.rounds, fast: r.fast || 0, start: r.start || 0, cand: r.cand, moves: r.moves || 0, keep, loss0: Math.round(sc0.loss || 0), loss1: Math.round(sc1.loss || 0), tot0: Math.round(sc0.total), tot1: Math.round(sc1.total), ms: pre ? Math.round(performance.now() - (pre.t0 || 0)) : 0 }; } catch (e) {}
  const fin = keep ? sc1 : sc0, moved = S.mons.filter(m => prevH.get(m.id) !== m.home);
  const nm = i => i == null ? "控え" : roomTitle(S, i), lvTag = d => d ? `${DNG23[d.lv][0]}${DNG23[d.lv][1]}` : "—";
  const pinN = S.mons.filter(m => m.job && m.job !== "bed21").length, zzN = S.mons.filter(m => m.rest > 0).length;
  const D0 = fc0 || (sc0 && sc0.d), D1 = keep ? fin.d : D0;   /* 前：予報（夜8回）があればそれ。後：変えたときは探した試算、変えなければ前と同じ */
  modal = () => `<div class="bat30m"><h2>🪄 おまかせ</h2>${typeof window.why30 === "function" ? window.why30({ d: D1 }, keep, moved) : ""}<div class="hint">${(r.evals || 0) <= 1 ? `動かして試せる並びがなかった。${pinN ? `📌固定の子が${pinN}体（手で役目を決めた子は動かさない。外すと任せられる）` : ""}${zzN ? `${pinN ? "・" : ""}休み中が${zzN}体` : ""}${!pinN && !zzN ? "いまの並びより良くなる動かし方が見つからなかった" : ""}` : `守り（次の襲撃を試す）・稼ぎ・育ちを💎に換算して、${r.evals}通りの並びを試した`}</div>
    <div class="rs-grid bt30g"><div><small>次の襲撃</small><b>${lvTag(D0)} → ${lvTag(D1)}</b></div><div><small>💎/日（上の数字）</small><b>${(v => (v[0] < 0 ? "" : "+") + v[0] + " → " + (v[1] < 0 ? "" : "+") + v[1])((i1 => [Math.round(i1 - (fin.e.dp - sc0.e.dp)), Math.round(i1)])(income15(S)))}</b></div><div><small>育ち Lv/日</small><b>${sc0.e.lv.toFixed(1)} → ${fin.e.lv.toFixed(1)}</b></div><div><small>守りの損（💎）</small><b>${Math.round(sc0.loss || 0)} → ${Math.round(fin.loss || 0)}</b></div></div>
    ${moved.length ? `<div class="lab2">並べ替えた（${moved.length}体）<small>　気に入らなければ ↩ 戻す</small></div><div class="mv30">` + moved.map(m => `<div class="hint">${esc(m.nick)}：${esc(nm(prevH.get(m.id)))} → <b>${esc(nm(m.home))}</b></div>`).join("") + `</div>` : `<div class="box">いまの並びがいちばん${zzN || pinN ? `<br><small class="hint">${zzN ? `💤休み中の${zzN}体は動かさない（治れば並べ直せる）` : ""}${zzN && pinN ? "・" : ""}${pinN ? `📌固定の${pinN}体は動かさない` : ""}</small>` : ""}</div>`}
    ${fin.guardEmpty ? `<div class="hint">🛡 守る部屋は空のまま：ためした中では、手前の部屋に集めたほうが守りの損が少なかった（奥に少しだけ置くと、ひとりずつ倒されやすい）</div>` : ""}
    <div class="mixbtn18">${moved.length ? `<button data-a="undo13">↩ 戻す</button>` : ""}<button class="main" data-a="close">OK</button></div></div>`;
  CV.sig = ""; save(); render(); }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="af19go"],[data-a="rebal"]'); if (!b || !S || N) return; ev.stopImmediatePropagation(); ev.preventDefault();
  if (PRE27.done && PRE27.res && PRE27.key === key27()) { try { smartAuto27(); } catch (e) { console.error(e); modal = null; render(); } return; }
  /* 押した直後に軽い札を1枚だけ出してから描き直す（エージェントT 11/29夜：後半は描き直し（render）が重く、CPU4倍遅くで押してから2.7秒なにも出ず、2回押しそうだった） */
  /* 11/30 エージェントL：札は探し終わるまでそのまま（あいだで描き直さない。描き直しは結果を出すときの1回だけ）。探しているあいだは裏の予報を止める（BUSY27） */
  const W = wait27("🪄 おまかせ", "いろいろな並びで勇者と戦わせて、くらべています…"); BUSY27 = 1; const end = () => { BUSY27 = 0; W.close(); };
  setTimeout(() => { try { finishPreAsync27(window.__auto27budget || 6000, () => { end(); try { smartAuto27(); } catch (e) { console.error(e); modal = null; render(); } }, W); } catch (e) { console.error(e); end(); modal = null; render(); } }, 0);
  const watch = () => { if (!document.querySelector(".wait27")) { BUSY27 = 0; return; } setTimeout(watch, 300); }; setTimeout(watch, 300); }, true);   /* 札が消えたら（やめた・夜になった・出し終えた）裏の予報を再開 */

/* 「戻す」は仕事の希望・部屋の方針もまとめて戻す */
{ const _u = undo13; undo13 = function (S0) { if (window.__undo27) { window.__undo27(); window.__undo27 = null; return true; } return _u.apply(this, arguments); }; }

monsModal = (prev => function () { const h = prev(); if (!(bkList27().length > 0)) return h; return h.replace('<div class="pk">', `<div class="pk"><button class="bk27" data-a="bookpick27">📜 スキルの書 ${S.bk27.length}冊</button>`); })(monsModal);
/* 手に入れた直後：画面が落ち着いたら（ほかの表示が閉じたら）書の一覧を出す */
setInterval(() => { try { if (S && S.bookNew27 && !(typeof title !== "undefined" && title) && bkList27().length > 0 && !modal && !N && !(typeof stage !== "undefined" && stage) && !document.querySelector(".kk25ov,#fp26,.stage"))   /* タイトルの上には出さない（つづきからが押せなくなった） */ { S.bookNew27 = 0; modal = () => bookListModal27(); render(); } } catch (e) {} }, 700);

/* 最初の宝箱はスキルの書にする（13日遊んでも書に出会えなかった） */
{ const _rc = rollChest19; rollChest19 = function (S2) { const c = _rc.apply(this, arguments); try { if (S2 && !S2.bkFirst27 && !S2.sim23) { c.kind = "skill"; c.val = 1; } } catch (e) {} return c; }; }
{ const _oc2 = openChest19; openChest19 = function (S2, c) { try { if (c && c.kind === "skill" && S2) S2.bkFirst27 = 1; } catch (e) {} return _oc2.apply(this, arguments); }; }

/* ---------- 11/30 エージェントT2（Y2 のはじめての人の通し）：掘った部屋が空のまま ----------
   案内どおり第1層（⛏稼ぐ部屋）を掘っても、おまかせは「いまの並びがいちばん（9通り試した）」で誰も入れなかった。
   試算の点（keep27）は「はっきり良くなる」ときしか並びを変えない。入口の3体のうち1体を奥へ回すと、3日目の襲撃の守りの損が少し増えるので、
   稼ぎが増えても採られない。主の間に仮住まいの子は、そもそも動かす候補（optSteps27 の mov）に入っていない。
   そこで、おまかせの結果に「空いた部屋に入れる案」を出す（試算の並びは変えない。押したら入れる）：
     1) 主の間に仮住まいの子（大物でない）と控えの子 → 空いた部屋へ（入るだけ）
     2) それでも空なら、子が2体以上いる部屋から1体：⛏稼ぐ部屋には働く子（掘るのが得意）、🛡守る部屋には戦う子、📚育てる部屋にはLvの低い子
        入口の層は、戦う子が2体より少なくならないようにする（入口に戦う子0、の形にしない） */
function fillPlanT2(S0) { const out = []; try { if (!S0 || !S0.path || !S0.mons) return out; const li = lordIdx(S0);
  const resting = m => (m.rest || 0) > 0, movable = m => !m.job && !resting(m), fighter = m => MON[m.sp] && ["tank", "sword", "bow", "hex", "rove"].includes(MON[m.sp].role);
  const empty = S0.path.map((r, i) => r && r.kind === "den" && r.pol !== "rest" && !(hasFac12(r, "bed") && facsOf12(r).length === 1) && !S0.mons.some(m => m.home === i && !resting(m)) ? i : -1).filter(i => i >= 0);
  if (!empty.length) return out;
  const sv = S0.mons.map(m => [m, m.home]), mv = (m, to) => { out.push([m, m.home, to]); m.home = to; };
  try {
    const free = S0.mons.filter(m => movable(m) && (m.home == null || (m.home === li && !(typeof tooBig31 === "function" && tooBig31(S0, m))))).sort((a, b) => power13(b) - power13(a));
    for (const i of empty) for (const m of free.slice()) { if (m.home !== null && m.home !== li) continue; if (out.some(o => o[0] === m)) continue; if (ok31(S0, i, m)) mv(m, i); }
    for (const i of empty) { if (S0.mons.some(m => m.home === i && !resting(m))) continue;
      const p = purpose19(S0, i), inR = j => S0.mons.filter(m => m.home === j && !resting(m));
      const C = S0.mons.filter(m => movable(m) && m.home != null && m.home !== li && m.home !== i && S0.path[m.home] && S0.path[m.home].kind === "den" && inR(m.home).length >= 2 && ok31(S0, i, m)
        && !(m.home === 0 && fighter(m) && inR(0).filter(fighter).length <= 2) && !out.some(o => o[0] === m));
      const sc = p === "earn" ? m => mineApt11(m) * 100 + (isApt18(m, "mine") ? 50 : 0) - power13(m) / 50 + (fighter(m) ? 0 : 5)
        : p === "grow" ? m => -m.lv * 10 - power13(m) / 50
        : m => (fighter(m) ? 100 : 0) + power13(m) / 10 - (m.home === 0 ? 30 : 0);
      const m = C.sort((a, b) => sc(b) - sc(a))[0]; if (m) mv(m, i); }
  } finally { sv.forEach(([m, h]) => { m.home = h; }); }
} catch (e) { console.error(e); } return out; }
const fillBoxT2 = S0 => { const P = fillPlanT2(S0); if (!P.length) return ""; const nm = i => i == null ? "控え" : S0.path[i] && S0.path[i].kind === "lord" ? "👑主の間" : roomTitle(S0, i);
  const E = [...new Set(P.map(o => o[2]))].map(i => esc(nm(i))).join("・");
  return `<div class="box fill30t2"><b>🏚 ${E} が空いている</b><small class="hint">　空の部屋は稼がないし守らない。入れる案：</small>` + P.map(([m, f, t]) => `<div class="hint">${esc(m.nick)}（${esc(monName5(m))}）：${esc(nm(f))} → <b>${esc(nm(t))}</b></div>`).join("") + `<button class="main" data-a="fillT2" style="width:100%;margin-top:4px">🏚 この案で空いた部屋に入れる</button></div>`; };
/* おまかせの結果の窓に足す（決め手の「OK」「戻す」の上） */
let FKEEP_T2 = false;
{ const _sa = smartAuto27; smartAuto27 = function () { const r = _sa.apply(this, arguments); try { FKEEP_T2 = !!(window.__auto27 && window.__auto27.keep); const m0 = modal; if (typeof m0 === "function") { modal = function () { const h = m0.apply(this, arguments); try { const b = fillBoxT2(S); if (!b) return h; const k = h.lastIndexOf('<div class="mixbtn18">'); return k < 0 ? h + b : h.slice(0, k) + b + h.slice(k); } catch (e) { return h; } }; render(); } } catch (e) { console.error(e); } return r; }; }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="fillT2"]'); if (!b || !S || N) return; ev.stopImmediatePropagation(); ev.preventDefault();
  try { const P = fillPlanT2(S); if (!P.length) { modal = null; render(); return; } if (!FKEEP_T2 || !window.__undo27) { window.__undo27 = null; S.undo13 = S.mons.map(m => [m.id, m.home, m.job]); }   /* おまかせが並びを変えた直後なら、↩ 戻すはおまかせの前まで */
    P.forEach(([m, f, t]) => { m.home = t; m.job19 = null; m.job19h = t; }); dng23 = { key: "", v: null };
    toast(`🏚 ${P.map(([m, f, t]) => `${m.nick}→${roomTitle(S, t)}`).join("・")}`); modal = null; CV.sig = ""; save(); render(); } catch (e) { console.error(e); } }, true);
