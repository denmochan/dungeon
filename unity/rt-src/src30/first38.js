/* first38：はじめての人の入口（エージェントU 11/30）
   本人（11/30 9:47）：「友達にやらしたい。初めて触ったら何が何か分からんから、最初はいきなりダンジョンで主の間で召喚されて欲しい。メニュー画面とかなしで」
   決め方：この端末にセーブがない人（＝はじめての人）だけ。セーブがある人は今までどおりタイトルから。
   1) 開いたら、タイトル・難易度・キキの2Dの案内・「序」の紙を出さずに、歩く画面の主の間で召喚の場面（魔法陣・光・一言）。3秒ほどで動ける。難易度は「ふつう」
      （序の紙は「記憶とかけら」であとから読める）
   2) そのあと、歩く画面のまま「いまやること」を1つずつ1行で出す（話しかける → 歩く → 部屋 → 次の日へ → 店 → 迎え撃つ）。
      前の案内は2Dの画面（いまは遊ばない画面）の説明が12枚で、文字が多かった
   3) タイトル（難易度・データを消す・バックアップ…）は「⋯ほか → 🏠 タイトル」から開ける。データを消したら、また召喚から
   スイッチ：FIRST_ON38（?first38 / ?first38=0 で試せる） */
var FIRST_ON38 = true;   /* はじめての人の通し（召喚〜4日目の朝）・セーブありの入り方・precheck が通ったので true（11/30 エージェントU） */
try { const q = /[?&]first38(?:=(\d))?/.exec(location.search); if (q) FIRST_ON38 = q[1] !== "0"; } catch (e) {}

(() => {
  if (!FIRST_ON38) return;
  const css = document.createElement("style"); css.textContent = `
.fs38{position:fixed;inset:0;z-index:9800;pointer-events:auto;overflow:hidden;font-family:"Shippori Mincho B1","Noto Sans JP",serif}
.fs38 .bk{position:absolute;inset:0;background:#000;transition:opacity .9s ease}
.fs38 .pc{position:absolute;left:50%;top:70%;width:min(560px,92vw);height:min(560px,92vw);transform:translate(-50%,-50%) perspective(700px) rotateX(66deg);transform-origin:50% 50%}
.fs38 .pc svg{width:100%;height:100%;color:#c58cff;filter:drop-shadow(0 0 10px #a050ff) drop-shadow(0 0 26px #7a2cff);opacity:0;transform:scale(.4);transition:opacity 1s ease,transform 1.4s cubic-bezier(.2,.8,.2,1)}
.fs38.s1 .pc svg{opacity:1;transform:scale(1)}
.fs38 .pc svg .runes{transform-origin:100px 100px;animation:fs38r 9s linear infinite}@keyframes fs38r{to{transform:rotate(360deg)}}
.fs38 .bm{position:absolute;left:50%;bottom:30%;width:220px;height:0;transform:translateX(-50%);background:radial-gradient(ellipse 50% 100% at 50% 100%,#fff6ff 0%,#e2c2ffcc 22%,#a868ff55 55%,#a868ff00 100%);filter:blur(10px);transition:height .8s ease-out,opacity .6s}
.fs38 .bm::after{content:"";position:absolute;left:50%;bottom:0;width:36px;height:100%;transform:translateX(-50%);background:linear-gradient(to top,#ffffff,#f0e0ff99 60%,#f0e0ff00);filter:blur(4px)}
.fs38.s2 .bm{height:75%}
.fs38 .fl{position:absolute;inset:0;background:radial-gradient(circle at 50% 70%,#fff,#f0e0ff 40%,#d8b8ff);opacity:0;pointer-events:none;transition:opacity .25s}
.fs38.s3 .fl{opacity:1}.fs38.s4 .fl{opacity:0;transition:opacity 1.1s ease}
.fs38.s4 .bk{opacity:0}.fs38.s4 .pc svg,.fs38.s4 .bm{opacity:0;transition:opacity 1.2s}
.fs38.s1 .bk{opacity:.55}
.fs38 .tx{position:absolute;left:0;right:0;top:18%;text-align:center;color:#f6ecff;font-size:22px;line-height:1.8;letter-spacing:.08em;text-shadow:0 0 12px #7a2cff,0 2px 4px #000}
.fs38 .tx span{display:block;opacity:0;transform:translateY(6px);transition:opacity 1s,transform 1s}.fs38 .tx span.on{opacity:1;transform:none}
.fs38.s5 .tx{opacity:0;transition:opacity 1.2s}
.fs38.s5{pointer-events:none}
body.f38s #fp26 .dm30,body.f38s #fp26 .f26top,body.f38s #fp26 .f26hint,body.f38s #fp26 .f26stick,body.f38s #fp26 .f26map,body.f38s #fp26 .f26talk,body.f38s #fp26 .f26where,body.f38s #fp26 .dst30,body.f38s #fp26 .f26lab,body.f38s .cc30e{visibility:hidden!important}
.fg38{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9000;max-width:min(470px,calc(100vw - 32px));box-sizing:border-box;display:flex;align-items:center;gap:8px;
  background:#fff8e6;color:#2a1c0e;border-radius:12px;padding:7px 8px 7px 12px;font:15px/1.4 "Noto Sans JP",sans-serif;box-shadow:0 4px 16px #000a;animation:fg38in .35s ease-out}
.fg38 b{color:#a0400a}.fg38 .k{font-size:18px}.fg38 .sk{flex:0 0 auto;border:0;background:#0000;color:#8a6a4a;font-size:20px;padding:0 4px;min-width:0;min-height:0;line-height:1}
@keyframes fg38in{from{opacity:0;transform:translate(-50%,-8px)}}
.fg38.md38{top:calc(4px + env(safe-area-inset-top,0px));z-index:99999}.fg38 .go38{flex:0 0 auto;background:#a0400a;color:#fff;border:0;border-radius:9px;padding:5px 10px;font:700 14px "Noto Sans JP",sans-serif;min-height:0}
body.pan30 .fg38{left:auto;right:calc(max(10px,env(safe-area-inset-right)) + 4px);top:auto;bottom:10px;transform:none;animation:none}
.hl38{box-shadow:0 0 0 3px #ffd36a,0 0 14px 4px #ffb340!important;animation:hl38 1s ease-in-out infinite!important;position:relative;z-index:3}
@keyframes hl38{50%{box-shadow:0 0 0 3px #ffd36a,0 0 4px 1px #ffb34055!important}}
`; document.head.appendChild(css);

  const sv = () => { try { save(); } catch (e) {} };
  const F38 = () => S && S.first38;

  /* ---------- 1) 召喚の場面 ---------- */
  let cover = null;
  function makeCover() { if (cover && cover.isConnected) return cover; cover = document.createElement("div"); cover.className = "fs38";
    let svg = ""; try { svg = circleSvg("spin"); } catch (e) {}
    cover.innerHTML = `<div class="bk"></div><div class="pc">${svg}</div><div class="bm"></div><div class="fl"></div><div class="tx"><span>……目が覚めた。</span><span>ここは、わたしのダンジョン。</span></div>`;
    document.body.appendChild(cover); document.body.classList.add("f38s"); return cover; }
  /* 主の間の玉座の前の壇に立って、入口のほうを向く（足もとの魔法陣を見下ろしてから、顔を上げる） */
  function placeLord() { const F = window.__fp26; if (!F || !F.rooms) return false; const L = lordIdx(S), R = F.rooms[L]; if (!R) return false;
    try { window.__place30(F, L, R); } catch (e) {}
    const la = (R.acts || []).find(a => a.lord); if (la) { F.P.x = la.x; F.P.z = R.Z + la.z + 3; F.P.yaw = Math.PI; }   /* 主の立ち位置の3m手前（壇の上）。玉座の主の札は背中側で見えない */
    F.P.pit = -0.95; F.P.auto = null; greet(); return true; }
  /* 出迎え：入口の層の1体を、主の間の壇の前へ連れてくる（はじめは魔物が入口の層の奥にいて、主の間から80m・歩いて1分かかった。
     会う前に「どこへ行けば？」で止まった：U の通しで発見）。話しかけたら、もとの層へ戻す */
  let G38 = null;
  function greet() { try { const F = window.__fp26, L = lordIdx(S), R = F.rooms[L], la = (R.acts || []).find(a => a.lord); if (!la || G38) return;
    const R0 = F.rooms.find(r => r.i !== L && (r.acts || []).some(a => a.m && !a.lord && !a.hero)); if (!R0) return;
    const a = R0.acts.find(a => a.m && !a.lord && !a.hero && a.mode !== "sleep") || R0.acts.find(a => a.m && !a.lord && !a.hero); if (!a) return;
    /* GR 11/30：坂・壇の上でなく、壇の前の下の平らな床に立たせる（前後1.5mが同じ高さの所。主の間の形が変わって la.z+9 が坂にかかっても） */
    const fh = (zz) => { try { return R.F && R.F.fh ? R.F.fh(la.x, zz) : 0; } catch (e) { return 0; } }, flat = zz => { const h = fh(zz); return Math.abs(fh(zz - 1.5) - h) < 0.01 && Math.abs(fh(zz + 1.5) - h) < 0.01 && (!F.where || F.where(la.x, R.Z + zz)); };
    let z = la.z + 9; for (let d = 0; d <= 12; d += 0.5) { const zz = la.z + 9 + d; if (fh(zz) < 0.01 && flat(zz)) { z = zz; break; } }
    const keep = { x: a.x, z: a.z, hx: a.hx, hz: a.hz, tx: a.tx, tz: a.tz, stay: a.stay, mode: a.mode, look: a.look, fixd: a.fixd };
    R0.acts.splice(R0.acts.indexOf(a), 1); R.acts.push(a);
    Object.assign(a, { x: la.x, z, hx: la.x, hz: z, tx: la.x, tz: z, stay: true, walking: false, wait: 999, mode: "idle", look: [la.x, la.z + 3], fixd: 1, keep29: 1, l30: null });
    /* GR 11/30：keep29＝昼の動き（life30）に引き受けさせない。前は 0.25秒後に life30 が stay を外し、迎えの子が主の間を歩き回って
       主（坂の上）に寄ってきた。坂（36°）の上で坂を上る向きに立つと、体の手前の半分が坂に埋まった（本人スクショ 11/30 20:23） */
    G38 = { a, R, R0, keep }; } catch (e) { console.warn("first38", e); } }
  function ungreet() { if (!G38) return; try { Object.assign(G38.a, { stay: false, wait: 2, fixd: 0, look: null, keep29: 0 }); } catch (e) {} REL38 = G38; G38 = null; }   /* 放すだけ（目の前で消えると変なので、主の間を少し歩いて、主の間を出たらもとの層へ） */
  /* 11/30 V（本人「主人の間におるやつ動かせない」）：放した子は、歩く画面を開いているあいだずっと主の間に立っていた（住みかは入口の層のまま）。
     話しかけて「部屋を変える」を押しても住みかの層は出ず「行ける部屋がない」になった。主の間を出たら（見えない所で）住みかの層へ戻す */
  let REL38 = null;
  setInterval(() => { try { const B = REL38; if (!B) return; const F = window.__fp26; if (!F || !F.rooms || F.rooms[B.R.i] !== B.R) { REL38 = null; return; }
    const zc = R => R.Z + ((R.ZS || 0) + (R.ZE || 0)) / 2, cur = F.rooms.reduce((b, R) => Math.abs(zc(R) - F.P.z) < Math.abs(zc(b) - F.P.z) ? R : b, F.rooms[0]);   /* 立っている層（fp30 の curRoom と同じ決め方） */
    if (cur === B.R) return; REL38 = null; const k = B.R.acts.indexOf(B.a); if (k < 0) return; B.R.acts.splice(k, 1);
    if (B.a.m && B.a.m.home === B.R0.i && B.R0.acts && !B.R0.acts.some(q => q.m && q.m.id === B.a.m.id)) { Object.assign(B.a, B.keep, { walking: false, wait: 2 }); B.R0.acts.push(B.a); } } catch (e) { REL38 = null; } }, 700);
  function summon() { const c = makeCover(); let k = 0; const old = document.getElementById("fp26") ? null : window.__fp26;   /* データを消した直後は、閉じた前の歩く画面の __fp26 が残っている。新しく開くのを待つ */
    const wait = () => { const F = window.__fp26, R = F && F !== old && document.getElementById("fp26") && F.rooms && F.rooms[lordIdx(S)];
      if (!(R && R.mb) && k++ < 150) { setTimeout(wait, 100); return; }   /* 主の間の絵ができるまで（最大15秒）。できなくても先へ進む */
      placeLord(); go(); };
    const go = () => { const SL = window.__f38sl || 1, T = (ms, f) => setTimeout(() => { try { f(); } catch (e) {} }, ms * SL),   /* __f38sl：撮影用に遅くする */ sp = c.querySelectorAll(".tx span");
      T(50, () => c.classList.add("s1")); T(500, () => sp[0].classList.add("on")); T(1200, () => c.classList.add("s2")); T(1500, () => sp[1].classList.add("on"));
      T(1900, () => { c.classList.add("s3"); try { sfx16("win"); } catch (e) {} });
      T(2200, () => { c.classList.add("s4"); placeLord();   /* 光のあいだに、もう一度立ち位置を合わせる（読みこみ中に少し動くことがある） */
        const F = window.__fp26, t0 = performance.now(); const up = () => { const t = Math.min(1, (performance.now() - t0) / (1000 * SL)); if (F && F.P) F.P.pit = -0.95 + (0.77 * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(up); }; requestAnimationFrame(up); });
      T(3100, () => { c.classList.add("s5"); document.body.classList.remove("f38s"); const F = F38(); if (F) { F.sum = 1; sv(); } });   /* ここから動ける */
      T(4600, () => { c.remove(); cover = null; }); };
    wait(); }

  /* はじめての人の始め方：今の「▶ はじめる」と同じ（ふつう・新しい周回）。キキの2Dの案内・序の紙・前の歩く画面の案内は出さない */
  function begin38() { title = false; altar = false; diffScr = false; modal = null;
    try { setDiff15(S, 0); } catch (e) {} S.diffOk23 = true;
    S.tut = typeof TUT !== "undefined" ? TUT.length : 99;
    try { kk25(S).pro = 1; } catch (e) {}
    S.help30 = Object.assign(S.help30 || {}, { w: 1 });
    S.first38 = { i: 0, sum: 0 }; G38 = null;   /* データを消してやり直したとき：前の出迎えの子は、作り直した歩く画面にはもういない */
    makeCover(); save();
    setTimeout(() => { try { enterGame(); } catch (e) { console.warn("first38", e); } summon(); }, 0); }

  let fresh = false; try { fresh = !localStorage.getItem(SAVE9) && !SAVED_AT && S && S.day <= 1 && !S.diffOk23 && !(metaOf8(S).runs > 0); } catch (e) {}
  if (fresh) begin38();
  /* 読みこみ直したら（召喚の途中で閉じた）召喚からやり直す */
  else if (S && S.first38 && !S.first38.sum && S.day <= 1) { title = false; S.tut = typeof TUT !== "undefined" ? TUT.length : 99; makeCover(); setTimeout(() => { try { enterGame(); } catch (e) {} summon(); }, 0); }

  /* ---------- 2) 歩く画面で「いまやること」を1つずつ ---------- */
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.hidden && getComputedStyle(el).visibility !== "hidden"; };
  const fpq = s => document.querySelector("#fp26 " + s);
  const dmb = d => fpq(`.dm30 [data-d="${d}"]`);
  const backB = () => [...document.querySelectorAll('#app .bar20 [data-a="pgback"], .pan30x')].find(vis);   /* 部屋・育成から歩く画面へ戻るボタン（画面によって「◀ 歩く画面へ」「✕ 歩く画面へ」） */
  const raid = () => { try { return isRaid9(S); } catch (e) { return false; } };
  /* t：文（関数なら毎回作る）・hl：光らせる所・done：済んだら次へ・day：この日から */
  const STEPS = [
    { t: () => "💬 <b>話しかけて</b>みよう", hl: () => fpq(".f26talk:not([hidden])"), done: () => vis(fpq(".f26menu")) },
    { t: () => "左下で<b>歩ける</b>。▲<b>上の層へ</b> をタップでも", hl: () => fpq(".f26stick"), done: () => { try { const P = window.__fp26.P; if (F38().p0 == null) { F38().p0 = [P.x, P.z]; return false; } return Math.hypot(P.x - F38().p0[0], P.z - F38().p0[1]) > 3; } catch (e) { return false; } }, end: ungreet },
    { t: () => "🏠<b>部屋</b>で、魔物の役目を変えられる", hl: () => dmb("room30"), done: () => document.body.classList.contains("pan30"), skipIf: () => document.body.classList.contains("pan30") },
    { t: () => { const b = backB(); return `見たら <b>${b ? esc(b.textContent.trim()) : "✕"}</b> で戻る`; }, hl: () => backB(), done: () => !document.body.classList.contains("pan30"), inPan: 1 },
    { t: () => raid() ? "⚔<b>迎え撃つ</b>を押そう" : "☀️<b>次の日へ</b>を押そう", hl: () => dmb("nextday"), done: () => S.day > sd() || !!N },
    { day: 2, t: () => "🛒<b>店</b>で仲間と<b>宿舎</b>が手に入る（宿舎の1つ目はタダ）", hl: () => dmb("shop"), done: () => false, clk: "shop" },
    /* T3 11/30（Y2：掘るの窓が出た瞬間に案内が消え、そのまま終わった。掘った部屋は空のまま）：掘る → 型を選んで掘る → 空いた部屋に入れる → 次の日へ、を1行ずつ */
    { day: 2, t: () => "⛏<b>掘る</b>で部屋をふやそう", hl: () => dmb("dig"), done: () => digOn(), skipIf: () => S.path.length >= MAX_PATH },   /* clk は付けない：押したときの next と、窓が開いた done の next が重なって、次の1行（型を選んで掘る）を飛ばした */
    { day: 2, md: 1, t: () => "役目を選んで <b>⛏ 掘る</b>（迷ったら<b>⛏採掘部屋</b>で稼ぐ）", hl: () => document.querySelector('.mbox [data-a="dig13"]'), done: () => dens() > (F38().n0 ?? 99), back: () => !digOn() },
    { day: 2, t: () => `新しい部屋は空っぽ → <button class="go38">🏚 魔物を入れる</button>`, done: () => !fillPlanT2(S).length },
    { day: 2, t: () => raid() ? "⚔ 勇者が来た！ <b>迎え撃つ</b>" : "☀️<b>次の日へ</b>。3日目の夜に<b>勇者</b>が来る", hl: () => dmb("nextday"), done: () => S.day > sd() || !!N },
    { day: 3, raid: 1, t: () => "⚔ 勇者が来た！ <b>迎え撃つ</b>", hl: () => dmb("nextday"), done: () => !!N || S.raidsWon > 0 || S.day > sd() },
    { day: 3, t: () => "わからない時は <b>⋯ほか → ❓遊び方</b>", hl: () => dmb("more30"), done: () => false, clk: "more30", auto: 7000 },
  ];
  let chip = null, hlEl = null, shownAt = 0;
  const unhl = () => { if (hlEl) hlEl.classList.remove("hl38"); hlEl = null; };
  const hide = () => { unhl(); if (chip) { chip.remove(); chip = null; } };
  const next = () => { const F = F38(); if (!F) return; const st0 = STEPS[F.i]; if (st0 && st0.end) try { st0.end(); } catch (e) {} F.i++; F.k = 0; F.sd = null; F.n0 = dens(); sv(); hide(); };
  /* T3：その案内が出はじめた日（「次の日へ」が済んだかを、1日目かどうかでなく、出はじめた日から見る。16日目に案内をもう一度見ても飛ばされない） */
  function sd() { const F = F38(); return F && F.sd != null ? F.sd : S.day; }
  function dens() { try { return S.path.filter(r => r && r.kind === "den").length; } catch (e) { return 0; } }
  function digOn() { return typeof digModal !== "undefined" && modal === digModal; }
  /* 🏚 魔物を入れる：おまかせの結果にある「空いた部屋に入れる案」（fix27 の fillPlanT2・押した所の fillT2）と同じことをする */
  function fill38() { try { const b = document.createElement("button"); b.dataset.a = "fillT2"; b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); } catch (e) { console.warn("first38", e); } }
  /* 案内の札を押したら、その案内はとばす（押せない・分からないで止まらないように） */
  document.addEventListener("click", ev => { const d = ev.target.closest && ev.target.closest(".dm30 [data-d]"); const F = F38(); if (!d || !F || F.done) return; const st = STEPS[F.i]; if (st && st.clk === d.dataset.d) setTimeout(next, 0); }, true);
  setInterval(() => { try {
    const F = F38(); if (!FIRST_ON38 || !F || F.done || !F.sum || typeof S === "undefined" || !S) { hide(); return; }
    if (F.i >= STEPS.length) { F.done = 1; sv(); hide(); return; }
    const st = STEPS[F.i], fp = document.getElementById("fp26"), pan = document.body.classList.contains("pan30");
    if (F.sd == null) { F.sd = S.day; if (F.n0 == null) F.n0 = dens(); }
    if (st.done()) { next(); return; }
    if (st.skipIf && st.skipIf()) { F.i++; F.sd = null; sv(); hide(); return; }
    if (st.back && st.back() && !N) { F.i--; F.sd = null; sv(); hide(); return; }   /* 掘るの窓を「やめる」で閉じた：もう一度「⛏掘る」から */
    /* 出さないとき：夜・ほかの画面（報告・店・宝箱…）が上にある・2Dの画面・まだその日でない */
    const busy = !fp || N || (typeof title !== "undefined" && title) || (modal && !(st.md && digOn())) || (typeof stage !== "undefined" && stage) || (typeof queue !== "undefined" && queue.length) || document.querySelector(".kk25ov,#qn30,.hp30e,.dmx30,.fs38,.prep37,.lj30") || (pan && !st.inPan) || (!pan && st.inPan) || (st.day && S.day < st.day) || (st.raid && !raid()) || (F.i > 0 && vis(fpq(".f26menu")));   /* 話している窓の上には重ねない */
    if (busy) { hide(); return; }
    const html = `<span class="k">🦇</span><span>${st.t()}</span><button class="sk" aria-label="とばす">›</button>`;
    if (!chip) { chip = document.createElement("div"); chip.className = "fg38"; document.body.appendChild(chip); shownAt = Date.now(); chip.dataset.h = "";
      chip.addEventListener("pointerdown", e => e.stopPropagation()); chip.addEventListener("click", e => { e.stopPropagation(); if (e.target.closest && e.target.closest(".go38")) { fill38(); return; } if (Date.now() - shownAt < 600) return; next(); }); }
    chip.classList.toggle("md38", !!st.md);   /* 掘るの窓の上：窓の見出し（⛏ 大部屋を掘る）の所に出す */
    if (chip.dataset.h !== html) { chip.dataset.h = html; chip.innerHTML = html; }
    const h = st.hl && st.hl(); if (h !== hlEl) { unhl(); if (h) { h.classList.add("hl38"); hlEl = h; } }
    if (st.auto) { F.k = (F.k || 0) + 400; if (F.k > st.auto) next(); }
  } catch (e) { console.warn("first38", e); } }, 400);

  /* ❓遊び方の「キキの案内をもう一度」：召喚から始めた人には、歩く画面の案内をもう一度（2Dの案内は今は遊ばない画面の説明なので） */
  /* T3 11/30（Y2：16日目の人が ❓遊び方・タイトルの「チュートリアルをもう一度」を押すと、昔の2Dのキキの案内が「新しい主さま」で始まった）：
     召喚から始めた人もそうでない人も、この1行の案内を最初から（2Dの案内はもう出さない）。タイトルからなら、歩く画面へ入って出す。
     難易度をまだ選んでいない（周回の始め）ときは、タイトルの流れ（難易度・保管庫）を飛ばさないよう、案内の用意だけして「▶ はじめる」を待つ */
  document.addEventListener("click", ev => { const b = ev.target.closest && (ev.target.closest('.hp30e [data-h="tut"]') || ev.target.closest('[data-a="tut"]')); if (!b || !S) return;
    ev.stopImmediatePropagation(); ev.preventDefault(); const ov = b.closest(".hp30e"); if (ov) ov.remove();
    S.first38 = Object.assign(S.first38 || {}, { i: 0, done: 0, k: 0, sum: 1, sd: null, n0: null, p0: null });
    S.tut = typeof TUT !== "undefined" ? TUT.length : 99; try { kk25(S).pro = 1; } catch (e) {}
    try { if (typeof title !== "undefined" && title) { if (typeof freshRun15 === "function" && freshRun15(S) && !S.diffOk23) { sv(); toast("▶ はじめる のあとで、案内が出る"); return; } enterGame(); } else { modal = null; render(); } } catch (e) { console.warn("first38", e); }
    sv(); }, true);

  /* ---------- 3) ⋯ほか → 🏠 タイトル（難易度・データを消す・バックアップ・引き継ぎ…はタイトルから） ---------- */
  if (typeof DM30X !== "undefined" && !DM30X.some(x => x[0] === "title38")) DM30X.push(["title38", "🏠", "タイトル（設定・データ）"]);
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('#fp26 .dmx30 [data-d="title38"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault();
    try { const m = b.closest(".dmx30"); if (m) m.remove(); hide(); const x = document.querySelector('#fp26 [data-f="x"]'); if (x) x.click();
      title = true; modal = null; roomSel = roomOpen = null; page20 = null; save(); render(); } catch (e) { console.warn("first38", e); } }, true);
  /* タイトルで「データを消す」をしたら、はじめての人と同じく召喚から */
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="wipe2"]'); if (!b) return;
    setTimeout(() => { try { if (S && S.day <= 1 && !S.raidsWon) { const x = document.querySelector('#fp26 [data-f="x"]'); if (x) x.click(); begin38(); } } catch (e) { console.warn("first38", e); } }, 30); }, true);
})();
