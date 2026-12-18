/* hero30：勇者のAI（見た所だけ覚えて迷う・パーティーの相談）。担当：勇者AIのエージェント
   ねらい（本人：勇者は地図を知らずに探して奥を目指す。それが見せ場）
   ・勇者は層の地図を知らない。見えた所（マス）だけをパーティーで覚える（声をかけ合うので全員で共有）
   ・先頭の子が「まだ見ていない所の手前（境目）」を選んで進む。降り口が見えたらそこへ。行き止まりは覚えて戻る
   ・ほかの子は隊列で先頭の通った跡をたどる（前衛が前、後衛・回復が後ろ）。遅れた子がいれば先頭が待つ
   ・けが人が出たら足を止めて相談：全員で引き返す／けが人だけ帰す／けが人を後ろに回して進む
   ・盗賊は鉱脈が見えたら寄り道して盗む（同じ広間に手のあいた見張りがいると盗めない。仲間が引きつけて戦っている隙なら盗める。掘り出すのに2手）
   中身は night30 の1手の計算（h.p30 の道・h.c30）をそのまま使う。h.p30.path は「歩いた跡＋これからの予定」、k が今のマス
   ※ 印の意味は前と同じ：h.p30.path[h.p30.k] が今いるマス（fp30 の heroAt がここから絵の位置を作る）。h.p30f は逃げ道 */
const HX30 = {
  R: 1.5,        /* 見える広さ（マス。1マス4.4m）：細い道は暗く、たいまつで見えるのはまわりの1マスだけ（2.4だと分かれ道の先まで見えて、迷わずまっすぐ降り口へ行ってしまった）。広間に立てば広間ぜんぶが見える */
  Reye: 2.9,     /* 遠視（狩人の目）のある隊：細い道の先も2〜3マス見える（行き止まりに入らずにすむ） */
  lagMax: 3,     /* 隊列：先頭から何マス後ろまで並ぶか */
  waitOut: 6,    /* 層に入った先頭が、まだ来ていない仲間を待つ手数（待ちすぎると夜が長い） */
  hurryK: 1.7,   /* 迷った手数が「本当の道の長さ×これ＋8」を超えたら、風の流れで降り口の方角がわかる（夜が長くなりすぎない） */
  lateT: 0.4, lateK: 1.0,   /* 夜の上限（MAX_T5）の4割をすぎたら、迷う手数は「本当の道の長さ×1.0＋2」まで（エージェントG：後半の9層のダンジョンでは、強い隊でも1層25〜30秒かかって主の間の前で夜が終わっていた。深い層ほど急ぐ） */
  talkGap: 5,    /* 同じ子が続けてしゃべらない（手数） */
  council: 2,    /* 相談で足を止める手数（戦っていないときだけ） */
  rest: 3,       /* けが人を手当てする手数（僧侶がいるとき） */
  lagV: 1.5,     /* 見た目の勇者が計算の位置から何マス遅れたら待つか（計算だけ先へ走り、絵が層の途中で次の層へ飛んでいた。探す様子も見えなかった） */
  waitV: 15,     /* 見た目を待つのは続けて何手まで（絵が引っかかって動けないときに、夜が止まらないように） */
  waitB: 25,     /* 先頭が遅れた仲間を続けて待つのは何手まで（25手のあと25手は待たずに進み、また待つ。エージェントG） */
  ghost: 1, ghOut: 1, rtHeal: 0, sync: 1, rally: 1,   /* 試し用の切りかえ（sim30 の HXSET）：体のない魔物を隠す・階段の上の魔物を隠す・リアルタイムの戦い中も相談の手当てをする（前の動き）・計算を体に合わせる・おびえて逃げた子を呼びもどす */
  vwExt: 60,     /* 見た目を待った手のぶん夜の上限（MAX_T5）をのばすのは、多くて何手まで（エージェントG） */
  /* ---- 寄り道（エージェントF）：勇者ごとに夜の動きが違って見えるように。ただし夜が長くなりすぎない（1夜1〜2分） ---- */
  detMax: 2,     /* 1夜に寄り道するのは多くて2回（盗賊の盗みは別）。1つの層では1回 */
  detLen: 9,     /* 寄り道の行き先は、今いる所から知っている道で9マス以内（遠い所までは行かない。歩く画面では1マス1.5秒ほど） */
  detGive: 14,   /* 寄り道を始めて14歩たってもすまなければ、あきらめて先へ */
  greedDig: 4,   /* 欲ばりが石を掘り出す手数（盗賊は2手。慣れていないので倍かかる） */
  greedCut: 0.4, /* 欲ばりが持ち出す量は盗賊の4割（1夜に拾うのは隊で1回だけ。倒せば取り返せる） */
  waryP: 0.45,   /* 用心深い子が、先頭の踏みそうな罠に気づく見こみ（1つの罠で1回だけ試す） */
  gloryP: 60,    /* 手柄好き：臆病でも欲ばりでもない前に出る子（戦士・聖騎士・狩人・魔法使い）のうち何％か。ボスはいつも手柄好き */
  greedHp: 0.65, /* 隊の体力がこれより減っていたら、先頭が欲ばりの寄り道を止める（弱ったまま施設の広間へ寄って、奥へ届く隊が減っていた） */
  perW: 0.12,    /* 相談で手柄好きが押す強さ */
  thrW: 1,       /* 相談で見えている魔物の強さを数える強さ（0で前と同じ） */
  forkN: 3 };    /* 用心深い子が分かれ道で相談するのは1夜に何回まで */

/* ---------- 記憶：層ごとに、見たマス（0=知らない 1=歩ける 2=岩）・歩いた回数・行き止まり ---------- */
function hxN30(N0) { return N0.hx30 || (N0.hx30 = { L: {}, seed: Math.floor(((N0.rnd || Math.random)()) * 1e6), bub: [], st: { steps: 0, revisit: 0, deadEnd: 0, council: 0, retreat: 0, sendBack: 0, stay: 0, loot: 0, robbed: 0, hurry: 0, lost: 0, wait: 0, heal: 0, help: 0, vwait: 0, greed: 0, grab: 0, greedNo: 0, glory: 0, gloryOn: 0, gloryVeto: 0, gloryWin: 0, detGive: 0, waryTrap: 0, waryFork: 0, trapHit: 0, cThreat: 0, cAvoid: 0, cPush: 0, cLord: 0 }, said: {}, detN: 0 }); }
function hxMem30(S0, N0, i) { const X = hxN30(N0), G = g30(S0, i); let M = X.L[i]; if (M && M.c === G.c) return M;
  const W = G.W, H = G.H, mid = (W - 1) >> 1; M = X.L[i] = { c: G.c, kn: new Uint8Array(W * H), vis: new Uint8Array(W * H), dead: {}, steps: 0, waited: 0, said: {}, tgt: null, exit: [mid, H - 1], ent: [mid, 0], hurry: 0, loot: null, robbed: {}, council: 0, rest: 0 };
  const main = bfs30(G, M.ent, M.exit); M.mainLen = main ? main.length : W + H;
  /* 地図を持っている層（前に来た勇者が地図を作った）は、はじめから全部わかる */ if (typeof known10 === "function" && known10(S0, i)) for (let k = 0; k < W * H; k++) M.kn[k] = +G.c[k] ? 1 : 2;
  return M; }
const hxOpen30 = (G, M, x, y) => x >= 0 && y >= 0 && x < G.W && y < G.H && M.kn[y * G.W + x] === 1;
/* 見る：見える広さの中で、あいだが岩でふさがれていないマスを覚える。広間に立てば広間ぜんぶが見える（広い所は明かりが届く） */
function hxSee30(S0, N0, G, M, c, R) { const W = G.W, mark = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= G.H) return; const k = y * W + x; if (!M.kn[k]) M.kn[k] = g30at(G, x, y) ? 1 : 2; };
  const r = Math.ceil(R); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > R * R + 0.3) continue; const x = c[0] + dx, y = c[1] + dy; if (x < 0 || y < 0 || x >= W || y >= G.H) continue; if (M.kn[y * W + x]) continue; if (hxLos30(G, c, [x, y])) mark(x, y); }
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => mark(c[0] + a, c[1] + b));
  if (g30at(G, c[0], c[1]) === 2) { const HC = hallMap30(G), id = HC[c[1] * W + c[0]]; for (let k = 0; k < W * G.H; k++) if (HC[k] === id) { const x = k % W, y = (k / W) | 0; mark(x, y); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => mark(x + a, y + b)); } } }
/* 見通し：2つのマスの中心を結ぶ線が、岩のマスを通らないか（行き先のマスそのものは岩でもよい＝岩の壁が見える） */
function hxLos30(G, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 3); for (let k = 1; k < n; k++) { const x = Math.round(a[0] + dx * k / n), y = Math.round(a[1] + dy * k / n); if (x === b[0] && y === b[1]) continue; if (!g30at(G, x, y)) return false; } return true; }
/* 知っているマスだけを通る距離（知らない所は通れるかわからないので通らない） */
function hxDist30(G, M, a, blk) { const W = G.W, d = new Int16Array(W * G.H).fill(-1); if (!hxOpen30(G, M, a[0], a[1])) return d; const q = [a[1] * W + a[0]]; d[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) { const c = q[qi], x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (hxOpen30(G, M, nx, ny) && d[ny * W + nx] < 0 && !(blk && blk[ny * W + nx])) { d[ny * W + nx] = d[c] + 1; q.push(ny * W + nx); } } } return d; }   /* blk：通らないマス（気づいた罠） */
/* 距離と「最初の1歩」：ここから各マスへ行くとき、最初にどのとなりへ出るか（分かれ道で、行き先の候補が何本の道に分かれているかを数える） */
function hxDistF30(G, M, a) { const W = G.W, d = new Int16Array(W * G.H).fill(-1), f = new Int8Array(W * G.H).fill(-1); if (!hxOpen30(G, M, a[0], a[1])) return { d, f }; const q = [a[1] * W + a[0]]; d[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) { const c = q[qi], x = c % W, y = (c / W) | 0; for (let j = 0; j < 4; j++) { const nx = x + [1, -1, 0, 0][j], ny = y + [0, 0, 1, -1][j]; if (hxOpen30(G, M, nx, ny) && d[ny * W + nx] < 0) { const k = ny * W + nx; d[k] = d[c] + 1; f[k] = qi === 0 ? j : f[c]; q.push(k); } } } return { d, f }; }
/* a から b への道（知っているマスだけ）。b から逆にたどる */
function hxPath30(G, M, a, b) { const W = G.W; let D = null;
  /* 気づいた罠（M.tk）のマスは、ほかに道があればよける（罠を踏んだ・用心深い子が気づいた。細い道で回り道がなければ、そのまま通る） */
  if (M.tk && Object.keys(M.tk).length) { const blk = Object.assign({}, M.tk); delete blk[a[1] * W + a[0]]; delete blk[b[1] * W + b[0]]; const D2 = hxDist30(G, M, b, blk); if (D2[a[1] * W + a[0]] >= 0) D = D2; }
  if (!D) D = hxDist30(G, M, b); if (D[a[1] * W + a[0]] < 0) return null; const out = [a.slice()]; let c = a; for (let g = 0; g < 400 && (c[0] !== b[0] || c[1] !== b[1]); g++) { let nx = null; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const x = c[0] + dx, y = c[1] + dy; if (x < 0 || y < 0 || x >= W || y >= G.H) continue; const v = D[y * W + x]; if (v >= 0 && v < D[c[1] * W + c[0]]) { nx = [x, y]; break; } } if (!nx) break; out.push(nx); c = nx; } return out; }
/* 境目：歩けるとわかっているマスのうち、となりにまだ見ていないマスがあるところ */
function hxFront30(G, M, x, y) { if (!hxOpen30(G, M, x, y)) return 0; let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= G.W || ny >= G.H) continue; if (!M.kn[ny * G.W + nx]) n++; } return n; }
const hxEq30 = (a, b) => !!(a && b && a[0] === b[0] && a[1] === b[1]);
/* 隊列の順：前衛（戦士・聖騎士・ボス）が前、盗賊・狩人・魔法使いが中、僧侶がいちばん後ろ。けが人は後ろへ回す */
function hxRank30(h) { return (h.boss ? 0 : ({ warrior: 0, knight: 0, thief: 1, hunter: 2, mage: 2, priest: 3 }[h.job] ?? 1)) + (h.rear30 ? 4 : 0); }
const hxAlive30 = h => (h.st === "in" || h.st === "hold30") && h.hp > 0;
/* 見た目の遅れ（マス）：歩く画面が開いていて、絵が毎フレーム動いているときだけ測る。「最後まで」で一気に回すとき・絵がないときは -1（待たない） */
function hxLag30(N0, h) { const X = hxN30(N0), F = typeof window !== "undefined" && window.__fp26; if (!X.live || !F || !F.rooms || !h.p30) return -1; const Rm = F.rooms[h.pos]; if (!Rm || Rm.classic || !Rm.G30) return -1;
  const a = (Rm.acts || []).find(o => o.hid === "h" + h.id); if (!a) return -1; const c = h.p30.path[h.p30.k]; return Math.hypot(a.x - (c[0] - (Rm.G30.W - 1) / 2) * Rm.CS, a.z + c[1] * Rm.CS) / Rm.CS; }
/* 計算を体に合わせる（エージェントG 11/29）：見た目の待ち（vwait）の多くは「体が遅れている」のではなく「戦いで体が先へ出た」だった。
   リアルタイムの戦いでは体が相手を追って広間の奥まで行き、計算の勇者は入口のマス（k0〜2）に残る（後半のセーブ12：戦いのあと遅れ5〜8マス）。
   前は体が入口のマスまで歩いて戻るのを最大15手待ち、それから同じ道をまた歩いていた。体が今いるマスが、計算のマスより入口から遠いなら、
   計算をそこまで進める（体がじっさいに歩いた所なので、そのマスまでの道は見えたことにする）。体のほうが入口に近い（本当に遅れている）ときは前のまま待つ */
function hxSync30(S0, N0, h, G, M) { const F = typeof window !== "undefined" && window.__fp26, Rm = F && F.rooms && F.rooms[h.pos]; if (!Rm || Rm.classic || !Rm.G30 || !h.p30) return false;
  /* 合わせるのは戦いが終わってすぐ（4秒以内）だけ、同じ子は6手に1回まで。歩いている最中に合わせると、体は計算のマスへ、計算は体のマスへと追いかけっこになり、
     その子が1マスを行ったり来たり（k が700をこえた）・先頭はその子を待ちつづけて、隊ごと止まった（セーブ12 SEED=1 の1層目、試した版で発見） */
  if (!(h.rtBusy30 && typeof performance !== "undefined" && performance.now() - h.rtBusy30 < 4000) || (h.sy30 != null && N0.t - h.sy30 < 6)) return false;
  const a = (Rm.acts || []).find(o => o.hid === "h" + h.id); if (!a) return false; const W = G.W, cb = [Math.round(a.x / Rm.CS + (W - 1) / 2), Math.round(-a.z / Rm.CS)];
  if (cb[0] < 0 || cb[1] < 0 || cb[0] >= W || cb[1] >= G.H || !g30at(G, cb[0], cb[1])) return false; const P = h.p30, here = P.path[P.k]; if (hxEq30(cb, here)) return false;
  const Dent = hxDist30(G, M, M.ent), fh = Dent[here[1] * W + here[0]]; let fb = Dent[cb[1] * W + cb[0]];
  if (fb < 0) { const tr = bfs30(G, here, cb); if (!tr) return false; tr.forEach(c => { if (!M.kn[c[1] * W + c[0]]) M.kn[c[1] * W + c[0]] = 1; }); fb = fh + tr.length - 1; }   /* 体が知らない所まで出ていた：歩いた道は見たことにする */
  if (fh >= 0 && fb <= fh) return false;   /* 体が入口側か同じ深さ（本当に遅れている・横にずれただけ） */
  const p = hxPath30(G, M, here, cb); if (!p || p.length < 2 || p.length > 12) return false;
  const X = hxN30(N0); P.path.length = P.k + 1; p.slice(1).forEach(c => { P.path.push(c); P.k++; const k = c[1] * W + c[0], mv = P.mv30 || (P.mv30 = {}); mv[k] = 1; M.vis[k] = Math.min(250, M.vis[k] + 1); hxSee30(S0, N0, G, M, c, hxEye30(N0) ? HX30.Reye : HX30.R);
    const t = (G.t || []).find(q => q[0] === c[0] && q[1] === c[1]), tk = h.pos + ":" + c[0] + "," + c[1]; if (t && !(h.t30 = h.t30 || {})[tk] && h.st !== "dead") { h.t30[tk] = 1; X.st.trapHit++; (M.tk || (M.tk = {}))[k] = 1; try { trapHit30(S0, N0, h, S0.path[h.pos], t); } catch (e) {} } });   /* 罠：体が戦いながら踏んだ罠は fp30 が当てて印（h.t30）をつけている。印のない罠のマスを通ったことにしたなら、ここで当てる（とばして罠をすり抜けない） */
  h.pw30 = 0; h.sy30 = N0.t; X.st.vsync = (X.st.vsync || 0) + 1; X.st.vsyncC = (X.st.vsyncC || 0) + p.length - 1; if (M.tgt && hxEq30(M.tgt, cb)) M.tgt = null; return true; }
/* 戦っている：リアルタイムで打ち合っている（rtBusy30）か、となりのマスに魔物がいる */
const hxBusy30 = (N0, o) => { if (o.rtBusy30 && typeof performance !== "undefined" && performance.now() - o.rtBusy30 < 400) return true; if (typeof window !== "undefined" && window.__hb61 && (o.nh53 || 0) > 12) return false;   /* HB_ON61（12/2）：計算でとなりなだけで体の戦いが始まっていない子は「戦っている」に数えない（全員が「仲間が戦っているから待つ」で止まり、夜明けまで動かなかった） */ const c = o.p30 && o.p30.path[o.p30.k]; return !!c && N0.mons.some(m => !m.down && m.hp > 0 && m.pos === o.pos && m.c30 && Math.abs(m.c30[0] - c[0]) + Math.abs(m.c30[1] - c[1]) <= 1); };
const hxEye30 = N0 => N0.heroes.some(x => hxAlive30(x) && x.sk && x.sk.eye);   /* 遠視の子（狩人）が生きていれば、隊のみんなが遠くまで知る */
/* しゃべる：ログに出し（say5）、吹き出し用に N.hx30.bub にも積む（fp30 側で頭の上に出す） */
function hxSay30(N0, h, txt, i, kind, key) { const X = hxN30(N0); if (key) { if (X.said[key]) return false; X.said[key] = N0.t; } if (h.ts30 != null && N0.t - h.ts30 < HX30.talkGap && kind !== "must") return false; h.ts30 = N0.t;
  hxBub30(N0, h.id, txt, i, kind); try { say5(N0, h.name, txt, i); } catch (e) {} return true; }
/* 吹き出し：{ n: 通し番号, h: 勇者のid, txt, t: 手, i: 層, k: 種類 }。fp30 は n が前に読んだものより大きい分だけ出す（古いものは60件で捨てる） */
function hxBub30(N0, hid, txt, i, k) { const X = hxN30(N0); X.bn = (X.bn || 0) + 1; X.bub.push({ n: X.bn, h: hid, txt, t: N0.t, i, k: k || "" }); if (X.bub.length > 60) X.bub.splice(0, X.bub.length - 60); }

/* ---------- 層に入ったとき：歩いた跡はまだ入口だけ ---------- */
function hero30Init(S0, N0, h, i) { const M = hxMem30(S0, N0, i); h.p30 = { i, path: [M.ent.slice()], k: 0, x30: 1 }; return h.p30; }
/* 予定を入れかえる：今のマスより後ろを消して、予定の道をつなぐ。その先（予定の行き先→降り口）は「魔物から見た勇者の通り道」として残す
   （night30 の魔物は h.p30.path に自分の広間が入っているかで、待ち伏せるか迎え撃ちに出るかを決めている。予定だけにすると、まだ決めていない先の広間の子がみんな飛び出してきた） */
function hxPlan30(S0, h, plan) { const P = h.p30, G = g30(S0, P.i), mid = (G.W - 1) >> 1; P.path.length = P.k + 1; (plan || []).slice(1).forEach(c => P.path.push(c)); const end = P.path[P.path.length - 1], ex = [mid, G.H - 1]; if (!hxEq30(end, ex)) { const gh = bfs30(G, end, ex); if (gh) gh.slice(1).forEach(c => P.path.push(c)); } }
/* 1マス進む（罠はそのマスを踏んだときだけ） */
function hxStep30(S0, N0, h, G, M, to) { const P = h.p30, X = hxN30(N0); P.path.length = P.k + 1; P.path.push(to); P.k++; const k = to[1] * G.W + to[0], mv = P.mv30 || (P.mv30 = {}); if (mv[k]) X.st.revisit++; mv[k] = 1; M.vis[k] = Math.min(250, M.vis[k] + 1); X.st.steps++; hxSee30(S0, N0, G, M, to, hxEye30(N0) ? HX30.Reye : HX30.R);   /* 着いたマスから見る（行き止まりに着いた瞬間に、行き止まりだとわかる） */   /* revisit：同じ子が同じ層の同じマスに戻った数（行き止まりから戻る・迷って引き返す） */
  const t = (G.t || []).find(q => q[0] === to[0] && q[1] === to[1]); if (t && !(h.t30 = h.t30 || {})[h.pos + ":" + to[0] + "," + to[1]]) { h.t30[h.pos + ":" + to[0] + "," + to[1]] = 1; X.st.trapHit++; (M.tk || (M.tk = {}))[k] = 1; try { trapHit30(S0, N0, h, S0.path[h.pos], t); } catch (e) {} } }   /* 踏んだ罠は隊のみんなが覚える（あとの子は、回り道があればよける） */

/* ---------- 先頭の子：どこへ向かうか ---------- */
function hxLeadTgt30(S0, N0, h, G, M, here, D) { const W = G.W, X = hxN30(N0), exitOk = hxOpen30(G, M, M.exit[0], M.exit[1]) && D[M.exit[1] * W + M.exit[0]] >= 0;
  // 盗み：盗賊がいて鉱脈の広間が見えていたら、先に寄る（盗賊が先頭に立つ。hxParty30）
  if (M.loot && !M.robbed[M.loot.by] && M.loot.by === h.id) { const c = M.loot.c; if (D[c[1] * W + c[0]] >= 0) return { c, why: "loot" }; }   /* 寄り道は盗賊が先頭のときだけ（盗賊が倒れた・逃げたら、ほかの子は寄らない） */
  if (M.det && !M.det.done && M.det.by === h.id) { const T = hxDetTgt30(N0, h, G, M, here, D); if (T) return T; }   /* 寄り道（欲ばり・手柄好き）：降り口が見えていても先に寄る */
  if (exitOk) return { c: M.exit, why: "exit" };
  // 迷いすぎ：風の流れで降り口の方角がわかる（本当の道を、今いる所から降り口まで覚える）
  if (!M.hurry && M.steps > (N0.t > HX30.lateT * (N0.tb63 || (typeof MAX_T5 !== "undefined" ? MAX_T5 : 600)) ? M.mainLen * HX30.lateK + 2 : M.mainLen * HX30.hurryK + 8)) { M.hurry = 1; X.st.hurry++; const tr = bfs30(G, here, M.exit) || []; tr.forEach(c => { M.kn[c[1] * W + c[0]] = 1; hxSee30(S0, N0, G, M, c, 1); }); hxSay30(N0, h, "風が下から…こっちだ", h.pos, "must"); return { c: M.exit, why: "exit" }; }
  // 今の行き先がまだ境目なら、そのまま（ふらふら行き先を変えない）
  if (M.tgt && hxFront30(G, M, M.tgt[0], M.tgt[1]) && D[M.tgt[1] * W + M.tgt[0]] >= 0) return { c: M.tgt, why: "front" };
  // 境目を選ぶ：近い所。奥（下）へ向かう所を少し好む（勇者は降り口が奥にあると思っている）。何度も通った所は選ばない。子ごとの好みで少しずれる（分かれ道の選び方が毎回同じにならない）
  let best = null, bs = 1e9; const dirs = new Set(), DF = hxDistF30(G, M, here), sd = X.seed + h.id * 7919, Dent = hxDist30(G, M, M.ent), fdHere = Math.max(0, Dent[here[1] * W + here[0]]), wary = hxParty30(N0, h.pos).some(hxWary30), av = hxAvoid30(N0, G, M, h), HCa = hallMap30(G);
  for (let y = 0; y < G.H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0) continue; const nf = hxFront30(G, M, x, y); if (!nf) continue; if (DF.f[y * W + x] >= 0) dirs.add(DF.f[y * W + x]);
    const dy = y - here[1], back = Dent && Dent[y * W + x] >= 0 && Dent[y * W + x] < fdHere - 1 ? 2.5 : 0;   /* 通りすぎた所（入口に近い側）へ戻って調べるのは、ほかに手がないときだけ（大きな広間を見たあと、入口わきの小さな穴まで戻っていた） */
    const jit = (((x * 73856093) ^ (y * 19349663) ^ sd) >>> 0) % 1000 / 1000 * 1.6, s = d + (dy < 0 ? -dy * 1.0 : -0.45 * dy) + back + jit + M.vis[y * W + x] * 1.5 - (nf >= 2 ? 0.3 : 0) + (wary && g30at(G, x, y) === 1 ? 1.4 : 0) + (M.tk && M.tk[y * W + x] ? 4 : 0) + (av[HCa[y * W + x]] ? 3 : 0); if (s < bs) { bs = s; best = [x, y]; } }   /* 勝てそうにない子のいる広間の先は、ほかを先に見る（降り口が見えたら、そこへはまっすぐ行く） */   /* 用心深い子がいる隊は、細い道の先より広間の先を先に見る（罠は細い道に置かれる。横穴の行き止まりにも入りにくい） */
  if (best) { M.tgt = best; return { c: best, why: "front", fork: dirs.size }; }
  // 境目がない（全部見た）のに降り口へ行けない：ありえないはずだが、念のため本当の道で降り口へ
  const tr = bfs30(G, here, M.exit) || []; tr.forEach(c => { M.kn[c[1] * W + c[0]] = 1; }); return { c: M.exit, why: "exit" }; }

/* 層の中の隊：その層にいる、逃げていない子を隊列の順に。先頭は前衛。盗みの寄り道中は盗賊が先頭 */
function hxParty30(N0, i) { const M = (hxN30(N0).L || {})[i]; const P = N0.heroes.filter(h => hxAlive30(h) && h.walk == null && h.pos === i && !h.flee && h.p30 && h.p30.i === i).sort((a, b) => hxRank30(a) - hxRank30(b) || a.id - b.id);
  if (M && M.loot && !M.robbed[M.loot.by]) { const t = P.find(h => h.id === M.loot.by); if (t) { P.splice(P.indexOf(t), 1); P.unshift(t); } }
  else if (M && M.det && !M.det.done) { const t = P.find(h => h.id === M.det.by); if (t) { P.splice(P.indexOf(t), 1); P.unshift(t); } }   /* 寄り道（欲ばり・手柄好き）の子が先頭に立って、みんなを連れていく */
  return P; }

/* ---------- 1手：勇者1人ぶん。night30 から呼ばれる。"go" を返すと降り口から次の層へ（それ以外は止めておく） ---------- */
function hero30Step(S0, N0, h) { const i = h.pos, G = g30(S0, i), M = hxMem30(S0, N0, i), W = G.W; if (!h.p30 || h.p30.i !== i) hero30Init(S0, N0, h, i);
  const P = h.p30, here = P.path[P.k];
  hxSee30(S0, N0, G, M, here, hxEye30(N0) ? HX30.Reye : HX30.R); { const k = here[1] * W + here[0]; if (!M.vis[k]) M.vis[k] = 1; }
  const party = hxParty30(N0, i), lead = party[0], atExit = hxEq30(here, M.exit);
  // 相談中・手当て中は、隊のみんなが止まる
  if (M.council > 0 || M.rest > 0) return "hold";
  // 見た目を待つ：絵の勇者が遅れていたら、計算の勇者は先へ行かない（降り口では、絵が階段に着くまで降りない）
  { const lag = hxLag30(N0, h), lim = atExit ? 0.7 : HX30.lagV; if (lag > lim && !atExit && HX30.sync && hxSync30(S0, N0, h, G, M)) return "hold";   /* 体のほうが先（奥）にいる：計算を体に合わせる。待たない */
    if (lag > lim && (h.pw30 = (h.pw30 || 0) + 1) <= HX30.waitV) { hxN30(N0).st.vwait++; return "hold"; } if (lag >= 0 && lag <= lim) h.pw30 = 0; }
  // 加勢：同じ層の仲間が戦っているのに、自分は離れて待っている（棒立ち）なら、そこへ駆けつける。弓・魔法・僧侶は2マスまで寄れば届く
  { const ally = party.find(o => o !== h && hxBusy30(N0, o)); if (ally) { const ac = ally.p30.path[ally.p30.k], D = hxDist30(G, M, here), da = D[ac[1] * W + ac[0]], want = /hunter|mage|priest/.test(h.job) ? 2 : 1;
    if (da > want) { const p = hxPath30(G, M, here, ac); if (p && p.length >= 2) { hxPlan30(S0, h, p); hxStep30(S0, N0, h, G, M, p[1]); hxN30(N0).st.help++; hxSay30(N0, h, ["加勢する！", "今行く！", "持ちこたえろ！"][(h.id + N0.t) % 3], i, "", "help" + i + ":" + h.id + ":" + ally.id); return "hold"; } } if (da >= 0) return "hold"; } }
  if (lead === h) { M.steps++; return hxLead30(S0, N0, h, G, M, here, party, atExit); }
  return hxFollow30(S0, N0, h, G, M, here, party, lead, atExit); }

function hxLead30(S0, N0, h, G, M, here, party, atExit) { const W = G.W, X = hxN30(N0), i = h.pos, P = h.p30;
  const D = hxDist30(G, M, here), Dent = hxDist30(G, M, M.ent), fd = c => { const v = Dent[c[1] * W + c[0]]; return v >= 0 ? v : 0; };
  // 盗賊：鉱脈の広間が見えたら寄り道を決める（1つの層で1回）
  hxLootSee30(S0, N0, G, M, party);
  // 寄り道（欲ばり・手柄好き）：寄り道の子が隊にいなくなった（倒れた・逃げた）ら、やめる。まだ決めていなければ、見えた物で決める
  if (M.det && !M.det.done && party[0] && party[0].id !== M.det.by && !(M.loot && !M.robbed[M.loot.by])) hxDetEnd30(N0, M, "gone");   /* 盗賊が盗みで先頭に立っている間は待つ */
  if (hxDetSee30(S0, N0, G, M, party, here, D)) return "hold";   /* 寄り道を決めた手は止まる（次の手から寄り道の子が先頭） */
  // 遅れている仲間を待つ：同じ層で後ろにいて離れすぎている子、まだ層に来ていない子（層に入ってすぐの間だけ、少しだけ）
  const behind = party.slice(1).filter(o => { const c = o.p30.path[o.p30.k], d = D[c[1] * W + c[0]]; return fd(c) <= fd(here) && (d < 0 || d > Math.min(HX30.lagMax, party.indexOf(o)) + 2); });
  const LI = typeof lordIdx === "function" ? lordIdx(S0) : -1, coming = N0.heroes.filter(o => o !== h && hxAlive30(o) && !o.flee && ((o.walk != null && o.cor === i) || (o.walk == null && o.pos != null && o.pos < i && o.pos !== LI)));
  /* 待つのは続けて waitB 手まで（エージェントG）：遅れた子が動けないまま（体が引っかかった・相談の外で止まった）だと、先頭が夜の終わりまで待ちつづけて隊ごと止まった。過ぎたら先へ行く（遅れた子は跡をたどって追いつく） */
  if (behind.length && (M.wb = (M.wb || 0) + 1) > HX30.waitB) { if (M.wb === HX30.waitB + 1) { X.st.waitCut = (X.st.waitCut || 0) + 1; hxSay30(N0, h, "先に行くぞ、ついて来い！", i, "must"); } if (M.wb > HX30.waitB * 2) M.wb = 0; behind.length = 0; } else if (!behind.length) M.wb = 0;
  if (behind.length || (coming.length && M.waited < HX30.waitOut && P.k < 6)) { M.waited++; X.st.wait++; if (behind.length && M.waited > 2) hxSay30(N0, h, "待て、遅れてるぞ", i, "", "wt" + i + ":" + ((N0.t / 20) | 0)); return "hold"; }
  // 降り口：みんなそろったら降りる（遅れている子は上で待った）
  if (atExit) return "go";
  const T = hxLeadTgt30(S0, N0, h, G, M, here, D);
  if (T.why === "exit" && !M.said.exit) { M.said.exit = 1; hxSay30(N0, h, "降り口だ！", i, "must"); }
  if (T.why === "loot" && hxEq30(here, T.c)) { hxRob30(S0, N0, h, G, M, here); return "hold"; }
  if (T.why === "det") { M.det.n++; if (M.det.n > HX30.detGive) { hxDetEnd30(N0, M, "give"); hxSay30(N0, h, "…やめだ、先へ行こう", i, "must"); return "hold"; }
    if (M.det.kind === "greed" && hxEq30(here, T.c)) { hxGrab30(S0, N0, h, G, M, here); return "hold"; }
    if (M.det.kind === "glory" && Math.abs(here[0] - T.mc[0]) + Math.abs(here[1] - T.mc[1]) <= 1) { hxDetEnd30(N0, M, "met"); hxSay30(N0, h, ["出てこい！ 相手してやる！", "お前の相手は俺だ！"][(N0.t + h.id) % 2], i, "must"); return "hold"; } }   /* 手柄好き：強い子の前まで来たら、あとは戦い（fp30・night30）にまかせる */
  const path = hxPath30(G, M, here, T.c); if (!path || path.length < 2) { M.tgt = null; if (T.why === "det") hxDetEnd30(N0, M, "noway"); return "hold"; }
  hxPlan30(S0, h, path);
  // 用心深い子：先頭が踏みそうなマスに罠があれば、気づくことがある（1つの罠で1回だけ）。気づいたら止めて、次の手から回り道をさがす
  { const nx = path[1], k = nx[1] * W + nx[0], t = (G.t || []).find(q => q[0] === nx[0] && q[1] === nx[1]); if (t && !(M.tk && M.tk[k]) && !(M.tc = M.tc || {})[k]) { M.tc[k] = 1;
      const w = party.find(o => hxWary30(o) && o.p30 && (() => { const c = o.p30.path[o.p30.k]; return Math.abs(c[0] - here[0]) + Math.abs(c[1] - here[1]) <= 3; })());
      if (w && (N0.rnd || Math.random)() < HX30.waryP) { (M.tk || (M.tk = {}))[k] = 1; X.st.waryTrap++; M.tgt = null; hxSay30(N0, w, ["待て！ そこは嫌な感じがする…", "足もとに何かある…気をつけろ", "ここは嫌な感じがする…"][(N0.t + w.id) % 3], i, "must"); return "hold"; } } }
  // 迷う：行き先を選びなおすとき、まだ見ていない所が別々の道の先に2つ以上あれば（分かれ道・広間の出口）、ひとこと
  if (T.fork >= 2 && !M.said["f" + here]) { M.said["f" + here] = 1; X.st.lost++; M.nf = (M.nf || 0) + 1;
    /* 用心深い子がいる隊は、知らない分かれ道で立ち止まって相談する（1つの層で1回、1夜に3回まで）。先頭がどちらを選んだかを理由つきで言う */
    const w = party.find(hxWary30); if (w && !M.wf && (X.wfN || 0) < HX30.forkN && !(N0.fight30 && N0.fight30[i]) && T.why === "front") { M.wf = 1; X.wfN = (X.wfN || 0) + 1; X.st.waryFork++;   /* 止まるのは先頭だけ（この1手。うしろの子は追いついて固まる）。隊ぜんぶを2手止めると、主の間まで来る夜が3％減った（止まっている間に毒・待ち伏せの子が寄ってくる） */
      hxSay30(N0, w, ["どっちに行く？ 慎重にいこう", "嫌な予感がする…よく見て選ぼう", "待って、道が分かれてる…"][(N0.t + w.id) % 3], i, "must");
      if (w !== h) hxSay30(N0, h, g30at(G, T.c[0], T.c[1]) === 2 ? "広いほうを行こう" : T.c[1] > here[1] ? "下へ続いていそうだ、こっちだ" : "…こっちを見てみよう", i, "must"); return "hold"; }
    if (M.nf <= 2 && ((X.seed >> 3) + N0.t + M.nf) % 3 !== 0) hxSay30(N0, h, ["こっちか…？", "どっちだ？", "分かれ道か…", "こっちを見てみる", "道が分かれてる…"][(N0.t + h.id) % 5], i); }   /* 本当の分かれ道（まだ見ていない所が2本以上の道の先にある）で選ぶときだけ。同じ所では1回、1つの層で多くて2回（広間ごとにしゃべって、うるさかった） */
  hxStep30(S0, N0, h, G, M, path[1]);
  // 行き止まり：着いたマスが袋小路（つながる道は1本だけ、まわりは全部見た）
  { const c = path[1], k = c[1] * W + c[0]; let n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (g30at(G, c[0] + a, c[1] + b)) n++; }); if (n === 1 && !hxFront30(G, M, c[0], c[1]) && !hxEq30(c, M.exit) && !hxEq30(c, M.ent) && !M.dead[k]) { M.dead[k] = 1; X.st.deadEnd++; M.tgt = null; hxSay30(N0, h, ["行き止まりだ、戻るぞ", "ちっ、行き止まりか", "ここはふさがってる"][(N0.t + h.id) % 3], i, "must"); } }
  return "hold"; }

function hxFollow30(S0, N0, h, G, M, here, party, lead, atExit) { const W = G.W;
  // 先頭がもう降りた（この層にいない）：降り口へ
  if (!lead) { if (atExit) return "go"; const p = hxPath30(G, M, here, M.exit); if (!p || p.length < 2) return "hold"; hxPlan30(S0, h, p); hxStep30(S0, N0, h, G, M, p[1]); return "hold"; }
  const LP = lead.p30, lc = LP.path[LP.k], lag = Math.min(HX30.lagMax, Math.max(1, party.indexOf(h))), D = hxDist30(G, M, here), dl = D[lc[1] * W + lc[0]];
  // 先頭が降り口にいる：自分も降り口まで来たら降りる（先頭は全員が近くに来るまで待っている）
  if (atExit && hxEq30(lc, M.exit)) return "go";
  if (dl >= 0 && dl <= lag) return "hold";   /* 先頭のすぐ後ろ：並んで待つ */
  const Dent = hxDist30(G, M, M.ent), fd = c => { const v = Dent[c[1] * W + c[0]]; return v >= 0 ? v : 0; };
  // 自分のほうが奥にいる（先頭が後から来た）：先頭のところへ寄る。それ以外は先頭の通った跡（lag マス後ろ）をたどる
  const tgt = fd(here) > fd(lc) ? lc : LP.path[Math.max(0, LP.k - lag)];
  const p = hxPath30(G, M, here, tgt) || hxPath30(G, M, here, lc); if (!p || p.length < 2) return "hold";
  hxPlan30(S0, h, p); hxStep30(S0, N0, h, G, M, p[1]); return "hold"; }

/* ---------- 盗み：盗賊は鉱脈の広間が見えたら寄る ---------- */
function hxLootSee30(S0, N0, G, M, party) { if (M.loot || M.lootNo) return; const i = party[0] && party[0].pos; if (i == null) return; const R = S0.path[i];
  if (!(typeof hasFac12 === "function" && hasFac12(R, "mine"))) { M.lootNo = 1; return; }
  const th = party.find(h => h.job === "thief" && !M.robbed[h.id]); if (!th) return; const HL = g30halls(G), fh = HL[0]; if (!fh) { M.lootNo = 1; return; }
  const seen = fh.cells.filter(c => hxOpen30(G, M, c[0], c[1])); if (!seen.length) return;
  // 見張りから遠い、広間のマスをねらう
  const mons = N0.mons.filter(m => m.pos === i && m.hp > 0 && (!m.down || m._h30) && m.c30); const far = c => mons.reduce((a, m) => Math.min(a, Math.abs(m.c30[0] - c[0]) + Math.abs(m.c30[1] - c[1])), 99);
  const c = seen.slice().sort((p, q) => far(q) - far(p))[0]; M.loot = { by: th.id, c: c.slice() }; hxN30(N0).st.loot++; hxSay30(N0, th, "鉱脈だ…ちょっと寄るぜ", i, "must"); }
function hxRob30(S0, N0, h, G, M, here) { const i = h.pos; if (M.robbed[h.id]) return false;
  // 見張り：同じ広間か3マス以内に、起きていて手のあいた魔物がいたら盗めない。仲間が引きつけて打ち合っている間なら盗める（隙をつく）。掘り出すのに2手、じゃまされずにいること。8手待ってだめならあきらめる
  const HC = hallMap30(G), hid = HC[here[1] * G.W + here[0]], watch = N0.mons.filter(m => m.pos === i && m.hp > 0 && (!m.down || m._h30) && !(m.sleep > 0) && m.c30 && m.vsH30 == null && m.flk30 == null && ((hid >= 0 && HC[m.c30[1] * G.W + m.c30[0]] === hid) || Math.abs(m.c30[0] - here[0]) + Math.abs(m.c30[1] - here[1]) <= 3));
  M.lw = (M.lw || 0) + 1; if (watch.length) { M.dig = 0; if (M.lw > 8) { M.robbed[h.id] = 1; hxSay30(N0, h, "見張りがいる…無理だ", i, "must"); } return false; }
  M.dig = (M.dig || 0) + 1; if (M.dig < 2) { hxSay30(N0, h, "よし、今のうちに…", i, "", "dig" + i + ":" + h.id); return false; }
  M.robbed[h.id] = 1; M.robOk = 1; h.rob30 = 1; hxN30(N0).st.robbed++; const g = Math.min(Math.max(0, (S0.dp || 0) + (N0.dp || 0)), Math.round(20 * (1 + 0.1 * (h.lv || 1))));   /* 盗む量は前の計算（層に入った瞬間に盗む）と同じ */
  if (g > 0) { N0.stolen = (N0.stolen || 0) + g; say5(N0, h.name, `魔石を${g}いただいた！`, i, "esc"); try { pop10(N0, i, `-${g}DP`, "bad"); } catch (e) {} } return true; }

/* ---------- 性格と寄り道（エージェントF）：勇者ごとに夜の動きが違って見えるように ----------
   ・欲ばり（h.greedy。盗賊とボスは除く）：施設の広間（鉱脈の水晶・祭壇のお供え・墓所の副葬品）が見えたら寄って拾う。盗賊ほどうまくない（掘るのに4手、見張りが同じ広間にいれば戦っていても拾えない、量は4割。1夜に隊で1回。その子を倒せば取り返せる）
   ・用心深い（h.coward）：先頭の踏みそうな罠に気づくことがある。知らない分かれ道で立ち止まって相談する。細い道より広間を先に見る
   ・手柄好き（h.glory30。臆病でも欲ばりでもない前に出る子の一部・ボス）：強い魔物（力がみんなの平均の1.25倍以上か、Lvが平均+2以上）が通り道の外の広間に見えたら、そこへ向かいたがる。勝てそうにない・みんな弱っているときは先頭が止める
   寄り道は1夜に2回・1つの層で1回まで。知っている道で9マス以内の所だけ（夜が長くなりすぎない） */
const hxGreed30 = h => !!h.greedy && h.job !== "thief" && !h.boss;
const hxWary30 = h => !!h.coward && !h.boss;
const hxPow30 = o => Math.max(1, o.hp) * Math.max(1, o.atk || 1);   /* 強さのものさし：今の体力×攻撃（勇者と魔物で同じ） */
const hxMonLive30 = m => m.hp > 0 && (!m.down || m._h30);          /* night30 は勇者から遠い子を1手のあいだ「倒れた」あつかいで隠す（_h30）。隠れているだけの子は生きている */
const hxMid30 = m => m.ref ? m.ref.id : -1;
function hxStrong30(N0, m) { const A = N0.mons.filter(o => o.hp > 0 && o.pos != null), lv = o => (o.ref && o.ref.lv) || 1, n = Math.max(1, A.length), av = A.reduce((a, o) => a + hxPow30(o), 0) / n, al = A.reduce((a, o) => a + lv(o), 0) / n;
  return hxPow30(m) >= av * 1.25 || lv(m) >= al + 2; }
/* 手柄好きを決める：夜のはじめに1回。顔ぶれの種（X.seed）と子の番号で決めるので、同じ種なら同じ */
function hxGlorySet30(N0, h) { if (h.glory30 != null) return; const X = hxN30(N0); h.glory30 = h.boss ? 1 : (!h.coward && !h.greedy && /warrior|knight|hunter|mage/.test(h.job) && (((X.seed ^ (h.id * 2654435761)) >>> 0) % 100) < HX30.gloryP) ? 1 : 0; }
function hxDetEnd30(N0, M, why) { if (!M.det || M.det.done) return; M.det.done = why || 1; M.tgt = null; if (why === "give" || why === "noway") hxN30(N0).st.detGive++; }
/* 寄り道を決める（先頭の手のときに呼ぶ）。見えた物だけで決める */
function hxDetSee30(S0, N0, G, M, party, here, D) { const X = hxN30(N0), L = party[0]; if (!L) return; const i = L.pos, W = G.W;
  if (M.det || X.detN >= HX30.detMax || (N0.fight30 && N0.fight30[i])) return;
  if (M.loot && !M.robbed[M.loot.by]) return;   /* 盗賊の盗みが先 */
  const hpR = party.reduce((a, o) => a + o.hp / o.max, 0) / party.length, say2 = (by, t) => { if (L && L !== by) hxSay30(N0, L, t, i, "must"); };   /* 先頭の返事（寄り道を言い出したのが先頭でなければ） */
  // 欲ばり：施設の広間（いちばん大きい広間）が見えたら
  if (!M.grNo && !X.grN) { const R = S0.path[i], fac = ["mine", "altar", "grave"].find(f => typeof hasFac12 === "function" && hasFac12(R, f)), g = party.find(o => hxGreed30(o) && o.hp > o.max * 0.5);
    if (!fac || (fac === "mine" && M.robOk)) M.grNo = 1;   /* 盗賊が盗んだあとの鉱脈には寄らない */
    else if (g) { const fh = g30halls(G)[0], seen = fh ? fh.cells.filter(c => hxOpen30(G, M, c[0], c[1]) && D[c[1] * W + c[0]] >= 0) : [];
      if (seen.length) { const mons = N0.mons.filter(m => m.pos === i && hxMonLive30(m) && m.c30), far = c => mons.reduce((a, m) => Math.min(a, Math.abs(m.c30[0] - c[0]) + Math.abs(m.c30[1] - c[1])), 99);
        const c = seen.slice().sort((p, q) => far(q) - far(p) || D[p[1] * W + p[0]] - D[q[1] * W + q[0]])[0];
        if (D[c[1] * W + c[0]] > HX30.detLen) { M.grNo = 1; return; }   /* 遠い：先を急ぐ */
        M.grNo = 1;
        if (hpR < HX30.greedHp) { X.st.greedNo++; hxSay30(N0, g, "あそこに何か…", i, "must"); say2(g, "寄り道してる場合か！"); return; }   /* みんな弱っている：先頭が止める */
        M.det = { kind: "greed", by: g.id, c: c.slice(), n: 0, fac }; X.detN++; X.grN = 1; X.st.greed++;
        hxSay30(N0, g, { mine: ["お、水晶だ…少しいただくか", "お、宝の匂い…"], altar: ["お供え物があるぞ…", "お、宝の匂い…"], grave: ["墓の中に何か光ってる…", "お、宝の匂い…"] }[fac][(N0.t + g.id) % 2], i, "must"); say2(g, ["少しだけだぞ", "手短にな", "おい、寄り道するな…"][(N0.t + L.id) % 3]); return true; } } }
  // 手柄好き：強い魔物が見えたら
  const gl = party.find(o => o.glory30 && o.hp > o.max * 0.6); if (!gl) return; M.glS = M.glS || {};
  /* 見える魔物：自分のマスが見えている子と、端が1マスでも見えた広間にいる子（広間は明るいので、入口からでも奥の魔物が見える。細い道からは広間の中のマスまでは見えていない） */
  const HC = hallMap30(G), hk = {}; for (let k = 0; k < W * G.H; k++) if (HC[k] >= 0 && M.kn[k] === 1) hk[HC[k]] = 1;
  const seen = N0.mons.filter(m => m.pos === i && hxMonLive30(m) && m.c30 && (hxOpen30(G, M, m.c30[0], m.c30[1]) || hk[HC[m.c30[1] * W + m.c30[0]]]) && !M.glS[hxMid30(m)]); seen.forEach(m => { M.glS[hxMid30(m)] = 1; });
  const st = seen.filter(m => hxStrong30(N0, m)).sort((a, b) => hxPow30(b) - hxPow30(a))[0]; if (!st) return;
  const d = hxDetD30(G, M, D, st.c30), mh = HC[st.c30[1] * W + st.c30[0]], LP = L.p30, onR = mh >= 0 && LP.path.slice(LP.k).some(c => HC[c[1] * W + c[0]] === mh), r = hxPow30(st) / Math.max(1, party.reduce((a, o) => a + hxPow30(o), 0));
  if (onR || d < 0) { X.st.gloryOn++; hxSay30(N0, gl, ["あいつは俺がやる！", "強そうなのがいるな…腕が鳴る"][(N0.t + gl.id) % 2], i, "", "gon" + i + ":" + gl.id); return; }   /* もう通り道にいる：寄り道はいらない */
  if (d > HX30.detLen + 3) return;
  const w = party.find(o => hxWary30(o) && o !== gl);
  if (r > 0.8 || hpR < 0.6 || (w && r > 0.4)) { X.st.gloryVeto++; hxSay30(N0, gl, "強そうなのがいる…行かせてくれ", i, "must"); const v = w || (L !== gl ? L : party.find(o => o !== gl)); if (v) hxSay30(N0, v, r > 0.8 ? "やめておけ、あれは無理だ" : hpR < 0.6 ? "今は無理だ、傷が深い" : "やめようよ…嫌な予感がする", i, "must"); return; }   /* 勝てそうにない・弱っている・用心深い子が止める */
  M.det = { kind: "glory", by: gl.id, mid: hxMid30(st), n: 0 }; X.detN++; X.st.glory++;
  hxSay30(N0, gl, ["強そうなのがいる…手柄にしてやる！", "あいつを倒せば名が上がる！"][(N0.t + gl.id) % 2], i, "must"); say2(gl, ["おい、待て！", "…しかたない、行くぞ"][(N0.t + L.id) % 2]); return true; }
/* 知らないマスにいる魔物までの距離：となりの知っているマスまでの距離＋1（広間の奥は、入口の1マスしか見えていないことがある） */
function hxDetD30(G, M, D, c) { const W = G.W; if (hxOpen30(G, M, c[0], c[1])) return D[c[1] * W + c[0]]; let best = -1;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0) continue; const k = Math.abs(x - c[0]) + Math.abs(y - c[1]); if (k > 4 || !hxLos30(G, [x, y], c)) continue; const v = d + k; if (best < 0 || v < best) best = v; } return best; }
/* 避ける広間：見えた広間の魔物の強さの合計が、隊の強さを超えていたら（ボスがいる隊・手柄好きがその子をねらっているときは避けない）。最初に気づいたとき、ひとこと */
function hxAvoid30(N0, G, M, h) { const out = {}, P = hxParty30(N0, h.pos); if (!P.length || P.some(o => o.boss)) return out; const W = G.W, HC = hallMap30(G), hk = {}; for (let k = 0; k < W * G.H; k++) if (HC[k] >= 0 && M.kn[k] === 1) hk[HC[k]] = 1;
  const pw = {}; N0.mons.forEach(m => { if (m.pos !== h.pos || !hxMonLive30(m) || !m.c30) return; const id = HC[m.c30[1] * W + m.c30[0]]; if (id >= 0 && hk[id] && !(M.det && !M.det.done && M.det.mid === hxMid30(m))) pw[id] = (pw[id] || 0) + hxPow30(m); });
  const pp = P.reduce((a, o) => a + hxPow30(o), 0); Object.keys(pw).forEach(id => { if (pw[id] <= pp) return; out[id] = 1; M.avS = M.avS || {}; if (M.avS[id]) return; M.avS[id] = 1; hxN30(N0).st.cAvoid++; const w = P.find(hxWary30) || P[0]; hxSay30(N0, w, ["あそこの奴らは手強い…別の道を探そう", "あの広間はまずい…ほかを当たろう"][(N0.t + w.id) % 2], h.pos, "must"); });
  return out; }
/* 寄り道の行き先。行けなくなったらやめる */
function hxDetTgt30(N0, h, G, M, here, D) { const T = M.det, W = G.W;
  if (T.kind === "greed") { if (D[T.c[1] * W + T.c[0]] < 0) { hxDetEnd30(N0, M, "noway"); return null; } return { c: T.c, why: "det" }; }
  const m = N0.mons.find(o => hxMid30(o) === T.mid && o.pos === h.pos);
  if (!m || !hxMonLive30(m) || !m.c30) { hxDetEnd30(N0, M, "gone"); return null; }
  if (hxOpen30(G, M, m.c30[0], m.c30[1]) && D[m.c30[1] * W + m.c30[0]] >= 0) return { c: m.c30.slice(), why: "det", mc: m.c30.slice() };
  let best = null, bv = 1e9; for (let y = 0; y < G.H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0) continue; const k = Math.abs(x - m.c30[0]) + Math.abs(y - m.c30[1]); if (k > 4 || !hxLos30(G, [x, y], m.c30)) continue; if (d + k * 2 < bv) { bv = d + k * 2; best = [x, y]; } }   /* 魔物に向かって、知っている所の端まで（着けば次のマスが見える） */
  if (!best) { hxDetEnd30(N0, M, "noway"); return null; } return { c: best, why: "det", mc: m.c30.slice() }; }
/* 欲ばりが拾う：見張り（同じ広間か3マス以内の、起きている子。戦っていても見ている）がいれば拾えない。4手かけて掘り出す。6手待ってだめならあきらめる */
function hxGrab30(S0, N0, h, G, M, here) { const T = M.det, i = h.pos, X = hxN30(N0), HC = hallMap30(G), hid = HC[here[1] * G.W + here[0]];
  const watch = N0.mons.filter(m => m.pos === i && hxMonLive30(m) && !(m.sleep > 0) && m.c30 && ((hid >= 0 && HC[m.c30[1] * G.W + m.c30[0]] === hid) || Math.abs(m.c30[0] - here[0]) + Math.abs(m.c30[1] - here[1]) <= 3));
  T.lw = (T.lw || 0) + 1; if (watch.length) { T.dig = 0; if (T.lw > 6) { hxDetEnd30(N0, M, "watch"); hxSay30(N0, h, "ちぇっ、見張りがいる…", i, "must"); } return; }
  T.dig = (T.dig || 0) + 1; if (T.dig === 1) hxSay30(N0, h, T.fac === "mine" ? "これは高く売れそうだ…" : "どれどれ…", i, "", "gd" + i + ":" + h.id);
  if (T.dig < HX30.greedDig) return;
  hxDetEnd30(N0, M, "grab"); X.st.grab++; const g = Math.min(Math.max(0, (S0.dp || 0) + (N0.dp || 0) - (N0.stolen || 0)), Math.round(HX30.greedCut * 20 * (1 + 0.1 * (h.lv || 1))));   /* 盗賊の量（hxRob30）の4割 */
  if (g > 0) { N0.stolen = (N0.stolen || 0) + g; h.gr30v = (h.gr30v || 0) + g; try { say5(N0, h.name, `へへ、魔石を${g}いただいた！`, i, "esc"); pop10(N0, i, `-${g}DP`, "bad"); } catch (e) {} }   /* 「いただいた」：歩く画面（fp30）が盗みの演出（💎盗まれた！・袋を持つ）を出す合言葉。吹き出しはそちらにまかせる */ else hxSay30(N0, h, "…なんだ、何もないじゃないか", i, "must"); }

/* ---------- 逃げ道：知っているマスだけで入口へ（歩いてきた道を戻る） ---------- */
function hero30Flee(S0, N0, h, here) { const i = h.pos, G = g30(S0, i), M = hxMem30(S0, N0, i); hxSee30(S0, N0, G, M, here, 1); return hxPath30(G, M, here, M.ent) || bfs30(G, here, M.ent); }

/* ---------- 相談：けが人が出た・勝手に逃げ出した子がいる・仲間が倒れた ---------- */
function hxCouncil30(S0, N0) { const X = hxN30(N0), LI = typeof lordIdx === "function" ? lordIdx(S0) : -1, rnd = N0.rnd || Math.random;
  const live = N0.heroes.filter(h => hxAlive30(h) || (h.walk != null && h.st !== "dead" && h.st !== "escaped" && h.st !== "down")), init = N0.heroes.length;
  // 何が起きたか：新しく逃げ出した子（相談で決めた逃げは除く）・深手の子・倒れた子
  const subj = []; N0.heroes.forEach(h => { const was = h.fl30; h.fl30 = !!h.flee; if (h.st === "dead" && !h.dd30) { h.dd30 = 1; if (!h.routed27 && !h.rout27) subj.push([h, "dead"]); return; } if (!hxAlive30(h)) return;
    if (h.flee && !was && !h.gr30) subj.push([h, "fled"]); else if (!h.flee && !h.boss && h.hp < h.max * 0.35 && !h.wd30) { h.wd30 = 1; subj.push([h, "hurt"]); } else if (!h.flee && h.stay30 && h.hp < h.max * 0.15 && h.wd30 === 1) { h.wd30 = 2; subj.push([h, "hurt"]); } });
  subj.forEach(([s, why]) => { const i = s.pos; if (i == null || i === LI) return; const mem = live.filter(o => o !== s && !o.flee && o.pos !== LI && (o.pos === i || (o.walk != null && o.cor === i) || Math.abs((o.pos ?? -9) - i) <= 1)); if (!mem.length) return;
    X.st.council++; const M = hxMem30(S0, N0, i), all = mem.concat(why === "dead" ? [] : [s]), heal = mem.some(o => o.sk && o.sk.heal && o.hp > o.max * 0.4), boss = mem.some(o => o.boss),
      hpR = all.reduce((a, o) => a + o.hp / o.max, 0) / all.length, lost = N0.heroes.filter(o => o.st === "dead" || o.st === "escaped" || (o.flee && o !== s)).length / init, depth = Math.max(0, Math.min(1, (s.maxPos || i) / Math.max(1, LI)));
    /* 進むか退くか：みんなの体力・回復役がいるか・どこまで来たか・何人やられたか・ボスがいるか（ボスは退かない）
       エージェントF：さらに「見えている魔物の強さ（勝てない相手からは引く）」「回復の残り（僧侶の手当ては使うほど効きが落ちる）」「主の間が近いか（近ければ押し切る）」を足した。決めた理由をひとこと言う */
    const pr = mem.find(o => o.sk && o.sk.heal && o.hp > o.max * 0.4), healT = pr ? 0.35 * Math.pow(0.85, pr.hc23 || 0) : 0,
      tr = hxThreat30(S0, N0, i, M) / Math.max(1, all.reduce((a, o) => a + hxPow30(o), 0)), thrT = HX30.thrW * (tr > 2 ? 0.8 : tr > 1.2 ? 0.45 : tr > 0.7 ? 0.15 : 0) * (typeof BAL_ON37 !== "undefined" && BAL_ON37 && lost === 0 && !N0.mons.some(m => m.pos === i && m.down && !m._h30) ? 0.4 : 1),   /* BAL_ON37（エージェントR 11/30）：その層でまだ誰も倒れていない（魔物も勇者も）うちは、強さで引く重みを4割に。前は最初の一当てでひとりが傷つくと、まだ戦っていない魔物まで数えて「勝てない」と全員で引き返し、一度も倒さず倒されずに夜が20秒で終わった（Q：late30 #0） */
      lordT = LI > 0 && i >= LI - 1 ? 0.3 + (hxOpen30(g30(S0, i), M, M.exit[0], M.exit[1]) ? 0.1 : 0) : 0,
      gm = all.find(o => o.glory30 && !o.boss && hxAlive30(o)), perT = gm ? HX30.perW : 0,   /* 性格：手柄好きがいれば（けがをした本人でも）押す。用心深い子の「戻ろう」で引く向きは入れない（本物の夜で、2人の隊が入ってすぐ・主の間の手前で引き返し、見せ場がなくなった：SEED=2・3） */
      base = hpR + 0.25 * depth - 0.55 * lost + (boss ? 1 : 0) + (mem.length >= 2 ? 0.1 : -0.1) + (rnd() - 0.5) * 0.2, press = base + healT - thrT + lordT + perT;
    /* 理由：引くときはいちばん重い理由（強さ・傷・失った仲間）、進むときは押し切った理由（主の間・手当て） */
    const flip = HX30.perW && press >= 0.5 && gm && press - HX30.perW < 0.5 ? gm : null;   /* 手柄好きのひと押しで「進む」に決まった：その子が言う */
    const why2 = flip ? [HX30.perW, "ここまで来て引けるか！", "per"] : press < 0.5 ? [[thrT, "あいつらには勝てない…引くぞ！", "thr"], [Math.max(0, 0.85 - hpR), "傷が深すぎる…引き返そう", "hp"], [0.55 * lost, "仲間を失いすぎた…戻ろう", "lost"]].sort((a, b) => b[0] - a[0])[0]
      : lordT > 0 && press - lordT < 0.5 ? [lordT, "主の間は近い！ 押し切るぞ", "lord"] : healT > 0 && press - healT < 0.5 ? [healT, "手当てすれば、まだ行ける", "heal"] : thrT > 0 ? [thrT, "手強いが…行くぞ", "push"] : null;
    const L = mem.slice().sort((a, b) => hxRank30(a) - hxRank30(b) || a.id - b.id)[0], other = mem.find(o => o !== L) || L, fight = !!(N0.fight30 && N0.fight30[i]);   /* 足を止めるかは前のまま（リアルタイムの戦いも数えると、1日目のセーブ9で相談の流れが変わり、2人とも倒れた。手当てだけ hxFight30 で止める） */
    if (!fight) M.council = Math.max(M.council, HX30.council);   /* 戦っていなければ、足を止めて話す */
    hxSay30(N0, L, why === "dead" ? s.name + "がやられた…どうする？" : why === "fled" ? s.name + "、待て！" : "大丈夫か、" + s.name + "！", i, "must");
    if (press < 0.5) { // 全員で引き返す（深手で退いたあつかい：何も持ち帰らない）
      X.st.retreat++; if (why2[2] === "thr") X.st.cThreat++; if (flip) X.st.cPer = (X.st.cPer || 0) + 1; hxSay30(N0, flip || other, why2[1], i, "must");   /* 理由はほかの子が言い、先頭が「全員で引き返すぞ！」（ひとりのときは先頭が両方） */ hxBub30(N0, L.id, "全員で引き返すぞ！", i, "must"); try { say5(N0, L.name, "全員で引き返すぞ！", i); } catch (e) {}
      all.concat(why === "fled" ? [s] : [], N0.heroes.filter(o => o.st === "wait")).forEach(o => { if (o.boss) return;   /* まだ入ってきていない仲間も、入口で引き返す */ o.flee = true; o.gr30 = 1; o.fl30 = true; o.rout27 = 1; o.loot = 0; o.stay30 = 0; if (!o.wy30) o.wy30 = why2[2]; }); M.council = 0; M.rest = 0; return; }   /* wy30：逃げた理由（結果と朝の1枚に出す。T2 11/30） */
    X.st.cPush++; if (flip) { X.st.cPer = (X.st.cPer || 0) + 1; hxSay30(N0, flip, why2[1], i, "must"); } else if (why2 && why2[2] === "lord") { X.st.cLord++; hxBub30(N0, L.id, why2[1], i, "must"); }   /* 押し切る理由が主の間なら、先頭が言う（下の返事とは別に吹き出しを出す） */ else if (why2 && why2[2] === "push" && other !== L) hxSay30(N0, other, why2[1], i, "must");
    if (why === "dead") { if (other !== L) hxSay30(N0, other, "仇はとる…進むぞ", i); return; }
    if (why === "fled") { if (s.rout27 && !s.boss && s.hp > 0 && heal) { /* 深手で退こうとした子：僧侶がいれば引き止めて手当てし、後ろに回す。逃げ道を1マスでも戻っていたら、その場所を今のマスにする（絵が前のマスへ飛ばないように） */ hxUnflee30(s); s.flee = false; s.fl30 = false; s.rout27 = 0; s.stay30 = 1; s.rear30 = 1; X.st.stay++; hxSay30(N0, s, "…すまん、まだやれる", i, "must"); if (!fight) { M.rest = HX30.rest; X.st.heal++; } return; }
      /* こわがって逃げ出した子（魔物の視線・咆哮の「恐怖」：fp30 の fx.scare。深手ではない）：体力が半分以上あって臆病でなければ、仲間が呼びもどす（1夜に1人1回）（エージェントG 11/29）
         後半のセーブ20（SEED=1）で、入口で視線の魔物に次々とおびえ、9人中8人が32秒で逃げ帰っていた（相談は「あいつは戻らせろ」で8回とも見送り）。2回目の恐怖はそのまま逃げる */
      if (HX30.rally && !s.rout27 && !s.boss && !s.coward && !s.ral30 && s.hp >= s.max * 0.5 && hxAlive30(s) && s.pos === i) { s.ral30 = 1; hxUnflee30(s); s.flee = false; s.fl30 = false; X.st.rally = (X.st.rally || 0) + 1; hxSay30(N0, L, ["落ち着け、" + s.name + "！ 戻れ！", "逃げるな、" + s.name + "！"][(N0.t + L.id) % 2], i, "must"); hxBub30(N0, s.id, "…す、すまない", i, "must"); return; }
      X.st.sendBack++; if (other !== L) hxSay30(N0, other, "あいつは戻らせろ、俺たちは行く", i); return; }
    // 深手（まだ逃げていない）：手当てして後ろへ回す／回復役がいなくて重いなら一人で帰す。臆病な子は自分から帰りたがる（「残れ」と言われてすぐ逃げ出していた）
    if (s.coward && !s.boss && !heal) { X.st.sendBack++; hxSay30(N0, s, "もう無理だ…戻らせてくれ", i, "must"); s.flee = true; s.gr30 = 1; s.fl30 = true; if (!s.wy30) s.wy30 = "coward"; return; }
    if (s.hp < s.max * 0.25 && !heal && !s.boss) { X.st.sendBack++; s.flee = true; if (!s.wy30) s.wy30 = "hp"; s.gr30 = 1; s.fl30 = true; s.rout27 = 1; s.loot = 0; hxSay30(N0, L, "お前は戻れ、" + s.name, i, "must"); return; }
    s.rear30 = 1; s.stay30 = 1; X.st.stay++; hxSay30(N0, L, heal ? "手当てする、後ろに下がってろ" : "後ろに下がってろ", i, "must"); if (heal && !fight) { M.rest = HX30.rest; X.st.heal++; } }); }
/* 見えている魔物の強さの合計（hxPow30）：その層で、自分のマスか、端が見えた広間にいる、生きている子 */
function hxThreat30(S0, N0, i, M) { const G = g30(S0, i), W = G.W, HC = hallMap30(G), hk = {}; for (let k = 0; k < W * G.H; k++) if (HC[k] >= 0 && M.kn[k] === 1) hk[HC[k]] = 1;
  return N0.mons.filter(m => m.pos === i && hxMonLive30(m) && m.c30 && (hxOpen30(G, M, m.c30[0], m.c30[1]) || hk[HC[m.c30[1] * W + m.c30[0]]])).reduce((a, m) => a + hxPow30(m), 0); }
function hxUnflee30(s) { const F = s.p30f, P = s.p30; if (F && P && F.i === s.pos && P.i === s.pos) { const c = F.path[F.k]; P.path.length = P.k + 1; if (c && !hxEq30(c, P.path[P.k])) { P.path.push(c.slice()); P.k++; } s.c30 = P.path[P.k]; } s.p30f = null; }
/* 戦っている層か（エージェントG 11/29）：1手の計算の打ち合い（fight30）だけでなく、リアルタイムの戦い（fp30 の rtRooms30・勇者の rtBusy30）も数える。
   前は fight30 だけを見ていた。リアルタイムの夜は、遠い魔物を1手のあいだ隠すので fight30 が空のことが多く、入口の乱戦のまっ最中に「戦っていない」とされ、
   相談の手当て（hxHeal30、+550 など）が戦いの上から何度も入っていた。手当ての休み（M.rest）は数えるが、戦っている層では治さない（治すのはリアルタイムの僧侶）。後半のセーブ5（SEED=1）で、勇者が入口から100秒動かず魔物も4体しか倒れない、終わらない戦いになっていた */
function hxFight30(N0, i) { if (N0.fight30 && N0.fight30[i]) return true; if (N0.rtRooms30 && N0.rtRooms30[i] && typeof rtOn30 === "function" && rtOn30(N0, i)) return true; const now = typeof performance !== "undefined" ? performance.now() : 0; return N0.heroes.some(h => h.pos === i && h.rtBusy30 && now - h.rtBusy30 < 400); }
/* 手当て：相談のあとの休みの間、僧侶がいちばん弱った仲間を治す（止めている子は1手の計算で手を出せないので、ここで治す。治す量は前の計算と同じ、だんだん減る） */
function hxHeal30(S0, N0, i) { const P = N0.heroes.filter(h => hxAlive30(h) && h.walk == null && h.pos === i && !h.flee); const pr = P.find(h => h.sk && h.sk.heal); if (!pr) return; const low = P.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (!low || low.hp >= low.max * 0.9) return;
  const v = Math.round(Math.pow(0.85, (pr.hc23 = (pr.hc23 || 0) + 1) - 1) * pr.atk * 2.2 * (1 + 0.3 * ((pr.sk.heal || 1) - 1))); low.hp = Math.min(low.max, low.hp + v); low.poison = 0; hxBub30(N0, pr.id, "+" + v + " 手当て", i, "heal"); }

/* ---------- 体のない魔物（エージェントG 11/29） ----------
   となりの層へ駆けつけた魔物（logic11 の rove・rush で m.pos が m.home と違う）は、歩く画面では住みかの層に隠れたままで、来た層には体がない。
   リアルタイムが動いている夜は1手ずつの戦いを止めている（rtOn30）ので、だれもその子を叩けず、そばの勇者は night30 の「敵が近い」で1歩も動けなくなる。
   後半のセーブ12（SEED=1）で、蝙蝠1匹のために勇者8人が3層目の入口で夜の終わりまで（60秒以上）止まっていた。
   体が戦いの場の外（入口の階段の上）で止まった子も同じ（後半のセーブ5：骸骨2体が入口の階段に立ったまま、残った勇者2人が30秒以上止まっていた）。
   体ができるまで・戻るまで（作る・動かすのは歩く画面の側）、そういう子はこの1手だけ隠す（night30 の「遠い子を隠す」と同じやり方）。勇者はその子を気にせず進む */
function hxGhost30(S0, N0) { const F = typeof window !== "undefined" && window.__fp26, X = hxN30(N0); if (!F || !F.rooms || !X.live) return [];
  const out = []; N0.mons.forEach(m => { if (m.down || m.hp <= 0 || m.pos == null || m.mto != null) { m.gh30 = 0; return; } const Rm = F.rooms[m.pos]; if (!Rm || Rm.classic || !Rm.G30) return; if (typeof rtOn30 === "function" && !rtOn30(N0, m.pos)) return;
    const a = (Rm.acts || []).find(o => o.m && !o.hero && !o.hide && (o.al30 ?? 1) > 0 && o.m.id === (m.ref && m.ref.id));
    /* 体が戦いの場の外（入口・降り口の階段の上。fp30 の inHall30 と同じ線）：リアルタイムはその子と戦わない。通りすぎるだけのこともあるので、3手続いたら */
    const outA = !!a && !(a.z < 0.3 && a.z <= (Rm.ZS ?? 0) - 2 && a.z >= (Rm.ZE ?? -1e9) + 2), near = N0.heroes.some(h => h.pos === m.pos && hxAlive30(h) && h.c30 && m.c30 && Math.abs(h.c30[0] - m.c30[0]) + Math.abs(h.c30[1] - m.c30[1]) <= T30.range);
    if (!((!a && m.pos !== m.home) || (outA && near && HX30.ghOut))) { m.gh30 = 0; return; } if (a && (m.gh30 = (m.gh30 || 0) + 1) < 3) return;
    out.push(m); const g = X.gh || (X.gh = {}), id = m.ref ? m.ref.id : -1; if (!g[id]) { g[id] = 1; X.st[a ? "ghostOut" : "ghost"] = (X.st[a ? "ghostOut" : "ghost"] || 0) + 1; } });
  return out; }

/* ---------- 1手のまとめ ---------- */
/* TR_ON63（12/2 本人「5層とかになったらどうするん？」→ b：夜明けで勇者が消えるのをやめる）：前の上限の手数（だいたい600手）をこえたら、
   主の部屋にいない勇者は疲れて「引き上げる」と決め、歩いて入口へ戻る（戻る途中も魔物に襲われる。持ち帰った魔石・宝箱はそのまま）。主の部屋で戦っている勇者は引き上げない。
   夜の終わりは「全員が倒れた・逃げ切った・主が倒れた」。万一のための上限は前の2倍。?tr63=0 で前のまま（夜明けで消える） */
var TR_ON63 = true; try { const q = /[?&]tr63(?:=(\d))?/.exec(location.search); if (q) TR_ON63 = q[1] !== "0"; } catch (e) {}
var LX_ON59 = true; try { const q = /[?&]lx59(?:=(\d))?/.exec(location.search); if (q) LX_ON59 = q[1] !== "0"; } catch (e) {}
const HX30MAXT = typeof MAX_T5 !== "undefined" ? MAX_T5 : 600;   /* 夜の手数の上限（もとの値）。見た目を待った手のぶんだけ、その夜はのばす（待った手で時間切れになり、勇者が「逃げきった」あつかいにならないように） */
stepNight5 = (prev => function (S0, N0) {
  if (!N0 || N0.done || N0.scout || !S0.path.every((r, i) => g30(S0, i))) return prev.apply(this, arguments);
  const X = hxN30(N0), F = N0.flags10 || (N0.flags10 = {});
  /* 絵が動いているか：リアルタイムの1コマ（rt30Step）が前の手から1回でも進んでいれば、見た目を待ってよい */ X.live = N0.rt30t != null && N0.rt30t !== X.hb; X.hb = N0.rt30t;
  /* 前の計算の「層に入った瞬間にランダムで迷う（横穴）」「層に入った瞬間に鉱脈から盗む」は使わない。迷うのは本当の分かれ道・行き止まりで、盗むのは鉱脈の広間まで行ってから */
  N0.heroes.forEach(h => { hxGlorySet30(N0, h); if (h.x30i) return; h.x30i = 1; S0.path.forEach((r, i) => { F["lost" + i + ":" + h.id] = 1; F["rob" + i + ":" + h.id] = 1; }); });
  if (typeof BRAWL_ON37 !== "undefined" && BRAWL_ON37 && typeof window !== "undefined" && window.__eng30) N0.eng37 = (N0.eng37 || 0) + 1;   /* BRAWL_ON37（エージェントR 11/30）：打ち合い中の1手は0.5秒になったので、上限の数え方では0.5手（その半分を上限に足す）。実時間の上限を前と同じに（後半 #13 で 659/660 手の上限に当たっていた） */
  const vw0 = X.st.vwait; try { if (LX_ON59 && !S0.sim23 && N0.lord && !N0.lord.down && typeof lordIdx === "function") { const li = lordIdx(S0); if (N0.heroes.some(h => (h.st === "in" || h.st === "hold30") && !h.flee && h.pos === li) && (N0.lx59 || 0) < 240) N0.lx59 = (N0.lx59 || 0) + 1; }   /* LX_ON59（12/2）：主の部屋（奥まで55mほど）を勇者が歩いている間は夜をのばす（多くて240手）。計算では主のとなりなのに体は歩いている途中で夜明けになり、だれも戦わないまま「逃げ帰った」になっていた（にらみ合いに見えた夜） */
  MAX_T5 = HX30MAXT + Math.min(HX30.vwExt, X.vws || 0) + Math.floor((N0.eng37 || 0) / 2) + (TR_ON63 ? 0 : (N0.lx59 || 0)); } catch (e) {}
  if (TR_ON63) try { const base = Math.round(MAX_T5 * (window.__tb63k || 1));   /* __tb63k：検査用（早く疲れさせる） */ N0.tb63 = base; MAX_T5 = Math.round(base * 2);   /* 万一のための上限だけ2倍で残す */
    if (N0.t >= base && !(N0.lord && N0.lord.down)) { const li = typeof lordIdx === "function" ? lordIdx(S0) : -1; let n = 0, L = null;
      N0.heroes.forEach(h => { if (h.boss || h.flee || !(h.st === "in" || h.st === "hold30" || h.st === "wait") || h.pos === li) return; h.flee = true; h.gr30 = 1; h.fl30 = true; h.stay30 = 0; if (!h.wy30) h.wy30 = "tired"; if (h.st === "wait") h.out63 = 1; n++;   /* out63：中に入る前に帰った子（逃げた・持ち逃げ・因縁に数えない。12/3 監査） */ if (!L && h.st !== "wait") L = h; });
      if (n && !N0.tr63) { N0.tr63 = 1; if (L) { hxBub30(N0, L.id, "夜が明ける…今夜はここまでだ、引き上げるぞ", L.pos, "must"); try { say5(N0, L.name, "夜が明ける…今夜はここまでだ、引き上げるぞ", L.pos); } catch (e) {} } } } } catch (e) { console.warn("tr63", e); }   /* のばすのは多くて vwExt 手まで（エージェントG：上限なしだと、だれかが毎手どこかで待つ後半の夜は MAX_T5 が終わりなくのび、夜が3分をこえても終わらなかった） */
  const gh = HX30.ghost ? hxGhost30(S0, N0) : []; gh.forEach(m => { m.down = true; m._h30 = 1; });
  let r; try { r = prev.apply(this, arguments); } finally { gh.forEach(m => { if (m._h30) { m.down = false; m._h30 = 0; } }); }
  if (X.st.vwait > vw0) X.vws = (X.vws || 0) + 1;
  try { Object.keys(X.L).forEach(i => { const M = X.L[i]; if (M.council > 0) M.council--; else if (M.rest > 0) { M.rest--; if (HX30.rtHeal || !hxFight30(N0, +i)) hxHeal30(S0, N0, +i); }
      /* 手柄好きがねらった子を倒したら、ひとこと（倒したのが誰でも、ねらった子が生きていれば） */ const T = M.det; if (T && T.kind === "glory" && !T.win && T.done !== "give" && T.done !== "noway") { const m = N0.mons.find(o => hxMid30(o) === T.mid), b = N0.heroes.find(o => o.id === T.by); if (m && (m.hp <= 0 || (m.down && !m._h30)) && b && hxAlive30(b)) { T.win = 1; X.st.gloryWin++; hxSay30(N0, b, ["討ち取った！ 手柄だ！", "見たか！ 俺の手柄だ！"][(N0.t + b.id) % 2], b.pos, "must"); } } });
    /* 欲ばりが拾った魔石は、その子を倒せば取り返せる（盗賊の盗みは前のまま取り返せない。欲ばりの寄り道を、魔物で待ちかまえる好機にする） */
    N0.heroes.forEach(h => { if (h.gr30v > 0 && h.st === "dead") { const v = Math.min(h.gr30v, N0.stolen || 0); h.gr30v = 0; if (v > 0) { N0.stolen -= v; X.st.grBack = (X.st.grBack || 0) + v; try { pop10(N0, h.pos, `+${v}DP 取り返した`, "info"); say5(N0, h.name, `（拾った魔石${v}を落とした）`, h.pos); } catch (e) {} } } });
    hxCouncil30(S0, N0); } catch (e) { console.warn("hero30", e); }
  return r; })(stepNight5);
/* 相談で「残る」と決めた子は、そのあと勝手に深手で逃げ出さない（体力がもっと減ったら、もう一度相談する） */
mid27 = (prev => function (S2, N2) { const st = N2 && N2.heroes ? N2.heroes.filter(h => h.stay30 && !h.flee && h.st === "in") : []; st.forEach(h => { h.flee = true; }); try { return prev.apply(this, arguments); } finally { st.forEach(h => { h.flee = false; }); } })(mid27);

/* ---------- 11/30 エージェントT2：勇者が逃げ帰った「わけ」を、結果と朝の1枚に一言 ----------
   Y2 のはじめての人・ふつうの通しで、9日目 0/3・12日目 0/4（全員に逃げられ💎204持ち逃げ）。前の1枚は🟠「8回中2回 主が倒れる」だったのに、
   主は無傷・魔物もほぼ無傷で、なぜ帰ったのかがどこにも出なかった。逃げる決まり（相談・恐怖・深手・盗み）はそのままで、逃げ出したときの理由に印（wy30）を付けるだけ。
   相談で決めたもの（勝てない・傷・仲間を失った・臆病・深手）は相談の所で付けた。ほかの道（魔物の恐怖 fx.scare、リアルタイムの「む、無理だ…」、宝箱、盗み、
   臆病の深手）は、逃げ出した次の手でそのときの様子から付ける。最後まで逃げていない子（夜明け・主を倒したつもり）は夜の終わりに付ける */
const WHY30 = { thr: "😨 勝てないと見て引き返した", hp: "🩸 傷が深くて逃げた", lost: "💀 仲間を失って引き返した", coward: "🐔 臆病で逃げ出した", scare: "😱 こわくなって逃げた",
  rob: "💰 魔石を盗んで満足して帰った", chest: "📦 宝箱を持って帰った", time: "🌅 夜が明けて帰った", tired: "🌅 夜が明けるので引き上げた", lord: "👑 主を倒したと思って帰った", etc: "🏃 引き返した" };
/* FEAR_ON40 のときは恐怖で逃げる子がいないので、残りは「etc」（相談の外で逃げた、ほかの理由。めったに出ない。出たら理由の付け忘れ） */
function why30of(h) { if (h.loot) return "chest"; if (h.rob30) return "rob"; if (h.coward && h.hp < h.max * 0.25) return "coward"; if (h.hp < h.max * 0.35) return "hp"; return FEAR_ON40 ? "etc" : "scare"; }
/* ---------- FEAR_ON40（エージェントF 11/30 夕）：恐怖は「逃げる」から「すくむ」へ ----------
   本人（11/30 16:34）「弱める？フリーズとかじゃダメなん？」。前はゴーストなどの恐怖（fx.scare：視線・咆哮・特性の「悪夢」「雄叫び」）が当たると、その場で逃げ出した。
   ふつうでも入口のゴースト2体に勇者が次々おびえ、体力満タンのまま全員逃げて💎を2割持ち逃げ、魔物も勇者もだれも倒れない夜になっていた（late30 の0・Y2 の9日目と12日目。T2 の「逃げたわけ」で😱×4）。
   いまは、当たった子はその場で数秒すくんで動けない（振らない・歩かない・よけない）。解けたら戦いに戻る。同じ子が続けてすくまないよう、解けてから8秒は効かない。
   逃げるのは今までどおり、傷が深い・相談で引き返す・臆病・宝箱・盗みのときだけ。
   ・リアルタイムの夜（fp30 の rtHit から A＝体が来る）：体を2.5秒止める（stag30 と同じ止め方）。見た目は fp30 で震え＋頭の上の青いしずく（文字は出さない：夜の文字すくなめ CL39）
   ・1手の計算（予報・おまかせの試算 fix27、rt版でない夜。A なし）：足止め（stuck）3手。stuck の子は1手の計算で歩かず振らない（logic11）。間は8手
   リアルタイムの部屋では1手の計算の恐怖は使わない（logic11 の側で外す）：前は両方から当たっていて、1回の殴りで2度おびえる機会があった
   false にすると前のまま（当たったら逃げる。乱数の使い方も前と同じ） */
var FEAR_ON40 = (typeof window !== "undefined" && window.__fear40 != null) ? !!window.__fear40 : true;
const FZ40 = { ms: 2500, cd: 8000, t: 3, tcd: 8 };   /* すくむ長さ（リアルタイム ms／1手の計算 手）・解けてから効かない間 */
function fear40(N0, m, h, r, A, now) {
  if (!m || !m.fx || !m.fx.scare || !h || h.boss || h.flee || h.st !== "in") return false;
  if (!FEAR_ON40) { if (r() < m.fx.scare) { h.flee = true; N0.scF40 = (N0.scF40 || 0) + 1; if (!A) try { say5(N0, h.name, pick(HERO_LINES5.scared, r), h.pos); } catch (e) {} return true; } return false; }   /* 前のまま */
  if (A) { if (now < (h.fzCd40 || 0) || r() >= m.fx.scare) return false; h.fzCd40 = now + FZ40.ms + FZ40.cd; A.frz40 = now + FZ40.ms; A.stag30 = Math.max(A.stag30 || 0, now + FZ40.ms);
    try { if (typeof mise30add === "function") mise30add("fear", { who: (m.ref && m.ref.nick) || m.name || "" }); } catch (e) {} }
  else { if (N0.t < (h.fzT40 || 0) || r() >= m.fx.scare) return false; h.fzT40 = N0.t + FZ40.t + FZ40.tcd; h.stuck = Math.max(h.stuck || 0, FZ40.t); }
  N0.frz40 = (N0.frz40 || 0) + 1; h.fz40n = (h.fz40n || 0) + 1;
  if (h.fz40n === 1) try { say5(N0, h.name, "う…足が、動かない…", h.pos); } catch (e) {}   /* 記録（ログ）に1夜1人1回だけ。夜の画面には文字を出さない */
  return true; }
stepNight5 = (prev => function (S0, N0) { const r = prev.apply(this, arguments); try { if (N0 && N0.heroes) N0.heroes.forEach(h => { if (h.flee && !h.wy30 && h.st !== "dead") { h.wy30 = why30of(h); if (h.wy30 === "scare") { const f = (N0.mons || []).filter(m => m.pos === h.pos && m.fx && m.fx.scare > 0 && !m.down && m.hp > 0).sort((a, b) => b.fx.scare - a.fx.scare)[0]; if (f) h.wyBy30 = (f.ref && f.ref.nick) || f.name; } } });   /* おびえさせた魔物（恐怖のスキル：ゴーストなど） */ } catch (e) {} return r; })(stepNight5);
{ const _er = endRaid9; endRaid9 = function (S0, N0) { try { if (N0 && !N0.scout && !(S0 && S0.sim23) && N0.heroes) { const ld = !!(N0.lastStand23 || (N0.lord && N0.lord.down)), E = N0.heroes.filter(h => h.st === "escaped" || h.st === "in" || h.st === "wait");
      const c = {}, by = []; E.forEach(h => { const k = h.flee ? (h.wy30 || why30of(h)) : ld ? "lord" : "time"; c[k] = (c[k] || 0) + 1; if (k === "scare" && h.wyBy30 && !by.includes(h.wyBy30)) by.push(h.wyBy30); });
      const md = (N0.mons || []).filter(m => m.down).length, lh = N0.lord ? Math.max(0, (N0.lord.max || N0.lord.hp) - N0.lord.hp) : 0;
      S0.esc30 = E.length ? { day: S0.day, n: S0.raidNo, c, by, calm: !ld && md === 0 && lh <= 0 && !N0.heroes.some(h => h.st === "dead") } : null; } } catch (e) { console.error(e); } return _er.apply(this, arguments); }; }
/* 一言：多い理由から。だれとも戦わずに帰ったときは、予報（奥まで来たときの話）と食い違うので、そのことも */
function escLine30(R) { if (!R || !R.c) return ""; const ks = Object.keys(R.c).sort((a, b) => R.c[b] - R.c[a]);
  return `🏃 逃げたわけ：${ks.map(k => `${WHY30[k] || k}${R.c[k] > 1 ? `×${R.c[k]}` : ""}${k === "scare" && R.by && R.by.length ? `（${R.by.slice(0, 3).map(esc).join("・")}の😱恐怖）` : ""}`).join("・")}${R.calm ? `<br><small>戦う前に帰った（予報の「主が倒れる」は奥まで来たときの話）</small>` : ""}`; }
resultStage15 = (prev => function (r) { let h = prev(r); try { const R = S.esc30; if (R && r.esc && !r.dawnOnly) { const t = `<div class="box bad esc30">${escLine30(R)}</div>`, k = h.indexOf('<div class="rs-grid">'); h = k >= 0 ? h.slice(0, k) + t + h.slice(k) : h + t; } } catch (e) { console.error(e); } return h; })(resultStage15);
/* 朝の1枚（prep37 の recap37。このファイルより後で読まれるので、読み終わってから包む） */
setTimeout(() => { try { if (typeof recap37 !== "function") return; recap37 = (prev => function (R) { let h = prev.apply(this, arguments); try { const E = S.esc30; if (R && R.esc && E) { const t = `<div class="hint esc30m">${escLine30(E)}</div>`, k = h.indexOf('<div class="p37f">'); h = k >= 0 ? h.slice(0, k) + t + h.slice(k) : h + t; } } catch (e) {} return h; })(recap37); } catch (e) {} }, 0);
{ const st = document.createElement("style"); st.textContent = `.esc30{font-size:12px;text-align:left;line-height:1.5}.esc30 small,.esc30m small{opacity:.85}.esc30m{margin-top:4px;line-height:1.5}`; document.head.appendChild(st); }
