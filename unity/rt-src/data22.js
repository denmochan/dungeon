// ★は「種族の格（ランク）」だけに使う。スキルの強さはⅠⅡⅢ、役目の熟練は●、施設の強化はLv、襲撃の評価は◆
const ROMAN22 = n => ["", "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ"][n] || "";
const MAS22 = n => "●".repeat(n);
// ================= proto22：配合先を15種ふやす＋最上位(SS)を2種 =================
// [id, 親A, 親B, rank, 役, 一族, 体力, 攻撃, 生まれつきスキル, 色の元, [形態名×3], [効果×3], 一言, 説明]
// rank 3 = SS（最上位）。配合の配合の配合でしか作れない。保管庫に持って帰れない（その周回だけの切り札）
const HYB22 = [
  ["ghostslime", "slime", "ghost", 1, "heal", "undead", 85, 8, "mend", "slime", ["霊スライム", "さまよう雫", "冥界のしずく"], [{ heal: 0.04, scare: 0.05 }, { heal: 0.05, scare: 0.08 }, { heal: 0.06, scare: 0.1, revive: 1 }], ["ヒュルル…", "トケテ…キエテ…"], "成仏しそこねた魂が、スライムの中に住みついた。すけて見える体の奥で、だれかが手をふっている。"],
  ["webgoblin", "goblin", "spider", 1, "trap", "demon", 75, 12, "web", "goblin", ["蜘蛛乗りゴブリン", "糸の騎手", "巣の王子"], [{ net: 0.1, trapMul: 1.2 }, { net: 0.14, trapMul: 1.4 }, { net: 0.18, trapMul: 1.6, reach: 1 }], ["ヒャッハー、からめとれ！", "糸の上は、オレの国だ"], "大蜘蛛を手なずけたゴブリン。どうやって乗ったのか聞くと、自慢話が三日つづく。"],
  ["nightwolf", "wolf", "bat", 1, "rove", "beast", 75, 15, "quick", "wolf", ["夜狼", "闇翼の狼", "月喰らい"], [{ reach: 1, first: 1.2 }, { reach: 1, first: 1.3, steal: 0.1 }, { reach: 2, first: 1.4, steal: 0.2 }], ["…ウォォン", "夜は、オレたちのものだ"], "コウモリの翼で夜空を駆ける狼。月のない晩には、遠吠えだけが聞こえる。"],
  ["emberskel", "skeleton", "salamander", 1, "sword", "undead", 90, 16, "fire", "skeleton", ["燃える骸骨", "火の剣士", "灼熱の不死者"], [{ atkMul: 1.15, revive: 1 }, { atkMul: 1.25, revive: 1, all: true }, { atkMul: 1.35, revive: 2, all: true }], ["カタカタ…アツイ…", "灰ニ、ナレ"], "火トカゲの炎で骨の髄まで燃えている。燃えつきることはなく、ただ熱い。"],
  ["sporerat", "rat", "myconid", 1, "trap", "nature", 62, 10, "poison", "rat", ["キノコネズミ", "胞子の運び屋", "疫病の群れ"], [{ poison: 4, trapMul: 1.2 }, { poison: 6, trapMul: 1.35 }, { poison: 9, trapMul: 1.5, all: true }], ["チュ、ゴホッ", "吸ったな？"], "背中にキノコが生えたネズミ。走りまわるたびに胞子をまき散らすので、通路はいつもかすんでいる。"],
  ["ogremage", "orc", "imp", 1, "hex", "demon", 90, 12, "curse", "orc", ["鬼の術師", "呪いの鬼", "大魔導鬼"], [{ hexAtk: 0.85, atkMul: 1.1 }, { hexAtk: 0.8, atkMul: 1.15, all: true }, { hexAtk: 0.72, atkMul: 1.25, all: true }], ["フン、燃えてしまえ", "頭も使えるのだ"], "インプに魔法をならったオーク。力も強いのに、なぜか杖でなぐらない。"],
  ["jackal", "wolf", "kobold", 1, "sword", "beast", 85, 17, "might", "kobold", ["山犬の戦士", "砂漠の剣士", "黄金の猟犬"], [{ atkMul: 1.15, first: 1.1 }, { atkMul: 1.25, first: 1.2 }, { atkMul: 1.35, first: 1.3 }], ["ワン！ …いや、覚悟！", "主の敵は、噛み砕く"], "狼の牙とコボルトの剣をあわせ持つ戦士。忠誠心はだれよりも強いが、しっぽで本音がばれる。"],
  ["stonespider", "spider", "gargoyle", 1, "tank", "matter", 140, 10, "bastion", "spider", ["石蜘蛛", "岩殻の蜘蛛", "動く砦"], [{ taken: 0.8, net: 0.08 }, { taken: 0.72, net: 0.1 }, { taken: 0.62, net: 0.14, ally: 1.05 }], ["……カサ", "通さない"], "背中に石の殻を背負った蜘蛛。剣ではじき返された勇者は、だいたい糸にかかる。"],
  ["hauntchest", "ghost", "mimic", 1, "gold", "undead", 90, 13, "greed", "mimic", ["呪いの宝箱", "怨念の箱", "冥府の宝物庫"], [{ dpMul: 1.25, scare: 0.06 }, { dpMul: 1.4, scare: 0.08 }, { dpMul: 1.6, scare: 0.12, first: 1.3 }], ["アケテ…アケテ…", "モウ、ニガサナイ"], "開けた者を呪う宝箱。中身はちゃんと宝だが、ついでに持ち主の霊もついてくる。"],
  ["goldkobold", "kobold", "mimic", 1, "gold", "beast", 80, 11, "gemnose", "kobold", ["金掘りコボルト", "宝石の親方", "黄金鉱山の主"], [{ dpMul: 1.3 }, { dpMul: 1.5 }, { dpMul: 1.8, taken: 0.85 }], ["掘れば出る、掘れば出る！", "それはオレの金だ"], "宝箱の匂いをかぎわけるコボルト。袋はいつも重いが、中身を数えるのが苦手。"],
  ["firebat", "bat", "salamander", 1, "rove", "dragon", 55, 14, "fire", "bat", ["火コウモリ", "炎の翼", "灼熱の群れ"], [{ reach: 1, all: true }, { reach: 1, all: true, first: 1.2 }, { reach: 2, all: true, first: 1.3 }], ["キキッ、アチッ", "燃エロ、燃エロ"], "サラマンダーの炎を吸ったコウモリ。羽ばたくたびに火の粉が舞う。"],
  ["stoneeye", "eye", "gargoyle", 1, "hex", "matter", 110, 10, "fear", "eye", ["石の邪眼", "見張りの像", "千年の監視者"], [{ hexAtk: 0.85, taken: 0.85 }, { hexAtk: 0.8, taken: 0.8, scare: 0.06 }, { hexAtk: 0.72, taken: 0.72, scare: 0.1 }], ["……ミテイル", "ウゴクナ"], "石像に閉じこめられた目玉。にらまれた勇者は、足がすくんで石のように動けない。"],
  ["bogtroll", "orc", "slime", 1, "heal", "demon", 120, 11, "undying", "orc", ["沼トロル", "泥の巨人", "底なし沼の主"], [{ heal: 0.04, taken: 0.9 }, { heal: 0.05, taken: 0.85 }, { heal: 0.06, taken: 0.8, revive: 1 }], ["グボッ、グボッ", "沼に、沈め"], "スライムの体をもつオーク。斬られてもぬるっとくっつく。においはひどい。"],
  ["bonedragon", "dragon", "skeleton", 2, "sword", "undead", 150, 21, "undying", "dragon", ["骨の竜", "朽ちぬ竜", "死を統べる竜"], [{ atkMul: 1.2, revive: 1 }, { atkMul: 1.3, revive: 1, all: true }, { atkMul: 1.4, revive: 2, all: true }], ["……グルル", "死ハ、オワリデハナイ"], "千年前に倒れた竜の骨が、ガイコツたちの手で組み直された。炎のかわりに、冷たい息を吐く。"],
  ["mindlord", "wraitheye", "shaman", 2, "hex", "demon", 130, 18, "curse", "eye", ["心読みの主", "夢喰らい", "狂気の王"], [{ hexAtk: 0.75, all: true, scare: 0.06 }, { hexAtk: 0.68, all: true, scare: 0.1 }, { hexAtk: 0.6, all: true, scare: 0.14 }], ["オマエノ考エ、ミエル", "コワイノ、ダレ？"], "呪術師の頭に、呪いの目が住みついた。勇者が何を考えているか、ぜんぶ口に出して言う。"],
  ["maou", "underlord", "flamechimera", 3, "sword", "demon", 330, 30, "inferno", "underlord", ["魔王", "炎獄の魔王", "終焉の魔王"], [{ atkMul: 1.4, all: true, first: 1.4 }, { atkMul: 1.55, all: true, first: 1.5, taken: 0.85 }, { atkMul: 1.7, all: true, first: 1.6, taken: 0.75, revive: 1 }], ["よくぞここまで来た", "ひれ伏せ"], "冥王と炎の獣がひとつになった、迷宮の頂点。この周回が終われば、どこかへ去ってしまう。"],
  ["elderdragon", "dragon", "fortgolem", 3, "tank", "dragon", 460, 24, "giantbody", "dragon", ["古竜", "山脈の竜", "原初の竜"], [{ taken: 0.6, ally: 1.1, first: 1.3 }, { taken: 0.52, ally: 1.15, first: 1.4, revive: 1 }, { taken: 0.45, ally: 1.2, first: 1.5, revive: 2 }], ["……ほう", "立ち去れ、小さき者"], "城塞の石を鱗にまとった、いちばん古い竜。この周回が終われば、また長い眠りにつく。"],
];
HYB22.forEach(([id, a, b, rank, role, fam, hp, atk, inn, art, names, fx, line, bio]) => {
  MON[id] = { parents: [a, b], rank, role, fam, hp, atk, pal: MON[art].pal, bio, likes: "",
    forms: names.map((n, k) => [n, fx[k], { go: line[0], kill: line[1], down: "まだ…", up: k ? `${n}になった！` : undefined }]) };
  if (!HYB_IDS5.includes(id)) { HYB_IDS5.push(id); MON_IDS.push(id); }
  INNATE10[id] = inn;
});
