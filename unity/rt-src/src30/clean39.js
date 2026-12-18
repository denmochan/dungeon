/* clean39：夜の文字「すくなめ」（エージェントW→W2 11/30）
   本人 11/30 12:56「戦闘画面、文字量多い。せっかく3Dで色々作ったのに戦闘見えん。なんならほとんどいらんまである」。
   スクショでは、勇者の吹き出し（下がってろ！・加勢する！）と名札（ロイ・ドロ・エド…）が戦っている体の上に重なり、3Dの戦いがほとんど見えていなかった。
   すくなめ（既定）のとき、夜の3Dの上に重ねる文字をほぼ消す：
   ・残す：上の小さい数（👤残り・⚔倒した・👑主の体力）、×1/×3/⏭/🎯、左の力の棒、小さい地図、⏩早送り中、傷の数字（小さく短く。fp30 の CLEAN39）
   ・消す：吹き出し・名札（タップした子だけ2秒）・「撃破！」などの文字・看板と降り口の札（ここまで fp30 の描くところ）、
           左上の層の名前、はじめての夜の説明（help30）、「勇者が来た」の顔ぶれの一覧（見出しの1行だけ残す）、夜の見出し（banner19）
   ・大事な瞬間だけ、まん中に1行を1.6秒：勇者が主の間に入った・主が危ない（体力35%を切った）・勇者が逃げ帰る
   fp30 は #fp26 に付く .cl39 を見て描き分ける。設定は ⋯ほか →「🔤 夜の文字」で すくなめ／ふつう（この端末に覚える）。
   スイッチ：CLEAN_ON39（false で前のまま。?clean39=0 で切って試せる。window.__clean39=true/false でも試せる） */
var CLEAN_ON39 = true;   /* 作業中 false（W2：precheck の結果待ち） */
try { const q = /[?&]clean39(?:=(\d))?/.exec(location.search); if (q) CLEAN_ON39 = q[1] !== "0"; } catch (e) {}
(() => {
  const KEY = "dm39text";   /* "few"＝すくなめ（既定）・"norm"＝ふつう */
  const few = () => { if (window.__clean39 != null) return !!window.__clean39; if (!CLEAN_ON39) return false; try { return localStorage.getItem(KEY) !== "norm"; } catch (e) { return true; } };
  const LBL = () => "夜の文字：" + (few() ? "すくなめ" : "ふつう") + "（押すと切りかえ）";
  { const st = document.createElement("style"); st.textContent = `
#fp26.night30.cl39 .f26top,#fp26.night30.cl39 .cc30e.ni{display:none!important}
#fp26.night30.cl39 .intro30>div{display:none!important}
body.cl39n .ban19{display:none!important}
#fp26 .mo39{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:40;pointer-events:none;white-space:nowrap;font:800 17px system-ui,sans-serif;color:#fff1d0;
  background:rgba(20,10,6,.72);border:1px solid rgba(255,200,120,.55);border-radius:12px;padding:6px 16px;text-shadow:0 1px 2px #000;animation:mo39 1.6s ease forwards}
#fp26 .mo39.r{color:#ffd0c0;border-color:rgba(255,110,90,.8)}
#fp26 .mo39.fin{top:24%;z-index:60;font-size:24px;padding:10px 22px;animation:mo39f 2.2s ease forwards}
@keyframes mo39f{0%{opacity:0;transform:translate(-50%,-50%) scale(1.4)}10%{opacity:1;transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:1}}
@keyframes mo39{0%{opacity:0;transform:translate(-50%,-30%)}12%{opacity:1;transform:translate(-50%,-50%)}80%{opacity:1}100%{opacity:0}}`; document.head.appendChild(st); }

  /* ⋯ほか に切りかえ */
  if (typeof DM30X !== "undefined" && !DM30X.some(x => x[0] === "clean39")) DM30X.push(["clean39", "🔤", LBL()]);
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('.dmx30 [data-d="clean39"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault();
    try { const m = b.closest(".dmx30"); if (m) m.remove(); } catch (e) {}
    const now = !few(); window.__clean39 = undefined; try { localStorage.setItem(KEY, now ? "few" : "norm"); } catch (e) {}
    const X = DM30X.find(x => x[0] === "clean39"); if (X) X[2] = LBL(); try { toast(now ? "夜の文字：すくなめ（戦いを見せる）" : "夜の文字：ふつう（吹き出し・名札も出す）"); } catch (e) {} }, true);

  /* 大事な瞬間：まん中に1行。重なったら順番に（古いもの＝3秒以上待ったものは捨てる） */
  const Q = []; let busy = 0;
  let OC73 = true; try { const q = /[?&]oc73(?:=(\d))?/.exec(location.search); if (q) OC73 = q[1] !== "0"; } catch (e) {} try { window.__oc73 = OC73; } catch (e) {}
  const say = (txt, red, fin) => { Q.push({ txt, red, fin, t: performance.now() }); };
  const pump = fp => { const t = performance.now(); if (t < busy) return; while (Q.length && t - Q[0].t > 3000 && !(OC73 && (Q[0].red || Q[0].fin))) Q.shift();   /* 12/3 監査：「主が危ない！」などの赤い知らせまで、3秒待つと捨てられ二度と出なかった。赤い知らせは捨てない */ const m = Q.shift(); if (!m) return;
    fp.querySelectorAll(".mo39").forEach(e => e.remove()); const d = document.createElement("div"); d.className = "mo39" + (m.red ? " r" : "") + (m.fin ? " fin" : ""); d.textContent = m.txt; fp.appendChild(d); setTimeout(() => d.remove(), m.fin ? 2600 : 1650); busy = t + 1700; };
  const oc73T = N => { const H = N.heroes, dead = H.filter(h => h.st === "dead").length, esc = H.filter(h => h.st === "escaped" && !h.out63).length, tir = H.filter(h => h.st === "escaped" && h.wy30 === "tired" && !h.out63).length;   /* 入口の外で引き上げた子（out63）は数えない。前は「🏃 0人に逃げられた」になりえた */
    return N.lord && N.lord.down ? "💀 主が倒れた…" : N.lastStand23 ? "😱 主がぎりぎり生きのびた…" : esc === 0 && dead === H.length ? `⚔ 勇者${dead}人を全滅させた！` : tir === esc ? (dead ? `🌅 ${dead}人を倒し、夜明けまで守りきった` : "🌅 夜明けまで守りきった") : dead === 0 ? `🏃 勇者${esc}人に逃げられた` : `⚔ ${dead}人を倒した・🏃 ${esc}人に逃げられた`; };
  let n0 = null, seen = null, flee = null, fleeAt = 0, fleeN = [];
  setInterval(() => { try {
    const fp = document.getElementById("fp26"); const night = typeof N !== "undefined" && N && !N.scout && fp && fp.classList.contains("night30"); const on = !!(night && few());
    if (fp) fp.classList.toggle("cl39", on); document.body.classList.toggle("cl39n", !!(on && !N.done));
    if (!on && night && OC73 && N.done && !N.oc73) { N.oc73 = 1; Q.length = 0; say(oc73T(N), !!(N.lord && N.lord.down) || !!N.lastStand23, true); busy = 0; pump(fp); return; }   /* 12/3 監査14：「ふつう」の人には決着の1行がなく、2秒なにも起きずに結果へ移っていた。決着の1行だけは出す */
    if (!on) { Q.length = 0; if (!night) n0 = null; return; }
    if (n0 !== N) { n0 = N; seen = { lord: !!N.lordIn39, low: false }; if (OC73 && N.lord && N.lord.floor27 && !N.fl73) { N.fl73 = 1; say(`👑 主の体力を、勇者に合わせて${N.lord.floor27.max}→${N.lord.max}に底上げ`); }   /* 12/3 画面点検：準備の札は795、夜の帯は1065と、主の体力が画面で食い違って見えた（夜は勇者に合わせて底上げする仕組み）。夜の始めに1行で知らせる */ flee = new Set(N.heroes.filter(h => h.flee || h.st === "escaped").map(h => h.id)); fleeN = []; }
    if (OC73 && N.done && !N.oc73) { N.oc73 = 1; const H = N.heroes, dead = H.filter(h => h.st === "dead").length, esc = H.filter(h => h.st === "escaped" && !h.out63).length, tir = H.filter(h => h.st === "escaped" && h.wy30 === "tired" && !h.out63).length;
      Q.length = 0; say(oc73T(N), !!(N.lord && N.lord.down) || !!N.lastStand23 || (dead === 0 && esc > 0 && tir !== esc), true); busy = 0; pump(fp); return; }   /* OC73：決着の瞬間に、何が起きたかを1行 */
    if (N.done) return;
    const li = (S.path || []).findIndex(r => r.kind === "lord");
    if (!seen.lord && li >= 0 && N.heroes.some(h => h.st === "in" && h.pos === li)) { seen.lord = true; N.lordIn39 = 1; say("⚠ 勇者が主の間に入った！", true); }
    const L = N.lord; if (L && !L.down && !seen.low && (L.max || 0) > 0 && L.hp / L.max < 0.35) { seen.low = true; say("👑 主が危ない！", true); }
    if (OC73 && !N.tired73 && N.heroes.some(h => h.wy30 === "tired" && h.flee)) { N.tired73 = 1; say("🌅 夜が明ける…勇者が引き上げていく"); }   /* 12/3 監査：夜明けの引き上げが「逃げ出した」に見えていた */
    if (OC73) N.heroes.forEach(h => { if (flee.has(h.id) && !h.flee && h.wy30 !== "tired" && (h.st === "in" || h.st === "wait")) { flee.delete(h.id); if (N.oc73p) N.oc73p.delete(h.id); fleeN = fleeN.filter(x => x !== h.name); } });   /* 12/3 監査12：「逃げ出した」のあと呼びもどされて戦いに戻った子を、逃げる子の数から外す（あとで倒すと「逃げる○○を倒した」になっていた） */
    N.heroes.forEach(h => { if (OC73 && h.wy30 === "tired") { flee.add(h.id); return; } if ((h.flee || h.st === "escaped") && !flee.has(h.id)) { flee.add(h.id); fleeN.push(h.name); (N.oc73p || (N.oc73p = new Set())).add(h.id); if (!fleeAt) fleeAt = performance.now(); } });
    if (OC73) N.heroes.forEach(h => { if (h.wy30 === "tired" || !flee.has(h.id) || (N.oc73p && N.oc73p.has(h.id)) || (N.oc73s || (N.oc73s = {}))[h.id]) return;   /* 「逃げ出した」を言う前に「逃げられた」を言わない（×3 で順番が逆になっていた） */ if (h.st === "dead") { N.oc73s[h.id] = 1; say(`⚔ 逃げる${h.name}を倒した！`); } else if (h.st === "escaped") { N.oc73s[h.id] = 1; say(`🏃 ${h.name}に逃げられた`, true); } });   /* OC73：逃げ出した子のその後（倒した／逃げ切られた）も1行 */
    if (fleeAt && performance.now() - fleeAt > 600 && !fleeN.length) { fleeAt = 0; if (N.oc73p) N.oc73p.clear(); }
    if (fleeAt && performance.now() - fleeAt > 600) { say(OC73 ? (fleeN.length > 1 ? `🏃 勇者${fleeN.length}人が逃げ出した` : `🏃 ${fleeN[0] || "勇者"}が逃げ出した`) : fleeN.length > 1 ? `🏃 勇者${fleeN.length}人が逃げ帰る` : `🏃 ${fleeN[0] || "勇者"}が逃げ帰る`);   /* OC73（12/3 本人「勇者が逃げたとか言いながらリザルト見たら全員倒してた」）：逃げ出した瞬間は「逃げ出した」。逃げ切ったかは後で別の1行 */ fleeN = []; fleeAt = 0; if (N.oc73p) N.oc73p.clear(); }   /* 0.6秒のあいだの分はまとめて1行 */
    pump(fp);
  } catch (e) {} }, 150);
})();
