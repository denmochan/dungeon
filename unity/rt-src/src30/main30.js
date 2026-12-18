// ================= main30：層の試作版のつなぎ =================
fpOpen26 = fpOpen30;   /* fp26 のすぐ後に入る（上に重ねたボタンなどはそのまま効く） */
/* 歩く画面の絵：なめらかに焼いた絵（job29、ドット絵にしない）があればそれを、なめらかに拡大して使う */
djob27 = (prev => function (sp, evo) { const k = sp + "_" + evo; if (FPJOB27[k] !== undefined) return FPJOB27[k]; const J = typeof JOB29 !== "undefined" && JOB29[k]; if (!J) return prev(sp, evo);
  const im = new Image(), o = FPJOB27[k] = { im, ok: false, cw: J[0], ch: J[1], ox: J[2], oy: J[3], hs: J[4] / 128, n: J[5], foot: J[6] / (J[4] / 128), bip: !!J[7], v28: true, smooth: 1 }; im.__lin = 1; im.onload = () => { o.ok = true; }; im.src = `job29/${k}.webp?v=${J[8]}`; return o; })(djob27);
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (!document.querySelector(".lay30tag")) { const d = document.createElement("div"); d.className = "lay30tag"; d.textContent = "🧪 層の試作版"; document.body.appendChild(d); } } catch (e) {} }; }
// 掘る画面の見た目
{ const st = document.createElement("style"); st.textContent = `
.dig30{position:absolute;inset:0;z-index:40;justify-content:flex-start;background:rgba(14,10,8,.94);display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px max(8px,env(safe-area-inset-right)) 8px max(8px,env(safe-area-inset-left));overflow:auto;color:#efe3d3}
.dg30h{display:flex;gap:10px;align-items:center;width:100%;max-width:520px}.dg30h b{flex:1}.dg30h button{padding:4px 10px}
.dg30m{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.dg30m button{display:flex;flex-direction:column;align-items:center;padding:4px 10px;font-size:13px}.dig30 .dg30m button.on{background:#e8b84a!important;color:#1a1410!important}.dg30m small{font-size:10px;opacity:.8}
.dg30g{display:grid;gap:2px;width:min(92vw,62vh,420px)}.dg30g .c{aspect-ratio:1;padding:0;border:0;border-radius:3px;font-size:13px;line-height:1;min-width:0}
.dig30 .dg30g .c{background:#2b221c!important;border:0!important;box-shadow:none;color:#fff;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;width:auto}.dig30 .dg30g .edge{background:#120d0a!important}.dig30 .dg30g .path{background:#8a6e52!important}.dig30 .dg30g .hall{background:#c49a6c!important}.dg30g .fix{outline:2px solid #e8b84a}.dg30g .sel{outline:3px solid #ff6a5a}.dig30 .dg30g .me{box-shadow:inset 0 0 0 3px #7cc68a!important}
.dg30f{font-size:12px;color:#a8988a;text-align:center;max-width:520px}.dg30f.bad{color:#ff8a70}`; document.head.appendChild(st); }
// 夜は層を歩く画面で見る（勇者が層の道を進む）。見下ろしの3D戦闘は使わない
try { bat3dOn25 = false; } catch (e) {}
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (N && !N.scout && !N.done && view === "night" && !document.getElementById("fp26") && N.fpo30 !== 1) { N.fpo30 = 1; setTimeout(() => { if (N && !N.done) fpOpen26(); }, 50); } } catch (e) {} }; }
// 層を歩くぶん夜が長くなるので、1手を速く（×1：0.3秒→0.16秒、×3：0.13秒→0.06秒）
tick = function () { clearTimeout(timer); if (!N) return; timer = setTimeout(() => { stepNight5(S, N); if (N.done) { render(); timer = setTimeout(() => { if (N && N.done) endRaid(); }, window.__oc73 ? (speed === 3 ? 1500 : 2200) : speed === 3 ? 500 : 900);   /* OC73（12/3 本人「決着の瞬間が結構わかりづらい」）：決着から結果まで0.5〜0.9秒しかなかった。決着の1行（全滅させた・逃げられた・主が倒れた）を見せる間をとる */ return; } if (Date.now() - touchT > 600) render(); else caveUpdate(); tick(); }, speed === 3 ? (window.__eng30 ? 160 : 60) : (window.__intro30 && performance.now() < window.__intro30 ? 1300 : window.__eng30 ? ENG30MS : 160)); };   /* 戦っている間は時間をゆっくりに（1回の戦いが1〜2秒で終わっていた） */
/* ENG30MS：戦っている間の1手の長さ（ms）。window.__engMs30 で試せる（sim30 の ENGMS=数。エージェントJ） */
var ENG30MS = (typeof window !== "undefined" && window.__engMs30) || (typeof BRAWL_ON37 !== "undefined" && BRAWL_ON37 ? 500 : 1000);   /* BRAWL_ON37（エージェントR 11/30）：0.5秒。リアルタイムが動いている間の殴り合いはリアルタイム側だけ（night30 の rtOn30）なので、1手を速くしても傷は変わらない。
   1秒だと、どこかで打ち合っている間は、ほかの所を歩く勇者・駆けつける魔物まで1マス1秒になり、後半（勇者9人・魔物39体）は1層30秒かかっていた */
{ const st = document.createElement("style"); st.textContent = `.nc30{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:30;display:flex;gap:6px;align-items:center;background:rgba(14,10,8,.75);padding:5px 8px;border-radius:10px}.nc30 button{padding:4px 10px;font-size:13px}.nc30 button.on{background:#e8b84a!important;color:#1a1410!important}.nc30 span{font-size:12px;color:#efe3d3;margin-left:4px}`; document.head.appendChild(st); }
{ const st = document.createElement("style"); st.textContent = `#fp26.night30 .f26top button,#fp26.night30 .f26hint,#fp26.night30 .f26talk{display:none!important}`; document.head.appendChild(st); }
{ const st = document.createElement("style"); st.textContent = `.dig30{position:absolute}.dig30 .dg30g{position:relative;z-index:1}.intro30{position:absolute;left:50%;top:40%;transform:translateX(-50%);z-index:30;background:rgba(20,10,6,.82);border:1px solid #d0a050;border-radius:14px;padding:12px 18px;color:#ffe6b0;text-align:center;pointer-events:none;animation:in30 .35s ease-out;transition:opacity .5s}.intro30.out{opacity:0}.intro30 b{display:block;font-size:20px;letter-spacing:.1em;margin-bottom:6px;color:#ffcc70}.intro30 div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.intro30 span{font-size:15px;font-weight:700}.intro30 small{margin-left:3px;opacity:.75;font-size:11px}@keyframes in30{from{transform:translate(-50%,-14px);opacity:0}to{transform:translateX(-50%);opacity:1}}.dig30 .dg30w{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}.dig30 .dg30cv{display:block;border-radius:6px;box-shadow:0 0 0 1px #4a382a;touch-action:none}.dig30.wide{display:grid!important;grid-template-columns:auto minmax(200px,1fr);grid-template-rows:auto 1fr auto;column-gap:14px;align-items:start;justify-items:stretch;overflow:hidden;padding-top:10px;padding-bottom:10px}.dig30.wide .dg30w{grid-column:1;grid-row:1/4;height:100%;width:auto;justify-content:flex-start}.dig30.wide .dg30h{grid-column:2;grid-row:1;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.dig30.wide .dg30m{grid-column:2;grid-row:2;flex-direction:column;flex-wrap:nowrap;align-items:stretch}.dig30.wide .dg30m button{flex-direction:row;justify-content:space-between;gap:8px;padding:8px 12px;font-size:14px}.dig30.wide .dg30f{grid-column:2;grid-row:3;font-size:13px;line-height:1.5}.dg30f.bad{color:#ff9a86}.dig30 .dg30g .c{opacity:.55}.dig30 .dg30g .c.rock,.dig30 .dg30g .c.edge{opacity:.25;background:transparent!important}.dig30 .dg30g .c.fix,.dig30 .dg30g .c.sel,.dig30 .dg30g .c.me{opacity:1}`; document.head.appendChild(st); }

/* 部屋を広げたら、その層に広間が1つ増える */
{ const _ex = expand18; expand18 = function (S0, i) { const r = _ex.apply(this, arguments); if (r) { try { const G = g30(S0, i); if (G && S0.path[i].kind !== "lord") { G.gn = (G.gn || 0) + 1; g30grow(G, i * 31 + G.gn); } } catch (e) { console.error(e); } } return r; }; }
/* 昼も歩く画面だけにする（本人「昼の画面は歩く画面に一本化」）。2Dの画面は出さず、育成・配合・店・掘る・主・次の日へは下のボタンから */
{ const st = document.createElement("style"); st.textContent = `#fp26 [data-f="x"]{display:none!important}
#fp26 .dm30{position:absolute;right:max(8px,env(safe-area-inset-right));bottom:8px;z-index:30;display:flex;gap:3px;align-items:flex-end;background:rgba(14,10,8,.72);padding:5px 6px;border-radius:12px;max-width:calc(100% - 165px);flex-wrap:wrap;justify-content:flex-end}
#fp26 .dm30 button{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:50px;padding:4px 5px;font-size:18px;line-height:1.1;border-radius:9px}
#fp26 .dm30 button small{font-size:11.5px;opacity:.9;white-space:nowrap}
#fp26 .dm30 button.main{background:#e8b84a!important;color:#1a1410!important;font-weight:700;min-width:56px}
#fp26.night30 .dm30,#fp26.night30 .dmx30{display:none}
#fp26 .dmx30{position:absolute;right:max(8px,env(safe-area-inset-right));bottom:70px;z-index:31;display:flex;flex-direction:column;gap:5px;background:rgba(14,10,8,.92);padding:6px;border-radius:12px;border:1px solid #6a5444}#fp26 .dmx30 button{padding:9px 14px;font-size:14px;text-align:left}
#fp26 .f26nav,.fpret28{display:none!important}
body.pan30 #app{position:fixed;inset:0;z-index:45;overflow:auto;background:#140f0c}
body.panst30 .pan30x{display:none}
.pan30x{position:fixed;right:max(10px,env(safe-area-inset-right));top:8px;z-index:48;padding:8px 14px;border-radius:10px;background:#e8b84a;color:#1a1410;font-weight:700;border:0;font-size:14px}`; document.head.appendChild(st); }
const DM30 = [["room30", "🏠", "部屋"], ["g20", "🧭", "育成"], ["mixopen", "🥚", "配合"], ["shop", "🛒", "店"], ["dig", "⛏", "掘る"], ["lord", "👑", "主"], ["more30", "⋯", "ほか"], ["nextday", "☀️", "次の日へ"]];
/* 使う回数の少ないものは「⋯ほか」にまとめる（12個並んで文字が小さすぎた） */
const DM30X = [["dex", "📖", "図鑑"], ["trap24go", "🪤", "罠を作らせる"], ["openroom", "🚪", "部屋を開く"], ["skipraid", "⏩", "襲撃の日まで飛ばす"]];
setInterval(() => { try {
  if (typeof S === "undefined" || !S) return; const fp = document.getElementById("fp26"), inTut = typeof TUT !== "undefined" && S.tut < TUT.length;
  /* 11/30 T2（Y2）：主の画面から自分で転生すると、歩く画面が開いたまま title=true になり、タイトル（難易度・保管庫の子）が下に隠れた。
     すぐ下の「層の数が変わったら開き直す」が、新しい周の2部屋で歩く画面を開き直していた。タイトルのあいだは閉じて、開き直さない（主が夜に倒れたときと同じ流れ） */
  if (typeof title !== "undefined" && title && !N) { if (fp) { const x = fp.querySelector('[data-f="x"]'); if (x) x.click(); else fp.remove(); } return; }
  if (!fp && N && !N.scout && !modal && !(typeof stage !== "undefined" && stage) && !document.querySelector(".kk25ov")) { fpOpen26(); return; }   /* 夜なのに歩く画面が閉じていたら開く（層を作り直した直後に夜になると、2Dのまま夜になっていた） */
  if (!fp) { if (!N && view === "day" && !modal && !inTut && !(typeof stage !== "undefined" && stage) && !document.querySelector(".kk25ov") && document.querySelector('#app [data-a="nextday"]')) fpOpen26(); return; }
  if (!N && window.__fp26 && window.__fp26.rooms && window.__fp26.rooms.length !== S.path.length && !document.body.classList.contains("pan30")) { const x = fp.querySelector('[data-f="x"]'); if (x) { window.__dig30 = Date.now(); x.click(); setTimeout(() => { try { if (!document.getElementById("fp26") && !N && !(typeof title !== "undefined" && title)) fpOpen26(); } catch (e) {} }, 30); return; } }   /* 掘って層が増えたら、歩く画面を作り直す（新しい層が出ていなかった） */
  let bar = fp.querySelector(".dm30"); if (N) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement("div"); bar.className = "dm30"; fp.appendChild(bar); bar.addEventListener("click", ev => { const b = ev.target.closest("[data-d]"); if (!b) return; ev.stopPropagation(); const d = b.dataset.d;
    if (d === "g20" || d === "room30") { let ri = null; if (d === "room30") { try { const F = window.__fp26, Rs = (F && F.rooms) || []; ri = Rs.slice().sort((a, c) => Math.abs(a.Z - F.P.z) - Math.abs(c.Z - F.P.z))[0].i; } catch (e) {} }
      if (d === "room30" && ri != null && S.path[ri] && S.path[ri].kind === "den") { page20 = null; roomSel = roomOpen = ri; } else { page20 = "grow"; roomSel = roomOpen = null; } modal = null; pan30(true); render(); return; }
    if (d === "more30") { let m = fp.querySelector(".dmx30"); if (m) { m.remove(); return; } m = document.createElement("div"); m.className = "dmx30"; m.innerHTML = DM30X.filter(([a]) => !/^(trap24go|openroom|skipraid)$/.test(a) || document.querySelector('#app [data-a="' + a + '"]')).map(([a, i, t]) => { if (a === "trap24go") { try { const B2 = document.querySelector('#app [data-a="trap24go"]'), box = B2 && (B2.closest(".tp24") || B2.parentElement), tt = box && (box.querySelector(".tt24") || box.querySelector("span")), txt = tt ? (tt.childNodes[0] ? tt.childNodes[0].textContent : tt.textContent) : ""; if (txt) t = txt.trim().replace(/^🪤\s*/, "") + " → " + B2.textContent.trim(); } catch (e) {} } return `<button data-d="${a}">${i} ${esc(t)}</button>`; }).join("");   /* 罠番の提案は、何をどこに作るかまで書く（押すとすぐ作られて分かりにくかった） */ m.addEventListener("pointerdown", e => e.stopPropagation()); m.addEventListener("click", e => { const b2 = e.target.closest("[data-d]"); if (!b2) return; e.stopPropagation(); m.remove(); const t2 = document.querySelector('#app [data-a="' + b2.dataset.d + '"]'); if (t2) t2.click(); else if (typeof fpAct28 === "function") fpAct28(b2.dataset.d); }); fp.appendChild(m); return; }
    const t = document.querySelector('#app [data-a="' + d + '"]'); if (t) t.click(); else if (typeof fpAct28 === "function") fpAct28(d); }); }
  const L = DM30   /* いつも出すボタンは固定（2Dの画面の状態で消えていた） */, raid = (() => { try { return isRaid9(S); } catch (e) { return false; } })(), key = L.map(x => x[0]).join(",") + (raid ? "!" : "");
  if (bar.dataset.k !== key) { bar.dataset.k = key; bar.innerHTML = L.map(([a, i, t]) => a === "nextday" && raid ? `<button data-d="${a}" class="main raid">⚔<small>迎え撃つ</small></button>` : `<button data-d="${a}"${a === "nextday" ? ' class="main"' : ""}>${i}<small>${t}</small></button>`).join(""); }
} catch (e) {} }, 400);
/* 育成・部屋は、歩く画面の上に重ねて出す（歩く画面は閉じない）。✕でもどる */
function pan30(on) { document.body.classList.toggle("pan30", !!on); let x = document.querySelector(".pan30x"); if (on && !x) { x = document.createElement("button"); x.className = "pan30x"; x.textContent = "✕ 歩く画面へ"; x.onclick = () => { pan30(false); page20 = null; roomSel = roomOpen = null; modal = null; render(); }; document.body.appendChild(x); } if (!on && x) x.remove(); }
let PANST30 = 0;
setInterval(() => { try { const fp = document.getElementById("fp26"), on = document.body.classList.contains("pan30"), st = typeof stage !== "undefined" && stage;
  if (on && (N || !fp)) { pan30(false); PANST30 = 0; return; }
  document.body.classList.toggle("panst30", !!(PANST30 && st)); if (fp && !N && st && !on) { PANST30 = 1; page20 = null; pan30(true); render(); return; }   /* 朝の報告などは、歩く画面の上に重ねて見せる */
  if (on && PANST30 && !st && !modal && !(typeof queue !== "undefined" && queue.length)) { PANST30 = 0; pan30(false); page20 = null; roomSel = roomOpen = null; render(); } } catch (e) {} }, 400);
document.addEventListener("click", ev => { if (!document.body.classList.contains("pan30")) return; const b = ev.target.closest && ev.target.closest('[data-a="pgback"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); const x = document.querySelector(".pan30x"); if (x) x.click(); }, true);
/* 育成・部屋を横持ち用に：下のボタン列を左の縦の列にして、中身を右に広く。上の帯は細く */
{ const st = document.createElement("style"); st.textContent = `
body.pan30 #app .top{height:30px;min-height:0;padding:2px 10px;margin:4px 6px}
body.pan30 #app .top>button{display:none}
body.pan30:has(#app .bar20) .pan30x{display:none}
body.pan30 #app .main-area{display:block;margin:0;padding:0}
body.pan30 #app .bar20{position:fixed;left:max(6px,env(safe-area-inset-left));top:40px;bottom:32px;width:128px;display:flex;flex-direction:column;gap:6px;margin:0;padding:0;z-index:46}
body.pan30 #app .bar20>button{flex:1 1 0;width:100%;min-height:0;font-size:13px;padding:4px 6px;border-radius:10px}
body.pan30 #app .bar20>button small{font-size:10px}
body.pan30 #app .pg20{position:fixed;left:calc(max(6px,env(safe-area-inset-left)) + 136px);right:max(6px,env(safe-area-inset-right));top:40px;bottom:6px;overflow:auto;margin:0;padding:0 2px 10px}
body.pan30 #app .tabs20 button,body.pan30 #app .sub20 button{min-height:0;height:32px;padding:2px 8px;font-size:13px}
body.pan30 #app .tabs20,body.pan30 #app .sub20{margin-bottom:6px;gap:6px}
body.pan30 #app .gh20{margin:2px 0 4px}
body.pan30 #app .ghb27 button{height:32px;min-height:0;padding:2px 10px;font-size:13px}
body.pan30 #app .flow20{margin-top:6px}`; document.head.appendChild(st); }
{ const _r = render; render = function () { _r.apply(this, arguments); try { if (document.body.classList.contains("pan30") && !PANST30 && page20 == null && roomSel == null && !modal && !(typeof stage !== "undefined" && stage)) { pan30(false); return; }   /* ◀で2Dの画面を閉じたら、上に重ねた画面も閉じる（閉じずに歩く画面のボタンが押せなくなっていた） */ if (document.body.classList.contains("pan30")) document.querySelectorAll('#app [data-a="pgback"]').forEach(b => { b.textContent = "◀ 歩く画面へ"; }); } catch (e) {} }; }
/* 縦持ちでも、ぜんぶ横向きで出す（本人「横持ちと縦持ちの二つ使いはしんどい」）：歩く画面だけでなく、タイトル・育成・店・お話も90度まわす */
{ const st = document.createElement("style"); st.textContent = `html.land30,html.land30 body{overflow:hidden;height:100%}
html.land30 body{position:fixed;left:0;top:0;margin:0;max-width:none!important;max-height:none!important;min-height:0!important;transform-origin:0 0;transform:rotate(90deg) translateY(-100%)}
html.land30 #app{height:100%;max-width:none!important;overflow-y:auto}
html.land30 #fp26.rot{transform:none!important;left:0;top:0}
html.land30 .modal{padding:6px}html.land30 .mbox{max-height:100%!important}`; document.head.appendChild(st); }
/* 12/3 本人「パソコンでやりたい」：縦長の窓（パソコンの横の画面など）でも、スマホの縦持ちと思って90度まわしていた。
   まわすのは指で触る機械（スマホ・タブレット）だけ。マウスのパソコンは縦長でもそのまま。?rot=1 でいつもまわす／?rot=0 でまわさない */
function portrait77() { if (!(innerHeight > innerWidth)) return false; try { const q = /[?&]rot=(\d)/.exec(location.search); if (q) return q[1] === "1"; } catch (e) {}
  try { if (matchMedia("(pointer: coarse)").matches) return true; if (matchMedia("(pointer: fine)").matches) return false; } catch (e) {} return (navigator.maxTouchPoints || 0) > 0; }
/* 12/3 本人「画面バランスつける」：パソコンの縦長の窓では、スマホの横持ちと同じ横長の枠（16:9）を、窓のまん中に出す（上下は黒）。
   body と歩く画面（#fp26）を top と高さで枠に置く。?box78=0 で前のまま */
var BOX_ON78 = true; try { const q = /[?&]box78(?:=(\d))?/.exec(location.search); if (q) BOX_ON78 = q[1] !== "0"; } catch (e) {}
function box78() { if (!BOX_ON78 || portrait77() || !(innerHeight > innerWidth * 0.75)) return null; const h = Math.round(innerWidth * 0.5625); return { h, top: Math.round((innerHeight - h) / 2) }; }
{ const st = document.createElement("style"); st.textContent = `html.box78{background:#000}html.box78,html.box78 body{overflow:hidden}
html.box78 body{position:fixed;left:0;top:0;margin:0;width:100vw;max-width:none!important;max-height:none!important;min-height:0!important;overflow:hidden}
html.box78 #app{height:100%;max-width:none!important;overflow-y:auto}
html.box78 body{top:var(--bt78,0px)}
html.box78 #fp26{top:var(--bt78,0px)!important;bottom:auto!important;height:var(--bh78,100%)!important}
html.box78 .inv25wrap{top:var(--bt78,0px)!important;bottom:auto!important;height:var(--bh78,100%)!important}
html.box78 .inv25btn{display:none!important}
html.box78 .inv25rot{display:none!important}`; document.head.appendChild(st); }
function box78set() { const B = box78(), b = document.body, H = document.documentElement; if (!b) return; const on = !!B; if (H.classList.contains("box78") !== on) H.classList.toggle("box78", on);
  if (!on && !box78set.was) return; box78set.was = on;   /* 枠を使っていないときは触らない（land30 が body の高さを決めている） */
  const h = on ? B.h + "px" : "", t = on ? B.top + "px" : ""; if (b.style.height !== h) b.style.height = h; H.style.setProperty("--bt78", t || "0px"); H.style.setProperty("--bh78", h || "100%"); }   /* transform を使うと、歩く画面の絵が枠の外まではみ出して見えた（WebGL の合成）。top と高さで置く */
function land30() { const p = portrait77(), b = document.body; if (typeof PERF_ON45 !== "undefined" && PERF_ON45 && b) { const w = p ? innerHeight + "px" : "", h = p ? innerWidth + "px" : ""; if (document.documentElement.classList.contains("land30") === p && b.style.width === w && b.style.height === h) return; }   /* PERF_ON45：大きさが変わっていなければ何も書かない（エージェントPF） */ document.documentElement.classList.toggle("land30", p); if (!b) return; if (p) { b.style.width = innerHeight + "px"; b.style.height = innerWidth + "px"; } else { b.style.width = b.style.height = ""; } }
addEventListener("resize", land30); addEventListener("resize", box78set); setTimeout(box78set, 0); setInterval(box78set, 1000); addEventListener("orientationchange", () => setTimeout(land30, 200)); setTimeout(land30, 0); setInterval(() => { if (window.__pf45raf) window.__pf45raf(land30); else land30(); }, 1000);   /* PERF_ON45：1秒ごとの見回りは次のコマの描く直前に読む（タイマーで読むと組み直しが1回余分に走った。perf45） */
/* 縦持ちで90度まわしたときに、画面の作りも「横持ち用」を使う（タイトルの「はじめる」が画面の外に出ていた・お知らせの上が切れていた）。
   縦持ちのときは必ず横にまわすので、縦持ち用・幅のせまい用の作りは使わず、横持ち用の作りをいつも使う */
function media30() { try { for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) { if (!r.media || r.__m30) continue; const t = r.media.mediaText.replace(/\s+/g, ""); r.__m30 = 1;
  if (/^\(orientation:portrait\)$/.test(t) || /^\(max-width:(340|360|420)px\)$/.test(t)) r.media.mediaText = "not all";
  else if (/^\(orientation:landscape\)$/.test(t)) r.media.mediaText = "all";
  else if (/^\(orientation:landscape\)and\(max-height:(500|520)px\)$/.test(t)) r.media.mediaText = "(orientation:portrait), " + r.media.mediaText; } } } catch (e) {} }
media30(); addEventListener("load", media30); setTimeout(media30, 1500);
/* ================= 使い勝手（横持ちの小さい画面）：本人「この小さい画面で、全部が効率的で邪魔にならない形に」 =================
   考え方
   ・真ん中は見るための場所。何も置かない
   ・左手＝左下のスティック、右手＝右の列のボタン（親指が届く右下ほど大事なもの。「次の日へ」は右下の角）
   ・届きにくい上のすみには、見るだけのもの（層の名前・地図）
   ・たまにしか使わないものは「⋯」にしまう（⚙感度・罠と施設・図鑑など）
   ・一度分かればいらない説明は、歩きはじめたら消す */
{ const st = document.createElement("style"); st.textContent = `
#fp26 .f26fps{display:none!important}
#fp26 .f26top>button{display:none!important}
#fp26 .f26top{right:auto!important;width:auto!important;pointer-events:none}
#fp26 .f26where{pointer-events:auto;background:rgba(14,10,8,.7);border:1px solid #6a5444;border-radius:10px;padding:5px 10px;width:auto!important;display:inline-flex;gap:6px;align-items:baseline}
#fp26 .f26hint{top:auto!important;bottom:calc(150px + env(safe-area-inset-bottom));left:max(14px,env(safe-area-inset-left))!important;background:rgba(14,10,8,.6);padding:4px 8px;border-radius:8px;font-size:12px;transition:opacity .6s}
#fp26.seen30 .f26hint{opacity:0;pointer-events:none}
#fp26 .f26map{top:max(8px,env(safe-area-inset-top))!important;right:max(8px,env(safe-area-inset-right))!important;width:112px!important;height:82px!important;border-radius:10px;cursor:pointer;transition:width .2s,height .2s;z-index:31;position:absolute;pointer-events:auto!important}
#fp26.mapbig30 .f26map{width:250px!important;height:183px!important;z-index:40;right:max(118px,calc(env(safe-area-inset-right) + 110px))!important;top:44px!important;box-shadow:0 6px 20px #000a}
#fp26 .dm30{top:auto;bottom:max(8px,env(safe-area-inset-bottom))!important;right:max(8px,env(safe-area-inset-right))!important;max-width:none!important;display:grid!important;grid-template-columns:repeat(2,48px);grid-auto-rows:46px;gap:4px;padding:5px!important;background:rgba(14,10,8,.55)!important;border-radius:14px}
#fp26 .dm30 button{min-width:0!important;width:48px;height:46px;padding:2px 0!important;font-size:19px!important;justify-content:center}
#fp26 .dm30 button small{font-size:10px!important}
#fp26 .dm30 button.main{grid-column:1/3;width:100%;height:52px;font-size:21px!important}
#fp26 .dm30 button.main small{font-size:12px!important}
#fp26 .dmx30{right:calc(max(8px,env(safe-area-inset-right)) + 116px)!important;bottom:max(8px,env(safe-area-inset-bottom))!important;max-height:calc(100% - 20px);overflow:auto}
#fp26 .dmx30 button{white-space:normal;max-width:330px}
#fp26 .lj30{top:50px!important}
#fp26 .nc30{bottom:max(8px,env(safe-area-inset-bottom))!important}
body:has(#fp26) .lay30tag,body:has(#fp26) #off26{display:none!important}
@media (max-height:350px){#fp26 .dm30{grid-auto-rows:40px}#fp26 .dm30 button{height:40px}#fp26 .dm30 button:not(.main) small{display:none}#fp26 .f26map{width:96px!important;height:70px!important}}
html.land30 #fp26 .dm30{grid-auto-rows:46px}`; document.head.appendChild(st); }
/* ⋯ に「⚙ 感度」「🪤 罠と施設を動かす」を入れる */
DM30X.unshift(["fpdig30", "🪤", "罠と施設を動かす"], ["fpsens30", "⚙", "操作の感度"]);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="fpdig30"],.dmx30 [data-d="fpsens30"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); const fp = document.getElementById("fp26"); const m = fp && fp.querySelector(".dmx30"); if (m) m.remove(); const t = fp && fp.querySelector(b.dataset.d === "fpdig30" ? '[data-f="dig"]' : '[data-f="sens"]'); if (t) t.click(); }, true);
/* 地図をタップで大きく／もどす。説明は一度動いたら消す（この端末で覚える） */
document.addEventListener("pointerdown", ev => { const fp = document.getElementById("fp26"); if (!fp) return; if (ev.target.closest && ev.target.closest("#fp26 .f26map")) { ev.stopPropagation(); fp.classList.toggle("mapbig30"); return; }
  if (!fp.classList.contains("seen30") && ev.target.closest && ev.target.closest("#fp26 canvas,#fp26 .f26stick")) { setTimeout(() => { fp.classList.add("seen30"); try { localStorage.setItem("dm30seen", "1"); } catch (e) {} }, 2500); } }, true);
setInterval(() => { const fp = document.getElementById("fp26"); if (!fp) return; try { if (localStorage.getItem("dm30seen")) fp.classList.add("seen30"); } catch (e) {} }, 800);
/* 夜の操作も右の列に（真ん中の下に横長の帯があって戦いが隠れていた）。残りの勇者などは上のまん中に小さく */
{ const st = document.createElement("style"); st.textContent = `
#fp26 .nc30{left:auto!important;transform:none!important;right:max(8px,env(safe-area-inset-right))!important;bottom:max(8px,env(safe-area-inset-bottom))!important;display:grid!important;grid-template-columns:repeat(2,48px);gap:4px;padding:5px!important;border-radius:14px;background:rgba(14,10,8,.55)!important}
#fp26 .nc30 button{height:44px;padding:0!important;font-size:15px;min-width:0}
#fp26 .nc30 button[data-n="skip"],#fp26 .nc30 button[data-n="f"]{grid-column:1/3;font-size:13px}
#fp26 .ncs30{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:30;background:rgba(14,10,8,.7);border:1px solid #6a5444;border-radius:10px;padding:4px 10px;font-size:13px;white-space:nowrap;pointer-events:none;color:#f3e6cf}#fp26:not(.night30) .ncs30{display:none}`; document.head.appendChild(st); }
/* 昼の上のまん中に、いま大事な数字だけ（歩く画面では💎も日にちも見えなかった）：日にち・次の襲撃まで・💎。押すと育成へ */
{ const st = document.createElement("style"); st.textContent = `#fp26 .dst30{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:30;display:flex;gap:10px;align-items:center;background:rgba(14,10,8,.7);border:1px solid #6a5444;border-radius:10px;padding:4px 12px;font-size:13px;white-space:nowrap;color:#f3e6cf}
#fp26 .dst30 b{color:#ffd36a;padding:0;margin:0 1px;font-size:inherit}#fp26 .dst30 .r{color:#ff9a7a;font-weight:700}#fp26.night30 .dst30{display:none}`; document.head.appendChild(st); }
setInterval(() => { try { const fp = document.getElementById("fp26"); if (!fp || typeof S === "undefined" || !S) return; let d = fp.querySelector(".dst30"); if (!d) { d = document.createElement("div"); d.className = "dst30"; fp.appendChild(d); }
  const dr = daysToRaid9(S), CL = (S.contract && S.contract.days) || 30, t = `📅 <b>${S.day}</b>/${CL}日　${dr === 0 ? '<span class="r">⚔ 今夜 襲撃</span>' : `⚔ 襲撃まで<b>${dr}</b>日`}　💎 <b>${fmt8 ? fmt8(S.dp) : S.dp}</b>`; if (d.innerHTML !== t) d.innerHTML = t; } catch (e) {} }, 500);
/* 横持ち（縦持ちで回したときも）の小さい画面用に、大きすぎる所を締める（本人「左のUIとかデカく感じる」）
   ・育成／部屋の左の列：ボタンを縦に引きのばさない。細くして上に寄せ、「次の日へ」だけ下
   ・窓（店・配合・主など）：横に広く使う。店は魔物を横に並べる。見出しと余白を小さく */
{ const st = document.createElement("style"); const L = "html.land30", Q = "@media (orientation:landscape) and (max-height:520px)";
  const css = (p) => `
${p} body.pan30 #app .bar20{width:92px!important;justify-content:flex-start;gap:6px!important;bottom:8px!important}
${p} body.pan30 #app .bar20>button{flex:0 0 auto!important;height:auto!important;min-height:44px!important;padding:6px 4px!important;font-size:12px!important;line-height:1.25}
${p} body.pan30 #app .bar20>button:last-child{margin-top:auto}
${p} body.pan30 #app .bar20>button small{font-size:10px!important}
${p} body.pan30 #app .pg20{left:calc(max(6px,env(safe-area-inset-left)) + 100px)!important}
${p} .modal{padding:6px!important}
${p} .mbox{max-width:min(900px,98%)!important;padding:8px 10px!important;gap:6px!important}
${p} .mbox h2{font-size:16px!important;margin:0!important;padding-bottom:4px!important}
${p} .mbox .hint{font-size:11.5px!important}
${p} .mbox .shop18{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px}
${p} .mbox .shopc18{margin:0!important}
${p} .mbox .big29 button,${p} .mbox .pk button{padding:6px 8px!important;min-height:0!important}
${p} .mbox .mixrow{padding:4px 6px!important}
${p} .mbox>button:last-child,${p} .mbox>button[data-a="close"]{min-height:36px!important;padding:6px!important}
${p} .top{min-height:0!important}`;
  st.textContent = css(L) + `${Q}{${css("")}}`; document.head.appendChild(st); }
/* 背の低い画面で、結果画面の中身が縮んで重なっていた（「つづける」がほかのボタンの上にかぶる）→ 縮ませず、はみ出したらスクロール */
{ const st = document.createElement("style"); st.textContent = `.stage>*{flex-shrink:0!important}.stage{padding-bottom:env(safe-area-inset-bottom,0px)!important}.stage::after{content:"";flex:0 0 72px;width:1px}.stage>button[data-a="stagenext"]{box-shadow:0 -10px 24px #000c}
/* オフラインの札は、保存が終わったら消す（窓のすみにかぶっていた） */
#off26.ok{display:none!important}`; document.head.appendChild(st); }

/* 歩く画面の上で窓（配合・店・掘る・主など）が開かない（iPhone）：窓は2Dの画面の中にあり、2Dの画面ごと歩く画面のうしろに隠れていた。
   歩く画面が出ているときは、窓をいちばん外（bodyの直下）へ移して、必ず手前に出す。押したときの処理は document で受けているので動く */
{ const st = document.createElement("style"); st.textContent = `body>.modal.mv30{z-index:70!important}
#fp26 .f26menu{z-index:35!important;max-width:min(260px,60%)}`; document.head.appendChild(st); }
{ const _r = render; render = function () { try { return _r.apply(this, arguments); } finally { try { const fresh = document.querySelector("#app>.modal"), useFp = document.getElementById("fp26") && !document.body.classList.contains("pan30");
    if (fresh) { document.querySelectorAll("body>.modal.mv30").forEach(e => e.remove()); if (useFp) { fresh.classList.add("mv30"); document.body.appendChild(fresh); } }
    else if (typeof modal === "undefined" || !modal) document.querySelectorAll("body>.modal.mv30").forEach(e => e.remove()); } catch (e) {} } }; }   /* 描き直しの途中で止まっても、窓が消えたままにならないように */
/* 窓が出ているあいだは「✕ 歩く画面へ」を隠す（保管庫の窓の上に重なり、押しても何も起きなかった） */
{ const st = document.createElement("style"); st.textContent = `body:has(.modal) .pan30x{display:none!important}`; document.head.appendChild(st); }
/* 窓の「閉じる」はいつも下に見えるように（主の窓などが長くて、閉じるが画面の外に出ていた） */
{ const st = document.createElement("style"); st.textContent = `.mbox>button[data-a="close"]:last-of-type,.mbox>button[data-a="close"]{position:sticky;bottom:-8px;z-index:30;box-shadow:0 -8px 16px #000c}`; document.head.appendChild(st); }

/* 窓の下に貼った「閉じる」の陰に、下のほうのボタン（店の「💎で呼ぶ」など）がもぐらないように、下に余白をとる */
{ const st = document.createElement("style"); st.textContent = `.mbox{scroll-padding-bottom:64px;padding-bottom:4px}`; document.head.appendChild(st); }

/* ================= 横持ちの小さい画面で、窓と2Dの画面を詰める（本人「狭い画面の整理は必須」） =================
   ・説明の文は1行で切る（押すと全部出る）。見出しは小さく
   ・縦に1つずつ並んでいたもの（魔物の行・配合の行・稼ぐ子・部屋の役目）は横に並べて、1画面で見える数を増やす
   ・層が1つしかないときの「入口の層」だけのタブと、部屋の見出しを1行にまとめる */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.mbox h2{font-size:15px!important;margin:0 0 4px!important;padding-bottom:3px!important}
.mbox>.hint:not(.box),.pg20 .gh20 .hint,.cnt20 .hint,.lane20 .lh .hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;max-width:100%;cursor:pointer}
.mbox>.hint.op30,.cnt20 .hint.op30,.lane20 .lh .hint.op30{white-space:normal}
.cnt20 .hint+.hint{display:none}
.mbox .pk{margin:4px 0!important}.mbox .pk button{padding:4px 6px!important;min-height:0!important}
.mf21{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:12px;overflow-x:auto;padding:4px 6px!important;margin:4px 0!important;scrollbar-width:none}
.mf21 .chips20{flex-wrap:nowrap!important;flex-shrink:0;margin:0!important}
.mf21 .chip20{padding:2px 7px!important;min-height:0!important}
.mbox>*{flex-shrink:0}
.mbox:has(>.row),.mbox:has(>.mixrow){flex-direction:row!important;flex-wrap:wrap!important;align-content:flex-start;align-items:stretch}
.mbox:has(>.row)>*,.mbox:has(>.mixrow)>*{flex:0 0 100%;box-sizing:border-box}
.mbox>.row{flex:0 0 calc(50% - 3px)!important;margin:0!important;padding:3px!important;box-sizing:border-box}
.mbox>.row img.sp{width:40px!important;height:40px!important}
.mbox>.row .tx{min-width:0}.mbox>.row .sks{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.big29 button{flex-direction:row!important;gap:8px;padding:6px!important;min-height:0!important}.big29 small{display:none}
.shopc18 .sim{width:56px!important;height:56px!important}.shopc18 .why{display:none}
.shopc18 .sline{display:inline-block;margin-right:8px}
.shopc18 .sb{display:flex!important;gap:4px;flex-wrap:wrap}.shopc18 .sb button{flex:1;padding:5px 4px!important}
.mbox .box{padding:5px 8px!important;margin:4px 0!important}
.mbox>.mixrow{flex:0 0 calc(50% - 3px)!important;margin:0!important;padding:2px!important}
.mbox>.mixrow img.sp{width:36px!important;height:36px!important}.mbox>.mixrow .tx{min-width:0;flex:1}.mbox>.mixrow>.hint{font-size:11px}
.pg20{display:grid!important;grid-template-columns:auto 1fr;column-gap:6px;align-content:start}
.pg20>*{grid-column:1/-1}.pg20>.tabs20{grid-column:1}.pg20>.tabs20+.sub20{grid-column:2}
.pg20>.tabs20 .tab20,.pg20>.sub20 button{padding:3px 10px!important;min-height:0!important;height:30px}
.pg20>.tabs20,.pg20>.sub20{margin:0 0 4px!important}
.pgb20{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:4px;align-content:flex-start}
.pgb20>*{flex:1 1 100%!important;margin:0!important}.pgb20>.lane20{flex:1 1 calc(50% - 4px)!important;min-width:0;padding:4px 6px!important}
.pgb20 .tok20{min-height:0!important}.combo19 small{display:none}
.pg20 .gh20{display:none}.ghb27{margin:0 0 4px!important}.ghb27 button{padding:4px 8px!important;min-height:0!important}
.col20{display:flex!important;flex-direction:row!important;flex-wrap:wrap;gap:4px;align-items:flex-start;align-content:flex-start;padding:5px!important}/* align-content：「📚育てる」の列が右の列と同じ高さにのびると、折り返した行が上下にばらけていた（既定の stretch）。上に詰める（エージェントT） */
.col20>h4,.col20>.cr20{flex:1 1 100%;margin:0!important}
.col20>.mini20{flex:0 0 auto;width:auto!important;margin:0!important}
.inv25top{flex-wrap:nowrap!important;padding:4px 8px!important;gap:10px!important;min-height:0!important;align-items:center}
.inv25top .kk25mapc{width:auto!important;flex:0 0 auto;margin:0!important}.inv25top .inv25cl{padding:5px 12px!important;margin-left:auto;order:9}
.inv25top>*{white-space:nowrap}
.mbox:has(>.card){flex-direction:row!important;flex-wrap:wrap!important;align-content:flex-start}
.mbox:has(>.card)>*{flex:0 0 100%;box-sizing:border-box}
.mbox:has(>.card)>.box{flex:0 0 calc(50% - 3px)!important;margin:0!important}
.mbox:has(>.card)>.tok27{flex:0 0 auto!important}.mbox:has(>.card)>.tok27 button{padding:4px 12px!important;min-height:0!important}
.mbox:has(>.card)>.quote{flex:1 1 0!important;padding:4px 10px!important;align-self:flex-start;margin:0!important}.mbox:has(>.card)>.tok27{align-self:flex-start}
.card>div:has(>.tok27){display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:4px;align-content:flex-start}
.card>div:has(>.tok27)>*{flex:0 0 100%}.card>div:has(>.tok27)>.tok27{flex:1 1 calc(50% - 4px)!important;margin:0!important}
.card .tok27 button{padding:5px 6px!important;min-height:0!important;font-size:12.5px!important}
.card .tok27 .hint,.card .tok27+.hint{display:none}
.rs-grid{grid-template-columns:repeat(6,1fr)!important;gap:4px!important}.rs-grid>div{padding:4px!important}
.main-area>.sheet20{position:fixed!important;left:104px;right:max(8px,env(safe-area-inset-right));bottom:0;z-index:60;max-height:62vh!important;margin:0!important}
.inv25svg{width:min(56vw,560px)!important}
.inv25sheet{top:46px!important;width:min(400px,40vw)!important;z-index:3}
.inv25map::after{content:"村や街をタップ → くわしく・攻める";position:absolute;right:0;width:40vw;top:50%;text-align:center;color:#bfae98;font-size:13px;opacity:.8;pointer-events:none}
}`; document.head.appendChild(st); media30();
  document.addEventListener("click", e => { const h = e.target.closest && e.target.closest(".mbox>.hint,.cnt20 .hint,.lane20 .lh .hint"); if (h) h.classList.toggle("op30"); }, true); }

/* 掘ったあと、新しい層で壁を向いて立っていた → 道の続くほうを向かせる */
setInterval(() => { try { if (!window.__dig30) return; if (Date.now() - window.__dig30 > 8000) { window.__dig30 = 0; return; } const F = window.__fp26; if (!F || !F.rooms || !F.P || !document.getElementById("fp26") || F.rooms.length !== S.path.length) return;
  let bi = 0, bd = 1e9; F.rooms.forEach((R, i) => { const d = Math.abs(R.Z - F.P.z) + Math.abs((R.Y || 0) - (F.P.y || 0)) * 2; if (d < bd) { bd = d; bi = i; } }); window.__dig30 = 0; window.__place30(F, bi, F.rooms[bi]); } catch (e) { window.__dig30 = 0; } }, 300);

/* 左下の「層の試作版」と「オフライン用に保存中」が、ボタンや数字にかぶっていた → 試作版の札は消し、保存中は左上の小さな札にする */
{ const st = document.createElement("style"); st.textContent = `.lay30tag{display:none!important}#off26{left:max(6px,env(safe-area-inset-left))!important;top:4px!important;bottom:auto!important;right:auto!important;transform:scale(.85);transform-origin:0 0;opacity:.85}body:has(.modal) #off26,body:has(#fp26) #off26,body:has(.stage) #off26,body:not(:has([data-a="start"])) #off26{display:none!important}`; document.head.appendChild(st); }

/* 難易度の画面：横持ちだと「▶ ではじめる」が画面の外で、スクロールもできず次の周回を始められなかった */
{ const st = document.createElement("style"); st.textContent = `.title.diff{overflow-y:auto!important;align-content:start}.title.diff>[data-a="diffgo"]{position:sticky;bottom:6px;z-index:5;box-shadow:0 -6px 16px #000c}
@media (orientation:landscape) and (max-height:500px){.title.diff .demb{height:40px!important;font-size:30px!important;margin:0!important}.title.diff .demb *{max-height:40px}}`; document.head.appendChild(st); media30(); }
/* ミッション達成の帯は、店で呼んだ魔物の演出（buy23）と重ならないよう、閉じてから出す */
{ const _bn = banner19; banner19 = function (t, cls, ms) { if (cls === "mis" && document.querySelector(".buy23")) { const a = arguments, t0 = Date.now(); const w = () => { if (document.querySelector(".buy23") && Date.now() - t0 < 6000) return setTimeout(w, 200); _bn.apply(this, a); }; return setTimeout(w, 200); } return _bn.apply(this, arguments); }; }
/* 案内（キキ）の吹き出しと光る枠：縦持ちで画面を回しているときは、回した中の座標に直す（枠と吹き出しが画面の外に出ていた） */
{ const _tf = tutFrame; tutFrame = function () { _tf.apply(this, arguments); try {
  if (!document.documentElement.classList.contains("land30") || !tutEl || tutEl.style.display === "none") return; const st = TUT[S.tut]; if (!st) return;
  const els = (!st.when || st.when()) ? tutEls(st) : [], VH = innerWidth, h = tutEl.querySelector(".tuth"), b = tutEl.querySelector(".tutb");
  if (els.length) { const R = els.map(e => { const r = e.getBoundingClientRect(); return { left: r.top, right: r.bottom, top: innerWidth - r.right, bottom: innerWidth - r.left }; });
    const l = Math.min(...R.map(r => r.left)) - 5, t = Math.min(...R.map(r => r.top)) - 5, rr = Math.max(...R.map(r => r.right)) + 5, bb = Math.max(...R.map(r => r.bottom)) + 5;
    Object.assign(h.style, { left: l + "px", top: t + "px", width: (rr - l) + "px", height: (bb - t) + "px", display: "" });
    if ((t + bb) / 2 < VH / 2) b.style.top = Math.min(VH - b.offsetHeight - 10, bb + 10) + "px"; else b.style.top = Math.max(10, t - b.offsetHeight - 10) + "px"; b.style.bottom = "";
  } else if (!st.quiet) b.style.top = (VH / 2 - b.offsetHeight / 2) + "px";
} catch (e) {} }; }
/* 部屋・育成などの左の列：「◀ 歩く画面へ」は左下（戻るはいつもの場所）。「次の日へ」は歩く画面だけに置く（大事な操作なので、ついでに押せる所に置かない） */
{ const st = document.createElement("style"); st.textContent = `body.pan30 .bar20 [data-a="nextday"]{display:none!important}
body.pan30 .bar20 [data-a="pgback"]{order:99;margin-top:auto!important}`; document.head.appendChild(st); }
/* タイトル（横持ち）：右の列が縦に長く、下のボタンが見えなかった → 2列にして説明は1行に */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.title .tmenu{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));box-sizing:border-box;gap:6px!important;align-content:start}
.title .tmenu>button{margin:0!important;width:auto!important;min-width:0!important;height:auto!important;line-height:1.3!important;overflow:hidden;padding:7px 9px!important;font-size:13px!important;min-height:0!important;text-align:left}
.title .tmenu>button.big{grid-column:1/-1;text-align:center;font-size:16px!important;padding:10px!important}
.title .tmenu>button>*{flex-shrink:0}.title .tmenu>button small{display:block;flex-shrink:0;line-height:1.3!important;font-size:10px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.title .tmenu>button.dim{padding:5px 8px!important;font-size:12px!important}
.title .tmenu>button.dim small{display:none}
}`; document.head.appendChild(st); media30(); }
/* 難易度の画面（横持ち）：左＝もどる・説明・はじめる、右＝難易度と縛り（右だけ動かせる）。前は説明に「はじめる」がかぶり、左が空いていた */
diffScreen15 = (prev => function () { const h = prev.apply(this, arguments); try { const T = document.createElement("template"); T.innerHTML = h.trim(); const root = T.content.firstElementChild; if (!root) return h;
  const L = document.createElement("div"), R = document.createElement("div"); L.className = "dleft30"; R.className = "dright30";
  [...root.children].forEach(e => { (e.matches(".altop,.ddesc,[data-a='diffgo']") ? L : R).appendChild(e); }); root.append(L, R); return root.outerHTML; } catch (e) { return h; } })(diffScreen15);
{ const st = document.createElement("style"); st.textContent = `.dleft30,.dright30{display:contents}
.title.diff .altop{order:1}.title.diff .dsel{order:2}.title.diff .ddesc{order:3}.title.diff .pact30{order:4}.title.diff [data-a="diffgo"]{order:5}
@media (orientation:landscape) and (max-height:500px){
.title.diff{display:flex!important;flex-direction:row!important;gap:12px;overflow:hidden!important;height:100%;box-sizing:border-box;align-items:stretch!important}
.title.diff .dleft30{display:flex;flex-direction:column;gap:8px;flex:0 0 42%;min-width:0;justify-content:space-between}
.title.diff .dright30{display:flex;flex-direction:column;gap:6px;flex:1 1 0;min-width:0;overflow-y:auto;padding-bottom:8px}
.title.diff .dleft30 .altop{width:100%;margin:0}
.title.diff .dleft30 .ddesc{max-width:none;margin:0;flex:1 1 auto;overflow-y:auto}
.title.diff .dleft30 [data-a="diffgo"]{position:static!important;max-width:none!important;margin:0!important;flex-shrink:0}
.title.diff .dright30 .dsel,.title.diff .dright30 .pact30{margin:0;max-width:none;flex-shrink:0}
}`; document.head.appendChild(st); media30(); }
{ const _r = render; render = function () { const d = document.querySelector(".dright30"), y = d ? d.scrollTop : 0; const o = _r.apply(this, arguments); if (y) { const n = document.querySelector(".dright30"); if (n) n.scrollTop = y; } return o; }; }
/* 部屋の設備：見出し（入口の層 B1）が止まったとき、上のすき間から下の文字が透けていた */
{ const st = document.createElement("style"); st.textContent = `.rshead{background:#140f0c!important;box-shadow:0 -12px 0 #140f0c,0 6px 8px -4px #000a}`; document.head.appendChild(st); }
/* 朝の収穫（横持ち）：1列で縦に長く「つづける」が中身にかぶっていた → 横に広げて2列 */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.stage .dw28{max-width:min(760px,94%)!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:4px 0 8px!important;padding:6px 8px 8px!important}
.stage .dw28>.dh28,.stage .dw28>.db28{grid-column:1/-1}
.stage .dw28>.dr28{margin:0!important}.stage .dw28:not(:has(.dr28~.dr28)){max-width:min(480px,94%)!important;grid-template-columns:1fr}
.stage .dm28h{flex-direction:row!important;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:4px 10px!important;margin-bottom:2px!important}
.stage .dm28h b{font-size:20px!important}
}`; document.head.appendChild(st); media30(); }
/* 夜の結果（横持ち）：1列で縦に長かった（画面3枚半ぶん）→ 2列に流す。見出しとMVPは横並び */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.stage:has(>.raidban){flex-direction:row!important;flex-wrap:wrap!important;justify-content:center!important;align-content:flex-start!important;align-items:flex-start!important;gap:6px 8px!important;padding-left:max(10px,env(safe-area-inset-left))!important;padding-right:max(10px,env(safe-area-inset-right))!important}
.stage:has(>.raidban)>*{margin-top:0!important;margin-bottom:0!important}
.stage:has(>.raidban)>.raidban,.stage:has(>.raidban)>.mvp{flex:0 0 auto}
.stage:has(>.raidban)>.dw28,.stage:has(>.raidban)>[data-a="stagenext"]{flex:0 0 100%}
.stage:has(>.raidban)>[data-a="stagenext"]{flex:0 0 420px!important;max-width:420px!important;margin:0 calc((100% - 420px) / 2)!important}
.stage:has(>.raidban)>.tip23,.stage:has(>.raidban)>.dmg23,.stage:has(>.raidban)>.rs-grid,.stage:has(>.raidban)>.order,.stage:has(>.raidban)>div:not([class]){flex:0 0 calc(50% - 4px);max-width:calc(50% - 4px)!important;box-sizing:border-box}
.stage:has(>.raidban)>.hint,.stage:has(>.raidban)>.achpop{flex:0 0 auto}
.stage:has(>.raidban)::after{flex:0 0 100%!important;height:64px}
.stage:has(>.raidban) .rs-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
}`; document.head.appendChild(st); media30(); }
/* 引き継ぎコード（横持ち）：コードの欄が大きく、読みこむボタンが下に隠れていた */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){.mbox textarea{height:44px!important;min-height:0!important;font-size:11px!important;line-height:1.25!important}}`; document.head.appendChild(st); media30(); }
/* 引き継ぎコード（横持ち）：左＝このデータのコード、右＝読みこむ（下のボタンまで1画面に） */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.mbox:has([data-a="xcopy20"]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px;row-gap:5px!important;align-content:start}
.mbox:has([data-a="xcopy20"])>*{margin:0!important;width:auto!important;min-width:0}
.mbox:has([data-a="xcopy20"])>:nth-child(1),.mbox:has([data-a="xcopy20"])>:nth-child(2),.mbox:has([data-a="xcopy20"])>[data-a="close"]{grid-column:1/-1}
.mbox:has([data-a="xcopy20"])>:nth-child(3){grid-column:1;grid-row:3}.mbox:has([data-a="xcopy20"])>:nth-child(4){grid-column:1;grid-row:4}.mbox:has([data-a="xcopy20"])>:nth-child(5){grid-column:1;grid-row:5}
.mbox:has([data-a="xcopy20"])>:nth-child(6){grid-column:2;grid-row:3}.mbox:has([data-a="xcopy20"])>:nth-child(7){grid-column:2;grid-row:4}.mbox:has([data-a="xcopy20"])>[data-a="xpaste20"]{grid-column:2;grid-row:5}.mbox:has([data-a="xcopy20"])>[data-a="xload20"]{grid-column:2;grid-row:6}.mbox:has([data-a="xcopy20"])>.hint.bad{grid-column:1/-1;grid-row:7}
}`; document.head.appendChild(st); media30(); }
/* 特訓・スキルの書（横持ち）：1列で横がガラ空き、2つしか見えなかった → 3列／2列 */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.tkl28{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));max-height:calc(100dvh - 130px)!important;align-content:start}
.tkr28{padding:3px 5px!important;gap:6px!important}.tkr28 button{min-width:0!important;padding:4px 8px!important}
}`; document.head.appendChild(st); media30(); }
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.mbox:has(>.bkrow27){flex-direction:row!important;flex-wrap:wrap!important;align-content:flex-start}
.mbox:has(>.bkrow27)>*{width:100%}.mbox:has(>.bkrow27)>.bkrow27{width:calc(50% - 3px)!important;margin:0!important}
}`; document.head.appendChild(st); media30(); }
/* 主に刻む（横持ち）：刻印の円が小さく、名前が読めなかった → 左の列いっぱいに */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){.title.altar>.tlord{zoom:.75!important;margin-top:-6px!important}}`; document.head.appendChild(st); media30(); }
/* 店（横持ち）：大物を呼ぶ と 入れかえ・早見表 を1行に（魔物のカードを上へ） */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.mbox:has(>.shop18){flex-direction:row!important;flex-wrap:wrap!important;align-content:flex-start}
.mbox:has(>.shop18)>*{width:100%}
.mbox:has(>.shop18)>.big29{width:calc(40% - 3px)!important;margin:0!important}
.mbox:has(>.shop18)>.pk{width:calc(60% - 3px)!important;margin:0!important}
.mbox:has(>.shop18)>.big29~.pk,.mbox:has(>.shop18)>.big29+.pk{align-self:stretch}
}`; document.head.appendChild(st); media30(); }
/* 店の「くわしく」：まだ図鑑にない子だと「？？？ まだ出会っていない」しか出ず、買う前に中身が分からなかった → 店に並んでいる子は見せる。戻るは店へ */
let DXFROM30 = null;
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="dexsp"]'); if (b) DXFROM30 = b.closest(".shop18,.shopc18,.grid3") ? "shop" : null; }, true);
{ const _dm = dexModal; dexModal = function () { if (DXFROM30 !== "shop" || !DX || !(S.shop || []).some(o => o.sp === DX)) return _dm.apply(this, arguments);
  const had = (S.dex || []).includes(DX); if (!had) (S.dex = S.dex || []).push(DX); let h; try { h = _dm.apply(this, arguments); } finally { if (!had) S.dex = S.dex.filter(k => k !== DX); }
  return h.replace('<button data-a="dex">← 図鑑</button>', '<button data-a="shop">← 店</button>'); }; }
/* ほか →「部屋を開く」：押しても何も出なかった（部屋の画面を歩く画面の上に重ねていなかった） */
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="openroom"]'); if (!b) return; setTimeout(() => { try { if (roomSel != null) { page20 = null; modal = null; pan30(true); render(); } const m = document.querySelector(".dmx30"); if (m) m.remove(); } catch (e) {} }, 30); }, true);
/* 図鑑（横持ち）：上の帯を詰めて、魔物を1段多く */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){.mbox:has(>.dexg)>.hint{display:none!important}.dexbar19{margin:0 0 4px!important}}`; document.head.appendChild(st); media30(); }

/* 縦持ち（画面を回している時）：vw・vhが回す前の縦長の幅・高さのままなので、たて横を入れかえる（朝の収穫が細い1列になり、文字が縦に並んでいた） */
{ const st = document.createElement("style"); st.textContent = `html.land30 .inv25svg{width:min(56vh,560px)!important}html.land30 .inv25sheet{width:min(400px,40vh)!important}html.land30 .inv25map::after{width:40vh}
html.land30 .dg30g{width:min(92vh,62vw,420px)}html.land30 .main-area>.sheet20{max-height:62vw!important}html.land30 .tkl28{max-height:calc(100vw - 130px)!important}
.stage .dw28>.dr28.ev{grid-column:1/-1}`; document.head.appendChild(st); }
/* 夜の結果（横持ち）：見出しの◆とMVPが大きく、下の「書を読ませる」が「つづける」の下に隠れていた → 見出しを1段に詰める */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
.stage:has(>.raidban)>.raidban{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:12px;row-gap:0;max-width:calc(100% - 140px)!important}
.stage:has(>.raidban)>.raidban .rb-h{font-size:20px!important}.stage:has(>.raidban)>.raidban .rstars19{margin:0!important;gap:6px}.stage:has(>.raidban)>.raidban .rstars19 span{font-size:22px!important}
.stage:has(>.raidban)>.raidban .rsl19,.stage:has(>.raidban)>.raidban .rb-t{flex-basis:100%;text-align:center}
.stage:has(>.raidban)>.mvp{padding:2px 12px!important;flex-direction:row!important;gap:8px!important}.stage:has(>.raidban)>.mvp .mvp-t{font-size:13px!important;letter-spacing:.15em}
.stage:has(>.raidban)>.mvp img,.stage:has(>.raidban)>.mvp .sp{width:40px!important;height:40px!important}
}
html.land30 .raidban{max-width:calc(100vh - 24px)!important}`; document.head.appendChild(st); media30(); }
/* 結果・朝の画面：下に止まる「つづける」の後ろに暗い帯を敷く（下の中身と重なって、ちぎれて見えていた。帯の下は続きがあると分かる） */
{ const st = document.createElement("style"); st.textContent = `.stage.result>button[data-a="stagenext"]{isolation:isolate}
.stage.result>button[data-a="stagenext"]::before{content:"";position:absolute;left:-60vmax;right:-60vmax;top:-16px;bottom:-12px;background:linear-gradient(#140a0800,#140a08e6 45%,#140a08);z-index:-2;pointer-events:none}.stage.result>button[data-a="stagenext"]{background:none!important}.stage.result>button[data-a="stagenext"]::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(#a8402c,#6e1f15);z-index:-1;pointer-events:none}`; document.head.appendChild(st); }
/* 夜のボタン（横持ち）：右下に縦長に4つ並んで戦場の右を覆っていた → 右下に横1列で小さく・半透明 */
{ const st = document.createElement("style"); st.textContent = `@media (orientation:landscape) and (max-height:500px){
#fp26 .nc30{grid-template-columns:repeat(4,auto)!important;gap:3px!important;padding:3px!important;background:rgba(14,10,8,.55)!important;opacity:.9}
#fp26 .nc30 button{height:32px!important;min-width:40px!important;padding:0 7px!important;font-size:12px!important;grid-column:auto!important;white-space:nowrap}
#fp26 .vs30{left:36%!important;width:min(340px,40%)!important}}`; document.head.appendChild(st); media30(); }
