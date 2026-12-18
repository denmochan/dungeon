/* ================= settei87：設定の整理（12/12 本人「色々設定から何まで変えたから、こだわりを持った描写にするのと設定の見直しと整理を全体的に」） =================
   ・部屋の役目の呼び名を「🛡守り部屋・⛏採掘部屋・📚訓練部屋」にそろえる（前は 掘る時＝稼ぐ・守る・育てる／配置の画面＝守る・採掘・訓練 の2通り）
   ・「施設」はなくす（本人「施設っていう言い方が良くない。採掘部屋にはすでに鉱石があるし、訓練部屋には訓練がある」「守る施設は伝わってない」）
       採掘部屋＝鉱脈を掘る・訓練部屋＝訓練台で鍛える、は役目そのもの。守り部屋には何も付けない（見張り台・狙撃台・仕掛け台・扉・横穴・餌場・祭壇・墓所は使わない）
   ・寝床は控えに（本人「寝床は普通に控えにしよう」）：名前つきの休みは、控えにいると倍の速さで明ける
   ・部屋の画面の「🏗 設備」タブは「🏷 役目」タブにして、役目・形・この部屋の宿舎をまとめて見せる
   スイッチ：SET_ON87（?set87=0 で切） */
var SET_ON87 = true;
try { const q = /[?&]set87(?:=(\d))?/.exec(location.search); if (q) SET_ON87 = q[1] !== "0"; } catch (e) {}
const ROLE87 = {
  guard: { icon: "🛡", name: "守り部屋", short: "守り", say: "働かずに待ちかまえる部屋。勇者が来たら、いちばんに迎え撃つ。",
    num: "最初の一撃+20%・受ける傷-15%", shape: "形を選べる（元の形・縦長・大広間）" },
  earn: { icon: "⛏", name: "採掘部屋", short: "採掘", say: "鉱脈を掘って💎にする部屋。坑道の奥ほど、よく掘れる。",
    num: "働いている子は夜も道具を持ったまま（受ける傷+30%・与える傷-20%）", shape: "形は坑道（まっすぐな道から枝道が4本、枝の奥に鉱脈）" },
  grow: { icon: "📚", name: "訓練部屋", short: "訓練", say: "道場で鍛えて、経験をためる部屋。🏠宿舎はこの部屋の「宿舎の間」（4つ）にだけ建てられる。",
    num: "働いている子は夜も汗だくのまま（受ける傷+30%・与える傷-20%）", shape: "形は道場（板張りの大部屋。土俵で組み手、横の壁に師範の座、壁ぞいにかかし）" } };
if (SET_ON87) {
  /* 呼び名をそろえる */
  Object.keys(ROLE87).forEach(k => { const R = ROLE87[k]; if (POL13[k]) { POL13[k].icon = R.icon; POL13[k].name = R.name; POL13[k].text = R.say + R.num; } });
  try { ROLE_NM86.guard = "🛡 守り"; ROLE_NM86.earn = "⛏ 採掘"; ROLE_NM86.grow = "📚 訓練"; } catch (e) {}
  /* 掘る時の型：施設つきでなく、役目だけ */
  TPL13.earn = { name: "⛏ 採掘部屋", facs: ["mine"], pol: "earn" }; TPL13.guard = { name: "🛡 守り部屋", facs: [], pol: "guard" }; TPL13.grow = { name: "📚 訓練部屋", facs: ["train"], pol: "grow" };
  delete TPL13.free; delete TPL13.rest;
  try { DM30X.forEach(e => { if (e[0] === "fpdig30") e[2] = "罠を動かす"; }); } catch (e) {}
}
/* 施設を役目に合わせる（採掘部屋＝鉱脈、訓練部屋＝訓練台、守り部屋＝なし）。昔の「休む部屋」「自分で決める」は守り部屋に */
function facs87(S0) { if (!SET_ON87 || !S0 || !S0.path) return; S0.path.forEach(R => { if (!R || R.kind !== "den") return; if (R.pol !== "earn" && R.pol !== "grow" && R.pol !== "guard") R.pol = "guard";
  const want = R.pol === "earn" ? ["mine"] : R.pol === "grow" ? ["train"] : []; if ((R.facs || []).join() !== want.join()) R.facs = want; if (R.fac && R.fac !== "hall" && R.fac !== "gate") R.fac = "hall"; }); }
render = (prev => function () { try { if (SET_ON87 && S && !simS87() && !(typeof N !== "undefined" && N)) { facs87(S); if (typeof digSel !== "undefined" && digSel && !TPL13[digSel.tpl]) digSel.tpl = "guard"; } } catch (e) {} return prev.apply(this, arguments); })(render);
/* 部屋の画面：「🏗 設備」→「🏷 役目」。中身は役目・形・この部屋の宿舎 */
function rolePanel87(i) { const R = S.path[i]; if (!R || R.kind !== "den") return ""; const ro = roleOf86(R), T = ROLE87[ro], t = effTpl86(R);
  const ds = (S.dorms82 || []).filter(d => d.room === i), dl = ds.length ? ds.map(d => `<div class="d87">${img(d.sp)}<span><b>${esc(dormNm86(d))}</b> Lv${d.lv}<small>${esc(DORM_SAY87[dfam86(d.sp)] || "")}</small></span></div>`).join("") : (roleOf86(S.path[i]) === "grow" ? `<div class="hint">この部屋に宿舎はまだない。🛒店の「🏠宿舎」で、宿舎の間（4つ）に建てられる</div>` : `<div class="hint">宿舎は📚訓練部屋の「宿舎の間」にだけ建てられる。この部屋には建てられない</div>`);
  return `<div class="r87"><div class="hd87">🏷 この部屋の役目</div>
    <div class="roles87">${["guard", "earn", "grow"].map(k => `<button class="${ro === k ? "on" : ""}" data-a="pol" data-v="${k}">${ROLE87[k].icon} ${ROLE87[k].name}</button>`).join("")}</div>
    ${typeof askBar86 === "function" ? askBar86(i, "data-a=\"pol\" data-v") : ""}<div class="say87">${T.say}</div><div class="num87">${T.num}</div>
    <div class="hint">${T.shape}${ro === "guard" ? "" : `　いま：${TPL84[t].name}`}　役目を変えると 💎${ROLE_COST86}（手置きは消える）</div>
    ${ro === "guard" && GUARD_TPL86.length < 2 ? `<div class="hint">掘ったままの形</div>` : ""}${ro === "guard" && GUARD_TPL86.length > 1 ? `<div class="roles87 sm">${GUARD_TPL86.map(k => `<button class="${(t || "") === k ? "on" : ""}" data-a="gtpl87" data-v="${k}">${k ? TPL84[k].name : "元の形"}</button>`).join("")}</div><div class="hint">${t ? TPL84[t].note : "掘ったままの形"}（形を変えるのはタダ）</div>` : ""}
    <div class="hd87">🏠 この部屋の宿舎</div>${dl}
    <div class="roles87"><button data-a="pl84">🗺 配置（前衛・後衛・宿舎の場所）</button></div><div class="lab" style="display:none">ここに住ませる</div></div>`; }
roomSheet = (prev => function (i) { try { if (SET_ON87 && typeof rtab20 !== "undefined" && rtab20 === "fac" && typeof noRoles20 !== "undefined" && noRoles20 && S.path[i] && S.path[i].kind === "den") return rolePanel87(i); } catch (e) { console.error(e); } return prev.apply(this, arguments); })(roomSheet);
roomPage20 = (prev => function (i) { let h = prev.apply(this, arguments); if (!SET_ON87) return h; try { h = h.replace(">🏗 設備</button>", ">🏷 役目</button>").replace(">🏗 部屋の設備</button>", ">🏷 役目</button>"); } catch (e) {} return h; })(roomPage20);
document.addEventListener("click", ev => { if (!SET_ON87) return; const b = ev.target.closest && ev.target.closest('[data-a="gtpl87"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault();
  const i = roomSel, R = S.path[i], v = b.dataset.v || ""; if (!R || roleOf86(R) !== "guard" || !GUARD_TPL86.includes(v)) return; R.gtpl86 = v; sync86(i); try { toast(`この層を「${v ? TPL84[v].name : "元の形"}」にした`); } catch (e) {} try { save(); } catch (e) {} try { CV.sig = ""; } catch (e) {} render(); }, true);
/* 宿舎のひとこと（店・役目タブ・朝の札で使う） */
const DORM_SAY87 = { slime: "ひんやりした水たまり。ぷかぷか浮かんで眠る", demon: "ぼろ布のテント。夜はたき火を囲んで悪だくみ", beast: "土を掘った巣穴。奥で光る目は、たいてい寝ぼけている",
  undead: "古い墓石の並ぶ一角。夜な夜な、だれかが起き上がる", nature: "胞子のただよう湿った一角。気づくと少し増えている", matter: "積み上げた木箱。中身は開けてのお楽しみ", dragon: "熱い石を囲んだ巣。卵がかえるまで火が絶えない", perch: "高い石柱の止まり木。上から入口をじっと見ている" };
/* 店の宿舎の棚：名前を系統の宿舎名に、ひとことを添える */
dormShelf82 = (prev => function () { let h = prev.apply(this, arguments); if (!SET_ON87) return h; try {
  h = h.replace(/<b>([^<]+?)の宿舎( Lv\d)?<\/b>/g, (all, nm, lv) => { const sp = Object.keys(MON).find(k => baseName82(k) === nm); if (!sp) return all; const f = dfam86(sp); return `<b>${nm}の${DORM_NM86[f] || "宿舎"}${lv || ""}</b><small class="s87">${DORM_SAY87[f] || ""}</small>`; });
  h = h.replace(/3日に1匹・ランクはでたらめ/g, "3日に1匹わく・ランクは運しだい").replace("建てると、その種族が何日かに1匹わく（3匹いたら止まる）", "建てると、その種族が何日かおきにわく（3匹いたら止まる）。わいた子は宿舎のある部屋に住み、昼はそばでくつろぐ"); } catch (e) {} return h; })(dormShelf82);
{ const st = document.createElement("style"); st.textContent = `.r87{display:flex;flex-direction:column;gap:8px;padding:4px 2px}.hd87{font-weight:700;font-size:15px;margin-top:4px}.roles87{display:flex;flex-wrap:wrap;gap:6px}.roles87 button{min-height:38px;padding:4px 10px}.roles87 button.on{background:#e8b84a;color:#2a1a08}.roles87.sm button{min-height:32px}
.say87{font-size:14px;line-height:1.55}.num87{font-size:13px;color:#ffd38a}.d87{display:flex;gap:8px;align-items:center}.d87 img,.d87 canvas{width:36px!important;height:36px!important}.d87 span{display:flex;flex-direction:column;font-size:13px}.d87 small,.s87{color:#bba98a;font-size:11px;display:block}`; document.head.appendChild(st); }
/* 12/12 本人：「守り部屋部屋」「採掘部屋部屋」になっていた → 呼び名に「部屋」を足す所を直した（ux21・room83）。掘る画面の「施設＋方針」も役目の説明に */
digModal = (prev => function () { let h = prev.apply(this, arguments); if (!SET_ON87) return h; try { const k = typeof digSel !== "undefined" && digSel && digSel.tpl, T = ROLE87[k];
  if (T) h = h.replace(/<div class="box">[\s\S]*?方針：[\s\S]*?<div class="hint">[\s\S]*?<\/div><\/div>/, `<div class="box"><b>${T.icon} ${T.name}</b>　${T.say}<div class="hint">${T.shape}。${T.num}</div></div>`);
  h = h.replace(/<button[^>]*data-a="digtpl" data-v="rest"[^>]*>[\s\S]*?<\/button>/, "");   /* 12/15 目視：役目は3つなのに「💤休む部屋」が残っていた */
  h = h.replace("<h2>⛏ 大部屋を掘る", "<h2>⛏ 新しい層を掘る").replace("→ 定員と施設の枠が増える", "→ 定員が増える").replace("長いほど、勇者が部屋に着くまでに罠・狙撃を多く受ける", "長いほど、勇者が部屋に着くまでに罠を多く踏む"); } catch (e) {} return h; })(digModal);

/* ---- 12/12 本人「目の前に置いておいたら、戦う前に消えた（別部屋におる）」 ----
   原因：「🌅 毎朝おまかせ」が ON だと、⚔迎え撃つ（次の日へ）のたびに おまかせ が全員を並べ直していて、手で置いた子も動かしていた。
   直し方：前の おまかせ のあとに手で動かした子は、毎朝のおまかせでは元の場所へ戻す（入らなければ、その部屋のほかの子と入れかえる）。
   自分で「🪄おまかせ」を押した時は、今までどおり全員を並べ直す */
let DAILY87 = false;
nextDay = (prev => function () { DAILY87 = true; try { return prev.apply(this, arguments); } finally { DAILY87 = false; } })(nextDay);
const homes87 = S0 => { const o = {}; S0.mons.forEach(m => { o[m.id] = m.home == null ? -1 : m.home; }); return o; };
autoAll19 = (prev => function (S0) { if (!SET_ON87 || !S0 || S0 !== S || S0.sim23) return prev.apply(this, arguments);
  if (!DAILY87) { const r = prev.apply(this, arguments); try { S0.auto87 = homes87(S0); } catch (e) {} return r; }
  const A = S0.auto87 || {}, hand = S0.mons.filter(m => m.home != null && S0.path[m.home] && S0.path[m.home].kind === "den" && A[m.id] != null && A[m.id] !== m.home).map(m => [m, m.home]);
  const r = prev.apply(this, arguments);
  try { const H = new Set(hand.map(x => x[0])); hand.forEach(([m, h]) => { if (m.home === h) return; const from = m.home, fits = () => { try { return used31(S0, h) + cost31(m) <= lim31(S0, h).tot && cost31(m) <= lim31(S0, h).one; } catch (e) { return residents5(S0, h).length < capOfSlot7(S0, h); } };
      if (!fits()) { const x = S0.mons.filter(o => o.home === h && !H.has(o) && !o.job).sort((a, b) => power13(a) - power13(b))[0]; if (x) { x.home = from; x.job19 = null; x.job19h = from; } }
      m.home = h; m.job19 = null; m.job19h = h; });
    if (hand.length) S0.hand87 = hand.map(([m]) => m.nick); } catch (e) { console.error(e); }
  try { S0.auto87 = homes87(S0); } catch (e) {} return r; })(autoAll19);
/* はじめて読んだ時の並びを「前の おまかせ」とみなす（これより後に手で動かした子を守る） */
render = (prev => function () { try { if (SET_ON87 && S && S.mons && !simS87() && !S.auto87 && !(typeof N !== "undefined" && N)) S.auto87 = homes87(S); } catch (e) {} return prev.apply(this, arguments); })(render);

/* ---- 12/12 本人「シンプルに能力倍数で決めたい。ふつうは等倍だから、能力下げる形でできん？」 ----
   勇者の体力・攻撃に、難易度ごとの倍率をかけるだけ。ふつう（diff 0）の倍率を下げて、ふつうに遊べば楽にクリアできるようにする。
   むずかしい・試練は今までどおり（倍率1）。試しで ?hm87=0.6 のように差しかえられる */
const HERO_MUL87 = { 0: 0.6 };
try { const q = /[?&]hm87=([\d.]+)/.exec(location.search); if (q) HERO_MUL87[0] = +q[1]; } catch (e) {}
const heroMul87 = S0 => { const d = (S0 && S0.diff) || 0; return HERO_MUL87[d] != null ? HERO_MUL87[d] : 1; };
const applyHM87 = (S0, N0) => { try { if (!SET_ON87 || !N0 || !N0.heroes || N0.hm87) return N0; const k = heroMul87(S0); if (k === 1) return N0; N0.hm87 = k;
  N0.heroes.forEach(h => { h.max = Math.max(1, Math.round(h.max * k)); h.hp = Math.min(h.max, Math.max(1, Math.round((h.hp || h.max) * k))); h.atk = Math.max(1, Math.round(h.atk * k)); }); } catch (e) {} return N0; };
startRaid9 = (prev => function (S0) { return applyHM87(S0, prev.apply(this, arguments)); })(startRaid9);
if (typeof startScout9 === "function") startScout9 = (prev => function (S0) { return applyHM87(S0, prev.apply(this, arguments)); })(startScout9);

/* ---- 12/12 本人「レベルの上げ方下げよう」：勇者のLvは襲撃ごとに +1.5 だったのを半分の +0.75 に（30日目で勇者Lv10 → 5くらい。魔物は4〜5） ---- */
if (SET_ON87) { try { RAID_GROW9 = 0.75; const q = /[?&]rg87=([\d.]+)/.exec(location.search); if (q) RAID_GROW9 = +q[1]; } catch (e) {} }
/* 12/12 つづき：上の +0.75 だけでは下がらなかった。勇者は「何回目の襲撃か」で決まる強さの目安（expP28・expPM28）まで後から強くされ、Lvもそこで上がっていた
   （30日目で Lv8〜10 のまま）。そこで最後に、勇者のLvに上限（1＋0.6×襲撃の回数＝10回目で約6）をかけ、上限をこえた分の体力・攻撃も Lv の伸びと同じ割合で下げる */
var LVG87 = 0.6; try { const q = /[?&]lvg87=([\d.]+)/.exec(location.search); if (q) LVG87 = +q[1]; } catch (e) {}
startRaid9 = (prev => function (S0) { const N0 = prev.apply(this, arguments); try { if (!SET_ON87 || !N0 || !N0.heroes || N0.scout) return N0; const c = (S0.contract && S0.contract.lv) || 1, cap = Math.round(1 + LVG87 * ((S0.raidNo || 0) + 10 * (c - 1)));
  N0.heroes.forEach(h => { if (h.lv > cap) { const r = heroMul5(cap) / heroMul5(h.lv); h.lv = cap; h.max = Math.max(1, Math.round(h.max * r)); h.hp = Math.min(h.max, Math.max(1, Math.round(h.hp * r))); h.atk = Math.max(1, Math.round(h.atk * r)); } }); } catch (e) {} return N0; })(startRaid9);

/* ---- 12/13 本人「大広間の場合は敵にも利を与えたらいいのでは」 ----
   大広間は魔物が囲みやすい代わりに、勇者も広さを使って連携できる：大広間の層では、勇者が魔物に与える傷 +20%（HALL_HERO87） */
const HALL_HERO87 = 1.2;
hitMon5 = (prev => function (S0, N0, m, d, h) { try { if (SET_ON87 && h && d > 0 && m && m.pos != null && S0.path[m.pos] && S0.path[m.pos].tpl84 === "hall") d *= HALL_HERO87; } catch (e) {} return prev.call(this, S0, N0, m, d, h); })(hitMon5);
try { ROLE87.guard.shape = (typeof GUARD_TPL86 !== "undefined" && GUARD_TPL86.length > 1) ? "形を選べる（元の形・縦長・大広間）。大広間は囲みやすいが、勇者も連携しやすい（勇者の与える傷+20%）" : "形は掘ったままの形（層ごとに違う）";   /* 12/15 目視：形選びをやめたのに説明が古いままだった */ TPL84.hall.note = "大きな広間ひとつ。囲みやすいが、勇者も連携しやすい（勇者の与える傷+20%）"; } catch (e) {}
