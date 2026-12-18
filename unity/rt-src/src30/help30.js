/* help30：遊び方の案内（rt版）。担当：E（遊びやすさ） 11/29
   1) キキのチュートリアル（TUT）の文を短くして、今の作りに合わせる（呼び名は「層」・子をタップで強さ・⚔戦いおまかせ）。
      チュートリアル自体は前のまま2Dの画面で進む（歩く画面はチュートリアルが終わってから開く：fix29・main30）
   2) 歩く画面の案内：チュートリアルのあと、はじめて歩く画面が開いたときに3つだけ（🏠部屋・☀️次の日へと静かな夜・⋯ほか）。
      前は2Dの画面の説明で終わり、そのあと開く歩く画面（実際に遊ぶ画面）の説明が1つもなかった
   3) はじめての襲撃の夜：夜はリアルタイムで勝手に戦う・×3・⏭・⏩早送りを、5秒だけ出す（さわれなくても見ていればいい、が伝わらなかった）
   4) 「⋯ほか」に「❓ 遊び方」：1行ずつの早見表。2Dの上の❓は、rt版では歩く画面の下に隠れて押せなかった
   5) 図鑑：種族ごとの「⚔ 攻撃」の1行（fp30 の WZSP30 を写した表。fp30 の表は夜の画面を開くまで外から読めないので、ここに持つ） */

/* ---------- 1) チュートリアルの文 ---------- */
(() => {
  if (typeof TUT === "undefined") return;
  /* sel（光らせる所）ごとに文だけ差しかえる（進み方 wait/done/when は前のまま） */
  const T = {
    "": "やあ、新しい主さま！ 案内役のコウモリ、<b>キキ</b>だよ。",
    "#dw .cave": "魔物は昼は<b>層で働き</b>、夜は<b>勇者と戦う</b>。",
    '#dw .chall[data-room="0"]': "<b>入口の層</b>をタップしてみて。",
    ".pg20 .lane20": "子は役目ごとに並ぶ（⚔戦う・💎掘る・📚鍛える）。<br><b>子をタップ</b>で強さが出る。もう1体タップで入れかえ。",
    '.bar20 [data-a="pgback"]': "<b>◀ ダンジョン</b>で戻ろう。",
    '.nav [data-a="g20"]': "🧭<b>育成</b>：🪄おまかせで一発で並ぶ。<br><b>⚔戦いおまかせ</b>は守りだけ見て並べる。",
    "#pn .daybox": "勇者は<b>何日かおき</b>に来る。<br>魔物は毎朝💎を食べるから、掘る子も大事。",
    '.nav [data-a="nextday"]': "<b>次の日へ</b>を押してみて！",
    '.nav [data-a="shop"]': "🛒<b>店</b>で魔物と<b>宿舎</b>が手に入る。<br>宿舎を建てると、その種族が何日かおきにわく（1つ目はタダ）。",
    '.cbar [data-a="dig"]': "⛏<b>掘る</b>と層がふえる。<br>層は <b>🛡守り・⛏採掘・📚訓練</b> の3つの役目から選ぶ。",
    '.nav [data-a="lord"]': "<b>30日</b>守れば契約達成。<br>主が倒れても<b>魂</b>が残って、次が強くなる。",
    '.top [data-a="tut"]': "おしまい！ 次は<b>歩く画面</b>だよ。<br>わからなくなったら <b>⋯ほか → ❓</b>",
  };
  TUT.forEach(st => { const k = st.sel || ""; if (T[k]) st.t = T[k]; });
})();

(() => {
  const SV = () => { if (!S) return {}; const H = S.help30 || (S.help30 = {});
    /* 12/1 本人「普通でクリアした後にまたやったら、案内が毎回入る」：済んだ印は1回の遊び（S）にしかなく、新しく始めるたびに消えていた。
       一度見た案内は、遊び全体の記録（meta）にも残して、次からは出さない */
    try { const M = metaOf8(S); if ((M.runs || 0) > 0 || (M.diffMax || 0) >= 1) { M.h30w = M.h30w || 1; M.h30n = M.h30n || 1; }   /* 前に一周した人（転生・クリアした人）には、はじめから出さない */
      ["w", "n"].forEach(k => { if (H[k]) M["h30" + k] = 1; else if (M["h30" + k]) H[k] = 1; }); } catch (e) {} return H; };
  const sv = () => { try { save(); } catch (e) {} };
  const css = document.createElement("style"); css.textContent = `
.hl30e{position:relative;z-index:2;box-shadow:0 0 0 3px #ffd36a,0 0 14px 4px #ffb340!important;animation:hl30e 1s ease-in-out infinite}
@keyframes hl30e{50%{box-shadow:0 0 0 3px #ffd36a,0 0 4px 1px #ffb34055!important}}
.cc30e{position:absolute;z-index:40;max-width:300px;background:#fff8e6;color:#2a1c0e;border-radius:12px;padding:9px 12px 8px;font:14px/1.45 "Noto Sans JP",sans-serif;box-shadow:0 4px 16px #000a;pointer-events:auto}
.cc30e b{color:#a0400a}.cc30e .n{display:block;text-align:right;font-size:11px;color:#8a6a4a;margin-top:3px}
.cc30e.w{right:calc(122px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px))}
.cc30e.ni{right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(70px + env(safe-area-inset-bottom,0px));pointer-events:none;background:#14100cdd;color:#ffeec8;border:1px solid #ffd36a88;transition:opacity .6s}.cc30e.ni b{color:#ffd36a}.cc30e.ni.out{opacity:0}
.hp30e{position:fixed;inset:0;z-index:9500;background:#000b;display:flex;align-items:center;justify-content:center;padding:10px}
.hp30e .in{background:#1a120c;border:1px solid #ffd36a66;border-radius:14px;padding:12px 16px;max-width:520px;width:100%;max-height:100%;overflow-y:auto;color:#f2e6d2;font:14px/1.5 "Noto Sans JP",sans-serif;box-sizing:border-box}
.hp30e h3{margin:0 0 6px;font-size:16px;color:#ffd36a}.hp30e li{list-style:none;padding:3px 0;border-bottom:1px solid #ffffff12}.hp30e ul{margin:0;padding:0}
.hp30e .bt{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}.hp30e button{padding:7px 14px;border-radius:9px}
`; document.head.appendChild(css);

  /* ---------- 2) 歩く画面の案内（チュートリアルのあと1回） ---------- */
  const WALK = [
    ["room30", "🏠<b>部屋</b>：いちばん近い層の部屋を開く。役目を変えたり入れかえたり。"],
    ["nextday", "☀️<b>次の日へ</b>。勇者が来ない日も<b>🌙夜</b>が来る（夜行性の子は夜も働く）。"],
    ["more30", "⋯<b>ほか</b>：📖図鑑・❓遊び方。"],
  ];
  let wk = null;   /* いま出している案内 { i, el, hl } */
  const clearWalk = () => { if (!wk) return; if (wk.hl) wk.hl.classList.remove("hl30e"); if (wk.el) wk.el.remove(); wk = null; };
  function showWalk(i) { clearWalk(); const fp = document.getElementById("fp26"); if (!fp || i >= WALK.length) { SV().w = 1; sv(); return; }
    const [d, t] = WALK[i], hl = fp.querySelector(`.dm30 [data-d="${d}"]`), el = document.createElement("div"); el.className = "cc30e w";
    el.innerHTML = `${t}<span class="n">${i + 1}/${WALK.length}　タップで次へ ▶</span>`; fp.appendChild(el); if (hl) hl.classList.add("hl30e"); wk = { i, el, hl, t0: Date.now() };
    el.addEventListener("pointerdown", e => e.stopPropagation()); el.addEventListener("click", e => { e.stopPropagation(); if (Date.now() - wk.t0 < 300) return; showWalk(i + 1); }); }
  /* 案内の途中で光っているボタンを押したら、その案内は済んだことにして次へ（押した操作はそのまま通す） */
  document.addEventListener("click", ev => { if (!wk || !ev.target.closest) return; const b = ev.target.closest(".dm30 [data-d]"); if (b && wk.hl === b) { const i = wk.i; setTimeout(() => { if (wk && wk.i === i) showWalk(i + 1); }, 50); } }, true);

  /* ---------- 3) はじめての襲撃の夜 ---------- */
  let nt = null;
  function showNight(fp) { const el = document.createElement("div"); el.className = "cc30e ni";
    el.innerHTML = `⚔ 夜は<b>魔物が自分で戦う</b>。見ていればOK<br><b>×3</b> 速く・<b>⏭</b> 最後まで<br>⏩ 戦っていない間は自動で早送り`; fp.appendChild(el); nt = el;
    setTimeout(() => el.classList.add("out"), 6000); setTimeout(() => { el.remove(); if (nt === el) nt = null; }, 6700); }

  setInterval(() => { try {
    if (typeof S === "undefined" || !S || (typeof title !== "undefined" && title)) return; const H = SV(), fp = document.getElementById("fp26");
    const inTut = typeof TUT !== "undefined" && typeof S.tut === "number" && S.tut < TUT.length;
    if (!fp || inTut) { clearWalk(); return; }
    /* 夜 */
    if (N && !N.scout && fp.classList.contains("night30")) { clearWalk(); if (!H.n && fp.querySelector(".nc30") && performance.now() > (window.__intro30 || 0) + 300) { H.n = 1; sv(); showNight(fp); } return; }
    /* 昼：新しく始めた人だけ（前から遊んでいる人には出さない） */
    if (H.w || N || S.day > 3 || document.body.classList.contains("pan30") || (typeof modal !== "undefined" && modal) || (typeof stage !== "undefined" && stage) || document.querySelector(".kk25ov,#qn30,.hp30e,.dmx30")) { clearWalk(); return; }   /* ほかの画面が上にあるときは引っこめる（続きは H.wi から） */
    if (!wk) { if (!fp.querySelector(".dm30 [data-d]")) return; if (!H.w0) { H.w0 = Date.now(); return; } if (Date.now() - H.w0 < 1500) return; showWalk(H.wi || 0); }   /* 歩く画面が開いて少ししてから */
    else if (!wk.el.isConnected) wk = null;
    if (wk) H.wi = wk.i;
  } catch (e) { console.warn("help30", e); } }, 500);

  /* ---------- 4) ❓ 遊び方（⋯ほか） ---------- */
  if (typeof DM30X !== "undefined" && !DM30X.some(x => x[0] === "help30")) DM30X.splice(1, 0, ["help30", "❓", "遊び方"]);
  const LINES = [
    "🏠 <b>部屋</b>：近くの層の部屋を開く。子をタップで強さ、もう1体で入れかえ",
    "🪄 <b>おまかせ</b>：稼ぎと守りで並べる　⚔ <b>戦いおまかせ</b>：守りだけ",
    "🏷 <b>部屋の役目</b>：🛡守り（待ちかまえて強い）・⛏採掘（💎を掘る）・📚訓練（経験）。採掘と訓練で働く子は夜に出遅れる。変えると💎100",
    "☀️ <b>次の日へ</b>：勇者が来ない日は🌙静かな夜。夜行性の子だけ働く",
    "⚔ <b>襲撃の夜</b>：魔物が自分で戦う。×3・⏭最後まで・⏩戦っていない間は早送り",
    "📖 <b>図鑑</b>：種族ごとの「⚔ 攻撃のしかた」も書いてある",
    "🥚 <b>配合</b>：2体から1体の子。決まった組み合わせで新しい種族",
    "⛏ <b>掘る</b>：層がふえる。🛡守り部屋（形を選べる）・⛏採掘部屋（坑道）・📚訓練部屋（稽古場）",
    "🏠 <b>宿舎</b>：店で建てる。その種族が何日かおきにわき、昼はそばでくつろぐ。1つ目はタダ",
    "📛 <b>名付け</b>：名前つきは倒れても死なず、休むだけ（控えなら倍の速さで治る）。雑兵は倒れると戻らない",
    "🗺 <b>配置</b>：部屋の画面から。赤＝前衛・青＝後衛・緑の点線＝宿舎の場所",
    "🍖 <b>食費</b>：控えの子も入れて、毎朝みんなが💎を食べる。大食いの種族は1.5倍",
    "👑 <b>30日</b>守れば契約達成。倒れても魂が残る",
  ];
  function helpCard() { const ov = document.createElement("div"); ov.className = "hp30e";
    ov.innerHTML = `<div class="in"><h3>❓ 遊び方</h3><ul>${LINES.map(l => `<li>${l}</li>`).join("")}</ul><div class="bt"><button data-h="tut">キキの案内をもう一度</button><button class="main" data-h="x">閉じる</button></div></div>`;
    ov.addEventListener("click", e => { const b = e.target.closest("[data-h]"); if (e.target === ov || (b && b.dataset.h === "x")) { ov.remove(); return; }
      if (b && b.dataset.h === "tut") { ov.remove(); try { const H = SV(); H.w = 0; H.wi = 0; H.w0 = 0; S.tut = 0; if (typeof tutShown !== "undefined") tutShown = -1; sv(); const x = document.querySelector('#fp26 [data-f="x"]'); if (x) x.click(); setTimeout(() => { try { render(); } catch (e2) {} }, 60); } catch (e2) { console.warn("help30", e2); } } });
    document.body.appendChild(ov); }
  window.__help30 = helpCard;
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="help30"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); helpCard(); }, true);
})();

/* ---------- 5) 図鑑：攻撃のしかた ---------- */
/* 系統の表は fp30 の WZSP30 の写し（fp30 を直したら、ここも合わせる）。夜の画面が開いていれば window.__wz30.sp を先に見る */
const WZSP30E = { vampire: "drain", count: "drain", lich: "bone", bonewarden: "bone", bonedragon: "bone", ghost: "frost", ghostslime: "frost",
  salamander: "fire", ifrit: "fire", firebat: "fire", lavaslime: "fire", emberskel: "fire", flamechimera: "fire", dragon: "fire", elderdragon: "fire",
  golem: "quake", fortgolem: "quake", gargoyle: "quake", vaultkeeper: "quake", spider: "web", nightspider: "web", eyespider: "web", stonespider: "web", webgoblin: "web",
  myconid: "spore", fungus: "spore", sporerat: "spore", sporewraith: "spore", rotlord: "spore", eye: "gaze", eyebat: "gaze", wraitheye: "gaze", stoneeye: "gaze", mindlord: "gaze" };
/* 1行の説明（fp30 の WZZ30・strike の中身から：何をして、床に何が残るか） */
const WZTX30E = {
  drain: "🩸 血を吸う（与えた傷の4割、自分が治る）",
  bone: "💀 骨の手でつかむ（足止め・床に魔法陣）",
  frost: "❄ 冷気（床に霜：踏むと遅くなる）",
  fire: "🔥 火を吐く（まわりにも燃え移る・床が燃える）",
  quake: "🪨 地鳴り（まわりみんなに傷・罠と光の壁をこわす）",
  web: "🕸 糸を飛ばす（足止め・床に巣）",
  spore: "🍄 胞子の雲（中にいると傷・遅くなる）",
  gaze: "👁 目から光線（ときどき石にする）",
};
/* 勇者の職業の技（fp30 の WZH30） */
const WZHTX30E = { warrior: "⚔ 踏み込み斬り（吹き飛ばす・壁なら追加の傷）", knight: "🛡 光の壁（魔物の弓・魔法をさえぎる）", thief: "💨 煙玉（煙の中は攻撃が4割はずれる）",
  hunter: "🏹 罠矢（足もとにトラバサミ）", mage: "🔥 火球（床が燃える・巣と胞子を焼く）", priest: "✨ 聖域（勇者が治る・アンデッドに傷・骨と霜を消す）" };
function atkLine30(sp) { let k = null; try { k = (window.__wz30 && window.__wz30.sp && window.__wz30.sp[sp]) || WZSP30E[sp] || null; } catch (e) { k = WZSP30E[sp] || null; }
  if (k && WZTX30E[k]) return WZTX30E[k];
  /* 系統のない子：ふつうの攻撃。night30 の body30 と同じ決め方で、弓（離れて撃つ）・魔法・近づいて叩く */
  const D = (typeof MON !== "undefined" && MON[sp]) || {}, heal = D.role === "heal";
  const bow = D.role === "bow" || /lich|eye|shaman|ogremage|wraitheye|mindlord/.test(sp), mag = typeof MAGIC_SP30 !== "undefined" && MAGIC_SP30.test(sp);
  return (bow ? (mag ? "✨ 離れて魔法を撃つ" : "🏹 離れて撃つ") : mag ? "✨ 魔法で叩く" : "👊 近づいて叩く") + (heal ? "・💚 仲間を治す" : ""); }
{ const _dm = dexModal; dexModal = function () { let h = _dm.apply(this, arguments); try {
    if (!DX || typeof h !== "string" || h.indexOf("まだ出会っていない") >= 0) return h;   /* まだ見ていない種族（シルエット）には書かない */
    const line = `<div class="atk30e" style="margin:6px 0;padding:6px 10px;border-radius:9px;background:#ffffff10;border:1px solid #ffffff22;font-size:13px">⚔ 攻撃：${atkLine30(DX)}</div>`;
    const i = h.indexOf('<div class="forms">'); if (i >= 0) return h.slice(0, i) + line + h.slice(i);
    const j = h.indexOf('<div class="pk">'); if (j >= 0) return h.slice(0, j) + line + h.slice(j);
    return h + line; } catch (e) { return h; } }; }
