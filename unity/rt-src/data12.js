// ================= proto12：配合先を16種ふやす =================
// [id, 親A, 親B, rank, 役, 一族, 体力, 攻撃, 生まれつきスキル, 絵の元, [形態名×3], [効果×3], 一言, 説明]
const HYB12 = [
  ["sapper", "goblin", "rat", 1, "trap", "demon", 70, 12, "spikes", "goblin", ["ゴブリン工兵", "爆破工兵", "地雷の親方"], [{ trapMul: 1.5 }, { trapMul: 1.8, reach: 1 }, { trapMul: 2.2, reach: 1, first: 1.3 }], ["ヘッヘ、踏んだな？", "ドカーン！"], "ネズミの罠とゴブリンの火薬が出会ってしまった。通路のどこに何を埋めたか、本人も半分忘れている。"],
  ["nightspider", "bat", "spider", 1, "rove", "nature", 60, 13, "web", "spider", ["夜蜘蛛", "闇翔ける蜘蛛", "夜の女王"], [{ net: 0.12, reach: 1 }, { net: 0.16, reach: 1, first: 1.2 }, { net: 0.2, reach: 2, first: 1.3, steal: 0.2 }], ["上ダヨ…", "糸ニカカッタ"], "コウモリの羽で天井を渡る蜘蛛。気づいたときには、もう頭の上に巣がある。"],
  ["berserker", "orc", "wolf", 1, "sword", "beast", 130, 19, "frenzy", "orc", ["牙のオーク", "狂戦士", "血塗れの族長"], [{ atkMul: 1.15 }, { atkMul: 1.25, first: 1.2 }, { atkMul: 1.4, first: 1.3, steal: 0.15 }], ["ガアアッ！", "もっと来い！"], "狼の血をひいたオーク。痛みを感じると笑いだし、笑うと止まらない。"],
  ["bonewarden", "skeleton", "gargoyle", 1, "tank", "undead", 150, 9, "bastion", "skeleton", ["骨の番兵", "墓所の門番", "不滅の衛士"], [{ taken: 0.8, revive: 1 }, { taken: 0.72, revive: 1, ally: 1.05 }, { taken: 0.62, revive: 2, ally: 1.1 }], ["……通さぬ", "…異常なし"], "石像に骨を埋めこんだ衛兵。砕いても砕いても、骨が組み直される。"],
  ["sporewraith", "myconid", "ghost", 1, "hex", "undead", 70, 11, "spores", "ghost", ["胞子の亡霊", "菌糸の霊", "腐れ森の怨霊"], [{ hexAtk: 0.85, poison: 3 }, { hexAtk: 0.8, poison: 5, scare: 0.08 }, { hexAtk: 0.72, poison: 7, scare: 0.12, all: true }], ["スゥ…ハァ…", "ミンナ…ネムッテ…"], "キノコに取り憑いた亡霊。息を吸うたび、胞子が肺の奥まで入りこむ。"],
  ["ratking", "rat", "kobold", 1, "trap", "beast", 75, 11, "dig", "rat", ["ネズミの王", "地底の鼠王", "千匹の主"], [{ trapMul: 1.4, dpMul: 1.2 }, { trapMul: 1.6, dpMul: 1.3 }, { trapMul: 1.9, dpMul: 1.5, first: 1.2 }], ["チュチュ、全軍かかれ", "王の通り道だ"], "しっぽが絡まりあった鼠たちの王。坑道の地図は、王の頭の中にしかない。"],
  ["eyebat", "eye", "bat", 1, "rove", "demon", 55, 12, "eye", "bat", ["目玉コウモリ", "千里の翼", "空飛ぶ邪眼"], [{ reach: 1, first: 1.2 }, { reach: 2, first: 1.3 }, { reach: 2, first: 1.4, hexAtk: 0.85 }], ["…ミエタ", "キキッ、ミツケタ"], "翼の生えた目玉。迷宮じゅうを飛びまわり、見たものを主に告げ口する。"],
  ["shaman", "imp", "goblin", 1, "hex", "demon", 65, 13, "curse", "goblin", ["小鬼の呪術師", "炎の祈祷師", "呪いの大司祭"], [{ hexAtk: 0.85, all: true }, { hexAtk: 0.8, all: true, atkMul: 1.1 }, { hexAtk: 0.7, all: true, atkMul: 1.2, scare: 0.08 }], ["ウガ、呪ってやる", "燃えろ、燃えろ"], "インプにそそのかされて呪術を覚えたゴブリン。骨と羽で飾った杖を手放さない。"],
  ["vaultkeeper", "mimic", "gargoyle", 2, "gold", "matter", 160, 15, "greed", "mimic", ["宝物庫の番人", "石の宝箱", "黄金の守護像"], [{ taken: 0.8, dpMul: 1.3 }, { taken: 0.72, dpMul: 1.5, first: 1.5 }, { taken: 0.62, dpMul: 1.8, first: 2 }], ["……（ガコッ）", "宝に触れるな"], "宝箱と石像がひとつになった。開けようとした手を、石の蓋が噛み砕く。"],
  ["eyespider", "spider", "eye", 1, "trap", "nature", 65, 12, "archer", "spider", ["千眼蜘蛛", "見張り蜘蛛", "百目の織り手"], [{ net: 0.1, reach: 1 }, { net: 0.14, reach: 1, first: 1.2 }, { net: 0.18, reach: 2, first: 1.3 }], ["ミエテル…", "逃ガサナイ"], "背中に目玉を並べた蜘蛛。どの目で見ても、獲物はいつも糸の上にいる。"],
  ["lavaslime", "salamander", "slime", 2, "heal", "dragon", 120, 14, "inferno", "slime", ["溶岩スライム", "灼熱の沼", "煉獄の溶鉱炉"], [{ heal: 0.05, all: true }, { heal: 0.06, all: true, atkMul: 1.15 }, { heal: 0.07, all: true, atkMul: 1.3, revive: 1 }], ["ジュウウウ…", "トケテ…モエテ…"], "火トカゲの炎を飲みこんだスライム。中で骨が赤く光り、近づくだけで鎧が熱くなる。"],
  ["minerorc", "orc", "kobold", 1, "tank", "demon", 150, 12, "gemnose", "orc", ["坑道オーク", "採掘頭", "鉱山の大親方"], [{ taken: 0.85, dpMul: 1.3 }, { taken: 0.8, dpMul: 1.5 }, { taken: 0.72, dpMul: 1.8, atkMul: 1.15 }], ["掘れ掘れ！", "邪魔するな、仕事中だ"], "コボルトに掘り方を教わったオーク。つるはしの一振りで、壁も勇者もまとめて崩す。"],
  ["count", "ghoul", "vampire", 2, "rove", "undead", 150, 22, "soulsuck", "vampire", ["屍の伯爵", "血の晩餐卿", "夜会の主"], [{ steal: 0.35, reach: 1 }, { steal: 0.45, reach: 1, first: 1.3 }, { steal: 0.55, reach: 2, first: 1.4, revive: 1 }], ["今宵の晩餐は君だ", "ごちそうさま"], "グールの飢えと吸血鬼の気品を兼ねた貴族。晩餐の前には必ずナプキンを結ぶ。"],
  ["flamechimera", "chimera", "ifrit", 2, "sword", "dragon", 190, 25, "inferno", "chimera", ["炎のキマイラ", "獄炎獣", "燃える三頭獣"], [{ first: 1.5, all: true }, { first: 1.6, all: true, atkMul: 1.15 }, { first: 1.7, all: true, atkMul: 1.3, taken: 0.85 }], ["グオオオ！", "灰になれ"], "イフリートの炎を三つの口から吐く合成獣。通ったあとの通路は、しばらく誰も歩けない。"],
  ["fortgolem", "golem", "gargoyle", 2, "tank", "matter", 240, 13, "giantbody", "golem", ["城塞ゴーレム", "動く城壁", "千年の要塞"], [{ taken: 0.7, ally: 1.05 }, { taken: 0.62, ally: 1.1, revive: 1 }, { taken: 0.55, ally: 1.15, revive: 1 }], ["……", "ゴゴゴ…"], "ゴーレムの体に石像の翼を組みこんだ。翼は飾りで、動くときは通路ごと揺れる。"],
  ["rotlord", "rotslime", "fungus", 2, "heal", "nature", 150, 12, "plague", "rotslime", ["腐海の主", "菌の母胎", "腐れ森の神"], [{ heal: 0.06, poison: 6 }, { heal: 0.07, poison: 9, taken: 0.85 }, { heal: 0.08, poison: 12, revive: 1, all: true }], ["ミンナ、ワタシニ…", "還リナサイ"], "腐肉の沼が菌の森をまるごと飲みこんだ。ここで倒れたものは、みんな森の一部になる。"],
];
const ART12 = {};
HYB12.forEach(([id, a, b, rank, role, fam, hp, atk, inn, art, names, fx, line, bio]) => {
  MON[id] = { parents: [a, b], rank, role, fam, hp, atk, pal: MON[art].pal, bio, likes: "",
    forms: names.map((n, k) => [n, fx[k], { go: line[0], kill: line[1], down: "まだ…", up: k ? `${n}になった！` : undefined }]) };
  if (!HYB_IDS5.includes(id)) { HYB_IDS5.push(id); MON_IDS.push(id); }
  INNATE10[id] = inn; ART12[id] = art;
});
