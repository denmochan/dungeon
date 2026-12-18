/* day42：日を進めるボタンの逃げ道と見張り（エージェントND 11/30）
   友達（チューリップ・層151・LINE のアプリ内ブラウザ・縦のまま回して遊ぶ）「次の日やったら絶対バグる。襲撃までスキップならバグらん。
   1日寝たら次の日は襲撃までスキップができんくて、そこで詰む」。こちらの headless Chrome では層151・156とも再現しなかった（1〜25日目・転生のあとも）。
   原因が分からないので、詰まないための備えを入れる（まとめ役の指示）：
   1) ⏩ 襲撃の日まで を、襲撃まで残り1日でも出す（前は2日以上のときだけ。残り1日だと「次の日へ」しか道がなかった）。押すと襲撃の日の朝へ（静かな夜はない）
   2) 見張り：「次の日へ／⏩／☀朝にする／迎え撃つ」を押して3秒たっても、日も進まず・夜も窓も出ていなければ、小さく知らせて、もう一度押せるようにする
      （yoru30 の夜の幕が消えて busy のまま、などは yoru30 の側でも戻す）
   3) 押してから15秒のあいだのエラー（日の処理の console.error・warn と、ページのエラー）は、画面の左下に小さく出す（友達のスクショで何が起きたか分かるように）。
      直近の5件は localStorage（err42）にも残す
   スイッチ：DAY_ON42（?day42=0 で前のまま） */
var DAY_ON42 = true;
try { const q = /[?&]day42(?:=(\d))?/.exec(location.search); if (q) DAY_ON42 = q[1] !== "0"; } catch (e) {}
(() => {
  if (!DAY_ON42) return;
  /* ---------- 1) 残り1日でも ⏩ ---------- */
  dayHead = (prev => function () { const h = prev.apply(this, arguments);
    try { if (h.indexOf('data-a="skipraid"') >= 0 || daysToRaid9(S) !== 1 || (typeof tutOn === "function" && tutOn()) || S.ended || S.contractDone) return h;
      return h.replace(/(<div class="dayl"><b>📅 \d+日目<\/b>)/, '$1<button class="skipb" data-a="skipraid">⏩ 襲撃の日まで</button>'); } catch (e) { return h; } })(dayHead);

  /* ---------- 3) エラーを小さく出す ---------- */
  let watchT = 0; const box = () => { let b = document.getElementById("err42"); if (!b) { b = document.createElement("div"); b.id = "err42"; (document.body || document.documentElement).appendChild(b); } return b; };
  const show = (msg, kind) => { try { const b = box(), d = document.createElement("div"); d.textContent = (kind === "stuck" ? "⏳ " : "⚠ ") + String(msg).slice(0, 140); b.appendChild(d); while (b.childNodes.length > 3) b.firstChild.remove();
      setTimeout(() => d.remove(), 12000);
      try { const L = JSON.parse(localStorage.getItem("err42") || "[]"); L.push([new Date().toLocaleString("ja-JP"), (S && S.day) || 0, String(msg).slice(0, 200)]); localStorage.setItem("err42", JSON.stringify(L.slice(-5))); } catch (e) {} } catch (e) {} };
  const live = () => performance.now() - watchT < 15000;
  const txt = a => [...a].map(x => x && x.stack ? String(x.message || x) : typeof x === "object" ? (() => { try { return JSON.stringify(x); } catch (e) { return String(x); } })() : String(x)).join(" ");
  ["error", "warn"].forEach(k => { const o = console[k]; console[k] = function () { try { if (live()) { const t = txt(arguments); if (k === "error" || /yoru30|dup39|prep37/.test(t)) show(t); } } catch (e) {} return o.apply(this, arguments); }; });
  addEventListener("error", ev => { if (live()) show((ev.message || "error") + (ev.lineno ? " @" + ev.lineno : "")); });
  addEventListener("unhandledrejection", ev => { if (live()) show("promise: " + ((ev.reason && ev.reason.message) || ev.reason)); });

  /* ---------- 2) 押したあと3秒の見張り ---------- */
  const SEL = '#fp26 .dm30 [data-d="nextday"], .dmx30 [data-d="skipraid"], [data-a="nextday"], [data-a="skipraid"], [data-a="go37"], #qn30:not(.out) .k, [data-n="nextday"]';   /* DS 12/1：消えかけの幕（.out＝もう朝）の☀は何もしないので見張らない（見張ると「日が進まなかった」とまちがって出ていた） */
  let tm = 0;
  const moved = w => { try { return S.day !== w.day || ((S.meta && S.meta.runs) || 0) !== w.runs || (typeof N !== "undefined" && N) || document.getElementById("qn30") || modal || (typeof stage !== "undefined" && stage) || (typeof title !== "undefined" && title) || S.ended || S.contractDone; } catch (e) { return true; } };
  document.addEventListener("click", ev => { try { const b = ev.target.closest && ev.target.closest(SEL); if (!b || typeof S === "undefined" || !S) return;
    watchT = performance.now(); const w = { day: S.day, runs: (S.meta && S.meta.runs) || 0, qn: !!document.getElementById("qn30") };
    clearTimeout(tm); tm = setTimeout(() => { try { if (moved(w)) return;
      /* 進まなかった：もう一度押せるように、止めていそうなものを外す（選んでいる子・部屋の選択）。何が止めたかの手がかりも出す */
      let why = []; try { if (typeof tutOn === "function" && tutOn()) why.push("案内中"); if (w.qn) why.push("夜の幕のあと"); if (document.querySelector(".kk25ov")) why.push("かけら"); if (typeof queue !== "undefined" && queue.length) why.push("待ち" + queue.length); } catch (e) {}
      try { roomSel = roomOpen = null; addPick = null; if (typeof SW19 !== "undefined") SW19 = null; } catch (e) {}
      show(`日が進まなかった（${S.day}日目${why.length ? "・" + why.join("・") : ""}）。もう一度押してね`, "stuck"); console.warn("day42: 押して3秒たっても日が進まなかった", S.day, why.join(","));
      try { render(); } catch (e) {} } catch (e) {} }, 3000); } catch (e) {} }, true);

  const st = document.createElement("style"); st.textContent = `#err42{position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:9600;max-width:min(70vw,460px);pointer-events:none;display:flex;flex-direction:column;gap:3px}
#err42>div{background:rgba(40,10,8,.88);color:#ffcbbd;border:1px solid rgba(230,110,90,.6);border-radius:6px;padding:2px 7px;font:11px/1.35 "Noto Sans JP",sans-serif;word-break:break-all}`; document.head.appendChild(st);
})();
