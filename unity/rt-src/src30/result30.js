/* 夜の結果（本人「死ぬほど見づらい。モンストのクリア後画面イメージ」）
   全部を1枚に並べるのをやめ、1画面に1つずつ大きく出す。どこでもタップで次へ、≫で最後まで飛ばす。
   ① 勝ち負けと◆とMVP → ② 稼ぎ（💎が数え上がる・指令・実績） → ③ 朝の収穫（宝箱やかけらが1つずつ出る） → ④ 育った（進化・書・記憶）
   「次の一手」「何が効いた」は最後の画面の「くわしく」に入れる。中身を作る関数はそのまま使い、できたものを並べ直すだけ */
function mp30(r, h) {
  const t = document.createElement("template"); t.innerHTML = h;
  const kids = [...t.content.children], used = new Set();
  const pick = sel => kids.filter(e => !used.has(e) && e.matches(sel)).map(e => (used.add(e), e));
  const html = a => a.map(e => e.outerHTML).join("");
  const btn = pick('[data-a="stagenext"]')[0];
  const pages = [];
  /* ① 勝ち負け */
  const ban = pick(".raidban")[0], mvp = pick(".mvp")[0], bad = pick(".box.bad");
  if (ban) {
    const win = ban.classList.contains("win"), hd = ban.querySelector(".rb-h"), st = ban.querySelector(".rstars19"), sl = ban.querySelector(".rsl19"), tt = ban.querySelector(".rb-t");
    let mv = "";
    if (mvp) { const im = mvp.querySelector("img,.sp,canvas,span"); mv = `<div class="mpv30"><div class="mpvr30">MVP</div><div class="mpvi30">${im ? im.outerHTML : ""}</div><b>${mvp.querySelector("b") ? mvp.querySelector("b").innerHTML : ""}</b><small>${mvp.querySelector("small") ? mvp.querySelector("small").innerHTML : ""}</small></div>`; }
    pages.push({ k: "win", h: `<div class="mpw30 ${win ? "win" : "lose"}"><div class="mpwl30"><div class="mph30">${hd ? hd.innerHTML : ""}</div>${st ? st.outerHTML : ""}${sl ? sl.outerHTML : ""}${tt ? `<div class="mpk30">${tt.innerHTML}</div>` : ""}${html(bad)}</div>${mv}</div>` });
  }
  /* ② 稼ぎ */
  const grid = pick(".rs-grid")[0], rest = pick(".streak19,.order,.achpop,.ttl19,.drops19,.hint,div:not([class])");
  if (grid) {
    const cells = [...grid.children], dpc = cells.find(c => /手に入れた/.test(c.textContent));
    let v = 0; if (dpc) { const b = dpc.querySelector("b"); v = +(b && b.dataset.v) || +String(b ? b.textContent : "").replace(/[^\d-]/g, "") || 0; }
    try { const G = S.gain23; if (G && G.n === S.raidNo) v = G.v; } catch (e) {}
    let v0 = v, lb = "手に入れた"; try { const ex = (r.order && r.order.ok ? +r.order.reward || 0 : 0) + (+r.streakBonus || 0); if (ex > 0 && v0 > 0) { v = v0 + ex; lb = "今夜の合計"; } } catch (e) {}   /* 監査UI14：大きい「💎+47」の下に「指令 達成 💎+80」「連勝 +1」が別に出て、どれが合計か分からなかった。大きい数は合計、内わけは小さく */
    const chips = (lb !== "手に入れた" ? `<div class="mpc30"><small>戦いで</small><b>💎+${fmt8(v0)}</b></div>` : "") + cells.filter(c => c !== dpc).map(c => { const b = c.querySelector("b"), s = c.querySelector("small"), i = c.querySelector("i"); return `<div class="mpc30 ${b && b.classList.contains("bad") ? "bad" : ""}"><small>${s ? s.innerHTML : ""}</small><b>${b ? b.innerHTML : ""}</b>${i ? `<i>${i.innerHTML}</i>` : ""}</div>`; }).join("");
    pages.push({ k: "dp", h: `<div class="mpd30"><div class="mpdl30">${lb}</div><div class="mpdv30" data-v="${v}">💎+${r.mp30cu === 1 ? fmt8(v) : 0}</div><div class="mpcs30">${chips}</div><div class="mpb30">${rest.map((e, i) => `<div class="mpbi30" style="animation-delay:${1.1 + i * 0.25}s">${e.outerHTML}</div>`).join("")}</div></div>` });
  } else if (rest.length) pages.push({ k: "dp", h: `<div class="mpd30"><div class="mpb30">${html(rest)}</div></div>` });
  /* ③ 朝の収穫 ④ 育った */
  const head = pick(".dm28h")[0], dw = pick(".dw28")[0], teach = pick(".box");
  if (dw) {
    const rows = [...dw.querySelectorAll(".dr28")], get = rows.filter(e => !e.classList.contains("ev")), evo = rows.filter(e => e.classList.contains("ev")), db = dw.querySelector(".db28");
    const card = (e, i) => { e.classList.add("mpi30"); e.style.animationDelay = (0.25 + i * 0.4) + "s"; return e.outerHTML; };
    const hd = head ? head.outerHTML : `<div class="mpt30">☀ 朝の収穫</div>`;
    const tail = (db ? db.outerHTML : "") + html(teach);
    if (get.length) pages.push({ k: "get", h: `${hd}<div class="mpg30">${get.map(card).join("")}</div>${evo.length ? "" : tail}` });
    if (evo.length || (!get.length && tail)) pages.push({ k: "grow", h: `<div class="mpt30">${evo.length ? "✨ 育った" : "📜 とどいたもの"}</div>${evo.length ? `<div class="mpg30 ev">${evo.map(card).join("")}</div>` : ""}${tail}` });
    if (!get.length && !evo.length && !db && !teach.length && head) pages.push({ k: "get", h: hd });
  } else if (head || teach.length) pages.push({ k: "get", h: (head ? head.outerHTML : "") + html(teach) });
  /* くわしく（次の一手・何が効いた）と、どこにも入らなかったもの */
  const more = pick(".tip23,.dmg23"), left = kids.filter(e => !used.has(e));
  if (left.length) { if (pages.length) pages[pages.length - 1].h += html(left); else pages.push({ k: "x", h: html(left) }); }
  if (!pages.length) return h;
  const n = pages.length, i = Math.max(0, Math.min(n - 1, r.mp30 || 0)), last = i === n - 1, anim = r.mp30a !== i;
  r.mp30a = i; r.mp30n = n;
  const det = r.mp30d && more.length ? `<div class="mpm30" data-a="mp30less"><div class="mpmi30">${html(more)}<button class="mini" data-a="mp30less">とじる</button></div></div>` : "";
  return `<div class="mp30 k-${pages[i].k}${anim ? " in" : " st"}"><div class="mpp30">${anim ? pages[i].h : pages[i].h.replace(/<span class="on"/g, '<span class="on snd"')}</div>
    <div class="mpbar30"><button class="mpsk30" data-a="mp30skip" ${last ? "disabled" : ""}>≫ とばす</button><div class="mpdots30">${pages.map((_, j) => `<i class="${j === i ? "on" : j < i ? "done" : ""}"></i>`).join("")}</div>
    ${last ? `${more.length ? '<button class="mpmo30" data-a="mp30more">くわしく</button>' : ""}${btn ? btn.outerHTML : ""}` : '<span class="mpnx30">タップで次へ ▶</span>'}</div>${det}</div>`;
}
/* ほかの書きかえ（朝の収穫など）はこのファイルより後で読まれるので、全部読み終わってから最後に包む */
setTimeout(() => { resultStage15 = (prev => function (r) { const h = prev(r); try { return mp30(r, h); } catch (e) { console.error(e); return h; } })(resultStage15); }, 0);
/* タップで次へ（ボタンや進化のカードを押したときは、そちらを優先） */
document.addEventListener("click", ev => { try {
  if (!stage || stage.k !== "result") return; const w = ev.target.closest && ev.target.closest(".mp30"); if (!w) return;
  const a = ev.target.closest("[data-a]"), k = a && a.dataset.a;
  if (k === "mp30skip") { stage.mp30 = (stage.mp30n || 1) - 1; render(); return; }
  if (k === "mp30more") { stage.mp30d = 1; render(); return; }
  if (k === "mp30less") { stage.mp30d = 0; render(); return; }
  if (a || ev.target.closest("button,a,input")) return;
  if (Date.now() - (mp30.t || 0) < 350) return;
  if ((stage.mp30 || 0) < (stage.mp30n || 1) - 1) { stage.mp30 = (stage.mp30 || 0) + 1; try { tone16(520 + 90 * stage.mp30, 0, 0.08, "triangle", 0.04); } catch (e) {} render(); }
  else { const b = w.querySelector('[data-a="stagenext"]'); if (b) { b.classList.remove("mpbump30"); void b.offsetWidth; b.classList.add("mpbump30"); } }
} catch (e) {} }, true);
/* 💎の数え上げは、その画面に来たときに（前は隠れているあいだに終わっていた） */
{ const _r = render; render = function () { const o = _r.apply(this, arguments); try {
  const w = document.querySelector(".mp30.in"); if (w) mp30.t = Date.now();
  const el = document.querySelector(".mp30 .mpdv30"); if (el && stage && stage.mp30cu !== 1) { stage.mp30cu = 1; const g = +el.dataset.v || 0, t0 = performance.now() + 350;
    const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / 1100)); const e2 = document.querySelector(".mp30 .mpdv30"); if (e2) e2.textContent = "💎+" + fmt8(Math.round(g * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); else if (e2) e2.classList.add("pop"); }; requestAnimationFrame(step); }
} catch (e) {} return o; }; }
{ const st = document.createElement("style"); st.textContent = `
.stage.result:has(>.mp30){display:block!important;padding:0!important;overflow:hidden!important}
.stage.result:has(>.mp30.k-win){background:radial-gradient(ellipse at 40% 45%,#5a3a12,#1a0c06 55%,#050302)!important}
.stage.result:has(>.mp30.k-win .mpw30.lose){background:radial-gradient(ellipse at 40% 45%,#3a0a10,#0a0204 60%)!important}
.mp30{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff;font-family:"Noto Sans JP",sans-serif}
.mpp30{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));box-sizing:border-box}
.mpp30>*{flex:0 0 auto}
.mp30.in .mpp30{animation:mpin30 .35s ease-out}
@keyframes mpin30{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}
.mpbar30{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:12px;padding:8px max(14px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left));background:linear-gradient(transparent,#000a 40%);min-height:52px;box-sizing:border-box}
.mpbar30>button[data-a="stagenext"]{width:auto!important;min-width:200px;max-width:300px!important;margin:0!important;position:static!important;box-shadow:0 0 0 2px #ffd36a55,0 4px 14px #000a!important;animation:mpglow30 1.6s ease-in-out infinite}
@keyframes mpglow30{50%{box-shadow:0 0 0 3px #ffd36aaa,0 0 18px #ffb34088!important}}
.mpbump30{animation:mpbump30 .3s!important}@keyframes mpbump30{50%{transform:scale(1.08)}}
.mp30 .mpsk30,.mp30 .mpmo30{width:auto!important;min-width:0!important;min-height:0!important;margin:0!important;background:#ffffff14!important;border:1px solid #ffffff30!important;color:#ddd!important;border-radius:999px!important;padding:6px 14px!important;font-size:13px!important;box-shadow:none!important}
.mpsk30[disabled]{visibility:hidden}
.mp30 .mpmo30{color:#ffe2a0!important;border-color:#ffd36a66!important}
.mpdots30{display:flex;gap:6px;margin-right:auto;margin-left:auto}.mpdots30 i{width:8px;height:8px;border-radius:50%;background:#ffffff30}.mpdots30 i.done{background:#ffd36a88}.mpdots30 i.on{background:#ffd36a;box-shadow:0 0 6px #ffd36a}
.mpnx30{font-size:13px;color:#ffe9b8;animation:mpbl30 1.2s ease-in-out infinite}@keyframes mpbl30{50%{opacity:.35}}
/* ① 勝ち負け */
.mpw30{display:flex;align-items:center;justify-content:center;gap:clamp(16px,6%,60px);flex-wrap:wrap;width:100%}
.mpwl30{display:flex;flex-direction:column;align-items:center;gap:6px}
.mph30{font-family:"Zen Antique","Shippori Mincho B1",serif;font-size:46px;line-height:1.1;color:#ffe08a;text-shadow:0 0 18px #ff9d2a99,0 3px 0 #6a3400,0 5px 10px #000;animation:mph30 .55s cubic-bezier(.2,1.6,.4,1) both}
.mpw30.lose .mph30{color:#ff9a9a;text-shadow:0 0 16px #ff2a2a88,0 3px 0 #4a0000,0 5px 10px #000}
@keyframes mph30{from{transform:scale(2.2);opacity:0}to{transform:none;opacity:1}}
.mpw30 .rstars19{margin:2px 0!important;gap:14px!important}.mpw30 .rstars19 span{font-size:40px!important}
.mpw30 .rsl19{display:flex;gap:10px;font-size:13px}
.mpk30{font-size:18px;font-weight:700;color:#fff}
.mpw30 .box.bad{max-width:340px!important;font-size:12px}
.mpv30{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 22px 10px;border-radius:16px;background:linear-gradient(#ffd36a22,#ffd36a08);border:2px solid #ffd36a88;box-shadow:0 0 24px #ffb34044;animation:mpv30 .5s .9s both}
@keyframes mpv30{from{opacity:0;transform:translateY(16px) scale(.9)}to{opacity:1;transform:none}}
.mpvr30{position:absolute;top:-13px;background:linear-gradient(#ffe08a,#c98a1a);color:#3a1d00;font-weight:900;letter-spacing:.2em;padding:1px 14px 1px 18px;border-radius:999px;font-size:14px}
.mpvi30 img,.mpvi30 .sp,.mpvi30 canvas{width:110px!important;height:110px!important}
.mpv30 b{font-size:20px}.mpv30 small{font-size:13px;color:#ffe2a0}
/* ② 稼ぎ */
.mpd30{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;max-width:720px}
.mpdl30{font-size:14px;letter-spacing:.3em;color:#ffe2a0}
.mpdv30{font-size:52px;font-weight:900;line-height:1;color:#ffd36a;text-shadow:0 0 18px #ffb34088,0 3px 0 #6a3400;font-variant-numeric:tabular-nums}
.mpdv30.pop{animation:mpbump30 .3s}
.mpcs30{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.mpc30{display:flex;flex-direction:column;align-items:center;min-width:120px;padding:6px 14px;border-radius:12px;background:#ffffff10;border:1px solid #ffffff22}
.mpc30 small{font-size:12px;color:#ccc}.mpc30 b{font-size:22px}.mpc30 i{font-size:11px;color:#aaa;font-style:normal}
.mpc30.bad{border-color:#ff707088;background:#ff40400f}.mpc30.bad b{color:#ff8a8a}
.mpb30{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.mpbi30{animation:mpbi30 .35s cubic-bezier(.2,1.5,.4,1) both}@keyframes mpbi30{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
.mpb30 .streak19,.mpb30 .order,.mpb30 .achpop,.mpb30 .hint,.mpb30>div>div:not([class]){margin:0!important;padding:6px 14px!important;border-radius:999px!important;font-size:14px!important;background:#ffffff12;border:1px solid #ffffff26;max-width:none!important;position:static!important;animation:none!important}
.mpb30 .achpop{background:#ffd36a1c!important;border-color:#ffd36a77!important;color:#ffe9b8}
.mpb30 .order.ng{opacity:.75}
/* ③④ 収穫・育った */
.mpt30,.mp30 .dm28h{font-family:"Zen Antique","Shippori Mincho B1",serif;font-size:26px;color:#ffe08a;text-shadow:0 2px 0 #5a2c00,0 0 12px #ff9d2a66;margin:0!important}
.stage.result:has(>.mp30.k-get),.stage.result:has(>.mp30.k-grow){background:radial-gradient(ellipse at 50% 35%,#3a2a10,#0c0703 70%)!important}
.mpg30{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;width:100%;max-width:820px}
.mp30 .dr28.mpi30{flex:0 1 180px;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center;gap:4px!important;padding:12px 10px!important;margin:0!important;border-radius:14px!important;background:linear-gradient(#ffffff14,#ffffff06)!important;border:1.5px solid var(--cc,#c9a)!important;box-shadow:0 0 16px color-mix(in srgb,var(--cc,#c9a) 35%,transparent)!important;animation:mpi30 .45s cubic-bezier(.2,1.6,.4,1) both;position:relative;min-width:0}
@keyframes mpi30{from{opacity:0;transform:translateY(-24px) scale(.5) rotate(-6deg)}to{opacity:1;transform:none}}
.mp30 .dr28.mpi30 .ic28{font-size:46px!important;width:auto!important;height:auto!important;line-height:1.1}
.mp30 .dr28.mpi30 .pic28 img,.mp30 .dr28.mpi30 .pic28 .sp{width:76px!important;height:76px!important}
.mp30 .dr28.mpi30 .tx{display:flex;flex-direction:column;align-items:center;min-width:0}
.mp30 .dr28.mpi30 .tx small{font-size:11px;color:#ffe2a0}.mp30 .dr28.mpi30 .tx b{font-size:16px;line-height:1.3}.mp30 .dr28.mpi30 .tx i{font-size:11px;color:#cbb;font-style:normal;line-height:1.35}
.mp30 .dr28.mpi30 .new28{position:absolute;top:-8px;right:-6px}
.mp30 .dr28.kk.mpi30{--cc:#b89cff}
.mpg30.ev .dr28.mpi30{flex:0 1 300px;--cc:#ffd36a;cursor:pointer}
.mpg30.ev .evp28{display:flex;align-items:center;gap:6px}
.mp30 .db28{border:0!important;padding:0!important;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:0!important}
.mp30 .db28 .d28b{font-size:15px!important;padding:10px 18px!important}
.mpp30>.box{max-width:560px!important;margin:0!important}
/* くわしく */
.mpm30{position:absolute;inset:0;z-index:5;background:#000c;display:flex;align-items:center;justify-content:center;padding:12px max(16px,env(safe-area-inset-right)) 12px max(16px,env(safe-area-inset-left))}
.mpmi30{max-width:640px;width:100%;max-height:100%;overflow-y:auto;display:flex;flex-direction:column;gap:8px;align-items:center;background:#1a120c;border:1px solid #ffffff30;border-radius:14px;padding:14px;box-sizing:border-box}
.mpmi30>*{width:100%;max-width:none!important;margin:0!important}.mpmi30>button{width:auto}
/* 横持ちで高さが足りないとき */
@media (max-height:430px){.mph30{font-size:40px}.mpw30 .rstars19 span{font-size:34px!important}.mpdv30{font-size:44px}.mpvi30 img,.mpvi30 .sp,.mpvi30 canvas{width:90px!important;height:90px!important}.mpg30{gap:10px}.mp30 .dr28.mpi30{flex-basis:160px;padding:10px 8px!important}.mp30 .dr28.mpi30 .ic28{font-size:38px!important}.mp30 .dr28.mpi30 .pic28 img,.mp30 .dr28.mpi30 .pic28 .sp{width:60px!important;height:60px!important}}
html.land30 .mph30{font-size:40px}
/* 描き直しのたびに◆や見出しの登場がやり直されていた → 2回目からは止まった絵で */
.mp30.st .mpp30 *{animation:none!important}
`; document.head.appendChild(st); }

/* ================= 今夜の見せ場（E 11/29：本人「その夜に起きた見せ場を結果に」） =================
   fp30 の中で起きたこと（系統攻撃・勇者の技・打ち消し・壁に叩きつけ）は、外へ知らせる仕掛けがない。
   そこで fp30 が外に出している道具 window.__wz30.T（WZ30・WZH30 の本体）の関数を、外から包んで数える（fp30 は WZ30.strike(...) のように
   毎回その名前で呼ぶので、包んだものが呼ばれる）。歩く画面を開くたびに WZ30 が作り直されるので、新しいものが出たら包み直す。
   罠は night30 の trapHit30（どこからも名前で呼ばれる）を包む。叩きつけは fp30 が 0.23秒あとに hitMon5 を呼ぶので、その呼び出しで見つける。
   数えたものは結果の1枚目（勝ち負け）に3つまで、1行ずつ */
const MISE30 = { N: null, ev: [] };
function mise30add(k, o) { try { if (typeof N === "undefined" || !N || N.scout) return; if (MISE30.N !== N) { MISE30.N = N; MISE30.ev = []; } if (MISE30.ev.length < 600) MISE30.ev.push(Object.assign({ k }, o || {})); } catch (e) {} }
const miseNm30 = a => { try { if (a && a.m && a.m.nick) return a.m.nick; if (a && a.h && a.h.name) return a.h.name; if (a && a.sp && MON[a.sp]) return MON[a.sp].forms[0][0]; } catch (e) {} return "？"; };
const MISEJOB30 = { warrior: "戦士", knight: "聖騎士", thief: "盗賊", hunter: "狩人", mage: "魔法使い", priest: "僧侶" };
function mise30hook() { try {
  const W = window.__wz30 && window.__wz30.T; if (!W || W.__mise30 || !W.WZ30 || !W.WZH30) return; W.__mise30 = 1; const Z = W.WZ30, Hh = W.WZH30;
  /* 魔物の系統攻撃 */
  const s0 = Z.strike; Z.strike = function (Rm, a, T) { const k = Z.of(a), tu = T && T.rt, h = tu && tu.o, hp0 = h ? h.hp : 0, st0 = T ? T.stone30 : 0, sk0 = h ? (h.stuck || 0) : 0, M = a && a.rt && a.rt.o, mh0 = M ? M.hp : 0;
    const r = s0.apply(this, arguments);
    try { const who = miseNm30(a), kill = !!(h && hp0 > 0 && h.hp <= 0), hn = h ? h.name : "";
      if (k === "gaze" && T && T.stone30 && T.stone30 !== st0) mise30add("stone", { who, hn });
      else if (k === "bone" && h && (h.stuck || 0) > sk0) mise30add("bone", { who });
      else if (k === "drain" && M && M.hp > mh0) mise30add("drain", { who, v: M.hp - mh0 });
      mise30add("sys", { who, sk: k, kill, hn }); } catch (e) {}
    return r; };
  /* 勇者の職業の技 */
  const s1 = Hh.strike; Hh.strike = function (Rm, a, T) { const j = Hh.job(a), tu = T && T.rt, m = tu && tu.o, hp0 = m ? m.hp : 0;
    if (j === "warrior" && m) MISE30.slam = { h: a.rt && a.rt.o, m, t: performance.now(), who: miseNm30(a), tg: miseNm30(T) };
    const r = s1.apply(this, arguments);
    try { mise30add("hsk", { j, who: a.h ? a.h.name : "", kill: !!(m && hp0 > 0 && m.hp <= 0), tg: miseNm30(T) }); } catch (e) {}
    return r; };
  /* 打ち消し：side 1 は魔物の置いたもの（巣・胞子・骨の陣・霜）を勇者が消した、side 0 は勇者の置いたもの（トラバサミ・光の壁）を魔物がこわした */
  const c0 = Hh.clear; Hh.clear = function (Rm, x, z, r2, side, kinds) { const n = c0.apply(this, arguments);
    try { if (n > 0) mise30add(side === 1 ? "cutH" : "cutM", { n, kinds: (kinds || []).join(",") }); } catch (e) {} return n; };
} catch (e) { console.warn("mise30", e); } }
setInterval(mise30hook, 400);
if (typeof trapHit30 === "function") trapHit30 = (prev => function (S0, N0, h, R, t) { const hp0 = h ? h.hp : 0; const r = prev.apply(this, arguments);
  try { if (h && h.hp < hp0) { const D = typeof TRAP24 !== "undefined" && TRAP24[t[2]]; mise30add("trap", { nm: D ? D.ic + D.n : "🪤罠", d: hp0 - h.hp, kill: hp0 > 0 && h.hp <= 0, hn: h.name }); } } catch (e) {} return r; })(trapHit30);
if (typeof hitMon5 === "function") hitMon5 = (prev => function (S0, N0, m, d, h) { try { const Q = MISE30.slam; if (Q && m === Q.m && h === Q.h) { const dt = performance.now() - Q.t; if (dt > 150 && dt < 900) { MISE30.slam = null; mise30add("slam", { who: Q.who, tg: Q.tg }); } } } catch (e) {} return prev.apply(this, arguments); })(hitMon5);

/* 3つ選ぶ：とどめ ＞ 石化 ＞ 打ち消し・叩きつけ ＞ 足止め・罠 ＞ 吸血 ＞ ふつうの系統攻撃 ＞ 勇者の技。同じ種類は1行にまとめて「×回数」 */
const MISESK30 = { drain: ["🩸", "吸血"], bone: ["💀", "骨の手"], frost: ["❄", "冷気"], fire: ["🔥", "火"], quake: ["🪨", "地鳴り"], web: ["🕸", "糸"], spore: ["🍄", "胞子"], gaze: ["👁", "視線"] };
const MISEHS30 = { warrior: ["⚔", "踏み込み斬り"], knight: ["🛡", "光の壁"], thief: ["💨", "煙玉"], hunter: ["🏹", "罠矢"], mage: ["🔥", "火球"], priest: ["✨", "聖域"] };
function mise30pick(ev) { const out = [], by = k => ev.filter(e => e.k === k), x = n => n > 1 ? ` ×${n}` : "";
  const top = (L, f) => { const c = {}; L.forEach(e => { const v = f(e); c[v] = (c[v] || 0) + 1; }); return Object.entries(c).sort((p, q) => q[1] - p[1])[0] || ["", 0]; };
  const sk = k => MISESK30[k] || ["⚔", "一撃"], hs = j => MISEHS30[j] || ["⚔", "技"], job = j => MISEJOB30[j] || "勇者";
  const kills = by("sys").filter(e => e.kill); if (kills.length) { const [w, n] = top(kills, e => e.who), e = kills.find(q => q.who === w), [ic, nm] = sk(e.sk); out.push({ p: 10, t: `${ic} ${w}の${nm}で勇者をたおした${x(n)}` }); }
  const st = by("stone"); if (st.length) { const [w, n] = top(st, e => e.who); out.push({ p: 8 + n * 0.3, t: `🗿 ${w}が勇者を石にした${x(n)}` }); }
  const fz = by("fear"); if (fz.length) { const [w, n] = top(fz, e => e.who); out.push({ p: 6.8 + n * 0.1, t: `😱 ${w}の恐怖で勇者がすくんだ${x(n)}` }); }   /* FEAR_ON40（hero30 の fear40）：恐怖は逃げさせず、すくませる。前の「😱 こわくなって逃げた」の代わりに、見せ場の1行に出す（エージェントF 11/30） */
  const cm = by("cutM"); if (cm.length) out.push({ p: 7, t: `🪨 地鳴りで罠と光の壁をこわした${x(cm.length)}` });
  const ch = by("cutH"); if (ch.length) { const fire = ch.filter(e => /web|spore/.test(e.kinds)).length, holy = ch.length - fire; out.push({ p: 6.5, t: fire >= holy ? `🔥 火球で巣と胞子を焼かれた${x(fire)}` : `✨ 聖域で骨の陣と霜を消された${x(holy)}` }); }
  const hk = by("hsk").filter(e => e.kill); if (hk.length) { const [j, n] = top(hk, e => e.j), [ic, nm] = hs(j); out.push({ p: 6.2, t: `${ic} ${job(j)}の${nm}でやられた${x(n)}` }); }
  const sl = by("slam"); if (sl.length) { const [w, n] = top(sl, e => e.tg); out.push({ p: 6, t: `💥 ${w}が壁に叩きつけられた${x(n)}` }); }
  const tr = by("trap"); if (tr.length) { const k = tr.filter(e => e.kill).length, [nm] = top(tr, e => e.nm); out.push({ p: 5 + k * 3 + tr.length * 0.1, t: k ? `${nm}で勇者をたおした${x(k)}` : `${nm}が勇者に当たった${x(tr.length)}` }); }
  const bo = by("bone"); if (bo.length) { const [w, n] = top(bo, e => e.who); out.push({ p: 5 + n * 0.1, t: `💀 ${w}の骨の手で足止め${x(n)}` }); }
  const dr = by("drain"); if (dr.length) { const [w] = top(dr, e => e.who), v = dr.filter(e => e.who === w).reduce((s2, e) => s2 + (e.v || 0), 0); out.push({ p: 4 + v / 100, t: `🩸 ${w}が血を吸って +${v}` }); }
  const sy = by("sys").filter(e => !e.kill && !/gaze|bone|drain/.test(e.sk)); if (sy.length) { const [w, n] = top(sy, e => e.who), e = sy.find(q => q.who === w), [ic, nm] = sk(e.sk); out.push({ p: 2 + n * 0.1, t: `${ic} ${w}の${nm}${x(n)}` }); }
  const ha = by("hsk"); if (ha.length) { const [j, n] = top(ha, e => e.j), [ic, nm] = hs(j); out.push({ p: 1 + n * 0.1, t: `${ic} ${job(j)}の${nm}${x(n)}` }); }
  return out.sort((p, q) => q.p - p.p).slice(0, 3).map(o => o.t); }
window.__mise30 = { pick: () => mise30pick(MISE30.ev), ev: () => MISE30.ev, M: MISE30 };   /* 確かめる道具用 */
/* 1枚目に足す。結果の画面は何度も描き直されるので、最初の1回で選んだものを stage に持たせる（そのあと次の夜の分と混ざらないよう空にする） */
{ const _mp = mp30; mp30 = function (r, h) { try { if (r && !r.mise30 && /raidban/.test(h || "")) { r.mise30 = mise30pick(MISE30.ev); MISE30.ev = []; MISE30.N = null; } } catch (e) { console.warn("mise30", e); }
    const o = _mp.apply(this, arguments); try { if (r && r.mise30 && r.mise30.length && (r.mp30 || 0) === 0 && o.indexOf('class="mpw30') >= 0) {
      const box = `<div class="mise30"><div class="mst30">今夜の見せ場</div>${r.mise30.map((t, i) => `<div class="msi30" style="animation-delay:${1.3 + i * 0.3}s">${esc(t)}</div>`).join("")}</div>`;
      const j = o.indexOf('<div class="mpbar30">'); if (j > 0) return o.slice(0, j).replace(/<\/div>\s*$/, box + "</div>") + o.slice(j); } } catch (e) { console.warn("mise30", e); } return o; }; }
{ const st = document.createElement("style"); st.textContent = `
.mise30{width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;gap:3px;margin-top:2px}
.mst30{font-size:11px;letter-spacing:.3em;color:#ffe2a0;opacity:.85}
.msi30{font-size:14px;line-height:1.35;padding:3px 14px;border-radius:999px;background:#ffffff12;border:1px solid #ffd36a55;color:#fff6dc;animation:mpbi30 .35s cubic-bezier(.2,1.5,.4,1) both;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.mp30.st .msi30{animation:none!important}
@media (max-height:430px){.msi30{font-size:13px;padding:2px 12px}}
`; document.head.appendChild(st); }
/* 結果の画面のあいだは、右上の「✕ 歩く画面へ」を隠す。結果の上に重なっていた。結果は最後の画面のボタンで閉じるので、途中で抜ける道は要らない */
{ const st = document.createElement("style"); st.textContent = `body:has(.mp30) .pan30x{display:none!important}`; document.head.appendChild(st); }
