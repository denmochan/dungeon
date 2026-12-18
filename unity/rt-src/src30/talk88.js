/* ================= talk88：魔物との会話の質を上げる（12/13 本人 a・b・d「d 若干しわくなる気がしてるから、そこのだるさが出んように」「魔王とかまで配合したら一目置かれる、誰がおるかとかも」） =================
   a 種族ごとの口調：竜・冥王・吸血鬼などの上位は偉そうな口ぶり（性格より種族が勝つ）。スライムは「ぷるん」、骨は「カタカタ」など、ときどき鳴き声がまじる。種族ごとの話を全種族ぶん足す
   b 今の仕組みの話：雑兵と名前つき・宿舎・生まれたて・部屋の役目・休み・色違い
   d 出来事を覚えて話す（だるくならないように）：
      ・昨夜の自分の手柄やけがは「まず最初に必ず」話していた → 4割くらいの確率に下げる（MVP・進化は少し高め）
      ・仲間の死（雑兵が戻らなかった）は、同じ部屋か同じ種族の子だけが、2日以内に、1体につき1回だけ。ダンジョン全体でも2体まで
      ・思い出話は2回続けない。同じ話題を2回続けない
   +  一目置かれる子：いちばん格の高い子（上位の種族・最後の進化・SSRや色違い）を、ほかの子は「〇〇様」と呼んで話題にする。その子自身は偉そうに仲間を評する
   +  誰がいるか：新入り（2日以内に来た子）や、同じ部屋のいちばんの強者を話題にする
   スイッチ：TALK_ON88（?talk88=0 で切） */
var TALK_ON88 = true;
try { const q = /[?&]talk88(?:=(\d))?/.exec(location.search); if (q) TALK_ON88 = q[1] !== "0"; } catch (e) {}
const pick88 = L => L[Math.floor(Math.random() * L.length)];
/* ---- 口調の型：p ていねい（勇敢・幸運）／s やわらか（頑丈・のんびり）／r 荒っぽい（素早い・熱血）／n 偉そう（上位の種族・格の高い最後の進化） ---- */
const NOBLE_SP88 = new Set(["maou", "elderdragon", "underlord", "vampire", "lich", "dragon"]);
const tier88 = m => { const M = MON[m.sp] || {}; return M.star || ((M.rank || 1) + 2); };
const isVIP88 = m => { if (!m || m.sp === "maou" && typeof isLord82 === "function" && isLord82(m)) return false; const t = tier88(m), e = m.evos || 0, r = m.rar19 === "SSR", sh = !!m.shiny19; return t >= 5 || (t >= 4 && e >= 1) || (t >= 3 && e >= 2 && (r || sh)); };
const score88 = m => tier88(m) * 3 + (m.evos || 0) * 2 + (m.rar19 === "SSR" ? 2 : m.rar19 === "SR" ? 1 : 0) + (m.shiny19 ? 1 : 0) + (m.lv || 1) / 6;
const tone88 = m => { if (NOBLE_SP88.has(m.sp) || (tier88(m) >= 4 && (m.evos || 0) >= 2)) return "n"; return { brave: "p", lucky: "p", sturdy: "s", lazy: "s", quick: "r", hot: "r" }[m.quirk] || "p"; };
const formNm88 = m => { try { const F = (MON[m.sp] || {}).forms; const f = F && F[Math.min(F.length - 1, m.evos || 0)]; return (f && (f[0] || f.name)) || baseName82(m.sp); } catch (e) { return ""; } };
const me88 = m => ({ p: "主殿", s: "主さま", r: "主", n: "小さき主" })[tone88(m)];
/* ---- 鳴き声（ときどき行の頭か終わりにまじる） ---- */
const SND88 = { slime: ["（ぷるん）", "（ぷるぷる）"], rotslime: ["（ごぽ…）"], gemeater: ["（ちゃりん）"], skeleton: ["（カタカタ）"], bonewarden: ["（カタ…カタ）"], golem: ["……ゴゴ。"], gargoyle: ["……ゴリ。"], ghost: ["（ひゅう〜）"], sporewraith: ["（ふわ…）"],
  wolf: ["（グルル…）"], bat: ["（キキッ）"], eyebat: ["（パタパタ）"], rat: ["（チュッ）"], ratking: ["（チュチュッ）"], kobold: ["ガウ！"], myconid: ["（ぽふっ）"], fungus: ["（しゅるる）"], spider: ["（カサカサ）"], nightspider: ["（カサ…）"], mimic: ["（ガチャ）"], eye: ["（ぎょろり）"], imp: ["（ケケッ）"], orc: ["フン。"], berserker: ["ガアッ！"] };
/* ---- 種族ごとの話（その種族の声で） ---- */
const SP88 = {
  slime: ["床のしめりけで、勇者の足音がわかるの", "分かれてもまた一つにもどれるから、こわくないよ", "{me}、ぷるぷるしてるのは元気なしるし"],
  goblin: ["拾った金貨は、ちゃんと半分は{me}に渡してますって。…ほんとですよ", "勇者の荷物って、いい物が入ってるんですよね", "ゴブリンは数で勝負ってね"],
  bat: ["天井にぶら下がると、部屋ぜんぶ見えるよ", "勇者の灯りがまぶしくて、いやになる", "超音波で、壁のむこうもだいたいわかる"],
  skeleton: ["盾の持ち方だけは、体がおぼえてる", "骨は折れても、つなげばいい", "{me}、ひざがきしむのは年のせいじゃない"],
  myconid: ["はくしょん…胞子、出ちゃった", "じめじめしてるほうが、元気が出るの", "かさの色で、きょうの機嫌がわかるよ"],
  rat: ["かべの穴は全部おぼえてる", "罠のしかけ方なら、だれにも負けない", "食べ物のにおいは、三つ先の部屋からでもわかる"],
  orc: ["力こそすべてだ", "腹いっぱい食えば、もっと戦える", "小さいやつらは、おれの後ろにいろ"],
  wolf: ["群れの順番は、強さで決まる", "においで、勇者の数がわかる", "月が見えないのは、少しさびしい"],
  spider: ["糸を張って待つのは、得意なの", "巣にかかった勇者は、ゆっくりいただくわ", "八本の足、ぜんぶ手入れしてる"],
  ghost: ["かべ抜けって、けっこう疲れるんだよ", "勇者がびっくりする顔、だいすき", "体がないから、ご飯がいらないのは得かも"],
  mimic: ["（ふたが少し開いて、また閉じた）", "（中で金貨が鳴っている。目が合った気がする）"],
  lich: ["魔導の深淵は、死んでからが本番よ", "この迷宮の魔力の流れ、悪くない", "生者の時間は短い。わしには関係ないが"],
  vampire: ["ごきげんよう。今宵の勇者は、血の気が多いといいね", "日の光の届かぬここは、楽園だ", "下品な戦い方は好まないよ"],
  fungus: ["根っこは、迷宮のずっと下までのびてる", "胞子をまけば、仲間がふえる", "ゆっくり、ゆっくり、広がるの"],
  gemeater: ["きらきらした石が、いちばんのごちそう", "勇者の剣の宝石、ちょっとかじっていい？", "お腹の中の宝石、見る？"],
  dragon: ["竜の誇りにかけて、ここは通さぬ", "うろこは一枚ずつ数えている", "宝の匂いには、つい体がうずく"],
  underlord: ["冥府では、わしに逆らう者などおらなんだ", "死者の列は、いずれこの迷宮にも並ぶ", "主よ、そなたの迷宮、冥府に負けず劣らず陰気でよい"],
  golem: ["（じっとこちらを見て、ゆっくりうなずいた）", "（肩にこけが生えている。気にしていないようだ）", "……ここ。まもる。"],
  imp: ["いたずらの準備はばっちり！", "炎のつかい方、教えてあげようか？", "勇者の髪、こがしてやった！"],
  kobold: ["この石はおれのだ！", "地面の声が聞こえる。下にもっと鉱脈がある", "掘るのは得意。戦うのも、まあまあ"],
  eye: ["（ぎょろりと見つめている。全部見られている気がする）", "見えないものは、ない", "まばたきは、一日に三回だけ"],
  gargoyle: ["石の体は、勇者の剣が痛くない", "じっとしてれば、ただの像だと思われる", "夜明け前が、いちばん落ち着く"],
  chimera: ["頭がいくつもあると、けんかもする", "右の頭は肉、左の頭は魚が好き", "吠える声で、勇者の足が止まる"],
  rotslime: ["くさい？ …なれれば平気だよ", "腐ったものほど、栄養があるの", "ごぽっ…ごめん、げっぷ"],
  sapper: ["導火線の長さは、きっちり測ってある", "爆発は芸術だ", "勇者が罠を踏む音、たまらない"],
  nightspider: ["闇の中なら、だれにも見つからない", "音を立てずに近づくのが、わたしの流儀", "糸は、夜にいちばんよく光るの"],
  berserker: ["血がさわぐ…早く勇者を出せ", "痛みなど、とうに忘れた", "斧を研ぐ時間が、いちばん落ち着く"],
  bonewarden: ["門番は、門の前から動かない", "この骨、墓所の石より古い", "通りたければ、わしを倒していけ"],
  sporewraith: ["胞子と一緒に、思い出もただよってる", "森のにおいが、まだ残ってるの", "ふわふわしてるけど、ちゃんと怒ると怖いよ"],
  ratking: ["子分は千匹いる。名前はだいたい覚えてる", "王冠は、拾ったんじゃない。もらったんだ", "ネズミの数は、力だ"],
  eyebat: ["上から見れば、勇者の隊列がまる見え", "目と羽、どっちが本体か聞かないで", "見張りなら任せて"],
  elderdragon: ["……ほう。小さき主よ、何用だ", "千年眠っていたが、ここは悪くない", "わしの吐息ひとつで、勇者など灰になる"],
  maou: ["……ふん。かけらの主よ。わしの力、使いこなしてみせよ", "かつての城に比べれば狭いが、悪くない", "勇者どもは、いつの世も懲りぬ"],
};
/* 種族のセリフの口調の型（p 丁寧・s やわらか・r 荒い・n 偉そう）。書いていない種族は s */
const SPT88 = { goblin: "p", orc: "r", wolf: "r", imp: "r", kobold: "r", berserker: "r", sapper: "r", ratking: "r", chimera: "r", gargoyle: "r", skeleton: "r", rat: "r",
  lich: "n", vampire: "n", dragon: "n", underlord: "n", elderdragon: "n", maou: "n", bonewarden: "n" };
/* ---- 今の仕組みの話（口調の型ごと） ---- */
const SYS88 = {
  grunt: { p: ["いつか、名前をいただけるよう励みます", "自分はまだ雑兵。倒れたら、それまでです", "名前をもらった仲間が、少しうらやましいです"], s: ["…名前、もらえたら、うれしいな", "雑兵は、たおれたら終わり…こわいけど、がんばる"], r: ["名前なんかなくても、強けりゃいいだろ！ …でもちょっと欲しい", "雑兵だって、一番前で戦えるんだ！"], n: ["名などなくとも、わしの強さは変わらぬ"] },
  named: { p: ["{name}という名、大事にしております", "名をいただいてから、倒れても戻ってこられる。ありがたいことです"], s: ["{name}って呼ばれると、うれしい", "名前もらったから、たおれても、ちゃんと帰ってくるね"], r: ["{name}様のお通りだ！ …なんてな", "名前があると、気合いが入るぜ！"], n: ["{name}…悪くない名だ。気に入っておる"] },
  dorm: { p: ["{dorm}は居心地がいいです。仲間も増えてきました", "{dorm}の灯りを見ると、帰ってきた気がします"], s: ["{dorm}、あったかい", "{dorm}で寝ると、よく眠れる"], r: ["{dorm}、もっとでかくしてくれよ！", "{dorm}はおれたちの城だ！"], n: ["{dorm}か。わしには少々手狭だな"] },
  dormLv: { p: ["{dorm}が立派になって、皆よろこんでいます"], s: ["{dorm}、広くなった。うれしい"], r: ["{dorm}、かっこよくなったな！"], n: ["ようやく、住まいらしくなったな"] },
  nodorm: { p: ["{sp}の宿舎があれば、仲間を呼べるのですが"], s: ["{sp}のおうち、あったらいいな"], r: ["{sp}の宿舎、建ててくれよ！ 仲間がほしい！"], n: ["わしの眷属を呼ぶ住まいくらい、用意してもらいたいものだ"] },
  born: { p: ["{dorm}で生まれました。右も左もわかりませんが、よろしくお願いします"], s: ["生まれたばっかり。…ここ、どこ？"], r: ["生まれたてだけど、もう戦えるぜ！"], n: ["目覚めたばかりだ。この迷宮、案内してもらおうか"] },
  guard: { p: ["守り部屋は、待つのが仕事です。勇者が来たら真っ先に"], s: ["ここで、じっと待つ。来たら、とめる"], r: ["待つのは退屈だ！ 早く来いよ勇者！"], n: ["門を守るのは、上に立つ者のつとめよ"] },
  earn: { p: ["採掘は好きですが、夜に道具を持ったまま戦うのは不安です"], s: ["掘るの、好き。でも夜は、つるはしのまま戦うから、ちょっとこわい"], r: ["掘ってる最中に勇者が来ると、腹が立つ！"], n: ["石掘りなど、わしの仕事ではないのだがな"] },
  grow: { p: ["鍛えるのは良いのですが、汗だくのまま勇者が来ると困ります"], s: ["訓練、つかれた…このまま夜はやだな"], r: ["もっと強いやつと稽古させろ！"], n: ["鍛錬か。下の者には必要であろう"] },
  rest: { p: ["まだ傷がうずきます。次の襲撃のあとには戻れるはずです", "控えで休むと治りが早い、と聞きました"], s: ["まだ、いたい…ねてる", "控えだと、早くなおるんだって"], r: ["くそっ、まだ動けねぇ！ 早く治れ！"], n: ["…しばし休む。わしとて不死ではない"] },
  shiny: { p: ["この色、ほかの仲間とちがうのです。少し誇らしいです"], s: ["色、ちがうの。…変？"], r: ["この色、めったにいないんだぜ！"], n: ["この輝き、凡百の者とは違うのだ"] },
};
/* ---- 一目置かれる子・新入り・仲間の死 ---- */
const VIP88 = { p: ["{vip}様がおられるので、心強いです", "{vip}様の前だと、背筋がのびます", "{vip}様に、いつか稽古をつけていただきたい"], s: ["{vip}さま…こわいけど、かっこいい", "{vip}さまがいると、安心"], r: ["{vip}…いや{vip}様には、さすがに勝てねぇ", "いつか{vip}様を超えてやる！"], n: ["{vip}か。あれは、わしも認めておる"] };
const VIPME88 = { n: ["この迷宮で、わしに並ぶ者はおらぬ。…{best}は、少しは見どころがあるがな", "皆がわしを見る目が変わった。当然のことだ", "{best}あたりは、鍛えれば使いものになろう"], p: ["皆が自分を頼ってくれます。期待に応えねば", "{best}には、見どころがあります"], s: ["みんな、ぼくのこと、すごいって…てれる", "{best}、がんばってる"], r: ["おれが一番だってこと、みんな分かってきたな！", "{best}、なかなかやるじゃねぇか！"] };
const NEW88 = { p: ["新入りの{new}、なかなか筋がいいです", "{new}が来てから、部屋がにぎやかになりました"], s: ["{new}、きたばっかり。なかよくなれるかな", "{new}、よろしくね"], r: ["新入りの{new}、おれが鍛えてやる！", "{new}って新入り、生意気そうだな！"], n: ["新参の{new}か。せいぜい励め"] };
const DEAD88 = { p: ["{dead}が戻りませんでした…あいつの分まで守ります", "{dead}のことは、忘れません"], s: ["{dead}…もう、いないんだね", "{dead}の寝てたとこ、まだあったかい気がする"], r: ["{dead}のかたきは、おれが取る！", "{dead}…ちくしょう"], n: ["{dead}は散ったか。雑兵とはいえ、よく戦った"] };
/* 偉そうな子が、もとの話題（性格の口調）でしゃべると口調がちぐはぐになる → もとの話題のうち主なものは、偉そうな言い方に差しかえる */
const NB88 = { idle: ["……何だ。用がなければ下がれ", "退屈だな。勇者はまだか", "この迷宮、少しは見られるようになってきた"], again: ["しつこいな。……まあよい、聞いてやろう", "まだ何かあるのか"], raid0: ["今宵か。わしの前に立つ愚か者は、塵にしてくれる", "騒ぐな。わしがいる限り、ここは落ちぬ"], raid1: ["明晩か。せいぜい備えておけ"],
  mine: ["石掘りなど、わしの仕事ではないのだがな"], train: ["鍛錬か。下の者に手本を見せてやろう"], fight: ["前に出るのは、わしだけで足りる"], kills: ["数えるのも飽きた"], bench: ["わしを控えに置くとは、いい度胸だ"], hurt: ["……傷など、すぐに塞がる"], hungry: ["腹が減ると、機嫌が悪くなるぞ。💎を用意せよ"],
  mate: ["下の者どもは、まあ、よく働いておる"], relg: ["あれは、なかなか見どころがある"], relb: ["あれは目障りだ"], like: ["好みなど、そなたに話す義理はない"], master: ["この程度、造作もない"], lord: ["主よ、無様に倒れてくれるなよ"], alone: ["ひとりの方が、静かでよい"] };
/* 12/13 本人 b「上位3体くらいまで様で呼ばれる（格の差で呼び方も変える）」：1番＝様、2番＝殿・さん・兄貴、3番＝さん・先輩・アニキ（口調の型ごと） */
const VADR88 = [{ p: "様", s: "さま", r: "様", n: "" }, { p: "殿", s: "さん", r: "の兄貴", n: "" }, { p: "さん", s: "せんぱい", r: "のアニキ", n: "" }];
const VIP2_88 = { p: ["{vip}は頼りになります。いつか肩を並べたい", "{vip}の戦いぶり、見習わねば"], s: ["{vip}、やさしい。つよい", "{vip}のうしろ、あんしん"], r: ["{vip}もなかなかやるよな！", "{vip}には一目置いてるぜ"], n: ["{vip}も、まあ使える方だ"] };
const VIP3_88 = { p: ["{vip}には、いろいろ教わっています", "{vip}のようになれたら、と思います"], s: ["{vip}、いろいろ教えてくれる", "{vip}みたいに、なりたいな"], r: ["{vip}、今度手合わせしてくれよ！", "{vip}には、すぐ追いついてやる！"], n: ["{vip}は、伸びしろがあるな"] };
const VIPNO2_88 = { p: ["{top}様には、まだ及びません。ですが、いつか", "二番手は、悔しいものです"], s: ["{top}さまには、かなわない。…でも、がんばる"], r: ["{top}様の次はおれだ！ いや、いつか抜く！"], n: ["{top}め…いずれ、どちらが上か分からせてやる"] };
/* 12/13 本人「色違いは色違いでなんか色んな視点がある」：まわりの見方は性格と、同じ種族かどうかで変わる。色違い本人も、誇り・さびしさ・見られる居心地の悪さなど */
const SHO88 = {
  same: { brave: ["{sh}は同じ一族の誇りです", "{sh}を見ると、自分も負けていられないと思います"], sturdy: ["{sh}、同じ種族なのに、きれい…", "{sh}とは、色がちがっても、なかま"], quick: ["{sh}だけずるい！ おれもあの色がよかった！", "{sh}の色、どうやったらなれるんだ？"], lucky: ["同じ一族に{sh}がいるなんて、ツイてます♪", "{sh}にさわると、いいことあるって噂です"], lazy: ["{sh}、まぶしくて、ねれない〜", "{sh}の色、ちょっとうらやましい〜"], hot: ["色がちがうからって、{sh}に負ける気はねぇ！", "{sh}とは、いつか本気で勝負する！"] },
  other: { brave: ["{sh}は珍しい色ですが、仲間は仲間です", "{sh}は目立つから、勇者に狙われないよう気をつけねば"], sturdy: ["{sh}、きらきらしてる", "{sh}を見ると、ちょっと元気になる"], quick: ["{sh}って、なんであんな色なんだ？", "{sh}、目立ちすぎじゃね？"], lucky: ["{sh}は縁起ものです♪ 拝んでおきます", "{sh}がいる夜は、勝てる気がします"], lazy: ["{sh}、光ってて、夜でも見つけやすい〜", "{sh}…きれい…zzz"], hot: ["色なんか関係ねぇ！ 強いかどうかだ！", "{sh}が目立つなら、おれはもっと暴れて目立ってやる！"] } };
const SHME88 = { p: ["この色、少し誇らしいです。でも、皆と同じ色にも憧れます", "勇者に真っ先に狙われるのは、この色のせいでしょうか", "同じ一族の者に、色のことで気をつかわれるのが少しつらいです"], s: ["色、ちがうの。…変じゃない？", "みんな、ぼくの色、じっと見る。はずかしい", "この色、すき。でも、ちょっとさびしい"], r: ["この色、めったにいないんだぜ！", "じろじろ見んなよ！ …ま、悪い気はしねぇけど", "色じゃなくて、強さで覚えてくれよな！"], n: ["この輝き、凡百の者とは違うのだ", "下の者どもが、わしの色に見とれておる。当然だ"] };
const ICON88 = { vip2: "🎖", vip3: "🎖", vipno2: "🔥", shother: "✨", voice: "🗨", grunt: "🪖", named: "📛", dorm: "🏠", dormLv: "🏠", nodorm: "🏠", born: "🐣", guard: "🛡", earn: "⛏", grow: "📚", rest: "💤", shiny: "✨", vip: "👑", vipme: "👑", new: "🆕", dead: "🕯" };
Object.keys(ICON88).forEach(k => { try { TKICON28["t88_" + k] = ICON88[k]; } catch (e) {} });
/* ---- 仲間の死を記録（雑兵が戻らなかった時のお知らせから）。同じ部屋・同じ種族の子だけが、2日以内に1回だけ、全体で2体まで話す ---- */
{ const _t = toast; toast = function (t) { try { const x = /^💀 (.+?) は戻らなかった/.exec(String(t)); if (x && S && !S.sim23) { S.dead88 = (S.dead88 || []).filter(o => S.day - o.d <= 3); x[1].split("・").forEach(nk => { const m = S.mons.find(o => o.nick === nk); S.dead88.push({ nk, sp: m ? m.sp : "", room: m ? m.home : null, d: S.day, said: 0, by: [] }); }); } } catch (e) {} return _t.apply(this, arguments); }; }
/* 死ぬ前の部屋を覚えておく（死んだ子は S.mons から消えるので、夜の始まりの部屋を控える） */
startRaid9 = (prev => function (S0) { const N0 = prev.apply(this, arguments); try { if (S0 === S && !S0.sim23) S0.home88 = Object.fromEntries(S0.mons.map(m => [m.nick, [m.home, m.sp]])); } catch (e) {} return N0; })(startRaid9);
/* 新入りの記録（初めて見た日） */
const seen88 = () => { try { if (!S || S.sim23) return; S.seen88 = S.seen88 || {}; const first = !Object.keys(S.seen88).length; S.mons.forEach(m => { if (S.seen88[m.id] == null) S.seen88[m.id] = first ? -99 : S.day; }); } catch (e) {} };
const H88 = {};   // その子の、前の話題と思い出話の続き具合
/* talk28.js は組み立てでこのファイルより後ろに入るので、全部読みこんだあとに包む（そうしないと、もとの「昨夜の話を必ず先に」が外側に残る） */
const wrapTalk88 = prev => function (m) { if (!TALK_ON88 || !m || !S) return prev.apply(this, arguments);
  try { seen88(); const T = tone88(m), H = H88[m.id] = H88[m.id] || { last: "", mem: 0, rec: [] }, pk = L => { const F = L.filter(x => !H.rec.includes(x)); const v = pick88(F.length ? F : L); H.rec.push(v); if (H.rec.length > 10) H.rec.shift(); return v; }, fill = s => s.replace(/\{me\}/g, me88(m)).replace(/\{name\}/g, m.nick).replace(/\{sp\}/g, baseName82(m.sp));
    const C = [];   /* [話題, 重み, 行をつくる関数] */
    const sysL = k => (SYS88[k] && (SYS88[k][T] || SYS88[k].p)) || null;
    const isLord = typeof isLord82 === "function" && isLord82(m);
    /* 種族の話 */
    /* 12/16 本人の目視テスト（5）：勇敢で丁寧なスライムが「こわくないよ」と言うなど、性格の口調と種族のセリフの口調がまざっていた。
       種族のセリフにも口調の型をつけ、合うときだけ使う（丁寧どうし・偉そうどうし・くだけた口調どうし（s と r）。ト書き「（…）」はいつでも） */
    { const st = SPT88[m.sp] || "s", ok = st === T || (st !== "p" && st !== "n" && T !== "p" && T !== "n"), L = (SP88[m.sp] || []).filter(x => ok || /^（/.test(x)); if (L.length) C.push(["voice", ok ? 1.3 : 0.5, () => pk(L)]); }
    /* 雑兵・名前つき */
    if (!isLord) { if (!m.nm82) C.push(["grunt", 0.8, () => pk(sysL("grunt"))]); else C.push(["named", 0.5, () => pk(sysL("named"))]); }
    /* 宿舎 */
    const myD = (S.dorms82 || []).filter(d => d.sp === m.sp); const dn = d => (typeof dormNm86 === "function" ? dormNm86(d) : baseName82(d.sp) + "の宿舎");
    if (m.dorm82 && (S.seen88 || {})[m.id] != null && S.day - S.seen88[m.id] <= 1) { const d = (S.dorms82 || []).find(o => o.id === m.dorm82); if (d) C.push(["born", 3, () => pk(sysL("born")).replace(/\{dorm\}/g, dn(d))]); }
    if (myD.length) { const d = myD.slice().sort((a, b) => (b.lv || 1) - (a.lv || 1))[0]; C.push([(d.lv || 1) >= 2 ? "dormLv" : "dorm", 0.9, () => pk(sysL((d.lv || 1) >= 2 ? "dormLv" : "dorm")).replace(/\{dorm\}/g, dn(d))]); }
    else if (!isLord && (MON[m.sp] || {}).star) C.push(["nodorm", 0.35, () => pk(sysL("nodorm"))]);
    /* 部屋の役目・休み・色違い */
    const ro = m.home != null && typeof roleOf86 === "function" ? roleOf86(S.path[m.home]) : null; if (ro && SYS88[ro]) C.push([ro, 0.7, () => pk(sysL(ro))]);
    if (m.rest82 > 0) C.push(["rest", 1.2, () => pk(sysL("rest"))]);
    if (m.shiny19) C.push(["shiny", 0.8, () => pk(SHME88[T])]);
    /* 一目置かれる子 */
    const VL = S.mons.filter(o => !(typeof isLord82 === "function" && isLord82(o)) && isVIP88(o)).sort((a, b) => score88(b) - score88(a)).slice(0, 3), myI = VL.indexOf(m), vnm = v => v.nm82 ? v.nick : formNm88(v);
    VL.forEach((v, k) => { if (v === m || isLord) return; const adr = vnm(v) + (VADR88[k][T] || ""); const L = k === 0 ? VIP88[T] : k === 1 ? VIP2_88[T] : VIP3_88[T];
      C.push([k === 0 ? "vip" : k === 1 ? "vip2" : "vip3", (H.vipT === S.day ? 0.12 : 0.55) * (k === 0 ? 1 : 0.7), () => { H.vipT = S.day; return pk(L).replace(/\{vip\}(様|さま|さん)?/g, adr); }]); });
    if (myI === 0) { const best = S.mons.filter(o => o !== m && !isLord82(o)).sort((a, b) => power13(b) - power13(a))[0]; if (best) C.push(["vipme", 1.5, () => pk(VIPME88[T]).replace(/\{best\}/g, best.nick)]); }
    if (myI === 1) C.push(["vipno2", 1.1, () => pk(VIPNO2_88[T]).replace(/\{top\}/g, vnm(VL[0]))]);
    /* 色違いへの、まわりのいろんな見方（同じ種族かどうか・性格で変わる） */
    const shs = S.mons.filter(o => o !== m && o.shiny19 && !(typeof isLord82 === "function" && isLord82(o))); if (shs.length && !isLord && T !== "n") { const o = shs.find(x => x.sp === m.sp) || shs[0], Q = SHO88[o.sp === m.sp ? "same" : "other"][TK28[m.quirk] ? m.quirk : "brave"]; C.push(["shother", o.sp === m.sp ? 0.9 : 0.45, () => pk(Q).replace(/\{sh\}/g, o.nick)]); }
    /* 新入り（2日以内に来た子。自分以外。同じ部屋なら重め） */
    const news = S.mons.filter(o => o !== m && !isLord82(o) && (S.seen88 || {})[o.id] != null && S.day - S.seen88[o.id] <= 2 && S.day - S.seen88[o.id] >= 0); if (news.length && H.mem < 1) { const o = news.find(x => x.home === m.home) || news[0]; C.push(["new", o.home === m.home ? 0.6 : 0.25, () => pk(NEW88[T]).replace(/\{new\}/g, o.nick)]); }
    /* 仲間の死（思い出話。同じ部屋か同じ種族だけ・2日以内・1体1回・全体で2体まで・思い出話は続けない） */
    const dd = (S.dead88 || []).filter(o => S.day - o.d <= 2 && o.by.length < 2 && !o.by.includes(m.id) && o.nk !== m.nick).map(o => { const h = (S.home88 || {})[o.nk]; return Object.assign(o, { room: o.room != null ? o.room : h && h[0], sp: o.sp || (h && h[1]) }); }).filter(o => o.room === m.home || o.sp === m.sp);
    if (dd.length && H.mem < 1) C.push(["dead", 2.5, () => { const o = dd[0]; o.by.push(m.id); return pk(DEAD88[T]).replace(/\{dead\}/g, o.nk); }]);
    /* 昨夜の自分の手柄・けが（前は「必ず最初」だった → 確率で。MVP・進化は少し高め。思い出話は続けない） */
    const evs = (m.ev28 || []).filter(e => S.day - e.d <= 2 && !(H.usedEv || []).includes(e.k + e.d));
    if (evs.length && H.mem < 1) { const e = evs[evs.length - 1], w = e.k === "mvp" || e.k === "evo" ? 2.2 : 1.1; const V = TK28[m.quirk] ? m.quirk : "brave";
      C.push(["ev", w, () => { H.usedEv = (H.usedEv || []).concat(e.k + e.d).slice(-12); const L = (TKEV28[V] || {})[e.k] || ["……"]; return pk(L).replace(/\{v\}/g, e.v); }]); }
    /* もとの話題（けが・空腹・襲撃前などの役に立つ話もここ）。重さ 3 */
    C.push(["base", 3, null]);
    /* 前と同じ話題は外す */
    const C2 = C.filter(c => c[0] !== H.last || c[0] === "base"); let tot = C2.reduce((a, c) => a + c[1], 0), r = Math.random() * tot, ch = C2[C2.length - 1]; for (const c of C2) { r -= c[1]; if (r <= 0) { ch = c; break; } }
    const MEM = new Set(["ev", "dead", "new"]);
    if (ch[0] !== "base") { let line = fill(ch[2]()); if (T === "n" && ch[0] === "voice" && !NOBLE_SP88.has(m.sp)) line = line.replace(/です。?$/, "だ。"); const snd = SND88[m.sp]; if (snd && Math.random() < 0.35 && !/^（/.test(line)) { const sd = pick88(snd); line = (!/^（/.test(sd) || Math.random() < 0.5) ? sd + line : line + sd; }
      H.last = ch[0]; H.mem = MEM.has(ch[0]) ? 1 : 0; const ic = ch[0] === "ev" ? "voice" : ch[0]; return { line, top: ch[0] === "ev" ? "ev_💬" : "t88_" + ic }; }
    /* もとの話題へ：もとの関数が「昨夜の出来事」を必ず先に話さないよう、そのあいだだけ出来事を隠す */
    const ev0 = m.ev28; m.ev28 = []; let out; try { out = prev.apply(this, arguments); } finally { m.ev28 = ev0; } H.last = "base"; H.mem = 0;
    try { if (out && out.line) { if (T === "n" && NB88[out.top]) out.line = pk(NB88[out.top]); else if (T === "n") out.line = out.line.replace(/主殿|主さま|主さん/g, "小さき主"); const snd = SND88[m.sp]; if (snd && Math.random() < 0.25 && !/^（/.test(out.line)) { const sd = pick88(snd); out.line = /^（/.test(sd) ? out.line + sd : sd + out.line; } } } catch (e) {}
    return out; } catch (e) { console.error(e); window.__tkerr88 = String(e && e.stack || e).slice(0, 300); return prev.apply(this, arguments); } };
setTimeout(() => { try { talk28 = wrapTalk88(talk28); } catch (e) { console.error(e); } }, 0);
