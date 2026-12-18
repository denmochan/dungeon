// ================= proto28：魔物と話す（状況で変わるセリフ） =================
// 性格（6種）ごとの話し方 × いまの状況（けが・空腹・襲撃前・仕事・仲間・倒した数・進化・好きなもの…）。
// 同じ子に続けて話すと、ちがう話題になる。役に立つ一言（けが・空腹・守りが手薄）を優先して混ぜる。
const TK28 = {
  brave: { me: "主殿",
    idle: ["{me}、今日も持ち場は守っておりますぞ", "勇者などいつでも来いという気分です", "この迷宮は、自分が守ります", "背中は任せてください、{me}"],
    hurt: ["かすり傷です…と言いたいところですが、少し休ませてください", "この傷は、次の勇者に倍にして返します", "{me}…面目ない。すぐ戻ります"],
    hungry: ["腹が減っては戦ができぬ、と申します…💎が足りておりません", "{me}、食事が少なく力が出ません。💎を稼がねば"],
    raid0: ["今夜ですな。腕が鳴ります！", "勇者が来ると聞いて、眠れませんでした", "{me}は奥でどっしり構えていてください"],
    raid1: ["明日の夜は襲撃。剣を研いでおきます", "あと一日。並びを見直すなら今のうちですぞ"],
    mine: ["掘るのも鍛錬のうちです", "つるはしも剣も、振れば強くなる", "今日は良い石が出ました"],
    train: ["一太刀でも多く振る。それが勇者に勝つ近道です", "相手が強いほど燃えます", "訓練の相手がもっと欲しいところです"],
    fight: ["一番前は自分の場所です", "最初の一撃は、自分が入れます"],
    bench: ["{me}、出番はまだですか…？", "控えも大事な役目…と自分に言い聞かせています"],
    kills: ["これで{k}人目。まだまだ足りません", "倒した勇者の顔は、全部覚えています"],
    mate: ["{mate}とは良い稽古相手です", "{mate}の背中は、自分が守ります"],
    alone: ["この部屋は自分ひとり。少し静かすぎますな"],
    like: ["{like}…ですか？ 嫌いではありません", "{like}があると、気が引き締まります"],
    lord: ["{me}、お体は大丈夫ですか。自分が盾になります", "主の間まで勇者を通したのは、自分の落ち度です"],
    again: ["まだ何か？ 何なりとお申し付けを", "{me}と話していると、士気が上がります"],
    master: ["この仕事には自信があります", "腕が上がったのを感じます"],
    rare: ["自分は特別な生まれだと聞きました。期待に応えます"] },
  sturdy: { me: "主さま",
    idle: ["主さま。今日も変わりなしです", "ここは、ゆっくり、しっかり守ります", "壁みたいに立っていれば、勇者は通れません", "…（うなずいている）"],
    hurt: ["ちょっと、効きました…", "これくらいなら、一日寝れば治ります", "痛いけど、大丈夫…たぶん"],
    hungry: ["…お腹が鳴ってます", "ごはん、少ないです。💎が足りないのかも"],
    raid0: ["今夜。ここで止めます", "どっしり構えます"],
    raid1: ["明日ですね。…ちゃんと寝ておきます", "あした来るなら、きょうは休む"],
    mine: ["こつこつ掘るの、好きです", "重い石も運べます", "掘った分だけ、💎になります"],
    train: ["ゆっくりでも、強くなります", "受けるのは得意です"],
    fight: ["前に立つのは、ぼくの仕事", "盾になります"],
    bench: ["…呼ばれるまで、待ってます", "控えの部屋、けっこう落ち着きます"],
    kills: ["{k}人、倒しました。…数えてました", "倒したの、{k}人です"],
    mate: ["{mate}と一緒だと、安心します", "{mate}はよくしゃべります。ぼくは聞いてます"],
    alone: ["ひとりの部屋も、悪くないです"],
    like: ["{like}…好きです", "{like}の近くにいると、落ち着く"],
    lord: ["主さま、けがしてる…ぼくが前に立ちます", "主さまのところには、行かせません"],
    again: ["…まだいる", "主さまと話すの、きらいじゃないです"],
    master: ["だいぶ、慣れました", "この仕事なら、まかせてください"],
    rare: ["めずらしいって言われます。…よくわかりません"] },
  quick: { me: "主！",
    idle: ["主！ なんか用？ 早く早く", "じっとしてるの苦手なんだよね", "次は何する？ もう決まった？", "勇者まだ？ 待ちくたびれた！"],
    hurt: ["いってて…先に突っこみすぎた", "休むのヒマ！ でも動けない…", "次はもっと速く避けるから！"],
    hungry: ["腹へった！ ごはんまだ？", "💎が足りないって、ごはん減ってるじゃん！"],
    raid0: ["今夜！ 今夜だよね！ 一番に殴るのはオレ！", "早く夜にならないかな！"],
    raid1: ["明日の夜！ 待ちきれない！", "あと一日とか長すぎ！"],
    mine: ["掘るの速さなら負けない！", "ほら、もう一山掘った！", "つるはし振るの楽しい！"],
    train: ["打ち合い！ もう一本！", "相手が遅すぎてつまんない！"],
    fight: ["一番前！ 最高！", "最初の一撃は1.3倍だからね！"],
    bench: ["なんで控えなの！？ 出して出して！", "ヒマ！ ヒマすぎる！"],
    kills: ["{k}人倒した！ 次の目標は{k2}人！", "数えるの早いんだ。{k}人！"],
    mate: ["{mate}、動きが遅いんだよなー", "{mate}と競争してる！ 今のところオレの勝ち"],
    alone: ["ひとりの部屋つまんない！ だれか呼んで！"],
    like: ["{like}！ あれいいよね！", "{like}があるとテンション上がる！"],
    lord: ["主、やられてるじゃん！ 次はオレが止める！", "主の間まで来させるなんて、くやしい！"],
    again: ["まだ話す？ いいよ、ヒマだし！", "主、今日よく来るね！"],
    master: ["オレ、これ得意になった！", "もう誰より速いよ！"],
    rare: ["オレ、レアなんだって！ すごくない？"] },
  lucky: { me: "主さま〜",
    idle: ["主さま〜、今日はいいことありそう", "なんだか運が向いてる気がします♪", "えへへ、呼びました？", "今日の占い、大吉でした〜"],
    hurt: ["いたた…でも死ななかったからラッキー♪", "けがしちゃいました。運がよければすぐ治ります", "包帯、かわいく巻いてもらいました"],
    hungry: ["おなかすきました〜。💎、どこかに落ちてないかな", "ごはん少なめ…ツイてないです"],
    raid0: ["今夜ですね〜。お宝持ってる勇者が来ますように♪", "勝ったら宝箱、いいのが出る気がします！"],
    raid1: ["明日の夜は襲撃〜。いい勇者が来ますように", "あした、運試しですね！"],
    mine: ["ここ掘ったら、いい石が出そうな予感♪", "あっ、光るの出た！ …ただの石でした", "掘れば掘るほど運がたまる気がします"],
    train: ["当たればラッキー、当たらなくてもラッキー♪", "練習でも、まぐれ勝ちしました！"],
    fight: ["前に出ると、なぜか攻撃が当たらないんです♪"],
    bench: ["控えも、たまにはいいですね〜", "出番がくるまで、四つ葉さがしてます"],
    kills: ["{k}人倒しました！ 勇者の財布、重かったです♪", "倒した勇者からの💎、ちょっと多めです"],
    mate: ["{mate}と一緒だと、いいことが起きるんです", "{mate}に幸運のおすそわけしてます♪"],
    alone: ["ひとり部屋、広くてラッキー♪"],
    like: ["{like}、大好きです〜！", "{like}って、縁起がいいんですよ"],
    lord: ["主さま、だいじょうぶですか…お守りあげます", "主さまがやられそうになったら、わたしの運をぜんぶあげます"],
    again: ["また来てくれた！ ラッキー♪", "主さまとお話しできる日は、いい日です"],
    master: ["これ、上手になりました！ 運じゃないです、実力です♪"],
    rare: ["わたし、レアなんです〜。生まれつきツイてます♪"] },
  lazy: { me: "あるじ〜",
    idle: ["ふぁ…あるじ〜、なに〜？", "きょうも、のんびりいこ〜", "…ねむい", "あと五分…いや、あと一日…"],
    hurt: ["いたいから、ねる…", "けがしたし、きょうはお休みってことで", "治るまで、ずっと寝てていい…？"],
    hungry: ["おなかすいて、ねむれない…", "ごはん、すくな〜い…💎たりてない〜？"],
    raid0: ["え〜今夜〜？ …まあ、がんばる", "勇者、こなくていいのに〜"],
    raid1: ["あした襲撃かぁ…じゃあ、きょうは寝とく", "あしたのぶんまで、いま休んどく〜"],
    mine: ["ほる…ほる…ほ…zzz", "掘るの、ゆっくりでいい？", "石、おもい〜"],
    train: ["訓練〜？ 見てるだけでいい？", "一回振ったら、休憩〜"],
    fight: ["前…？ うしろがいい〜", "体力だけはあるから、まかせて〜"],
    bench: ["控え、さいこ〜", "このまま、ずっと控えでいいよ〜"],
    kills: ["{k}人…？ そんなに倒したっけ〜", "気づいたら{k}人倒してた〜"],
    mate: ["{mate}がうるさくて寝れない〜", "{mate}の横、あったかい〜"],
    alone: ["ひとり部屋、静かでいい〜。ずっとここで寝る"],
    like: ["{like}…いいよね〜…zzz", "{like}の上で寝るのがすき〜"],
    lord: ["あるじ、けがしてる…？ …ちょっとだけ本気だす", "あるじがいなくなったら、寝る場所なくなる…守る"],
    again: ["まだいる〜…？", "あるじ、ひま〜？ いっしょに寝る〜？"],
    master: ["これ、寝ながらでもできるようになった〜"],
    rare: ["めずらしいらしい〜。…寝ててもいい〜？"] },
  hot: { me: "主ぃ！",
    idle: ["主ぃ！ 燃えてるか！ オレは燃えてる！", "勇者どもをぶっ飛ばしてぇ！", "今日も全力だ！", "体があっつい！"],
    hurt: ["くそっ…まだ燃え足りねぇのに！", "この傷は勲章だ！ …いてぇ", "次は倍返しだ！ 倍返し！"],
    hungry: ["腹へった！ 力が出ねぇ！ 💎稼ごうぜ主ぃ！", "メシが足りねぇと、燃料切れだ！"],
    raid0: ["今夜だな！ 血がたぎる！", "勇者ども、全員まとめてかかってこい！"],
    raid1: ["明日だ！ 今から燃えてきた！", "あと一日！ 拳を温めとく！"],
    mine: ["うおおお！ 掘る！ 掘りまくる！", "岩を砕くのも、修行だ！", "汗かいた分だけ💎になる！"],
    train: ["もう一本！ もう一本だ！", "訓練で手加減なんかしねぇ！", "相手が倒れるまでやるぞ！"],
    fight: ["一番前、最高だ！", "最初に殴るのはオレだ！"],
    bench: ["控えなんて冷めちまう！ 出してくれ！", "ここでくすぶってられねぇ！"],
    kills: ["{k}人ぶっ倒した！ まだまだいくぞ！", "{k}人じゃ足りねぇ！"],
    mate: ["{mate}、気合いが足りねぇ！", "{mate}とはライバルだ！"],
    alone: ["ひとりか！ 上等だ、全員オレが相手する！"],
    like: ["{like}！ 燃えるぜ！", "{like}があると、力が湧いてくる！"],
    lord: ["主ぃ！ やられっぱなしでいいのか！ 次は通さねぇ！", "主の間まで来た勇者は、オレが燃やす！"],
    again: ["何度でも来い主ぃ！ 話すたびに燃えてくる！", "まだ話すか！ いいぞ！"],
    master: ["腕が上がった！ もっと上がる！"],
    rare: ["オレは特別製だ！ 燃え方がちがう！"] },
};
const TKHIST28 = {};   // その子に最後に言ったセリフ（同じことを続けて言わない）
function talk28(m) {
  try {
    const V = TK28[m.quirk] || TK28.brave, D = MON[m.sp] || {}, f = (() => { try { return formOf(m); } catch (e) { return null; } })();
    const H = TKHIST28[m.id] = TKHIST28[m.id] || { n: 0, last: "", lastT: "", rec: [] }; H.n++;
    const room = m.home != null && S.path[m.home], mates = room ? residents5(S, m.home).filter(o => o !== m) : [], mn = mates.filter(o => rel28(m, o) === 0), mate = mn.length ? mn[Math.floor(Math.random() * mn.length)] : null;
    const job = (() => { try { return jobOf12(S, m); } catch (e) { return null; } })(), dr = (() => { try { return daysToRaid9(S); } catch (e) { return null; } })();
    const lordLow = (() => { try { return S.lord.hp < lordMax5(S) * 0.6; } catch (e) { return false; } })();
    const k = m.kt19 || 0, likes = String(D.likes || "").split("・").filter(Boolean), mas = Math.max(0, ...Object.values(m.mas || {}));
    // 話題の候補：[話題, 重み]。役に立つ話（けが・空腹・襲撃前）は重く
    const T = [];
    if (m.rest || m.wound) T.push(["hurt", 6]);
    if (S.hungry) T.push(["hungry", 5]);
    if (dr === 0) T.push(["raid0", 4]); else if (dr === 1) T.push(["raid1", 2]);
    if (lordLow) T.push(["lord", 3]);
    if (m.home == null) T.push(["bench", 4]);
    else if (job === "mine") T.push(["mine", 3]); else if (job === "train" || job === "teach") T.push(["train", 3]); else if (job === "fight") T.push(["fight", 2]);
    if (mate) T.push(["mate", 2]); else if (room && room.kind === "den" && !mates.length) T.push(["alone", 1]);
    if (k > 0) T.push(["kills", 2]);
    if (likes.length) T.push(["like", 1]);
    if (mas >= 20) T.push(["master", 1]);
    if (m.rar19 === "SSR" || m.rar19 === "SR" || m.shiny19) T.push(["rare", 1]);
    if (H.n >= 3) T.push(["again", 2]);
    T.push(["idle", 2]);
    const cand = T.filter(t => t[0] !== H.lastT || T.length === 1), sum = cand.reduce((a, t) => a + t[1], 0); let r = Math.random() * sum, top = cand[0][0];
    for (const t of cand) { r -= t[1]; if (r <= 0) { top = t[0]; break; } }
    H.lastT = top;
    let line; H.tpl = null;
    if (top === "voice") line = (m.evos && f[2].up) ? f[2].up : f[2].go;
    else if (top === "bio") { const b = String(D.bio).split("。").filter(Boolean); line = `（${b[Math.floor(Math.random() * b.length)]}。）`; }
    else { const A = V[top] || V.idle, L0 = A.filter(x => !H.rec.includes(x)), L = L0.length ? L0 : A.filter(x => x !== H.last); line = L[Math.floor(Math.random() * L.length)] || V.idle[0]; H.tpl = line; }
    line = line.replace(/\{me\}/g, V.me.replace(/[！〜]$/, "")).replace(/\{mate\}/g, mate ? mate.nick : "").replace(/\{k\}/g, k).replace(/\{k2\}/g, Math.floor(k / 5) * 5 + 5).replace(/\{like\}/g, likes[Math.floor(Math.random() * likes.length)] || "");
    // ことばを話さない子（最初の姿の鳴き声が短い）は、鳴き声を頭につける
    try { const cry = D.forms && D.forms[0] && D.forms[0][2] && D.forms[0][2].go; if (!m.evos && cry && cry.length <= 6 && top !== "voice" && top !== "bio") line = `${cry}（${line}）`; } catch (e) {}
    H.last = line; H.rec.push(H.tpl || line); if (H.rec.length > 6) H.rec.shift(); return { line, top };
  } catch (e) { console.error(e); return { line: "……", top: "idle" }; }
}
// 話題ごとの小さな印（会話窓の右上に出す）
const TKICON28 = { hurt: "🩹", hungry: "🍖", raid0: "⚔️", raid1: "⚔️", lord: "👑", bench: "🪑", mine: "⛏", train: "📚", fight: "🛡", mate: "👥", alone: "🌙", kills: "💀", like: "💗", master: "⭐", rare: "✨", again: "💬", voice: "🗨", bio: "📖", idle: "" };

// ---------- 2) 種族の話（一族ごと＋目立つ種族は専用） ----------
const TKFAM28 = {
  slime: ["体がぷるぷるするのは、元気なしるし", "床のしめりけで、だれが通ったか分かる", "分かれても、また一つにもどれる", "溶かしたものの味は、だいたい覚えてる"],
  demon: ["爪は毎朝みがいてる", "人間の村の話？ 子どものころ、よくおどかしに行った", "火の匂いを嗅ぐと、故郷を思い出す", "悪魔にも、礼儀ってもんがある"],
  beast: ["鼻がきくから、勇者が来る前に分かる", "くんくん…この部屋、だれかの匂いがする", "群れでいると、強くなった気がする", "なわばりの印、つけておいた"],
  undead: ["もう死んでるから、死ぬのは怖くない", "昔のことは、ほとんど覚えていない", "夜は、体が軽くなる", "骨が鳴るのは、寒いからじゃない"],
  nature: ["胞子をまくと、部屋がちょっと明るくなる", "ここの土、栄養があって好き", "糸を張るのは、待つのが好きだから", "根っこは、迷宮のずっと下まで伸びてる"],
  matter: ["……（じっとこちらを見ている）", "動かないのが、いちばんの得意", "石の中は、静かで落ち着く", "……（ゴトリ、と少しだけ動いた）"],
  dragon: ["熱いのは平気。寒いのは苦手", "うろこは一枚ずつ数えてる", "いつか、空を飛んでみたい", "宝の匂いには、つい反応してしまう"],
};
const TKSP28 = {
  dragon: ["竜の誇りにかけて、ここは通さぬ", "主殿に仕える竜など、ほかにおらぬぞ"],
  elderdragon: ["……ほう。小さき主よ、何用だ", "千年眠っていたが、ここは悪くない"],
  maou: ["…ふん。かけらの主よ。わしの力、使いこなしてみせよ", "かつての城に比べれば狭いが、悪くない"],
  mimic: ["……（ふたが少し開いて、また閉じた）", "……（中から金貨の音がする）"],
  ghost: ["ば〜っ！ …おどろかない？ つまんない", "すり抜けるの、けっこう疲れるんだよ"],
  goblin: ["（耳をぴくぴくさせている。ゴブリンは物音に敏感だ）", "（腰の袋から、拾った金貨がのぞいている）"],
  slime: ["ゴポッ（ぷるん）", "ゴポポ…（うれしそうに揺れている）"],
  skeleton: ["カタカタ…（骨を鳴らしてあいさつしている）", "盾は、生きてたころから使ってた気がする"],
  vampire: ["ごきげんよう。今宵の勇者は、血の気が多いといいね", "日の光の届かないここは、楽園だ"],
  golem: ["……ゴゴ（うなずいた）", "……（肩に苔が生えている）"],
  kobold: ["ガウ！ この石はおれのだ！", "掘るのは得意。地面の声が聞こえる"],
  myconid: ["ふぁ…はくしょん！ …胞子が出ちゃった", "じめじめしてて、いい部屋"],
};

// ---------- 3) 仲間の好き嫌い（2体の組み合わせで決まる。同じ一族は仲良くなりやすい） ----------
function rel28(a, b) { if (!a || !b) return 0; const x = Math.min(a.id, b.id), y = Math.max(a.id, b.id); let h = Math.imul(x + 0x9E37, 0x85EBCA6B) ^ Math.imul(y + 0x7F4A, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 15; h = (h >>> 0) % 100;
  const fa = (MON[a.sp] || {}).fam, fb = (MON[b.sp] || {}).fam; if (fa && fa === fb) h += 25; if (a.quirk === b.quirk) h += 10; if ((a.quirk === "hot" && b.quirk === "lazy") || (a.quirk === "lazy" && b.quirk === "hot") || (a.quirk === "quick" && b.quirk === "sturdy") || (a.quirk === "sturdy" && b.quirk === "quick")) h -= 25;
  return h >= 70 ? 1 : h < 22 ? -1 : 0; }
const TKREL28 = {
  brave: { good: ["{mate}は信頼できる戦友です", "{mate}となら、どんな勇者にも勝てます"], bad: ["{mate}とは…意見が合いません", "{mate}の戦い方は、どうも好かんのです"] },
  sturdy: { good: ["{mate}、好きです", "{mate}がいると、ほっとします"], bad: ["{mate}は…ちょっと苦手です", "{mate}、うるさいです"] },
  quick: { good: ["{mate}とはウマが合う！", "{mate}といると退屈しない！"], bad: ["{mate}、遅すぎてイライラする！", "{mate}と同じ部屋、やだ！"] },
  lucky: { good: ["{mate}とは運命の出会いです♪", "{mate}が大好きです〜"], bad: ["{mate}といると、なぜかツイてないんです…", "{mate}、ちょっとこわいです"] },
  lazy: { good: ["{mate}のとなり、ねやすい〜", "{mate}すき〜"], bad: ["{mate}、ねてると起こしてくる〜", "{mate}、にがて〜"] },
  hot: { good: ["{mate}は熱いやつだ！ 気に入った！", "{mate}とは魂で通じ合ってる！"], bad: ["{mate}、気合いが足りねぇ！ 見てるとイライラする！", "{mate}とはいつか決着をつける！"] },
};

// ---------- 4) 出来事を覚えて話す（昨夜の活躍・倒れた・進化・特訓・引っ越し・書） ----------
const TKEV28 = {
  brave: { kill: ["昨夜は{v}人仕留めました。まだやれます", "昨夜の{v}人、主殿に捧げます"], down: ["昨夜は不覚をとりました…次こそは", "倒れるとは情けない。鍛え直します"], mvp: ["昨夜の一番手柄、自分でよいのですか！", "MVPとは光栄です、主殿"], evo: ["姿が変わりました。力があふれてきます", "進化したこの力、主殿のために"], tok: ["特訓のおかげで、体が軽いです", "💎を使ってまで鍛えていただき…感謝します"], moved: ["新しい持ち場、気に入りました", "部屋が変わっても、やることは同じです"], book: ["「{v}」を覚えました。使いこなしてみせます", "書のおかげで、新しい技が身につきました"] },
  sturdy: { kill: ["昨夜、{v}人…たおしました", "{v}人。…がんばりました"], down: ["昨夜、たおれちゃいました…", "…もっと、かたくなります"], mvp: ["ぼくが一番…？ ほんとに？", "…うれしいです"], evo: ["からだ、大きくなりました", "前より、かたくなった気がします"], tok: ["特訓、きつかったけど…強くなりました"], moved: ["新しい部屋、まだ慣れません", "引っ越し…ちょっと疲れました"], book: ["「{v}」、覚えました。…たぶん"] },
  quick: { kill: ["昨夜{v}人！ 見てた？ 見てた！？", "{v}人倒した！ 新記録かも！"], down: ["昨夜やられた！ くやしい！", "突っこみすぎた…次は避ける！"], mvp: ["MVP！ オレが一番！ 当然！", "一番手柄！ もっとほめて！"], evo: ["進化した！ 速くなった！ たぶん！", "見て見て、この姿！"], tok: ["特訓あっという間に終わった！ もう一回！"], moved: ["引っ越し完了！ 次はどこ行く？", "新しい部屋、もう全部見てきた！"], book: ["「{v}」覚えた！ 早く使いたい！"] },
  lucky: { kill: ["昨夜は{v}人♪ ツイてました", "{v}人倒しました〜。まぐれじゃないですよ"], down: ["昨夜はツイてなかったです…", "やられちゃいました〜。でも生きててラッキー"], mvp: ["MVPなんて、今日はいい日です♪", "一番手柄！ 宝くじに当たった気分です"], evo: ["進化しました〜！ 運命ですね♪", "新しい姿、かわいいですか？"], tok: ["特訓してもらっちゃいました♪ ありがとうございます"], moved: ["新しいお部屋、日当たり…はないですけど好きです♪"], book: ["「{v}」覚えました〜！ お守りにします"] },
  lazy: { kill: ["きのう{v}人…？ 寝ぼけてたかも〜", "{v}人たおしたらしい〜"], down: ["きのう、たおれた〜。ついでに寝てた〜", "いたかった〜…もう寝る〜"], mvp: ["え〜、ぼくがいちばん〜？ 寝てたのに〜？"], evo: ["なんか姿かわった〜。ねむいのはかわらない〜", "進化しても、ねむい〜"], tok: ["特訓…つかれた〜…あと三日寝る〜"], moved: ["ひっこし、めんどくさかった〜", "あたらしいベッド、まあまあ〜"], book: ["「{v}」…おぼえた…はず〜"] },
  hot: { kill: ["昨夜{v}人ぶっ飛ばした！ まだまだぁ！", "{v}人じゃ燃え足りねぇ！"], down: ["くそっ、昨夜はやられた！ この借りは返す！", "倒れたのは油断だ！ 二度とねぇ！"], mvp: ["MVPだ！ うおおお！", "一番は当然オレだ！"], evo: ["進化したぞ！ 体中が燃えてる！", "この姿なら、誰にも負けねぇ！"], tok: ["特訓、最高だった！ もっとやらせろ！"], moved: ["新しい部屋か！ 燃えてきた！", "どこでも暴れてやる！"], book: ["「{v}」を覚えた！ 早くぶちかましたい！"] },
};
function ev28(m, k, v) { try { if (!m) return; m.ev28 = (m.ev28 || []).filter(e => e.k !== k); m.ev28.push({ k, v, d: S.day }); if (m.ev28.length > 6) m.ev28.shift(); } catch (e) {} }
// 襲撃：倒した数・倒れた・MVP を覚える
{ const _sr = startRaid9; startRaid9 = function (S2) { const n = _sr.apply(this, arguments); try { if (n && S2 === S && !S2.sim23) n.kt28 = S2.mons.map(m => [m.id, m.kt19 || 0]); } catch (e) {} return n; }; }
{ const _er = endRaid; endRaid = function () { let pre = null, n0 = N;
  try { if (N && !N.scout) pre = new Map(N.kt28 || S.mons.map(m => [m.id, m.kt19 || 0])); } catch (e) {}
  const r = _er.apply(this, arguments);
  try { if (pre && n0) { (n0.mons || []).forEach(bm => { const m = bm.ref; if (!m || !S.mons.includes(m)) return; const d = (m.kt19 || 0) - (pre.get(m.id) || 0); if (d > 0) ev28(m, "kill", d); if (bm.down || bm.hp <= 0) ev28(m, "down", 1); });
      const mv = stage && stage.mvp; if (mv) { const m = S.mons.find(o => o === mv || o === mv.ref || (mv.id != null && o.id === mv.id)) || S.mons.find(o => o.nick === mv.nick && o.sp === mv.sp); if (m) ev28(m, "mvp", 1); } } } catch (e) { console.error(e); }
  return r; }; }
// 進化：朝の1枚・進化の画面に出たら覚える
{ const _g = gather28; gather28 = function () { const D = _g.apply(this, arguments); try { if (D) D.evo.forEach(e => ev28(e.m, "evo", 1)); } catch (e) {} return D; }; }
{ const _ns = nextStage; nextStage = function () { try { queue.filter(q => q.k === "evo").forEach(q => ev28(q.m, "evo", 1)); } catch (e) {} return _ns.apply(this, arguments); }; }
// 特訓・書：出てくるお知らせから
{ const _t = toast; toast = function (t) { try { const s = String(t); let x;
  if ((x = /^🔥 (.+?) が Lv\d+ になった/.exec(s))) ev28(S.mons.find(m => m.nick === x[1]), "tok", 1);
  if ((x = /^📜 (.+?) が「(.+?)」を覚えた/.exec(s))) ev28(S.mons.find(m => m.nick === x[1]), "book", x[2]);
} catch (e) {} return _t.apply(this, arguments); }; }

// ---------- 5) 話題に足す ----------
{ const _tk = talk28; talk28 = function (m) {
  try {
    const V = TK28[m.quirk] ? m.quirk : "brave", H = TKHIST28[m.id] = TKHIST28[m.id] || { n: 0, last: "", lastT: "", rec: [] };
    // 引っ越し：前に話したときと部屋がちがう
    if (m.h28 !== undefined && m.h28 !== m.home && m.home != null) ev28(m, "moved", 1); m.h28 = m.home;
    const extra = [];
    const evs = (m.ev28 || []).filter(e => S.day - e.d <= 2 && !(H.usedEv || []).includes(e.k + e.d));
    if (evs.length) extra.push(["ev", 7]);
    const room = m.home != null && S.path[m.home], mates = room ? residents5(S, m.home).filter(o => o !== m) : [], rm = mates.map(o => [o, rel28(m, o)]).filter(x => x[1] !== 0);
    if (rm.length) extra.push(["rel", 2]);
    const fam = (MON[m.sp] || {}).fam; if (TKFAM28[fam]) extra.push(["fam", 0.8]); if (TKSP28[m.sp]) extra.push(["sp", 0.8]);
    // 半分くらいは、もとの話題から（役に立つ話はそちらが優先）。出来事があれば、そちらを強めに
    const wE = extra.reduce((a, t) => a + t[1], 0), pick = Math.random() * (wE + 6);
    if (evs.length || (extra.length && pick < wE && extra.map(t => t[0]).some(t => t !== H.lastT))) {   /* 昨夜の出来事は、まだ話していなければ最初に話す */
      let r = pick, top = evs.length ? "ev" : extra[0][0]; if (!evs.length) for (const t of extra) { r -= t[1]; if (r <= 0) { top = t[0]; break; } }
      if (top !== "ev" && top === H.lastT && extra.length > 1) top = extra.find(t => t[0] !== H.lastT)[0];
      let line, icon = "";
      if (top === "ev") { const e = evs[evs.length - 1]; H.usedEv = (H.usedEv || []).concat(e.k + e.d).slice(-12); const L = TKEV28[V][e.k] || ["……"]; line = L[Math.floor(Math.random() * L.length)].replace(/\{v\}/g, e.v); icon = { kill: "⚔️", down: "🩹", mvp: "🏆", evo: "✨", tok: "🔥", moved: "🏠", book: "📜" }[e.k] || "💬"; }
      else if (top === "rel") { const [o, s] = rm[Math.floor(Math.random() * rm.length)]; const L = TKREL28[V][s > 0 ? "good" : "bad"]; line = L[Math.floor(Math.random() * L.length)].replace(/\{mate\}/g, o.nick); icon = s > 0 ? "💕" : "💢"; }
      else if (top === "fam") { const L = TKFAM28[fam].filter(x => !H.rec.includes(x)); line = (L.length ? L : TKFAM28[fam])[Math.floor(Math.random() * (L.length || TKFAM28[fam].length))]; icon = "🗨"; }
      else { const L = TKSP28[m.sp].filter(x => !H.rec.includes(x)); line = (L.length ? L : TKSP28[m.sp])[Math.floor(Math.random() * (L.length || TKSP28[m.sp].length))]; icon = "🗨"; }
      H.n++; H.lastT = top; H.last = line; H.rec.push(line); if (H.rec.length > 6) H.rec.shift();
      return { line, top: top === "ev" ? "ev_" + icon : top === "rel" ? (icon === "💕" ? "relg" : "relb") : "voice" };
    }
  } catch (e) { console.error(e); }
  return _tk.apply(this, arguments); }; }
TKICON28.relg = "💕"; TKICON28.relb = "💢"; ["⚔️", "🩹", "🏆", "✨", "🔥", "🏠", "📜", "💬"].forEach(i => TKICON28["ev_" + i] = i);
// 部屋の画面などで「仲が良い・悪い」を見られるように：魔物カードに一言
monCard = (prev => function (id) { let h = prev(id); try { const m = S.mons.find(o => o.id === id); if (!m || m.home == null) return h;
  const ms = residents5(S, m.home).filter(o => o !== m).map(o => [o, rel28(m, o)]).filter(x => x[1] !== 0); if (!ms.length) return h;
  const t = `<div class="rel28">${ms.map(([o, s]) => `<span class="${s > 0 ? "g" : "b"}">${s > 0 ? "💕" : "💢"} ${esc(o.nick)}${s > 0 ? "と仲良し" : "が苦手"}</span>`).join("")}</div>`;
  const i = h.indexOf('<div class="xp"'); return i < 0 ? h + t : h.slice(0, i) + t + h.slice(i); } catch (e) { return h; } })(monCard);
