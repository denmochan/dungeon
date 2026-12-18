// ===== 地下の主・試作5 データ =====
// 魔物は20種（基本12・配合8）。1体ずつ「役割」「性格（口調）」「3つの姿」「仲良し」を持つ。

// ---------- 役割（並べ方で効き方が変わる） ----------
const ROLES = {
  tank:  { name: "盾", icon: "🛡️", text: "勇者に真っ先に狙われる（かばう）" },
  sword: { name: "剣", icon: "⚔️", text: "攻撃が高い。前に出て倒しきる" },
  bow:   { name: "弓", icon: "🏹", text: "となりの部屋の勇者も撃てる" },
  heal:  { name: "癒", icon: "💚", text: "同じ部屋の仲間を毎回回復する" },
  hex:   { name: "呪", icon: "🌀", text: "同じ部屋の勇者を弱らせる" },
  trap:  { name: "罠", icon: "🪤", text: "となりの罠部屋の罠を強くする" },
  rove:  { name: "遊", icon: "🪽", text: "となりの部屋の戦いに飛んでいく" },
  gold:  { name: "宝", icon: "💰", text: "宝物庫に住むと最初の一撃3倍・稼ぎ1.5倍" },
};
// 効果（fx）: heal 毎回回復の割合 / hexAtk 勇者の攻撃倍率 / poison 毎回の毒 / net 足止め確率 / revive 起き上がり回数
//   taken 受けるダメージ倍率 / atkMul 攻撃倍率 / first 最初の一撃倍率 / ally 同じ部屋の仲間の攻撃倍率 / two 2人に当たる / all 全員に当たる
//   steal 吸血 / scare 勇者が逃げ出す確率 / dpMul 稼ぎ倍率 / trapMul 罠倍率 / reach 遊・弓の届く部屋数
const FX_TEXT = {
  heal: v => `仲間を毎回${Math.round(v * 100)}%回復`, hexAtk: v => `勇者の攻撃-${Math.round((1 - v) * 100)}%`, poison: v => `勇者に毎回${v}の毒`,
  net: v => `${Math.round(v * 100)}%で勇者を足止め`, revive: v => `倒れても${v}回起き上がる`, taken: v => `受けるダメージ-${Math.round((1 - v) * 100)}%`,
  atkMul: v => `攻撃+${Math.round((v - 1) * 100)}%`, first: v => `最初の一撃${v}倍`, ally: v => `仲間の攻撃+${Math.round((v - 1) * 100)}%`,
  two: () => "攻撃が2人に当たる", all: () => "攻撃が全員に当たる", steal: v => `与えたダメージの${Math.round(v * 100)}%回復`,
  scare: v => `${Math.round(v * 100)}%で勇者が逃げ出す`, dpMul: v => `稼ぎ${v}倍`, trapMul: v => `となりの罠${v}倍`, reach: v => `${v}部屋先まで届く`,
};
const fxLine = fx => Object.entries(fx || {}).map(([k, v]) => FX_TEXT[k] ? FX_TEXT[k](v) : k).join("・");

// ---------- 魔物20種 ----------
// forms: [名前, 効果(その姿で足される), セリフ{go:戦いの始まり, kill:倒した, down:やられた, up:進化した時}]
const MON = {
  slime: { star: 1, role: "heal", fam: "slime", hp: 50, atk: 5, pal: { a: "#4fb3ff", b: "#2a6fc0", c: "#c8ecff" },
    bio: "ダンジョンでいちばん最初に生まれた子。ぷるぷるしていて、誰かがケガをするとくっついて冷やしてくれる。",
    likes: "ひんやりした場所・ゴブリンの頭の上",
    forms: [["スライム", { heal: 0.05 }, { go: "ぷる…！", kill: "ぷるるん♪", down: "ぷしゅ…" }],
            ["ゼリーナース", { heal: 0.04, taken: 0.85 }, { go: "ケガしたら言ってね！", kill: "はい、おしまい♪", down: "あとは…まかせ…", up: "みんなを治せるようになったよ！" }],
            ["スライムクイーン", { heal: 0.05, revive: 1, ally: 1.1 }, { go: "わたくしの民に指一本触れさせませんわ", kill: "おーっほっほ！", down: "まだ…溶けては…いませんわ…", up: "ぷる…いえ、わたくしこそ女王ですわ！" }]] },
  goblin: { star: 1, role: "bow", fam: "demon", hp: 55, atk: 9, pal: { a: "#6fbf4a", b: "#3f7f2a", c: "#8a5a2a" },
    bio: "口が悪くてずる賢いが、石投げの腕は一流。スライムを頭に乗せて昼寝するのが日課。",
    likes: "光りもの・スライム（本人は否定）",
    forms: [["ゴブリン", { reach: 1 }, { go: "へっへっへ、カモが来たぜ", kill: "命中ぅ！", down: "覚えてやがれ…" }],
            ["ゴブリン射手", { reach: 1, atkMul: 1.2, two: true }, { go: "まとめて撃ち抜いてやらぁ！", kill: "二枚抜きだ！", down: "ちっ…弾切れか…", up: "見ろよこの弓！ 盗んだ…いや、拾ったんだ！" }],
            ["ゴブリン将軍", { reach: 2, ally: 1.15 }, { go: "全軍、撃てぇ！", kill: "これが戦術ってやつよ", down: "将軍が…倒れても…兵は…", up: "今日からオレ様は将軍だ！ 敬え！" }]] },
  bat: { star: 1, role: "rove", fam: "beast", hp: 32, atk: 8, pal: { a: "#7a5a9a", b: "#45305a", c: "#ff5a6a" },
    bio: "落ち着きがなく、戦いの音がするとすぐ飛んでいく。暗いところが好きで、明るいとすぐ寝る。",
    likes: "真っ暗な天井・騒がしい戦い",
    forms: [["コウモリ", { reach: 1 }, { go: "キキッ！ どこ？ どこ？", kill: "キキー！", down: "キュ…" }],
            ["吸血コウモリ", { reach: 1, steal: 0.4 }, { go: "いい匂いがする…", kill: "ごちそうさま！", down: "もっと…吸いたかった…", up: "牙が伸びたよ！ キキッ！" }],
            ["夜王コウモリ", { reach: 2, steal: 0.5, atkMul: 1.4 }, { go: "夜は我らの時間だ", kill: "闇に還れ", down: "夜明けか…", up: "群れの王として目覚めた…" }]] },
  skeleton: { star: 1, role: "tank", fam: "undead", hp: 70, atk: 7, pal: { a: "#ece6d2", b: "#a89f88", c: "#5a8aff" },
    bio: "もとは勇者だったらしいが、本人は覚えていない。倒れてもすぐ組み立て直して前に立つ。まじめ。",
    likes: "整列・カルシウム",
    forms: [["スケルトン", { revive: 1 }, { go: "ここは通さない", kill: "…任務完了", down: "またバラバラか…" }],
            ["骨の衛兵", { revive: 1, taken: 0.8 }, { go: "盾を構えろ！", kill: "守りきった", down: "すぐ組み直す…", up: "盾をもらった。もう誰も通さない" }],
            ["骨の城壁", { revive: 2, taken: 0.7 }, { go: "我が骨は砕けぬ", kill: "城壁は揺るがない", down: "何度でも…立つ…", up: "思い出した…私は、守るために在る" }]] },
  myconid: { star: 1, role: "hex", fam: "nature", hp: 60, atk: 5, pal: { a: "#e04a4a", b: "#f0dcb0", c: "#ffffff" },
    bio: "いつも眠そうなキノコ。本人に悪気はないが、くしゃみをすると毒の胞子が出る。",
    likes: "じめじめ・大蜘蛛の巣のすみっこ",
    forms: [["キノコ", { poison: 3 }, { go: "ふぁ…はくしょん！", kill: "あれ、寝ちゃった？", down: "おやすみ…" }],
            ["毒キノコ", { poison: 5, hexAtk: 0.9 }, { go: "近づかないほうがいいよ…", kill: "だから言ったのに", down: "胞子…まいとこ…", up: "くしゃみが止まらない…！" }],
            ["胞子の女王", { poison: 8, hexAtk: 0.8 }, { go: "この部屋は、わたしの森", kill: "土に還りなさい", down: "また…生えてくるから…", up: "目が覚めた。ずっと夢を見ていたの" }]] },
  rat: { star: 1, role: "trap", fam: "beast", hp: 38, atk: 6, pal: { a: "#9a8a78", b: "#6a5a48", c: "#f0a0b0" },
    bio: "手先が器用な大ネズミ。罠を作るのが生きがいで、勇者が引っかかると手を叩いて喜ぶ。",
    likes: "ガラクタ集め・設計図",
    forms: [["大ネズミ", { trapMul: 1.5 }, { go: "チュッ、罠を見てってよ", kill: "チューッ！ 大成功！", down: "設計ミス…" }],
            ["罠師ネズミ", { trapMul: 2, net: 0.15 }, { go: "足元、気をつけてね？", kill: "計算通りチュ", down: "改良の余地あり…", up: "新しい罠を思いついたチュ！" }],
            ["ネズミ大工", { trapMul: 2.5, net: 0.25 }, { go: "このダンジョンは俺の作品だ", kill: "芸術だろ？", down: "設計図は…残した…", up: "親方と呼べ！" }]] },
  orc: { star: 2, role: "tank", fam: "demon", hp: 120, atk: 10, pal: { a: "#7a9a5a", b: "#4a6a3a", c: "#9a9aa8" },
    bio: "体はでかいが気は優しい。仲間がやられると泣きながら怒る。料理が得意。",
    likes: "でかい肉・みんなでご飯",
    forms: [["オーク", { taken: 0.9 }, { go: "ここはおでが守る！", kill: "ふん！", down: "みんな…ごめん…" }],
            ["鉄皮オーク", { taken: 0.75, ally: 1.1 }, { go: "おでの後ろに隠れろ！", kill: "おでの勝ち！", down: "まだ…立てる…", up: "皮が鉄みたいになった！ 痛くない！" }],
            ["オーク要塞", { taken: 0.6, ally: 1.2 }, { go: "誰一人、通さねえ！", kill: "みんな、無事か？", down: "要塞は…崩れても…", up: "おでが、みんなの壁になる！" }]] },
  wolf: { star: 2, role: "sword", fam: "beast", hp: 65, atk: 14, pal: { a: "#8a8aa8", b: "#55557a", c: "#ffcc33" },
    bio: "群れからはぐれた狼。無口で一匹狼を気取るが、ゴブリンにだけは背中を許す。",
    likes: "月・ゴブリンを乗せて走ること",
    forms: [["狼", { first: 1.3 }, { go: "ガルル…", kill: "……", down: "クゥン…" }],
            ["影狼", { first: 1.5, atkMul: 1.2 }, { go: "影から喉を狙う", kill: "遅い", down: "群れに…帰りたかった…", up: "影に溶けられるようになった" }],
            ["群れの王", { first: 1.5, atkMul: 1.3, ally: 1.15 }, { go: "アオォォーン！", kill: "我らの縄張りだ", down: "群れは…続く…", up: "ここが、おれの群れだ" }]] },
  spider: { star: 2, role: "trap", fam: "nature", hp: 55, atk: 9, pal: { a: "#4a3a5a", b: "#2a1a3a", c: "#c04a8a" },
    bio: "気だるげで色っぽい大蜘蛛。巣にかかった獲物の話を延々とする。キノコとはルームメイト。",
    likes: "ふかふかの巣・キノコの寝顔",
    forms: [["大蜘蛛", { net: 0.25 }, { go: "あら、迷子かしら", kill: "いただきます", down: "糸が…切れた…" }],
            ["女郎蜘蛛", { net: 0.35, trapMul: 1.5 }, { go: "糸に絡まって、踊りなさい", kill: "ふふ、もう逃げられない", down: "次は…もっと細く…", up: "糸が絹みたいに光るの" }],
            ["蜘蛛の女王", { net: 0.45, trapMul: 2, two: true }, { go: "この迷宮はわたしの巣", kill: "可愛い獲物", down: "子らよ…あとは…", up: "全部の通路に、わたしの糸を" }]] },
  ghost: { star: 2, role: "hex", fam: "undead", hp: 45, atk: 9, pal: { a: "#e8ecff", b: "#a8b0e0", c: "#5a5aa8" },
    bio: "驚かすのが大好きなさびしがり屋。勇者が悲鳴をあげて逃げると満足する。スケルトンの昔の相棒らしい。",
    likes: "悲鳴・スケルトンの昔話",
    forms: [["ゴースト", { scare: 0.1 }, { go: "ば〜っ！", kill: "やりすぎちゃった？", down: "また消えちゃう…" }],
            ["怨霊", { scare: 0.15, hexAtk: 0.85 }, { go: "うらめしや…", kill: "こっちへおいで…", down: "まだ…恨みが…", up: "ずっと、さびしかったの" }],
            ["冥府の霊王", { scare: 0.2, hexAtk: 0.75, all: true }, { go: "死者の国へ、ようこそ", kill: "お前も仲間だ", down: "冥府の門は…閉じぬ…", up: "思い出した。わたしはここの番人" }]] },
  mimic: { star: 3, role: "gold", fam: "matter", hp: 95, atk: 15, pal: { a: "#a0602a", b: "#6a3a1a", c: "#f0c040" },
    bio: "宝箱のふりをして何百年。食いしん坊で、金貨と勇者の区別があまりついていない。",
    likes: "金貨・宝石・スライム（光るので）",
    forms: [["ミミック", { first: 2 }, { go: "……（カタッ）", kill: "ガブッ！", down: "フタが…" }],
            ["大喰らい", { first: 2.5, dpMul: 1.3 }, { go: "おなかすいた", kill: "げっぷ", down: "まだ…食べたりない…", up: "歯が増えた！" }],
            ["宝物庫の主", { first: 3, dpMul: 1.6, taken: 0.75 }, { go: "我が宝に触れる者よ", kill: "宝の一部になれ", down: "宝は…渡さぬ…", up: "わしが宝物庫そのものじゃ" }]] },
  salamander: { star: 3, role: "bow", fam: "dragon", hp: 80, atk: 14, pal: { a: "#e8602a", b: "#a03a1a", c: "#ffc040" },
    bio: "竜になりたい火トカゲ。毎日ブレスの練習をしていて、たまにダンジョンの天井を焦がす。",
    likes: "熱い溶岩・竜の伝説",
    forms: [["火トカゲ", { reach: 1, all: true }, { go: "ボッ！ 燃えろ！", kill: "こんがり！", down: "火が…消える…" }],
            ["炎の竜人", { reach: 1, all: true, atkMul: 1.2 }, { go: "竜の炎を見せてやる！", kill: "まだまだ熱くなるぞ！", down: "竜に…なりたかった…", up: "翼が…生えかけてる！" }],
            ["火竜", { reach: 2, all: true, atkMul: 1.4 }, { go: "灰になれ", kill: "これが竜の炎だ", down: "炎は…受け継がれる…", up: "なった…ついに竜に！" }]] },
  // ---- 配合でしか生まれない ----
  slimeknight: { parents: ["slime", "goblin"], rank: 1, role: "tank", fam: "slime", hp: 100, atk: 11, pal: { a: "#4fb3ff", b: "#2a6fc0", c: "#c0c8d8" },
    bio: "スライムがゴブリンの真似をして鎧を着た。中身はぷるぷるなので、どんな攻撃もぽよんと受け流す。",
    likes: "ぴかぴかの鎧・騎士の物語",
    forms: [["スライムナイト", { taken: 0.8, heal: 0.03 }, { go: "ぷる騎士、参上！", kill: "正義はぷるぷる！", down: "鎧が…重い…" }],
            ["ゼリーパラディン", { taken: 0.7, heal: 0.04 }, { go: "ぷるぷるの加護を！", kill: "成敗！", down: "まだ…ぷるぷる…", up: "聖なるぷるぷるに目覚めた！" }],
            ["聖騎士スライム", { taken: 0.6, heal: 0.05, ally: 1.15 }, { go: "我が盾は民のために", kill: "迷宮に平和を", down: "この身…溶けようとも…", up: "スライムの誇りにかけて！" }]] },
  wolfrider: { parents: ["wolf", "goblin"], rank: 1, role: "rove", fam: "beast", hp: 85, atk: 15, pal: { a: "#8a8aa8", b: "#55557a", c: "#6fbf4a" },
    bio: "ゴブリンと狼がついに合体した（気持ちの上で）。駆け回って戦場をかき乱す。",
    likes: "全力疾走・風",
    forms: [["狼騎兵", { reach: 1, first: 1.4 }, { go: "突撃ぃ！ ガルッ！", kill: "轢いたぜ！", down: "落馬…いや落狼…" }],
            ["疾風の騎兵", { reach: 2, first: 1.5, two: true }, { go: "風より速く！", kill: "見えなかっただろ？", down: "速すぎた…", up: "相棒と息がぴったりだ！" }],
            ["魔狼の騎士", { reach: 2, first: 1.6, two: true, atkMul: 1.3 }, { go: "我らの牙は一つ！", kill: "群れの誇りだ", down: "相棒…先に行け…", up: "もう二人で一人だ" }]] },
  lich: { parents: ["skeleton", "ghost"], rank: 1, role: "hex", fam: "undead", hp: 80, atk: 14, pal: { a: "#ece6d2", b: "#6a3a9a", c: "#5affc0" },
    bio: "スケルトンとゴーストが再会して、記憶を取り戻した姿。生前は大魔導士だった。",
    likes: "古い魔導書・静寂",
    forms: [["リッチ", { hexAtk: 0.8, revive: 1, reach: 1 }, { go: "思い出したぞ、呪文を", kill: "死は終わりではない", down: "また…忘れるのか…" }],
            ["不死の魔導士", { hexAtk: 0.75, revive: 1, reach: 1, all: true }, { go: "禁呪を解く", kill: "魂ごと縛る", down: "書は…燃えぬ…", up: "魔導の全てが戻った" }],
            ["死の大魔導", { hexAtk: 0.65, revive: 2, reach: 2, all: true }, { go: "永遠の夜を", kill: "我が軍門に下れ", down: "我は…不滅…", up: "この迷宮を、死者の都に" }]] },
  vampire: { parents: ["bat", "ghost"], rank: 1, role: "rove", fam: "undead", hp: 80, atk: 15, pal: { a: "#2a2a3a", b: "#8a1a2a", c: "#f0e0d0" },
    bio: "コウモリとゴーストから生まれた夜の貴族。礼儀正しいが、血を見ると我を忘れる。",
    likes: "紅茶（赤い）・満月",
    forms: [["吸血鬼", { reach: 1, steal: 0.5 }, { go: "ごきげんよう", kill: "美味", down: "日の光…か…" }],
            ["真祖", { reach: 2, steal: 0.6, atkMul: 1.2 }, { go: "夜の宴を始めよう", kill: "実に良い血だ", down: "灰に…なるだけだ…", up: "血が、目覚めた" }],
            ["夜の王", { reach: 2, steal: 0.7, atkMul: 1.3, scare: 0.15 }, { go: "ひれ伏せ", kill: "我が糧となれ", down: "夜は…また来る…", up: "この夜は、永遠に明けぬ" }]] },
  fungus: { parents: ["spider", "myconid"], rank: 1, role: "hex", fam: "nature", hp: 90, atk: 8, pal: { a: "#c04a8a", b: "#4a3a5a", c: "#f0dcb0" },
    bio: "大蜘蛛の巣にキノコが根を張った、生きた巣。部屋に入った者を胞子と糸で包む。",
    likes: "湿気・静かな夜",
    forms: [["菌糸の巣", { poison: 6, net: 0.25 }, { go: "ようこそ、わたしたちの家へ", kill: "栄養になってね", down: "巣が…ほどける…" }],
            ["腐海の巣", { poison: 9, net: 0.35, hexAtk: 0.85 }, { go: "息をしないほうがいいよ", kill: "根が伸びた", down: "胞子は…残る…", up: "巣が部屋いっぱいに広がった" }],
            ["森の母胎", { poison: 13, net: 0.45, hexAtk: 0.75 }, { go: "全ては森に還る", kill: "おかえりなさい", down: "また…芽吹く…", up: "わたしが、この迷宮の森" }]] },
  gemeater: { parents: ["mimic", "slime"], rank: 2, role: "gold", fam: "slime", hp: 110, atk: 16, pal: { a: "#4af0c0", b: "#2a9a8a", c: "#f0c040" },
    bio: "ミミックに食べられたスライムが、宝石を吸ってそのまま進化した。体の中で宝石がきらきら回っている。",
    likes: "宝石・光るもの全部",
    forms: [["宝石喰らい", { first: 2.5, dpMul: 1.5, heal: 0.03 }, { go: "きらきら、ちょーだい", kill: "宝石ゲット！", down: "宝石…落とした…" }],
            ["宝玉スライム", { first: 3, dpMul: 1.8, heal: 0.04 }, { go: "ぴかぴかの時間だよ", kill: "また一つ光った！", down: "くすん…", up: "中の宝石が増えた！" }],
            ["黄金の泉", { first: 3, dpMul: 2.2, heal: 0.05, taken: 0.7 }, { go: "黄金に溺れなさい", kill: "あなたも宝石に", down: "泉は…涸れない…", up: "わたし自体が、宝なの" }]] },
  dragon: { parents: ["wolfrider", "salamander"], rank: 2, role: "sword", fam: "dragon", hp: 160, atk: 22, pal: { a: "#c8302a", b: "#7a1a1a", c: "#ffd040" },
    bio: "火トカゲの夢がついに叶った。狼騎兵の勇気と火トカゲの炎を受け継いだ、本物の竜。",
    likes: "空・財宝の山",
    forms: [["ドラゴン", { first: 1.5, all: true, taken: 0.85 }, { go: "グオオオ！", kill: "竜に挑んだ勇気は認めよう", down: "まだ…飛べる…" }],
            ["赤竜", { first: 1.8, all: true, taken: 0.75, atkMul: 1.2 }, { go: "空より来たる炎", kill: "燃え尽きよ", down: "鱗が…砕ける…", up: "翼が、空を覚えた" }],
            ["竜王", { first: 2, all: true, taken: 0.65, atkMul: 1.4, ally: 1.15 }, { go: "我こそ迷宮の竜王なり", kill: "ひれ伏すがいい", down: "竜は…滅びぬ…", up: "全ての竜の頂に立った" }]] },
  underlord: { parents: ["lich", "vampire"], rank: 2, role: "hex", fam: "undead", hp: 140, atk: 20, pal: { a: "#1a1a2a", b: "#5a1a6a", c: "#ff3a5a" },
    bio: "リッチの魔力と吸血鬼の血がひとつになった、死者の頂点。迷宮の主にすら敬語を使わない。",
    likes: "絶望・ワイン",
    forms: [["冥王", { hexAtk: 0.7, revive: 1, steal: 0.4, all: true, reach: 1 }, { go: "死を、教えてやろう", kill: "また一つ、魂を得た", down: "冥府に…還るだけ…" }],
            ["冥府の帝", { hexAtk: 0.6, revive: 2, steal: 0.5, all: true, reach: 1 }, { go: "全て、我がものだ", kill: "絶望の味がする", down: "我は何度でも…", up: "死者の軍勢が、我に従う" }],
            ["終焉の王", { hexAtk: 0.5, revive: 2, steal: 0.6, all: true, reach: 2, scare: 0.2 }, { go: "終わりの時だ", kill: "これが終焉", down: "終わり…ではない…", up: "世界の終わりを、ここから始めよう" }]] },
  golem: { parents: ["orc", "rat"], rank: 1, role: "tank", fam: "matter", hp: 170, atk: 10, pal: { a: "#8a8a7a", b: "#5a5a4a", c: "#5af0ff" },
    bio: "ネズミ大工がオークの体を測って作った石の人形。命令をよく聞くが、ときどきネズミを踏む。",
    likes: "命令・まっすぐな廊下",
    forms: [["ゴーレム", { taken: 0.7 }, { go: "ゴゴゴ…", kill: "排除", down: "ガラ…ガラ…" }],
            ["鋼のゴーレム", { taken: 0.6, trapMul: 1.3 }, { go: "防衛モード", kill: "目標、沈黙", down: "再起動…待機…", up: "外装、強化完了" }],
            ["迷宮の巨神", { taken: 0.5, trapMul: 1.5, ally: 1.15 }, { go: "我、迷宮ノ守リ", kill: "侵入者、ナシ", down: "我ハ…迷宮ト…共ニ…", up: "ココロ、ガ…アル…？" }]] },
};
const MON_IDS = Object.keys(MON);
const BASE_IDS5 = MON_IDS.filter(k => !MON[k].parents);
const HYB_IDS5 = MON_IDS.filter(k => MON[k].parents);
const RANK_NAME = ["F", "D", "B", "S"];
const rankOf = k => MON[k].parents ? MON[k].rank + 1 : Math.max(0, MON[k].star - 1);   // ★1→F ★2,★3→D… 配合1代→B 2代→S

// ---------- 仲良し（同じ部屋に住むと連携） ----------
const COMBOS = [
  { a: "slime", b: "goblin", name: "ぷるぷる砲台", text: "ゴブリンがスライムを盾にする：2体とも受けるダメージ-20%", fx: { taken: 0.8 }, line: ["ぷる！", "おい、動くなって！"] },
  { a: "goblin", b: "wolf", name: "狼乗り", text: "ゴブリンが狼に乗る：2体とも攻撃+25%", fx: { atkMul: 1.25 }, line: ["乗せてくれよ相棒！", "…落ちるなよ"] },
  { a: "skeleton", b: "ghost", name: "死者の行進", text: "昔の相棒どうし：2体とも起き上がる回数+1", fx: { revive: 1 }, line: ["…久しぶりだな", "覚えててくれたの！？"] },
  { a: "myconid", b: "spider", name: "毒の巣", text: "胞子が糸に乗る：毒2倍・足止め+15%", fx: { poisonMul: 2, net: 0.15 }, line: ["はくしょん", "あらあら、いい胞子"] },
  { a: "bat", b: "ghost", name: "夜の帳", text: "部屋が真っ暗に：勇者の攻撃-20%", fx: { hexAtk: 0.8 }, line: ["暗いの好き！", "ば〜っ！"] },
  { a: "mimic", b: "slime", name: "宝の山", text: "スライムが光って宝石に見える：稼ぎ1.5倍", fx: { dpMul: 1.5 }, line: ["ぷる？", "…光ってうまそう"] },
  { a: "orc", b: "rat", name: "親方と弟子", text: "オークが重い罠を運ぶ：となりの罠1.5倍", fx: { trapMul: 1.5 }, line: ["おで、運ぶ！", "そこじゃないチュ！"] },
  { a: "salamander", b: "goblin", name: "火矢", text: "ゴブリンの石に火がつく：ゴブリンの攻撃が全員に当たる", fx: { all: true }, line: ["燃えろー！", "あちっ、あちっ！"] },
  { a: "orc", b: "slime", name: "まかない", text: "オークのご飯で元気いっぱい：2体とも体力+20%", fx: { hpMul: 1.2 }, line: ["いっぱい食え！", "ぷるる〜♪"] },
];
const combosFor = (sp, mates) => COMBOS.filter(c => (c.a === sp && mates.includes(c.b)) || (c.b === sp && mates.includes(c.a)));

// ---------- 勇者 ----------
const JOB5 = {
  warrior: { name: "戦士",     hp: 100, atk: 10, text: "打たれ強い" },
  thief:   { name: "盗賊",     hp: 60,  atk: 9,  text: "罠を外す・宝箱を盗んで逃げる" },
  priest:  { name: "僧侶",     hp: 60,  atk: 6,  text: "仲間を回復する・死者に強い" },
  mage:    { name: "魔法使い", hp: 50,  atk: 11, text: "部屋の魔物全員を焼く" },
  knight:  { name: "聖騎士",   hp: 150, atk: 13, text: "名のある勇者。とても強い" },
};
const HERO_NAMES5 = ["アレン", "ベル", "カイ", "ドナ", "エド", "フィン", "ガロ", "ハンナ", "イオ", "ジーク", "ケイ", "ルナ", "マロ", "ニナ", "オルド", "ピア", "リク", "サラ", "トマ", "ユリ", "ゼノ", "ミラ", "ロイ", "ネロ", "ティア", "ココ"];
const BOSS_NAMES5 = ["聖騎士アルス", "剣聖ミカド", "勇者レオン", "大聖女セラ", "覇王ガイウス"];
const HERO_LINES5 = { enter: ["行くぞ！", "宝はどこだ？", "気をつけて進もう", "魔物め、覚悟しろ！"], die: ["ぐあっ…", "ここまでか…", "無念…"], flee: ["撤退だ！", "もう無理！", "こんなの聞いてない！"], scared: ["ひいっ、お化け！", "む、無理無理！"] };

// ---------- 罠 ----------
const TRAP5 = {
  spike: { name: "トゲ床",   price: 120, text: "通った勇者に大ダメージ", dmg: 30 },
  net:   { name: "落とし網", price: 150, text: "通った勇者を3回足止め" },
  gas:   { name: "毒ガス",   price: 180, text: "通った勇者を毒にする", poison: 5 },
};
const TRAP5_IDS = Object.keys(TRAP5);

// ---------- 部屋の用途 ----------
const ROOM5 = {
  den:   { name: "魔物部屋", icon: "🏠", text: "魔物が3体まで住める。勇者は魔物を全部倒さないと先へ進めない" },
  trap:  { name: "罠部屋",   icon: "🪤", text: "罠を2つまで置ける。魔物は住めない" },
  vault: { name: "宝物庫",   icon: "💰", text: "宝箱で強欲な勇者を足止め。宝の役割の魔物が1体住める" },
};
