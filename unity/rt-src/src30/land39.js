/* land39：Android では、最初のタップで全画面＋横向きに固定する（エージェントV 11/30・本人OK 12:38）
   友達の Android（アプリ内ブラウザ・縦のまま）で、main30 の「90度まわして見せる」形のまま遊んで、進化の画面が画面の外にはみ出して止まった。
   本物の横向きにできる所（screen.orientation.lock がある Chrome など）では、最初のタップで requestFullscreen → screen.orientation.lock("landscape") を試す。
   ・失敗したら（iPhone・アプリ内ブラウザ・許されない所）黙って今の「まわして見せる」形のまま（main30 の land30 は予備として残す）
   ・全画面を抜けたら、次のタップでもう1回だけ試す（しつこくしない。2回まで）
   ・⋯ほか →「📱 全画面で横にする」で切りかえ（この端末に覚える）
   ・ホーム画面から開いたとき（rt.webmanifest：display fullscreen・orientation landscape）は、もとから横なので何もしない
   スイッチ：LAND_ON39（?land39=0 で切って試せる） */
var LAND_ON39 = true;
try { const q = /[?&]land39(?:=(\d))?/.exec(location.search); if (q) LAND_ON39 = q[1] !== "0"; } catch (e) {}
(() => {
  if (!LAND_ON39) return;
  const off = () => { try { return localStorage.getItem("land39") === "0"; } catch (e) { return false; } };
  const app = () => { try { return matchMedia("(display-mode: fullscreen)").matches || matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; } };
  const can = () => { const d = document.documentElement; return !!((d.requestFullscreen || d.webkitRequestFullscreen) && screen.orientation && typeof screen.orientation.lock === "function"); };
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let tries = 0, busy = false;
  function go() { if (busy || tries >= 2 || off() || app() || fsEl() || !can()) return; busy = true; tries++;
    const d = document.documentElement, rq = d.requestFullscreen ? () => d.requestFullscreen({ navigationUI: "hide" }) : () => d.webkitRequestFullscreen();
    let p; try { p = rq(); } catch (e) { busy = false; return; }
    /* 描き直し（render）はしない：最初のタップのすぐあとに窓を作り直して、そのタップ（「閉じる」など）が消えていた・開いた窓のスクロールが先頭にもどった（V2）。
       並びは CSS（land30・yk30 の印）で変わるので、印だけ付け直す（向きが変われば resize でも付け直る） */
    let ok = false; Promise.resolve(p).then(() => { ok = true; return screen.orientation.lock("landscape"); }).catch(() => {}).then(() => { busy = false; if (!ok && !fsEl()) return; setTimeout(() => { try { land30(); } catch (e) {} try { yk30(); } catch (e) {} }, 300); }); }
  /* click はタップの「ユーザーの操作」に数えられる（全画面はその中でしか開けない）。ゲームの操作はそのまま通す */
  document.addEventListener("click", () => { try { go(); } catch (e) { busy = false; } }, true);
  document.addEventListener("fullscreenchange", () => { try { if (!fsEl() && screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {} });
  /* ⋯ほか に切りかえ（全画面にできる端末だけ） */
  if (can() && typeof DM30X !== "undefined" && !DM30X.some(x => x[0] === "land39")) DM30X.push(["land39", "📱", "全画面で横にする（切りかえ）"]);
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="land39"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault();
    try { const m = b.closest(".dmx30"); if (m) m.remove(); } catch (e) {}
    const now = !off(); try { localStorage.setItem("land39", now ? "0" : "1"); } catch (e) {}
    if (now) { try { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} try { toast("全画面・横の固定をやめた（⋯ほか でもどせる）"); } catch (e) {} }
    else { tries = 0; go(); try { toast("全画面で横にする"); } catch (e) {} } }, true);
})();

/* ---------- 回して見せているとき（html.land30）の指のスクロール（エージェントV2 11/30） ----------
   友達（はち・Android のアプリ内ブラウザ縦のまま）「スクロールできん画面が多い」。Y2 も：店の3枚目（SSRが買えない）・主の画面の近衛と転生・配合の下・ログインボーナスの「受け取る」が押せない。
   試した（393×704・タッチ）：main30 の land30 は body を rotate(90deg) しているが、Chrome は回した中の窓（.mbox など）を指で動かしてくれない
   （店の .mbox 555/377px：縦・横どちらになぞっても scrollTop 0 のまま）。横持ち 844×390（回さない）では効く。
   そこで回しているときだけ、指の動きを回した向きに直して、自分で動かす：画面の →（右へなぞる）＝ 中身を上へ（下を見る）。
   ・指の下から外へ、動かせる箱（overflow auto/scroll で中身があふれている）をさがす。いちばん内側から。端まで来たら外の箱へ
   ・6px 動くまではふつうのタップ（ボタンはそのまま押せる）。動いたらブラウザの動きは止める（二重に動かない）
   ・離したら少しすべる（指の速さから。0.25秒ほどで止まる）
   ・歩く画面（#fp26）の上の3D・スティックは今までどおり（動かせる箱がないので、何もしない）
   スイッチ：ROTSC_ON39（?rotsc39=0 で試せる） */
var ROTSC_ON39 = true;
try { const q = /[?&]rotsc39(?:=(\d))?/.exec(location.search); if (q) ROTSC_ON39 = q[1] !== "0"; } catch (e) {}
(() => {
  const rot = () => ROTSC_ON39 && document.documentElement.classList.contains("land30");
  const can = (e, ax) => { if (!e || e.nodeType !== 1) return false; const cs = getComputedStyle(e), ov = ax === "y" ? cs.overflowY : cs.overflowX;
    if (ov !== "auto" && ov !== "scroll") return false; return ax === "y" ? e.scrollHeight > e.clientHeight + 2 : e.scrollWidth > e.clientWidth + 2; };
  const chain = (t, ax) => { const L = []; for (let e = t; e && e !== document.documentElement; e = e.parentElement) if (can(e, ax)) L.push(e); return L; };
  /* 動かす：d は中身を動かしたい量（scrollTop にたす量）。内側から順に、動いた分だけ引く */
  const move = (L, ax, d) => { for (const e of L) { if (Math.abs(d) < 0.5) return 0; const k = ax === "y" ? "scrollTop" : "scrollLeft", b = e[k]; e[k] = b + d; d -= e[k] - b; } return d; };
  let T = null, fl = 0;
  addEventListener("touchstart", ev => { cancelAnimationFrame(fl); T = null; if (!rot() || ev.touches.length !== 1) return; const t = ev.touches[0], ys = chain(ev.target, "y"), xs = chain(ev.target, "x");
    if (!ys.length && !xs.length) return; T = { x: t.clientX, y: t.clientY, ys, xs, on: false, vx: 0, vy: 0, t: performance.now() }; }, { capture: true, passive: true });
  addEventListener("touchmove", ev => { if (!T || ev.touches.length !== 1) return; const t = ev.touches[0], dx = t.clientX - T.x, dy = t.clientY - T.y;
    /* 動かしている最中に窓が描き直されたら（箱が作り直された）、指の下からさがし直す */
    if (T.ys.concat(T.xs).some(e => !e.isConnected)) { const e0 = document.elementFromPoint(t.clientX, t.clientY); T.ys = chain(e0, "y"); T.xs = chain(e0, "x"); }
    if (!T.on) { if (Math.hypot(dx, dy) < 6) return; T.on = true; }
    if (ev.cancelable) ev.preventDefault();
    /* rotate(90deg)：中身の下向き（+y）は画面の左向き、中身の右向き（+x）は画面の下向き。指についてくるように動かす */
    const now = performance.now(), dt = Math.max(1, now - T.t);
    move(T.ys, "y", dx); move(T.xs, "x", -dy);
    T.vx = dx / dt; T.vy = dy / dt; T.x = t.clientX; T.y = t.clientY; T.t = now; }, { capture: true, passive: false });
  addEventListener("touchend", () => { const s = T; T = null; if (!s || !s.on || performance.now() - s.t > 80) return; let vx = s.vx, vy = s.vy, last = performance.now();
    const step = now => { const dt = Math.min(40, now - last); last = now; vx *= Math.pow(0.992, dt); vy *= Math.pow(0.992, dt); if (Math.abs(vx) < 0.02 && Math.abs(vy) < 0.02) return;
      move(s.ys, "y", vx * dt); move(s.xs, "x", -vy * dt); fl = requestAnimationFrame(step); };
    fl = requestAnimationFrame(step); }, { capture: true, passive: true });
  addEventListener("touchcancel", () => { T = null; }, { capture: true, passive: true });
  /* 指で動かしたあとの click（離した所のボタン）は押さない：なぞって離した所のボタンが押されないように */
  let movedAt = 0; addEventListener("touchmove", () => { if (T && T.on) movedAt = performance.now(); }, { capture: true, passive: true });
  addEventListener("click", ev => { if (rot() && performance.now() - movedAt < 350) { ev.stopPropagation(); ev.preventDefault(); } }, true);
})();

/* ---------- 夜の「カクカク」：見えない2Dの画面を描き直さない（エージェントV 11/30） ----------
   夜は勇者が1手動くたびに（ui9 の tick）2Dの画面を丸ごと作り直していた。歩く画面（#fp26）が全面をおおっているので見えないのに、
   CPU 4倍遅く（Android のふつうの端末くらい）で1回約200ms・1秒に1回ほど → そのたびに歩く画面が止まって見えた。
   歩く画面で夜を見ていて、上に何も重なっていない（結果・窓・部屋の画面なし）あいだだけ省く。重なったら・夜が終わったら、いつもどおり描く。
   スイッチ：NIGHT2D_ON39（false で前のまま。?night2d39=0 で試せる） */
var NIGHT2D_ON39 = true;
try { const q = /[?&]night2d39(?:=(\d))?/.exec(location.search); if (q) NIGHT2D_ON39 = q[1] !== "0"; } catch (e) {}
/* 昼の「カクカク」：灯りの値を1コマに1回だけ GPU から読む（lab3d30 の lz30）。false で前のまま（1コマに26回読む）。?lzc39=0 で試せる */
var LZC_ON39 = true;
try { const q = /[?&]lzc39(?:=(\d))?/.exec(location.search); if (q) LZC_ON39 = q[1] !== "0"; } catch (e) {}
/* 夜のはじめの1回は描く（歩く画面の「最後まで」は2Dの画面の [data-a="skip"] を押すので、夜の2Dの画面が1回は要る） */
{ const _r = render; let n39 = null, skip39 = 0; window.__night2d39 = () => skip39; render = function () { try { if (NIGHT2D_ON39 && N && n39 === N && !N.scout && !N.done && !stage && !modal && !(typeof title !== "undefined" && title) && (typeof page20 === "undefined" || page20 == null) && roomSel == null
    && !document.body.classList.contains("pan30") && document.getElementById("fp26")) { skip39++; return; } } catch (e) {}
  try { if (N && !stage && !modal) n39 = N; } catch (e) {} return _r.apply(this, arguments); }; }

/* ---------- 窓を描き直しても、スクロールした所にとどまる（エージェントV2 11/30） ----------
   店を開いてスクロールしていると、裏の計算（fix27 の危ない度）が終わったときの描き直しで窓が作り直され、先頭にもどった（指で動かしている最中にも起きる）。
   同じ窓（modal が同じ）を描き直したときだけ、前の位置にもどす。スイッチ：KEEPSC_ON39 */
var KEEPSC_ON39 = true;
{ const _r = render; render = function () { if (!KEEPSC_ON39) return _r.apply(this, arguments); let k = null;
  try { const m = document.querySelector(".modal .mbox"); if (m && typeof modal !== "undefined" && modal && (m.scrollTop > 0 || m.scrollLeft > 0)) k = { f: modal, t: m.scrollTop, l: m.scrollLeft }; } catch (e) {}
  const v = _r.apply(this, arguments);
  try { if (k && modal === k.f) { const m = document.querySelector(".modal .mbox"); if (m && m.scrollTop === 0) { m.scrollTop = k.t; m.scrollLeft = k.l; } } } catch (e) {}
  return v; }; }

/* ---------- 転生の流れの窓：大事なボタンを窓の下に固定（エージェントV2 11/30・Y2 2時間目） ----------
   主が倒れたあと「転生する」→「🏺1体だけ保管庫へ」で、「だれも残さない」・子を選んだ先の「この子を残す」・確かめの「だれも残さずに転生する」が
   一覧の下（縦を回した画面で 64〜195px、横 844×390 でも確かめは 315px）にあり、スクロールできない端末では先へ進めなかった（読みこみ直しても同じ所で詰む）。
   描いたあと、窓の中の「進むボタン」（と、その前の「本当に…？」の札）を1つの帯にまとめて、窓の下に貼りつける。「◀ 一覧にもどる」は上に貼りつける。
   スイッチ：FLOWBTN_ON39 */
var FLOWBTN_ON39 = true;
{ const SEL = '[data-a="vskipask21"],[data-a="vskip"],[data-a="vno21"],[data-a="vokask21"],button[data-a="vsave"],[data-a="vgo"],[data-a="vopen21"],[data-a="rebirth"],[data-a="contnext"],.mbox>[data-a="giveup"]';
  const st = document.createElement("style"); st.textContent = `.fb39{position:sticky;bottom:-8px;z-index:31;display:flex;flex-wrap:wrap;gap:6px;margin:8px -4px -8px;padding:8px 4px;background:linear-gradient(transparent,#1c1410 10px);box-shadow:0 -8px 14px #000a}
.fb39>*{margin:0!important;flex:1 1 auto}.fb39>.box{flex:1 1 100%;padding:4px 8px}.fb39>button.main{flex:2 1 auto}
.mbox>button[data-a="vback21"]{position:sticky;top:-8px;z-index:31;box-shadow:0 6px 12px #000a}`; document.head.appendChild(st);
  const _r = render; render = function () { const v = _r.apply(this, arguments); if (!FLOWBTN_ON39) return v;
    try { const m = document.querySelector(".modal .mbox"); if (!m || m.querySelector(".fb39")) return v; const bs = [...m.querySelectorAll(SEL)].filter(b => !b.closest(".fb39")); if (!bs.length) return v;
      const f = document.createElement("div"); f.className = "fb39"; const ask = m.querySelector(".bad21b"); if (ask) f.appendChild(ask);
      bs.forEach(b => { const pk = b.parentElement && b.parentElement.classList.contains("pk") && b.parentElement.children.length === 1 ? b.parentElement : null; f.appendChild(pk ? b : b); if (pk) pk.remove(); });
      m.appendChild(f); } catch (e) { console.warn("fb39", e); }
    return v; }; }

/* ---------- 回して見せているとき（html.land30）は、3Dと文字の板を細かく描きすぎない（エージェントV2 11/30） ----------
   友達（はち）のスクショ：縦のままの Android（dpr 2.75）で夜が「カクカク」。歩く画面は min(2, dpr) 倍で描くので、704×393 の画面を 1408×786（約110万点）で毎コマ描き、
   名札などの文字の板（f26lab・2D）も同じ大きさで毎コマ消して描き直していた。回して見せるのはアプリ内ブラウザなど「全画面にも横にもできない」端末＝ふつうは強くない端末。
   回しているあいだだけ、絵を描く倍率（devicePixelRatio）を LOWDPR39 までに抑える（3D・文字の板・小さい地図がみな同じ値を見るので、1か所で効く）。
   画面の文字やボタン（HTML）は今までどおりくっきり（ブラウザの中の倍率は変えない）。fp30 の自動の画質下げ（FPQ）はそのまま上にかかる。
   スイッチ：LOWRES_ON39（?lowres39=0 で前のまま、?lowres39=1 で試せる）・LOWDPR39（?lowdpr39=1.25 などで試せる） */
var LOWRES_ON39 = true, LOWDPR39 = 1.5;
try { const q = /[?&]lowres39(?:=(\d))?/.exec(location.search); if (q) LOWRES_ON39 = q[1] !== "0"; const d = /[?&]lowdpr39=([\d.]+)/.exec(location.search); if (d) LOWDPR39 = +d[1]; } catch (e) {}
(() => { try { const own = Object.getOwnPropertyDescriptor(window, "devicePixelRatio"), pro = Object.getOwnPropertyDescriptor(Window.prototype, "devicePixelRatio"), d = (own && own.get) ? own : pro;
  if (!d || !d.get) return; const get = d.get;
  Object.defineProperty(window, "devicePixelRatio", { configurable: true, enumerable: true, get() { const v = get.call(window); return LOWRES_ON39 && document.documentElement.classList.contains("land30") ? Math.min(v, LOWDPR39) : v; }, set(v) {} });
} catch (e) { console.warn("lowres39", e); } })();
