/* ui30：育成・部屋の画面の使い勝手（本人 11/28）
   1) 「⚔ 戦いおまかせ」：ふつうのおまかせは「稼ぎ − 守りの損」で並べる。こちらは次の襲撃の守りだけで並べる（稼ぎは見ない）
   2) 子をタップしたら、下の帯にその場で強さを出す（前は「くわしく」を押さないとステータスが見られず、しんどかった） */
(() => {
  /* ---------- 1) 戦いおまかせ ---------- */
  /* 11/29 エージェントD：作り直し。前は「ふつうのおまかせ（smartAuto27）の点数を守りの損だけに替える」かぶせ方だったが、
     子が30体をこえる後半では1回の試算（夜3回）が0.3〜0.5秒、1周の候補が700通り以上あり、2.5秒の持ち時間で1通りも試し終わらず
     「動かして試せる並びがなかった」と出て何も変えなかった（後半のセーブ3つで3つとも。ふつうのおまかせも同じ）。
     そこで戦い専用に、候補をしぼった速い探し方にする：
       ・勇者が来ない奥の部屋・控えにいる強い子を、勇者が来る部屋へ（空きがなければ、そこのいちばん弱い子と入れかえ）
       ・勇者が来る部屋どうしで、奥の強い子と手前の弱い子を入れかえ（入口で数を減らす）
     候補は強さの差が大きい順に試す。試算は夜2回（同じ並びなら毎回同じ結果になる種なので、少ない回数でもくらべられる）、最後に夜6回で前と後をくらべて、良くなったときだけ残す。
     持ち時間は約6秒。画面が固まらないよう少しずつ回す。
     また「毎朝この方針で並べ直す」がオンだと、次の日へを押した朝に並べ直されて、戦いおまかせの並びが消えていた → その朝だけ並べ直さない */
  const lossOf30 = d => d ? d.downs / d.n * (4000 + S.dp) + d.lossHP + d.md * 60 + d.esc * (30 + 0.05 * S.dp) + d.stolen : 0;   /* fix27 の score27 と同じ「守りの損」 */
  const batRun30 = n => { dng23 = { key: "", v: null }; const C = afc19(S), dl = C.daily; C.daily = false; try { const d = dngRun27({ morning: 1, n }); return { d, loss: lossOf30(d) }; } finally { C.daily = dl; } };   /* 試算の朝に並べ直されないように */
  function* batRunG30(n) { dng23 = { key: "", v: null }; const d = yield* dngGen27({ morning: 1, n, noDaily: 1, slice: SL27 }); return { d, loss: lossOf30(d) }; }   /* 区切って回す形（11/29 夕。fix27 の dngGen27） */
  function* batSteps30(out) {
    const dens = S.path.map((r, i) => r && r.kind === "den" && r.pol !== "rest" && !(hasFac12(r, "bed") && facsOf12(r).length === 1) ? i : -1).filter(i => i >= 0);
    const mov = () => S.mons.filter(m => !m.job && !(m.rest > 0) && (m.home == null || dens.includes(m.home)));
    const inR = i => S.mons.filter(m => m.home === i), fit = (m, i) => ok31(S, i, m), P = m => power13(m);   /* 11/29 エージェントM：空きは頭数でなくコスト */
    const put = (m, i) => { m.home = i; m.job19 = null; m.job19h = i; };
    /* 11/29 エージェントL：作り直し2。前の探し方は「勇者が来る部屋（試算で届いた深さまで）へ強い子を入れる」向きの手しか作らず、
       入口で止まる試算（深さ0）では入口との入れかえ3つほどしか候補がなく「4通り試した、いまの並びがいちばん」で終わっていた（本人のスクショ 11/29）。
       いまは向きを決めつけずに両方ためす：
         ・前へ：強い子を手前の部屋へ（入口で数を減らす形）
         ・奥へ：強い子を奥の部屋へ（入口は薄く、奥で囲む形。本人の「入口に戦う子0」もこちら）
         ・空いている部屋へ移すだけ／2体の入れかえ（控えの子も入る）
       それぞれ強さの動きが大きい順に交互に並べて、良くなる手が見つかったらすぐ採ってまた候補を作る（前は1周ぜんぶ試してから1つ採るので、持ち時間が切れると何も残らなかった）。
       試算は夜1回（勇者の顔ぶれと戦いの運の種は並びによらず同じなので、くらべる役には立つ）。同じ並びは二度計算しない。最後のくらべは今までどおり夜6回 */
    /* 11/29 夕：試算は区切って回す（batRunG30）。試した並びの一番（out.best・out.bp）を覚えておき、持ち時間で止めてもそれを出す。out.a0：最初＝押す前の並び */
    const memo = new Map(), key = () => S.mons.map(m => m.home).join(",");
    const ev = function* () { const k = key(); if (memo.has(k)) return memo.get(k); const r = yield* batRunG30(1); memo.set(k, r); out.evals++;
      if (!out.a0) out.a0 = r; if (!out.best || r.loss < out.best.loss) { out.best = r; out.bp = S.mons.map(m => [m, m.home, m.job19, m.job19h]); } return r; };
    out.evals = 0; out.rounds = 0; out.tried = 0; let cur = yield* ev(); yield;
    /* 形ごと変える出発点（fix27 の shapes27：通す・前・主の手前）を先に試して、いちばん守れる形から細かく詰める。夜1回ずつ（11/29 夕：夜3回だと層134で固まった） */
    if (typeof shapes27 === "function") { const sv = S.mons.map(m => [m, m.home, m.job19, m.job19h]), back = () => sv.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); let best = null;
      for (const [nm, f] of shapes27(S, dens)) { back(); let ok = false; try { ok = f(); } catch (e) {} if (!ok) continue; const r = yield* ev(); if (r.loss < (best ? best.r.loss : cur.loss) - Math.max(15, cur.loss * 0.02)) best = { r, nm, pl: S.mons.map(m => [m, m.home, m.job19, m.job19h]) }; yield; }
      back(); if (best) { best.pl.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); cur = best.r; out.shape = best.nm; yield; } }
    const L = Math.max(...dens) + 1, wt = i => i == null ? 0 : L - i;   /* 手前ほど重い（前へ・奥への向きをはかるだけ） */
    while (out.rounds < 12) { out.rounds++;
      const M = mov(), C = [];
      for (const m of M) for (const i of dens) if (i !== m.home && fit(m, i)) C.push({ f: P(m) * (wt(i) - wt(m.home)), m, i });
      for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) { const x = M[a], y = M[b]; if (x.home === y.home || (x.home == null && y.home == null) || !swapOk31(S, x, y)) continue;
        if (Math.abs(P(x) - P(y)) < Math.max(P(x), P(y)) * 0.08) continue;   /* 強さのほぼ同じ子どうしの入れかえは、試しても差が出ない */
        C.push({ f: (P(x) - P(y)) * (wt(y.home) - wt(x.home)), m: x, i: y.home, w: y }); }
      const fw = C.filter(c => c.f > 0).sort((a, b) => b.f - a.f), bw = C.filter(c => c.f < 0).sort((a, b) => a.f - b.f), pick = [];
      for (let k = 0; k < Math.max(fw.length, bw.length) && pick.length < 24; k++) { if (fw[k]) pick.push(fw[k]); if (bw[k]) pick.push(bw[k]); }
      let took = false;
      for (const c of pick) { const h0 = [c.m.home, c.m.job19, c.m.job19h], w0 = c.w && [c.w.home, c.w.job19, c.w.job19h];
        put(c.m, c.i); if (c.w) put(c.w, h0[0]); const n0 = out.evals; let r; try { r = yield* ev(); } catch (e) { r = null; }
        if (r && r.loss < cur.loss - Math.max(15, cur.loss * 0.02)) { cur = r; took = true; out.moves = (out.moves || 0) + 1; yield; break; }
        [c.m.home, c.m.job19, c.m.job19h] = h0; if (c.w) [c.w.home, c.w.job19, c.w.job19h] = w0; if (out.evals > n0) { out.tried++; yield; } }
      if (!took) break; } }
  /* 結果の画面のひとこと（なぜこの並びか）。エージェントL：中身は下で決める */
  /* 本人「入口に戦う子0で本当にいいの？」（11/29）：本当の夜でくらべると、答えは勇者の強さしだい（late30 の15日目2つ）。
       ・入口で止められる強さなら、入口に戦う子を置くほうが良い（1：入口に集めた並び 倒れた魔物 平均8体・主は無事が多い ／ 入口0 13体・魔石144盗まれた）
       ・入口で止めきれない強さなら、入口に集めると入口で負けたあと奥がばらばらで、主まで倒された（15：今の並び 18体全部・主が倒れた ／ 入口0 17体・主は無傷）
     なので結果の画面に、試算の「どこまで来るか」から、その並びの考えを一言だけ出す */
  const why30 = (fin, keep, moved) => { try { const d = fin && fin.d; if (!d) return "";
    const g0 = S.mons.filter(m => m.home === 0 && !(m.rest > 0) && !(m.job19 === "mine" || m.job === "mine")).length, lt = Math.max(1, Math.round(d.left * 10));
    const t = d.deep < 0.8 ? (g0 ? "入口で止まる見込み。入口の戦う子が勝負" : "入口で止まる見込み")
      : g0 === 0 ? (d.lord ? "入口は通して奥で囲む形。それでも主まで届く見込み" : "入口は通して奥で囲む形：入口で止めきれない強さの勇者なので、主が守れる見込み（入口の掘る子は盗まれやすい）")
      : `勇者は${esc(roomTitle(S, Math.min(d.li, Math.round(d.deep))))}まで来る見込み`;
    return `<div class="why30">💡 ${t}${d.lord && (d.n || 1) >= 3 ? `　主まで届く（主の体力 残り約${lt}割）` : ""}</div>`; } catch (e) { return ""; } };   /* 主の体力の割合は、夜3回以上の試算のときだけ（夜1回だと主が倒れる／倒れないの1回で1割と8割にゆれた：Q 11/30） */
  window.why30 = why30;   /* ふつうのおまかせ（fix27 の smartAuto27）の結果にも同じ一言を出す */
  function battleAuto30(done, W) {   /* W：押した直後に出した札（fix27 の wait27）。あれば探すあいだはそこに数を書く */
    const prevH = new Map(S.mons.map(m => [m.id, m.home])), snap = S.mons.map(m => [m, m.home, m.job, m.job19, m.job19h]), restore = () => { snap.forEach(([m, h, j, j9, jh]) => { m.home = h; m.job = j; m.job19 = j9; m.job19h = jh; }); delete S.bat30; dng23 = { key: "", v: null }; };
    /* 11/29 夕 エージェントL（本人「おまかせ押すとすぐ反応しなくなる」）：前は 押した直後に夜6回・最後に夜6回を一気に回し、あいだも1かたまり120ms。
       層134・遅いスマホでは押したあと何秒も固まった。いまは：1かたまり40msまで（試算も区切る）・前と後は探したときの夜1回の点（同じ種）・
       3秒たったら試したなかの一番で仕上げる（1つも試せていなければ6秒まで）・「やめる」で何も変えずに閉じる */
    /* 押す前の並びの画面の予報（夜8回）。結果の画面の「前」はこれを使う（ふつうのおまかせと同じ数にする。11/30 エージェントL） */
    const dk0 = dng23, fc0 = dk0 && dk0.v && !dk0.v.stale27 && dk0.key === dngKey27() ? dk0.v : null;
    S.undo13 = S.mons.map(m => [m.id, m.home, m.job]); const out = {}, g = batSteps30(out), T0 = performance.now(), HARD = Math.min(window.__bat30budget || 6000, 6000), SOFT = Math.min(3000, HARD); let my = null;
    const fin0 = () => { if (W) W.close(); BUSY27 = 0; };
    const step = () => { try { if (!S || N) { try { g.return(); } catch (e) {} restore(); fin0(); modal = null; return render(); } if (W ? W.cancelled : (my && modal !== my)) { try { g.return(); } catch (e) {} restore(); fin0(); return; }   /* やめた */
      const t0 = performance.now(); let fin = false; while (performance.now() - t0 < 40) { if (g.next().done) { fin = true; break; } } const el = performance.now() - T0;
      if (!fin && !((el > SOFT && out.a0 && (out.best !== out.a0 || (out.evals || 0) >= 4)) || el > HARD)) {   /* 3秒：良い並びが見つかったか、今の並び＋形3つを試し終えていれば仕上げる。まだなら6秒まで */ const tx = `勇者と戦わせてくらべています… ${out.evals || 0}通り`, el2 = document.querySelector(".box.bat30w"); if (W) W.set(tx); else if (el2 && my && modal === my) el2.textContent = tx; else { my = modal = () => `<h2>⚔ 戦いおまかせ</h2><div class="box bat30w">${tx}</div><div class="mixbtn18"><button data-a="close">やめる</button></div>`; render(); } return setTimeout(step, 0); }   /* 数だけ書きかえる */ } catch (e) { console.error(e); }
      try { g.return(); } catch (e) {} restore(); fin0();   /* 探しかけの並びを捨てて、押す前に戻す → 一番が良ければそれを置く */
      const a0 = out.a0 || { d: null, loss: 0 }, b = out.best, keep = !!(b && out.bp && b.loss < a0.loss - Math.max(15, a0.loss * 0.02))   /* 前より良いときだけ残す（夜1回・同じ種でくらべる） */
        && !(b.d && a0.d && b.d.esc > a0.d.esc + 0.5 && !(b.d.lossHP < a0.d.lossHP - 1) && !(b.d.downs < a0.d.downs));   /* 主が守れるようにならないのに、逃げる勇者を増やす並べ替えは出さない（Q：「逃げる勇者 5.0→7.0」を並べ替えたと出していた） */
      if (keep) { out.bp.forEach(([m, h, j9, jh]) => { m.home = h; m.job19 = j9; m.job19h = jh; }); dng23 = { key: "", v: null }; }
      const a1 = keep ? b : a0;
      if (!keep) { restore(); if (fc0) dng23 = dk0; } else { window.__undo27 = restore; S.bat30 = S.day; }   /* この朝は「毎朝並べ直す」をしない（並びが消えないように）。変えなかったら予報はそのまま */
      const fin = keep ? a1 : a0, moved = S.mons.filter(m => prevH.get(m.id) !== m.home), nm = i => i == null ? "控え" : roomTitle(S, i), lv = d => d ? `${DNG23[d.lv][0]}${DNG23[d.lv][1]}` : "—";
      const D0 = fc0 || a0.d, D1 = keep ? fin.d : D0;   /* 前：画面の予報（夜8回）があればそれ。後：変えたときは探した試算（夜1回）、変えなければ前と同じ */
      modal = () => `<div class="bat30m"><h2>⚔ 戦いおまかせ</h2><div class="hint">守りだけを見て${out.evals || 0}通り試した（稼ぎは見ていない）</div>${why30({ d: D1 }, keep, moved)}
        <div class="rs-grid bt30g"><div><small>次の襲撃</small><b>${lv(D0)} → ${lv(D1)}</b></div><div><small>守りの損（💎）</small><b>${Math.round(a0.loss)} → ${Math.round(fin.loss)}</b></div><div><small>やられる魔物</small><b>${D0 ? D0.md.toFixed(1) : "—"} → ${D1 ? D1.md.toFixed(1) : "—"}</b></div><div><small>逃げる勇者</small><b>${D0 ? D0.esc.toFixed(1) : "—"} → ${D1 ? D1.esc.toFixed(1) : "—"}</b></div></div>
        ${moved.length ? `<div class="lab2">並べ替えた（${moved.length}体）</div><div class="mv30">` + moved.map(m => `<div class="hint">${esc(m.nick)}：${esc(nm(prevH.get(m.id)))} → <b>${esc(nm(m.home))}</b></div>`).join("") + `</div>` : `<div class="box">いまの並びがいちばん守れる</div>`}
        <div class="mixbtn18">${moved.length ? `<button data-a="undo13">↩ 戻す</button>` : ""}<button class="main" data-a="close">OK</button></div></div>`;
      window.__bat30 = { evals: out.evals, rounds: out.rounds, shape: out.shape || null, ms: Math.round(performance.now() - T0), loss0: Math.round(a0.loss), loss1: Math.round(fin.loss), keep, moved: moved.length };   /* 検査用 */
      CV.sig = ""; save(); render(); if (done) done(); };
    step(); }
  nextDay = (prev => function () { try { const C = S && afc19(S); if (C && C.daily && S.bat30 === S.day) { C.daily = false; try { return prev.apply(this, arguments); } finally { C.daily = true; } } } catch (e) {} return prev.apply(this, arguments); })(nextDay);
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="af30bat"]'); if (!b || !S || N) return; ev.stopImmediatePropagation(); ev.preventDefault(); SW19 = null;   /* 選んだ子の帯が、結果の画面の上にかぶっていた */
    /* 押した直後に軽い札を先に出す（重い描き直しの前に。CPU4倍遅くで、押してから1.7秒なにも出なかった：Q・エージェントT） */
    /* 11/30 エージェントL：札（fix27 の wait27）は探し終わるまでそのまま。あいだで描き直さない（描き直しは結果の1回だけ）。探すあいだは裏の予報を止める（BUSY27） */
    const W = typeof wait27 === "function" ? wait27("⚔ 戦いおまかせ", "勇者と戦わせてくらべています…") : null; if (typeof BUSY27 !== "undefined") BUSY27 = 1;
    setTimeout(() => { try { battleAuto30(null, W); } catch (e) { console.error(e); if (W) W.close(); BUSY27 = 0; modal = null; render(); } }, 0); }, true);
  /* ボタンは「🪄 おまかせ」のすぐ下に */
  render = (prev => function () { const r = prev.apply(this, arguments); try { document.querySelectorAll('#app .bar20 [data-a="af19go"]').forEach(b => { if (b.parentElement.querySelector('[data-a="af30bat"]')) return; b.insertAdjacentHTML("afterend", `<button class="main bat30" data-a="af30bat">⚔ 戦い<br>おまかせ</button>`); }); } catch (e) {} return r; })(render);
  const st = document.createElement("style"); st.textContent = `/* おまかせ・戦いおまかせの結果の札：横画面で細い縦の箱に折り返して読めなかった（本人のスクショ 11/29）。札は横に並べ、中の「前 → 後」は折り返さない。狭い縦持ちでは2列 */
.rs-grid.bt30g{display:grid!important;grid-template-columns:repeat(4,auto)!important;gap:6px!important;width:100%!important;max-width:none!important}.rs-grid.bt30g>div{display:flex!important;flex-direction:column;align-items:flex-start;padding:5px 10px!important;min-width:0}.rs-grid.bt30g small{white-space:nowrap;font-size:12px}.rs-grid.bt30g b{white-space:nowrap;font-size:17px;line-height:1.25}
@media (orientation:portrait){.rs-grid.bt30g{grid-template-columns:1fr 1fr!important}}
.bat30m .hint,.bat30m .box{margin:3px 0}.bat30m .why30{font-size:13px;color:#ffe0a0;margin:4px 0;line-height:1.35}.bat30m .mv30{display:flex;flex-wrap:wrap;gap:2px 14px}.bat30m .mv30 .hint{margin:0}
.bar20 .bat30{background:linear-gradient(#8a2a2a,#5a1414)!important;border-color:#c86a50!important}
.swb19 .st30{display:flex;flex-wrap:wrap;gap:2px 8px;font-size:11px;line-height:1.3;margin-top:2px;color:#e8dcc8}.swb19 .st30 b{color:#ffd88a;font-weight:700}.swb19 .st30 .tr30{color:#cfe3ff}`; document.head.appendChild(st);

  /* ---------- 2) タップしたら、その場で強さ ---------- */
  const B30N = ["走", "身", "力", "硬", "大", "持", "勇", "魔"];
  function stats30(m) { const out = []; try { out.push(`<span>❤<b>${monHp5(m)}</b></span>`); out.push(`<span>⚔<b>${monAtk5(m)}</b></span>`); } catch (e) {}
    try { const b = typeof BODY30V2 !== "undefined" && BODY30V2[m.sp]; if (b) out.push(`<span>${B30N.map((n, i) => `${n}<b>${b[i] >= 10 ? Math.round(b[i]) : (+b[i]).toFixed(1).replace(/\.0$/, "")}</b>`).join(" ")}</span>`); } catch (e) {}
    try { const sk = Object.keys(m.sk || {}).filter(k => SK11[k]); if (sk.length) out.push(`<span class="tr30">${sk.map(k => SK11[k].icon + SK11[k].name).join("・")}</span>`); } catch (e) {}
    try { if (typeof restLeft9 === "function" && restLeft9(S, m)) out.push(`<span style="color:#ff9a8a">💤けが あと${restLeft9(S, m)}日</span>`); } catch (e) {}
    return out.length ? `<div class="st30">${out.join("")}</div>` : ""; }
  sw19Bar = (prev => function (i) { const h = prev.apply(this, arguments); try { const m = SW19 != null && S.mons.find(o => o.id === SW19); if (m && h.indexOf("swb19") >= 0) return h.replace("を選んだ　<small>", "を選んだ" + stats30(m) + "<small>"); } catch (e) {} return h; })(sw19Bar);
  sheet20 = (prev => function () { const h = prev.apply(this, arguments); try { const m = SW19 != null && S.mons.find(o => o.id === SW19); if (m && h) return h.replace('</small></div><button class="mini" data-a="swno">', '</small>' + stats30(m) + '</div><button class="mini" data-a="swno">'); } catch (e) {} return h; })(sheet20);
  const st2 = document.createElement("style"); st2.textContent = `.sheet20 .st30{display:flex;flex-wrap:wrap;gap:2px 8px;font-size:11px;line-height:1.35;margin-top:3px;color:#e8dcc8}.sheet20 .st30 b{color:#ffd88a;font-weight:700}.sheet20 .st30 .tr30{color:#cfe3ff}`; document.head.appendChild(st2);
})();
