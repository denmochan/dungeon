/* ================= prep37：歩く画面だけで遊ぶときの「襲撃の前の1枚」と「朝のふりかえり1枚」（エージェントT 11/29夜） =================
   Q のテストプレー：昼を歩く画面だけで遊ぶようになって（main30 で「🗺 見下ろしへ」を隠した）、2Dの画面にある
   「危ない度（🔴 8回中7回 主が倒れる）」「🛡迎え撃つ準備」「主を鍛える」と、朝の「ふりかえり」（倒した・盗まれた・地図・次の勇者）が一度も目に入らない。
   右下の「⚔ 迎え撃つ」は確認なしで夜が始まり、むずかしい6日目に🔴のまま壊滅しても気づけなかった。
   ・⚔迎え撃つを押したら、危ない度・準備4つ・主（回復・鍛える）・「迎え撃つ」を1枚に出す（横画面で1画面に収める。文字は少なく）
   ・襲撃の夜が明けて結果の画面を閉じ、歩く画面に戻ったら、ふりかえりを短く1枚：倒した・逃げた・盗まれた・地図・次の勇者
   中身の計算（危ない度 danger23・準備 prep23・回復 healBtns9・鍛える train）は2Dの画面と同じものを使う。押したときの処理も同じ（document で受けている） */
var PREP_ON37 = true;   /* false：前のまま（⚔を押すとすぐ夜、朝は結果の画面だけ） */
const PREPNM37 = { feast: ["ごちそう", "体力+20%"], arrow: ["矢", "狙う子+40%"], trap: ["罠", "威力+60%"], ward: ["結界", "主を守る"] };
function prepSheet37() {
  const fc = forecast9(S), n = fc.jobs.length + (fc.boss ? 1 : 0);
  let v = null; try { v = danger23(); } catch (e) { console.error(e); }
  const D = v ? DNG23[v.lv] : null;
  const dl = v ? `<div class="p37d l${v.lv}"><b>${D[0]} ${D[1]}</b><span>${v.downs ? `${v.n || 8}回ためすと${v.downs}回 主が倒れる` : v.lord ? `${v.n || 8}回ためすと${v.lord}回 主が傷つく${v.left != null ? `（体力 残り約${Math.max(1, Math.round(v.left * 10))}割）` : ""}` : esc(v.why || D[2])}</span>${v.stale27 ? "<small>⏳ 計算しなおし中…</small>" : ""}</div>`
    : `<div class="p37d"><b>⏳ 危ない度を計算中…</b></div>`;
  let adv = ""; try { if (v && !v.stale27 && v.lv >= 2) adv = advice23(v); } catch (e) {}   /* 「💡 ためしてみると：🔮結界→🟠」（危ないときだけ。裏で計算して、出たら描き直す） */
  const P = prepOf23(S);
  const pr = Object.keys(PREP23).map(k => { const d = PREP23[k], c = prepCost23(S, k), on = !!P[k], nm = PREPNM37[k] || [d[1], ""];
    return `<button class="${on ? "on" : ""}" data-a="prep23" data-v="${k}" ${!on && S.dp < c ? "disabled" : ""}><b>${d[0]}${nm[0]}</b><small>${nm[1]}</small><i>${on ? "✓ 準備した" : "💎" + fmt8(c)}</i></button>`; }).join("");
  const tc = train5Cost(S);
  return `<div class="p37"><h2>⚔ 今夜 勇者${n}人${fc.boss ? '<span class="bad">＋名のある勇者</span>' : ""}<span class="p37dp">💎${fmt8(S.dp)}</span></h2>${dl}${adv ? `<div class="p37a">${adv}</div>` : ""}
    <div class="p37g">${pr}</div>
    <div class="p37l"><span>👑 主 Lv${S.lord.lv}　体力 <b>${S.lord.hp}/${lordMax5(S)}</b>${(() => { const v = nlm79(); return v && v > lordMax5(S) ? `<small style="opacity:.8">（夜は勇者に合わせて ${v}）</small>` : ""; })()}</span>${healBtns9()}<button data-a="train" ${S.dp < tc ? "disabled" : ""}>⬆ 鍛える 💎${fmt8(tc)}</button></div>
    <div class="p37f"><button data-a="close">やめる</button><button class="main" data-a="go37">⚔ 迎え撃つ</button></div></div>`;
}
/* 右下の「⚔ 迎え撃つ」（main30 の .dm30）を押したら、すぐ夜にせず上の1枚を出す。チュートリアル中はそのまま */
document.addEventListener("click", ev => { if (!PREP_ON37) return; const b = ev.target.closest && ev.target.closest('#fp26 .dm30 [data-d="nextday"]'); if (!b || !S || N || modal) return;
  let raid = false; try { raid = isRaid9(S); } catch (e) {} if (!raid || (typeof tutOn === "function" && tutOn()) || S.ended || S.contractDone) return;
  ev.stopImmediatePropagation(); ev.preventDefault(); modal = prepSheet37; render(); }, true);
/* 1枚の「⚔ 迎え撃つ」：nextDay を直接よぶ（2Dの「迎え撃つ」を押す道は、窓を閉じた直後0.45秒のタップ止め（画面の切りかわり）に止められて夜が始まらなかった） */
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="go37"]'); if (!b || !S || N) return; ev.stopImmediatePropagation(); ev.preventDefault();
  modal = null; page20 = null; roomSel = roomOpen = null; nextDay(); }, true);
/* 「💡 ためしてみると」は裏の計算が終わっても窓が開いていると描き直さない（fix27）ので、ここで見て描き直す */
{ let sig37 = ""; setInterval(() => { try { if (modal !== prepSheet37) { sig37 = ""; return; } const s = dng23.key + "|" + (adv23 && adv23.key) + "|" + (DJ27 ? 1 : 0); if (sig37 && s !== sig37) render(); sig37 = s; } catch (e) {} }, 700); }

/* ---------- 朝のふりかえり（襲撃の夜のあとだけ）。2Dの repBox と raidBox から、大事なものだけ ---------- */
let REC37 = null;
{ const _er = endRaid; endRaid = function () { const sc = !!(N && N.scout); const r = _er.apply(this, arguments);
  try { if (!sc && S && !S.ended && lastRep && lastRep.raid && !lastRep.raid.lordDown && stage && stage.k === "result") { const st = stage, R = S.runaway23;
      REC37 = { kills: st.kills || 0, total: st.total || 0, esc: st.esc || 0, stolen: st23(st.stolen || 0) + (R && R.lost && st.esc ? R.lost : 0), map: st.map || 0, rival: (lastRep.raid.rivalDown || []).map(x => x.name), S0: S, d: S.day }; } } catch (e) { console.error(e); }
  return r; }; }
function recap37(R) {
  const dr = daysToRaid9(S), fc = dr != null ? forecast9(S) : null, n = fc ? fc.jobs.length + (fc.boss ? 1 : 0) : 0, rest = S.mons.filter(m => restLeft9(S, m)).length;
  const c = (ic, t, v, bad) => `<div class="${bad ? "bad" : ""}"><small>${ic} ${t}</small><b>${v}</b></div>`;
  return `<div class="p37 p37m"><h2>🌅 ${S.day}日目の朝</h2>
    <div class="p37r">${c("⚔", "倒した", `${R.kills}/${R.total}`)}${c("🏃", "逃げた", R.esc, R.esc)}${c("💰", "盗まれた", R.stolen ? "-" + fmt8(R.stolen) : "0", R.stolen)}${c("🗺", "地図", R.map ? `+${R.map}部屋 知られた` : "守った", R.map)}</div>
    ${R.rival.length ? `<div class="gold">🗡 因縁の${R.rival.map(esc).join("・")}を倒した</div>` : ""}${R.esc ? `<div class="hint">逃げた勇者は名前を覚えて、また来る</div>` : ""}${rest ? `<div class="hint">💤 けがで休み ${rest}体（寝床ならすぐ治る）</div>` : ""}
    ${fc ? `<div class="p37n">⏭ 次の襲撃：${S.day + dr}日目（あと${dr}日）・勇者${n}人${fc.boss ? '<span class="bad">＋名のある勇者</span>' : ""}</div>` : ""}
    <div class="p37f"><button class="main" data-a="close">OK</button></div></div>`;
}
/* 結果・朝の収穫・進化などが全部終わって、歩く画面に戻ってから出す（重ねない） */
setInterval(() => { try { if (!PREP_ON37 || !REC37 || !S || N || title || modal || (typeof stage !== "undefined" && stage) || (typeof queue !== "undefined" && queue.length)) return;
  if (document.querySelector(".kk25ov,.buy23") || !document.getElementById("fp26") || document.body.classList.contains("pan30") || S.ended || S.contractDone) return;
  if (REC37.S0 && (REC37.S0 !== S || S.day < REC37.d || S.day > REC37.d + 1)) { REC37 = null; return; }   /* 12/2 本人：契約の最後の夜のふりかえりが出番待ちのまま残り、転生して難易度を選んだ直後の1日目に出ていた。別の遊び・別の日のものは捨てる */
  const R = REC37; REC37 = null;
  /* 12/16 本人の目視テスト（11）：このまとめは、直前の結果の画面（倒した・逃げた・盗まれた・地図）のくり返しだった → まとめの1枚はやめて、まだ見ていない「次の襲撃」などだけを短い知らせで出す。?recap37=1 で前の1枚 */
  if (!/[?&]recap37=1/.test(location.search)) { try { const dr = daysToRaid9(S), fc = dr != null ? forecast9(S) : null, n = fc ? fc.jobs.length + (fc.boss ? 1 : 0) : 0, rest = S.mons.filter(m => restLeft9(S, m)).length;
    const t = [fc ? `⏭ 次の襲撃：${S.day + dr}日目（あと${dr}日）・勇者${n}人${fc.boss ? "＋名のある勇者" : ""}` : "", rest ? `💤 けがで休む子 ${rest}体` : ""].filter(Boolean).join("　"); if (t) toast(t); } catch (e) {} return; }
  modal = () => recap37(R); render(); } catch (e) { console.error(e); } }, 500);

/* ---------- 店（Q）：横画面で、いちばん大事な「💎で呼ぶ」が下に貼った「閉じる」の帯に隠れていた（中身が少しだけ長く、スクロールに気づかない）。札にコストの数字もなかった ----------
   ・「閉じる」は見出しの右に移す（下の帯をなくす）。「💎で呼ぶ」は「📌残す」より上に
   ・札の★の下に「コスト○」。置けないときは「空きなし」でなく「空きが足りない」（約束の言い方） */
shopModal = (prev => function () { let h = prev.apply(this, arguments); try {
  const ci = h.lastIndexOf('<button data-a="close">閉じる</button>'); if (ci > 0) h = h.slice(0, ci) + h.slice(ci + '<button data-a="close">閉じる</button>'.length);
  h = h.replace("<h2>🛒 魔物を呼ぶ</h2>", '<h2 class="sh37">🛒 魔物を呼ぶ<button data-a="close">✕ 閉じる</button></h2>');
  if (typeof COST_ON31 !== "undefined" && COST_ON31) { let i = 0; h = h.replace(/(<div class="gold">★\d+<\/div>)/g, m => { const o = (S.shop || [])[i++]; return o ? m + `<div class="cst37">コスト${cost31(o.sp)}</div>` : m; }); }
  h = h.replace(/空きなし→控え/g, "空きが足りない→控え");
} catch (e) { console.error(e); } return h; })(shopModal);

/* ---------- ダンジョン（2Dの上の帯）：「👁 歩く」が2つ並んでいた（fp26 と fp30 が同じボタンを足す）。2つ目を消す。
   その分の幅で「B1 土の洞」の右はしが「⛏ 掘る」に食われなくなる（Q） ---------- */
caveShell = (prev => function () { let h = prev.apply(this, arguments); try { const t = '<button class="d3t fp26go" data-a="fp26">👁 歩く</button>', i = h.indexOf(t), j = i >= 0 ? h.indexOf(t, i + t.length) : -1; if (j >= 0) h = h.slice(0, j) + h.slice(j + t.length); } catch (e) {} return h; })(caveShell);

/* ---------- 配合（Q）：予告を、実際に生まれる姿・住む所で ----------
   確認の窓の「子は○○のいた部屋に住む」を、「子：迷宮の巨神 Lv10・コスト6 → 第5層に住む」に（コストが入らない部屋は予告しない。ui9 の mixHome9 と同じ決め方） */
mixConfirm = (prev => function () { let h = prev.apply(this, arguments); try { const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return h;
  const p = mixPreview7(S, A, B); if (!p || !p.sp) return h; const K = mixKid11(A, B, p.sp), unk = p.special && !S.dex.includes(p.sp);
  const to = mixHome9(S, A.home != null ? A.home : B.home, { sp: p.sp, lv: K.lv, evos: K.evos, sk: {}, plus: 0 }, [A, B]);
  h = h.replace(/子は[^<]*のいた部屋に住む/, `子：<b>${unk ? "？？？" : esc(K.name)}</b> Lv${K.lv}${K.cost != null ? `・コスト${K.cost}` : ""} → <b>${esc(homeName9(to))}</b>に住む`);
  if (!unk && K.evos) { const o0 = img(p.sp, 0, "sp", "width:52px;height:52px"), i0 = h.indexOf(o0); if (i0 >= 0) h = h.slice(0, i0) + img(p.sp, K.evos, "sp", "width:52px;height:52px") + h.slice(i0 + o0.length); }   /* 子の絵も生まれる姿で（1つ目の姿のゴーレムを出して、生まれたのは迷宮の巨神だった） */
} catch (e) { console.error(e); } return h; })(mixConfirm);
/* 記憶の紙（かけら）は、生まれた・進化・宝箱などの画面が出ているあいだは出さない（重なって、閉じると下に生まれた画面が残っていた：Q）。画面が閉じたら出る */
{ const _k = kkShow25; kkShow25 = function () { if (typeof stage !== "undefined" && stage) return; return _k.apply(this, arguments); }; }
/* 生まれた画面・大物が来た画面に、どこに住むか。大物（big37）は「やってきたのは…」 */
eggStage = (prev => function (e) { let h = prev.apply(this, arguments); try { if (!e || !e.m || !stage || stage.step < 3) return h;
  const line = `<div class="egh37">🏠 ${esc(homeName9(e.m.home))}に住む${typeof cost31 === "function" && COST_ON31 ? `（コスト${cost31(e.m)}）` : ""}</div>`;
  const q = h.indexOf('<div class="quote">'); h = q >= 0 ? h.slice(0, q) + line + h.slice(q) : h.replace('<button class="main" data-a="stagenext"', line + '<button class="main" data-a="stagenext"');
  if (e.big37) h = h.replace("生まれたのは…", "📯 やってきたのは…"); } catch (er) { console.error(er); } return h; })(eggStage);
/* 図鑑：札の右上と、くわしい画面の見出しにコストの数字（HANDOFF 16時半「魔物の札にもコストの数字」） */
dexModal = (prev => function () { let h = prev.apply(this, arguments); try { if (typeof COST_ON31 === "undefined" || !COST_ON31) return h;
  h = h.replace(/(<div class="dexc [^"]*" data-a="dexsp" data-v="(\w+)">)/g, (m, a, k) => `${a}<i class="dc37">${cost31(k)}</i>`);
  if (DX && MON[DX]) { const i = h.search(/<\/h2>|(?<=<div class="h2">[^<]*)<\/div>/); if (i > 0) h = h.slice(0, i) + ` <span class="cost31">コスト${cost31(DX)}</span>` + h.slice(i); } } catch (e) { console.error(e); } return h; })(dexModal);

/* 窓の「閉じる」が1回効かないことがある（Q：店で買った直後）。原因は2つあり得る：
   ・押している最中に裏の計算（危ない度など）が終わって描き直し、ボタンが作り直されてクリックが消える
   ・画面が切りかわった直後0.45秒のタップ止め
   そこで、閉じるボタンの上で指を離したのに、少しあとも同じ窓が開いたままなら閉じる（ふつうに閉じたときは何もしない） */
{ let cd37 = 0, cx37 = 0, cy37 = 0; document.addEventListener("pointerdown", e => { cd37 = e.target.closest && e.target.closest('.mbox [data-a="close"]') ? performance.now() : 0; cx37 = e.clientX; cy37 = e.clientY; }, true);
  document.addEventListener("pointerup", e => { if (!cd37 || performance.now() - cd37 > 900 || Math.hypot(e.clientX - cx37, e.clientY - cy37) > 24) { cd37 = 0; return; } cd37 = 0; const m0 = modal;   /* 押したまま指をずらしてやめたときは閉じない */
    setTimeout(() => { try { if (m0 && modal === m0 && S && !S.ended && !S.contractDone && !(typeof title !== "undefined" && title)) { modal = null; DX = null; render(); } } catch (er) {} }, 500); }, true); }
/* 歩く画面の「💬 ○○に話しかける」は、右の列（部屋・育成…）の左どなりに。前は列の下にもぐって「バット|…かける」と切れた（Q） */
{ const st = document.createElement("style"); st.textContent = `#fp26 .f26talk{right:calc(max(8px,env(safe-area-inset-right)) + 118px)!important;bottom:max(10px,env(safe-area-inset-bottom))!important;padding:10px 14px!important;white-space:nowrap;max-width:260px;overflow:hidden;text-overflow:ellipsis;z-index:30}`; document.head.appendChild(st); }
{ const st = document.createElement("style"); st.textContent = `
.egh37{font-size:14px;color:#ffe2a8;background:#3a2a14;border:1px solid #8a6a3a;border-radius:8px;padding:3px 10px;margin:4px 0;display:inline-block}
.mixrow .c37{display:inline;font-size:10.5px;color:#ffe2a8;opacity:.9;margin-left:4px;font-weight:400}
.dexc{position:relative}.dexc .dc37{position:absolute;right:3px;top:2px;font-style:normal;font-size:10px;color:#ffe2a8;background:#000a;border-radius:4px;padding:0 4px;line-height:14px;z-index:2}
.mixrow>.hint.mxh{max-width:none!important;white-space:nowrap;flex:0 0 auto;text-align:right;line-height:1.3}
.mbox h2.sh37{display:flex!important;align-items:center;gap:8px}.mbox h2.sh37>button{margin-left:auto;padding:4px 12px!important;min-height:0!important;font-size:13px}
.shopc18 .cst37{font-size:12px;color:#f3e6cf;background:#3a2d22;border-radius:6px;padding:0 6px;margin:1px 0;white-space:nowrap}
.shopc18 .sb [data-a="buy"]{order:-1}
.mbox:has(>.p37){max-width:600px!important;padding:8px 12px!important}
.p37{display:flex;flex-direction:column;gap:6px}
.p37 h2{display:flex;align-items:baseline;gap:8px;font-size:16px!important;margin:0!important;padding:0 0 4px!important}.p37 h2 .bad{font-size:13px}.p37dp{margin-left:auto;font-size:14px;color:#ffd36a}
.p37d{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:6px 10px;border-radius:10px;background:#2a2018;border:1px solid #5a4632}.p37d b{font-size:16px}.p37d span{font-size:13px}.p37d small{font-size:11px;opacity:.75}
.p37d.l0{border-color:#3a7a46}.p37d.l1{border-color:#9a8a3a}.p37d.l2{border-color:#c0702a;background:#33200f}.p37d.l3{border-color:#d0453a;background:#3a1512}.p37d.l3 span{color:#ffb0a0;font-weight:700}
.p37a .hint{font-size:12px!important;white-space:normal!important}
.p37g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.p37g button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px!important;min-height:0!important;line-height:1.2}.p37g button b{font-size:14px}.p37g button small{font-size:10.5px;opacity:.8}.p37g button i{font-style:normal;font-size:12.5px;color:#ffd36a}
.p37g button.on{background:#3a5a2a!important;border-color:#7cc68a!important}.p37g button.on i{color:#bff0b0}
.p37l{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.p37l>span{font-size:13px;margin-right:auto}.p37l button{padding:6px 10px!important;min-height:0!important;font-size:13px}
.p37f{display:flex;gap:8px}.p37f button{flex:1;padding:8px!important;min-height:0!important;font-size:15px}.p37f button.main{flex:2}
.p37r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.p37r>div{display:flex;flex-direction:column;align-items:center;padding:5px 2px;border-radius:9px;background:#221a15;border:1px solid #3a2d22}.p37r>div small{font-size:11px;opacity:.85}.p37r>div b{font-size:15px}.p37r>div.bad{border-color:#8a3a30}.p37r>div.bad b{color:#ff9a7a}
.p37n{padding:6px 10px;border-radius:10px;background:#2a2018;border:1px solid #5a4632;font-size:13.5px}
.p37m .gold,.p37m .hint{font-size:12.5px!important}`; document.head.appendChild(st); }

/* ---------- 夜の途中でページが落ちたとき（iPhone はタブがよく落ちる）：その襲撃を、はじめから見せる（エージェントT 11/30朝） ----------
   前は fix27 が「進んでいた手数ぶんを1手ずつの計算で先に進めてから続ける」作りで、rt版の夜（戦いはリアルタイム側）では、
   その先送りのうちに決着して結果の画面から始まったり（Q：2回）、夜の前に戻ったり（1回）した。夜の途中も3手ごとに保存していたので、
   途中で変わった S（💎・けが・かけらなど）が残ったまま同じ夜をもう一度やると、二重に数えるおそれもあった。
   そこで、襲撃が始まった瞬間の S をまるごと写して（S.rs37）、開き直したらその写しに戻してから同じ顔ぶれ（raidSeed23）で最初から始める。
   途中の分は何も残らないので二重にならない。夜が終わったら（endRaid）写しは消す。偵察の夜は fix28 の別の作りのまま */
var RS37 = false;
try { if (S && S.raidPending && S.rs37 && !S.ended) { const snap = JSON.parse(S.rs37);
    if (snap && snap.day === S.raidPending && snap.raidPending === S.raidPending) { const keep = S.rs37; Object.keys(S).forEach(k => { delete S[k]; }); Object.assign(S, snap); delete S.raidStep27; S.rs37 = keep; RS37 = true; } } } catch (e) { console.error(e); }
{ const _nd = nextDay; nextDay = function () { const r = _nd.apply(this, arguments);
  try { if (S && N && !N.scout && !S.sim23 && S.raidPending === S.day) { delete S.rs37; delete S.raidStep27; const t = JSON.stringify(S); S.rs37 = t; save(); } } catch (e) { console.error(e); } return r; }; }
{ const _er = endRaid; endRaid = function () { try { if (S && N && !N.scout) delete S.rs37; } catch (e) {} return _er.apply(this, arguments); }; }
/* 開き直したときの一言：「閉じたところから再開」ではなく「はじめから」（fix28 の resume28 を、写しに戻したときだけ差しかえる） */
setTimeout(() => { try { if (typeof resume28 !== "function") return; const r0 = resume28;
  resume28 = function () { if (!RS37) return r0.apply(this, arguments); RS37 = false; resume28.t = Date.now();
    setTimeout(() => { if (!N) return; const d = document.createElement("div"); d.className = "res28"; d.innerHTML = `<b>▶ 閉じる前の襲撃を、はじめから</b><small>途中で閉じた分は数えていない（💎・けがは襲撃の前のまま）</small>`;
      document.body.appendChild(d); const go = () => { d.classList.add("out"); setTimeout(() => d.remove(), 600); }; setTimeout(go, 9000); document.addEventListener("pointerdown", go, { once: true }); }, 400); }; } catch (e) { console.error(e); } }, 0);

/* 監査UI9：準備の1枚は主の体力 795/795、夜の帯は 👑1065 と、同じ主の数が食いちがっていた（夜は勇者の強さに合わせて底上げされる：fix27）。
   危なさの試算と同じやり方で、写しで夜を始めて夜の体力を出す。日・襲撃・主の強さが変わらないうちは覚えておく */
let NLM79 = null;
function nlm79() { try { const k = [S.day, S.raidNo || 0, S.lord.lv, lordMax5(S), S.mons.length].join(":"); if (NLM79 && NLM79.k === k) return NLM79.v;
  const S0 = S, U0 = UID5, R0 = Math.random; let v = null;
  try { S = JSON.parse(JSON.stringify(S0)); S.sim23 = 1; S.fc = S0.fc ? JSON.parse(JSON.stringify(S0.fc)) : null; const g = rng23(S0.raidSeed23 || (S0.seed || 1) * 31 + S0.day); Math.random = g; const N2 = startRaid9(S, g); v = N2 && N2.lord ? N2.lord.max : null; }
  catch (e) { v = null; } finally { Math.random = R0; S = S0; UID5 = U0; }
  NLM79 = { k, v }; return v; } catch (e) { return null; } }
