// ================= スキル100：買った時に決まる。配合で親から選んで受け継ぎ、1つ増える =================
// 効果は「部品」の組み合わせ。数字は★1あたり（[基本, ★ごと] の形もある）。★は魔物のLvで上がる（Lv10で★2、Lv20で★3）
const SKP11 = {   // 部品の説明（★ぶんの値 v を受けとる）
  atk: v => `攻撃+${pc(v)}`, hp: v => `体力+${pc(v)}`, def: v => `受けるダメージ-${pc(v)}`, first: v => `最初の一撃+${pc(v)}`,
  crit: v => `${pc(v)}で会心（2倍）`, dodge: v => `${pc(v)}で攻撃をかわす`, counter: v => `受けたダメージの${pc(v)}を返す`, thorn: v => `殴られると${Math.round(v)}の反撃`,
  berserk: v => `体力が半分を切ると攻撃+${pc(v)}`, regen: v => `毎ターン体力${pc(v)}回復`, heal: v => `部屋の仲間を毎ターン${pc(v)}回復`,
  poison: v => `部屋の勇者に毎ターン${Math.round(v)}の毒`, bleed: v => `斬った勇者を出血させる（毎ターン${Math.round(v)}）`, stun: v => `${pc(v)}で勇者を足止め`,
  fear: v => `${pc(v)}で勇者が逃げ出す`, drain: v => `与えたダメージの${pc(v)}を吸う`, revive: v => `倒れても${Math.max(1, Math.floor(v))}回起き上がる`,
  hex: v => `部屋の勇者の攻撃-${pc(v)}`, acid: v => `部屋の勇者が受けるダメージ+${pc(v)}`, aoe: v => `部屋の勇者全員を攻撃（威力${pc(v)}）`,
  guard: v => `先に狙われ、受けるダメージ-${pc(v)}`, trap: v => `部屋の手前の通路に罠（強さ${Math.round(v)}）`, shot: v => `通路の勇者を撃つ（威力${pc(v)}）`,
  ambush: v => `勇者が入ってきた瞬間の一撃+${pc(v)}`, killHeal: v => `勇者を倒すと体力${pc(v)}回復`, killAtk: v => `倒すたびに攻撃+${pc(v)}`,
  aura: v => `部屋の仲間の攻撃+${pc(v)}`, wall: v => `部屋の仲間の受けるダメージ-${pc(v)}`, night: v => `夜の襲撃で攻撃+${pc(v)}`, day: v => `昼の襲撃で攻撃+${pc(v)}`,
  hot: v => `熱い層で攻撃+${pc(v)}`, cold: v => `冷たい層で攻撃+${pc(v)}`, wet: v => `湿った層で攻撃+${pc(v)}`, dark: v => `暗い層で攻撃+${pc(v)}`, light: v => `明るい層で攻撃+${pc(v)}`,
  deep: v => `深い層ほど攻撃+${pc(v)}／層`, side: v => `脇部屋にいると攻撃+${pc(v)}`, main: v => `本道にいると攻撃+${pc(v)}`,
  vs_warrior: v => `戦士に+${pc(v)}`, vs_thief: v => `盗賊に+${pc(v)}`, vs_priest: v => `僧侶に+${pc(v)}`, vs_mage: v => `魔法使いに+${pc(v)}`, vs_hunter: v => `狩人に+${pc(v)}`, vs_knight: v => `聖騎士に+${pc(v)}`,
  antiHoly: v => `聖光のダメージ-${pc(v)}`, antiFire: v => `火のダメージ-${pc(v)}`, mud: v => `手前の通路が${Math.max(1, Math.floor(v))}ターン長くなる`,
  gold: v => `倒した勇者からDP+${pc(v)}`, mine: v => `掘るDP+${pc(v)}`, train: v => `訓練の経験+${pc(v)}`, watch: v => `見張り+${Math.round(v)}`, rest: v => `寝床で休むと${Math.max(1, Math.floor(v))}日早く治る`,
  xp: v => `戦いの経験+${pc(v)}`, lure: v => `勇者を行き止まりへ迷わせやすい（+${pc(v)}）`, lordAtk: v => `主の間の主の攻撃+${pc(v)}`, rescue: v => `夜の襲撃で、となりの本道の戦いへ通路を歩いて駆けつける`, roam: v => `となりの部屋の戦いへ駆けつける（昼でも）`,
};
const pc = v => Math.round(v * 100) + "%";
// [id, 名前, アイコン, 珍しさ1〜3, 得意な一族（空なら誰でも）, 効果]
const SKL11 = [
  // ---- 剣と力 ----
  ["sword", "剣術", "🗡", 1, "", { atk: 0.1 }], ["might", "怪力", "💪", 1, "beast matter", { atk: 0.06, stun: 0.06, mine: 0.15 }],
  ["fang", "牙", "🦷", 1, "beast", { atk: 0.08, bleed: 2 }], ["claw", "鉤爪", "🐾", 1, "beast undead", { crit: 0.08 }],
  ["quick", "先制", "⚡", 1, "beast", { first: [0.2, 0.2] }], ["rush", "突進", "🐗", 1, "beast", { first: [0.3, 0.15], stun: 0.04 }],
  ["frenzy", "狂乱", "😡", 2, "beast demon", { berserk: 0.25 }], ["twin", "二刀", "⚔️", 2, "", { atk: 0.05, crit: 0.06 }],
  ["heavy", "重撃", "🔨", 2, "matter", { atk: 0.12, first: 0.1 }], ["execute", "とどめ", "☠️", 2, "", { killAtk: 0.06 }],
  ["bloodlust", "血に飢える", "🩸", 2, "beast undead", { killHeal: 0.15, killAtk: 0.03 }], ["cleave", "なぎ払い", "🌀", 3, "", { aoe: [0.3, 0.1] }],
  ["giantslayer", "巨人殺し", "🪓", 3, "", { vs_warrior: 0.2, vs_knight: 0.2 }], ["assassin", "暗殺", "🔪", 3, "demon", { crit: 0.12, ambush: 0.2 }],
  // ---- 守り ----
  ["guard", "かばう", "🛡", 1, "matter slime", { guard: 0.08 }], ["hide", "硬い皮", "🪨", 1, "beast matter", { def: 0.06 }],
  ["thick", "分厚い体", "🥩", 1, "", { hp: 0.12 }], ["dodge", "身かわし", "💨", 1, "beast demon", { dodge: 0.07 }],
  ["thorns", "棘の体", "🌵", 2, "nature matter", { thorn: 6 }], ["counter", "反撃", "↩️", 2, "", { counter: 0.15 }],
  ["stoneskin", "石の肌", "🗿", 2, "matter", { def: 0.1, antiFire: 0.1 }], ["phalanx", "密集陣", "🧱", 2, "", { wall: 0.05 }],
  ["undying", "不屈", "💀", 1, "undead", { revive: [1, 0.34] }], ["lastword", "道連れ", "💣", 2, "undead", { counter: 0.25, def: 0.03 }],
  ["holyward", "聖なる守り避け", "🌘", 2, "undead demon", { antiHoly: 0.2 }], ["fireward", "耐火", "🧯", 1, "dragon nature", { antiFire: 0.25 }],
  ["giantbody", "巨体", "🦣", 3, "", { hp: 0.2, def: 0.05 }], ["bastion", "城塞", "🏰", 3, "matter", { guard: 0.1, wall: 0.06 }],
  // ---- 魔法 ----
  ["fire", "火魔法", "🔥", 1, "dragon demon", { aoe: [0.45, 0.1] }], ["dark", "闇魔法", "🌑", 1, "undead demon", { hex: 0.08 }],
  ["ice", "氷魔法", "❄️", 2, "", { aoe: [0.3, 0.08], stun: 0.05 }], ["thunder", "雷魔法", "⚡️", 2, "", { crit: 0.1, aoe: [0.2, 0.08] }],
  ["curse", "呪い", "🧿", 1, "undead", { hex: 0.06, fear: 0.03 }], ["drain", "吸血", "🩸", 1, "undead beast", { drain: 0.15 }],
  ["soulsuck", "魂喰らい", "👻", 3, "undead", { drain: 0.12, killHeal: 0.2 }], ["fear", "恐怖", "😱", 1, "undead", { fear: 0.05 }],
  ["madness", "狂気の囁き", "🌀", 2, "demon", { fear: 0.04, hex: 0.05 }], ["inferno", "業火", "🌋", 3, "dragon demon", { aoe: [0.6, 0.12] }],
  ["blizzard", "吹雪", "🌨", 3, "", { aoe: [0.35, 0.1], stun: 0.08 }], ["deathgaze", "死の視線", "💀", 3, "undead demon", { fear: 0.06, crit: 0.08 }],
  ["mend", "癒やし", "💚", 1, "slime nature", { heal: 0.03 }], ["regen", "再生", "♻️", 1, "slime nature", { regen: [0.01, 0.02] }],
  ["blessdark", "闇の祝福", "🕯", 2, "undead demon", { aura: 0.05 }], ["hymn", "鼓舞", "📯", 2, "", { aura: 0.04, wall: 0.03 }],
  // ---- 毒・状態 ----
  ["poison", "毒", "☠️", 1, "nature", { poison: 3 }], ["spores", "胞子", "🍄", 1, "nature", { poison: 2, stun: 0.04 }],
  ["venomfang", "毒牙", "🐍", 2, "beast nature", { bleed: 4 }], ["web", "糸", "🕸", 1, "nature", { stun: 0.1 }],
  ["acid", "溶解", "🧪", 1, "slime", { acid: 0.1 }], ["rot", "腐敗", "🦠", 2, "slime undead", { acid: 0.06, poison: 2 }],
  ["paralyze", "しびれ針", "📌", 2, "nature", { stun: 0.08, bleed: 1 }], ["plague", "疫病", "🐀", 3, "nature undead", { poison: 5, acid: 0.06 }],
  // ---- 通路と罠 ----
  ["trap", "罠作り", "🪤", 1, "beast", { trap: 1 }], ["spikes", "トゲ地獄", "⚙️", 2, "", { trap: 1.5 }],
  ["sling", "投石", "🪨", 1, "beast", { shot: [0.5, 0.15] }], ["eye", "遠視", "🔭", 1, "demon", { shot: [0.6, 0.1], ambush: 0.1, watch: 1 }],
  ["archer", "狙撃", "🎯", 2, "", { shot: [0.6, 0.15], crit: 0.05 }], ["mud", "泥沼", "🟫", 1, "slime nature", { mud: 1 }],
  ["maze", "迷わせ", "🌫", 2, "demon undead", { lure: 0.15 }], ["ambush", "待ち伏せ", "🥷", 1, "beast demon", { ambush: 0.3 }],
  ["mimic", "擬態", "📦", 1, "matter", { first: [0.5, 0.5] }], ["shadowstep", "影渡り", "🌑", 3, "demon", { ambush: 0.4, dodge: 0.06 }],
  ["boulder", "落石", "🪨", 3, "matter", { trap: 2, stun: 0.05 }], ["corridorking", "通路の主", "🚇", 3, "", { shot: [0.8, 0.15], mud: 1 }],
  // ---- 地形・時間 ----
  ["nightborn", "夜の子", "🌙", 1, "undead beast", { night: 0.1 }], ["sunwalker", "昼歩き", "☀️", 1, "", { day: 0.15 }],
      ["abyss", "深淵", "🕳", 2, "", { deep: 0.04 }],
  ["sidekeeper", "部屋の番人", "🚪", 1, "", { first: 0.15, def: 0.03 }], ["vanguard", "本道の先鋒", "🚩", 1, "", { main: 0.1, first: 0.1 }],
  // ---- 対勇者 ----
  ["priestbane", "聖職者狩り", "✝️", 2, "undead demon", { vs_priest: 0.3 }], ["magebane", "魔術師狩り", "📕", 2, "", { vs_mage: 0.3 }],
  ["thiefbane", "盗人狩り", "💰", 1, "", { vs_thief: 0.3 }], ["hunterbane", "狩人狩り", "🏹", 2, "beast", { vs_hunter: 0.3 }],
  ["knightbane", "騎士殺し", "🛡", 3, "", { vs_knight: 0.3, vs_warrior: 0.1 }], ["bully", "弱い者いじめ", "😈", 1, "demon", { vs_mage: 0.15, vs_priest: 0.15 }],
  // ---- 仕事 ----
  ["dig", "掘削", "⛏", 1, "beast matter", { mine: 0.25 }], ["gemnose", "宝石の鼻", "👃", 2, "beast slime", { mine: 0.4 }],
  ["diligent", "働き者", "🐜", 1, "", { mine: 0.1, train: 0.1 }], ["student", "学び上手", "📚", 1, "", { train: 0.3 }],
  ["veteran", "古強者", "🎖", 2, "", { xp: 0.3, atk: 0.04 }], ["lookout", "物見", "👀", 1, "", { watch: 1 }],
  ["sleeper", "寝つきがいい", "😴", 1, "", { rest: 1 }], ["greed", "強欲", "🤑", 2, "matter demon", { gold: 0.2 }],
  ["scavenger", "死体あさり", "🦴", 1, "undead beast", { gold: 0.1, killHeal: 0.1 }], ["tutor", "教え上手", "🧑‍🏫", 2, "", { train: 0.2, aura: 0.03 }],
  // ---- 主とともに ----
  ["royalguard", "近衛", "👑", 2, "", { lordAtk: 0.08, guard: 0.05 }], ["zealot", "狂信", "🛐", 2, "demon undead", { berserk: 0.2, revive: [0, 0.34] }],
  ["martyr", "身代わり", "🕊", 3, "", { guard: 0.12, wall: 0.04 }], ["warlord", "軍団長", "🎺", 3, "", { aura: 0.07 }],
  // ---- その他 ----
  ["lucky", "強運", "🍀", 1, "", { crit: 0.05, dodge: 0.03 }], ["glutton", "大食い", "🍖", 1, "beast slime", { killHeal: 0.2 }],
  ["coward", "臆病", "🐭", 1, "", { dodge: 0.1 }], ["stubborn", "頑固", "🪨", 1, "matter", { def: 0.05, hp: 0.05 }],
  ["showoff", "目立ちたがり", "✨", 1, "", { guard: 0.05, atk: 0.04 }], ["loner", "一匹狼", "🐺", 2, "beast", { atk: 0.15, aura: -0.02 }],
  ["rescue", "駆けつけ", "🏃", 1, "beast", { rescue: 1 }], ["guardian", "見回り", "🔦", 2, "", { roam: 1, atk: 0.04 }],
  ["prankster", "いたずら", "🃏", 1, "demon", { stun: 0.05, mud: 1 }], ["miser", "けち", "🪙", 1, "", { gold: 0.15 }],
];
const SK11 = {}; SKL11.forEach(([id, name, icon, r, fam, fx]) => { SK11[id] = { id, name, icon, r, fam: fam ? fam.split(" ") : [], fx }; });
const SK11_IDS = Object.keys(SK11);
// ★ごとの効果の値
function skVal11(fx, k, L) { const v = fx[k]; return Array.isArray(v) ? v[0] + v[1] * L : v * L; }
function skFx11(id, L) { const D = SK11[id]; if (!D) return {}; const o = {}; Object.keys(D.fx).forEach(k => { o[k] = skVal11(D.fx, k, L); }); return o; }
function skText11(id, L) { const o = skFx11(id, L); return Object.entries(o).filter(([k, v]) => v > 0 && SKP11[k]).map(([k, v]) => SKP11[k](v)).join("・"); }
// 買うときに決まるスキル：生まれつき1つ＋（★2なら2つ、★1なら1つ）ランダム。一族に合うものが出やすい
function rollSkills11(sp, rnd = Math.random) {
  const D = MON[sp], out = {}, inn = INNATE10[sp]; if (inn && SK11[inn]) out[inn] = 1;
  const n = (D.star || 1) >= 2 ? 2 : 1;
  for (let k = 0; k < n; k++) { const id = pickSkill11(D.fam, out, rnd); if (id) out[id] = 1; }
  return out;
}
function pickSkill11(fam, have, rnd = Math.random) {
  let tot = 0; const w = SK11_IDS.map(id => { if (have[id]) return 0; const D = SK11[id]; let x = D.r === 1 ? 6 : D.r === 2 ? 2.5 : 0.8; if (D.fam.length) x *= D.fam.includes(fam) ? 2.5 : 0.35; tot += x; return x; });
  let r = rnd() * tot; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return SK11_IDS[i]; }
  return null;
}
// 壁の向こうは撃てない：弓役は「自分の部屋につながる通路」の勇者だけを撃つ
ROLES.bow.text = "自分の部屋につながる通路を歩く勇者を撃てる（壁の向こうは撃てない）";
ROLES.rove.text = "つながった部屋の戦いへ、通路を通って向かう";
FX_TEXT.reach = v => `通路の勇者を撃つ力+${Math.round(20 * v)}%`;
