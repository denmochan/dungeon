/* dup39：同じ日の稼ぎ・経験を2回入れない（エージェントV2 11/30）
   友達（はち）「次の日いけんから、次の日行く → タブ閉じ → ダイヤ無限錬成出来る」。
   日の仕事（dayJobs9：掘った💎・鍛えた経験・主の回復）は「次の日へ／迎え撃つ」を押した瞬間に入るのに、襲撃・偵察の日は
   夜が終わるまで日が進まない（S.day はそのまま）。その間に保存（ui16・prep37 の S.rs37・fix28 の偵察）される。
   だから「💎が入った・まだ同じ日」の状態が残り、もう一度その日の nextDay が走る道があると、同じ日の💎・経験がもう一度入る：
   ・夜（N）のあいだに nextDay が呼ばれる（試した：偵察の夜に呼ぶと 1回ごとに 💎+39・経験+、日は 4日目のまま。襲撃の夜は日が2つ進んだ）
   ・開き直して夜が続きから始まらなかったとき・夜がこわれて止まったときに、同じ日の「迎え撃つ」をもう一度押す
   直し方（どの道から来ても効くように、入れる所で止める）：
   1) その日の仕事は1日1回だけ：入れたら S.dj39 に「日・契約・転生・種」の印を書く。同じ印なら2回目は何も入れない（印も保存されるので、開き直しても効く。
      rs37 の写しは日の仕事のあとに撮るので、写しにも印が入っている）。鍛える場の武器の経験（weapon30 の nextDay）も同じ印で止める
   2) 夜（N）のあいだは nextDay を受けつけない（夜の幕の「朝にする」は yoru30 が N なしでやるので、そのまま）
   試しの計算（S.sim23 の写し）は今までどおり（毎回まっさらな写しで回すので）。
   スイッチ：DUP_ON39（false で前のまま。?dup39=0 で試せる） */
var DUP_ON39 = true;
try { const q = /[?&]dup39(?:=(\d))?/.exec(location.search); if (q) DUP_ON39 = q[1] !== "0"; } catch (e) {}
const dk39 = S0 => [S0.day, (S0.contract && S0.contract.lv) || 1, (S0.meta && S0.meta.runs) || 0, S0.seed || 0].join(":");
dayJobs9 = (prev => function (S0, rep) {
  if (!DUP_ON39 || !S0 || S0.sim23) return prev.apply(this, arguments);
  const k = dk39(S0); if (S0.dj39 === k) { try { if (rep) rep.dup39 = 1; console.warn("dup39: 同じ日の仕事をもう一度入れようとしたので止めた", k); } catch (e) {} return; }
  const r = prev.apply(this, arguments); S0.dj39 = k; return r; })(dayJobs9);
nextDay = (prev => function () {
  if (!DUP_ON39) return prev.apply(this, arguments);
  try { if (typeof N !== "undefined" && N) { console.warn("dup39: 夜のあいだの nextDay は止めた"); return; } } catch (e) {}
  let same = false; try { same = !!(S && !S.sim23 && S.dj39 === dk39(S)); } catch (e) {}
  if (!same || typeof wpGain30 !== "function") return prev.apply(this, arguments);
  const w = wpGain30; wpGain30 = function () {}; try { return prev.apply(this, arguments); } finally { wpGain30 = w; } })(nextDay);

/* ---------- ログインボーナス（Y2 11/30）：もらう前に「今日はもらった」になっていた・はじめての人の召喚にかぶる・「受け取る」が押せない ----------
   juice19 の loginCheck19 は、窓を出した時点で「今日はもらった」と保存していた → 受け取る前に閉じる・タブを閉じると、その日の分はなくなった。
   ・窓を出しても保存しない（出しているあいだの保存は、前の印のまま書く）。「受け取る」を押したら今日の印にする。閉じただけなら、次に開いたときもう一度出す
   ・はじめての人（first38 の案内が終わるまで）・夜・ほかの画面が出ているときは出さずに待つ。終わったら出す
   ・「受け取る」が、窓の下に貼りつく「閉じる」（ux21）の下にもぐって押せなかった（横でも70px動かす要があった）→ 「あとで」と「受け取る」を1列に並べ、日の札は横持ちなら7つを1列に */
let LG39 = null, LGW39 = 0;
const lgDay39 = d => new Date(d).toLocaleDateString("ja-JP");
loginCheck19 = (prev => function () {
  if (!DUP_ON39) return prev.apply(this, arguments);
  try { if (!S || title || window.__nologin || (typeof tutOn === "function" && tutOn())) return;
    const M = metaOf8(S), today = lgDay39(Date.now()), L0 = M.login19 || { last: "", n: 0 }; if (L0.last === today) { LGW39 = 0; return; }
    const F = S.first38; if ((typeof FIRST_ON38 !== "undefined" && FIRST_ON38 && F && !F.done) || (typeof N !== "undefined" && N) || (typeof stage !== "undefined" && stage) || modal || document.querySelector(".fs38,.kk25ov,#qn30")) { LGW39 = 1; return; }
    LGW39 = 0; const L = M.login19 = L0; LG39 = { prev: { last: L.last, n: L.n }, got: false };
    L.n = L.last === lgDay39(Date.now() - 864e5) ? (L.n % 7) + 1 : 1; L.last = today;
    modal = loginModal19; render(); } catch (e) { console.warn("dup39 login", e); } })(loginCheck19);
setInterval(() => { try { if (!DUP_ON39 || typeof S === "undefined" || !S) return;
  if (LG39 && !LG39.got && modal !== loginModal19) { metaOf8(S).login19 = LG39.prev; LG39 = null; }   /* 受け取らずに閉じた：印を前にもどす（次に開いたらまた出る） */
  if (LGW39 && !title && document.getElementById("fp26")) loginCheck19(); } catch (e) {} }, 2000);
addEventListener("click", ev => { try { if (LG39 && ev.target.closest && ev.target.closest('[data-a="login19"]')) LG39.got = true; } catch (e) {} }, true);   /* juice19 の受け取り（document）より先に */
save = (prev => function () { if (DUP_ON39 && LG39 && !LG39.got && S) { const M = metaOf8(S), cur = M.login19; M.login19 = LG39.prev; try { return prev.apply(this, arguments); } finally { M.login19 = cur; } } return prev.apply(this, arguments); })(save);
loginModal19 = (prev => function () { let h = prev.apply(this, arguments); if (!DUP_ON39) return h;
  return h.replace('<button class="main big" data-a="login19">受け取る</button>', '<div class="lg39f"><button data-a="close">あとで</button><button class="main big" data-a="login19">受け取る</button></div>'); })(loginModal19);
{ const st = document.createElement("style"); st.textContent = `.lg39f{display:flex;gap:8px;position:sticky;bottom:-8px;z-index:30;background:#1c1410;padding:6px 0 2px}.lg39f>button{margin:0!important}.lg39f>button[data-a="close"]{flex:1}.lg39f>button.main{flex:2}
html.yk30 .lg19{grid-template-columns:repeat(7,minmax(0,1fr))}html.yk30 .lg19 .ld:last-child{grid-column:auto}`; document.head.appendChild(st); }
