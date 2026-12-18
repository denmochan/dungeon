// ================= 魔王のかけら（40個）と記憶の場面 =================
// 主は砕かれた魔王のかけら。防衛の節目と、侵略で落とした街・都市・砦・王都でかけらが手に入る。
// 4個ごとに記憶が1場面もどる。数は転生しても残る（meta.k25）
const KK25 = [
  // 防衛：勇者を初めて倒す
  { id: "warrior", nm: "折れた角", how: "戦士を初めて倒す", eff: "主の攻撃 +3%", fx: { latk: .03 } },
  { id: "knight", nm: "黒い鱗", how: "聖騎士を初めて倒す", eff: "主の体力 +5%", fx: { lhp: .05 } },
  { id: "thief", nm: "影の爪", how: "盗賊を初めて倒す", eff: "罠の威力 +5%", fx: { trap: .05 } },
  { id: "mage", nm: "灰の瞳", how: "魔法使いを初めて倒す", eff: "魔法の威力 +5%", fx: { magic: .05 } },
  { id: "priest", nm: "焦げた羽", how: "僧侶を初めて倒す", eff: "回復 +5%", fx: { heal: .05 } },
  { id: "hunter", nm: "遠吠えの牙", how: "狩人を初めて倒す", eff: "飛び道具 +5%", fx: { bow: .05 } },
  // 防衛：夜をしのぐ
  { id: "n10", nm: "古い鎖", how: "通算10回 襲撃をしのぐ", eff: "毎日 💎+2", fx: { dp: 2 } },
  { id: "n20", nm: "地の底の脈", how: "通算20回 襲撃をしのぐ", eff: "毎日 💎+3", fx: { dp: 3 } },
  { id: "n30", nm: "眠りの砂", how: "通算30回 襲撃をしのぐ", eff: "寝床の回復が早い", fx: { bed: 1 } },
  { id: "n50", nm: "闇の外套", how: "通算50回 襲撃をしのぐ", eff: "勇者に地図を持ち帰られにくい", fx: { mapx: 1 } },
  { id: "n70", nm: "番人の杖", how: "通算70回 襲撃をしのぐ", eff: "魔物みんなの体力 +3%", fx: { mhp: .03 } },
  { id: "n100", nm: "王冠のかけら", how: "通算100回 襲撃をしのぐ", eff: "魔物みんなの攻撃 +3%", fx: { matk: .03 } },
  // 防衛：転生
  { id: "r1", nm: "最初の息", how: "初めて転生する", eff: "主の体力 +5%", fx: { lhp: .05 } },
  { id: "r3", nm: "呼ぶ声", how: "転生3回", eff: "転生で連れていける子 +1", fx: { keep: 1 } },
  { id: "r5", nm: "古い名", how: "転生5回", eff: "もらえる魂 +10%", fx: { soul: .1 } },
  { id: "r10", nm: "二つめの声", how: "転生10回", eff: "転生で連れていける子 +1", fx: { keep: 1 } },
  // 防衛：戦いの節目
  { id: "throne", nm: "玉座の石", how: "主の間で勇者を倒す", eff: "主の攻撃 +3%", fx: { latk: .03 } },
  { id: "wipe", nm: "血の盃", how: "勇者の一行を全滅させる", eff: "もらえる魂 +5%", fx: { soul: .05 } },
  { id: "nomap", nm: "迷いの霧", how: "地図を一度も持ち帰らせず30夜", eff: "勇者が迷いやすい", fx: { lost: 1 } },
  { id: "evo1", nm: "芽吹く卵", how: "初めて進化させる", eff: "育つのが早い +5%", fx: { xp: .05 } },
  { id: "evo2", nm: "竜の骨", how: "最後の姿まで進化させる", eff: "育つのが早い +5%", fx: { xp: .05 } },
  { id: "k100", nm: "吸われた魂", how: "勇者を100人倒す", eff: "もらえる魂 +10%", fx: { soul: .1 } },
  { id: "boss5", nm: "聖剣の破片", how: "名のある勇者5人をすべて倒す", eff: "主の攻撃 +5%", fx: { latk: .05 } },
  // 侵略：街8
  { id: "t1", nm: "鉄の鱗", how: "街を落とす", eff: "魔物みんなの体力 +2%", fx: { mhp: .02 }, src: "town" },
  { id: "t2", nm: "赤い爪", how: "街を落とす", eff: "門へのダメージ +10%", fx: { gate: .1 }, src: "town" },
  { id: "t3", nm: "夜の翼", how: "街を落とす", eff: "飛ぶ魔物の攻撃 +5%", fx: { fly: .05 }, src: "town" },
  { id: "t4", nm: "石の牙", how: "街を落とす", eff: "櫓への攻撃 +10%", fx: { tower: .1 }, src: "town" },
  { id: "t5", nm: "渇きの舌", how: "街を落とす", eff: "毎日 💎+3", fx: { dp: 3 }, src: "town" },
  { id: "t6", nm: "静かな足", how: "街を落とす", eff: "遠征が1日短い", fx: { march: 1 }, src: "town" },
  { id: "t7", nm: "遠い耳", how: "街を落とす", eff: "警戒度が上がりにくい", fx: { alert: 1 }, src: "town" },
  { id: "t8", nm: "黒い血", how: "街を落とす", eff: "魔物みんなの攻撃 +2%", fx: { matk: .02 }, src: "town" },
  // 侵略：都市3
  { id: "c1", nm: "見る目", how: "都市を落とす", eff: "将軍の⭐とスキルが見える", fx: { eye: 1 }, src: "city" },
  { id: "c2", nm: "聞く耳", how: "都市を落とす", eff: "反撃の方角が前の日にわかる", fx: { ear: 1 }, src: "city" },
  { id: "c3", nm: "語る口", how: "都市を落とす", eff: "拠点で選べる魔物 +1", fx: { pick: 1 }, src: "city" },
  // 侵略：砦＝封印の楔5
  ...["一", "二", "三", "四", "五"].map((k, i) => ({ id: "w" + (i + 1), nm: "封印の楔 " + k, how: "砦を落とす", eff: "王都の守りが弱る・主の攻撃と体力 +3%", fx: { latk: .03, lhp: .03, wedge: 1 }, src: "fort" })),
  // 王都
  { id: "heart", nm: "魔王の心臓", how: "王都の封印石を壊す", eff: "魔王の復活", fx: {}, src: "capital" },
];
{ const c = {}; KK25.forEach(k => { if (k.src && k.src !== "capital") { c[k.src] = (c[k.src] || 0) + 1; k.how += `（${c[k.src]}つ目）`; } }); }
{ const FL = {"warrior": "戦士の剣に食いこんでいた、ねじれた角の先。", "knight": "聖騎士の盾の裏に、隠すように貼りついていた。", "thief": "盗賊が持ち出そうとした袋の底で、冷たく光った。", "mage": "焼けた杖の先に、まだ見ている目がひとつ。", "priest": "祈りの火に焼かれても、羽は燃えきらなかった。", "hunter": "狩人の首飾り。獣の牙に混じって、ひとつだけ温かい。", "n10": "巣の奥の土から出てきた。何かをつないでいた鎖。", "n20": "床に耳をあてると、遠くで川の音がする。", "n30": "番人が眠らずにいられたのは、これのおかげだった。", "n50": "勇者の目には、ここがただの暗がりに見える。", "n70": "握ると、魔物たちが一斉にこちらを見た。", "n100": "冠をかぶったことは、一度もないはずだった。", "r1": "消えたはずの体に、もう一度息が通る。", "r3": "呼べば、来る子がいる。前よりひとり多く。", "r5": "誰かが昔、この名で呼んでいた。", "r10": "声がふたつ重なって聞こえる。片方は、自分の声だ。", "throne": "この席に座っていたのは、王ではなかった。", "wipe": "ひとりも逃がさなかった夜の、乾かない盃。", "nomap": "地図は燃やした。道はもう、霧の中だ。", "evo1": "殻の内側に、見覚えのある紋がある。", "evo2": "かつて同じ川の岸にいた者の骨。", "k100": "剣から解かれた魂が、百の灯になって戻ってきた。", "boss5": "あの夜、胸に届いた刃の先。", "t1": "街の門の飾りにされていた。", "t2": "鍛冶屋の炉の底で、溶けずに残っていた。", "t3": "教会の鐘楼に吊るされていた、黒い羽根。", "t4": "見張り櫓の土台に埋めこまれていた。", "t5": "街の井戸の底。水が涸れない理由がこれだった。", "t6": "宿屋の床下で、旅人の足音を消していた。", "t7": "役所の壁の中で、ずっと噂を聞いていた。", "t8": "市場の秤の重りにされていた。", "c1": "時計塔のてっぺんで、街を見下ろしていた。", "c2": "領主の館。密談はぜんぶ、これに聞かれていた。", "c3": "大聖堂の説教台の下で、祈りの言葉を吸っていた。", "w1": "一本目。王都の方角で、地がうめいた。", "w2": "二本目。封印石に、細いひびが走る。", "w3": "三本目。王都の井戸が熱を帯びはじめる。", "w4": "四本目。石の奥から、鼓動が聞こえる。", "w5": "最後の一本。もう、何も支えていない。", "heart": "わたしのものだ。"}; KK25.forEach(k => { k.fl = FL[k.id] || ""; }); }   // かけらの一行の語り
const KKMAX25 = KK25.length;
// いま効いている効果の種類（ほかは準備中と出す）
const KKON25 = ["latk", "lhp", "mhp", "matk", "dp", "soul", "keep", "xp", "trap", "magic", "heal", "bow", "bed", "mapx", "lost", "gate", "fly", "tower", "march", "alert", "eye", "pick", "wedge"];
const kkEff25 = k => k.eff + (k.id === "heart" || Object.keys(k.fx).some(x => KKON25.includes(x)) ? "" : "（準備中）");
// はじめの語り（最初に遊ぶとき1回）と、侵略の地図を初めて開いたときの語り
const PRO25 = ["序", "王国は魔王を砕き、\nその魂を地の底にまいた。|かけらのひとつが、\nいま、小さな洞窟で目を覚ます。|それが、あなただ。|巣を守れ。勇者を退けよ。\nかけらを集めれば、思い出す。"];
const PROINV25 = ["地上へ", "人の村や街の奥には、\n砕かれたかけらが封じられている。|それを守るのは、何も知らない人々だ。|……それでも、取り返しに行く。"];
// 記憶の場面（かけら4個ごと）。| で段落、\n で行
const MEM25 = [
  ["目覚め", "暗い。冷たい。\n体のどこにも、自分の形がない。|「目を覚ませ。\n　おまえは砕かれたのだ」|声は、足もとの石の奥から聞こえた。"],
  ["番人", "地の底には、熱い川が流れていた。\n目には見えない、魔力の川。|わたしはその岸に座り、\nあふれぬよう、ずっと見張っていた。|膝では、小さな魔物が眠っていた。"],
  ["狩り", "倒れた魔物から、\n白い光が立ちのぼる。|光は勇者の剣に吸いこまれ、\n刃が、かすかに明るくなる。|あれは退治ではない。\n刈り取りだ。"],
  ["昔の地上", "丘の向こうに、人の村。\nこちらには、魔物の森。|あいだに石が一つ置かれていて、\n誰もそれをこえなかった。|それで、うまくいっていた。"],
  ["王の使い", "金の冠をかぶった男が、\n地の底まで降りてきた。|「その力を、\n　少し分けてはくれまいか」|わたしは首をふった。\nあふれたら、誰にも止められない。|……そして、あの夜が来た。"],
  ["裏切り", "地の底への道を知る人間は、\n一人だけだった。|わたしが友と呼び、\n川のほとりで何度も語りあった男。|勇者たちの先頭で\n松明をかかげていたのは、\nその男だった。"],
  ["楔", "砕かれたわたしの上に、\n大きな石が据えられた。|五本の楔が打ちこまれ、\nそのたびに、地がうめいた。|楔があるかぎり、石は割れない。|……一本ずつなら、抜ける。"],
  ["砕かれた夜", "剣が胸に届いたとき、\n痛みより先に、音がした。|硝子が割れるような、高い音。|わたしは千のかけらになって、\n闇の底へ散った。|最後に見えたのは、\n魔物たちが一匹ずつ、\n光に変わっていく姿だった。"],
  ["あふれる魔力", "番人のいない川は、\n少しずつ岸を削っていた。|地上の井戸が熱を帯び、\n封印石に、細いひびが走る。|王国はまだ知らない。\n足もとが、崩れかけていることを。"],
  ["すべて思い出す", "封印石の前に立つ。\n中で、わたしの心臓が脈打っている。|思い出した。\nわたしは、奪いに来たのではない。\n席に戻りに来たのだ。|石に手をかける。\n地の底の川が、\nわたしの名を呼んだ。"],
];
function kk25(S0) { const M = metaOf8(S0); const K = M.k25 = M.k25 || {}; K.got = K.got || {}; K.job = K.job || {}; K.boss = K.boss || {}; K.q = K.q || []; K.seen = K.seen || 0; return K; }
const kkN25 = S0 => Object.keys(kk25(S0).got).length;
function kkFx25(S0, key) { try { if (!S0) return 0; const K = kk25(S0); let t = 0; KK25.forEach(k => { if (K.got[k.id] && k.fx[key]) t += k.fx[key]; }); return t; } catch (e) { return 0; } }
function kkGive25(S0, id) { const K = kk25(S0); if (K.got[id] || !KK25.find(k => k.id === id)) return false; K.got[id] = 1; K.q.push(id); return true; }
// 防衛の節目をまとめて確かめる
function kkCheck25(S0) {
  const K = kk25(S0), M = metaOf8(S0), st = (typeof stats15 === "function" ? stats15(S0) : {}) || {};
  ["warrior", "knight", "thief", "mage", "priest", "hunter"].forEach(j => { if (K.job[j]) kkGive25(S0, j); });
  K.won = Math.max(K.won || 0, (st.raids || 0) - (K.lost || 0));   // 襲撃をしのいだ回数（転生をまたいで数える）
  [10, 20, 30, 50, 70, 100].forEach(n => { if (K.won >= n) kkGive25(S0, "n" + n); });
  [1, 3, 5, 10].forEach(n => { if ((M.runs || 0) >= n) kkGive25(S0, "r" + n); });
  if (K.throne) kkGive25(S0, "throne");
  if ((st.perfect || 0) >= 1) kkGive25(S0, "wipe");
  if ((S0.best || 0) >= 30 && !S0.mapLeak25) kkGive25(S0, "nomap");
  const ev = Math.max(K.evo || 0, ...(S0.mons || []).map(m => m.evos || 0)); K.evo = ev;
  if (ev >= 1) kkGive25(S0, "evo1"); if (ev >= 2) kkGive25(S0, "evo2");
  if ((st.kills || 0) >= 100) kkGive25(S0, "k100");
  if (typeof BOSS_NAMES5 !== "undefined" && BOSS_NAMES5.every(n => K.boss[n])) kkGive25(S0, "boss5");
}
// 襲撃のあと：倒した勇者の種類・主の間・名のある勇者・地図を持ち帰られたか
{ const _er = endRaid9; endRaid9 = function (S0, N0) {
  try { const K = kk25(S0);
    if (N0.lord && N0.lord.down) K.lost = (K.lost || 0) + 1;
    N0.heroes.forEach(h => { if (h.st === "dead") { if (h.job) K.job[h.job] = 1; if (h.boss) { K.job.knight = 1; if (h.name) K.boss[h.name] = 1; } const r = S0.path[h.pos]; if (r && r.kind === "lord") K.throne = 1; }
      else if ((h.st === "escaped") && h.map) S0.mapLeak25 = 1; });
  } catch (e) {}
  const out = _er(S0, N0); try { kkCheck25(S0); } catch (e) {} return out; }; }
{ const _rb = rebirth8; rebirth8 = function (S0) { const T = _rb(S0); try { kkCheck25(T); } catch (e) {} return T; }; }
{ const _fd = finishDay9; finishDay9 = function (S0, rep) { const r = _fd(S0, rep); try { kkCheck25(S0); } catch (e) {} return r; }; }
// 効果：主の攻撃・体力は lordMax5・lordAtk5（logic5）に入れた（主の画面の数字にも出る）
// 効果：魔物の体力・攻撃（カードの数字にも出る）
{ const _bm = bookMul23; bookMul23 = function (k) { const b = _bm(k); try { return b * (1 + (k === "hp" ? kkFx25(S, "mhp") : k === "atk" ? kkFx25(S, "matk") : 0)); } catch (e) { return b; } }; }
// 効果：育つ早さ・毎日のDP
{ const _en = endNight8; endNight8 = function (S0, N0) { try { const x = 1 + kkFx25(S0, "xp"); if (x > 1) N0.mons.forEach(bm => { bm.xp = Math.round(bm.xp * x); }); } catch (e) {}
  const out = _en(S0, N0); try { const d = kkFx25(S0, "dp"); if (d && out) { S0.dp += d; out.dp = (out.dp || 0) + d; out.daily = (out.daily || 0) + d; } } catch (e) {} return out; }; }

// 効果：罠（倒した魔物がいない傷＝罠・毒）・魔法（呪い役・部屋ごと攻撃）・飛び道具
{ const _hh = hurtHero5; hurtHero5 = function (S0, N0, h, d, killer) { try { let k = 1;
  if (!killer) k += kkFx25(S0, "trap");
  else { if (killer.role === "hex" || (killer.fx && killer.fx.all)) k += kkFx25(S0, "magic"); if (killer.role === "bow") k += kkFx25(S0, "bow"); }
  if (k !== 1) d = Math.round(d * k); } catch (e) {} return _hh(S0, N0, h, d, killer); }; }
// 効果：回復（戦いの始めに、癒やし役の回復量を上げる）
{ const _sn2 = startNight8; startNight8 = function (S0, rnd) { const N0 = _sn2(S0, rnd); try { const x = kkFx25(S0, "heal"); if (x) N0.mons.forEach(bm => { if (bm.fx && bm.fx.heal) bm.fx = { ...bm.fx, heal: bm.fx.heal * (1 + x) }; }); } catch (e) {} return N0; }; }
// 効果：寝床の回復が早い（休みの子は、日ごとに半分の確率でもう1日早く治る）
{ const _fd2 = finishDay9; finishDay9 = function (S0, rep) { const r = _fd2(S0, rep); try { if (kkFx25(S0, "bed")) S0.mons.forEach(m => { if (m.rest > 0 && Math.random() < 0.5) m.rest--; }); } catch (e) {} return r; }; }
// 効果：地図を持ち帰られにくい（逃げた勇者が書いた部屋の半分は、まちがった地図になる）
if (typeof mapAfter10 === "function") { const _ma = mapAfter10; mapAfter10 = function (S0, N0, out) { const before = { ...(S0.map10 || {}) }; _ma(S0, N0, out); try { if (kkFx25(S0, "mapx")) { let n = 0; Object.keys(S0.map10).forEach(k => { if (!before[k] && Math.random() < 0.5) { delete S0.map10[k]; n++; } }); if (n) { out.mapAdd = Math.max(0, (out.mapAdd || 0) - n); out.mapKnown = mapCount10(S0); } } } catch (e) {} }; }
// 侵略：街・都市・砦・王都を落とすと、その種類のかけらを順に
if (typeof invReward25 === "function") { const _ir = invReward25; invReward25 = function (n, st) { try { if (n && ["town", "city", "fort", "capital"].includes(n.type)) { const k = KK25.find(o => o.src === n.type && !kk25(S).got[o.id]); if (k) kkGive25(S, k.id); } } catch (e) {} const r = _ir(n, st); setTimeout(kkShow25, 50); return r; }; }

// ---------- 画面：かけらを手に入れた → 記憶の場面 ----------
// 閉じた直後の0.4秒は、下の画面へのタップを止める（連打で下のボタンが押されないように）
function kkBlock25() { const b = document.createElement("div"); b.style.cssText = "position:fixed;inset:0;z-index:9998"; document.body.appendChild(b); setTimeout(() => b.remove(), 400); }
function kkMemHtml25(i, P) { const [t, b] = P || MEM25[i];
  return `<div class="kkmem"><div class="kkmh">${t}${P ? "" : `<b>かけら ${(i + 1) * 4}</b>`}</div>${b.split("|").map(p => `<p>${p.split("\n").map(l => `<span>${l}</span>`).join("")}</p>`).join("")}</div>`; }
function kkShow25() {
  if (typeof S === "undefined" || !S || document.querySelector(".kk25ov")) return;
  if (typeof title !== "undefined" && title) return;   /* タイトル画面の上には出さない（押そうとした操作が空振りした） */
  if ((typeof view !== "undefined" && view === "night") || document.querySelector(".inv25wrap") || (typeof stage !== "undefined" && stage && /result|raid/.test(stage.k || ""))) return;   // 戦いの結果を見てから出す   // 戦いの最中は出さない
  const K = kk25(S), needPro = !K.pro && typeof title !== "undefined" && !title; if (!needPro && !K.q.length && K.seen >= Math.min(MEM25.length, Math.floor(kkN25(S) / 4))) return;
  const ov = document.createElement("div"); ov.className = "kk25ov"; document.body.appendChild(ov);
  let until = 0, pendSeen = false, pendQ = false;   // 出てすぐのタップは無視（連打や、裏のボタンを押したつもりのタップで飛ばさない）
  const step = () => {
    if (Date.now() < until) return;
    if (pendSeen) { K.seen++; pendSeen = false; } if (pendQ) { K.q.shift(); pendQ = false; }   // 見たものは「次へ」を押したときに消す（途中で閉じても、次に開いたらまた出る）   // 記憶は「閉じたとき」に読んだことにする
    if (!K.pro && !title) { K.pro = 1; ov.innerHTML = `<div class="kkmemwrap">${kkMemHtml25(0, PRO25)}<div class="kktap">タップで閉じる</div></div>`; until = Date.now() + 1500; }
    else if (K.q.length) { const id = K.q[0], k = KK25.find(o => o.id === id); pendQ = true;
      ov.innerHTML = `<div class="kkget"><div class="kkglow"></div><div class="kkt">かけらを手に入れた</div><div class="kkshard">✦</div><div class="kknm">${k.nm}</div>${k.fl ? `<div class="kkfl">${k.fl}</div>` : ""}<div class="kkhow">${k.how}</div><div class="kkeff">${kkEff25(k)}</div><div class="kkcnt">魔王復活 ${kkN25(S) - K.q.length + 1}/${KKMAX25}</div><div class="kktap">タップで次へ</div></div>`;
      until = Date.now() + 700; try { if (typeof sfx16 === "function") sfx16("win"); } catch (e) {} }
    else if (K.seen < Math.min(MEM25.length, Math.floor(kkN25(S) / 4))) { ov.innerHTML = `<div class="kkmemwrap"><div class="kkmt">記憶がもどる</div>${kkMemHtml25(K.seen)}<div class="kktap">タップで閉じる</div></div>`; pendSeen = true; until = Date.now() + 1500; }
    else { ov.remove(); kkBlock25(); try { if (typeof save === "function") save(); } catch (e) {} if (typeof render === "function") render(); return; }
    try { if (typeof save === "function") save(); } catch (e) {} };
  ov.onclick = step; step();
}
// いま効いている効果の合計
function kkSum25() { const L = [["latk", "主の攻撃", "%"], ["lhp", "主の体力", "%"], ["matk", "魔物の攻撃", "%"], ["mhp", "魔物の体力", "%"], ["dp", "毎日の💎", ""], ["soul", "もらえる魂", "%"], ["keep", "連れていける子", "体"], ["xp", "育つ早さ", "%"], ["trap", "罠", "%"], ["magic", "魔法", "%"], ["heal", "回復", "%"], ["bow", "飛び道具", "%"]];
  const out = L.map(([k, n, u]) => { const v = kkFx25(S, k); return v ? `${n} +${u === "%" ? Math.round(v * 100) : v}${u}` : ""; }).filter(Boolean);
  return out.length ? `<div class="kksum">いま効いている：${out.join("・")}</div>` : ""; }
// 記憶をあとから読み返す
function kkMemList25() { const K = kk25(S), ov = document.createElement("div"); ov.className = "kk25ov list"; document.body.appendChild(ov);
  ov.innerHTML = `<div class="kklist"><button class="kkclose top">✕ 閉じる</button>${kkSum25()}<div class="kkmt">記憶　${K.seen}/${MEM25.length}</div>${K.pro ? kkMemHtml25(0, PRO25) : ""}${MEM25.map((m, i) => i < K.seen ? kkMemHtml25(i) : `<div class="kkmem locked"><div class="kkmh">？？？<b>かけら ${(i + 1) * 4}</b></div></div>`).join("")}
    <div class="kkmt" style="margin-top:14px">かけら　${kkN25(S)}/${KKMAX25}</div><div class="kkall">${KK25.map(k => K.got[k.id] ? `<div class="got"><b>✦ ${k.nm}</b>${k.fl ? `<small class="kkfl2">${k.fl}</small>` : ""}<small>${kkEff25(k)}</small><small class="kkh">${k.how}</small></div>` : `<div><b>？</b><small class="kkh">${k.how}${/^n\d/.test(k.id) ? `（いま${K.won || 0}回）` : ""}</small><small>${kkEff25(k)}</small></div>`).join("")}</div>
    <button class="kkclose">閉じる</button></div>`;
  ov.querySelectorAll(".kkclose").forEach(b => b.onclick = () => ov.remove()); ov.onclick = e => { if (e.target === ov) ov.remove(); }; }
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="kkmem25"]'); if (!b) return; ev.stopPropagation(); kkMemList25(); }, true);
// タイトルに「魔王復活 n/40」と記憶ボタン
{ const _ts = titleScreen; titleScreen = function () { try { kkCheck25(S); } catch (e) {} const h = _ts(); try { if (altar || diffScr) return h; const K = kk25(S), n = kkN25(S);
  return h.replace('<div class="tmenu">', `<div class="kk25bar"><span class="kkfill" style="width:${n / KKMAX25 * 100}%"></span><span class="kktx">✦ 魔王復活　${n}/${KKMAX25}</span></div><div class="tmenu">`)
    .replace('<button data-a="dex">', `<button data-a="kkmem25">📜 記憶とかけら<small>記憶 ${K.seen}/${MEM25.length}</small></button><button data-a="dex">`); } catch (e) { return h; } }; }
// 描くたびに、まだ見せていないかけらがあれば出す
{ const _r = render; render = function () { const r = _r.apply(this, arguments); setTimeout(kkShow25, 30); return r; }; }
// 侵略の地図：かけらの数と、楔（28個目の記憶「楔」を見たあと）
if (typeof invOpenMap25 === "function") { const _om = invOpenMap25; invOpenMap25 = function () { const r = _om.apply(this, arguments); try { const mw = document.querySelector(".inv25map .inv25mw"); if (mw && innerWidth > innerHeight) mw.scrollTop = mw.scrollHeight; } catch (e) {} try { const K0 = kk25(S); if (!K0.invPro) { K0.invPro = 1; const ov = document.createElement("div"); ov.className = "kk25ov"; ov.innerHTML = `<div class="kkmemwrap">${kkMemHtml25(0, PROINV25)}<div class="kktap">タップで閉じる</div></div>`; const t0 = Date.now(); ov.onclick = () => { if (Date.now() - t0 > 1200) { ov.remove(); kkBlock25(); } }; document.body.appendChild(ov); try { save(); } catch (e) {} } } catch (e) {} try { const top = document.querySelector(".inv25map .inv25top"); if (top) { const K = kk25(S), w = 5 - KK25.filter(k => k.src === "fort" && K.got[k.id]).length;
  const s = document.createElement("span"); s.className = "kk25mapc"; s.textContent = `✦ ${kkN25(S)}/${KKMAX25}` + (K.seen >= 7 ? `・封印石を支える楔 ${w}/5` : ""); top.insertBefore(s, top.querySelector(".inv25cl")); } } catch (e) {} return r; }; }
