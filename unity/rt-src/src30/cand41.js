/* cand41：おまかせ（ふつう・戦い）の結果に、ちがう形の候補を 1〜3番まで出す（エージェントOM 11/30 夜）
   本人（11/30 18:00）「候補を複数出して欲しい。であるならば1、2、3番まで」。
   エージェントCMP：6日目のセーブで「掘る2・戦う1／掘る1・戦う2／3体とも戦う」を本物の夜で8回ずつ比べたら、守りは運の範囲で同じ（掘る子も夜は起きて戦う）、
   昼の💎だけ +39／+25／+11 と違った。なのに おまかせは掘る↔戦うの入れかえを試していなかった（役目のついた子を動かす候補から外している）。
   そこで：
     ・探し方（gen41）：部屋の移動・2体の入れかえに加えて、掘る↔戦う（役目の入れかえ）も手にする。手で役目を決めた子（📌）も、役目だけは入れかえを試す（部屋は動かさない）
     ・試した並びは全部覚えておき、そこから 守り重視（守りの損が少ない）・つり合い（今までのおまかせの点）・稼ぎ重視（💎を重く見る）の一番を候補にする
     ・結果の画面は「今」と候補を1行ずつ並べ、押した行の並びにその場で変える。守りの差が運の範囲なら「守りはほぼ同じ」と一言
   探すのは今までの先回り（fix27 の PRE27）の中で回す（optMulti27 の代わり）。指がはなれているあいだに裏で進むので、押したときにはたいてい出ている。
   スイッチ CAND_ON41（false なら今までのおまかせ・戦いおまかせのまま） */
var CAND_ON41 = (typeof window !== "undefined" && window.__cand41 != null) ? !!window.__cand41 : true;
let CAND41 = null;   /* 先回りの探しで試した並び：{ key（key27）, recs: [{ d, e, loss, h, total, sn, sig, inc, n }], done } */
(() => {
  if (typeof optMulti27 !== "function" || typeof finishPreAsync27 !== "function") return;
  const W41 = { def: 0.15, bal: 1, earn: 2.5 };   /* 稼ぎ（💎・育ち）にかける重み。守りの損はいつも1。守り重視でも稼ぎを少しだけ見る（同じ守りなら稼ぐ方） */
  const f41 = (r, k) => k === "earn" ? r.h * (W41.earn * r.e.dp + r.e.val) - r.loss : W41[k] * r.h * (r.e.dp + r.e.val) - r.loss;
  const lossOf41 = d => d ? d.downs / d.n * (4000 + S.dp) + d.lossHP + d.md * 60 + d.esc * (30 + 0.05 * S.dp) + d.stolen : 0;   /* fix27 の score27 と同じ「守りの損」 */
  const dens41 = () => S.path.map((r, i) => r && r.kind === "den" && r.pol !== "rest" && !(hasFac12(r, "bed") && facsOf12(r).length === 1) ? i : -1).filter(i => i >= 0);
  const snap41 = () => S.mons.map(m => [m.id, m.home, m.job, m.job19, m.job19h]);
  const load41 = sn => { const M = new Map(sn.map(v => [v[0], v])); S.mons.forEach(m => { const v = M.get(m.id); if (v) [, m.home, m.job, m.job19, m.job19h] = v; }); };
  /* 並びの中身（住む部屋と、その部屋での本当の役目）。役目の印（job19）がちがっても同じ役目なら同じ並び */
  const roles41 = () => { const R = {}; dens41().forEach(i => { try { const pl = roomPlan14(S, i); Object.keys(pl).forEach(id => { R[id] = pl[id]; }); } catch (e) {} }); return R; };
  const sig41 = () => { const R = roles41(); return S.mons.map(m => (m.home == null ? "-" : m.home) + ":" + (R[m.id] || "f")).join(","); };
  /* 役目の入れかえ：📌の子は 📌のまま役目だけ、そうでない子は「おまかせの第一候補」（job19）で */
  const setRole41 = (m, k) => { if (m.job) m.job = k === "mine" ? "mine" : "guard"; else { m.job19 = k === "mine" ? "mine" : "guard"; m.job19h = m.home; } };
  const role41 = m => { try { return roleOf18(S, m); } catch (e) { return "fight"; } };
  const flipable41 = m => m.home != null && !(m.rest > 0) && S.path[m.home] && S.path[m.home].kind === "den" && (slotsOf18(S, m.home).mine || 0) > 0 && ["mine", "fight"].includes(role41(m));

  function* gen41(out) {
    const C = CAND41 = { key: key27(), recs: [], done: false }, memo = new Map(), dens = dens41();
    const H = Math.max(1, (daysToRaid9(S) ?? 2) + 1);
    const ev = function* () { const k = sig41(); if (memo.has(k)) return memo.get(k); dng23 = { key: "", v: null };
      const d = yield* dngGen27({ morning: 1, n: 1, noDaily: 1, slice: SL27 }); const e = econ27(); let inc = 0; try { inc = income15(S); } catch (er) {}
      const r = { d, e, loss: lossOf41(d), h: H, sn: snap41(), sig: k, inc, n: d ? d.n : 0 }; r.total = H * (e.dp + e.val) - r.loss;
      memo.set(k, r); C.recs.push(r); out.evals = (out.evals || 0) + 1; acc27(r); return r; };
    out.evals = 0; out.rounds = 0;
    const base = yield* ev(); C.base = base; yield;
    const back = () => load41(base.sn);
    /* 出発点：役目だけ全部「戦う」・掘る枠を全部うめる・方針どおりの並べ直し・形（fix27 の shapes27）・空いた部屋に入れる（fillPlanT2） */
    const starts = [
      ["全員戦う", () => { let n = 0; S.mons.forEach(m => { if (flipable41(m) && role41(m) === "mine") { setRole41(m, "fight"); n++; } }); return n > 0; }],
      ["掘る枠をうめる", () => { let n = 0; dens.forEach(i => { const L = slotsOf18(S, i).mine || 0; if (!L) return;
        const inR = S.mons.filter(m => m.home === i && flipable41(m)); let have = inR.filter(m => role41(m) === "mine").length;
        inR.filter(m => role41(m) === "fight").sort((a, b) => (mineApt11(b) - mineApt11(a)) || (power13(a) - power13(b))).forEach(m => { if (have >= L) return; setRole41(m, "mine"); if (role41(m) === "mine") { have++; n++; } }); }); return n > 0; }],
      ["並べ直し", () => { autoAll19(S); return true; }],
      ...(typeof shapes27 === "function" ? shapes27(S, dens) : []),
      ["空き部屋", () => { if (typeof fillPlanT2 !== "function") return false; const P = fillPlanT2(S); P.forEach(([m, f, t]) => { m.home = t; m.job19 = null; m.job19h = t; }); return P.length > 0; }]];
    for (const [nm, f] of starts) { back(); let ok = false; try { ok = f(); } catch (e) {} if (!ok) continue; yield* ev(); yield; }
    back();
    /* 3つの見方ごとに、その一番から1手ずつ試す（良くなる手が見つかったら、そこからまた手を作る）。試した並びは全部の見方で使う */
    const best = k => C.recs.reduce((a, r) => !a || f41(r, k) > f41(a, k) ? r : a, null);
    const mov = () => S.mons.filter(m => !m.job && !(m.rest > 0) && (m.home == null || dens.includes(m.home)));
    const nbs = k => { const M = mov(), P = m => power13(m), L = Math.max(...dens, 0) + 1, wt = i => i == null ? 0 : L - i, Cs = [];
      const eg = (m, i) => { if (i == null) return 0; try { const g = jobGain9(S, m, i) || {}; return (g.dp || 0) * (k === "earn" ? 2 : 1); } catch (e) { return 0; } };
      S.mons.forEach(m => { if (!flipable41(m)) return; const r = role41(m), to = r === "mine" ? "fight" : "mine";   /* 役目の入れかえは先に（安い・CMP で効いた手） */
        Cs.push({ pr: (k === "def" ? (to === "fight" ? 3 : 0.5) : k === "earn" ? (to === "mine" ? 3 : 0.5) : 2) * 1e6 + mineApt11(m), ap: () => setRole41(m, to) }); });
      for (const m of M) for (const i of dens) { if (i === m.home || !ok31(S, i, m)) continue; const fd = P(m) * (wt(i) - wt(m.home)), fe = eg(m, i) - eg(m, m.home);
        Cs.push({ pr: k === "earn" ? fe * 1000 + Math.abs(fd) * 0.001 : k === "def" ? Math.abs(fd) : Math.abs(fd) + fe * 50, ap: () => { m.home = i; m.job19 = null; m.job19h = i; } }); }
      for (let a = 0; a < M.length; a++) for (let b = a + 1; b < M.length; b++) { const x = M[a], y = M[b]; if (x.home === y.home || !swapOk31(S, x, y)) continue;
        if (Math.abs(P(x) - P(y)) < Math.max(P(x), P(y)) * 0.08 && k !== "earn") continue;
        const fd = (P(x) - P(y)) * (wt(y.home) - wt(x.home)), fe = eg(x, y.home) + eg(y, x.home) - eg(x, x.home) - eg(y, y.home), hx = x.home, hy = y.home;
        Cs.push({ pr: k === "earn" ? fe * 1000 + Math.abs(fd) * 0.001 : k === "def" ? Math.abs(fd) : Math.abs(fd) + fe * 50, ap: () => { x.home = hy; y.home = hx; x.job19 = y.job19 = null; x.job19h = hy; y.job19h = hx; } }); }
      return Cs.sort((a, b) => b.pr - a.pr).slice(0, 14); };
    const ks = ["bal", "def", "earn"], st = {}; ks.forEach(k => { st[k] = { inc: null, q: [] }; });
    while (out.evals < 70) { let any = false;
      for (const k of ks) { const s = st[k], b = best(k); if (s.inc !== b) { s.inc = b; load41(b.sn); s.q = nbs(k); out.rounds++; }
        while (s.q.length) { const c = s.q.shift(); load41(s.inc.sn); const s0 = sig41(); try { c.ap(); } catch (e) { continue; } if (sig41() === s0) continue; yield* ev(); any = true; break; }
        yield; }
      if (!any) break; }
    const bb = best("bal"); load41(bb.sn); out.best = out.cur = bb; C.done = true; }
  optMulti27 = (prev => function* (out) { if (!CAND_ON41) return yield* prev(out); return yield* gen41(out); })(optMulti27);

  /* ---------- 候補を選ぶ ---------- */
  const KN41 = { def: ["🛡", "守り重視"], bal: ["🤝", "つり合い"], earn: ["💎", "稼ぎ重視"] };
  /* 候補の選び方：見方ごとに、試した並びの一番（今と同じ並び・もう出した並びは除く）。
     ただし「今」かもう出した候補に、守り（守りの損）も稼ぎ（💎）も負けている並びは出さない（選ぶ意味がない）。
     守り重視は今より守れるもの、稼ぎ重視は今より稼ぐものだけ。つり合いはその間に入るもの（CMP の「掘る1・戦う2」の形）も出す */
  const ern41 = r => r.e.dp + r.e.val;
  function pick41(C) { const base = C.base, recs = C.recs, out = [];
    const dom = (o, r) => o.loss <= r.loss + 1 && ern41(o) >= ern41(r) - 0.01;   /* o が r に守りも稼ぎも負けていない */
    for (const k of ["def", "bal", "earn"]) {
      /* 12/16 本人の目視テスト：つり合い案が「入口の守り部屋を空にして全員を道場へ」を出した。守り部屋を空にする案は出さない（魔物が守り部屋の数より少ないときは別） */
      const GD = dens41().filter(i => { try { return roleOf86(S.path[i]) === "guard"; } catch (e) { return false; } }), emptyG = r => { if (!r.sn || S.mons.length < GD.length) return false; const H = new Set(r.sn.map(v => v[1])); return GD.some(i => !H.has(i)); };
      const L = recs.filter(r => r !== base && r.sig !== base.sig && !out.some(o => o.r.sig === r.sig) && !emptyG(r)
        && (k !== "def" || r.loss < base.loss - Math.max(5, base.loss * 0.02)) && (k !== "earn" || ern41(r) > ern41(base) + 0.5)).sort((a, b) => f41(b, k) - f41(a, k));
      const r = L.find(r => !dom(base, r) && !out.some(o => dom(o.r, r)));
      if (r) out.push({ k, r }); }
    return out; }
  /* 何夜ぶんかの結果を足す（夜の数で重みづけ）。lv は dngGen27 と同じ決め方 */
  const merge41 = (a, b, nm) => { if (!a) return b; if (!b) return a; const n = a.n + b.n, w = (x, y) => (x * a.n + y * b.n) / n;
    const v = { n, li: a.li, downs: a.downs + b.downs, lord: a.lord + b.lord, deep: w(a.deep, b.deep), esc: w(a.esc, b.esc), md: w(a.md, b.md), left: w(a.left, b.left), minLeft: Math.min(a.minLeft, b.minLeft), stolen: w(a.stolen, b.stolen), lossHP: w(a.lossHP, b.lossHP) };
    v.lv = v.downs >= n * 0.5 ? 3 : v.downs >= 1 || v.left < 0.55 || v.md >= nm * 0.6 || v.esc >= 2 ? 2 : v.lord >= n * 0.25 || v.esc >= 0.6 || v.md >= Math.max(2, nm * 0.3) ? 1 : 0; return v; };
  /* 守りの差が運の範囲か：やられる魔物・逃げる勇者・主の傷が、どれも小さい差 */
  const same41 = rows => { if (rows.length < 2) return false; const nm = Math.max(1, S.mons.filter(m => m.home != null).length), lo = Math.min(...rows.map(o => o.d.n)), f = lo >= 4 ? 1 : lo >= 2 ? 1.3 : 1.8;
    const ds = rows.map(o => o.d), mx = g => Math.max(...ds.map(g)) - Math.min(...ds.map(g));
    return mx(d => d.md) <= Math.max(0.6, nm * 0.12) * f && mx(d => d.esc) <= 0.6 * f && mx(d => 1 - d.left) <= 0.12 * f && mx(d => d.downs / d.n) <= 0.13 * f; };

  /* ---------- 押したとき ---------- */
  function press41(mode) {
    const title = mode === "bat" ? "⚔ 戦いおまかせ" : "🪄 おまかせ", T0 = performance.now();
    const W = wait27(title, "並びをいろいろ変えて、勇者と戦わせてくらべています…"); BUSY27 = 1; const end = () => { BUSY27 = 0; W.close(); };
    const dk0 = dng23, fc0 = dk0 && dk0.v && !dk0.v.stale27 && dk0.key === dngKey27() ? dk0.v : null;   /* 押す前の画面の予報（夜8回）。「今」の行に使う */
    const s0 = AUTO27.soft; AUTO27.soft = 4000;   /* 候補を3つ出すので、探す持ち時間を少し長く（3秒→4秒。結果は8秒以内：探す4.6秒まで＋確かめ6.2秒まで＋描き直し。後半・CPU4倍遅くで描き直しに約1秒） */
    setTimeout(() => { try { finishPreAsync27(4600, () => { try { verify41(mode, T0, W, fc0, end); } catch (e) { console.error(e); end(); fallback41(mode); } }, W); } catch (e) { console.error(e); end(); fallback41(mode); } finally { AUTO27.soft = s0; } }, 0);
    const watch = () => { if (!document.querySelector(".wait27")) { BUSY27 = 0; return; } setTimeout(watch, 300); }; setTimeout(watch, 300); }
  /* 候補が作れなかったとき（先回りが別の並びの答えだった など）は、今までのおまかせ */
  function fallback41(mode) { try { if (mode === "bat") { const W = wait27("⚔ 戦いおまかせ", "勇者と戦わせてくらべています…"); BUSY27 = 1; battleAuto30w41(null, W); } else smartAuto27(); } catch (e) { console.error(e); modal = null; render(); } }
  let battleAuto30w41 = null;

  /* 選んだ候補を、残りの持ち時間で夜を足して確かめる（夜1回の点は「主が倒れる／倒れない」の1回でゆれる）。結果は8秒以内に出す */
  function verify41(mode, T0, W, fc0, end) {
    const C = CAND41; if (!C || !C.base || C.key !== key27() || !PRE27.done) { end(); return fallback41(mode); }
    const orig = snap41(), b30 = S.bat30, nm = Math.max(1, S.mons.filter(m => m.home != null).length), picks = pick41(C);
    const rows = [{ k: "now", r: C.base, d: fc0 || C.base.d }].concat(picks.map(p => ({ k: p.k, r: p.r, d: p.r.d })));
    const DL = T0 + 6200; let i = 0, g = null, upto = {};
    rows.forEach(o => { upto[o.k] = o.d ? o.d.n : 0; });
    const tick = () => { try { if (W.cancelled) { end(); return; } if (!S || N) { end(); modal = null; return render(); }
        const t0 = performance.now();
        while (performance.now() - t0 < 40) {
          if (!g) { const need = rows.filter(o => upto[o.k] < 8); if (!need.length || performance.now() > DL - 250) break;
            const o = need.reduce((a, b) => upto[b.k] < upto[a.k] ? b : a); const a = upto[o.k], b = Math.min(8, a + 2);
            load41(o.r.sn); g = { o, b, it: dngGen27({ morning: 1, n: b, t0: a, noDaily: 1, slice: SL27 }) }; const r = g.it.next(); load41(orig); if (r.done) { o.d = merge41(o.d, r.value, nm); upto[o.k] = b; g = null; } continue; }
          const r = g.it.next(); if (r.done) { g.o.d = merge41(g.o.d, r.value, nm); upto[g.o.k] = g.b; g = null; } }
        if (g && performance.now() < DL) return setTimeout(tick, 0);
        if (!g && rows.some(o => upto[o.k] < 8) && performance.now() < DL - 250) return setTimeout(tick, 0);
        if (g) { try { g.it.return(); } catch (e) {} g = null; }
      } catch (e) { console.error(e); }
      end(); show41(mode, rows, orig, b30, nm); };
    W.set("候補を確かめています…"); setTimeout(tick, 0); }

  /* ---------- 結果の画面 ---------- */
  let V41 = null;
  function show41(mode, rows, orig, b30, nm) {
    rows.forEach(o => { o.loss = lossOf41(o.d); o.total = o.r.h * (o.r.e.dp + o.r.e.val) - o.loss; });
    const base = rows[0], want = mode === "bat" ? "def" : "bal", c = rows.find(o => o.k === want);
    /* はじめに選んでおく行：押したボタンの見方の候補が、今よりはっきり良いときだけ（今までと同じ。押すたびに並びが変わらないように） */
    const good = c && (mode === "bat" ? c.loss < base.loss - Math.max(15, base.loss * 0.02) : c.total > base.total + Math.max(20, Math.abs(base.total) * 0.03) && !(c.d.lv > base.d.lv));
    const same = same41(rows), roleNm = { mine: "掘る", fight: "戦う" }, nmR = i => i == null ? "控え" : roomTitle(S, i);
    /* 今の並びとのちがい（部屋の移動・役目の入れかえ）を短く */
    const R0 = (() => { load41(orig); const R = roles41(); return { R, H: new Map(S.mons.map(m => [m.id, m.home])) }; })();
    rows.forEach(o => { if (o.k === "now") { o.mv = []; return; } load41(o.r.sn); const R = roles41(); o.mv = [];
      S.mons.forEach(m => { const h0 = R0.H.get(m.id), r0 = R0.R[m.id] || "fight", r1 = R[m.id] || "fight";
        if (h0 !== m.home) o.mv.push(`${esc(m.nick)} ${esc(nmR(h0))}→<b>${esc(nmR(m.home))}</b>`); else if (r0 !== r1 && roleNm[r0] && roleNm[r1]) o.mv.push(`${esc(m.nick)} ${roleNm[r0]}→<b>${roleNm[r1]}</b>`); }); });
    load41(orig);
    V41 = { mode, rows, orig, b30, sel: good ? want : "now", same, ev: (CAND41 && CAND41.recs.length) || 0 };
    apply41(V41.sel, true);
    window.__cand41r = { mode, sel: V41.sel, same, rows: rows.map(o => ({ k: o.k, n: o.d.n, md: +o.d.md.toFixed(2), esc: +o.d.esc.toFixed(2), left: +o.d.left.toFixed(2), downs: o.d.downs, lv: o.d.lv, inc: o.r.inc, loss: Math.round(o.loss), mv: o.mv.length })), evals: (PRE27.out && PRE27.out.evals) || 0 };   /* 検査用 */
    modal = html41; CV.sig = ""; render(); }
  function apply41(k, first) { const V = V41; if (!V) return; const o = V.rows.find(x => x.k === k); if (!o) return;
    load41(k === "now" ? V.orig : o.r.sn); V.sel = k;
    if (k === "now") { if (V.b30 === undefined) delete S.bat30; else S.bat30 = V.b30; window.__undo27 = null; }
    else { S.bat30 = S.day; window.__undo27 = () => { load41(V.orig); if (V.b30 === undefined) delete S.bat30; else S.bat30 = V.b30; dng23 = { key: "", v: null }; }; }   /* この朝は「毎朝この方針で並べ直す」をしない（ui30 の nextDay） */
    S.undo13 = V.orig.map(v => [v[0], v[1], v[2]]); dng23 = { key: "", v: null }; try { save(); } catch (e) {} }
  const lvI41 = d => DNG23[d.lv] ? DNG23[d.lv][0] : "—";
  const lord41 = d => d.downs ? `倒れる${d.downs}/${d.n}` : 1 - d.left >= 0.05 ? `−${Math.max(1, Math.round((1 - d.left) * 10))}割` : "無傷";
  function html41() { const V = V41; if (!V) return ""; const sel = V.rows.find(o => o.k === V.sel) || V.rows[0];
    let n = 0; const lab = o => o.k === "now" ? "今の並び" : `${"①②③"[n++]} ${KN41[o.k][0]}${KN41[o.k][1]}`;
    const tr = V.rows.map(o => `<button class="c41r${o.k === V.sel ? " on" : ""}" data-a="c41" data-v="${o.k}"><span class="c41n">${lab(o)}</span><span>${lvI41(o.d)}</span><span>${o.d.md.toFixed(1)}</span><span>${o.d.esc.toFixed(1)}</span><span>${lord41(o.d)}</span><span class="c41g">+${Math.round(o.r.inc)}</span><span>${o.k === "now" ? "—" : o.mv.length}</span></button>`).join("");
    const mv = sel.k === "now" ? "今の並びのまま" : sel.mv.length ? sel.mv.slice(0, 6).join("・") + (sel.mv.length > 6 ? ` ほか${sel.mv.length - 6}` : "") : "同じ";
    const fb = (() => { try { const b = typeof fillBoxT2 === "function" ? fillBoxT2(S) : ""; return b; } catch (e) { return ""; } })();
    return `<div class="cand41"><h2>${V.mode === "bat" ? "⚔ 戦いおまかせ" : "🪄 おまかせ"}<small>　押した行の並びになる</small></h2>
      <div class="c41t"><div class="c41h"><span></span><span>予報</span><span>やられる<br>魔物</span><span>逃げる<br>勇者</span><span>主の傷</span><span>💎/日</span><span>動く</span></div>${tr}</div>
      ${V.same ? `<div class="c41s">🎲 守りはほぼ同じ（ちがいは運の範囲）。💎で選んでよい</div>` : V.rows.length === 1 ? `<div class="c41s">ほかに${Math.max(0, V.ev - 1)}通り（掘る↔戦う・部屋の移動）を試したが、守りも💎も今より良い形はなかった</div>` : ""}
      <div class="c41m">${mv}${Math.min(...V.rows.map(o => o.d.n)) < 3 ? `<small class="hint">　（時間内に夜を${Math.min(...V.rows.map(o => o.d.n))}回しか試せていない行がある。数字はめやす）</small>` : ""}</div>${fb}
      <div class="mixbtn18">${V.rows.length > 1 ? `<button data-a="c41undo">↩ 今に戻して閉じる</button>` : ""}<button class="main" data-a="c41ok">OK</button></div></div>`; }
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="c41"],[data-a="c41ok"],[data-a="c41undo"]'); if (!b || !S || N) return; ev.stopImmediatePropagation(); ev.preventDefault();
    const a = b.dataset.a; if (a === "c41") { apply41(b.dataset.v); modal = html41; CV.sig = ""; render(); return; }
    if (a === "c41undo") apply41("now"); const s = V41 && V41.rows.find(o => o.k === V41.sel);
    modal = null; V41 = null; CV.sig = ""; render(); if (s && s.k !== "now") toast(`🪄 ${s.mv.length}か所を変えた（↩ 戻すで戻せる）`); }, true);
  /* ボタン：おまかせ（af19go・rebal）と戦いおまかせ（af30bat）。今までの受け口（document）より先に（window）受ける */
  addEventListener("click", ev => { if (!CAND_ON41) return; const b = ev.target.closest && ev.target.closest('[data-a="af19go"],[data-a="rebal"],[data-a="af30bat"]'); if (!b || !S || N) return;
    ev.stopImmediatePropagation(); ev.preventDefault(); try { if (typeof SW19 !== "undefined") SW19 = null; } catch (e) {}
    press41(b.dataset.a === "af30bat" ? "bat" : "auto"); }, true);
  /* 戦いおまかせの今までの道（候補が作れなかったとき用）：ui30 の battleAuto30 は中に閉じているので、ボタンを押したことにして呼ぶ */
  battleAuto30w41 = (done, W) => { if (W) W.close(); BUSY27 = 0; const on = CAND_ON41; CAND_ON41 = false; try { const b = document.createElement("button"); b.dataset.a = "af30bat"; b.style.display = "none"; document.body.appendChild(b); b.click(); b.remove(); } finally { CAND_ON41 = on; } };
  const st = document.createElement("style"); st.textContent = `/* 候補の表：横画面1枚に入るように、1行1候補。押せる行 */
.cand41 h2{margin:0;font-size:17px}.cand41 h2 small{font-size:12px;color:#c8b8a0;font-weight:400}
.cand41 .c41t{display:flex;flex-direction:column;gap:3px}
.cand41 .c41h,.cand41 .c41r{display:grid;grid-template-columns:minmax(112px,1.6fr) .6fr 1fr 1fr 1.1fr 1fr .6fr;align-items:center;gap:4px;text-align:center}
.cand41 .c41h{font-size:11px;color:#c8b8a0;line-height:1.15}
.cand41 .c41r{width:100%;padding:5px 6px!important;min-height:34px;font-size:15px;border-radius:8px;background:#2a2018;border:1px solid #5a4430;color:#f0e4d0}
.cand41 .c41r.on{background:linear-gradient(#5a3a1a,#3a2410);border-color:#ffc860;box-shadow:0 0 0 1px #ffc86088}
.cand41 .c41n{text-align:left;font-weight:700;white-space:nowrap}.cand41 .c41g{color:#9ff0a0;font-weight:700}
.cand41 .c41s{font-size:13px;color:#ffe0a0}.cand41 .c41m{font-size:12px;color:#e8dcc8;line-height:1.35}
.cand41 .fill30t2{margin:0;padding:4px 8px}
@media (max-width:560px){.cand41 .c41h,.cand41 .c41r{grid-template-columns:minmax(84px,1.4fr) .5fr .9fr .9fr 1fr .9fr .5fr;font-size:13px}}`; document.head.appendChild(st);
})();

/* 12/16 本人の目視テスト（1）：おまかせのあとに守り部屋が空になっていたら、空いた守り部屋へ入れる案（fillPlanT2）をそのまま当てる。魔物が守り部屋の数より少ないときはしない */
autoAll19 = (prev => function (S0) { const r = prev.apply(this, arguments); try { if (S0 === S && !(typeof simS87 === "function" && simS87()) && typeof fillPlanT2 === "function" && typeof roleOf86 === "function") {
  const GD = S0.path.map((R, i) => R && R.kind === "den" && roleOf86(R) === "guard" ? i : -1).filter(i => i >= 0);
  if (GD.some(i => !S0.mons.some(m => m.home === i && !((m.rest || 0) > 0))) && S0.mons.length >= GD.length) { const P = fillPlanT2(S0); P.forEach(([m, f, t]) => { if (GD.includes(t)) { m.home = t; m.job19 = null; m.job19h = t; } else m.home = f; }); } } } catch (e) {} return r; })(autoAll19);
