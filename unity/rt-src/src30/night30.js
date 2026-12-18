// ================= night30：夜、勇者は層の中の道を1マスずつ進む =================
// 計算の中身（戦い・罠の強さ）は今までのものを使う。そのうえで：
//  ・勇者は入口→降り口の道を歩く（分かれ道で行き止まりに迷いこむことがある）
//    → 勇者AI（hero30）がある今は、地図を知らずに見た所だけで探して進む。隊列・相談・盗みの寄り道も hero30。ここは h.p30 を作る所と1マス進める所で hero30 を呼ぶだけ
//  ・魔物は自分のマスにいて、近く（5マス以内）に勇者が来たら寄っていく。戦えるのは隣のマス（弓・魔法は3マス）だけ
//  ・層の罠は、そのマスを踏んだときだけ効く
const T30 = { aggro: 7, melee: 1, range: 3, lostP: 0.32 };   /* 魔物は遠くからでも駆けつける（戦いが少なかった） */
/* BRAWL_ON37（エージェントR 11/30）：入口の乱戦を短くする（まとめ役の目安：層に入ったときの打ち合いは10秒以内）。
   前は、戦いが始まると7マス（約30m）以内の魔物がみんな駆けつけ、1手の計算どおり1マスずつ（戦い中は1手1秒）順に着いて加わった。
   後半の入口の層では、着くまでに5〜10秒、そのあいだ勇者は遠くの子を待つか手前の子と戦い、1回の乱戦が15〜30秒になっていた。
   ・駆けつけるのは call マス以内の子だけ（自分の広間に勇者が入ってきた子・もう向かっている子はそのまま）。遠い子は持ち場で待ち、勇者が進んできたら次の戦いになる
   ・向かうと決まった子は、すぐリアルタイムの戦いに入り、遠いうちは rush 倍の速さで駆ける（fp30 の rtJoin30・走る速さ）。向かっていない子が戦いに入るのは、勇者が join m まで来たときだけ
   window.__br37 = {call, rush, join} で試せる */
// 11/30 朝の入切（late、1本ずつ）：入口の乱戦 #3 25.4/26.3秒・#13 11.9/13.8・#14 16.2/20.0、夜 #3 95/129秒（倒れ方同じ）・#13 180秒で第8層/第5層
var BRAWL_ON37 = (typeof window !== "undefined" && window.__brawl37 != null) ? !!window.__brawl37 : true;
const BR37 = Object.assign({ call: 3, rush: 2.0, join: 7 }, (typeof window !== "undefined" && window.__br37) || {});
function br37call(N0, m, G, ph, inHall, bd, onRoute, D, pc) {
  if (inHall) { m.c37 = N0.t; return true; }   /* 自分の広間に入ってきた勇者には、広間の全員でかかる（待ち伏せはそのまま） */
  if (m.c37 != null && N0.t - m.c37 <= 2) { m.c37 = N0.t; return true; }   /* もう向かっている子は、途中でやめない */
  if (bd <= BR37.call) { m.c37 = N0.t; return true; }
  return false; }
/* BAL_ON37（エージェントR 11/30）：むずかしいの釣り合い。遊ぶ人（Q）の通し：3日目は勇者2人が何もできずに全滅 → 6日目は勇者3人に魔物が全滅・主が瀕死 → 12日目に主が倒れて終わり。
   bot（新しく始めて、昼はおまかせ・夜はリアルタイム）でも同じ崖が出た（1回目 勇者2/2倒れ・魔物0/6、2回目 勇者に魔物9/9倒され主が夜のあいだ0%）。
   ・fame：むずかしいの勇者の強さの倍率（DIFF15[1].fame。前は2.0）
   ・eh/em：序盤3回の傷の倍率（fp30 の early30H＝勇者が与える・early30M＝魔物が与える）を難易度ごとに。前はどの難易度も 勇者×0.45→0.63→0.82・魔物×1.2→1.12→1.06
   window.__bal37v = {fame, eh:{難易度:[3つ]}, em:{…}} で試せる */
// BAL_ON37 の決めた値（11/30 朝）：fame 1.4 だと bot の通しで魔物が3回とも圧勝、1.6 だと2〜4回目に勇者が圧勝（4回目に主が0%）→ あいだの 1.5。序盤の表は、1回目（勇者2人）だけ強め、2回目からなだらかに1へ。
//   むずかしいの4回目（12日目、隊が3→4人に増える回）で勇者が魔物を全滅させ主が0%になる崖が残ったので、4回目だけ勇者×0.62・魔物×1.15 に下げ/上げ、そこから1へ（bot 4本：主は4本とも12日目まで残る。前の版は9日目・12日目に終わり）
var BAL_ON37 = (typeof window !== "undefined" && window.__bal37 != null) ? !!window.__bal37 : true;
const BAL37 = Object.assign({ fame: 1.5, eh: { 0: [0.75, 0.6, 0.65, 0.72, 0.8, 0.88, 0.95], 1: [1.0, 0.7, 0.72, 0.62, 0.66, 0.72, 0.8, 0.88, 0.95] }, em: { 0: [1.1, 1.05, 1.0], 1: [1.0, 1.0, 1.0, 1.15, 1.12, 1.08, 1.04] } }, (typeof window !== "undefined" && window.__bal37v) || {});
/* NAP_ON37（エージェントR 11/30）：眠っている魔物で夜が止まる件の直し（下の「眠りから起きる」と、勇者が足を止める条件）。BRAWL_ON37 から分けた */
var NAP_ON37 = (typeof window !== "undefined" && window.__nap37 != null) ? !!window.__nap37 : true;
if (BAL_ON37) { try { DIFF15[1].fame = BAL37.fame; } catch (e) {} }
/* NORM_ON48（エージェントBL 12/1）：ふつうの釣り合い。本人の目安「ふつうは大体クリアできる。むずかしいはちゃんとやらんと。試練からは引き継ぎがないと厳しい」。
   はじめての人の流れ（first38、ふつう）を素直に遊ぶと（おまかせ・店で1体・掘る）、12日目（4回目、隊が3→4人に増える回）に勇者がだれも倒れずに主の間まで来て主が倒れた。
   ・fame：ふつうの勇者の強さの倍率（DIFF15[0].fame。前は1）
   ・eh/em：ふつうの傷の倍率（BAL37 の表のふつうの段を置きかえる。eh＝勇者が魔物に与える・em＝魔物が勇者に与える。10回目＝30日目まで。ボスの来る5回目・10回目は勇者を弱め・魔物を強めに）
   ・pFrom/pDel：人数の増え方、wv：隊の強さの数え方、lhp：主の体力（下に説明）
   window.__norm48＝0/1 で切りかえ、window.__norm48v = {fame, eh:[…], em:[…], …} で試せる。むずかしい以上は触らない
   決めた値（bot の素直な通し、SEED 2〜4本ずつ。表は scratchpad/BL/LOG.md）：fame 0.75（V1）だけでは12・15日目に終わる。人数−1・fame 0.6（V2）でも15日目のボスで終わる回がある。
   wv（V4）だけでは9日目に終わる回があった（主が Lv1・体力300のまま着かれると必ず倒れる）→ 全部を合わせて主の体力も伸ばす（V6：lhp 0.12、27日目・30日目に終わる）
   → 終盤（8〜10回目）の勇者をもう少し弱め、主の体力を 0.2 に（V7） */
/* NH_ON53（12/1）：何日か続けて遊ぶと、夜に勇者が入口で止まったまま夜が明けて帰る（T4 の何もしない遊び方。15・18・21・24日目が「戦う前に夜が明けて帰った」＝勝ち扱い）。
   計算の上では魔物は勇者のとなり（d30=1）なので、勇者は「戦い中」として1マスも進まない。ところが体どうしは14mほど離れていて（勇者は入口の通路、魔物は広間の持ち場）、
   リアルタイムの戦いは「広間の中どうし」でしか始まらないので、だれも動かないまま夜が明けた（読みこみ直すと体の位置が変わって起きないことが多い）。
   直し（下の勇者の1手）：となりに魔物がいて止まっている手が6手つづき、そのあいだリアルタイムの戦いが一度も起きなければ、その手は先へ進む（広間に入れば戦いが始まる）。?nh53=0 で前のまま */
var HB_ON61 = true;   /* HB_ON61（12/2）：計算では魔物がとなりなのに、勇者の体は入口の通路・魔物の体は広間で、体どうしの戦いが始まらないまま夜明けまで止まっていた（体の戦いは両方が広間にいるときだけ）。12手（数秒）戦いが起きなければ、勇者は1マス先（広間）へ進む。?hb61=0 で前のまま */
try { const q = /[?&]hb61(?:=(\d))?/.exec(location.search); if (q) HB_ON61 = q[1] !== "0"; } catch (e) {} try { window.__hb61 = HB_ON61; } catch (e) {}
var NH_ON53 = false;   /* まだ途中（12/1 夜：にらみ合いが半分ほど残る）。?nh53=1 で試せる */
try { const q = /[?&]nh53(?:=(\d))?/.exec(location.search); if (q) NH_ON53 = q[1] !== "0"; } catch (e) {} try { window.__nh53off = !NH_ON53; } catch (e) {}
var NORM_ON48 = (typeof window !== "undefined" && window.__norm48 != null) ? !!window.__norm48 : true;   /* bot の素直な通し（V7）・precheck が通ったので true（12/1 エージェントBL） */
const NORM48 = Object.assign({ fame: 0.7, eh: [0.75, 0.6, 0.65, 0.6, 0.5, 0.66, 0.7, 0.72, 0.7, 0.55], em: [1.1, 1.05, 1.0, 1.1, 1.2, 1.08, 1.08, 1.08, 1.08, 1.25], pFrom: 3, pDel: 1, wv: 1, lhp: 0.2 }, (typeof window !== "undefined" && window.__norm48v) || {});
/* lhp：ふつうだけ、主の最大体力を襲撃1回ごとに＋lhp（割合）。素直に遊ぶ人は主を鍛えない（bot の通しで30日まで主はLv1・体力300のまま）。
   勇者は日ごとに強くなるのに主だけ変わらず、隊が主の間に着いたら必ず倒れていた。かけらの「主の体力＋」と同じ所（kkFx25 の lhp）に足す */
if (NORM_ON48) kkFx25 = (prev => function (S0, key) { const v = prev.apply(this, arguments); try { if (key === "lhp" && NORM48.lhp && S0 && !S0.diff && ((S0.contract && S0.contract.lv) || 1) <= 1) return v + NORM48.lhp * (S0.raidNo || 0); } catch (e) {} return v; })(kkFx25);
/* wv：ふつうだけ、隊の強さの目安（logic19 の「3人ずつの組×組の数」）を、組の数（切り上げ）でなく人数÷3 で数える。
   前は3人→4人になった回（12日目・ボスの騎士が加わる15日目）に組が1→2になり、4人の隊が6人ぶんの強さに引き上げられていた（勇者の力 449→1069、Lv3→6.3）。それが12日目・15日目の崖 */
if (NORM_ON48) startRaid9 = (prev => function (S0) { if (!NORM48.wv || (S0 && S0.diff) || ((S0 && S0.contract && S0.contract.lv) || 1) > 1) return prev.apply(this, arguments);
  let k = 3; try { k = partySize5(S0) + (isBossRaid9(S0) ? 1 : 0); } catch (e) {} const w = Math.max(1, Math.ceil(k / 3)), f = Math.max(1, k / 3) / w;
  if (f >= 0.999) return prev.apply(this, arguments); const R0 = ROOMK19; ROOMK19 = n => R0(n) * f; try { return prev.apply(this, arguments); } finally { ROOMK19 = R0; } })(startRaid9);
/* 昼の予報のLv（estLv17）も同じ数え方に（予報と本番のLvがずれないように） */
if (NORM_ON48) estLv17 = (prev => function (S0, fc) { if (!NORM48.wv || (S0 && S0.diff) || ((S0 && S0.contract && S0.contract.lv) || 1) > 1 || !fc || !fc.jobs) return prev.apply(this, arguments);
  const k = fc.jobs.length, w = Math.max(1, Math.ceil(k / 3)), f = Math.max(1, k / 3) / w; if (f >= 0.999) return prev.apply(this, arguments);
  const R0 = ROOMK19; ROOMK19 = n => R0(n) * f; try { return prev.apply(this, arguments); } finally { ROOMK19 = R0; } })(estLv17);
if (NORM_ON48) { try { DIFF15[0].fame = NORM48.fame; BAL37.eh[0] = NORM48.eh; BAL37.em[0] = NORM48.em; } catch (e) {} }
/* 人数：ふつうだけ、pFrom 回目（0から）の襲撃から pDel 人少なく（2人より少なくはしない） */
if (NORM_ON48) partySize5 = (prev => S0 => { const v = prev(S0); try { if (S0 && !(S0.diff || 0) && ((S0.contract && S0.contract.lv) || 1) <= 1 && (S0.raidNo || 0) >= NORM48.pFrom) return Math.max(2, v - NORM48.pDel); } catch (e) {} return v; })(partySize5);
/* 序盤の倍率（n＝何回目の襲撃、0から）。表の長さより先は1。表にない難易度（試練〜）は null＝fp30 のいつもの式 */
function bal37early(k, n) { if (!BAL_ON37) return null; try { const d = (S && S.diff) || 0, T = BAL37[k][d]; return T ? (n < T.length ? T[n] : 1) : null; } catch (e) { return null; } }
// 部屋の手前の罠（R.trap24）は層の中のマスへ移したので、通路（階段）の計算からは外す
trapPow10 = (prev => function (S0, N0, i) { const R = S0.path[i]; if (!R || !R.trap24 || !R.trap24.length) return prev.apply(this, arguments); const sv = R.trap24; R.trap24 = []; try { return prev.apply(this, arguments); } finally { R.trap24 = sv; } })(trapPow10);
function path30(S0, N0, h, i) { const G = g30(S0, i), mid = (G.W - 1) >> 1, main = bfs30(G, [mid, 0], [mid, G.H - 1]) || [[mid, 0], [mid, G.H - 1]], on = new Set(main.map(c => c[0] + "," + c[1])), rnd = N0.rnd || Math.random;
  const eye = N0.heroes.some(x => x.st === "in" && x.sk && x.sk.eye), kn = typeof known10 === "function" && known10(S0, i), out = [];
  /* 分かれ道：知らない層では、1つの層で多くて2回まで、わき道に入りこむ（行き止まりまで行って戻る） */
  const br = []; main.forEach((c, k) => { if (k === 0 || k === main.length - 1) return; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = c[0] + dx, ny = c[1] + dy; if (g30at(G, nx, ny) && !on.has(nx + "," + ny)) br.push([k, nx, ny]); }); });
  const alc = typeof hasFac12 === "function" && hasFac12(S0.path[i], "alcove"); const pick = new Map(); if (!eye && !kn && (alc || rnd() < 0.25)) {   /* 横穴のある層ではよく迷う。ほかの層は分かれ道（近道の輪）でたまに */ (alc ? [0.55, 0.3] : [0.35]).forEach(pp => { if (br.length && rnd() < pp) { const b = br[Math.floor(rnd() * br.length)]; if (!pick.has(b[0])) pick.set(b[0], b); } }); }
  main.forEach((c, k) => { out.push(c); const b = pick.get(k); if (!b) return; const side = [[b[1], b[2]]], seen = new Set([b[1] + "," + b[2]]); let cur = [b[1], b[2]];
    for (let s = 0; s < 6; s++) { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, q]) => [cur[0] + a, cur[1] + q]).filter(q => g30at(G, q[0], q[1]) && !on.has(q[0] + "," + q[1]) && !seen.has(q[0] + "," + q[1])); if (!nb.length) break; cur = nb[Math.floor(rnd() * nb.length)]; seen.add(cur[0] + "," + cur[1]); side.push(cur); }
    out.push(...side, ...side.slice(0, -1).reverse(), c); h.lost30 = (h.lost30 || 0) + 1; if (!h.lsay30 && rnd() < 0.5) { h.lsay30 = 1; say5(N0, h.name, "こっちか…？", i); } });
  return { i, path: out, k: 0 }; }
/* 見通し（マス）：2つのマスのあいだが全部掘ってあるか。弓・魔法は見通しがないと撃てない（細い道では遠距離が弱い） */
function los30(G, a, b) { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 3; for (let k = 0; k <= n; k++) { const t = n ? k / n : 0, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; for (const [ox, oy] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) if (!g30at(G, Math.round(x + ox * 0.5), Math.round(y + oy * 0.5))) return false; } return true; }
function trapHit30(S0, N0, h, R, t) { const D = TRAP24[t[2]]; if (!D) return; const rnd = N0.rnd || Math.random, L = TLV24[t[3] || 0] || 1;
  const dis = 0.35 * ((h.sk && h.sk.disarm) || 0) + (typeof known10 === "function" && known10(S0, h.pos) ? 0.3 : 0); if (rnd() < dis) { say5(N0, h.name, "罠を外したぜ", h.pos); return; }
  const keep = (typeof keeper24 === "function" && keeper24(S0, h.pos) ? 1.3 : 1) * ((S0.pact30 || []).includes("trap") ? 0.6 : 1), prep = N0.prep23 && N0.prep23.trap ? 1.6 : 1, d = Math.round(trapBase24(S0) * D.dmg * L * 1.5 * keep * prep * (0.85 + rnd() * 0.3));
  const cor0 = h.cor; h.cor = h.pos; const wk = h.walk; h.walk = 0; (h.off = h.off || {})['c' + h.pos] = 1; N0.tseen29 && delete N0.tseen29[h.id + ':' + h.pos]; const tn0 = (N0.trap29 || []).length; hurtHero5(S0, N0, h, d, null); h.walk = wk; h.cor = cor0; (N0.trap29 || []).slice(tn0).forEach(e => { if (e.b === 'h' + h.id) e.ks = [t[2]]; });   /* 踏んだ罠だけを出す（その部屋の罠がぜんぶ同時に出ていた） */   /* 3Dの罠の演出が拾えるように、通路にいるあつかいで当てる */
  /* 落石：まわり（1マス以内）の勇者にも当たる。かたまって歩く隊列に強い */ if (D.aoe) { const G = g30(S0, h.pos); N0.heroes.forEach(o => { if (o === h || o.st !== "in" || o.pos !== h.pos || !o.c30 || !h.c30) return; if (Math.abs(o.c30[0] - h.c30[0]) + Math.abs(o.c30[1] - h.c30[1]) <= 1) { hurtHero5(S0, N0, o, Math.round(d * 0.7), null); if (o.st === "in" && D.stuck) o.stuck = Math.max(o.stuck || 0, 1); (N0.trap29 || (N0.trap29 = [])).push({ b: "h" + o.id, ks: ["rock"], t: N0.t }); } }); }
  /* 鳴子：魔物が気づいて、しばらくその勇者は大きく傷つく（不意打ち） */ if (D.amb && h.st === "in") { h.amb30 = Math.max(h.amb30 || 0, Math.round(D.amb * L)); }
  if (h.st !== "in") return; if (D.stuck) h.stuck = Math.max(h.stuck || 0, Math.round(D.stuck * L + (h.job === "thief" && D.thief ? D.thief : 0))); if (D.psn) h.poison = (h.poison || 0) + Math.round(trapBase24(S0) * D.psn * L);
  say5(N0, h.name, "痛っ、罠だ！", h.pos); pop10(N0, h.pos, D.ic + D.n + "！"); }
stepNight5 = (prev => function (S0, N0) {
  if (!N0 || N0.done || N0.scout || !S0.path.every((r, i) => g30(S0, i))) return prev.apply(this, arguments);
  // 魔物の居場所
  if (!N0.l30) { N0.l30 = 1; const HM = {}; N0.mons.forEach(m => { const i = m.home; if (!HM[i]) HM[i] = g30home(S0, i); const c = HM[i][m.ref.id]; m.c30 = c ? [c[0], c[1]] : [((g30(S0, i).W - 1) >> 1), 1]; }); }
  const LI = typeof lordIdx === "function" ? lordIdx(S0) : -1;   /* 主の間は前の部屋のまま（層の中を歩かない） */
  const heroes = N0.heroes.filter(h => h.st === "in" && h.walk == null && h.pos != null && h.pos !== LI);
  heroes.forEach(h => { if (!h.p30 || h.p30.i !== h.pos) h.p30 = typeof hero30Init === "function" ? hero30Init(S0, N0, h, h.pos) : path30(S0, N0, h, h.pos);   /* 勇者AI（hero30）：地図を知らずに探す。道は歩きながら作る（path30 は hero30 がないときの予備） */
    /* 逃げる勇者は、層の中を歩いて入口まで戻る（前は一瞬で前の層へ消えていた） */ if (h.flee && (!h.p30f || h.p30f.i !== h.pos)) { const G = g30(S0, h.pos), mid = (G.W - 1) >> 1, here = h.p30 && h.p30.i === h.pos && !h.p30f ? h.p30.path[h.p30.k] : [mid, G.H - 1], pp = (typeof hero30Flee === "function" ? hero30Flee(S0, N0, h, here) : bfs30(G, here, [mid, 0])) || [here, [mid, 0]];   /* 逃げ道は知っているマス（歩いてきた道）だけで */ h.p30f = { i: h.pos, path: pp, k: 0 }; } });
  // 魔物：近くの勇者へ寄る
  const byRoom = {}; heroes.forEach(h => (byRoom[h.pos] = byRoom[h.pos] || []).push(h));
  const distTo = {}; Object.keys(byRoom).forEach(i => { const G = g30(S0, +i); byRoom[i].forEach(h => { const c = h.flee && h.p30f ? h.p30f.path[h.p30f.k] : h.p30.path[h.p30.k]; h.c30 = c; distTo[h.id] = g30dist(G, c[0], c[1]); }); });
  const hid = [], held = [];
  N0.mons.forEach(m => { if (m.mto != null) m.d30 = 99;   /* となりの層へ向かっている子（mto）は、ここで数え直さないので「近い」の印を消す（前の d30=1 が残り、体は隠れていて戦えないのに、勇者が「敵が近い」で止まりつづけた：後半のセーブ7で蝙蝠1匹のために勇者4人が90秒。エージェントJ） */
    if (m.down || m.mto != null || m.pos === LI) return; const hs = byRoom[m.pos]; if (m.pos !== m.home && !hs) return; const G = g30(S0, m.pos); if (!m.c30 || m.pos !== m.home) { m.c30 = m.c30 || [((G.W - 1) >> 1), 1]; }
    if (!m.post30 || m.post30.p !== m.pos) m.post30 = { p: m.pos, c: m.c30.slice() };   /* 持ち場：魔物はふだん自分の広間で待ちかまえる */
    let best = null, bd = 1e9; (hs || []).forEach(h => { const d = distTo[h.id][m.c30[1] * G.W + m.c30[0]]; if (d >= 0 && d < bd) { bd = d; best = h; } });
    /* NAP_ON37：眠りから起きる（エージェントR 11/30）。採掘・特訓の部屋の子は夜のはじめ眠っていて（logic10 の sleep=1）、起きるのは1手の計算で殴りかかるときだけだった（logic11）。
       リアルタイムでは1手の殴り合いが止まるので、ずっと眠ったまま：1手では動かず、勇者は「3マス以内に魔物」で足を止め、体は振らない。
       Q（むずかしい12日目）：採掘のある入口の層で、勇者4人と魔物が36秒、だれの体力も動かず早送りのまま。勇者が2マスまで来るか、傷を負ったら起きる */
    if (NAP_ON37 && m.sleep > 0 && best && (bd <= 2 || m.hp < m.max)) { m.sleep = 0; try { say5(N0, m.ref.nick, "…んっ、敵か！", m.pos); } catch (e) {} }
    const ranged = m.role === "bow" || (m.s11 && m.s11.shot > 0) || m.job === "snipe", reach = ranged ? T30.range : T30.melee;
    const pc = m.post30.c, HC = hallMap30(G), ph = HC[pc[1] * G.W + pc[0]];
    /* 待ち伏せ：広間の魔物は、勇者が広間に入ってくるまで動かない。入ってきたら広間の全員でかかる（細い道の出口で囲む） */
    const onRoute = ph >= 0 && (hs || []).some(h => h.p30 && h.p30.path.some(c => HC[c[1] * G.W + c[0]] === ph));   /* 勇者の通り道にない広間の子は、待たずに迎え撃ちに出る */
    const gate30 = best && !best.flee && best.p30 && best.p30.i === best.pos && best.p30.k < 4;   /* 入口すぐ（層に入って4マス）では戦いを始めない */
    const inHall = ph >= 0 && (hs || []).some(h => h.c30 && HC[h.c30[1] * G.W + h.c30[0]] === ph), near = best && !gate30 && (!onRoute ? bd <= T30.aggro : ph >= 0 ? inHall || distTo[best.id][pc[1] * G.W + pc[0]] <= Math.max(1, reach) : distTo[best.id][pc[1] * G.W + pc[0]] <= 2 + reach);   /* となりの広間の子も、騒ぎを聞いて4マスまで駆けつける */
    let nearF = near || (best && !gate30 && N0.fight30 && N0.fight30[m.pos] && bd <= T30.aggro);   /* 同じ層で仲間が戦っていたら、7マスまで駆けつける（離れた所で棒立ちしていた） */
    if (BRAWL_ON37 && nearF && best) nearF = br37call(N0, m, G, ph, inHall, bd, onRoute, distTo[best.id], pc);   /* BRAWL_ON37：駆けつけるのは近くの子だけ（下の br37call） */
    if (inHall && !m.amb30) { m.amb30 = 1; (N0.amb30 = N0.amb30 || {})[m.pos] = 1; (hs || []).forEach(h => { if (h.c30 && HC[h.c30[1] * G.W + h.c30[0]] === ph && !h.ambd30) { h.ambd30 = 1; h.amb30 = 3; } }); }   /* 奇襲：広間に踏みこんだ勇者は、はじめの3手のあいだ大きく傷つく */   /* 勇者が持ち場の近くまで来たら襲う。入口の細い道まで追いかけていかない */
    if (best && !nearF && (m.c30[0] !== pc[0] || m.c30[1] !== pc[1]) && !(m.sleep > 0)) { const D = g30dist(G, pc[0], pc[1]); const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [m.c30[0] + a, m.c30[1] + b]).filter(q => g30at(G, q[0], q[1])).sort((p, q) => D[p[1] * G.W + p[0]] - D[q[1] * G.W + q[0]])[0]; if (nb) m.c30 = nb; bd = distTo[best.id][m.c30[1] * G.W + m.c30[0]]; }
    if (best && nearF && bd > reach && bd <= T30.aggro && !(m.sleep > 0)) { const D = distTo[best.id]; const occ = q => N0.mons.some(o2 => o2 !== m && !o2.down && o2.pos === m.pos && o2.c30 && o2.c30[0] === q[0] && o2.c30[1] === q[1]); const crowd = q => N0.mons.filter(o2 => o2 !== m && !o2.down && o2.pos === m.pos && o2.c30 && o2.c30[0] === q[0] && o2.c30[1] === q[1]).length; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [m.c30[0] + a, m.c30[1] + b]).filter(q => g30at(G, q[0], q[1]) && D[q[1] * G.W + q[0]] < bd && crowd(q) < (inHall ? 3 : 2)).sort((p, q) => D[p[1] * G.W + p[0]] - D[q[1] * G.W + q[0]])[0]; if (nb) { m.c30 = nb; bd--; } }   /* 1マスに1体：細い道では前後の2体しか届かない。広間なら四方から囲める */
    if (best && !nearF) { m.d30 = 99; if (hs) { m.down = true; m._h30 = 1; hid.push(m); } return; }
    m.d30 = best ? bd : 99; const blind = ranged && best && bd > 1 && !los30(G, m.c30, best.c30); m.blind30 = !!blind; const hallJoin = inHall && best && bd <= reach + 3;   /* 同じ広間で仲間が戦っているのに棒立ちしない：広間の子は全員でかかる（本人：味方が戦ってるのに棒立ち） */ if (hallJoin && bd > reach) m.d30 = reach; if (hs && (!(best && (bd <= reach || hallJoin)) || blind)) { m.down = true; m._h30 = 1; hid.push(m); } });   /* 勇者のいない層の魔物は隠さない（入ってきた瞬間の待ち伏せ・盗みの判定が効くように） */
  // 勇者：戦う相手がそばにいなければ、1マス進む（道の終わりまで来たら、いつもどおり次の層へ）
  heroes.forEach(h => { if (!h.flee) return; const F = h.p30f; if (F.k < F.path.length - 1) { if (h.stuck > 0) h.stuck--; else F.k++; h.c30 = F.path[F.k]; if (F.k < F.path.length - 1) { h.st = "hold30"; held.push(h); } } });
  (typeof hxRank30 === "function" ? heroes.slice().sort((a, b) => hxRank30(a) - hxRank30(b) || a.id - b.id) : heroes).forEach(h => { if (h.flee) return; if (h.rtBusy30 && typeof performance !== "undefined" && performance.now() - h.rtBusy30 < 400) { if (h.st === "in") { h.st = "hold30"; held.push(h); } return; }   /* 止めておく（そのまま次の層へ素通りしていた） */   /* リアルタイムで戦っている勇者は先へ進まない */ const P = h.p30, last = P.path.length - 1; let near = N0.mons.some(m => !m.down && m.pos === h.pos && m.d30 != null && m.d30 <= T30.range && !(NAP_ON37 && m.sleep > 0) && g30dist(g30(S0, h.pos), h.c30[0], h.c30[1])[m.c30[1] * g30(S0, h.pos).W + m.c30[0]] <= T30.range);
    if (near && (NH_ON53 || HB_ON61) && N0.rt30t != null && typeof performance !== "undefined" && performance.now() - N0.rt30t < 1500) {   /* リアルタイムで回っている夜だけ（予報の1手ずつの計算は前のまま） */ const busy = (h.rtBusy30 && typeof performance !== "undefined" && performance.now() - h.rtBusy30 < 2000); h.nh53 = busy ? 0 : (h.nh53 || 0) + 1; if (h.nh53 > (NH_ON53 ? 6 : 12)) { near = false; N0.nh53 = (N0.nh53 || 0) + 1; } } else h.nh53 = 0; if (near && typeof window !== "undefined" && window.__heroOut84 && window.__heroOut84(h)) near = false;   /* GATE_ON84：体がまだ広間の外の勇者は、止めずに中へ */   /* NH_ON53（12/1）：計算では魔物がとなりなのに、体どうしは離れていて本当の戦いが始まらず、勇者が夜明けまで入口で止まっていた。しばらく戦いが起きなければ先へ進む */
    if (h.flee || near) return;
    if (P.x30 && typeof hero30Step === "function") { if (h.stuck > 0) { h.stuck--; h.st = "hold30"; held.push(h); return; } const r = hero30Step(S0, N0, h); h.c30 = h.p30.path[h.p30.k]; if (r !== "go" && h.st === "in") { h.st = "hold30"; held.push(h); } return; }   /* 勇者AI：先頭は見ていない所を探し、ほかの子は隊列でついていく。"go" は降り口から次の層へ */
    if (P.k >= last) return;
    if (h.stuck > 0) { h.stuck--; h.st = "hold30"; held.push(h); return; }
    P.k++; const c = P.path[P.k], G = g30(S0, h.pos), t = (G.t || []).find(q => q[0] === c[0] && q[1] === c[1]); if (t && !(h.t30 = h.t30 || {})[h.pos + ":" + c[0] + "," + c[1]]) { h.t30[h.pos + ":" + c[0] + "," + c[1]] = 1; trapHit30(S0, N0, h, S0.path[h.pos], t); }
    if (h.st === "in" && P.k < last) { h.st = "hold30"; held.push(h); } });
  /* 位置で戦う：勇者は自分の届く所に敵がいるときだけ戦う（細い道のうしろの勇者は手が出せない）。近接は1マス、弓・魔法は見通せる3マス、僧侶は仲間が戦っていれば */
  const engaged = new Set(); heroes.forEach(h => { if (h.st !== "in" || !h.c30) return; const G = g30(S0, h.pos), rg = h.job === "hunter" || h.job === "mage" ? 3 : 1, D = distTo[h.id]; if (!D) return;
    const ok = N0.mons.some(m => !m.down && m.pos === h.pos && m.c30 && D[m.c30[1] * G.W + m.c30[0]] >= 0 && D[m.c30[1] * G.W + m.c30[0]] <= rg && (rg === 1 || los30(G, h.c30, m.c30))); if (ok) engaged.add(h); h.blind30 = ok ? 0 : 1; });
  heroes.forEach(h => { if (h.st !== "in" || !h.c30 || engaged.has(h)) return; if (h.job === "priest" && heroes.some(o => o.pos === h.pos && engaged.has(o))) return; if (heroes.some(o => o !== h && o.pos === h.pos && engaged.has(o))) { h.st = "hold30"; held.push(h); } });
  heroes.forEach(h => { if (h.amb30 > 0) h.amb30--; h.flank30 = 0; if (!h.c30) return; h.flank30 = N0.mons.filter(m => !m.down && m.pos === h.pos && m.c30 && Math.abs(m.c30[0] - h.c30[0]) + Math.abs(m.c30[1] - h.c30[1]) <= 1).length; });   /* 囲まれた勇者は受けるダメージが増える（広間で待ちかまえると有利） */
  N0.fight30 = {}; N0.mons.forEach(m => { if (!m.down && m.d30 != null && m.d30 <= T30.range) N0.fight30[m.pos] = 1; });
  try { tac30(S0, N0, heroes); } catch (e) { console.warn('tac30', e); }
  const r = prev.apply(this, arguments);
  hid.forEach(m => { if (m._h30) { m.down = false; m._h30 = 0; } });
  held.forEach(h => { if (h.st === "hold30") h.st = "in"; });
  if (N0.done && held.some(h => h.st === "in") && !N0.lord.down && N0.t < MAX_T5) { N0.done = false; }
  if (N0.done) held.forEach(h => { if (h.st === "in") h.st = "escaped"; });   /* 12/3 監査8：立ち止まり中（hold30）に夜が閉じた子は "in" のまま残り、決着の1行・持ち逃げ・地図では数えず、結果では「逃げられた」に数えていた。基本の決着と同じく escaped に */
  return r; })(stepNight5);

/* 囲み：2体以上にかこまれた勇者は、1体ふえるごとに受けるダメージ+20%。細い道では囲めないので、広間で戦うほど有利 */
/* BAL_ON37：リアルタイムの一撃（N0._rt30）には1手の「囲み」を掛けない。リアルタイムは体の向きで横×1.3・背中×1.6 を自分で決めているので二重になり、
   勇者が2人の夜（1回目の襲撃）ほど入口で囲まれて一撃が2倍以上になり、何もできずに溶けていた（3人になると急に崩れない＝2回目で崖） */
hurtHero5 = (prev => function (S0, N0, h, d, killer) { if (h && h.flank30 >= 2 && d > 0 && !(BAL_ON37 && N0 && N0._rt30)) d =Math.round(d * (1 + 0.4 * (h.flank30 - 1))); if (h && h.amb30 > 0 && d > 0) d = Math.round(d * 1.6); return prev.call(this, S0, N0, h, d, killer); })(hurtHero5);

/* マスごとの広間の番号（広間でなければ -1）。形が変わったら作り直す */
function hallMap30(G) { if (G._hm30 && G._hm30.c === G.c) return G._hm30.m; const m = new Int16Array(G.W * G.H).fill(-1); let id = 0; for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) { if (g30at(G, x, y) !== 2 || m[y * G.W + x] >= 0) continue; const q = [[x, y]]; m[y * G.W + x] = id; while (q.length) { const [cx, cy] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; if (g30at(G, nx, ny) === 2 && m[ny * G.W + nx] < 0) { m[ny * G.W + nx] = id; q.push([nx, ny]); } }); } id++; } G._hm30 = { c: G.c, m }; return m; }

/* 人間は細い道では戦いにくい（武器を振り回せない・隊列が組めない）：勇者の一撃は道の上だと2割弱い。魔物の住みかなので魔物はそのまま */
hitMon5 = (prev => function (S0, N0, m, d, h) { try { if (h && h.c30 && d > 0) { const G = g30(S0, h.pos); if (G && g30at(G, h.c30[0], h.c30[1]) === 1) d = d * 0.8; } } catch (e) {} return prev.call(this, S0, N0, m, d, h); })(hitMon5);

/* 決着がついた後の空白を飛ばす：残った勇者がみんな逃げている、または戦える魔物がもういないときは、待たずに先まで進める（本人：意味ない時間が流れる） */
stepNight5 = (prev => function (S0, N0) { const r = prev.apply(this, arguments); try { let guard = 0;
  const live = () => N0.heroes.filter(h => h.st === "in" || h.st === "hold30" || (h.walk != null && h.st !== "dead" && h.st !== "escaped" && h.st !== "down"));
  const blank = () => { const L = live(); if (!L.length || N0.done) return false; const LI = typeof lordIdx === "function" ? lordIdx(S0) : -1; if (L.some(h => h.pos === LI)) return false; if (L.every(h => h.flee)) return !N0.mons.some(m => !m.down && L.some(h => m.pos === h.pos && m.d30 != null && m.d30 <= 3)); return false; };
  while (blank() && guard++ < 300) prev.call(this, S0, N0); } catch (e) {} return r; })(stepNight5);

/* ===================== 戦いの駆け引き（本人：戦闘はこだわる。拮抗したら横腹を突きに行く、それを止めにも行く） =====================
   ・打ち合い：となりのマスどうしの勇者と魔物は1対1で組み、その相手だけを叩きあう（だれが誰と戦っているか分かる）
   ・拮抗：組んで2手以上、体力の残りが近いとき。あいている魔物が勇者の横へ回りこむ（横腹は1.5倍）。逆に、あいている勇者が魔物の横を突く（1.4倍）
   ・阻止：横へ回りこもうとする子には、あいている相手側の子が止めに入る。止められたら横腹にはならず、止めた子と打ち合う */
function tac30(S0, N0, heroes) { const T = N0.tac30 || (N0.tac30 = { duel: {}, said: {} });
  N0.mons.forEach(m => { m.vsH30 = null; m.flk30 = null; m.icp30 = null; }); N0.heroes.forEach(h => { h.vsM30 = null; h.flkM30 = null; h.icp30 = null; h.icpH30 = null; });
  const say = (k, who, txt, i, kind) => { if (T.said[k]) return; T.said[k] = N0.t; try { say5(N0, who, txt, i); pop10(N0, i, txt, kind || "info"); } catch (e) {} (N0.tac30ev = N0.tac30ev || []).push({ t: N0.t, k, txt }); };
  const md = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  const rangedM = m => m.role === "bow" || (m.s11 && m.s11.shot > 0) || m.job === "snipe";
  const meleeH = h => !(h.job === "hunter" || h.job === "mage" || h.job === "priest");
  const seen = {}, nextDuel = {};
  heroes.forEach(h => { if (!h.c30 || seen[h.pos]) return; seen[h.pos] = 1; const i = h.pos; if (rtOn30(N0, i)) return; const G = g30(S0, i);
    const Hs = heroes.filter(x => x.pos === i && x.c30 && !x.flee && x.hp > 0 && (x.st === "in" || x.st === "hold30"));
    const Ms = N0.mons.filter(m => m.pos === i && m.c30 && m.hp > 0 && (!m.down || m._h30) && !(m.sleep > 0));
    if (!Hs.length || !Ms.length) return;
    // 1) 打ち合いの組（近い順に1対1）
    const cand = []; Hs.forEach(x => Ms.forEach(m => { if (!m._h30 && !rangedM(m) && md(x.c30, m.c30) <= 1) cand.push([md(x.c30, m.c30) + (T.duel[x.id + ":" + m.ref.id] ? -0.5 : 0), x, m]); })); cand.sort((p, q) => p[0] - q[0]);
    const usedH = new Set(), usedM = new Set(), pairs = [];
    cand.forEach(([, x, m]) => { if (usedH.has(x) || usedM.has(m)) return; usedH.add(x); usedM.add(m); x.vsM30 = m.ref.id; m.vsH30 = x.id; const k = x.id + ":" + m.ref.id; nextDuel[k] = (T.duel[k] || 0) + 1; pairs.push([x, m, nextDuel[k]]); });
    // 1b) 交代：組んだ相手に押されて体力が1/4を切った子は下がり、あいている仲間が代わりに出る（下がった子は狙われにくい）
    pairs.forEach(pr => { const [x, m] = pr;
      if (m.hp / m.max < 0.25) { const r = Ms.filter(o => !usedM.has(o) && !rangedM(o) && o.hp / o.max > 0.5 && md(o.c30, x.c30) <= 3).sort((p, q) => md(p.c30, x.c30) - md(q.c30, x.c30))[0];
        if (r) { usedM.add(r); r.vsH30 = x.id; x.vsM30 = r.ref.id; m.vsH30 = null; m.rest30 = N0.t; if (r._h30) { r.down = false; r._h30 = 0; } r.swc30 = N0.t; pr[1] = r; say("sw" + m.ref.id, r.ref.nick, "代われ、" + m.ref.nick + "！", i, "info"); } }
      if (x.hp / x.max < 0.25 && !x.boss) { const r = Hs.filter(o => !usedH.has(o) && meleeH(o) && o.hp / o.max > 0.5).sort((p, q) => md(p.c30, m.c30) - md(q.c30, m.c30))[0];
        if (r) { usedH.add(r); r.vsM30 = pr[1].ref.id; pr[1].vsH30 = r.id; x.vsM30 = null; x.rest30 = N0.t; if (r.st === "hold30") r.st = "in"; r.swc30 = N0.t; pr[0] = r; say("sW" + x.id, r.name, "下がれ、" + x.name + "！", i); } } });
    // 2) 拮抗している組を1つ選ぶ（長く続いている順）
    const even = pairs.filter(([x, m, n]) => n >= 2 && Math.abs(x.hp / x.max - m.hp / m.max) < 0.35).sort((p, q) => q[2] - p[2])[0]; if (!even) return;
    const [x, m] = even, D = g30dist(G, x.c30[0], x.c30[1]);
    // 3) 魔物が横腹へ
    const freeM = Ms.filter(f => !usedM.has(f) && !rangedM(f) && D[f.c30[1] * G.W + f.c30[0]] >= 0 && D[f.c30[1] * G.W + f.c30[0]] <= 4).sort((p, q) => D[p.c30[1] * G.W + p.c30[0]] - D[q.c30[1] * G.W + q.c30[0]]);
    const f = freeM[0];
    if (f) { f.flk30 = x.id; usedM.add(f);
      if (md(f.c30, x.c30) > 1) { const occ = q => N0.mons.some(o => o !== f && o.hp > 0 && !o.down && o.pos === i && o.c30 && o.c30[0] === q[0] && o.c30[1] === q[1]); const cur = D[f.c30[1] * G.W + f.c30[0]];
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [f.c30[0] + a, f.c30[1] + b]).filter(q => g30at(G, q[0], q[1]) && D[q[1] * G.W + q[0]] >= 0 && D[q[1] * G.W + q[0]] < cur && !occ(q)).sort((p, q) => D[p[1] * G.W + p[0]] - D[q[1] * G.W + q[0]])[0]; if (nb) f.c30 = nb; }
      if (f._h30) { f.down = false; f._h30 = 0; } f.d30 = md(f.c30, x.c30);
      say("f" + f.ref.id + ":" + x.id, f.ref.nick, "横ががら空きだ！", i, "bad");
      // 4) 勇者が止めに入る
      const Df = g30dist(G, f.c30[0], f.c30[1]), dF = y => { const v = Df[y.c30[1] * G.W + y.c30[0]]; return v >= 0 ? v : 99; };
      const g = md(f.c30, x.c30) <= 3 ? Hs.filter(y => !usedH.has(y) && y !== x && dF(y) <= 3).sort((p, q) => (meleeH(q) - meleeH(p)) || dF(p) - dF(q))[0] : null;   /* 止めに入るのは、回りこむ子が近くまで来ていて、すぐそばにいる勇者だけ（後ろの勇者が遠くの魔物へ走っていた） */
      if (g) { g.icp30 = f.ref.id; f.icp30 = g.id; usedH.add(g); if (g.st === "hold30") g.st = "in"; say("i" + g.id + ":" + f.ref.id, g.name, "させるか！", i); }
      return; }
    // 5) 魔物があいていなければ、勇者が魔物の横腹へ。あいている魔物（弓でも）が止めに入る
    const Dm = g30dist(G, m.c30[0], m.c30[1]), dM = y => { const v = Dm[y.c30[1] * G.W + y.c30[0]]; return v >= 0 ? v : 99; };
    const g2 = Hs.filter(y => !usedH.has(y) && y !== x && dM(y) <= 3).sort((p, q) => (meleeH(q) - meleeH(p)) || dM(p) - dM(q))[0];
    if (g2) { g2.flkM30 = m.ref.id; usedH.add(g2); if (g2.st === "hold30") g2.st = "in"; say("F" + g2.id + ":" + m.ref.id, g2.name, "回りこめ！", i);
      const Dg = g30dist(G, g2.c30[0], g2.c30[1]), f2 = Ms.filter(o => !usedM.has(o) && !rangedM(o) && Dg[o.c30[1] * G.W + o.c30[0]] >= 0 && Dg[o.c30[1] * G.W + o.c30[0]] <= 3)[0]; if (f2) { f2.icp30 = g2.id; g2.icpH30 = f2.ref.id; if (f2._h30) { f2.down = false; f2._h30 = 0; } say("I" + f2.ref.id + ":" + g2.id, f2.ref.nick, "通さない！", i, "info"); } } });
  T.duel = nextDuel; }
/* 叩く相手を、組んだ相手にする（前は部屋の勇者からでたらめに選んでいた） */
monHit11 = (prev => function (S, N, m, h, d) { try { if (m && !m.aoe && !(m.fx && (m.fx.all || m.fx.two))) { const by = id => N.heroes.find(o => o.id === id && o.st === "in" && o.pos === m.pos && o.walk == null);
  let t = null; if (h && h.rest30 && N.t - h.rest30 <= 1 && m.vsH30 == null) { const alt = N.heroes.find(o => o !== h && o.st === "in" && o.pos === m.pos && o.walk == null && !(o.rest30 && N.t - o.rest30 <= 1)); if (alt) h = alt; } if (m.icp30 != null) t = by(m.icp30); if (!t && m.flk30 != null) { t = by(m.flk30); if (t) d *= 1.5; } if (!t && m.vsH30 != null) t = by(m.vsH30); if (t) h = t; } } catch (e) {} return prev.call(this, S, N, m, h, d); })(monHit11);
target19 = (prev => function (S, N, h, foes, rnd) { try { if (foes.length > 1) { const nr = foes.filter(m => !(m.rest30 && N.t - m.rest30 <= 1)); if (nr.length && nr.length < foes.length) foes = nr; } const f = id => foes.find(m => m.ref && m.ref.id === id); const t = (h.icpH30 != null && f(h.icpH30)) || (h.icp30 != null && f(h.icp30)) || (h.flkM30 != null && f(h.flkM30)) || (h.vsM30 != null && f(h.vsM30)); if (t) return t; } catch (e) {} return prev.apply(this, arguments); })(target19);
hitMon5 = (prev => function (S, N, m, d, h) { try { if (h && m && m.ref && h.flkM30 === m.ref.id && h.icpH30 == null) d *= 1.4; } catch (e) {} return prev.call(this, S, N, m, d, h); })(hitMon5);
/* 横へ回りこむ子・止めに入る子は、前列の数に入っていなくても戦う */
front19 = (prev => function (S, N) { const r = prev.apply(this, arguments); try { N.mons.forEach(m => { if (!m.down && (m.flk30 != null || m.icp30 != null)) { m.idle19 = false; m.front19 = true; } }); } catch (e) {} return r; })(front19);
/* ===================== 体の強さ（人間＝1）。本人：「基本的な価値観での計算」。全員を人間ばなれさせるのではない =====================
   agi：速さと反応（移動・振りの速さ・かわす力）／reach：手の届く長さ(m)／ranged：離れて戦う
   勇者は鍛えた人間：普通の人より上で、レベルで上がる（職でちがう） */
const BODY30 = {
  slime: [0.45, 1.0], rotslime: [0.4, 1.0], lavaslime: [0.5, 1.1], ghostslime: [0.8, 1.0], gemeater: [0.5, 1.1], slimeknight: [0.8, 1.6],
  goblin: [0.95, 1.1], webgoblin: [1.0, 1.1], sapper: [1.0, 1.1], kobold: [1.1, 1.1], goldkobold: [1.2, 1.1], imp: [1.6, 0.9],
  orc: [1.0, 1.5], minerorc: [0.95, 1.5], berserker: [1.5, 1.6], bogtroll: [0.9, 2.0], ogremage: [0.9, 1.8], shaman: [0.9, 1.2],
  bat: [1.9, 0.8], firebat: [1.9, 0.8], eyebat: [1.8, 0.8], rat: [1.5, 0.6], sporerat: [1.4, 0.6], ratking: [1.2, 0.9],
  wolf: [1.8, 1.0], nightwolf: [2.0, 1.0], jackal: [1.9, 0.9], wolfrider: [1.7, 1.8], chimera: [1.6, 2.2], flamechimera: [1.7, 2.2],
  spider: [1.4, 1.2], nightspider: [1.6, 1.2], eyespider: [1.5, 1.2], stonespider: [1.0, 1.3],
  skeleton: [0.85, 1.3], emberskel: [0.9, 1.3], bonewarden: [0.9, 1.8], ghoul: [1.3, 1.1], ghost: [1.2, 1.0], wraitheye: [1.0, 1.0], sporewraith: [1.1, 1.0],
  vampire: [2.2, 1.2], count: [2.4, 1.3], lich: [0.9, 1.2], underlord: [1.4, 2.0], bonedragon: [1.2, 2.8], hauntchest: [0.8, 1.3],
  myconid: [0.5, 1.0], fungus: [0.3, 1.0], rotlord: [0.7, 2.0],
  mimic: [0.7, 1.4], golem: [0.7, 2.0], fortgolem: [0.65, 2.4], gargoyle: [1.0, 1.4], vaultkeeper: [0.6, 1.8], stoneeye: [0.6, 1.0],
  eye: [0.8, 1.0], mindlord: [1.3, 1.4], ifrit: [1.5, 1.6], salamander: [1.2, 1.3],
  dragon: [1.3, 3.0], elderdragon: [1.6, 3.2], maou: [2.0, 2.2] };
const BODYFAM30 = { slime: 0.5, demon: 1.0, beast: 1.6, undead: 0.9, nature: 0.8, matter: 0.6, dragon: 1.3 };
/* SH_ON84（12/6 本人「近接のはずがめっちゃ遠距離攻撃してる」）：オーク・ゴブリンなど近接の種族は、投げのスキル（shot）があっても弓の子にしない（6.5m先から撃っていた） */
var SH_ON84 = true; try { const q = /[?&]sh84(?:=(\d))?/.exec(location.search); if (q) SH_ON84 = q[1] !== "0"; } catch (e) {}
function body30(o, isHero) { let B, ranged, heal;
  if (isHero) { const j = o.job; B = (HEROBODY30[j] || [1.2, 1.2, 1.1, 1.1, 1, 1.1, 1.1, 0.6]).slice(); const g = (1 + 0.03 * Math.max(0, (o.lv || 1) - 1)) * (o.boss ? 1.25 : 1); for (let k = 0; k < 8; k++) if (k !== 4) B[k] *= g; ranged = j === "hunter" || j === "mage"; heal = !!(o.sk && o.sk.heal); }
  else { const sp = o.sp; B = (BODY30V2[sp] || [1, 1, 1, 1, 1, 1, 1, 1]).slice(); const g = 1 + 0.02 * Math.max(0, ((o.ref && o.ref.lv) || 1) - 1); for (let k = 0; k < 8; k++) if (k !== 4) B[k] *= g; ranged = o.role === "bow" || (o.s11 && o.s11.shot > 0 && !(SH_ON84 && /tank|sword|rove/.test(((MON[sp] || {}).role) || ""))) || o.job === "snipe" || /lich|eye|shaman|ogremage|wraitheye|mindlord/.test(sp); heal = !!(o.fx && o.fx.heal); }
  const [run, agi, str, tough, size, stam, brave, mag] = B, melee = 1.45 * Math.pow(size, 0.55) + (isHero && (o.job === "knight" || o.job === "warrior") ? 0.35 : 0);
  return { run, agi, str, tough, size, stam, brave, mag, reach: ranged ? 6.5 : melee, melee, ranged, heal, magic: isHero ? (o.job === "mage" || o.job === "priest") : MAGIC_SP30.test(o.sp || "") }; }
/* リアルタイムで戦っている層では、1手ごとの殴り合いは止める（リアルタイム側が殴る）。「最後まで」で飛ばすときは今までどおり */
function lordRt30(N0) { return !!(N0 && N0.rt30t && typeof performance !== "undefined" && performance.now() - N0.rt30t < 400); }   /* リアルタイムが動いていれば主の間もリアルタイム（主の間に入った最初の1手で、21m先の主に殴られていた） */   /* 主の間もリアルタイムで戦っている */
const rtOn30 = (N0, i) => N0 && N0.rt30t && typeof performance !== "undefined" && performance.now() - N0.rt30t < 400 && (!(typeof S !== "undefined" && S && typeof lordIdx === "function" && i === lordIdx(S)) || lordRt30(N0));   /* リアルタイムが動いている間は、主の間より手前の層の殴り合い・撃ち合いはすべてリアルタイム側だけ（通路にいて姿の見えない勇者に、昔の計算の矢が飛んでいた） */
monHit11 = (prev => function (S, N, m, h, d) { if (!N._rt30 && m && rtOn30(N, m.pos)) return; return prev.apply(this, arguments); })(monHit11);
hitMon5 = (prev => function (S, N, m, d, h) { if (!N._rt30 && h && m && rtOn30(N, m.pos)) return; return prev.apply(this, arguments); })(hitMon5);
