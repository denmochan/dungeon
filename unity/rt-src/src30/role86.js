/* ================= role86：部屋の役目で形が決まる（12/12 本人「訓練部屋とか採掘部屋とかをめちゃくちゃ弱くして当てはめれたら」「1番最初の部屋…それも一旦守り部屋」「掘り進めていく上で採掘部屋と訓練部屋も増やしたらいい」） =================
   ・🛡守る部屋：形を選べる（元の形・縦長・大広間）。台座が多い
   ・⛏稼ぐ部屋＝採掘部屋：形は「坑道」だけ。細い道と小部屋、台座は少ない
   ・📚育てる部屋＝訓練部屋：形は「稽古場」だけ。小さな広間が2つ、台座は少ない
   ・採掘・訓練の部屋で働いている子は、夜も働いたまま（受ける傷+30%・与える傷-20%・最初の一撃の上乗せなし）＝本人 1b
   ・役目はあとから変えられるが、DPがかかる（ROLE_COST86）＝本人 2b
   ・新しく始めると、最初の部屋は🛡守る部屋。今のセーブも1回だけ守るに直す
   ・12/12 の型くらべで弱かった「二段」「迷路」は守りの型から外し、稽古場・坑道のもとにした
   スイッチ：ROLE_ON86（?role86=0 で切） */
var ROLE_ON86 = true;
try { const q = /[?&]role86(?:=(\d))?/.exec(location.search); if (q) ROLE_ON86 = q[1] !== "0"; } catch (e) {}
const ROLE_COST86 = 100, BUSY_TAKEN86 = 1.3, BUSY_ATK86 = 0.8;
/* 12/13 本人「守り部屋って感じも採掘部屋って感じも訓練部屋って感じもせん」→ 形を作り直し（本人「採掘部屋と訓練部屋の形は良い」）。
   坑道：まっすぐな道から左右に枝道が4本。枝の奥が鉱脈。魔物がばらけるので守りは弱い。道場：大きな四角い部屋ひとつ。壁ぞいにかかし、真ん中に土俵 */
TPL84.mine86 = { name: "坑道", note: "⛏採掘部屋の形。まっすぐな道から枝道が4本。枝の奥が鉱脈。魔物がばらけて守りにくい", rows: [
    "......-......",
    "......#......",
    ".######......",
    ".######......",
    "......#......",
    "......######.",
    "......######.",
    "......#......",
    ".######......",
    ".######......",
    "......#......",
    "......######.",
    "......######.",
    "......#......",
    "......-......"] };
/* 12/14 本人「余白が多い気がする」→ a：9×10マスを7×7マスに小さくした */
/* 12/14 本人「4つにできん一部屋？両脇」→ 宿舎の間を両脇の四すみに4つ（左右の壁の上下の端）。右の壁の真ん中は師範の座 */
TPL84.train86 = { name: "道場", note: "📚訓練部屋の形。板張りの道場（7×7マス）と、両脇に宿舎の間4つ", rows: [
    "......-......",
    "......-......",
    "......-......",
    "......-......",
    "......-......",
    "......-......",
    ".###########.",
    ".###########.",
    "...#######...",
    "...#######...",
    "...#######...",
    ".###########.",
    ".###########.",
    "....#####....",
    "......-......"], dorm89: [[1, 6], [1, 11], [10, 6], [10, 11]] };
/* 砦（試し・12/13 本人 a「砦は試しに作って、掘ったままの形と30夜ずつ比べる」）：入口の間 → 細い関所 → 迎え撃つ間 → 奥の間。?fort89=1 で守り部屋がこの形になる */
TPL84.fort89 = { name: "砦", note: "🛡守り部屋の形。細い関所の奥に、迎え撃つ広間", rows: [
    "......-......",
    "....#####....",
    "....#####....",
    "......#......",
    "..#########..",
    "..#########..",
    "..#########..",
    "..#########..",
    "..#########..",
    "......-......",
    "......-......",
    "......-......",
    "....#####....",
    "....#####....",
    "......-......"] };
/* 12/13 本人「ダンジョンの見た目が色々ありすぎてパニック」→ a1：守り部屋の形選び（縦長・大広間）をやめる。形＝役目（守り＝掘ったままの形・採掘＝坑道・訓練＝稽古場）で見分ける。?gshape=1 で前の3択 */
var GSHAPE_ON89 = false; try { const q = /[?&]gshape(?:=(\d))?/.exec(location.search); if (q) GSHAPE_ON89 = q[1] !== "0"; } catch (e) {}
const ROLE_TPL86 = { earn: "mine86", grow: "train86" }, GUARD_TPL86 = GSHAPE_ON89 ? ["", "road", "hall"] : (/[?&]fort89=1/.test(location.search) ? ["fort89"] : [""]);
const ROLE_NM86 = { guard: "🛡 守る", earn: "⛏ 採掘", grow: "📚 訓練" };
const roleOf86 = R => R && R.kind === "den" ? (R.pol === "earn" || R.pol === "grow" ? R.pol : "guard") : null;
function effTpl86(R) { if (!R || R.kind !== "den") return null; const t = ROLE_TPL86[roleOf86(R)]; if (t) return t; const g = R.gtpl86 != null && GUARD_TPL86.includes(R.gtpl86) ? R.gtpl86 : (GUARD_TPL86.includes(R.tpl84 || "") ? R.tpl84 || "" : GUARD_TPL86[0]); return g || null; }
/* 役目と形をそろえる（役目が変わったら層を作り直す。手置きは消える） */
function sync86(i) { const R = S && S.path[i]; if (!ROLE_ON86 || !R || R.kind !== "den") return; const want = effTpl86(R); if ((R.tpl84 || null) !== want) { try { setTpl84(i, want); } catch (e) {} } else if (want && !simS87()) { try { const G = g30(S, i); if (G && G.tsig84 !== tsig84(want)) setTpl84(i, want); } catch (e) {} } }   /* 型の中身が変わっていたら作り直す */
function syncAll86() { if (!ROLE_ON86 || typeof S === "undefined" || !S || !S.path) return; if (typeof N !== "undefined" && N) return; S.path.forEach((R, i) => sync86(i)); }
/* 最初の部屋を守るに（新しく始めた時と、今のセーブの1回だけ） */
function first86(S0) { if (!ROLE_ON86 || !S0 || !S0.path || S0.r86first) return; S0.r86first = 1; const i = S0.path.findIndex(r => r && r.kind === "den"); if (i >= 0) { S0.path[i].pol = "guard"; S0.mons.forEach(m => { if (m.home === i && (m.job === "mine" || m.job19 === "mine")) { m.job = null; m.job19 = null; } }); } }
function noPed86() { if (PED_ON84 || !S || !S.path) return; S.path.forEach((R, i) => { const G = R && R.g30; if (G && G.sl84) { delete G.sl84; S.mons.forEach(m => { if (m.cell83 && m.cell83.r === i) delete m.cell83; }); try { const Rm = window.__fp26 && __fp26.rooms[i]; if (Rm) { if (Rm.G30 && Rm.G30.sl84) delete Rm.G30.sl84; Rm.ck = null; } } catch (e) {} } }); }   /* 前の版で作った型の層から台座を消す（手置きも消える） */
render = (prev => function () { try { if (!simS87()) { first86(S); noPed86(); syncAll86(); } } catch (e) {} return prev.apply(this, arguments); })(render);
/* 夜：採掘・訓練の部屋で働いている子は働いたまま（不意打ち） */
setupNight10 = (prev => function (S0, N0) { prev.apply(this, arguments); if (!ROLE_ON86) return;
  try { N0.mons.forEach(b => { const R = S0.path[b.home]; const ro = roleOf86(R); if (ro !== "earn" && ro !== "grow") return; let j = null; try { j = jobOf12(S0, b.ref); } catch (e) {} if (j !== "mine" && j !== "train") return;
    b.fx.taken = (b.fx.taken || 1) * BUSY_TAKEN86; b.atk = Math.max(1, Math.round(b.atk * BUSY_ATK86)); b.fx.first = 1; b.busy86 = j; }); } catch (e) {} })(setupNight10);
/* 役目を変える：DPがかかる（部屋の画面の方針ボタン・朝の「方針」ボタンもここを通す） */
function setRole86(i, ro) { const R = S.path[i]; if (!R || R.kind !== "den") return false; if (roleOf86(R) === ro) return true;
  if (S.dp < ROLE_COST86) { try { toast(`役目を変えるには 💎${ROLE_COST86} いる`); } catch (e) {} return false; }
  S.dp -= ROLE_COST86; R.pol = ro; S.mons.forEach(m => { if (m.home === i) { m.job = null; m.job19 = null; } }); sync86(i);
  try { toast(`${ROLE_NM86[ro]}部屋にした（💎-${ROLE_COST86}）`); } catch (e) {} try { save(); } catch (e) {} return true; }
/* 12/13 本人「軽く押すだけで役目変わるの良くない 簡単に100💎失う」→ 1回目の押しでは変えない。「💎100で〇〇部屋にする？ はい／やめる」を出して、はいで変える（8秒で取り消し） */
var ASK86 = null; function ask86(i, ro) { if (ASK86 && ASK86.i === i && ASK86.ro === ro && Date.now() - ASK86.t < 8000) { ASK86 = null; return setRole86(i, ro); } ASK86 = { i, ro, t: Date.now() }; setTimeout(() => { if (ASK86 && Date.now() - ASK86.t >= 8000) { ASK86 = null; try { CV.sig = ""; render(); } catch (e) {} try { if (document.querySelector("#pl84")) plDraw84(); } catch (e) {} } }, 8100); return false; }
function askBar86(i, btn) { if (!ASK86 || ASK86.i !== i || Date.now() - ASK86.t >= 8000) return ""; const ro = ASK86.ro; return `<div class="ask86"><div>💎${ROLE_COST86} 使って<b>「${ROLE_NM86[ro]}部屋」</b>にする？<br><small>手で置いた並びは消える。💎いま ${S.dp}</small></div><button class="on" ${btn}="${ro}">はい（💎${ROLE_COST86}）</button><button data-a="no86">やめる</button></div>`; }
(() => { const st = document.createElement("style"); st.textContent = ".ask86{margin:6px 0;padding:8px;border:2px solid #e0b040;border-radius:10px;background:rgba(224,176,64,.12)}.ask86 div{margin-bottom:6px}.ask86 button{margin-right:6px}"; document.head.appendChild(st); })();
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="no86"]'); if (!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); ASK86 = null; try { CV.sig = ""; } catch (e) {} try { if (document.querySelector("#pl84") && b.closest("#pl84")) return plDraw84(); } catch (e) {} render(); }, true);
document.addEventListener("click", ev => { if (!ROLE_ON86) return; const b = ev.target.closest && ev.target.closest('[data-a="pol"],[data-a="af19p"]'); if (!b) return;
  let i, k; if (b.dataset.a === "pol") { i = roomSel; k = b.dataset.v || null; } else { const v = (b.dataset.v || "").split(":"); i = +v[0]; k = v[1]; }
  const R = S.path[i]; if (!R || R.kind !== "den") return; const ro = k === "earn" || k === "grow" ? k : "guard";
  ev.stopImmediatePropagation(); ev.preventDefault(); if (roleOf86(R) === ro) { if (k && R.pol !== k) { R.pol = k; try { save(); } catch (e) {} } } else ask86(i, ro); try { CV.sig = ""; } catch (e) {} render(); }, true);
/* 配置の画面：型のボタンを「役目＋（守るなら）形」にかえる */
plDraw84 = (prev => function () { prev.apply(this, arguments); if (!ROLE_ON86) return; try { const i = PL84.room, R = S.path[i], box = document.querySelector("#pl84 .tpl84"); if (!box || !R) return; const ro = roleOf86(R), t = effTpl86(R);
  box.innerHTML = `<div class="hint">部屋の役目（変えると💎${ROLE_COST86}・この層の手置きは消える）</div>` + ["guard", "earn", "grow"].map(k => `<button class="${ro === k ? "on" : ""}" data-p="role86" data-v="${k}">${ROLE_NM86[k]}</button>`).join("") + askBar86(i, "data-p=\"role86\" data-v")
    + (ro === "guard" ? (GUARD_TPL86.length < 2 ? `` : `<div class="hint">守りの形（タダ）</div>` + GUARD_TPL86.map(k => `<button class="${(t || "") === k ? "on" : ""}" data-p="tpl" data-v="${k}">${k ? TPL84[k].name : "元の形"}</button>`).join("")) : `<div class="hint">形：${TPL84[t].name}</div>`)
    + `<div class="hint">${t ? TPL84[t].note : "掘ったままの形"}${ro !== "guard" ? "。働いている子は夜もそのまま（受ける傷+30%・与える傷-20%）" : ""}</div>`; } catch (e) {} })(plDraw84);
plClick84 = (prev => function (ev) { const b = ev.target.closest("[data-p]"); if (ROLE_ON86 && b) { const p = b.dataset.p, v = b.dataset.v, i = PL84.room, R = S.path[i];
    if (p === "role86") { ev.stopPropagation(); if (roleOf86(R) !== v) ask86(i, v); PL84.sel = null; return plDraw84(); }
    if (p === "tpl" && R && roleOf86(R) === "guard") { ev.stopPropagation(); if (!GUARD_TPL86.includes(v)) return; R.gtpl86 = v; sync86(i); try { toast(`この層を「${v ? TPL84[v].name : "元の形"}」にした`); } catch (e) {} try { save(); } catch (e) {} PL84.sel = null; return plDraw84(); } }
  return prev.apply(this, arguments); })(plClick84);
{ const st = document.createElement("style"); st.textContent = `.side84{max-height:calc(100vh - 24px);overflow-y:auto}.tpl84 .hint{font-size:12px;width:100%}`; document.head.appendChild(st); }

/* ---- 3Dの台座と宿舎（fp30 の propsFor が呼ぶ）。宿舎を置いた・型を変えた時は、その層の絵を作り直す ---- */
/* 宿舎の絵の系統：ふつうは種族の系統。空を飛ぶ子は止まり木、火の魔人は溶岩の巣（12/12 浮遊眼が「テント」だった） */
const DFAM_SP86 = { bat: "perch", eye: "perch", imp: "perch", gargoyle: "perch", wraitheye: "perch", ifrit: "dragon" };
function dfam86(sp) { return DFAM_SP86[sp] || ((typeof MON !== "undefined" && MON[sp]) || {}).fam || "demon"; }
const hex86 = h => { try { const v = parseInt(String(h).slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; } catch (e) { return null; } };
function ped86(Rm) { const out = []; if (!PL_ON84 || !Rm || !Rm.G30) return out; try { const G = Rm.G30, mid = (G.W - 1) / 2, CS = Rm.CS, w = (x, y) => ({ x: (x - mid) * CS, z: -y * CS });
  const D = (S.dorms82 || []).filter(d => d.room === Rm.i && d.cell), has = new Set(D.map(d => d.cell[0] + "," + d.cell[1]));
  (G.sl84 || []).forEach(q => { if (q.k === "D" && has.has(q.x + "," + q.y)) return; out.push({ k: q.k, ...w(q.x, q.y) }); });
  D.forEach(d => { const M = MON[d.sp] || {}; out.push({ k: "dorm", id: d.id, sp: d.sp, lv: d.lv || 1, fam: dfam86(d.sp), col: hex86(M.pal && M.pal.a), cell: d.cell, G, CS, ...w(d.cell[0], d.cell[1]) }); }); } catch (e) {} return out; }
const PSIG86 = {};
setInterval(() => { try { if (!PL_ON84 || !S || !S.path || !window.__fp26 || !__fp26.rooms) return; __fp26.rooms.forEach((Rm, i) => { if (!Rm || Rm.classic || !Rm.G30) return;
  const sg = (Rm.G30.tp84 || "") + "|" + (S.dorms82 || []).filter(d => d.room === i && d.cell).map(d => d.sp + (d.lv || 1) + d.cell.join(",")).join(";"); if (PSIG86[i] == null) { PSIG86[i] = sg; if (!/\|$/.test(sg)) Rm.ck = null; return; }   /* 12/14 宿舎のある層だけ、初回も作り直す：読みこみ直後に宿舎を宿舎の間へ移すと、古い置き場所の絵のまま宿舎が出ないことがあった（全部の層を作り直すと読みこみが重いので、宿舎のある層だけ） */ if (PSIG86[i] !== sg) { PSIG86[i] = sg; Rm.ck = null; } }); } catch (e) {} }, 800);

/* ---- 朝：採掘・訓練の部屋の稼ぎを見せる（本人 12/12 c） ---- */
dayJobs9 = (prev => function (S0, rep) { if (!ROLE_ON86 || !S0 || S0.sim23) return prev.apply(this, arguments);
  const xp = {}, g0 = gainXp9; gainXp9 = function (S1, m, v) { try { if (m && m.home != null && v > 0) xp[m.home] = (xp[m.home] || 0) + v; } catch (e) {} return g0.apply(this, arguments); };
  let r; try { r = prev.apply(this, arguments); } finally { gainXp9 = g0; }
  try { const rows = []; S0.path.forEach((R, i) => { const ro = roleOf86(R); if (ro !== "earn" && ro !== "grow") return; const mined = (rep.mined || []).filter(([m]) => m.home === i), dp = mined.reduce((a, [, g]) => a + g, 0), x = Math.round(xp[i] || 0), n = S0.mons.filter(m => m.home === i && !restLeft9(S0, m)).length;
      const tr = (rep.trained || []).filter(m => m.home === i).length; rows.push({ i, ro, dp, xp: x, n, w: ro === "earn" ? mined.length : tr }); }); S0.morn86 = { d: S0.day, rows, shown: 0 }; } catch (e) {} return r; })(dayJobs9);
function morn86Html(M) { const nm = i => { try { return roomShort20(i).replace(/[⛏📚🛡]/gu, ""); } catch (e) { return "層" + i; } };
  return `<b>🌅 朝の稼ぎ</b>` + M.rows.map(o => `<div>${o.ro === "earn" ? "⛏" : "📚"} ${nm(o.i)}（${TPL84[ROLE_TPL86[o.ro]].name}）　${!o.w ? `<span class="b86">${o.n ? (o.ro === "earn" ? "掘れる子がいない" : "鍛えている子がいない") : "だれもいない"}</span>` : o.ro === "earn" ? `<span class="g86">💎+${o.dp}</span><small>　${o.w}体が掘った</small>` : `<span class="x86">経験+${o.xp}</span><small>　${o.w}体が鍛えた</small>`}</div>`).join("") + `<div class="t86">タップで閉じる</div>`; }
setInterval(() => { try { if (!ROLE_ON86 || !S || !S.morn86 || S.morn86.shown || (typeof N !== "undefined" && N) || title || modal || (typeof stage !== "undefined" && stage) || (typeof queue !== "undefined" && queue.length)) return;
  if ((S.morn86.d !== S.day && S.morn86.d !== S.day - 1) || !(S.morn86.rows.length || (S.morn86.born || []).length) || document.querySelector("#pl84,.kk25ov,.buy23")) { S.morn86.shown = 1; return; }
  if (!S.morn86.t0) { S.morn86.t0 = Date.now(); return; } if (Date.now() - S.morn86.t0 < 3500) return;   /* ほかの知らせ（宿舎のヒントなど）と重ならないよう、少し待つ。12/15 PCで目視：記録は日が進む前の日付で付くので、前は「日付が違う」で一度も出ていなかった（前日の日付も通す） */
  S.morn86.shown = 1; const d = document.createElement("div"); d.className = "morn86"; d.innerHTML = morn86Html(S.morn86); document.body.appendChild(d); const kill = () => d.remove(); d.addEventListener("click", kill); setTimeout(kill, 6000); } catch (e) {} }, 600);
{ const st = document.createElement("style"); st.textContent = `.morn86{position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:9400;background:rgba(36,24,12,.95);color:#f3e2c0;border:2px solid #e8b84a;border-radius:12px;padding:10px 16px;font:15px/1.6 "Noto Sans JP",sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.6);max-width:90vw}.morn86 b{font-size:16px}.morn86 .g86{color:#ffd76a;font-weight:700}.morn86 .x86{color:#9fe0ff;font-weight:700}.morn86 small{color:#bba98a}.morn86 .b86{color:#ff9b86}.morn86 .t86{font-size:11px;color:#a8977a;text-align:right}`; document.head.appendChild(st); }

/* ---- 12/12 宿舎の暮らし（本人「宿舎もっとこだわりたい」a・b） ---- */
const DORM_NM86 = { slime: "水たまり", demon: "テント", beast: "巣穴", undead: "墓場", nature: "キノコの森", matter: "木箱の山", dragon: "溶岩の巣", perch: "止まり木" };
const dormNm86 = d => { try { const b = baseName82(d.sp), w = DORM_NM86[dfam86(d.sp)] || "宿舎"; return w.startsWith(b) ? w : b + "の" + w; } catch (e) { return "宿舎"; } };   /* 「キノコのキノコの森」にしない */
/* life30 が呼ぶ：この層にある、その子の種族の宿舎のまわり（絵の中心と大きさに合わせる） */
window.dormSpots86 = function (R, m) { if (!m || !R || !R.G30 || !S || !S.dorms82) return []; const G = R.G30, mid = (G.W - 1) / 2, CS = R.CS;
  return S.dorms82.filter(d => d.room === R.i && d.cell && d.sp === m.sp).map(d => { const x = (d.cell[0] - mid) * CS, lv = d.lv || 1, PZ = window.dormPose86({ x, z: -d.cell[1] * CS, fam: dfam86(d.sp), lv, cell: d.cell, G, CS }); return PZ.M ? { id: d.id, x: PZ.cx + PZ.dx * (PZ.w * 0.5 + 0.6), z: PZ.cz + PZ.dz * (PZ.w * 0.5 + 0.6), r: 1.0 } : { id: d.id, x: x * 0.82, z: -d.cell[1] * CS, r: 1.6 * (1.6 + 0.3 * (lv - 1)) + 0.4 }; }); };   /* 12/13 網の宿舎：入口の前に立つ */
/* わいた子：宿舎が層に置いてあって空きがあれば、その層に住む（控えに回さない）。わいた印 born86 を付ける */
let BORN86 = null;
spawn82 = (prev => function (S0, d) { const m = prev.apply(this, arguments); try { if (m && d && d.room != null && S0.path[d.room] && S0.path[d.room].kind === "den" && (typeof COST_ON31 !== "undefined" && COST_ON31 && typeof ok31 === "function" ? ok31(S0, d.room, m, [m]) : residents5(S0, d.room).length < capOfSlot7(S0, d.room))) { m.home = d.room; }   /* 12/13 本人「インプが宿舎から仲間になってコストパンパンになって勝手に移動させられた」：前は頭数で見ていて、コストがあふれた分は前からいた子（スケルトン）が追い出されていた。コストで入らなければ、生まれた子が控えに行く */ if (m) { m.born86 = 1; if (BORN86) BORN86.push({ id: m.id, d: d.id, home: m.home }); } } catch (e) {} return m; })(spawn82);
dayJobs9 = (prev => function (S0, rep) { BORN86 = []; let r; try { r = prev.apply(this, arguments); } finally { try { if (S0 && S0.morn86 && S0.morn86.d === S0.day) S0.morn86.born = BORN86.slice(); else if (S0 && BORN86.length) S0.morn86 = { d: S0.day, rows: [], born: BORN86.slice(), shown: 0 }; } catch (e) {} BORN86 = null; } return r; })(dayJobs9);
morn86Html = (prev => function (M) { const bn = (M.born || []).map(b => { const m = S.mons.find(o => o.id === b.id), d = (S.dorms82 || []).find(o => o.id === b.d); if (!m || !d) return ""; let w = ""; try { w = b.home != null ? roomShort20(b.home).replace(/[⛏📚🛡]/gu, "") : ""; } catch (e) {}
    return `<div>🏠 ${esc(dormNm86(d))}から <b class="n86">${esc(m.nick)}</b> が生まれた<small>　${b.home != null ? w + "に住む" : "部屋がいっぱい→控えへ"}</small></div>`; }).join("");
  if (!M.rows.length) return `<b>🌅 朝</b>` + bn + `<div class="t86">タップで閉じる</div>`; return prev(M).replace(`<div class="t86">`, bn + `<div class="t86">`); })(morn86Html);
{ const st = document.createElement("style"); st.textContent = `.morn86 .n86{color:#ffe08a}`; document.head.appendChild(st); }
/* 12/12 宿舎を買ったら、すぐ層の角に建てる（置くまで3Dに出なかった）。見ている層→入口に近い層の順で、空いている角へ。🗺配置で動かせる */
function placeDorm86(S0, d, quiet) { try { if (!d || d.cell || !PL_ON84) return;
    const order = dens20().slice(); if (roomSel != null && order.includes(roomSel)) { order.splice(order.indexOf(roomSel), 1); order.unshift(roomSel); }
    for (const i of order) { const Z = zones84(S0, i); if (!Z) continue; const used = new Set((S0.dorms82 || []).filter(o => o.room === i && o.cell).map(o => o.cell.join(","))), taken = new Set(S0.mons.filter(m => m.home === i && m.cell83).map(m => m.cell83.x + "," + m.cell83.y));
      const c = Z.cells.filter(c => c.edge && (b2 => b2 && b2.by >= 3)(blk2x2_86(Z.G, [c.x, c.y])) && !used.has(c.x + "," + c.y) && !taken.has(c.x + "," + c.y) && ![...used].some(u => { const [ux, uy] = u.split(",").map(Number); return Math.abs(ux - c.x) + Math.abs(uy - c.y) < 4; })).sort((a, b) => ((a.d < 5) - (b.d < 5)) || a.d - b.d)[0];   /* 12/13 いちばん奥の角だと入口から見えなかった → 入口の通り道をふさがないよう3行目より奥・5マス以上はなれた中で、いちばん手前の角 */
      if (!c) continue; d.room = i; d.cell = [c.x, c.y]; if (!quiet) setTimeout(() => { try { toast(`🏠 ${dormNm86(d)}を${roomShort20(i).replace(/[⛏📚🛡]/gu, "")}の角に建てた（🗺配置で動かせる）`); } catch (e) {} }, 300); break; } } catch (e) {} }
buyDorm82 = (prev => function (S0, sp) { const ok = prev.apply(this, arguments); try { if (ok) placeDorm86(S0, S0.dorms82[S0.dorms82.length - 1]); } catch (e) {} return ok; })(buyDorm82);
/* 前の版で建てて、まだ置いていない宿舎も角に置く（置くまで3Dに出なかった） */
render = (prev => function () { try { if (PL_ON84 && S && S.dorms82 && !simS87() && !(typeof N !== "undefined" && N)) S.dorms82.forEach(d => { if (!d.cell) placeDorm86(S, d, 1); }); } catch (e) {} return prev.apply(this, arguments); })(render);

/* ---- 12/13 宿舎の絵を、企画チャットが作り直した網（lab/lite/dorm30.bin.gz、8系統×Lv1〜3）に置きかえる（lab/HANDOFF.md 12/13 0時半） ----
   ・重いので、建てた宿舎の系統×Lvだけを a/dorm30/<名前>.bin.gz から読む（1つ120〜250KB。元の1ファイルを分けた）
   ・原点は地面のまん中、+Yが上、+Zが入口。部屋のまん中へ向ける。大きいので、角から内側へずらす
   ・読みこむまでは前の絵（球と箱）で描き、読めたらその層の絵を作り直す */
const DPRE86 = { demon: "gob", slime: "slime", beast: "beast", undead: "undead", nature: "nature", matter: "matter", dragon: "dragon", perch: "perch" };
const DMESH86 = {}, DLOAD86 = {};
const dname86 = (fam, lv) => (DPRE86[fam] || "gob") + Math.max(1, Math.min(3, lv || 1));
window.dormMesh86 = function (fam, lv) { const nm = dname86(fam, lv); if (DMESH86[nm]) return DMESH86[nm]; if (!DLOAD86[nm] && typeof DecompressionStream !== "undefined") { DLOAD86[nm] = 1;
    fetch("a/dorm30/" + nm + ".bin.gz?v=1").then(r => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }).then(b => { const dv = new DataView(b); let o = 8; const ln = dv.getUint8(o); o += 1 + ln; const NV = dv.getUint32(o, true), NT = dv.getUint32(o + 4, true); o += 8;
      const P = new Float32Array(NV * 3), Nn = new Float32Array(NV * 3), C = new Uint8Array(NV * 3), I = new Uint32Array(NT * 3); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = 0;
      for (let i = 0; i < NV * 3; i++) P[i] = dv.getInt16(o + i * 2, true) / 4000; o += NV * 6; for (let i = 0; i < NV * 3; i++) Nn[i] = dv.getInt8(o + i) / 127; o += NV * 3; for (let i = 0; i < NV * 3; i++) C[i] = dv.getUint8(o + i); o += NV * 3; for (let i = 0; i < NT * 3; i++) I[i] = dv.getUint16(o + i * 2, true);
      for (let v = 0; v < NV; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); y1 = Math.max(y1, y); }
      DMESH86[nm] = { P, N: Nn, C, I, NV, NT, w: x1 - x0, d: z1 - z0, h: y1, zf: z1, x0, x1, z0, z1 };
      try { (window.__fp26 && __fp26.rooms || []).forEach((Rm, i) => { if (Rm && !Rm.classic && (S.dorms82 || []).some(d => d.room === i && d.cell && dname86(dfam86(d.sp), d.lv) === nm)) Rm.ck = null; }); } catch (e) {} })
      .catch(e => { DLOAD86[nm] = 0; console.warn("dorm mesh", nm, e); }); }
  return null; };
/* 置き場所と向き（3Dの絵・動く飾り・名札・暮らしの立ち位置で同じものを使う）。q.x・q.z は層の中の座標（マスのまん中） */
/* 12/13 本人「小さいからもっと大きく。2×2くらい」：広間のマス2×2（約8.8m四方）に収まる大きさにする（Lv1 7.2m → Lv3 8.4m）。高さは天井に当たらないよう5.8mまで。
   2×2の広間が取れない所では1マスの大きさ（4m）。向きは部屋のまん中へ */
const blk2x2_86 = (G, c) => { if (!G || !c || typeof g30at !== "function") return null; const ok = (x, y) => g30at(G, x, y) >= 2, mid = (G.W - 1) / 2; let best = null;
  for (const bx of [c[0] - 1, c[0]]) for (const by of [c[1] - 1, c[1]]) { if (!(ok(bx, by) && ok(bx + 1, by) && ok(bx, by + 1) && ok(bx + 1, by + 1))) continue; const sc = Math.abs(bx + 0.5 - mid); if (!best || sc < best.sc) best = { bx, by, sc }; } return best; };
window.dormPose86 = function (q) { const M = window.dormMesh86(q.fam, q.lv), lv = q.lv || 1, CS = q.CS || 4.4; let cx = q.x, cz = q.z, two = false;
  const B = q.G && q.cell ? blk2x2_86(q.G, q.cell) : null; if (B) { const mid = (q.G.W - 1) / 2; cx = (B.bx + 0.5 - mid) * CS; cz = -(B.by + 0.5) * CS; two = true; }
  let dx = -cx, dz = Math.abs(cx) < 2 ? 1 : 0; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const tgt = two ? 7.2 + 0.6 * (lv - 1) : 4.0, sc = M ? Math.min(tgt / Math.max(M.w, M.d), 5.8 / Math.max(0.5, M.h)) : 1, w = M ? Math.max(M.w, M.d) * sc : 3 * (1 + 0.4 * (lv - 1)), h = M ? M.h * sc : 2.6;
  return { cx, cz, ry: Math.atan2(-dx, dz), dx, dz, w, h, sc, M, two }; };

/* ---- 12/14 本人「ワンチャン宿舎はここっていうルール作るのは？」→ a（宿舎の間を形に作る）＋「宿舎は訓練部屋だけ」 ----
   ・宿舎は📚訓練部屋（道場）の「宿舎の間」にだけ建てられる。道場の両脇の四すみに4つ（壁をへこませた2×2マスの小部屋。12/14 本人「4つにできん？両脇」）。守り部屋・採掘部屋には置けない
   ・宿舎の間が全部うまっていたら、店で宿舎を買えない（「訓練部屋をふやすと置ける」と出す）
   ・前の版で守り部屋・採掘部屋に建てた宿舎は「置き場待ち」になり、宿舎の間が空いたら自動で入る。置き場待ちのあいだは子が生まれない
   ・?dslot89=0 で前のまま（どの部屋の角にも置ける） */
var DSLOT_ON89 = true; try { const q = /[?&]dslot89(?:=(\d))?/.exec(location.search); if (q) DSLOT_ON89 = q[1] !== "0"; } catch (e) {}
function slots89(S0, i) { const R = S0.path[i]; if (!R || R.kind !== "den" || roleOf86(R) !== "grow") return []; const T = TPL84[effTpl86(R) || ""]; if (!T || !T.dorm89) return []; const H = T.rows.length;
  const G = g30(S0, i), ok = (x, y) => { try { return !!G && g30at(G, x, y) > 0; } catch (e) { return true; } };
  return T.dorm89.map(([c, r]) => [c, H - 2 - r]).filter(([x, y]) => ok(x, y) && ok(x + 1, y) && ok(x, y + 1) && ok(x + 1, y + 1)); }   /* 12/14 床でない所（古い形のまま等）には置かない */   /* 型の行（上から）→ マスのy（下から）。2×2の左下 */
function freeSlot89(S0) { for (const i of dens20()) { const used = new Set((S0.dorms82 || []).filter(o => o.room === i && o.cell).map(o => o.cell.join(","))); const c = slots89(S0, i).find(c => !used.has(c.join(","))); if (c) return { i, c }; } return null; }
const isSlot89 = (S0, d) => !!(d && d.cell && d.room != null && slots89(S0, d.room).some(c => c[0] === d.cell[0] && c[1] === d.cell[1]));
placeDorm86 = (prev => function (S0, d, quiet) { if (!DSLOT_ON89) return prev.apply(this, arguments); try { if (!d || d.cell) return; const f = freeSlot89(S0); if (!f) return; d.room = f.i; d.cell = f.c;
  if (!quiet) setTimeout(() => { try { toast(`🏠 ${dormNm86(d)}を${roomShort20(f.i).replace(/[⛏📚🛡]/gu, "")}の宿舎の間に建てた`); } catch (e) {} }, 300); } catch (e) {} })(placeDorm86);
/* 置き場のない宿舎は買えない */
buyDorm82 = (prev => function (S0, sp) { if (DSLOT_ON89 && !freeSlot89(S0)) { const n = dens20().filter(i => roleOf86(S0.path[i]) === "grow").length; try { toast(n ? "📚訓練部屋の宿舎の間がいっぱい。訓練部屋をふやすと、宿舎を建てられる（1部屋に4つ）" : "🏠 宿舎は📚訓練部屋の宿舎の間にだけ建てられる。まず部屋の役目を訓練部屋にしよう"); } catch (e) {} return false; } return prev.apply(this, arguments); })(buyDorm82);
/* 前の版の置き場所（守り部屋・採掘部屋・角）の宿舎は、置き場待ちにして宿舎の間へ入れなおす */
render = (prev => function () { try { if (DSLOT_ON89 && S && S.dorms82 && !simS87() && !(typeof N !== "undefined" && N)) { S.dorms82.forEach(d => { if (d.cell && !isSlot89(S, d)) { d.cell = null; d.room = null; } }); S.dorms82.forEach(d => { if (!d.cell) placeDorm86(S, d, 1); }); } } catch (e) {} return prev.apply(this, arguments); })(render);
/* 置き場待ちの宿舎からは生まれない */
dormDay82 = (prev => function (S0) { if (!DSLOT_ON89 || !S0 || !S0.dorms82) return prev.apply(this, arguments); const all = S0.dorms82; S0.dorms82 = all.filter(d => d.cell && d.room != null); try { return prev.apply(this, arguments); } finally { S0.dorms82 = all; } })(dormDay82);
/* 配置の画面：緑の点線（宿舎を置ける所）は宿舎の間だけ */
zones84 = (prev => function (S0, i) { const Z = prev.apply(this, arguments); try { if (DSLOT_ON89 && Z && Z.cells) { const sl = slots89(S0, i); Z.cells.forEach(c => { c.edge = sl.some(([x, y]) => x === c.x && y === c.y); }); } } catch (e) {} return Z; })(zones84);
