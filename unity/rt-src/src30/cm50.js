/* cm50：T3（作者の目 12/1）の報告の直し（実装担当 CM 12/1）
   1) 「主はぎりぎり生きのびた」のすぐあとに「主が倒れた…転生する」（2回とも）
      元：fix23 の「ぎりぎり生きのびる」は stepNight5 の中で 主を体力1・勇者を逃がす・N.done=true にするが、
          そのすぐ外の night30 の包み（立ち止まり hold30 の子を "in" に戻す所）が「まだ中に勇者がいる」と見て N.done を false に戻していた。
          fix23 が逃がすのは st が in・wait の子だけで、そのとき hold30 だった子は残る → 夜が裏で続き、主（体力1）がもう一度倒れて本当に終わり。
          結果の画面は N.lastStand23 を見て「瀕死・生きのびた」、朝は S.ended を見て「倒れた」。⏭最後まで（while(!N.done)）でも同じ。
      直し：いちばん外側で stepNight5 を包み、この1手で「ぎりぎり生きのびる」が起きたら、残った勇者（hold30 もふくむ）をみな逃がして夜を閉じる。
            主は体力1以上・倒れていない形にそろえる。endRaid の前にももう一度そろえる（生きのびたなら本当に生きのびる）。
      夜の帯（×1 ×3 ⏭ 🎯・👤残り…）が、結果・朝・転生の窓の下に古い数字のまま残る → 夜が終わったら（N がない・N.done）隠す
   2) 後半の夜：カメラが天井の飾り（つらら・きのこのかさ・平たい岩）より上にあり、戦いを隠す
      元：洞窟の壁・天井は夜の俯瞰で「見る所の床＋cut（2.4m）」より上を切っている（fp30 の CUT）が、置き物（lab3d30 の drawProps）は切っていない。
          置き物を描かない条件（目の高さ − rooms[0].Y > 5）が入口の層でしか効かず、深い層ではそのまま描かれていた。
      直し：夜の俯瞰のあいだだけ、置き物の三角形のうち、その層の床（rooms[i].Y）＋cut より上に丸ごとある物を描かない（壁・天井と同じ高さで切る）。
            切った版は層ごとに1回だけ作って使い回す（昼は元のまま）
      カメラ：主の間に勇者が入ったら、主の間（主と、そばの勇者のまん中）を見る。いちばんの見せ場。
              見る所が大きく変わるとき（層をまたぐ・🎯）は、ぱっと切りかえず、なめらかに寄せる（0.7〜1.6秒、はじめと終わりはゆっくり）。指でさわったら4秒は手を出さない
              主と打ち合っているときは、ななめ（0.72π）から見る。主の間の勇者が主から遠い間は、主の体力が裏の1手で減らないようにする（2d）
      はじめての夜（3）：1回目の襲撃だけ、勇者の寄り道（欲ばり・盗み）と臆病を外す
      「⏩ 早送り中」：魔物が倒れて消えていく最中・傷の数字が出た直後（1.5秒）は早送りしない（表示も出ない）
   スイッチ：CM_ON50（false で前のまま。?cm50=0 で試せる）。window.__cm50 = {cut, glide, lord, ff, band, ls, first, lrt} を 0 にすると1つずつ切れる */
var CM_ON50 = true;
try { const q = /[?&]cm50=(\d)/.exec(location.search); if (q) CM_ON50 = q[1] !== "0"; } catch (e) {}
(() => {
  if (!CM_ON50) return;
  try { const q = /[?&]cm50off=([a-z,]+)/.exec(location.search); if (q) { window.__cm50 = window.__cm50 || {}; q[1].split(",").forEach(k => { window.__cm50[k] = 0; }); } } catch (e) {}   /* ?cm50off=ff,first で一部だけ切って試せる */
  const OPT = () => Object.assign({ cut: 1, glide: 1, lord: 1, ff: 1, band: 1, ls: 1, first: 1, lrt: 1 }, window.__cm50 || {});
  const CV = window.__cm50v = { ls: 0, lsFix: 0, cut: 0, glide: 0, lord: 0, ff: 0 };   /* 検査用の数 */

  /* ---------- 1) ぎりぎり生きのびる：一番外側で、夜を本当に閉じる ---------- */
  const fixLS = N0 => { const L = N0.lord; if (!L) return; let ch = 0;
    if (L.down) { L.down = false; ch = 1; } if (!(L.hp >= 1)) { L.hp = 1; ch = 1; }
    N0.heroes.forEach(h => { if (h.st === "in" || h.st === "wait" || h.st === "hold30") { h.st = "escaped"; ch = 1; } });
    if (!N0.done) { N0.done = true; ch = 1; } if (ch) CV.lsFix++; };
  stepNight5 = (prev => function (S0, N0) { const ls0 = !!(N0 && N0.lastStand23); const r = prev.apply(this, arguments);
    try { if (OPT().ls && N0 && !N0.scout && !ls0 && N0.lastStand23) { CV.ls++; fixLS(N0); } } catch (e) { console.warn("cm50 ls", e); }
    return r; })(stepNight5);
  endRaid = (prev => function () { try { if (OPT().ls && typeof N !== "undefined" && N && !N.scout && N.lastStand23) fixLS(N); } catch (e) {} return prev.apply(this, arguments); })(endRaid);

  /* ---------- 3) はじめての夜（1回目の襲撃）は戦いを見せる ----------
     T3：3日目、勇者2人が魔物から遠い広間の水晶へ寄り道して掘り、そのまま逃げ帰った（約1分ほぼ止まったまま・だれの体力も減らない）。
     1回目の襲撃だけ、勇者の寄り道（欲ばり・盗賊の盗み）と臆病な性格を外す。2回目からは今までどおり */
  const first = (S0, N0) => !!(OPT().first && N0 && !N0.scout && S0 && !(S0.raidNo > 0) && !S0.sim23);
  if (typeof startNight8 === "function") startNight8 = (prev => function (S0) { const N0 = prev.apply(this, arguments);
    try { if (first(S0, N0)) { N0.first50 = 1; (N0.heroes || []).forEach(h => { h.greedy = false; h.coward = false; }); } } catch (e) {} return N0; })(startNight8);
  if (typeof hxLootSee30 === "function") hxLootSee30 = (prev => function (S0, N0, G, M) { if (N0 && N0.first50) { if (M) M.lootNo = 1; return; } return prev.apply(this, arguments); })(hxLootSee30);

  /* ---------- 2d) 主の間：コマが重いときも「リアルタイムで戦っている」と見る ----------
     lordRt30 は「リアルタイムの戦いを0.4秒以内に回した」ときだけ真。重い端末（またはカメラが主の間に着いて層を読みこむ1コマ）で0.4秒を超えると、
     そのあいだの1手で、玉座から36m離れた入口の勇者が主を直接叩いていた（T3：主 2604→1922→1 が画面に映らない。このマシンで主が15秒で瀕死）。
     ふつうに夜が進んでいる間（1手と1手が30ms以上あく）は2.5秒まで真とみる。⏭最後まで（1手を続けて回す）のときは前のまま0.4秒 */
  let lastStep = 0, gapOk = false;
  stepNight5 = (prev => function () { const t = performance.now(); gapOk = t - lastStep > 30; lastStep = t; return prev.apply(this, arguments); })(stepNight5);
  if (typeof lordRt30 === "function") lordRt30 = (prev => function (N0) { if (prev.apply(this, arguments)) return true;
    try { return !!(OPT().lrt && gapOk && N0 && N0.rt30t && !N0.done && performance.now() - N0.rt30t < 2500); } catch (e) { return false; } })(lordRt30);

  /* 夜が終わったら夜の帯を隠す */
  { const st = document.createElement("style"); st.textContent = `#fp26.cm50off .nc30,#fp26.cm50off .ncs30{display:none!important}body.cm50off #ff30{display:none!important}`; document.head.appendChild(st); }
  const band = () => { try { const off = OPT().band && !(typeof N !== "undefined" && N && !N.done); const f = document.getElementById("fp26"); if (f) f.classList.toggle("cm50off", off); document.body.classList.toggle("cm50off", off); } catch (e) {} };
  setInterval(band, 200);
  render = (prev => function () { const r = prev.apply(this, arguments); band(); return r; })(render);

  /* ---------- 2a) 天井の飾りを、夜の俯瞰では壁・天井と同じ高さで切る ---------- */
  const CUTC = {};
  const cutMesh = (M, cy) => { const P = M.pos, I = M.idx, out = []; for (let t = 0; t + 2 < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (Math.min(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]) > cy) continue; out.push(a, b, c); }
    return { pos: M.pos, nrm: M.nrm, col: M.col, onrm: M.onrm, ow: M.ow, rocks: M.rocks, idx: new Uint32Array(out), cut50: 1 }; };
  const nightView = () => { const O = window.__ovh30; return !!(O && O.free && O.t && typeof N !== "undefined" && N && !N.scout); };
  if (typeof window.__labGob === "function") window.__labGob = (prev => function (o) {
    const LP = window.__labProps3; if (!OPT().cut || !LP || !LP.list || !nightView()) return prev.apply(this, arguments);
    const L0 = LP.list, F = window.__fp26, rooms = F && F.rooms; if (!rooms) return prev.apply(this, arguments);
    const ch = (window.__ovh30.cut || 2.4) + 0.15, L1 = {};
    try { for (const k of Object.keys(L0)) { const M = L0[k]; if (!M || !M.idx) continue; const i = /^pm/.test(k) ? +k.slice(2) : +k; if (!isFinite(i) || !rooms[i]) { L1[k] = M; continue; }
        if (typeof LAYER_ON46 !== "undefined" && LAYER_ON46 && o.cur30 != null && Math.abs(i - o.cur30) > 1) continue;   /* 前後1層だけ（drawProps と同じ。切った版は数字でない名前なので、ここで絞る） */
        const cy = rooms[i].Y + ch, key = "c50:" + k; let C = CUTC[key]; if (!C || C.src !== M || Math.abs(C.cy - cy) > 0.01) { C = CUTC[key] = { src: M, cy, m: cutMesh(M, cy) }; CV.cut++; }
        L1[key] = C.m; } } catch (e) { console.warn("cm50 cut", e); return prev.apply(this, arguments); }
    LP.list = L1; try { return prev.apply(this, arguments); } finally { LP.list = L0; } })(window.__labGob);

  /* ---------- 2b) 夜のカメラ：主の間を見る・なめらかに寄せる ／ 2c) 戦いの最中は早送りしない ---------- */
  const C = { prev: null, t: 0, myUt: 0, lhp: null, lordT: 0, hitN: -1, hitT: 0, li: null };
  const layerOfZ = (rooms, z) => { let best = 0, bd = 1e9; rooms.forEach((R, i) => { let z1; try { z1 = R.classic ? R.Z + (FPK26.RZ0 || 0) : R.Z - (g30(S, i).H - 0.5) * L30.CS; } catch (e) { z1 = R.Z - 30; } const d = z > R.Z ? z - R.Z : z < z1 ? z1 - z : 0; if (d < bd) { bd = d; best = i; } }); return best; };
  function frame50() { const now = performance.now(); if (now - C.t < 1) return; const dt = Math.min(0.1, Math.max(0.001, (now - (C.t || now)) / 1000)); C.t = now;
    const O = window.__ovh30, F = window.__fp26, rooms = F && F.rooms;
    if (!O || !O.free || !O.t || !rooms || typeof N === "undefined" || !N || N.scout || N.done) { C.prev = null; C.lhp = null; C.gl = null; return; }
    const op = OPT();
    /* 2c：倒れて消えていく子がいる・傷の数字が出た直後は、早送りしない（FF30 は __eng30 を見て止まる） */
    try { const hn = (N.hit25 || []).length; if (hn !== C.hitN) { if (C.hitN >= 0) C.hitT = now; C.hitN = hn; }
      if (op.ff) { const dying = rooms.some(R => (R.acts || []).some(a => !a.hero && !a.lord && a.m && !a.hide && a.al30 != null && a.al30 > 0.02 && a.al30 < 0.98));
        if (dying || now - C.hitT < 1500) { if (!window.__eng30) CV.ff++; window.__eng30 = true; } } } catch (e) {}
    /* 指で動かしている間（さわってから4秒）は手を出さない */
    if (O.ut && O.ut !== C.myUt && now - O.ut < 4000) { C.prev = [O.t[0], O.t[2]]; C.gl = null; return; }
    let want = [O.t[0], O.t[2]], wli = O.li, lordF = false;
    /* 主の間に勇者が来たら主の間を見る */
    try { const LI = typeof lordIdx === "function" ? lordIdx(S) : -1, RL = rooms[LI];
      if (N.lord) { if (C.lhp != null && N.lord.hp < C.lhp - 0.5) C.lordT = now; C.lhp = N.lord.hp; }
      if (op.lord && RL && N.heroes.some(h => (h.st === "in" || h.st === "hold30") && h.pos === LI && h.walk == null)) {
        const A = RL.acts || [], ld = A.find(a => a.lord), H = A.filter(a => a.hero && (a.al30 ?? 1) > 0.3 && !a.hide);
        if (ld && H.length) { const near = H.filter(a => Math.hypot(a.x - ld.x, a.z - ld.z) < 12), G = near.length ? near.concat([ld]) : H;
          want = [G.reduce((s, a) => s + a.x, 0) / G.length, RL.Z + G.reduce((s, a) => s + a.z, 0) / G.length]; wli = LI; lordF = true; CV.lord++;
          O.z += ((near.length ? 1.0 : 1.15) - O.z) * Math.min(1, dt * 1.2);
          /* 主と打ち合っているときは、ななめから見る（真うしろからだと主の大きな体で勇者が隠れる。古い主の間の autoCam30 と同じ 0.7π） */
          if (near.length) { if (C.yaw == null) C.yaw = O.yaw; const wy = Math.PI * 0.72, dy = Math.atan2(Math.sin(wy - C.yaw), Math.cos(wy - C.yaw)); C.yaw += dy * Math.min(1, dt * 1.2); O.yaw = C.yaw; } else C.yaw = null; } } } catch (e) {}
    if (!lordF) C.yaw = null;
    if (!C.prev) { C.prev = [O.t[0], O.t[2]]; C.li = O.li; return; }   /* 夜の始めは nightCam30 の置いた所から */
    /* なめらかに寄せる：見る所が4m以上はなれたら、今の所から新しい所まで、時間で決めて（0.7〜1.6秒、はじめと終わりはゆっくり）動かす。
       コマ数ではなく時間で進めるので、重い端末でも長い引きずりにならない。寄せている間に相手が動いても、行き先はその時の見る所 */
    const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    if (op.glide) { const d = Math.hypot(want[0] - C.prev[0], want[1] - C.prev[1]);
      if (!C.gl && d > 4.0) { C.gl = { s: C.prev.slice(), t0: now, T: 1000 * Math.max(0.7, Math.min(1.6, d / 35)) }; CV.glide++; }
      if (C.gl) { const p = Math.min(1, (now - C.gl.t0) / C.gl.T), e = ease(p), nx = C.gl.s[0] + (want[0] - C.gl.s[0]) * e, nz = C.gl.s[1] + (want[1] - C.gl.s[1]) * e;
        O.t[0] = nx; O.t[2] = nz; O.li = p < 1 ? layerOfZ(rooms, nz) : wli; if (p >= 1) C.gl = null; }
      else if (lordF) { const k = Math.min(1, dt * 2.2); O.t[0] = C.prev[0] + (want[0] - C.prev[0]) * k; O.t[2] = C.prev[1] + (want[1] - C.prev[1]) * k; O.li = wli; }
      else { O.t[0] = want[0]; O.t[2] = want[1]; O.li = wli; } }
    else if (lordF) { O.t[0] = want[0]; O.t[2] = want[1]; O.li = wli; }
    C.prev = [O.t[0], O.t[2]]; }
  window.__cm50frame = frame50;
  /* 描く直前に1回：fp30 の1コマは nightSync（autoCam30 が見る所を決める）→ window.__nodraw30 を読む → カメラを決めて描く。
     __nodraw30 を読む所（fp30 で1か所だけ）で見る所を直す。値はそのまま返す（検査 sim30 が true にする） */
  { let v = window.__nodraw30; try { Object.defineProperty(window, "__nodraw30", { configurable: true, get() { try { frame50(); } catch (e) { console.warn("cm50 cam", e); } return v; }, set(x) { v = x; } }); } catch (e) {} }
})();
