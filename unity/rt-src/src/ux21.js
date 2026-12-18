// ================= ux21：使いやすさ・分かりやすさの大修正（11/14 夜） =================
// 1) 寝床はベッドの数まで（Lv1=2床・Lv2=3床・Lv3=4床）。ベッドで寝る子は部屋の定員に数えない
// 2) 部屋ボード：部屋の目的に合わせてレーンを並べる・空き枠は1つにまとめる・ベッドのレーン
// 3) ダンジョン画面の下：要点だけ。くわしい情報はたたむ
// 4) 夜：画面下に最新のできごとを1行
// 5) 宝箱：箱をタップでも開く。お知らせが宝箱の文字にかぶらない
// 6) チュートリアルを新しい画面に合わせる

// ---------- 1) 寝床 ----------
const capBase21 = capOfSlot7;
const bedCap21 = r => r && r.kind === "den" && hasFac12(r, "bed") ? 1 + flv16(r, "bed") : 0;
const inBed21 = (S, i) => { const r = S.path[i], c = bedCap21(r); if (!c) return [];
  return S.mons.filter(m => m.home === i && restLeft9(S, m)).sort((a, b) => (b.rest || 0) - (a.rest || 0) || b.lv - a.lv).slice(0, c); };
capOfSlot7 = (S, i) => { const base = capBase21(S, i), r = S.path[i]; return r && r.kind === "den" ? base + inBed21(S, i).length : base; };
roomPlan14 = (prev => function (S, i) { const pl = prev(S, i), r = S.path[i]; if (!r || r.kind !== "den") return pl;
  const ok = new Set(inBed21(S, i).map(m => m.id)); Object.keys(pl).forEach(id => { if (pl[id] === "bed" && !ok.has(+id)) delete pl[id]; }); return pl; })(roomPlan14);

// ---------- 2) 部屋ボード ----------
const LANES21 = { grow: ["train", "teach", "fight"], earn: ["mine", "fight"], guard: ["fight"] };
board20 = function (i) {
  const r = S.path[i], res = residents5(S, i), L = slotsOf18(S, i), pl = roomPlan14(S, i), beds = bedCap21(r), LM = lim31(S, i), F31 = Math.max(0, free31(S, i));   /* 11/29 エージェントM：頭数の定員 → コスト */
  const roleM = m => pl[m.id] === "bed" ? "bed" : pl[m.id] || "fight";
  const awake = res.filter(m => roleM(m) !== "bed"), sleep = res.filter(m => roleM(m) === "bed");
  const p = purpose19(S, i), order = [...(LANES21[p] || ["fight"])]; ROLE18.forEach(k => { if (!order.includes(k) && (k === "fight" || L[k])) order.push(k); });
  let h = `<div class="cnt20"><span>${POL13[p].icon} <b>${/部屋$/.test(POL13[p].name) ? POL13[p].name : POL13[p].name + "部屋"}</b>　${COST_ON31 ? `この部屋 コスト <b>${used31(S, i)}/${LM.tot}</b>　<small>1体のコストは${LM.one}まで（天井の高さ）</small>` : `住む子 <b>${awake.length}/${LM.tot}</b>`}${beds ? `　🛏 ${sleep.length}/${beds}床` : ""}</span><span class="hint">⚔ ここで勇者を倒すと 💎×${depthMul21(S, i).toFixed(1)}${i === 0 ? "（入口は少なめ）" : "（奥ほど多い）"}</span><span class="hint">子をタップ → 下で変える／もう1体タップで入れかえ</span></div>`;
  order.forEach(k => { if (k !== "fight" && !L[k]) return;
    const ms = awake.filter(m => roleM(m) === k), I = ROLEI18[k], lim = k === "fight" ? null : L[k];
    const free = !COST_ON31 ? (k === "fight" ? Math.max(0, LM.tot - awake.length) : Math.max(0, Math.min(lim - ms.length, LM.tot - awake.length))) : F31 < 1 ? 0 : k === "fight" ? F31 : Math.max(0, lim - ms.length);   /* スイッチ off は前の頭数 */   /* 戦う＝残りのコスト、働く＝枠の残り（頭数）。どちらもコストが空いているときだけ */
    h += `<div class="lane20 l-${k}"><div class="lh"><b>${I[0]} ${I[1]}</b><small>${lim != null ? ms.length + "/" + lim + "体" : ms.length + "体"}</small><span class="hint">${I[2]}</span></div><div class="toks20">${ms.map(tok20).join("")}`;
    /* 頭数とコストがまざって「＋あと1」が「あと1体」に読めた（Q）：枠は「○/○体」、戦う所の空きは「コストあと○」と書き分ける（エージェントT） */
    if (free) h += `<div class="tok20 emp ${SW19 != null ? "tgt" : ""}" data-a="em20" data-v="${i}:${k}"><span>＋</span><small>${SW19 != null ? "ここへ" : (k === "fight" ? (COST_ON31 ? "コストあと" : "空き ") + free : "あと" + free + "体")}</small></div>`;
    else if (!ms.length) h += `<div class="hint">（部屋がいっぱい）</div>`;
    h += `</div></div>`; });
  if (beds || sleep.length) h += `<div class="lane20 l-bed"><div class="lh"><b>🛏 寝る</b><small>${sleep.length}/${beds}床</small><span class="hint">けがをした子がひと晩で治る。ベッドの子は${COST_ON31 ? "コスト" : "定員"}に数えない</span></div><div class="toks20">${sleep.map(tok20).join("") || '<span class="hint">いま寝ている子はいない</span>'}</div></div>`;
  const zz = awake.filter(m => restLeft9(S, m)); if (zz.length) h += `<div class="hint bad">💤 ${zz.map(m => esc(m.nick)).join("・")}は休み中（あと${Math.max(...zz.map(m => m.rest || 0))}日）。${beds ? "ベッドが空けばそこで治る" : "寝床のある部屋に移すと、ひと晩で治る"}</div>`;
  const t = teacher18(S, i), st = res.find(m => jobOf12(S, m) === "train");
  if (t && st) h += `<div class="hint">🎓 ${esc(t.nick)}先生で、鍛える子の経験 ×${teachMul18(t, st).toFixed(1)}</div>`;
  const cs = roomCombos19(S, i); if (cs.length) h += `<div class="combo19">${cs.map(k => `<span class="cb19">${COMBO19[k].icon}陣形：${COMBO19[k].name}（組めている）<small>${COMBO19[k].text}</small></span>`).join("")}</div>`;
  const bench = S.mons.filter(m => m.home == null);
  if (bench.length) h += `<div class="lane20 l-bench"><div class="lh"><b>🪑 控え</b><small>${bench.length}体</small><span class="hint">働かないし戦わない。タップして部屋へ</span></div><div class="toks20">${bench.map(tok20).join("")}</div></div>`;
  return h;
};
// おまかせ：ベッドの数を使う（定員は使わない）
autoAll19 = (prev => function (S) {
  // いったん「休んでいる子」をベッドに入れてから、残りを今までどおり並べる
  const dens = S.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0);
  const free = {}; dens.forEach(i => { free[i] = bedCap21(S.path[i]) - S.mons.filter(m => m.home === i && m.job && restLeft9(S, m)).length; });
  const before = new Map(S.mons.map(m => [m.id, m.home]));
  const zz = S.mons.filter(m => !m.job && restLeft9(S, m) && (m.home == null || dens.includes(m.home))).sort((a, b) => (b.rest || 0) - (a.rest || 0) || b.lv - a.lv);
  const bedded = [];
  zz.forEach(m => { const i = dens.find(i => free[i] > 0); if (i != null) { free[i]--; if (m.home != null && m.home !== i && m.back27 == null) m.back27 = m.home; /* 治ったら元の部屋へ（守る部屋の主力が、寝床のある稼ぐ部屋に置きっぱなしになっていた） */ m.home = i; m.job = "bed21"; m.job19 = null; bedded.push(m); } });
  let n; try { n = prev(S); } finally { bedded.forEach(m => { m.job = null; }); }
  return S.mons.filter(m => before.get(m.id) !== m.home).length;
})(autoAll19);
// 一時的な固定（bed21）は役目として扱わない
{ const _rp = roomPlan14; roomPlan14 = function (S, i) { const tmp = S.mons.filter(m => m.home === i && m.job === "bed21"); tmp.forEach(m => { m.job = null; }); try { return _rp(S, i); } finally { tmp.forEach(m => { m.job = "bed21"; }); } }; }

// ---------- 3) ダンジョン画面の下を、要点だけに ----------
let fold21 = {};
function tidyPanel21() {
  const pn = $("pn"); if (!pn || roomSel != null || N || view !== "day" || title) return;
  const wrap = (els, key, label) => { els = els.filter(Boolean); if (!els.length) return;
    const d = document.createElement("details"); d.className = "fold21"; d.open = !!fold21[key]; d.dataset.k = key;
    d.innerHTML = `<summary>${label}</summary>`; els[0].before(d); els.forEach(e => d.appendChild(e));
    d.addEventListener("toggle", () => { fold21[key] = d.open; }); };
  const db = pn.querySelector(".daybox"); if (db && pn.firstElementChild !== db) pn.prepend(db);   // いちばん大事な「次の襲撃まで」を一番上に
  const fc = pn.querySelector(".fc");
  if (fc) { const n = (() => { try { const F = forecast9(S); return F.jobs.length + (F.boss ? 1 : 0); } catch (e) { return S.fc && S.fc.jobs ? S.fc.jobs.length : 0; } })() /* 中の「○人。」と同じ数（名のある勇者も入れる）。前は見出し5人・中6人とずれた（Q・エージェントT） */, dr =daysToRaid9(S), dv = dr != null && dr <= 1 && typeof danger23 === "function" ? danger23() : null;
    // 襲撃の前日と当日は、勝てそうかを見出しに出して、最初から開いておく
    if (dv && fold21.fc == null) fold21.fc = true;
    wrap([fc], "fc", `🗡 次に来る勇者${n ? " " + n + "人" : ""}${dv ? ` <b class="dngt23 l${dv.lv}">${DNG23[dv.lv][0]}${DNG23[dv.lv][1]}</b>` : ""}<small>くわしく</small>`);
    const fd = pn.querySelector('.fold21[data-k="fc"]'), db2 = pn.querySelector(".daybox"); if (fd && db2 && dv) db2.after(fd); }
  const evs = [...pn.querySelectorAll(":scope > .ev")], hg = [...pn.querySelectorAll(":scope > .hint.gold")];
  if (evs.length) wrap([...hg, ...evs], "ev", `📜 けさのできごと ${evs.length}件<small>見る</small>`);
  [...pn.querySelectorAll(":scope > .hint")].forEach(e => { if (/大部屋をタップ/.test(e.textContent)) e.textContent = "👆 部屋をタップすると、住む子や設備を変えられる"; });
  const ab = pn.querySelector('[data-a="autoplace"]'); if (ab) { ab.dataset.a = "g20"; ab.textContent = "🧭 育成画面で並べる"; }
}
// ---------- 4) 夜：最新のできごとを1行 ----------
function nightLine21() {
  const c = document.querySelector(".nctl19"); if (!c || !N) return;
  const e = N.events && N.events[N.events.length - 1], tl = N.tline21;
  if (!e && !tl) return;
  const useT = tl && (!e || Date.now() - tl.at < 1500);
  const t = useT ? esc(tl.text) : e.who ? `${esc(e.who)}「${esc(e.text)}」` : esc(e.text);
  c.insertAdjacentHTML("beforebegin", `<div class="nlog21 ${useT ? "t" : e.kind === "kill" ? "k" : e.kind === "esc" || e.kind === "bad" ? "e" : ""}">${t}</div>`);
}
{ const _r = render; render = function () { _r.apply(this, arguments); try { tidyPanel21(); nightLine21(); } catch (e) { console.error(e); } }; }

// ---------- 5) 宝箱：箱をタップでも開く ----------
chestStage19 = (prev => function (st) { const h = prev(st); return st.step === 0 ? h.replace('<div class="chbox">', '<div class="chbox" data-a="chopen">') : h; })(chestStage19);

// ---------- 6) チュートリアル（新しい画面に合わせる） ----------
TUT.length = 0;
TUT.push(
  { t: "やあ、新しい主さま！ ぼくは案内役のコウモリ、キキ。ここがあなたのダンジョンだよ。" },
  { sel: "#dw .cave", t: "魔物は<b>部屋</b>で昼は働き、夜は勇者と戦う。上がダンジョン、下が今日の要点だよ。" },
  { sel: '#dw .chall[data-room="0"]', wait: 1, t: "<b>入口の部屋</b>をタップしてみて。", done: () => roomSel === 0 },
  { sel: ".pg20 .lane20", when: () => roomSel != null && page20 !== "g", t: "部屋の中。子は<b>役目</b>ごとに並ぶよ（⚔戦う・💎掘る・📚鍛える…）。子をタップすると、下で役目や部屋を変えられる。もう1体タップすれば入れかえ。" },
  { sel: '.bar20 [data-a="pgback"]', wait: 1, t: "<b>◀ ダンジョン</b>で戻ろう。", done: () => roomSel == null && page20 == null },
  { sel: '.nav [data-a="g20"]', t: "<b>🧭 育成</b>では全員の流れが見える。Lvの低い子は<b>育てる部屋</b>で鍛えて、育ったら<b>卒業</b>して稼ぐ部屋へ。🪄一発で並べられるよ。", when: () => !modal && !stage },
  { sel: "#pn .daybox", t: "勇者は<b>何日かおき</b>に来る。魔物は毎朝DPを<b>食べる</b>から、掘る子と戦う子のバランスが大事。", when: () => !modal },
  { sel: '.nav [data-a="nextday"]', wait: 1, allowNext: 1, t: "<b>次の日へ</b>で1日が進む。押してみて！", done: () => S.day >= 2, when: () => !modal },
  { sel: '.nav [data-a="shop"]', t: "🛒<b>店</b>で魔物を呼べる。まずは掘るのが得意な子から。<b>SSR</b>は強くてスキルも多いよ。", when: () => !modal && !stage },
  { sel: '.cbar [data-a="dig"]', t: "<b>⛏掘る</b>で部屋を増やせる。部屋が増えると「育てる部屋」「稼ぐ部屋」を分けられる。", when: () => !modal && !stage },
  { sel: '.nav [data-a="lord"]', t: "<b>30日</b>守りきれば契約達成。主が倒れても<b>魂</b>が残って、次の周回を強くできる。", when: () => !modal && !stage },
  { sel: '.top [data-a="tut"]', t: "これでおしまい！ わからなくなったら上の<b>❓</b>でもう一回見られるよ。", when: () => !stage },
);
if (S && typeof S.tut === "number" && S.tut > TUT.length) S.tut = TUT.length;

// ---------- 7) ウィンドウ：閉じるボタンがないものに、下に固定の「閉じる」をつける ----------
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const mb = document.querySelector(".modal .mbox"); if (!mb || mb.querySelector(".mclose21")) return;
  if (!mb.querySelector('[data-a="close"]') && !mb.querySelector('[data-a="lord"]') && !mb.querySelector('[data-a="vgo"]') && !mb.querySelector('[data-a="vskipask21"],[data-a="vskip"],[data-a="vback21"],[data-a="rebirth"],[data-a="contnext"]')) mb.insertAdjacentHTML("beforeend", `<div class="mclose21"><button data-a="close">閉じる</button></div>`);
} catch (e) {} }; }

// ---------- 8) 部屋・育成の画面からも「次の日へ」 ----------
const ndBtn21 = () => `<button class="nd21 ${isRaid9(S) ? "raid" : ""}" data-a="nextday">${isRaid9(S) ? "⚔ 迎え撃つ" : "☀ 次の日へ"}</button>`;
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  const bar = document.querySelector(".bar20"); if (bar && !bar.querySelector(".nd21")) { const g = bar.querySelector('[data-a="g20"]'); if (g) g.remove(); bar.insertAdjacentHTML("beforeend", ndBtn21()); }
} catch (e) {} }; }
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="nextday"]'); if (b && !N) { page20 = null; roomSel = roomOpen = null; SW19 = null; slotPick18 = null; } }, true);

// ---------- 9) 今日のミッションを1行にたたむ ----------
{ const _t = tidyPanel21; tidyPanel21 = function () { _t(); const pn = $("pn"); if (!pn || roomSel != null || N || view !== "day" || title) return;
  const mb = pn.querySelector(":scope > .mis19"); const M = S.mis19; if (!mb || !M || !M.list) return;
  const done = M.list.filter(m => m.done).length;
  const mini = M.list.map(m => `<span class="mm21 ${m.done ? "ok" : ""}">${MIS19[m.k].icon}${m.done ? "✔" : `${m.got}/${m.need}`}</span>`).join("");
  const d = document.createElement("details"); d.className = "fold21 misf21"; d.open = !!fold21.mis; d.innerHTML = `<summary>🎯 ${done}/3 ${mini}<small>${M.all ? "コンプ！" : "くわしく"}</small></summary>`;
  mb.before(d); d.appendChild(mb); d.addEventListener("toggle", () => { fold21.mis = d.open; });
}; }
// 夜は大きな見出しを画面の上に出して、部屋の文字とかぶらないように
{ const _r = render; render = function () { _r.apply(this, arguments); try { document.body.classList.toggle("night21", !!N && view === "night"); } catch (e) {} }; }
// 結果画面：奥で倒したボーナス
resultStage15 = (prev => function (r) { let h = prev(r); try { const b = N && N.depthBonus21; if (b) h = h.replace('<div class="rs-grid">', `<div class="streak19">🕳 奥で倒したボーナス <b class="gold">💎+${b}</b></div><div class="rs-grid">`); } catch (e) {} return h; })(resultStage15);

// ---------- 10) レア度をはっきり文字で ----------
// スキル：枠の色だけだった珍しさを、N／R／SR の文字でも出す
const SKRN21 = ["", "N", "R", "SR"];
skChip10 = (prev => (k, L, H) => { const h = prev(k, L, H); if (H) return h; const D = SK11[k]; if (!D || !D.r) return h;
  return h.replace(/<\/span>$/, `<i class="skr21 r${D.r}">${SKRN21[D.r] || ""}</i></span>`); })(skChip10);
// 配合：親それぞれの下にレア度
mixConfirm = (prev => function () { let h = prev(); try {
  const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return h;
  const tag = m => { const r = m.rar19 || "N"; return `<span class="rt19 r-${r} big21">${r}</span>${m.shiny19 ? "✨" : ""}`; };
  h = h.replace(/(<div class="box mixp">)([\s\S]*?)(<b>＋<\/b>)([\s\S]*?)(<b>→<\/b>)/, (all, a, ia, plus, ib, arr) => `${a}<span class="mp21">${ia}${tag(A)}</span>${plus}<span class="mp21">${ib}${tag(B)}</span>${arr}`);
  h = h.replace(`${esc(A.nick)} Lv${A.lv}（`, `${esc(A.nick)}【${A.rar19 || "N"}】 Lv${A.lv}（`).replace(`と ${esc(B.nick)} Lv${B.lv}。`, `と ${esc(B.nick)}【${B.rar19 || "N"}】 Lv${B.lv}。`);
} catch (e) {} return h; })(mixConfirm);
mixSkillModal = function () { return mixConfirm(); };
// 拡大されたまま戻らないのを防ぐ（ダブルタップ・ピンチ）
document.addEventListener("gesturestart", e => e.preventDefault(), { passive: false });
// iPhoneで拡大されたままになったら、元の大きさに戻す（拡大中は画面全体が横に動いてしまう）
function unzoom21() { try { const vv = window.visualViewport; if (vv && vv.scale <= 1.01 && Math.abs(vv.offsetLeft) < 1) return;
  const m = document.querySelector('meta[name="viewport"]'); if (!m) return; const c = "width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover";
  m.setAttribute("content", c + ",minimum-scale=1"); setTimeout(() => { m.setAttribute("content", c); window.scrollTo(0, 0); }, 60); } catch (e) {} }
if (window.visualViewport) { visualViewport.addEventListener("resize", () => setTimeout(unzoom21, 300)); visualViewport.addEventListener("scroll", () => setTimeout(unzoom21, 300)); }
document.addEventListener("focusout", () => setTimeout(unzoom21, 200)); window.addEventListener("load", unzoom21); setTimeout(unzoom21, 500);
document.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(unzoom21, 250); }, { passive: true });

// ---------- 11) 保管庫を見る・整理する ----------
let vdel21 = null;
function vaultManage21() {
  const V = vaultOf18(S);
  const row = (v, n) => { const r = v.rar19 || "N";
    return `<div class="row vrow21">${img(v.sp, 0, "sp", "width:40px;height:40px;flex:0 0 auto")}<div class="tx"><b>${esc(v.nick)}</b> <span class="rt19 r-${r} big21">${r}</span>${v.shiny19 ? "✨" : ""} ${MON[v.sp].forms[0][0]}
      <span class="apt18 a-${aptOf18(v.sp)}">得意 ${ROLEI18[aptOf18(v.sp)][0]}</span><div class="sks mini">${Object.keys(v.sk || {}).map(k => skChip10(k, 1)).join("")}</div><small class="hint">${v.run}周目に残した子</small></div>
      <div class="vact21">${vdel21 === n ? `<button class="bad21" data-a="vdel21" data-v="${n}">本当に<br>手放す</button><button data-a="vdelno21">やめる</button>` : `<button data-a="vdelask21" data-v="${n}">🗑 手放す</button>`}</div></div>`; };
  return `<h2>🏺 保管庫</h2><div class="hint">転生しても残る子たち（${V.length}/${VAULT_MAX18}体）。次の周回のはじめに、${vaultCap18(S)}体まで連れていける。手放した子は戻らない</div>`
    + (V.length ? V.map(row).reverse().join("") : `<div class="box hint">まだだれもいない。転生するときに1体残せる</div>`)
    + `<button data-a="close">閉じる</button>`;
}
document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || !S) return; const a = b.dataset.a;
  if (a === "vopen21") { ev.stopImmediatePropagation(); vdel21 = null; modal = vaultManage21; render(); }
  else if (a === "vdelask21") { ev.stopImmediatePropagation(); vdel21 = +b.dataset.v; render(); }
  else if (a === "vdelno21") { ev.stopImmediatePropagation(); vdel21 = null; render(); }
  else if (a === "vdel21") { ev.stopImmediatePropagation(); const V = vaultOf18(S), n = +b.dataset.v, v = V[n]; if (v) { try { backup18("保管庫から手放す前"); } catch (e) {} V.splice(n, 1); VSEL18 = []; toast(`${v.nick}を手放した`); save(); } vdel21 = null; render(); }
}, true);
// タイトル画面と「連れていく」画面から開ける
{ const _r = render; render = function () { _r.apply(this, arguments); try {
  if (title && !document.querySelector('[data-a="vopen21"]')) { const bk = document.querySelector('[data-a="bakopen"]'); if (bk) bk.insertAdjacentHTML("beforebegin", `<button data-a="vopen21">🏺 保管庫<small>${vaultOf18(S).length}体</small></button>`); }
  const vg = document.querySelector('.modal [data-a="vgo"]'); if (vg && !document.querySelector('.modal [data-a="vopen21"]')) vg.insertAdjacentHTML("beforebegin", `<button data-a="vopen21">🏺 保管庫を整理する</button>`);
} catch (e) {} }; }

// ---------- 12) 上納で持っていかれたDPを返す（上納をなくしたので、1回だけ） ----------
function refund21() { try { if (!S || S.refund21) return; const t = S.lastTribute16; if (!t || !t.dp) return;
  S.refund21 = 1; S.dp += t.dp; save(); setTimeout(() => toast(`💎 上納で渡したDP ${t.dp} を返したよ`), 600); } catch (e) {} }
{ const _r = render; render = function () { refund21(); _r.apply(this, arguments); }; }

// ---------- 13) 保管庫に残す子を、じっくり見てから決める ----------
let vsee21 = null, vok21 = false;
vaultSaveModal18 = (prev => function () {
  if (vsee21 != null) { const m = S.mons.find(o => o.id === vsee21); if (m) return vaultDetail21(m); vsee21 = null; }
  return prev().replace(/data-a="vsave"/g, 'data-a="vsee21"').replace(/<span class="gold">残す<\/span>/g, '<span class="gold">見る ▶</span>')
    .replace('<button data-a="vskip">だれも残さない</button>', vok21 === "skip" ? `<div class="box bad21b">本当にだれも残さない？</div><button class="bad21" data-a="vskip">だれも残さずに転生する</button><button data-a="vno21">やめる</button>` : `<button data-a="vskipask21">だれも残さない</button>`);
})(vaultSaveModal18);
function vaultDetail21(m) {
  const r = m.rar19 || "N", ap = aptOf18(m.sp), sks = Object.keys(m.sk || {}), Q = QUIRK[m.quirk];
  const base = MON[m.sp].forms[0][0], now = monName5(m);
  let h = `<button class="mini" data-a="vback21">◀ 一覧にもどる</button>
    <div class="vd21">${img(m.sp, m.evos, "sp", "width:72px;height:72px;flex:0 0 auto")}<div class="tx"><h2 style="margin:0">${esc(m.nick)} <span class="rt19 r-${r} big21">${r}</span>${m.shiny19 ? " ✨色違い" : ""}</h2>
    <div>${now} Lv${m.lv}${now !== base ? `　<span class="hint">（残すと ${base} にもどる）</span>` : ""}</div></div></div>`;
  h += `<div class="lab2">残るもの</div><div class="box">
    <div>🧬 種族：<b>${base}</b>　得意 ${ROLEI18[ap][0]}${ROLEI18[ap][1]}${m.apt2 && ROLEI18[m.apt2] ? `・${ROLEI18[m.apt2][0]}${ROLEI18[m.apt2][1]}` : ""}</div>
    <div>💎 レア度：<b>${r}</b>（夜の攻撃・体力 +${Math.round((RARB19[rarI19(m)] || 0) * 100)}%）${m.shiny19 ? "　✨色違い（+15%）" : ""}</div>
    ${Q ? `<div>🙂 性格：<b>${Q.name}</b>（${Q.text}）</div>` : ""}</div>`;
  h += `<div class="lab2">スキル ${sks.length}つ（ぜんぶ残る）</div>` + (sks.length ? sks.map(k => `<div class="row">${skChip10(k, 1)}<div class="tx"><small>${skText11(k, 1)}</small></div></div>`).join("") : `<div class="hint">スキルなし</div>`);
  h += `<div class="lab2">なくなるもの</div><div class="box hint">Lv${m.lv} → Lv1・進化（${now !== base ? now + " → " + base : "なし"}）・熟練度・称号</div>`;
  h += vok21 === m.id
    ? `<div class="box bad21b">本当に <b>${esc(m.nick)}</b> を残す？　ほかの子はみんないなくなる</div><button class="main" data-a="vsave" data-id="${m.id}">🏺 ${esc(m.nick)}を残して転生する</button><button data-a="vno21">やめる</button>`
    : `<button class="main" data-a="vokask21" data-v="${m.id}">🏺 この子を残す</button>`;
  return h;
}
document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || !S) return; const a = b.dataset.a, f = {
  vsee21: () => { vsee21 = +b.dataset.id; vok21 = false; }, vback21: () => { vsee21 = null; vok21 = false; },
  vokask21: () => { vok21 = +b.dataset.v; }, vno21: () => { vok21 = false; }, vskipask21: () => { vok21 = "skip"; },
  vsave: () => { vsee21 = null; vok21 = false; return true; }, vskip: () => { vsee21 = null; vok21 = false; return true; } }[a];
  if (!f) return; const pass = f(); if (pass) return; ev.stopImmediatePropagation(); render(); }, true);
// 転生の直前に、必ずバックアップを残す（あとで「やっぱり選びなおす」ができるように）
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="vsave"],[data-a="vskip"],[data-a="rebirth"]'); if (!b || !S || title) return;
  try { if (!S.__bk21) { S.__bk21 = 1; backup18(`転生する前（${S.day}日目）`); delete S.__bk21; } } catch (e) {} }, true);

// ---------- 14) 画面を描きなおしても、スクロールの位置を保つ（タップするたびに上に戻らない） ----------
{ const SC21 = [".stage", ".feed19", ".stage .ch19", ".modal .mbox", ".modal", "#pn", "#pg20", ".fl19"];
  const _r = render; render = function () {
    const keep = SC21.map(q => { const e = document.querySelector(q); return e && e.scrollTop ? [q, e.scrollTop] : null; }).filter(Boolean);
    _r.apply(this, arguments);
    keep.forEach(([q, t]) => { const e = document.querySelector(q); if (e && e.scrollHeight > e.clientHeight) e.scrollTop = t; });
  }; }

// ---------- 15) いらない魔物を手放す：💎DP か 🍖経験（仲間1体へ） ----------
let rel21 = { ids: [], step: "pick", mode: null, to: null };
const relDp21 = m => Math.round(((SHOP_PRICE[MON[m.sp].star] || SHOP_PRICE[Math.min(3, (MON[m.sp].rank || 0) + 2)] || 260) * 0.5 + 15 * m.lv) * [1, 1.1, 1.25, 1.5][rarI19(m)] * (m.shiny19 ? 1.5 : 1));
const relXp21 = m => Math.max(4, Math.round((3 * m.lv * (m.lv - 1) + (m.exp || 0)) * 0.5));
function relModal21() {
  const sel = rel21.ids.map(id => S.mons.find(m => m.id === id)).filter(Boolean); rel21.ids = sel.map(m => m.id);
  const head = `<h2>👋 魔物を手放す</h2>`;
  if (rel21.step === "pick") {
    const srt = { lvd: (a, b) => b.lv - a.lv, lva: (a, b) => a.lv - b.lv, rar: (a, b) => rarI19(b) - rarI19(a) || b.lv - a.lv }[mf21.sort] || ((a, b) => rarI19(a) - rarI19(b) || a.lv - b.lv);
    const ms = S.mons.filter(m => typeof mfOk21 !== "function" || mfOk21(m)).sort(srt);
    return head + `<div class="hint">手放す子をタップ（何体でも）。いなくなった子は戻らない</div>` + (typeof mfBar21 === "function" ? mfBar21() : "")
      + ms.map(m => { const on = rel21.ids.includes(m.id); return `<div class="row pick18 ${on ? "on" : ""}" data-a="rel21t" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:34px;height:34px;flex:0 0 auto")}<div class="tx"><b>${esc(m.nick)}</b>${rarTag19(m)}${m.shiny19 ? "✨" : ""} ${monName5(m)} Lv${m.lv}<small class="hint">💎${relDp21(m)}　🍖経験${relXp21(m)}${m.home == null ? "　控え" : "　" + esc(roomTitle(S, m.home))}</small></div><span class="pn18">${on ? "👋" : ""}</span></div>`; }).join("")
      + `<div class="mixbtn18"><button data-a="close">やめる</button><button class="main" data-a="rel21next" ${sel.length ? "" : "disabled"}>${sel.length}体を手放す ▶</button></div>`;
  }
  const dp = sel.reduce((a, m) => a + relDp21(m), 0), xp = sel.reduce((a, m) => a + relXp21(m), 0);
  let h = head + `<div class="box">${sel.map(m => `${esc(m.nick)}${rarTag19(m)} Lv${m.lv}`).join("・")}</div>
    <div class="lab2">どっちにする？</div><div class="chips20"><button class="chip20 ${rel21.mode === "dp" ? "on" : ""}" data-a="rel21m" data-v="dp">💎 DPにする（+${dp}）</button><button class="chip20 ${rel21.mode === "xp" ? "on" : ""}" data-a="rel21m" data-v="xp">🍖 仲間の経験にする（+${xp}）</button></div>`;
  if (rel21.mode === "xp") { const L = S.mons.filter(m => !rel21.ids.includes(m.id)).sort((a, b) => b.lv - a.lv);
    h += `<div class="lab2">経験をあげる仲間</div>` + L.map(m => { const on = rel21.to === m.id; let lv = m.lv, e = (m.exp || 0) + xp; while (e >= 6 * lv && lv < 99) { e -= 6 * lv; lv++; }
      return `<div class="row pick18 ${on ? "on" : ""}" data-a="rel21to" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:30px;height:30px;flex:0 0 auto")}<div class="tx"><b>${esc(m.nick)}</b>${rarTag19(m)} Lv${m.lv}${lv > m.lv ? ` <span class="good">→ Lv${lv}</span>` : ""}</div></div>`; }).join(""); }
  const ok = rel21.mode === "dp" || (rel21.mode === "xp" && rel21.to != null);
  h += rel21.step === "confirm" ? `<div class="box bad21b">本当に${sel.length}体を手放す？ もう戻らない${sel.length >= S.mons.length ? "<br><b>⚠ 魔物が1体もいなくなる（勇者を止められない）</b>" : ""}</div><button class="bad21" data-a="rel21go">👋 手放す</button><button data-a="rel21back">やめる</button>`
    : `<div class="mixbtn18"><button data-a="rel21back">◀ 選びなおす</button><button class="main" data-a="rel21ask" ${ok ? "" : "disabled"}>決める</button></div>`;
  return h;
}
function relDo21() { const sel = rel21.ids.map(id => S.mons.find(m => m.id === id)).filter(Boolean); if (!sel.length) return;
  try { backup18("魔物を手放す前"); } catch (e) {}
  if (rel21.mode === "dp") { const dp = sel.reduce((a, m) => a + relDp21(m), 0); S.dp += dp; toast(`👋 ${sel.length}体を手放して 💎+${dp}`); }
  else { const t = S.mons.find(m => m.id === rel21.to), xp = sel.reduce((a, m) => a + relXp21(m), 0); const rep = { lvups: [], evos: [] }, lv0 = t.lv; gainXp9(S, t, xp, rep); (rep.evos || []).forEach(e => queue.push({ k: "evo", ...e })); toast(`🍖 ${t.nick} Lv${lv0}→${t.lv}`); }
  sel.forEach(m => release5(S, m.id)); if (SW19 != null && !S.mons.find(m => m.id === SW19)) SW19 = null; CV.sig = ""; save(); }
document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || !S) return; const a = b.dataset.a, f = {
  rel21open: () => { rel21 = { ids: b.dataset.id ? [+b.dataset.id] : [], step: b.dataset.id ? "how" : "pick", mode: null, to: null }; SW19 = null; modal = relModal21; },
  rel21t: () => { const id = +b.dataset.id, i = rel21.ids.indexOf(id); if (i >= 0) rel21.ids.splice(i, 1); else if (rel21.ids.length < S.mons.length - 1) rel21.ids.push(id); else toast("1体は残してね"); },
  rel21next: () => { if (rel21.ids.length) rel21.step = "how"; }, rel21back: () => { rel21.step = rel21.step === "confirm" ? "how" : "pick"; },
  rel21m: () => { rel21.mode = b.dataset.v; }, rel21to: () => { rel21.to = +b.dataset.id; }, rel21ask: () => { rel21.step = "confirm"; },
  rel21go: () => { relDo21(); modal = null; } }[a];
  if (!f) return; ev.stopImmediatePropagation(); f(); render(); }, true);
// 入口：子をタップしたときの操作／魔物の一覧
sheet20 = (prev => function () { const h = prev(); if (!h || SW19 == null || S.mons.length < 2) return h; return h.replace('<button class="chip20" data-a="swcard">📋 くわしく</button>', `<button class="chip20" data-a="swcard">📋 くわしく</button><button class="chip20" data-a="rel21open" data-id="${SW19}">👋 手放す</button>`); })(sheet20);
monsModal = (prev => function () { return prev().replace('<button data-a="mixopen">🥚 配合</button></div>', '<button data-a="mixopen">🥚 配合</button><button data-a="rel21open">👋 まとめて手放す</button></div>'); })(monsModal);

// ---------- 16) 魔物の一覧にフィルターと並びかえ ----------
let mf21 = { sort: "room", rar: "all", apt: "all" };
try { Object.assign(mf21, JSON.parse(localStorage.getItem("chika-mf21") || "{}")); } catch (e) {}
const APTS21 = ["fight", "mine", "teach", "snipe", "watch", "cook", "trapw"];
function mfBar21() {
  const c = (k, v, l) => `<button class="chip20 ${mf21[k] === v ? "on" : ""}" data-a="mf21" data-k="${k}" data-v="${v}">${l}</button>`;
  return `<div class="mf21"><div class="chips20"><b>並び</b>${c("sort", "room", "部屋ごと")}${c("sort", "lvd", "Lv↓高い")}${c("sort", "lva", "Lv↑低い")}${c("sort", "rar", "レア順")}</div>
    <div class="chips20"><b>レア</b>${c("rar", "all", "全部")}${["SSR", "SR", "R", "N"].map(r => c("rar", r, r)).join("")}${c("rar", "shiny", "✨")}</div>
    <div class="chips20"><b>得意</b>${c("apt", "all", "全部")}${APTS21.filter(k => ROLEI18[k]).map(k => c("apt", k, ROLEI18[k][0])).join("")}</div></div>`;
}
const mfOk21 = m => (mf21.rar === "all" || (mf21.rar === "shiny" ? m.shiny19 : (m.rar19 || "N") === mf21.rar)) && (mf21.apt === "all" || aptOf18(m.sp) === mf21.apt || m.apt2 === mf21.apt);
monsModal = (prev => function () {
  let h = prev(); const i = h.indexOf('<div class="lab2">'); const head = i < 0 ? h : h.slice(0, i);
  const list = S.mons.filter(mfOk21); let body;
  if (mf21.sort === "room") { const g = {}; list.forEach(m => { const k = m.home == null ? -1 : m.home; (g[k] = g[k] || []).push(m); });
    body = Object.keys(g).map(Number).sort((a, b) => (a < 0) - (b < 0) || a - b).map(k => `<div class="lab2">${k < 0 ? "🪑 控え" : esc(roomTitle(S, k))}（${g[k].length}）</div>` + g[k].sort((a, b) => b.lv - a.lv).map(m => monRow(m)).join("")).join(""); }
  else { const s = { lvd: (a, b) => b.lv - a.lv, lva: (a, b) => a.lv - b.lv, rar: (a, b) => rarI19(b) - rarI19(a) || b.lv - a.lv }[mf21.sort];
    body = list.sort(s).map(m => monRow(m)).join(""); }
  return head.replace("<h2>👾 魔物（" + S.mons.length + "）</h2>", `<h2>👾 魔物（${list.length}/${S.mons.length}）</h2>`) + mfBar21() + (body || `<div class="box hint">あてはまる子がいない</div>`) + `<button data-a="close">閉じる</button>`;
})(monsModal);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="mf21"]'); if (!b) return; ev.stopImmediatePropagation(); mf21[b.dataset.k] = b.dataset.v; try { localStorage.setItem("chika-mf21", JSON.stringify(mf21)); } catch (e) {} render(); }, true);
// 一覧の上のボタンは短く（はみ出さない）
monsModal = (prev => function () { return prev().replace(">🪄 全体おまかせ<", ">⚙ おまかせの方針<").replace(">🪑 全員控えへ<", ">🪑 全員控え<").replace(">👋 まとめて手放す<", ">👋 手放す<"); })(monsModal);

// ---------- 17) 名前がかぶらないように（同じ名前が何体もいると見分けられない） ----------
newMon5 = (prev => function () { const m = prev.apply(this, arguments); try { if (typeof S !== "undefined" && S && S.mons) { const used = new Set(S.mons.map(o => o.nick));
  if (used.has(m.nick)) { const free = NICK5.filter(n => !used.has(n)); if (free.length) m.nick = free[Math.floor(Math.random() * free.length)];
    else { let k = 2; while (used.has(m.nick + k)) k++; m.nick = m.nick + k; } } } } catch (e) {} return m; })(newMon5);

// ---------- 部屋で子をえらんだら、その子が見える位置までスクロール（下の操作パネルに隠れない） ----------
{ let lastSel21 = null; const _r = render; render = function () { _r.apply(this, arguments); try {
  const cur = typeof SW19 !== "undefined" ? SW19 : null;
  if (cur != null && cur !== lastSel21) { const t = document.querySelector("#pg20 .tok20.sel"), pg = document.getElementById("pg20");
    if (t && pg) { const r = t.getBoundingClientRect(), pr = pg.getBoundingClientRect(); if (r.bottom > pr.bottom - 6) pg.scrollTop += r.bottom - pr.bottom + 12; else if (r.top < pr.top + 6) pg.scrollTop -= pr.top - r.top + 12; } }
  lastSel21 = cur;
} catch (e) {} }; }

// ---------- ベッドで治った子が、部屋の定員をこえて残らないように ----------
// （ベッドの子は定員に数えないので、治ると定員オーバーになることがある → 毎朝おまかせなら並べ直し、そうでなければ控えへ）
function fixOver21(S) {
  let moved = [];
  S.path.forEach((r, i) => { if (!r || r.kind !== "den") return;
    let res = residents5(S, i), cap = capOfSlot7(S, i); if (res.length <= cap) return;
    const ex = res.filter(m => !m.job && !restLeft9(S, m)).sort((a, b) => (a.job19 ? 1 : 0) - (b.job19 ? 1 : 0) || power13(a) - power13(b));
    while (res.length > cap && ex.length) { const m = ex.shift(); m.home = null; m.job19 = null; moved.push(m); res = residents5(S, i); cap = capOfSlot7(S, i); } });
  if (moved.length && afc19(S).daily) { try { autoAll19(S); } catch (e) {} }
  return moved;
}
{ const _r = render; render = function () { try { if (S && !title && !N && !stage && view === "day" && S.mons && S.path) { const mv = fixOver21(S); if (mv.length) { save(); if (!afc19(S).daily) setTimeout(() => toast(`🛏 治った ${mv.map(m => m.nick).join("・")} は部屋がいっぱいなので控えへ`), 300); } } } catch (e) {} _r.apply(this, arguments); }; }
{ const _sr = startRaid9; startRaid9 = function (S) { try { fixOver21(S); } catch (e) {} return _sr.apply(this, arguments); }; }
{ const _dj = dayJobs9; dayJobs9 = function (S, rep) { const r = _dj.apply(this, arguments); try { fixOver21(S); } catch (e) {} return r; }; }

// ---------- 部屋の場所ごと入れかえ（設備・住む子・方針・広さごと動く。入口と脇部屋は動かせない） ----------
let rsw21 = null;   // 入れかえ相手（確認待ち）
const swapOk21 = (S, i) => { const r = S.path[i]; return !!r && r.kind === "den" && i !== 0 && r.trait !== "entrance" && r.side == null; };
function swapRooms21(S, a, b) {
  if (!swapOk21(S, a) || !swapOk21(S, b) || a === b) return false;
  const A = S.path[a], B = S.path[b], KEEP = ["kind", "f", "corr", "side"];
  const pick = (r, keep) => { const o = {}; Object.keys(r).forEach(k => { if (keep === KEEP.includes(k)) o[k] = r[k]; }); return o; };
  const Amove = pick(A, false), Bmove = pick(B, false), Akeep = pick(A, true), Bkeep = pick(B, true);
  S.path[a] = Object.assign(Akeep, Bmove); S.path[b] = Object.assign(Bkeep, Amove);
  S.mons.forEach(m => { if (m.home === a) m.home = b; else if (m.home === b) m.home = a; });
  // 勇者の地図は部屋のuidについているので、部屋といっしょに動く（入れかえで地図は消えない）
  return true;
}
function swapBox21(i) {
  if (swapBox21.last !== i) { rsw21 = null; swapBox21.last = i; }
  if (!swapOk21(S, i)) return "";
  const others = dens20().filter(j => j !== i && swapOk21(S, j));
  if (!others.length) return "";
  const dm = j => typeof depthMul21 === "function" ? ` <small>×${depthMul21(S, j).toFixed(1)}</small>` : "";
  let h = `<div class="lab">🔀 部屋の場所を入れかえる</div><div class="hint">設備・住む子・方針・広さごと、場所が入れかわる（勇者に知られた地図もいっしょに動く）。奥の部屋ほど勇者を倒したときのDPが多い。</div><div class="chips20">`;
  h += others.map(j => `<button class="chip20 ${rsw21 === j ? "on" : ""}" data-a="rsw21" data-v="${j}">${esc(roomTitle(S, j))}${dm(j)}</button>`).join("") + `</div>`;
  if (rsw21 != null && others.includes(rsw21)) h += `<div class="box">「${esc(roomTitle(S, i))}」${dm(i)} ⇄ 「${esc(roomTitle(S, rsw21))}」${dm(rsw21)}<div class="pk"><button data-a="rsw21no">やめる</button><button class="main" data-a="rsw21go" data-v="${rsw21}">入れかえる</button></div></div>`;
  return h;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
  if (a !== "rsw21" && a !== "rsw21no" && a !== "rsw21go") return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (N) return;
  if (a === "rsw21") { const v = +b.dataset.v; rsw21 = rsw21 === v ? null : v; setTimeout(() => { const g = document.querySelector('[data-a="rsw21go"]'); if (g) g.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 30); }
  else if (a === "rsw21no") rsw21 = null;
  else { const j = +b.dataset.v, i = roomSel; if (swapRooms21(S, i, j)) { roomSel = roomOpen = j; rsw21 = null; save(); toast("🔀 部屋の場所を入れかえた"); } }
  render();
}, true);

// ---------- 最上位 SS（rank 3）：配合はLv12どうし・保管庫に持って帰れない ----------
RECIPE_LV[3] = 12;
// 種族の格は★の数で表す（レア度 N/R/SR/SSR とまぎれないように）：基本の★1〜★3、配合★3〜★4、最上位★5
RANK_NAME.splice(0, RANK_NAME.length, "★1", "★2", "★3", "★4", "★5");
const isSS22 = m => !!m && (MON[m.sp] || {}).rank === 3;
[["mine", "goldkobold sporerat"], ["teach", "mindlord ogremage"], ["watch", "stoneeye firebat"], ["trapw", "webgoblin stonespider"], ["cook", "ghostslime bogtroll"]]
  .forEach(([k, l]) => l.split(" ").forEach(sp => { APT18[sp] = k; }));
["goldkobold", "sporerat"].forEach(sp => MINERS11.add(sp));
{ const _sv = saveToVault18; saveToVault18 = function (S, id) { const m = S.mons.find(o => o.id === id); if (!vaultOk22(S)) { toast("契約を達成していないので残せない"); return; } if (isSS22(m)) { toast("👑 ★5の子は保管庫に持って帰れない"); return; } return _sv.apply(this, arguments); }; }
{ const _vm = vaultSaveModal18; vaultSaveModal18 = function () {
  const all = S.mons, ss = all.filter(isSS22); if (!ss.length) return _vm.apply(this, arguments);
  S.mons = all.filter(m => !isSS22(m)); let h; try { h = _vm.apply(this, arguments); } finally { S.mons = all; }
  return h.replace("</h2>", `</h2><div class="box">👑 ${ss.map(m => esc(m.nick)).join("・")}（★5）は、この周回だけの子。保管庫には持って帰れない</div>`);
}; }

// ---------- ズルを防ぐルール（11/15） ----------
// 保管庫に残せるのは、その周回で契約を1つ以上達成したときだけ（店のSSRを買ってすぐ転生、のくり返しを防ぐ）
function vaultOk22(S) { return !!S && S.mons && S.mons.length > 0; }   /* 11/24：倒れたときも保管庫に残せる（前は契約を達成しないと出ず、育てた子を残し損ねた） */
