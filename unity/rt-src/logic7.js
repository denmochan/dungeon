// ===== 試作7 ロジック（試作5の夜の戦いをそのまま使い、層・部屋の相性を足す） =====
// 層ごとに環境（湿・暗・冷・熱・光）がある。魔物には好きな環境・苦手な環境がある（ヒントとして見える）。
// 魔物どうしの相性（仲良し・ふつう・犬猿）は、同じ部屋で一晩すごすまで分からない。
// 仲良し → 絆がたまって卵が生まれる・夜に連携。犬猿 → ケンカで弱る・続くと片方が出ていく。

const SAVE7 = "chika-proto7-v1";
const ROW7 = 3;   // 1層に置ける部屋（主の間を含む）

const TAG7 = { 湿: "💧", 暗: "🌑", 冷: "❄️", 熱: "🔥", 光: "✨" };
const THEME7 = {
  soil:    { name: "土の洞",     tags: [],           col: "#5a4430", deep: "#3b2a1e" },
  damp:    { name: "湿った洞窟", tags: ["湿"],       col: "#2c5048", deep: "#1c3330" },
  tomb:    { name: "墓所",       tags: ["暗", "冷"], col: "#3c3c52", deep: "#24243a" },
  lava:    { name: "溶岩層",     tags: ["熱"],       col: "#7a3016", deep: "#43180c" },
  fungal:  { name: "菌の森",     tags: ["湿", "暗"], col: "#3e4c26", deep: "#263016" },
  crystal: { name: "水晶窟",     tags: ["光", "冷"], col: "#2e5a70", deep: "#1a3648" },
};
const THEME7_IDS = Object.keys(THEME7);

// 好きな環境・苦手な環境（基本12種）。配合種は親から受けつぐ
const PREF7 = {
  slime: { like: ["湿"], dis: ["熱"] }, goblin: { like: ["暗"], dis: ["光"] }, bat: { like: ["暗"], dis: ["光"] },
  skeleton: { like: ["冷"], dis: ["熱"] }, myconid: { like: ["湿"], dis: ["光"] }, rat: { like: ["暗"], dis: ["冷"] },
  orc: { like: ["熱"], dis: ["冷"] }, wolf: { like: ["冷"], dis: ["湿"] }, spider: { like: ["暗"], dis: ["熱"] },
  ghost: { like: ["冷"], dis: ["光"] }, mimic: { like: ["光"], dis: ["湿"] }, salamander: { like: ["熱"], dis: ["湿"] },
};
function prefOf(sp) {
  if (PREF7[sp]) return PREF7[sp];
  const D = MON[sp]; if (!D.parents) return { like: [], dis: [] };
  const a = prefOf(D.parents[0]), b = prefOf(D.parents[1]);
  let like = [...new Set(a.like.concat(b.like))], dis = [...new Set(a.dis.concat(b.dis))];
  const both = like.filter(t => dis.includes(t)); like = like.filter(t => !both.includes(t)); dis = dis.filter(t => !both.includes(t));
  return (PREF7[sp] = { like, dis });
}
let prefText = sp => { const p = prefOf(sp); return [p.like.length ? "好き " + p.like.map(t => TAG7[t] + t).join("") : "", p.dis.length ? "苦手 " + p.dis.map(t => TAG7[t] + t).join("") : ""].filter(Boolean).join("・") || "どこでも平気"; };

// 相性（種族どうし）
const FRIEND7 = COMBOS.map(c => [c.a, c.b]).concat([["wolfrider", "salamander"], ["lich", "vampire"]]);
const FOE7 = [["salamander", "slime"], ["salamander", "myconid"], ["salamander", "spider"], ["wolf", "rat"], ["mimic", "rat"],
  ["mimic", "goblin"], ["bat", "spider"], ["wolf", "skeleton"], ["orc", "ghost"], ["mimic", "myconid"]];
const FOE_WHY = { "salamander|slime": "蒸発させられる", "myconid|salamander": "焦げる", "salamander|spider": "巣が燃える", "rat|wolf": "食われかける",
  "mimic|rat": "宝をかじられる", "goblin|mimic": "中身を盗もうとする", "bat|spider": "巣にひっかかる", "skeleton|wolf": "骨をかじられる",
  "ghost|orc": "オークがおびえて暴れる", "mimic|myconid": "箱にカビが生える" };
const pairKey = (a, b) => [a, b].sort().join("|");
const hasPair = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
function relOf(a, b) {
  if (a === b) return "normal";
  if (hasPair(FOE7, a, b)) return "foe";
  if (hasPair(FRIEND7, a, b)) return "friend";
  // 配合種は親の相性を受けつぐ（犬猿が優先）
  const pa = MON[a].parents || [], pb = MON[b].parents || [];
  const rs = pa.map(p => relOf(p, b)).concat(pb.map(p => relOf(a, p)));
  if (rs.includes("foe")) return "foe";
  if (rs.includes("friend")) return "friend";
  return "normal";
}
const REL7 = { friend: { icon: "💕", name: "仲良し" }, foe: { icon: "⚡", name: "犬猿" }, normal: { icon: "・", name: "ふつう" } };

// ===== 部屋づくり：役割（プレイヤーが決める）・家具（置く）・暮らし（魔物が勝手に）・巣と痕跡（勝手に育つ） =====
const ROOMROLE7 = {
  none:  { name: "ふつう",   icon: "🏠", text: "特になし" },
  bed:   { name: "寝床",     icon: "💤", text: "この層で倒れた子は休まずに戻れる" },
  train: { name: "訓練場",   icon: "⚔️", text: "経験値×1.5でレベルが上がりやすい・疲れて機嫌-1" },
  food:  { name: "食料庫",   icon: "🍖", text: "毎朝 DP+この層の魔物×6" },
  watch: { name: "見張り場", icon: "👁️", text: "夜の攻撃+15%" },
};
const ROOMROLE7_IDS = Object.keys(ROOMROLE7);
// 家具：環境タグを足す／特定の種族が喜ぶ／役割を強める
const FURN7 = {
  torch:   { name: "松明",   icon: "🔥", tags: ["熱", "光"], price: 60, text: "明るく暖かくなる" },
  water:   { name: "水がめ", icon: "💧", tags: ["湿"],       price: 50, text: "じめっとする" },
  curtain: { name: "黒い幕", icon: "🌑", tags: ["暗"],       price: 50, text: "真っ暗になる" },
  ice:     { name: "氷の塊", icon: "🧊", tags: ["冷"],       price: 50, text: "ひんやりする" },
  moss:    { name: "光る苔", icon: "🌿", tags: ["光", "湿"], price: 70, text: "ぼんやり光ってしめっぽい" },
  bones:   { name: "骨の山", icon: "🦴", tags: [], fav: ["skeleton", "wolf", "rat"], price: 60, text: "骨好き（骸骨・狼・ネズミ）が喜ぶ" },
  hoard:   { name: "宝の山", icon: "💰", tags: [], fav: ["mimic", "goblin"], price: 90, text: "毎朝 DP+5・宝好きが喜ぶ", dp: 5 },
  straw:   { name: "わら床", icon: "🛌", tags: [], role: "bed", price: 60, text: "寝床なら 住人の機嫌+1" },
  dummy:   { name: "木人形", icon: "🪵", tags: [], role: "train", price: 60, text: "訓練場なら 経験値さらに+25%" },
  pot:     { name: "大鍋",   icon: "🍲", tags: [], role: "food", price: 60, text: "食料庫なら DPが倍" },
};
const FURN7_IDS = Object.keys(FURN7);
// 痕跡：同じ種族が3晩住むと勝手に残る。環境が変わる（ほかの住人の機嫌も変わる）
const MARK7 = {
  slime:      { name: "ぬめった床",   icon: "🫧", tags: ["湿"] },
  salamander: { name: "焦げた壁",     icon: "♨️", tags: ["熱"] },
  spider:     { name: "蜘蛛の巣",     icon: "🕸️", tags: ["暗"] },
  myconid:    { name: "キノコの絨毯", icon: "🍄", tags: ["湿"] },
  ghost:      { name: "冷たい気配",   icon: "🌫️", tags: ["冷"] },
  skeleton:   { name: "散らばった骨", icon: "🦴", tags: [], fav: ["skeleton", "wolf", "rat"] },
  orc:        { name: "食べ散らかし", icon: "🍗", tags: [], fav: ["rat", "goblin"] },
  bat:        { name: "天井のふん",   icon: "🦇", tags: ["暗"] },
  mimic:      { name: "こぼれた金貨", icon: "🪙", tags: ["光"], fav: ["goblin"] },
  rat:        { name: "かじった穴",   icon: "🕳️", tags: ["暗"] },
  wolf:       { name: "毛の寝わら",   icon: "🐾", tags: [], fav: ["wolf"] },
  goblin:     { name: "がらくた",     icon: "⚙️", tags: [], fav: ["goblin", "rat"] },
};
const MARK_MAX = 2, MARK_NIGHTS = 3, CLEAN_COST = 20;
// 部屋の特徴：掘ったときにランダムで1つ。見た目と効果がある
const TRAIT7 = {
  lake:    { name: "地底湖",     icon: "🌊", tags: [], text: "毎朝 住人ひとりにつきDP+5" },
  spring:  { name: "温泉",       icon: "♨️", tags: [], text: "どの役割でも倒れた子が休まずに戻れる" },
  ore:     { name: "鉱脈",       icon: "⛏️", tags: [], text: "掘る・漁ると見つかりやすい（×2）" },
  altar:   { name: "古い祭壇",   icon: "🕯️", tags: [], text: "ここの魔物を配合すると子が+1強い" },
  cavern:  { name: "高い天井",   icon: "🏔️", tags: [], text: "この層の守り+1体" },
  pillars: { name: "崩れた柱",   icon: "🏛️", tags: [], text: "夜の体力+15%" },
  vent:    { name: "風穴",       icon: "🌬️", tags: [], text: "ここの魔物は経験値+25%" },
  crystal: { name: "水晶だまり", icon: "💎", tags: [], text: "毎朝 DP+15" },
  narrow:  { name: "狭い横穴",   icon: "🕳️", tags: [], text: "この層の守り-1体・ここの魔物は攻撃+15%" },
};
const TRAIT7_IDS = Object.keys(TRAIT7);
const randTrait = (rnd = Math.random, safe = false) => { const pool = TRAIT7_IDS.filter(k => !safe || (k !== "narrow" && k !== "cavern")); return pool[Math.floor(rnd() * pool.length)]; };
const traitOf = r => r && r.trait && TRAIT7[r.trait];
// 巣：住んだ晩の数でたまる
const NEST7 = [{ at: 0, name: "掘りたて" }, { at: 4, name: "住みか" }, { at: 12, name: "巣" }, { at: 26, name: "根城" }];
const nestLv = r => { let l = 0; NEST7.forEach((n, k) => { if ((r.nest || 0) >= n.at) l = k; }); return l; };
const furnSlots = r => 2;
let capOfSlot7 = (S, i) => { const r = S.path[i]; if (r.kind !== "den") return capOfSlot(S, i); return Math.max(1, capOfSlot(S, i) + (r.trait === "cavern" ? 1 : 0) - (r.trait === "narrow" ? 1 : 0)); };
// 暮らし：種族ごとの癖（配合種は親から）
const ACT7 = {
  sleep:   { name: "寝る",   icon: "💤" }, dig: { name: "掘る", icon: "⛏️" }, eat: { name: "食べる", icon: "🍖" },
  play:    { name: "遊ぶ",   icon: "🎵" }, train: { name: "鍛える", icon: "💪" }, watch: { name: "見張る", icon: "👁️" },
  collect: { name: "漁る",   icon: "🔍" },
};
const HAB7 = {
  slime: ["sleep", "eat"], goblin: ["dig", "collect"], bat: ["sleep", "play"], skeleton: ["watch", "train"],
  myconid: ["sleep", "eat"], rat: ["dig", "collect"], orc: ["eat", "train"], wolf: ["watch", "play"],
  spider: ["sleep", "collect"], ghost: ["play", "watch"], mimic: ["sleep", "collect"], salamander: ["sleep", "train"],
};
function habOf(sp) { if (HAB7[sp]) return HAB7[sp]; const D = MON[sp]; if (!D.parents) return ["sleep", "play"]; return (HAB7[sp] = [habOf(D.parents[0])[0], habOf(D.parents[1])[0]]); }
function markOf(sp) { if (MARK7[sp]) return sp; const D = MON[sp]; if (!D.parents) return null; return markOf(D.parents[0]) || markOf(D.parents[1]); }
const ROLE_ACT = { bed: "sleep", train: "train", food: "eat", watch: "watch" };
function ensureRoom7(S) {
  S.items = S.items || {}; S.act = S.act || {}; S.fshop = S.fshop || null;
  S.floors.forEach((F, f) => { if (f > 0 && F.theme === "soil") { const r = S.path.find(x => (x.f || 0) === f && x.theme && x.theme !== "soil"); if (r) F.theme = r.theme; } });
  S7 = S;
  S.path.forEach((r, i) => { if (r.kind === "den") { if (!r.fac) r.fac = i === 0 ? "gate" : "mine"; r.role = r.fac === "bed" ? "bed" : "none"; r.furn = []; r.marks = []; r.nest = r.nest || 0; r.stay = r.stay || {};
    if (!r.trait) r.trait = i === 0 ? "entrance" : randTrait(Math.random, residents5(S, i).length > 1); } });
  if (!S.fshop || S.fshop.night !== S.night) fshop7(S);
}
function fshop7(S, rnd = Math.random) {
  const pool = FURN7_IDS.filter(k => FURN7[k].fav || FURN7[k].role || FURN7[k].dp), list = [];
  while (list.length < 3) { const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; list.push({ id: k, sold: false }); }
  S.fshop = { night: S.night, list };
}
function buyFurn7(S, k) { const o = S.fshop.list[k]; if (!o || o.sold || S.dp < FURN7[o.id].price) return false; S.dp -= FURN7[o.id].price; o.sold = true; S.items[o.id] = (S.items[o.id] || 0) + 1; return true; }
function placeFurn7(S, i, id) { const r = S.path[i]; if (!r || r.kind !== "den" || !(S.items[id] > 0) || r.furn.length >= furnSlots(r)) return false; S.items[id]--; r.furn.push(id); return true; }
function takeFurn7(S, i, k) { const r = S.path[i]; const id = r.furn.splice(k, 1)[0]; if (!id) return false; S.items[id] = (S.items[id] || 0) + 1; return true; }
function cleanMark7(S, i, k) { const r = S.path[i]; if (!r.marks[k] || S.dp < CLEAN_COST) return false; S.dp -= CLEAN_COST; r.marks.splice(k, 1); return true; }
function setRole7(S, i, role) { const r = S.path[i]; if (!r || r.kind !== "den" || !ROOMROLE7[role]) return false; r.role = role; return true; }
function moveMon7(S, id, i) {
  const m = S.mons.find(o => o.id === id); if (!m) return false;
  if (i == null || m.home === i) return moveMon5(S, id, i);
  const res = residents5(S, i);
  if (res.length >= capOfSlot7(S, i)) { if (!res.length) return false; res[res.length - 1].home = m.home; }
  m.home = i; return true;
}
// ================= 層ごとの守り =================
// 1つの層に置ける魔物は4体まで（高い天井の部屋で+1、狭い横穴で-1）。層の中のどの部屋にいるかは自動
const FLOOR_CAP7 = 4;
const densOn7 = (S, f) => S.path.map((r, i) => i).filter(i => S.path[i].kind === "den" && floorOf(S, i) === f);
const floorCap7 = (S, f) => Math.max(2, FLOOR_CAP7 + densOn7(S, f).filter(i => S.path[i].trait === "cavern").length - densOn7(S, f).filter(i => S.path[i].trait === "narrow").length);
const floorMons7 = (S, f) => S.mons.filter(m => m.home != null && S.path[m.home] && S.path[m.home].kind === "den" && floorOf(S, m.home) === f);
const monFloor7 = m => m.home == null || !S7 || !S7.path[m.home] ? null : floorOf(S7, m.home);
let S7 = null;
// 主の加護：奥の層ほど強い。奥で倒した勇者ほどDPを多く持っている
const DEPTH_BUFF7 = 0.15, DEPTH_DP7 = 0.3;
/* 11/29 エージェントM：コストの決まり（src30/cost31 の COST_ON31）が入っているときは +8%/層（本人「弱める」）。深い層ほど大物が置けるので、加護と二重に強くなっていた */
const depthBuff7 = () => (typeof COST_ON31 !== "undefined" && COST_ON31) ? 0.08 : DEPTH_BUFF7;
function assignFloor7(S, m, f) {
  if (f == null) { m.home = null; return true; }
  const here = m.home != null && S.path[m.home] && floorOf(S, m.home) === f && S.path[m.home].kind === "den";
  if (here) return true;
  if (floorMons7(S, f).length >= floorCap7(S, f)) return false;
  const dens = densOn7(S, f); if (!dens.length) return false;
  dens.sort((a, b) => residents5(S, a).length - residents5(S, b).length || a - b);
  m.home = dens[0]; return true;
}
// 層の役割（その層の部屋ぜんぶ）
function setFloorRole7(S, f, role) { if (!ROOMROLE7[role]) return false; S.floors[f].role = role; densOn7(S, f).forEach(i => { S.path[i].role = role; }); return true; }
const floorRole7 = (S, f) => S.floors[f].role || "none";
// 買った子が入る層：機嫌がいちばんいい層（同じなら手前）
function bestFloor7(S, sp) {
  let best = null, bv = -9;
  S.floors.forEach((F, f) => { if (!densOn7(S, f).length || floorMons7(S, f).length >= floorCap7(S, f)) return; const v = moodTheme7(sp, F.theme); if (v > bv) { bv = v; best = f; } });
  return best;
}
// 環境（地形）に対する機嫌
const moodTheme7 = (sp, th) => { const p = prefOf(sp), t = THEME7[th].tags; return Math.max(-2, Math.min(3, p.like.filter(x => t.includes(x)).length - p.dis.filter(x => t.includes(x)).length)); };
// 空いている部屋のうち、いちばん機嫌がよくなる部屋（同じなら手前）
function bestRoom7(S, sp) {
  let best = null, bv = -9;
  S.path.forEach((r, i) => { if (r.kind !== "den" || residents5(S, i).length >= capOfSlot7(S, i)) return; const v = moodAt(S, sp, i); if (v > bv) { bv = v; best = i; } });
  return best;
}
// 2体の住む部屋を入れ替える
function swapMon7(S, a, b) {
  const A = S.mons.find(o => o.id === a), B = S.mons.find(o => o.id === b);
  if (!A || !B || A === B || A.home === B.home) return false;
  const t = A.home; A.home = B.home; B.home = t; return true;
}
// 部屋の中にあるもの（家具＋痕跡）
const roomThings = r => (r.furn || []).map(k => FURN7[k]).concat((r.marks || []).map(k => MARK7[k]));
const favOf = (sp, things) => things.some(t => t.fav && (t.fav.includes(sp) || (MON[sp].parents || []).some(p => t.fav.includes(p))));

// ---------- 新しいゲーム ----------
function newRun7(rnd = Math.random) {
  const S = newRun5(rnd);
  S.v = 1; S.floors = [{ theme: "soil" }];
  S.path = [{ kind: "den", f: 0, traps: [] }, { kind: "den", f: 0, traps: [] }, { kind: "lord", f: 0, traps: [] }];
  S.mons = []; S.dex = [];
  [["slime", 0], ["goblin", 0], ["skeleton", 1]].forEach(([sp, h]) => { const m = newMon5(sp, 1, 0, rnd); m.home = h; S.mons.push(m); S.dex.push(sp); });
  S.bond = {}; S.known = {}; S.roomLog = []; S.report = null; S.sulk = {};
  shop5(S, rnd);
  ensureRoom7(S);
  return S;
}
const floorOf = (S, i) => S.path[i].f || 0;
// 地形は部屋ごと（古いセーブは層の地形を引き継ぐ）
const themeOf7 = (S, i) => (S.floors[floorOf(S, i)] || {}).theme || "soil";
let floorTags = (S, i) => THEME7[themeOf7(S, i)].tags;
const tagsAt = (S, i) => floorTags(S, i).slice();   // 機嫌に効く環境は「層」だけ
// 機嫌の内訳（画面で「なぜその機嫌か」を見せる用）
function moodParts(S, sp, i) {
  const r = S.path[i], t = tagsAt(S, i), p = prefOf(sp);
  const o = { hit: p.like.filter(x => t.includes(x)), miss: p.like.filter(x => !t.includes(x)), bad: p.dis.filter(x => t.includes(x)), safe: p.dis.filter(x => !t.includes(x)),
    fav: r.kind === "den" && favOf(sp, roomThings(r)), role: r.role === "train" ? -1 : r.role === "bed" && (r.furn || []).includes("straw") ? 1 : 0 };
  o.total = Math.max(-2, Math.min(3, o.hit.length - o.bad.length + (o.fav ? 1 : 0) + o.role));
  return o;
}
// 部屋の環境がどこから来ているか
function envSources(S, i) {
  const r = S.path[i], T = THEME7[themeOf7(S, i)], out = [{ k: "層", name: T.name, tags: T.tags }];
  (r.furn || []).filter(x => FURN7[x].fav).forEach(x => out.push({ k: "家具", name: FURN7[x].name, tags: [], fav: FURN7[x].fav }));
  (r.marks || []).filter(x => MARK7[x].fav).forEach(x => out.push({ k: "痕跡", name: MARK7[x].name, tags: [], fav: MARK7[x].fav }));
  return out;
}
// 配合：仲良しの2体の絆が満ちたら、2体を合わせて1体の強い子にする（親は消える）
let altarOf7 = (S, a, b) => [a, b].some(m => m.home != null && S.path[m.home] && S.path[m.home].trait === "altar");
function mixPreview7(S, a, b) {
  const r = breedPreview5(S, a, b);
  if (r.sp && altarOf7(S, a, b)) r.plus = (r.plus || 0) + 1, r.altar = true;
  return r;
}
function mix7(S, idA, idB) {
  const a = S.mons.find(m => m.id === idA), b = S.mons.find(m => m.id === idB);
  if (!a || !b || !mixPreview7(S, a, b).ok) return null;
  const alt = altarOf7(S, a, b), r = breed5(S, idA, idB);
  if (r && alt) r.m.plus = (r.m.plus || 0) + 1;
  return r;
}
function moodOf(S, m) { return m.home == null || !S.path[m.home] ? 0 : moodAt(S, m.sp, m.home); }
function moodAt(S, sp, i) {
  const r = S.path[i], t = tagsAt(S, i), p = prefOf(sp), m = { sp };
  let v = p.like.filter(x => t.includes(x)).length - p.dis.filter(x => t.includes(x)).length;
  if (favOf(m.sp, roomThings(r))) v++;
  if (r.role === "train") v--;
  if (r.role === "bed" && (r.furn || []).includes("straw")) v++;
  return Math.max(-2, Math.min(3, v));
}
let MOOD_FACE = v => v > 0 ? "😊" : v < 0 ? "😣" : "😐";

// ---------- 掘る ----------
const lastFloor = S => S.floors.length - 1;
const slotsOn = (S, f) => S.path.filter(r => (r.f || 0) === f && r.side == null).length;
const needNewFloor = S => slotsOn(S, lastFloor(S)) >= ROW7;
const digCost7 = S => 120 + 80 * Math.max(0, S.path.length - 2) + (needNewFloor(S) ? 120 : 0);   // 大部屋の数で上がる
function digChoices7(S, rnd = Math.random) {
  if (S.digOpts && S.digOpts.n === S.path.length && S.digOpts.v === 4) return S.digOpts.list;
  const pool = THEME7_IDS.filter(k => k !== "soil" && k !== S.floors[lastFloor(S)].theme);
  const th = pool.slice(), list = [];
  while (list.length < 4 && th.length) list.push(th.splice(Math.floor(rnd() * th.length), 1)[0]);
  const tp = TRAIT7_IDS.slice(), traits = [];
  while (traits.length < 4) traits.push(tp.splice(Math.floor(rnd() * tp.length), 1)[0]);
  S.digOpts = { n: S.path.length, list, traits, v: 4 };
  return S.digOpts.list;
}
const digTraits7 = S => { digChoices7(S); return S.digOpts.traits; };
function dig7(S, theme, trait) {
  if (S.dp < digCost7(S) || S.path.length >= MAX_PATH) return false;
  const cost = digCost7(S), li = lordIdx(S), lf = lastFloor(S);
  if (needNewFloor(S)) {   // 下の層を掘る：新しい部屋と主の間がいっしょに新しい層へ
    if (!THEME7[theme]) return false;
    S.dp -= cost;
    S.floors.push({ theme });
    S.mons.forEach(m => { if (m.home === li) m.home = li + 1; });
    S.path.splice(li, 0, { kind: "den", f: lf + 1, theme, traps: [], role: "none", furn: [], marks: [], nest: 0, stay: {}, trait: TRAIT7[trait] ? trait : randTrait() });
    S.path[li + 1].f = lf + 1;
  } else {
    S.dp -= cost;
    S.mons.forEach(m => { if (m.home === li) m.home = li + 1; });
    S.path.splice(li, 0, { kind: "den", f: lf, theme, traps: [], role: "none", furn: [], marks: [], nest: 0, stay: {}, trait: TRAIT7[trait] ? trait : randTrait() });
  }
  S.digOpts = null;
  return true;
}

// 部屋の場所の入れ替え（入口と主の間は動かせない）。中身ごと入れ替わり、層の環境は場所に残る
const swappable7 = (S, i) => i > 0 && !!S.path[i] && S.path[i].kind === "den";
function swapRoom7(S, a, b) {
  if (a === b || !swappable7(S, a) || !swappable7(S, b)) return false;
  const A = S.path[a], B = S.path[b], fa = A.f, fb = B.f;
  S.path[a] = B; S.path[b] = A; B.f = fa; A.f = fb;
  S.mons.forEach(m => { if (m.home === a) m.home = b; else if (m.home === b) m.home = a; });
  return true;
}

// ---------- 夜：機嫌と相性を強さに反映 ----------
// 傷：夜に受けたダメージは次の夜まで残る。昼にいた部屋で回復量が決まる
const fullHeal7 = (S, i) => i != null && !!S.path[i] && (S.path[i].role === "bed" || S.path[i].trait === "spring");
// 休み：夜に倒れた魔物は次の夜を休む（寝床・温泉に住んでいれば休まずに戻る）。休み中は戦わない
const REST7 = 1;
const restLeft7 = (S, m) => !m.rest || fullHeal7(S, m.home) ? 0 : m.rest;
function startNight7(S, rnd = Math.random) {
  S.mons.forEach(m => { m.wound = 0; });
  S.mons.forEach(m => { if (m.rest && fullHeal7(S, m.home)) m.rest = 0; });   // 寝床・温泉でひと晩ぐっすり
  const off = S.mons.filter(m => m.rest && m.home != null); off.forEach(m => { m._h = m.home; m.home = null; });   // 休みの子は今夜いない
  const N = startNight5(S, rnd);
  off.forEach(m => { m.home = m._h; delete m._h; });
  N.mons.forEach(bm => {
    const m = bm.ref, mood = moodOf(S, m);
    let mul = Math.max(0.6, 1 + 0.15 * mood);
    let atk = mul, hp = mul * 1.4;   // 倒れると休むので、そのぶん魔物は打たれ強く
    const room = S.path[m.home] || {}, depth = floorOf(S, m.home);
    atk *= 1 + depthBuff7() * depth; hp *= 1 + depthBuff7() * depth;
    if (room.role === "watch") atk *= 1.15;
    if (room.trait === "pillars") hp *= 1.15;
    if (room.trait === "narrow") atk *= 1.15;
    if (S.act && S.act[m.id] === "watch") atk *= 1.05;
    bm.atk = Math.round(bm.atk * atk); bm.max = Math.round(bm.max * hp); bm.hp = bm.max; bm.mood = mood;
  });
  return N;
}
const XP_RATE7 = 0.5;   // レベルの上がる速さ（proto5の半分）
LV_GROW5 = 0.3;         // そのかわり1レベルの伸びを大きく（proto5は0.12）
function endNight7(S, N) {
  S.mons.forEach(m => { if (m.rest) m.rest = Math.max(0, m.rest - 1); });
  N.mons.forEach(bm => { if (bm.down) bm.ref.rest = REST7; });
  N.mons.forEach(bm => { const md = bm.mood || 0; const r = S.path[bm.ref.home] || {};
    let mul = md > 0 ? 1 + 0.4 * md : md < 0 ? 0.7 : 1;
    if (r.role === "train") mul *= 1.5;
    if (r.trait === "vent") mul *= 1.25;
    bm.xp = Math.round(bm.xp * mul * XP_RATE7); });
  const out = endNight5(S, N);
  S.sulk = {};
  out.room = morning7(S);
  S.report = { night: out.night, room: out.room };
  return out;
}

// ---------- 朝：部屋の中で起きること ----------
function morning7(S, rnd = Math.random) {
  ensureRoom7(S);
  const ev = [];
  const log = (i, kind, text, sps) => { const e = { night: S.night - 1, room: i, kind, text, sps }; ev.push(e); S.roomLog.push(e); };
  S.path.forEach((r, i) => {
    const res = residents5(S, i);
    res.forEach(m => { const md = moodOf(S, m);
      if (md < 0 && rnd() < 0.5) log(i, "bad", `${m.nick}は居心地が悪そう（${prefText(m.sp)}）`, [m.sp]);
      if (md > 0 && rnd() < 0.25) log(i, "good", `${m.nick}はこの部屋が気に入っている`, [m.sp]); });
  });
  life7(S, log, rnd);
  if (S.roomLog.length > 120) S.roomLog = S.roomLog.slice(-120);
  fshop7(S, rnd);
  return ev;
}

// ---------- 朝：暮らし・巣・痕跡 ----------
function life7(S, log, rnd = Math.random) {
  S.act = {};
  S.path.forEach((r, i) => {
    if (r.kind !== "den") return;
    const res = residents5(S, i);
    // ひとりずつ、今日なにをしているか
    res.forEach(m => {
      const ra = ROLE_ACT[r.role], hb = habOf(m.sp);
      const a = ra && rnd() < 0.55 ? ra : hb[Math.floor(rnd() * hb.length)];
      S.act[m.id] = a;
      const mates = res.filter(o => o !== m);
      if (a === "dig" || a === "collect") {
        const p = (a === "collect" ? 0.35 : 0.25) * (r.trait === "ore" ? 2 : 1);
        if (rnd() < p) {
          { const g = 10 + Math.floor(rnd() * 21); S.dp += g; log(i, "loot", `${m.nick}が魔石を${a === "dig" ? "掘り当てた" : "拾ってきた"}（+${g}）`, [m.sp]); }
        }
      } else if (a === "train") {
        m.exp += Math.max(1, Math.round(expNext5(m) * 0.12));
      } else if (a === "play" && mates.length) {
        const o = mates[Math.floor(rnd() * mates.length)];
        if (rnd() < 0.4) log(i, "warm", `${m.nick}と${o.nick}が遊んでいた`, [m.sp, o.sp]);
      }
    });
    // 部屋の稼ぎ
    if (r.role === "food" && res.length) { const g = 6 * res.length; S.dp += g; log(i, "food", `食料庫からDP+${g}`, []); }
    const hoard = (r.furn || []).filter(k => FURN7[k].dp).reduce((a, k) => a + FURN7[k].dp, 0);
    if (hoard) S.dp += hoard;
    if (r.trait === "crystal") S.dp += 15;
    if (r.trait === "lake") S.dp += 5 * res.length;
  });
}
if (typeof module !== "undefined") module.exports = {};
