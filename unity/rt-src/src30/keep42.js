/* keep42：転生で消える物を先に言う（エージェントND 11/30）
   友達（チューリップ）「魔王引き継ぎできんの言っといてくれや、魔王最大強化してたのに」。
   消えると書いてあったのは、主が倒れたあと（rebirthModal）と、保管庫に1体えらぶ画面（ux21：★5は持って帰れない）だけ。
   鍛えているあいだ（主の画面）と、自分で転生を押す確かめ（giveup）には書いていなかった。
   「魔王」は2つありうる：主（あなた＝魔王のかけら）の Lv と、★5の魔物「魔王」（maou・炎獄の魔王・終焉の魔王）。どちらも次の周には持っていけない
   （主は Lv1 から・★5 は保管庫に入れられない）。だから両方を、強くしている画面で1行ずつ言う。
   ・主の画面：⚠ 主（魔王）の強化は転生で消える ＋ 持っていける物を1行
   ・★5の子の画面：⚠ ★5はこの周回だけ（保管庫に入れられない）
   ・転生の確かめ・主が倒れた画面：消える物（主の強化・★5）と持っていける物
   スイッチ：KEEP_ON42（?keep42=0 で前のまま） */
var KEEP_ON42 = true;
try { const q = /[?&]keep42(?:=(\d))?/.exec(location.search); if (q) KEEP_ON42 = q[1] !== "0"; } catch (e) {}
const KEEPL42 = '<div class="kp42"><b>⚠ 主（魔王）の強化は転生で消える</b>（次の周には持っていけない）<small>持っていける：🏺保管庫の1体・👻魂・🔮刻印・図鑑</small></div>';
const ss42 = () => { try { return S.mons.filter(m => (MON[m.sp] || {}).rank === 3); } catch (e) { return []; } };
const ssLine42 = L => L.length ? `<div class="kp42"><b>⚠ 👑★5（${L.slice(0, 3).map(m => esc(m.nick)).join("・")}${L.length > 3 ? "…" : ""}）も消える</b><small>★5は保管庫に入れられない</small></div>` : "";
lordModal = (prev => function () { const h = prev.apply(this, arguments); if (!KEEP_ON42) return h;
  try { const i = h.indexOf('<div class="pk">'); const j = i >= 0 ? h.indexOf("</div>", i) : -1; return j >= 0 ? h.slice(0, j + 6) + KEEPL42 + h.slice(j + 6) : h.replace("</h2>", "</h2>" + KEEPL42); } catch (e) { return h; } })(lordModal);
monCard = (prev => function (id) { const h = prev.apply(this, arguments); if (!KEEP_ON42) return h;
  try { const m = S.mons.find(o => o.id === id); if (!m || (MON[m.sp] || {}).rank !== 3) return h; return '<div class="kp42"><b>⚠ ★5はこの周回だけ</b><small>転生すると消える（保管庫に入れられない）</small></div>' + h; }   /* 魔物の画面には見出し（h2）がないので、いちばん上に */ catch (e) { return h; } })(monCard);
rebirthModal = (prev => function () { const h = prev.apply(this, arguments); if (!KEEP_ON42) return h;
  try { return h.replace('<button class="main" data-a="rebirth"', `<div class="kp42"><b>⚠ 主のLv（強化）は1にもどる</b><small>持っていける：🏺保管庫の1体・👻魂・🔮刻印・図鑑</small></div>${ssLine42(ss42())}<button class="main" data-a="rebirth"`); } catch (e) { return h; } })(rebirthModal);
/* 自分で転生する確かめ（ui9 の giveup は窓の中身をその場の矢印関数で作るので、押したあとで包む。ui9 の受け口より後に登録されるので、後に走る） */
document.addEventListener("click", ev => { try { if (!KEEP_ON42 || !ev.target.closest || !ev.target.closest('[data-a="giveup"]') || typeof modal !== "function" || modal.kp42) return;
  const m0 = modal; const f = function () { const h = m0.apply(this, arguments); return /<h2>転生する？<\/h2>/.test(h) && h.indexOf("kp42") < 0 ? h.replace('<div class="pk"><button class="main" data-a="rebirth"', KEEPL42.replace("主（魔王）の強化は転生で消える", (S.lord.lv > 1 ? `主（魔王）の強化 Lv${S.lord.lv}は消えて Lv1から` : "主（魔王）は Lv1 から")) + ssLine42(ss42()) + '<div class="pk"><button class="main" data-a="rebirth"') : h; };
  f.kp42 = 1; modal = f; render(); } catch (e) { console.warn("keep42", e); } });
{ const st = document.createElement("style"); st.textContent = `.kp42{margin:6px 0;padding:5px 8px;border-radius:8px;background:rgba(200,60,40,.16);border:1px solid rgba(230,100,80,.45);font-size:12px;line-height:1.35}.kp42 b{color:#ffb4a0;font-weight:700}.kp42 small{display:block;color:var(--dim,#bba);font-size:11px}`; document.head.appendChild(st); }
