/* ================= cost31：層（部屋）に置ける魔物を「大きさのコスト」で決める（エージェントM 11/29） =================
   本人 11/29 13時「小数点を使い始めたらわからんくなる。綺麗な数字で」＝整数のコスト、16時半「普通に数字でいい」＝見せ方は数字だけ。
   前は部屋の定員（頭数 4/6/8・広い巣穴で+1/段）で、ゴブリンも竜も同じ1体だった。これを2つの上限に置きかえる：
     ・合計の上限：その層にいる子のコストの合計。広げると+3（1回ごと）、刻印「広い巣穴」で+2/段
     ・1体の上限：天井の高さ。層の深さだけで決まり、広げても増えない
   上限は部屋ごと（2部屋の合計ではない）。どの段の数字を使うかは「2部屋で1段」：入口の層・第1層 → 8/6、第2・3層 → 10/10、第4・5層 → 12/12、
   第6・7層 → 16/16、第8・9層 → 24/16（本人 11/29 17:51「10部屋できてそのうち2部屋はコスト上限24よね？」、HANDOFF 17時50分）。
   寝床で寝ている子は数えない（前と同じ）。魔王（maou）は主の側なので0。
   主の間：合計32・1体16（前の「近衛2体まで」を置きかえ）。近衛と、どの層にも入らない大物（引き継ぎ・保管庫・配合で生まれた竜など）がここに住む。 */
/* スイッチ（まとめ役 11/29）：false のあいだは前の決まり（部屋の定員・近衛2体・加護+15%/層）と前の画面のまま。true でコストの決まり */
var COST_ON31 = true;   /* 層136で入れる（層135は false で公開） */
try { if (window.__cost31 != null) COST_ON31 = !!window.__cost31; } catch (e) {}   /* 検査用：ページの前に window.__cost31 = 0 を入れると前の決まりで動く */
var COST31 = {};   /* var・function にしておく：このファイルより前の所（読みこみ中のおまかせ等）から呼ばれても止まらないように */
[[1, "bat eyebat firebat rat sporerat"],
 [2, "eye eyespider fungus gemeater ghost ghostslime goblin gobx goldkobold imp jackal kobold lavaslime myconid nightspider ratking rotslime sapper shaman slime spider sporewraith webgoblin wolf wraitheye"],
 [3, "count emberskel ghoul hauntchest human lich mimic nightwolf noble salamander skeleton slimeknight stoneeye stonespider vampire"],
 [4, "berserker bonewarden gargoyle mindlord minerorc orc wolfrider"],
 [5, "bogtroll demon ifrit ogremage underlord"],
 [6, "chimera flamechimera golem rotlord vaultkeeper"],
 [0, "maou"], [8, "fortgolem"], [10, "bonedragon"], [12, "dragon"], [16, "elderdragon"]].forEach(([c, s]) => s.split(" ").forEach(k => { COST31[k] = c; }));
/* 表にない種族（これから足される子）：星の数から仮に（★1→2、★2→3…）。表に足すまでのつなぎ */
function cost31(m) { if (!COST_ON31) return 1; const sp = typeof m === "string" ? m : m && m.sp; if (COST31[sp] != null) return COST31[sp]; const st = (typeof MON !== "undefined" && MON[sp] && MON[sp].star) || 1; return Math.min(6, 1 + st); }
/* 段ごとの上限 [合計, 1体]（部屋 i の段＝floor(i/2)）。6段より深い所（10部屋をこえたら）は 合計24＋4/段・1体16 */
var COSTLV31 = [[8, 6], [10, 10], [12, 12], [16, 16], [24, 16]], COSTLORD31 = [32, 16], COSTEXP31 = 3, COSTWIDE31 = 2;
/* 12/3 本人「主の間における魔物のあれは魂の強化で増えるようにしたら」→ a：最初16 → 24 → 32 → 40。魂の祭壇（迷宮のタブ）に「👑 玉座の守り」 */
BOOK8.throne = { name: "玉座の守り", icon: "👑", base: 8, max: 3, grp: "d", text: lv => `主の間に置ける魔物 コスト合計${16 + 8 * lv}` }; BOOK8_IDS.push("throne");
function lordTot31(S0) { let lv = 0; try { lv = bookLv8(S0, "throne") || 0; } catch (e) {} return 16 + 8 * Math.min(3, lv); }
function depth31(S0, i) { let d = 0; for (let k = 0; k < i; k++) if (S0.path[k] && S0.path[k].kind === "den") d++; return d; }
function lim31(S0, i) { const r = S0.path[i]; if (!r) return { tot: 0, one: 0 };
  if (!COST_ON31) return r.kind === "den" ? { tot: capBase21(S0, i), one: 99 } : r.kind === "lord" ? { tot: 2, one: 99 } : { tot: 0, one: 0 };   /* スイッチ off：前の定員（頭数）。寝床の子は数えない＝前の capOfSlot7 と同じ */
  if (r.kind === "lord") return { tot: lordTot31(S0), one: COSTLORD31[1] };
  if (r.kind !== "den") return { tot: 0, one: 0 };
  const d = Math.floor(depth31(S0, i) / 2), b = d < COSTLV31.length ? COSTLV31[d] : [24 + 4 * (d - 4), 16];
  const wide = (S0.meta && S0.meta.book && S0.meta.book.wide) || 0;
  return { tot: b[0] + COSTEXP31 * (szOf18(r) - 1) + COSTWIDE31 * wide, one: b[1] }; }
/* 寝床で寝ている子（数えない） */
function bed31(S0, i) { try { return new Set(typeof inBed21 === "function" ? inBed21(S0, i) : []); } catch (e) { return new Set(); } }
/* 主の間にいる子：住んでいる大物＋近衛 */
function lordMons31(S0) { const li = lordIdx(S0), G = S0.guard30 || []; return S0.mons.filter(m => m.home === li || G.includes(m.id)); }
function used31(S0, i, ex) { const r = S0.path[i]; if (!r) return 0; const X = ex || [];
  if (r.kind === "lord") return lordMons31(S0).filter(m => !X.includes(m)).reduce((a, m) => a + cost31(m), 0);
  const B = bed31(S0, i); return S0.mons.filter(m => m.home === i && !B.has(m) && !X.includes(m)).reduce((a, m) => a + cost31(m), 0); }
function free31(S0, i) { return lim31(S0, i).tot - used31(S0, i); }
/* 置けないときの一言（置けるなら ""）。ex：同時に出ていく子（入れかえ） */
function why31(S0, i, m, ex) { const r = S0.path[i]; if (!r || (r.kind !== "den" && r.kind !== "lord")) return "置けない"; const L = lim31(S0, i), c = cost31(m);
  if (c > L.one) return `天井が低い（1体まで${L.one}）`;
  if (r.kind === "den" && m.home === i) return "";
  if (r.kind === "lord" && lordMons31(S0).includes(m)) return "";
  const u = used31(S0, i, [m].concat(ex || [])); if (u + c > L.tot) return `空きが足りない（あと${Math.max(0, L.tot - u)}）`;
  return ""; }
function ok31(S0, i, m, ex) { return !why31(S0, i, m, ex); }
/* 2体の入れかえができるか（控え＝null はいつでも入る） */
function swapOk31(S0, x, y) { const hx = x.home, hy = y.home; return (hy == null || ok31(S0, hy, x, [y])) && (hx == null || ok31(S0, hx, y, [x])); }
/* どの層の天井にも入らない（主の間に住むしかない）大物か */
function tooBig31(S0, m) { return !S0.path.some((r, i) => r && r.kind === "den" && cost31(m) <= lim31(S0, i).one); }
/* 画面に出す「コスト 6/8」 */
function costLab31(S0, i) { const L = lim31(S0, i); return `${S0.path[i] && S0.path[i].kind === "den" ? "この部屋 " : ""}コスト ${used31(S0, i)}/${L.tot}`; }
/* 前の「定員」の数を聞いてくる古い所（控えの警告など）向け：あと1でも空いていれば「もう1体入る」と答える。
   置く子が決まっている所は why31 / ok31 を使う（この数は頭数の目安でしかない） */
const capOld31 = capOfSlot7;
capOfSlot7 = (S0, i) => { if (!COST_ON31) return capOld31(S0, i); const r = S0.path[i]; if (!r) return 0; if (r.kind === "den") return residents5(S0, i).length + (free31(S0, i) >= 1 ? 1 : 0); return capOfSlot(S0, i); };
/* 置くとき・買ったとき・宝箱の卵：コストが入る部屋だけ。どの層にも入らない大物は主の間へ（本人OK：HANDOFF 13時） */
{ const _ps = placeScore11; placeScore11 = function (S0, m, i) { if (!ok31(S0, i, m)) return null; return _ps.apply(this, arguments); }; }
bestRoom9 = (prev => function (S0, sp, m) { const b = prev.apply(this, arguments); if (b != null) return b; const mm = m || { sp }; try { const li = lordIdx(S0); if (tooBig31(S0, mm) && ok31(S0, li, mm)) return li; } catch (e) {} return b; })(bestRoom9);
{ const _pi = placeIn9; placeIn9 = function (S0, m, i) { if (!ok31(S0, i, m)) return false; return _pi.apply(this, arguments); }; }
{ const _mv = moveMon7; moveMon7 = function (S0, id, i) { const m = S0.mons.find(o => o.id === id); if (m && i != null && m.home !== i && !ok31(S0, i, m)) return false; return _mv.apply(this, arguments); }; }
{ const _sw = swapMon7; swapMon7 = function (S0, a, b) { const A = S0.mons.find(o => o.id === a), B = S0.mons.find(o => o.id === b); if (A && B && !swapOk31(S0, A, B)) return false; return _sw.apply(this, arguments); }; }
{ const _pr = putRole18; putRole18 = function (S0, m, i, k) { if (m.home !== i && !ok31(S0, i, m)) return false; return _pr.apply(this, arguments); }; }
/* 部屋どうしの入れかえ（育成・部屋の画面）：コストが合わないときは一言 */
{ const _s = swapRole19; swapRole19 = function (S0, a, b) { const A = S0.mons.find(o => o.id === a), B = S0.mons.find(o => o.id === b);
  if (COST_ON31 && A && B && A.home !== B.home && !swapOk31(S0, A, B)) { const w = (B.home != null && why31(S0, B.home, A, [B])) || (A.home != null && why31(S0, A.home, B, [A])) || ""; try { toast(`入れかえられない：${w}`); } catch (e) {} return false; }
  return _s.apply(this, arguments); }; }
/* 控えの子と入れかえ（swap20）：入ってくる子が入るか */
{ const _s = swap20; swap20 = function (a, b) { const A = S.mons.find(m => m.id === a), B = S.mons.find(m => m.id === b);
  if (COST_ON31 && A && B && (A.home == null) !== (B.home == null)) { const In = A.home == null ? A : B, Out = In === A ? B : A, w = why31(S, Out.home, In, [Out]); if (w) { toast(`${In.nick}は入れない：${w}`); return; } }
  return _s.apply(this, arguments); }; }
/* 移す（育成の下の帯）：満室の言い方をコストの一言に */
act20 = (prev => function (a, d) { if (COST_ON31 && a === "mv20") { const m = S.mons.find(o => o.id === SW19), i = +d.v; if (m && i >= 0 && m.home !== i) { const w = why31(S, i, m); if (w) { toast(`${roomTitle(S, i)}：${w}`); return true; } m.home = i; m.job = null; m.job19 = null; toast(`${m.nick}を${roomTitle(S, i)}へ`); SW19 = null; CV.sig = ""; save(); return true; } }
  return prev.apply(this, arguments); })(act20);
/* 11/30 V（本人「主人の間におるやつ動かせない」）：🧭育成に「👑 主の間」の列。主の間に住む子（置けない大物など）は、育成の列にも控えにも出ず、
   選べないので移せなかった。押すと下の帯（移す・控えへ）が出る。どの層にも天井が足りない子は、帯の層が「天井が低い」になる */
growPage20 = (prev => function () { const h = prev.apply(this, arguments); try { if (!COST_ON31) return h; const li = lordIdx(S), ms = S.mons.filter(m => m.home === li); if (!ms.length) return h;
  const k = h.indexOf('<details class="adv20">'); if (k < 0) return h;
  const col = `<div class="col20 c-lord"><h4>👑 主の間 <small>${costLab31(S, li)}</small></h4><div class="mrow20">${ms.map(m => `<div class="mini20 r-${m.rar19 || "N"} ${SW19 === m.id ? "sel" : ""}" data-a="gm20" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:30px !important;height:30px !important;flex:0 0 auto")}<div><b>${esc(m.nick)}</b><small>Lv${m.lv} コスト${cost31(m)}${tooBig31(S, m) ? " 大物" : ""}</small></div></div>`).join("")}</div></div>`;
  return h.slice(0, k) + col + h.slice(k); } catch (e) { console.error(e); return h; } })(growPage20);
/* ---------- 上限をこえた子を、置ける所へ（前のセーブ・寝床から起きた子） ----------
   こえた層から、コストの大きい子を先に、いちばん近い深い層へ（本人「大きい子から深い層へ」）。深い層になければ手前の層、どこにもなければ
   主の間（入るなら）、それでもだめなら控え。📌固定の子は最後に動かす。返り値：{ moved:[[子, 行き先]], bench:[子] } */
function fixCost31(S0) { const out = { moved: [], bench: [] }; if (!S0 || !S0.path || !S0.mons) return out; const li = lordIdx(S0), dens = S0.path.map((r, i) => r && r.kind === "den" ? i : -1).filter(i => i >= 0);
  const pick = i => { const L = lim31(S0, i), B = bed31(S0, i), res = S0.mons.filter(m => m.home === i && !B.has(m)); const big = res.filter(m => cost31(m) > L.one);
    if (!big.length && res.reduce((a, m) => a + cost31(m), 0) <= L.tot) return null;
    const L2 = (big.length ? big : res).slice().sort((a, b) => (!!b.born86) - (!!a.born86) || (!!a.job) - (!!b.job) || cost31(b) - cost31(a) || power13(a) - power13(b)); return L2[0]; };
  dens.forEach(i => { for (let g = 0; g < 40; g++) { const m = pick(i); if (!m) break;
    const to = dens.filter(j => j > i).find(j => ok31(S0, j, m)) ?? dens.filter(j => j < i).reverse().find(j => ok31(S0, j, m)) ?? (tooBig31(S0, m) && ok31(S0, li, m) ? li : null);
    m.job = null; m.job19 = null; if (to == null) { m.home = null; out.bench.push(m); } else { m.home = to; m.job19h = to; out.moved.push([m, to]); } } });
  /* 主の間：近衛を足して32をこえたら、あとから選んだ近衛から外す */
  if (S0.guard30) { let g = 0; while (used31(S0, li) > lordTot31(S0) && S0.guard30.length && g++ < 20) S0.guard30.pop(); }
  /* 玉座の守り：上限より多く主の間に住んでいたら（前のセーブは32まで置けた）、入る部屋へ、なければ控えへ。軽い子から動かす */
  for (let g = 0; g < 40 && li >= 0 && used31(S0, li) > lordTot31(S0); g++) { const res = S0.mons.filter(m => m.home === li && !(S0.guard30 || []).includes(m.id)).sort((a, b) => cost31(a) - cost31(b) || power13(a) - power13(b)); const m = res[0]; if (!m) break;
    const to = dens.find(j => ok31(S0, j, m)); m.job = null; m.job19 = null; if (to == null) { m.home = null; out.bench.push(m); } else { m.home = to; m.job19h = to; out.moved.push([m, to]); } }
  return out; }
/* ux21 の fixOver21（寝床から起きた子が定員をこえたら控えへ）を置きかえる。控えへ回った子だけを返す（ux21 の「控えへ」の一言はそのまま使う） */
const fixOld31 = fixOver21;
fixOver21 = function (S0) { if (!COST_ON31) return fixOld31(S0); const r = fixCost31(S0); if (r.moved.length && S0 === S && !S0.sim23) note31(r.moved); return r.bench; };   /* sim23：おまかせの試算の写し（そこで動いても本物ではない） */
/* 動かした子のひと言（朝の画面で）。前のセーブを読んだときは、なぜ動いたかも書く */
var NOTE31 = null;
function note31(mv, first) { const by = {}; mv.forEach(([m, to]) => { (by[to == null ? "b" : to] = by[to == null ? "b" : to] || []).push(m.nick); });
  const t = Object.keys(by).map(k => `${by[k].join("・")} → ${k === "b" ? "控え" : +k === lordIdx(S) ? "主の間" : roomTitle(S, +k)}`).join("　");
  NOTE31 = (first ? "📐 部屋は「大きさのコスト」で数えるようになった。入りきらない子を移した：" : "📐 部屋のコストをこえたので移した：") + t; }
{ const _r = render; render = function () { const a = _r.apply(this, arguments); try { if (NOTE31 && S && !title && !N && !stage && view === "day") { const t = NOTE31; NOTE31 = null; setTimeout(() => { try { toast(t); } catch (e) {} }, 600); } } catch (e) {} return a; }; }
/* 前のセーブ：読んだときに一度だけ並べ直す（S.cost31 の印）。ui9 の load() はこのファイルより前に走るので、ここでも呼ぶ */
function migrate31(S0) { if (!COST_ON31 || !S0 || !S0.path || !S0.mons || S0.cost31) return; S0.cost31 = 1; const r = fixCost31(S0); if (S0 === S && (r.moved.length || r.bench.length)) note31(r.moved.concat(r.bench.map(m => [m, null])), true); }
{ const _er = ensureRoom7; ensureRoom7 = function (S0) { _er(S0); try { migrate31(S0); } catch (e) {} }; }
try { if (typeof S !== "undefined" && S) migrate31(S); } catch (e) {}
/* 夜：主の間に住む子は、近衛と同じく主のそばで戦う（fp30 は guard30 の子を主の間に出す） */
startNight8 = (prev => function (S0, rnd) { const N0 = prev.apply(this, arguments); try { const LI = lordIdx(S0); if (N0 && N0.mons) N0.mons.forEach(bm => { if (bm.ref && bm.ref.home === LI) { bm.home = bm.pos = LI; bm.guard30 = 1; } }); } catch (e) {} return N0; })(startNight8);
/* 札にコストの数字（本人 16時半「魔物の札にもコストの数字」） */
monCard = (prev => function (id) { const h = prev.apply(this, arguments); try { const m = S.mons.find(o => o.id === id); if (!m || !COST_ON31) return h; const tag = `<span class="cost31">コスト${cost31(m)}</span>`; return h.replace(/(<h2[^>]*>[\s\S]*?)(<\/h2>)/, `$1 ${tag}$2`); } catch (e) { return h; } })(monCard);
{ const st = document.createElement("style"); st.textContent = `.cost31{display:inline-block;font-size:11px;font-weight:700;color:#ffe2a8;background:#3a2a14;border:1px solid #8a6a3a;border-radius:6px;padding:0 5px;margin-left:4px;vertical-align:middle;white-space:nowrap}.cname .c31n{margin-left:6px;font-size:10px;opacity:.9}.lord9{color:#ffd36b;background:#3a2a10;border:1px solid #c99a3a;border-radius:6px;padding:1px 6px;display:inline-block;margin-top:2px}.tok20 .c31{position:absolute;right:2px;bottom:2px;font-size:10px;color:#ffe2a8;background:#000a;border-radius:4px;padding:0 3px;line-height:14px}`; document.head.appendChild(st); }
tok20 = (prev => function (m) { const h = prev.apply(this, arguments); if (!COST_ON31) return h; try { const k = h.lastIndexOf("</div>"); return h.slice(0, k) + `<span class="c31">${cost31(m)}</span>` + h.slice(k); } catch (e) { return h; } })(tok20);
/* ---------- 11/30 エージェントT2（Y2 のはじめての人の通し）：層に空きができたら、主の間に仮住まいの子を層へ ----------
   2日目に店で買ったゴブリンは、入口の層が 7/8（あと1）で入らず主の間へ行った（ここまでは正しい）。そのあと案内どおり第1層を掘っても
   主の間に住んだまま・新しい部屋は空っぽで、育成の画面からも「どこへ行った？」になった。主の間に住むのは、どの層にも入らない大物（tooBig31）と、
   空きがなくて仮に入った子だけ（近衛は層に住んだまま夜だけ主の間へ行く＝home は層）。そこで、掘った・広げたときに、仮住まいの子を
   空いた層へ移す（行き先は買ったときと同じ bestRoom9）。大物と📌固定の子は動かさない。返り値：[[子, 行き先]] */
function lordOutT2(S0) { const out = []; try { if (!COST_ON31 || !S0 || !S0.path || S0.sim23) return out; const li = lordIdx(S0); if (li < 0) return out;
  S0.mons.filter(m => m.home === li && !m.job && !tooBig31(S0, m)).sort((a, b) => power13(b) - power13(a)).forEach(m => {
    m.home = null; let to = null; try { to = bestRoom9(S0, m.sp, m); } catch (e) {}
    if (to == null || to === li || !S0.path[to] || S0.path[to].kind !== "den") { m.home = li; return; }
    m.home = to; m.job19 = null; m.job19h = to; out.push([m, to]); });
} catch (e) { console.error(e); } return out; }
/* 移したことは、掘った・広げたの一言のうしろに足す（その一言が先に出て上書きされるので、0.5秒待っても出なければ単独で出す） */
let LOUT_T2 = null;
const lordOutTx_T2 = mv => "👑 主の間にいた " + mv.map(([m, to]) => `${m.nick}→${roomTitle(S, to)}`).join("・");
{ const _t = toast; toast = function (t) { if (LOUT_T2 && typeof t === "string" && /^⛏/.test(t)) { t = t + "　" + LOUT_T2; LOUT_T2 = null; } return _t.call(this, t); }; }
const lordOutAfter_T2 = S0 => { if (S0 !== S) return; const mv = lordOutT2(S0); if (!mv.length) return; LOUT_T2 = lordOutTx_T2(mv); setTimeout(() => { if (LOUT_T2) { const t = LOUT_T2; LOUT_T2 = null; try { toast(t); } catch (e) {} } }, 500); };
{ const _d = dig9; dig9 = function (S0) { const r = _d.apply(this, arguments); if (r) lordOutAfter_T2(S0); return r; }; }
{ const _d = digSide11; digSide11 = function (S0) { const r = _d.apply(this, arguments); if (r) lordOutAfter_T2(S0); return r; }; }
{ const _e = expand18; expand18 = function (S0) { const r = _e.apply(this, arguments); if (r) lordOutAfter_T2(S0); return r; }; }
/* 朝にも一度：配合・お別れ・寝床から起きた子などで層に空きができていることがある（掘らない人でも、空けば層へ戻る） */
{ const _r = render; let lastDay = null; render = function () { try { if (COST_ON31 && S && !N && !title && !(typeof stage !== "undefined" && stage) && !modal && S.day !== lastDay) { lastDay = S.day; const mv = lordOutT2(S); if (mv.length) { setTimeout(() => { try { toast(lordOutTx_T2(mv)); } catch (e) {} }, 900); try { save(); } catch (e) {} } } } catch (e) {} return _r.apply(this, arguments); }; }
