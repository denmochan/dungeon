// ================= proto10 データ：スキル・新しい魔物・禍々しいスライム =================
// ---------- スキル（魔物）：★1〜★3。覚え方は「どの施設で働いたか」と「生まれつき」と「親から受け継ぐ」だけ ----------
const SK10 = {
  sword:   { name: "剣術",   icon: "🗡", text: L => `攻撃+${10 * L}%` },
  fire:    { name: "火魔法", icon: "🔥", text: L => `部屋の勇者全員を焼く（${55 + 10 * L}%）` },
  dark:    { name: "闇魔法", icon: "🌑", text: L => `部屋の勇者の攻撃-${8 * L}%` },
  eye:     { name: "遠視",   icon: "🔭", text: L => `通路の勇者を撃つ（+${10 * L}%）・待ち伏せ・地上が見える` },
  might:   { name: "怪力",   icon: "💪", text: L => `攻撃+${6 * L}%・${12 * L}%で勇者をひるませる・掘る量+${15 * L}%` },
  regen:   { name: "再生",   icon: "♻️", text: L => `毎ターン体力${1 + 2 * L}%回復` },
  guard:   { name: "かばう", icon: "🛡", text: L => `先に狙われる・受けるダメージ-${8 * L}%` },
  trap:    { name: "罠作り", icon: "🪤", text: L => `部屋の手前の通路にトゲ罠を仕掛ける（${ROMAN22(L)}）` },
  poison:  { name: "毒",     icon: "☠️", text: L => `部屋の勇者に毎ターン${3 * L}の毒` },
  web:     { name: "糸",     icon: "🕸", text: L => `${10 * L}%で勇者を足止め` },
  fear:    { name: "恐怖",   icon: "👻", text: L => `${5 * L}%で勇者が逃げ出す` },
  drain:   { name: "吸血",   icon: "🩸", text: L => `与えたダメージの${15 * L}%回復` },
  undying: { name: "不屈",   icon: "💀", text: L => `倒れても${L >= 3 ? 2 : 1}回起き上がる` },
  acid:    { name: "溶解",   icon: "🧪", text: L => `部屋の勇者は鎧が溶け、受けるダメージ+${10 * L}%` },
  mend:    { name: "癒やし", icon: "💚", text: L => `部屋の仲間を毎ターン${3 * L}%回復` },
  sling:   { name: "投石",   icon: "🪨", text: L => `通路の勇者を撃つ（${50 + 15 * L}%）` },
  quick:   { name: "先制",   icon: "⚡", text: L => `最初の一撃${(1.2 + 0.2 * L).toFixed(1)}倍` },
  mimic:   { name: "擬態",   icon: "📦", text: L => `最初の一撃${1.5 + 0.5 * L}倍` },
};
const SK10_IDS = Object.keys(SK10);
const SK_NEED10 = [0, 4, 12, 25];   // ★1/★2/★3 に必要な日数（その施設で働いた日の合計）
// 施設で覚えるスキル（魔法の子は訓練場で魔法を覚える）
const MAGIC10 = new Set(["ghost", "lich", "vampire", "myconid", "salamander", "underlord", "fungus", "imp", "eye", "ifrit", "wraitheye", "rotslime", "dragon"]);
const FIRE10 = new Set(["salamander", "imp", "ifrit", "dragon"]);
function facSkill10(fac, sp) {
  return null;   // proto11：施設ではスキルを覚えない（買った時に決まる）
  if (fac === "train") return FIRE10.has(sp) ? "fire" : MAGIC10.has(sp) ? "dark" : "sword";
  return { mine: "might", watch: "eye", bed: "regen", gate: "guard" }[fac] || null;
}
// 生まれつきのスキル
const INNATE10 = {
  slime: "acid", goblin: "sling", bat: "drain", skeleton: "undying", myconid: "poison", rat: "trap", orc: "might", wolf: "quick",
  spider: "web", ghost: "fear", mimic: "mimic", salamander: "fire",
  slimeknight: "guard", wolfrider: "quick", lich: "dark", vampire: "drain", fungus: "poison", gemeater: "mimic", dragon: "fire", underlord: "dark", golem: "guard",
  imp: "fire", kobold: "might", eye: "eye", gargoyle: "guard", ifrit: "fire", wraitheye: "eye", ghoul: "drain", chimera: "quick", rotslime: "mend",
};
// ---------- スキル（勇者）。村で修行して伸ばしてくる ----------
const HSK10 = {
  sword:  { name: "剣術",     icon: "🗡", text: L => `攻撃+${15 * L}%` },
  fire:   { name: "火魔法",   icon: "🔥", text: L => `部屋の魔物全員を焼く。菌・虫に効果抜群` },
  holy:   { name: "聖光",     icon: "✨", text: L => `死霊に効果抜群（×${(1.3 + 0.3 * L).toFixed(1)}）` },
  heal:   { name: "回復魔法", icon: "💖", text: L => `仲間を回復（${100 + 30 * (L - 1)}%）` },
  disarm: { name: "罠外し",   icon: "🔧", text: L => `${35 * L}%で罠を外す` },
  eye:    { name: "遠視",     icon: "🔭", text: L => `待ち伏せと行き止まりを見抜く` },
  bow:    { name: "弓",       icon: "🏹", text: L => `通路から、向かう部屋の魔物を撃つ` },
};
const HJOB_SK10 = { hunter: { eye: 1, bow: 1 }, warrior: { sword: 1 }, thief: { disarm: 1 }, priest: { heal: 1, holy: 1 }, mage: { fire: 1 }, knight: { sword: 2, holy: 1 } };
const NATURE10 = new Set(["nature"]);   // 火に弱い一族（キノコ・蜘蛛・菌糸）

// ---------- 新しい魔物 ----------
Object.assign(MON, {
  imp: { star: 1, role: "bow", fam: "demon", hp: 40, atk: 9, pal: { a: "#c0402a", b: "#6a1a1a", c: "#ffb040" },
    bio: "人の悲鳴で暖をとる小悪魔。指先の火で勇者の外套に火をつけて、転げまわるのを見て笑う。",
    likes: "焦げたにおい・悲鳴",
    forms: [["インプ", { reach: 1 }, { go: "キシシ、燃やしてあげる", kill: "よく焼けた♪", down: "火が…消え…" }],
            ["炎の小悪魔", { reach: 1, atkMul: 1.2 }, { go: "灰になるまで踊って？", kill: "いい悲鳴だったね", down: "まだ…燃え足りない…", up: "火が言うことを聞くようになった！" }],
            ["業火の悪魔", { reach: 2, atkMul: 1.35, all: true }, { go: "ここが地獄の入口だ", kill: "骨まで燃えたな", down: "業火は…消えぬ…", up: "地獄の火を、手に入れた" }]] },
  kobold: { star: 1, role: "sword", fam: "beast", hp: 60, atk: 10, pal: { a: "#8a6a4a", b: "#4a3a2a", c: "#c0c0c8" },
    bio: "鼻のきく犬頭の坑夫。光る石を見つけると止まらない。邪魔をする者はつるはしで叩き割る。",
    likes: "魔石のにおい・暗い坑道",
    forms: [["コボルト", { first: 1.2 }, { go: "ガウ！ 石は渡さない！", kill: "ガウガウ！", down: "キャイン…" }],
            ["坑夫コボルト", { first: 1.3, atkMul: 1.15 }, { go: "つるはしの錆にしてやる", kill: "掘り出し物だ", down: "まだ…掘れた…のに…", up: "鉄のつるはしだ！" }],
            ["鉄鉱の番犬", { first: 1.4, atkMul: 1.3, taken: 0.9 }, { go: "この坑道は渡さねえ", kill: "埋めてやる", down: "坑道は…守れたか…", up: "鉄を食って、鉄になった" }]] },
  eye: { star: 2, role: "hex", fam: "demon", hp: 50, atk: 10, pal: { a: "#b05a8a", b: "#5a2a4a", c: "#f0e0a0" },
    bio: "まぶたのない浮遊眼。見たものは決して忘れない。勇者の足音を、層の上からでも数えている。",
    likes: "暗がり・のぞき見",
    forms: [["浮遊眼", { hexAtk: 0.9 }, { go: "……ミテイル", kill: "ミオクッタ", down: "メ…ガ…" }],
            ["邪眼", { hexAtk: 0.85, reach: 1 }, { go: "ソノ目、イタダク", kill: "マタ一ツ、見タ", down: "閉ジ…ル…", up: "目ガ、増エタ" }],
            ["千里眼の魔", { hexAtk: 0.75, reach: 2, scare: 0.1 }, { go: "オマエノ全テガ、見エル", kill: "見通シタ通リ", down: "見エナク…ナル…", up: "地上ノ果テマデ、見エル" }]] },
  gargoyle: { star: 2, role: "tank", fam: "matter", hp: 130, atk: 9, pal: { a: "#6a6a72", b: "#3a3a42", c: "#ff6a4a" },
    bio: "崩れた神殿から運ばれてきた石像。夜になると目が赤く灯り、通路の真ん中で翼を広げる。",
    likes: "高いところ・動かないこと",
    forms: [["ガーゴイル", { taken: 0.85 }, { go: "……（ゴリッ）", kill: "砕けたのは、お前だ", down: "ひびが…" }],
            ["石翼の番兵", { taken: 0.75, revive: 1 }, { go: "ここより先は通さぬ", kill: "石の重さを知れ", down: "台座に…戻るだけ…", up: "翼が、石のまま動くようになった" }],
            ["大聖堂の魔像", { taken: 0.65, revive: 1, ally: 1.1 }, { go: "祈りは届かぬ", kill: "神の家は、もう無い", down: "千年…立っていた…のに…", up: "神殿ごと、ここへ来た" }]] },
  ifrit: { parents: ["imp", "salamander"], rank: 1, role: "bow", fam: "demon", hp: 95, atk: 17, pal: { a: "#e8602a", b: "#7a1a0a", c: "#ffe070" },
    bio: "インプが火トカゲの炎を飲みこんで膨れあがった炎の魔人。通った後の石が溶けている。",
    likes: "溶岩・燃えるものすべて",
    forms: [["イフリート", { reach: 1, all: true }, { go: "燃え尽きろ", kill: "灰も残らん", down: "炎が…" }],
            ["炎魔", { reach: 2, all: true, atkMul: 1.2 }, { go: "この通路ごと焼き払う", kill: "熱かろう？", down: "火種は…残る…", up: "炎が体そのものになった" }],
            ["獄炎の魔神", { reach: 2, all: true, atkMul: 1.4, first: 1.3 }, { go: "地獄へようこそ", kill: "跡形もない", down: "炎は…何度でも…", up: "迷宮の底が、燃えている" }]] },
  wraitheye: { parents: ["eye", "ghost"], rank: 1, role: "hex", fam: "undead", hp: 80, atk: 13, pal: { a: "#8ad0c0", b: "#2a4a5a", c: "#ff4a6a" },
    bio: "死んだ勇者の最後の視線が、浮遊眼に取り憑いたもの。見つめられた者は足がすくむ。",
    likes: "最期の瞬間・静寂",
    forms: [["邪眼の亡霊", { hexAtk: 0.8, scare: 0.1, reach: 1 }, { go: "ミツケタ…", kill: "コッチヘ…オイデ…", down: "マダ…見テイタイ…" }],
            ["呪視の霊", { hexAtk: 0.75, scare: 0.15, reach: 1, all: true }, { go: "目ヲ逸ラスナ", kill: "最期ヲ、見届ケタ", down: "視線ハ…残ル…", up: "死者ノ目ガ、集マッテキタ" }],
            ["冥府の大眼", { hexAtk: 0.65, scare: 0.2, reach: 2, all: true }, { go: "冥府ハ、オマエヲ見テイル", kill: "見エタ、終ワリガ", down: "閉ジテモ…見エル…", up: "千ノ死者ガ、ワタシノ目" }]] },
  ghoul: { parents: ["kobold", "skeleton"], rank: 1, role: "sword", fam: "undead", hp: 110, atk: 16, pal: { a: "#8a9a7a", b: "#3a4a3a", c: "#d0c0a0" },
    bio: "坑道で死んだコボルトが、骨の衛兵に引きずられて起き上がった。倒れた勇者をかじって傷を治す。",
    likes: "新鮮な死体・墓穴",
    forms: [["グール", { steal: 0.3, revive: 1 }, { go: "ハラ…ヘッタ…", kill: "イタダキマス", down: "マタ…死ヌ…" }],
            ["屍喰らい", { steal: 0.4, revive: 1, atkMul: 1.2 }, { go: "いい肉だ", kill: "骨までしゃぶる", down: "腹…減った…まま…", up: "牙が、骨を砕けるようになった" }],
            ["墓所の王", { steal: 0.5, revive: 2, atkMul: 1.35 }, { go: "この墓所に、また一人", kill: "墓標を立ててやろう", down: "墓は…わしの家…", up: "墓所の死者が、跪いた" }]] },
  chimera: { parents: ["gargoyle", "wolf"], rank: 1, role: "sword", fam: "beast", hp: 150, atk: 18, pal: { a: "#9a7a5a", b: "#4a3a2a", c: "#ff5a3a" },
    bio: "石像の翼と狼の牙をつなぎ合わせた合成獣。頭どうしでいつも喧嘩しているが、獲物の前では息が合う。",
    likes: "生肉・広い部屋",
    forms: [["キマイラ", { first: 1.4, taken: 0.85 }, { go: "グルルル…ガアッ！", kill: "ガフッ", down: "ギャウ…" }],
            ["双頭キマイラ", { first: 1.5, taken: 0.8, two: true }, { go: "右か、左か", kill: "二人とも食った", down: "頭が…喧嘩…", up: "頭がもう一つ生えた！" }],
            ["三頭の魔獣", { first: 1.6, taken: 0.7, two: true, atkMul: 1.3 }, { go: "三つの口が、待っている", kill: "まだ腹は満ちん", down: "三つの…命…", up: "三つ目の頭が、炎を吐いた" }]] },
  rotslime: { parents: ["slime", "myconid"], rank: 1, role: "heal", fam: "slime", hp: 100, atk: 9, pal: { a: "#6a7a3a", b: "#2a3a1a", c: "#c0a060" },
    bio: "スライムがキノコの胞子ごと死体を溶かし続けた沼。沼から生える菌が、仲間の傷口を肉で埋める。",
    likes: "腐肉・湿った墓",
    forms: [["腐肉の沼", { heal: 0.05, poison: 4 }, { go: "ゴポ…ゴポ…", kill: "沈め…", down: "沼が…乾く…" }],
            ["屍の苗床", { heal: 0.06, poison: 6, taken: 0.85 }, { go: "苗床になって？", kill: "よく育ちそう", down: "胞子は…撒いた…", up: "沼から菌が伸びてきた" }],
            ["腐海の母", { heal: 0.07, poison: 9, revive: 1 }, { go: "みんな、わたしに還る", kill: "おかえりなさい", down: "また…湧き出す…", up: "この層が、わたしの胎になった" }]] },
});
["imp", "kobold", "eye", "gargoyle"].forEach(k => { if (!MON_IDS.includes(k)) { MON_IDS.push(k); BASE_IDS5.push(k); } });
["ifrit", "wraitheye", "ghoul", "chimera", "rotslime"].forEach(k => { if (!MON_IDS.includes(k)) { MON_IDS.push(k); HYB_IDS5.push(k); } });

// ---------- スライム：かわいい回復役 → 倒れた者を溶かして仲間の傷を埋める沼 ----------
Object.assign(MON.slime, {
  pal: { a: "#3a6a3c", b: "#16301f", c: "#ff5a3a" },
  bio: "迷宮の床に溜まった、骨の浮いた粘液。倒れた者を溶かし、その肉で仲間の傷口を埋める。笑っているように見えるのは、口ではなく裂け目。",
  likes: "死体・湿った床",
  forms: [["スライム", { heal: 0.05 }, { go: "ゴポッ…", kill: "トカシテ…アゲル…", down: "ジュ…ゥ…" }],
          ["腐蝕ゼリー", { heal: 0.04, taken: 0.85 }, { go: "その鎧、きれいに溶かしてあげる", kill: "骨だけ残った", down: "まだ…溶かし…足りない…", up: "剣も鎧も、溶けるようになった" }],
          ["屍喰らいの淵", { heal: 0.05, revive: 1, ally: 1.1 }, { go: "沈んで、わたしの一部になって", kill: "また一人、沼の底へ", down: "淵は…底がないの…", up: "沈んだ者たちが、わたしを呼ぶ" }]],
});
MON.slimeknight.bio = "スライムが、溶かした勇者の鎧をそのまま着て動き出した。兜の隙間から、粘液と昔の持ち主の骨がのぞく。";
MON.slimeknight.forms[0][0] = "鎧喰らい"; MON.slimeknight.forms[1][0] = "骸の騎士"; MON.slimeknight.forms[2][0] = "沼の聖騎士";
MON.gemeater.bio = "ミミックの腹の中で、宝石ごと冒険者を溶かし続けたスライム。体の中で宝石と骨がゆっくり回っている。";
// 仲良し（同じ部屋で連携）を少し足す
COMBOS.push(
  { a: "imp", b: "goblin", name: "火の玉投げ", text: "ゴブリンがインプの火を投げる：2体とも攻撃+20%", fx: { atkMul: 1.2 }, line: ["キシシ、それ投げて！", "あちっ！ 投げるぞ！"] },
  { a: "kobold", b: "rat", name: "坑道づくり", text: "コボルトが掘ってネズミが仕掛ける：となりの罠1.5倍", fx: { trapMul: 1.5 }, line: ["ガウ、掘れたぞ", "罠の場所ができたチュ！"] },
  { a: "eye", b: "bat", name: "闇の目", text: "コウモリの耳と浮遊眼の目：2体とも最初の一撃1.3倍", fx: { first: 1.3 }, line: ["……ミエタ", "キキッ、あっち！"] },
  { a: "gargoyle", b: "skeleton", name: "墓守", text: "石像と骨の衛兵：2体とも受けるダメージ-15%", fx: { taken: 0.85 }, line: ["……", "…異常なし"] },
);
// 鎧喰らい（旧スライムナイト）と、スライムの連携のセリフも禍々しく
MON.slimeknight.forms[0][2] = { go: "……（兜の中で、何かが泡立つ）", kill: "鎧が、また一つ", down: "中身が…こぼれる…" };
MON.slimeknight.forms[1][2] = { go: "この鎧の持ち主も、そう言っていた", kill: "おまえの鎧も、もらう", down: "まだ…着ていたい…", up: "鎧の中で、骨が並びなおした" };
MON.slimeknight.forms[2][2] = { go: "沼の底から、騎士の誓いを", kill: "沈め", down: "誓いは…溶けない…", up: "溶かした騎士たちの誓いが、ひとつになった" };
COMBOS.forEach(c => {
  if (c.a === "slime" && c.b === "goblin") Object.assign(c, { name: "粘液の盾", text: "ゴブリンがスライムの陰から撃つ：2体とも受けるダメージ-20%", line: ["ゴポ…", "おい、垂らすなって！"] });
  if (c.a === "mimic" && c.b === "slime") Object.assign(c, { text: "溶かした宝石が光って見える：稼ぎ1.5倍", line: ["ゴポッ", "…光ってうまそう"] });
  if (c.a === "orc" && c.b === "slime") Object.assign(c, { name: "残飯処理", text: "オークの残飯をスライムが溶かす：2体とも体力+20%", line: ["骨も食えよ！", "ゴポポ…"] });
});

// ---------- 新しい勇者：狩人（遠視と弓）。迷わせる・待ち伏せるダンジョンへの対策として来る ----------
JOB5.hunter = { name: "狩人", hp: 65, atk: 10, text: "遠視で迷わず・待ち伏せを見抜く。通路から弓で撃つ" };
