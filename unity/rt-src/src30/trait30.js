// ================= trait30：特技を増やす（本人「スキルの数を増やしてほしい。書で保存できるから増えても大丈夫」） =================
// 武器の道（剣術→剣豪→剣聖…）とは別に持つ「特技」。効果は今までの部品の組み合わせ
[
  // ---- 戦いの型 ----
  ["iai", "居合", "⚡", 2, "", { first: [0.35, 0.15], crit: 0.04 }], ["parry", "受け流し", "🤺", 2, "", { dodge: 0.06, counter: 0.1 }],
  ["whirl", "回転斬り", "🌪", 3, "", { aoe: [0.25, 0.08], atk: 0.04 }], ["pierce", "鎧通し", "📍", 2, "", { vs_knight: 0.2, vs_warrior: 0.15 }],
  ["feint", "フェイント", "🎭", 1, "", { dodge: 0.04, crit: 0.04 }], ["bash", "体当たり", "💥", 1, "beast matter slime", { first: [0.2, 0.1], stun: 0.03 }],
  ["rampage", "暴れ回る", "🐂", 2, "beast", { berserk: 0.15, aoe: [0.15, 0.05] }], ["overpower", "力押し", "🏋", 1, "", { atk: 0.07 }],
  ["finisher", "必殺", "💢", 3, "", { crit: 0.1, killAtk: 0.04 }], ["duelist", "一騎打ち", "⚔️", 2, "", { atk: 0.1, aura: -0.01 }],
  // ---- 守り ----
  ["ironwill", "鋼の心", "🪖", 2, "", { def: 0.06, antiHoly: 0.08 }], ["shell", "殻にこもる", "🐚", 1, "slime matter", { def: 0.08 }],
  ["lastStand", "背水の陣", "🔥", 2, "", { berserk: 0.2, def: 0.03 }], ["nimble", "軽業", "🤸", 1, "beast demon", { dodge: 0.08 }],
  ["sturdy", "頑丈", "🧱", 1, "", { hp: 0.1, def: 0.02 }], ["vigor", "回復力", "💗", 1, "", { regen: [0.01, 0.015] }],
  ["warcry", "雄叫び", "📣", 2, "beast", { aura: 0.05, fear: 0.02 }], ["sentinel", "番兵", "🗼", 1, "", { watch: 1, guard: 0.04 }],
  // ---- 魔と呪い ----
  ["hellfire", "地獄の炎", "🔥", 3, "demon dragon", { aoe: [0.5, 0.12], hot: 0.1 }], ["frostbite", "凍傷", "🧊", 2, "", { stun: 0.06, cold: 0.1 }],
  ["shadowbind", "影縛り", "⛓", 2, "demon undead", { stun: 0.08, dark: 0.08 }], ["lifesteal", "命吸い", "🫀", 2, "undead", { drain: 0.2 }],
  ["hexmark", "呪いの印", "❌", 1, "undead demon", { hex: 0.06, acid: 0.04 }], ["nightmare", "悪夢", "😵", 2, "demon", { fear: 0.05, stun: 0.04 }],
  ["holyeater", "聖喰い", "🌚", 3, "undead demon", { antiHoly: 0.25, vs_priest: 0.2 }], ["miasma", "瘴気", "☁️", 2, "nature undead", { poison: 3, hex: 0.04 }],
  // ---- 地形と時間 ----
  ["lavaborn", "溶岩生まれ", "🌋", 1, "dragon", { hot: 0.15, antiFire: 0.15 }], ["icebound", "氷の住人", "❄️", 1, "", { cold: 0.15 }],
  ["swamp", "沼の主", "🐸", 1, "slime nature", { wet: 0.15, mud: 1 }], ["darkdweller", "暗がり好き", "🕳", 1, "", { dark: 0.15 }],
  ["deepking", "深き者", "🌊", 3, "", { deep: 0.06, hp: 0.06 }], ["moonhowl", "月に吠える", "🌕", 2, "beast", { night: 0.15, aura: 0.02 }],
  // ---- 道と罠 ----
  ["trapmaster", "罠の名人", "🧰", 3, "", { trap: 2.5 }], ["sniper", "見張りの射手", "🎯", 2, "", { shot: [0.5, 0.15], watch: 1 }],
  ["lurker", "物陰の主", "🫥", 2, "demon beast", { ambush: 0.35, side: 0.1 }], ["gatekeeper", "門番", "⛩", 2, "", { first: 0.2, main: 0.1, guard: 0.04 }],
  ["misdirect", "まどわし", "🌀", 1, "demon", { lure: 0.12 }],
  // ---- 仕事と暮らし ----
  ["miner", "鉱夫", "⛏", 1, "matter beast", { mine: 0.2, hp: 0.04 }], ["teacher", "師範", "🥋", 3, "", { train: 0.35, aura: 0.03 }],
  ["cook", "料理上手", "🍲", 1, "", { rest: 1, heal: 0.02 }], ["treasure", "宝の匂い", "💎", 2, "beast slime", { gold: 0.15, mine: 0.15 }],
  ["quicklearner", "のみこみが早い", "🧠", 2, "", { xp: 0.25, train: 0.15 }], ["loyal", "忠義", "🫡", 2, "", { lordAtk: 0.06, guard: 0.05 }],
  // ---- 対勇者 ----
  ["warriorbane", "戦士殺し", "🪓", 2, "", { vs_warrior: 0.3 }], ["knightfear", "騎士おびえさせ", "😨", 2, "undead", { vs_knight: 0.2, fear: 0.03 }],
  ["robberhate", "泥棒ぎらい", "🚫", 1, "", { vs_thief: 0.25, watch: 1 }],
].forEach(([id, name, icon, r, fam, fx]) => { if (SK11[id]) return; SKL11.push([id, name, icon, r, fam, fx]); SK11[id] = { id, name, icon, r, fam: fam ? fam.split(" ") : [], fx }; SK11_IDS.push(id); });
