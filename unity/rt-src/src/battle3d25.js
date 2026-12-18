// ================= 25：夜の戦いを3D洞窟で見せる =================
// 戦いの計算（stepNight5）はそのまま。誰が誰を何で叩いたかを記録して、3Dの洞窟の中で動きにする。
// 地図用の絵（帯）の1ワールド単位あたりの点の数（大きい子は縮めて焼いてあるので、その分を戻す）
const PPU25 = {"bat:0":[36,0],"bat:1":[34.691,0],"bat:2":[33.6,0],"berserker:0":[31.886,6],"berserker:1":[30.951,6],"berserker:2":[30.171,6],"bogtroll:0":[31.2,6],"bogtroll:1":[30.327,6],"bogtroll:2":[29.6,18],"bonedragon:0":[14.855,12],"bonedragon:1":[12.35,18],"bonedragon:2":[12.119,18],"bonewarden:0":[33.6,6],"bonewarden:1":[32.509,6],"bonewarden:2":[31.6,6],"chimera:0":[32.267,6],"chimera:1":[31.297,6],"chimera:2":[30.489,6],"count:0":[33.12,12],"count:1":[32.073,18],"count:2":[31.2,18],"dragon:0":[14.855,12],"dragon:1":[12.35,18],"dragon:2":[12.119,18],"elderdragon:0":[14.282,18],"elderdragon:1":[11.907,24],"elderdragon:2":[11.714,24],"emberskel:0":[36,6],"emberskel:1":[34.691,6],"emberskel:2":[33.6,6],"eye:0":[36,0],"eye:1":[34.691,0],"eye:2":[33.6,0],"eyebat:0":[36,0],"eyebat:1":[34.691,0],"eyebat:2":[33.6,0],"eyespider:0":[36,6],"eyespider:1":[34.691,6],"eyespider:2":[33.6,6],"firebat:0":[36,0],"firebat:1":[34.691,0],"firebat:2":[33.6,0],"flamechimera:0":[29.179,12],"flamechimera:1":[28.49,12],"flamechimera:2":[26.916,12],"fortgolem:0":[28.457,18],"fortgolem:1":[27.834,18],"fortgolem:2":[27.314,24],"fungus:0":[36,0],"fungus:1":[34.691,0],"fungus:2":[33.6,0],"gargoyle:0":[33.12,18],"gargoyle:1":[26.286,12],"gargoyle:2":[22.542,12],"gemeater:0":[31.886,12],"gemeater:1":[30.951,12],"gemeater:2":[30.171,12],"ghost:0":[36,0],"ghost:1":[34.691,0],"ghost:2":[33.6,0],"ghostslime:0":[36,6],"ghostslime:1":[34.691,6],"ghostslime:2":[33.6,12],"ghoul:0":[34.691,6],"ghoul:1":[33.501,6],"ghoul:2":[32.509,6],"goblin:0":[36,6],"goblin:1":[34.691,12],"goblin:2":[33.6,6],"goldkobold:0":[36,6],"goldkobold:1":[34.691,6],"goldkobold:2":[33.6,6],"golem:0":[31.2,12],"golem:1":[30.327,12],"golem:2":[29.6,18],"hauntchest:0":[35.314,6],"hauntchest:1":[34.068,12],"hauntchest:2":[33.029,12],"hunter1:0":[36,6],"hunter1:1":[34.691,6],"hunter1:2":[33.6,6],"hunter2:0":[36,6],"hunter2:1":[34.691,6],"hunter2:2":[33.6,6],"hunter3:0":[36,6],"hunter3:1":[34.691,6],"hunter3:2":[33.6,6],"hunter4:0":[36,6],"hunter4:1":[34.691,6],"hunter4:2":[33.6,6],"hunter5:0":[36,6],"hunter5:1":[34.691,6],"hunter5:2":[33.6,6],"hunter:0":[36,6],"hunter:1":[34.691,6],"hunter:2":[33.6,6],"ifrit:0":[36,6],"ifrit:1":[34.691,6],"ifrit:2":[33.6,6],"imp:0":[36,6],"imp:1":[34.691,6],"imp:2":[33.6,6],"jackal:0":[36,6],"jackal:1":[34.691,6],"jackal:2":[33.6,6],"knight1:0":[36,6],"knight1:1":[34.691,6],"knight1:2":[33.6,6],"knight2:0":[36,6],"knight2:1":[34.691,6],"knight2:2":[33.6,6],"knight3:0":[36,6],"knight3:1":[34.691,6],"knight3:2":[33.6,6],"knight4:0":[36,6],"knight4:1":[34.691,6],"knight4:2":[33.6,6],"knight5:0":[36,6],"knight5:1":[34.691,6],"knight5:2":[33.6,6],"knight:0":[36,6],"knight:1":[34.691,6],"knight:2":[33.6,6],"kobold:0":[36,6],"kobold:1":[34.691,6],"kobold:2":[33.6,6],"lavaslime:0":[31.2,12],"lavaslime:1":[30.327,12],"lavaslime:2":[29.6,12],"lich:0":[36,6],"lich:1":[34.691,12],"lich:2":[33.6,12],"lord:0":[20.808,12],"lord:1":[17.285,12],"lord:2":[14.407,18],"mage1:0":[36,6],"mage1:1":[34.691,6],"mage1:2":[33.6,6],"mage2:0":[36,6],"mage2:1":[34.691,6],"mage2:2":[33.6,6],"mage3:0":[36,6],"mage3:1":[34.691,6],"mage3:2":[33.6,6],"mage4:0":[36,6],"mage4:1":[34.691,6],"mage4:2":[33.6,6],"mage5:0":[36,6],"mage5:1":[34.691,6],"mage5:2":[33.6,6],"mage:0":[36,6],"mage:1":[34.691,6],"mage:2":[33.6,6],"maou:0":[16.54,24],"maou:1":[16.243,18],"maou:2":[15.012,18],"mimic:0":[35.314,6],"mimic:1":[34.068,12],"mimic:2":[33.029,12],"mindlord:0":[31.2,18],"mindlord:1":[30.327,18],"mindlord:2":[29.6,24],"minerorc:0":[31.886,6],"minerorc:1":[30.951,6],"minerorc:2":[30.171,6],"myconid:0":[36,0],"myconid:1":[34.691,0],"myconid:2":[33.6,0],"nightspider:0":[36,6],"nightspider:1":[34.691,6],"nightspider:2":[33.6,6],"nightwolf:0":[36,6],"nightwolf:1":[34.691,6],"nightwolf:2":[33.6,6],"ogremage:0":[32.267,18],"ogremage:1":[31.297,18],"ogremage:2":[30.489,18],"orc:0":[32.677,6],"orc:1":[31.67,6],"orc:2":[30.831,6],"priest1:0":[36,6],"priest1:1":[34.691,6],"priest1:2":[33.6,6],"priest2:0":[36,6],"priest2:1":[34.691,6],"priest2:2":[33.6,6],"priest3:0":[36,6],"priest3:1":[34.691,6],"priest3:2":[33.6,6],"priest4:0":[36,6],"priest4:1":[34.691,6],"priest4:2":[33.6,6],"priest5:0":[36,6],"priest5:1":[34.691,6],"priest5:2":[33.6,6],"priest:0":[36,6],"priest:1":[34.691,6],"priest:2":[33.6,6],"rat:0":[36,12],"rat:1":[34.691,12],"rat:2":[33.6,12],"ratking:0":[33.6,12],"ratking:1":[32.509,12],"ratking:2":[31.6,12],"rotlord:0":[29.179,12],"rotlord:1":[28.49,12],"rotlord:2":[27.916,12],"rotslime:0":[36,6],"rotslime:1":[34.691,6],"rotslime:2":[33.6,12],"salamander:0":[36,12],"salamander:1":[34.691,12],"salamander:2":[33.6,12],"sapper:0":[36,6],"sapper:1":[34.691,6],"sapper:2":[33.6,6],"shaman:0":[36,6],"shaman:1":[34.691,6],"shaman:2":[33.6,6],"skeleton:0":[36,6],"skeleton:1":[34.691,6],"skeleton:2":[33.6,6],"slime:0":[36,6],"slime:1":[34.691,6],"slime:2":[33.6,12],"slimeknight:0":[34.691,6],"slimeknight:1":[33.501,6],"slimeknight:2":[32.509,6],"spider:0":[36,6],"spider:1":[34.691,6],"spider:2":[33.6,6],"sporerat:0":[36,12],"sporerat:1":[34.691,12],"sporerat:2":[33.6,12],"sporewraith:0":[36,0],"sporewraith:1":[34.691,0],"sporewraith:2":[33.6,0],"stoneeye:0":[36,12],"stoneeye:1":[34.691,12],"stoneeye:2":[33.6,12],"stonespider:0":[32.677,6],"stonespider:1":[31.67,12],"stonespider:2":[30.831,12],"thief1:0":[36,6],"thief1:1":[34.691,6],"thief1:2":[33.6,6],"thief2:0":[36,6],"thief2:1":[34.691,6],"thief2:2":[33.6,6],"thief3:0":[36,6],"thief3:1":[34.691,6],"thief3:2":[33.6,6],"thief4:0":[36,6],"thief4:1":[34.691,6],"thief4:2":[33.6,6],"thief5:0":[36,6],"thief5:1":[34.691,6],"thief5:2":[33.6,6],"thief:0":[36,6],"thief:1":[34.691,6],"thief:2":[33.6,6],"underlord:0":[29.384,24],"underlord:1":[23.502,18],"underlord:2":[20.292,18],"vampire:0":[36,12],"vampire:1":[34.691,12],"vampire:2":[33.6,12],"vaultkeeper:0":[30.6,12],"vaultkeeper:1":[29.782,12],"vaultkeeper:2":[29.1,12],"warrior1:0":[36,6],"warrior1:1":[34.691,6],"warrior1:2":[33.6,6],"warrior2:0":[36,6],"warrior2:1":[34.691,6],"warrior2:2":[33.6,6],"warrior3:0":[36,6],"warrior3:1":[34.691,6],"warrior3:2":[33.6,6],"warrior4:0":[36,6],"warrior4:1":[34.691,6],"warrior4:2":[33.6,6],"warrior5:0":[36,6],"warrior5:1":[34.691,6],"warrior5:2":[33.6,6],"warrior:0":[36,6],"warrior:1":[34.691,6],"warrior:2":[33.6,6],"webgoblin:0":[36,0],"webgoblin:1":[34.691,0],"webgoblin:2":[33.6,0],"wolf:0":[36,6],"wolf:1":[34.691,6],"wolf:2":[33.6,6],"wolfrider:0":[36,6],"wolfrider:1":[34.691,6],"wolfrider:2":[33.6,6],"wraitheye:0":[36,0],"wraitheye:1":[34.691,0],"wraitheye:2":[33.6,0]};
let bat3dOn25 = (() => { try { return localStorage.getItem("bat3d25") !== "0"; } catch (e) { return true; } })();
let B3 = null;   // { cv, ov, C, ...状態 }
// ---- 記録：叩いた・叩かれた ----
{ const _hh = hurtHero5; hurtHero5 = function (S, N, h, d, killer){ const st = h.st, hp = h.hp; _hh(S, N, h, d, killer);
    try { if (N && st === "in") (N.hit25 || (N.hit25 = [])).push({ a: killer ? "m" + killer.ref.id : null, b: "h" + h.id, d: Math.max(0, hp - h.hp), kill: h.st === "dead", far: !!N._shot, shot: N._shot && N._shot.kind, t: N.t, dot: !!N._dot30 }); } catch (e) {} }; }
{ const _hm = hitMon5; hitMon5 = function (S, N, m, d, h){ const dn = m.down, hp = m.hp; const r = _hm(S, N, m, d, h);
    try { if (N && !dn) (N.hit25 || (N.hit25 = [])).push({ a: h ? "h" + h.id : null, b: "m" + m.ref.id, d: Math.max(0, hp - m.hp), kill: !!m.down, far: !!(h && h.walk != null), big: !!N._big, t: N.t, dot: !!N._dot30 }); } catch (e) {}
    return r; }; }
// ---- 部屋の見た目（施設から） ----
const ROOMSET25 = {
  train: ["dojo", "rack", "torch", "stal", "gate", "shArena"],
  mine: ["orerock@-16,0.3", "oreT", "timber", "pick", "pebble", "torch", "stal", "gate", "shTunnel"],
  bed: ["burrow", "pot@1,-5.5", "torch", "stal", "gate", "shDen"],
  lord: ["throneD", "gate", "torch", "shHall"],
  lordday: ["throneD", "gate", "torch", "shHall"],
  nest: ["nest", "torch", "stal", "gate", "shCavern"],
  watch: ["ladder", "watch2", "moon", "crate", "torch", "stal", "gate", "shShaft"],
  entry: ["barr", "crate", "lamp", "rack", "torch", "stal", "gate", "shGate"],
  plain: ["crate", "torch", "stal", "gate"],
  guard: ["barr", "rack", "ladder", "crate", "torch", "stal", "gate", "shFort"],
  entry_mine: ["oreT", "barr", "lamp", "crate", "torch", "stal", "gate", "shGate"],   // 採掘場つきの入口：入口らしさ（柵・ランプ）を残し、鉱脈は奥の壁だけ   // 守る部屋：とげの柵・武器だな・見張りの足場（狙撃台）
  v_grass: ["village", "shOpen"],
  v_grass_b: ["villageB", "shOpen"],
  v_side: ["villageS", "shOpen"],
  v_side_b: ["villageSB", "shOpen"] };
// 施設が2つ以上ある部屋は、上位2つを合わせた部屋（例：mine_bed）
const KORD25 = ["train", "mine", "bed", "nest", "watch"];
KORD25.forEach((a, i) => KORD25.slice(i + 1).forEach(b => { ROOMSET25[a + "_" + b] = [...new Set(ROOMSET25[a].concat(ROOMSET25[b]))]; }));
// 真ん中を取り合う組み合わせ：訓練が真ん中なら鉱脈は奥の壁へ、巣は端へよせる
ROOMSET25.train_mine = ROOMSET25.train_mine.map(k => k === "orerockC" ? "orerock" : k);
["train_nest", "mine_nest"].forEach(k => { ROOMSET25[k] = ROOMSET25[k].map(m => m === "nest" ? "nestS" : m); });
// 2つ施設の部屋は、施設どうしが重ならないように左右へ分ける（id@dx,dz でまとまりごと動かす）
{ const mv = (k, map) => { ROOMSET25[k] = ROOMSET25[k].map(m => map[m] !== undefined ? map[m] : m).filter(Boolean); };
  const rockR = d => ({ orerockC: "orerockC@" + d, orerock: "orerockC@" + d, lamp: "lamp@" + d, pebble: "pebble@" + d });
  mv("mine_bed", Object.assign(rockR("6,-0.5"), { bed: "bed@-4,-0.3", pot: "pot@-4,-0.3" }));
  mv("mine_nest", Object.assign(rockR("5.5,-0.5"), { nest: "nestL", nestS: "nestL" }));
  mv("train_bed", { dojo: "dojo@5.5,-0.5", bed: "bed@-5,-0.3", pot: "pot@-5,-0.3" });
  mv("train_nest", { dojo: "dojo@5.5,-0.5", nest: "nestL", nestS: "nestL" });
  mv("train_mine", Object.assign(rockR("7,-0.5"), { dojo: "dojo@-6.5,0.5" }));
  mv("bed_nest", { bed: "bed@-3,-0.8", pot: "pot@-3,-0.8", nest: "nestR" }); }
function roomKind25(i){ if (window.__INVADE25) return typeof window.__INVADE25 === "string" ? window.__INVADE25 : "v_grass"; const R = S.path[i] || {}; if (i === lordIdx(S)) return "lord";
  let F = []; try { F = pkLayout24(i).F || []; } catch (e) {}
  if (i === 0 && (F.includes("mine") || R.fac === "mine")) return "entry_mine";
  { const two = KORD25.filter(k => F.includes(k) || (k === R.fac && !F.length)).slice(0, 2); if (two.length === 2) return two.join("_"); }
  return F.includes("train") ? "train" : F.includes("mine") ? "mine" : F.includes("bed") ? "bed" : R.fac === "mine" ? "mine" : R.fac === "bed" ? "bed" : R.fac === "train" ? "train" : F.includes("nest") || R.fac === "nest" ? "nest" : F.includes("watch") || R.fac === "watch" ? "watch" : F.includes("gate") || R.fac === "gate" ? "entry" : (typeof polOf13 === "function" && polOf13(R) === "guard") ? "guard" : "plain"; }
// 配った洞窟の絵（bg25/部屋の種類_c.png・_d.png）があれば、それを読み込む
// 階の色：昼の部屋（CSSの filter）と同じ色に、夜の背景も染める
const THF25 = { damp: "hue-rotate(115deg) saturate(.75) brightness(.95)", tomb: "saturate(.25) hue-rotate(200deg) brightness(.85) contrast(1.05)", lava: "sepia(.35) saturate(2.3) hue-rotate(-18deg) brightness(1.05)", fungal: "hue-rotate(55deg) saturate(1.15) brightness(.95)", crystal: "hue-rotate(165deg) saturate(1.25)" };
const thf25 = i => { if (window.__INVADE25) return ""; try { const f = floorOf(S, i), th = (S.floors[f] || {}).theme; return THF25[th] || ""; } catch (e) { return ""; } };
function setRoom25(i){ const C = B3.C; C.setRoom(B3.roomKey); B3.thf = thf25(i); const k = roomKind25(i); if (!BGSHIP25[k]) return; C.putBgImages(`bg25/${k}_c.webp?v=${BGSHIP25[k]}`, `bg25/${k}_d.webp?v=${BGSHIP25[k]}`, C.st.bgKey, B3.thf); }
const BGSHIP25 = { entry_mine: "3c2f8fc6", guard: "f6ac9ffd", v_side: "c40f25a4", v_side_b: "59c7db12", v_grass: "bde48e94", v_grass_b: "26495de2", train: "df03303b", mine: "25622fcf", bed: "9a67fffc", lord: "add01677", plain: "6683282a", nest: "44d9d864", watch: "876874b0", entry: "c681dd0c", train_mine: "65e1bff2", train_bed: "0f21ef38", train_nest: "fa57118c", train_watch: "f7e50180", mine_bed: "e90fced6", mine_nest: "dfa72469", mine_watch: "347be791", bed_nest: "4e2be1ea", bed_watch: "a32b6b37", nest_watch: "4c607a9a", lordday: "add01677" };
function roomKey25(i){ const on = {}; ROOMSET25[roomKind25(i)].forEach(k => on[k] = true); return HAI25.room(on); }
// ---- 3Dのキャラの種類 ----
const heroSp25 = h => (typeof heroId === "function" ? String(heroId(h)).replace(/\d+$/, "") : h.job) || "warrior";
const heroEvo25 = h => { try { return Math.min(2, heroTier(h.lv, h.boss) || 0); } catch (e) { return h.boss ? 2 : 0; } };
function kinds25(){ const K = {}, add = (sp, evo) => { const key = sp + ":" + evo; if (!K[key] && SP3D24[kitOf24(sp)]) K[key] = { key, sp, evo }; return key; };
  N.mons.forEach(m => add(m.sp, (m.ref && m.ref.evos) || 0)); N.heroes.forEach(h => add(heroSp25(h), heroEvo25(h))); add("lord", 0);
  return Object.values(K); }
// ---- 部屋の中の立ち位置 ----
const TUN25 = [0, -8.0], EXIT25 = [18.6, 0];
const tun25 = () => TUN25;
function homeSpots25(i){ const ms = N.mons.filter(m => m.home === i); const on = {}; ROOMSET25[roomKind25(i)].forEach(k => on[k] = true);
  const cast = HAI25.place(on, ms.map(m => ({ sp: m.sp, evo: (m.ref && m.ref.evos) || 0, n: 1, act: "idle", id: m.ref.id })), 7 + i * 13);
  const out = {}; const left = ms.slice().sort((a, b) => HAI25.footR({ sp: b.sp, evo: (b.ref && b.ref.evos) || 0 }) - HAI25.footR({ sp: a.sp, evo: (a.ref && a.ref.evos) || 0 }));
  cast.forEach((c, k) => { const m = left[k]; if (m) out["m" + m.ref.id] = [Math.max(-11, Math.min(11, c.o[0])), Math.max(-3, Math.min(3.2, c.o[2]))]; });
  return out; }
// ---- 1体ずつの見た目の状態 ----
function actor25(id){ let a = B3.A[id]; if (!a) a = B3.A[id] = { id, x: 0, z: 0, tx: 0, tz: 0, face: 1, anim: "idle", at: 0, al: 0, fl: 0, dying: 0, gone: false, born: B3.now }; return a; }
function play25(a, anim, dur){ a.anim = anim; a.at = B3.now; a.dur = dur; }
// 今の部屋を決める：主の間で戦っていれば主の間、なければ一番新しく叩き合いがあった部屋、なければ先頭の勇者の部屋
function focus25(){ if (B3.pin != null) return B3.pin; const L = lordIdx(S);
  const inL = N.heroes.some(h => h.st === "in" && h.pos === L && h.walk == null); if (inL) return L;
  const hs = N.heroes.filter(h => h.st === "in"); if (!hs.length) return B3.room ?? 0;
  const busy = hs.filter(h => h.walk == null && N.mons.some(m => !m.down && m.pos === h.pos)); if (busy.length) return busy.sort((a, b) => b.pos - a.pos)[0].pos;
  const lead = hs.slice().sort((a, b) => (b.cor ?? b.pos) - (a.cor ?? a.pos))[0]; return lead.walk != null && lead.cor != null ? lead.cor : lead.pos; }
// 勇者・魔物の「行きたい場所」を、戦いの状態から決める
function targets25(i){ const L = lordIdx(S), sp = B3.spots[i] || (B3.spots[i] = homeSpots25(i));
  const want = {};
  // 魔物
  const gone = B3.gone || (B3.gone = new Set());
  N.mons.forEach(m => { const id = "m" + m.ref.id; if (!m.down) gone.delete(id); if (gone.has(id) || (m.down && !B3.A[id])) return; if (m.pos !== i && !(B3.A[id] && B3.A[id].dying)) return; const s = sp[id] || [((m.ref.id * 37) % 11 - 5) * 2.2, 1 + ((m.ref.id * 13) % 5)]; const pk = B3.cv.height > B3.cv.width * 1.2 ? 0.62 : 1; /* 縦画面は部屋の横幅が入りきらない：守る子を真ん中寄りに立たせる */ want[id] = { x: s[0] * pk, z: s[1], key: m.sp + ":" + ((m.ref && m.ref.evos) || 0), hp: m.hp / m.max, down: m.down, name: m.ref.nick || "" }; });
  if (i === L && !gone.has("lord") && !(N.lord.down && !B3.A.lord)) want.lord = { x: 0, z: 1.6, key: "lord:0", hp: N.lord.hp / N.lord.max, down: N.lord.down, name: "主" };
  // 勇者
  const foes = Object.entries(want).filter(([k, v]) => !v.down);
  let n = 0;
  N.heroes.forEach(h => { const id = "h" + h.id; if (h.st === "wait") return; const key = heroSp25(h) + ":" + heroEvo25(h);
    const here = h.pos === i && h.walk == null, comeIn = h.walk != null && h.cor === i && !h.flee, goOut = h.walk != null && h.cor === i + 1 && h.pos === i;
    if (gone.has(id)) return; if (h.st === "dead" && !B3.A[id]) return;   // 倒れた勇者は、もう一度入ってこない
    if (!(here || comeIn || goOut || (B3.A[id] && B3.A[id].dying)) || h.st === "escaped") return;
    let x, z, enter = false, leave = false;
    if (comeIn) { const tot = Math.max(1, (typeof corr10 === "function" ? corr10(S, i) : 2)), pr = 1 - Math.max(0, h.walk) / tot; const lr = false; x = tun25()[0] + (lr ? pr * 3.2 : (h.id % 3 - 1) * (1.3 + 0.6 * pr)); z = tun25()[1] + (lr ? (h.id % 3 - 1) * 0.9 * pr : pr * 3.2); enter = true; }
    else if (goOut) { x = EXIT25[0]; z = EXIT25[1] + (h.id % 3 - 1) * 0.8; leave = true; }
    else { // 戦う相手の近くへ
      const tg = B3.tgt[id] && want[B3.tgt[id]] && !want[B3.tgt[id]].down ? want[B3.tgt[id]] : foes.length ? foes[(h.id) % foes.length][1] : null;
      if (h.flee) { x = tun25()[0]; z = tun25()[1]; leave = true; }
      else if (tg) { const me = B3.A[id], ang0 = me ? Math.atan2(me.z - tg.z, me.x - tg.x) : -Math.PI / 2, ang = tg === want.lord ? (h.id % 2 ? 0 : Math.PI) + ((h.id >> 1) % 3 - 1) * 0.45 : (B3.ang[id] ?? (B3.ang[id] = ang0)) + 0;   /* 主には左右から：主の背中に勇者が重なって見えなかった */
        const [sp0, ev0] = tg.key.split(":"), rr = HAI25.footR({ sp: sp0, evo: +ev0 }) + (/^(mage|priest|hunter)/.test(key) ? 4.5 : 0.75);   /* 魔法・弓・僧侶は離れて撃つ */ x = tg.x + Math.cos(ang) * rr; z = tg.z + Math.sin(ang) * rr; }
      else { x = (n - 1) * 1.8; z = -5 + (n % 2); } n++; }
    want[id] = { x, z, key, hp: Math.max(0, h.hp / h.max), down: h.st === "dead", name: h.name, hero: true, enter, leave }; });
  // 魔物も、自分をねらう勇者のほうへ出ていって迎え撃つ（その場から動かないと、だれが戦っているのか見えない）
  Object.keys(want).forEach(mid => { if (mid[0] !== "m" || want[mid].down) return; const atk = Object.keys(B3.tgt).find(h => B3.tgt[h] === mid && B3.A[h] && !B3.A[h].dying && want[h] && !want[h].leave);
    if (!atk) return; const hA = B3.A[atk], w = want[mid], dx = hA.x - w.x, dz = hA.z - w.z, L = Math.hypot(dx, dz); if (L < 2.4) return; const mv = Math.min(L - 1.8, L * 0.65); w.x += dx / L * mv; w.z = Math.max(-5.5, w.z + dz / L * mv); });
  return want; }
// ---- 毎フレーム：記録を動きに変える ----
// 離れた相手への攻撃の見せ方（種族ごと）。弓を持たない子が矢を放たないように
const RST25 = (() => { const T = {}, put = (k, list) => list.split(" ").forEach(sp => T[sp] = k);
  put("fire", "salamander dragon imp ifrit chimera lavaslime flamechimera firebat emberskel elderdragon bonedragon");
  put("eye", "lich vampire eye wraitheye ghost count underlord stoneeye eyebat eyespider mindlord maou ghostslime");
  put("magic", "shaman ogremage");
  put("spore", "myconid fungus sporewraith sporerat rotlord");
  put("web", "spider nightspider stonespider webgoblin");
  put("spit", "slime slimeknight rotslime bogtroll");
  put("rock", "goblin kobold orc minerorc sapper goldkobold golem fortgolem gargoyle ratking berserker ghoul");
  put("arrow", "skeleton bonewarden wolfrider");
  put("leap", "wolf nightwolf jackal rat bat mimic hauntchest gemeater vaultkeeper");
  return T; })();
const FLYB25 = { bat: 1, firebat: 1, eyebat: 1, ghost: 1, imp: 1, wraitheye: 1, eye: 1, sporewraith: 1 };   // 戦いで浮かせて描く子
function frame25(tm){
  if (!B3 || !N) return [];
  if (!B3.zset && B3.cv.height > 10) { B3.zset = 1; const st0 = B3.C.st; if (window.__INVADE25) { st0.zoom = Math.max(B3.cv.width / B3.C.VRES[0], B3.cv.height / B3.C.VRES[1]) * 1.25; const q = B3.C.proj([-1.5, 0.8, 0.5]); st0.cx = q[0]; st0.cy = q[1]; } else st0.zoom = Math.max(B3.C.minZoom(), B3.cv.height / B3.C.VRES[1] * 0.95) * (B3.cv.height > B3.cv.width * 1.2 ? 1.15 : 1); }   // 縦画面は寄せて、上下の暗い空きを減らしキャラを大きく
  const now = B3.now = tm, dt = Math.min(0.1, now - (B3.last || now)); B3.last = now;
  if (B3.hs && now < B3.hs) { Object.values(B3.A).forEach(a => { a.at += dt; if (a.pounce) a.pounce.t0 += dt; if (a.dying) a.dying += dt; }); B3.fx.forEach(f => { if (f.k === "shot") f.at += dt; }); B3.frz = 1; } else B3.frz = 0;   /* 強い一撃・とどめで一瞬止める */
  const i = window.__INVADE25 ? 0 : focus25();
  if (i !== B3.room && (now - (B3.switchAt || -9)) > 1.5) { B3.room = i; B3.switchAt = now; B3.A = {}; B3.fx = []; const key = roomKey25(i); if (key !== B3.roomKey || thf25(i) !== B3.thf) { B3.roomKey = key; setRoom25(i); } roomTabs25(); }
  const want = window.__INVADE25 && typeof INV25 !== "undefined" ? INV25.want(now, dt) : targets25(B3.room);
  // 主の間の決戦：勇者が主の間に入ったら、札を出して少し寄せる
  if (!window.__INVADE25) { const on = B3.room === lordIdx(S) && Object.keys(want).some(k => k[0] === "h") && N.lord && !N.lord.down; if (on && B3.duelN !== N && B3.A.lord && B3.A.lord.al > 0.9 && B3.C.st.bake >= B3.C.st.bakeN * 2 && !(B3.C.st.pend > 0)) { B3.duelN = N; B3.duelAt = now + 0.4; B3.shake = Math.max(B3.shake || 0, 0.3); } B3.duel = on;
    const st = B3.C.st; if (B3.z0 == null) B3.z0 = st.zoom; const zt = B3.zoomT = B3.z0 * (on ? 1.12 : 1) * (B3.fitK || 1); st.zoom += (zt - st.zoom) * Math.min(1, dt * 1.5); }
  // 新しい記録
  const H = N.hit25 || []; while (B3.hi < H.length) { const e = H[B3.hi++]; if (want[e.b] == null && e.b !== "lord") continue;
    const a = e.a && B3.A[e.a], b = B3.A[e.b];
    if (e.a && e.a[0] === "h") { const cur = B3.tgt[e.a], me = B3.A[e.a], wc = cur && want[cur], wn = want[e.b], dd = w => me && w ? Math.hypot(w.x - me.x, w.z - me.z) : 0;
      if (cur !== e.b && (!wc || wc.down || dd(wn) < dd(wc) + 2)) { delete B3.ang[e.a]; B3.tgt[e.a] = e.b; } }   /* 狙う相手はころころ変えない（部屋の端から端へ走り回って見えた） */ if (e.a && e.a[0] === "m" && e.b) B3.tgt[e.b] = B3.tgt[e.b] || e.a;
    const delay = a ? 0.18 : 0;
    if (a) { const up = Math.max(0, -(a.sink || 0)); play25(a, "atk", 0.42); const dAB = b ? Math.hypot(b.x - a.x, b.z - a.z) : 0, rng = /^(mage|priest|hunter)/.test(a.key || "");
      a.lunge = b && !up && dAB < 4 ? [b.x - a.x, b.z - a.z] : null; if (b && Math.abs(b.x - a.x) > 0.4) a.face = b.x >= a.x ? 1 : -1;   /* 離れた相手に剣をふらない */
      const mst = e.a[0] === "m" ? (RST25[(a.key || "").split(":")[0]] || "rock") : null;
      if (mst === "leap" && b && (e.far || dAB >= 4)) { if (dAB <= 8) a.pounce = { x: b.x, z: b.z, t0: now }; a.lunge = null; }   /* 牙や爪の子は飛びかかって、また戻る */
      else if (e.far || up || (b && dAB >= 4 && (rng || e.a[0] === "m"))) B3.fx.push({ k: "shot", from: [a.x, a.z, a.key, up], to: e.b, at: now, dur: up ? 0.4 : 0.25, kind: up || rng ? (/^(mage|priest)/.test(a.key) ? "magic" : "arrow") : mst ? (e.shot === "fire" || e.shot === "eye" ? e.shot : mst) : (e.shot || "arrow") }); }
    B3.fx.push({ k: "hit", who: e.b, at: now + delay, d: e.d, kill: e.kill, big: e.big, hero: e.b[0] === "h" }); }
  // 主が叩かれた（記録の入口がないので、体力の差で見る）
  if (N.lord && B3.lordHp != null && N.lord.hp < B3.lordHp && want.lord) { const by = N.heroes.find(h => h.st === "in" && h.pos === B3.room && h.walk == null); const a = by && B3.A["h" + by.id];
    if (a) { play25(a, "atk", 0.42); const b = B3.A.lord; a.lunge = b ? [b.x - a.x, b.z - a.z] : null; }
    B3.fx.push({ k: "hit", who: "lord", at: now + 0.18, d: B3.lordHp - N.lord.hp, kill: N.lord.down, hero: false }); }
  B3.lordHp = N.lord ? N.lord.hp : null;
  // 当たった瞬間
  B3.fx.forEach(f => { if (f.k !== "hit" || f.done || now < f.at) return; f.done = true; const b = B3.A[f.who]; if (!b) return;
    play25(b, "hurt", 0.35); b.fl = 1; b.kb = 0.5; b.shake = f.big ? 0.25 : 0.12; if (f.kill) { b.dying = now + 0.35; }
    { const P = B3.pt || (B3.pt = []), sz = B3.size[b.key] || 1, hy = 0.9 * sz + Math.max(0, -(b.sink || 0)) + (FLYB25[(b.key || "").split(":")[0]] ? 0.9 : 0);   /* 当たった所に火花。とどめは魂が抜ける */
      if (f.d > 0) P.push({ k: "spark", x: b.x, y: hy, z: b.z, at: now, big: !!(f.big || f.kill), col: f.hero ? "255,210,120" : "255,120,90", r0: Math.random() * 6 });
      if (f.kill) { for (let q = 0; q < 14; q++) { const an = Math.random() * 6.28, v = 40 + Math.random() * 70; P.push({ k: "bit", x: b.x, y: hy, z: b.z, at: now + 0.05, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 50, col: f.hero ? "255,225,150" : "190,150,255", life: 0.6 + Math.random() * 0.3 }); }
        P.push({ k: "soul", x: b.x, y: hy, z: b.z, at: now + 0.25, col: f.hero ? "255,236,170" : "200,160,255" }); P.push({ k: "ring", x: b.x, y: 0.05, z: b.z, at: now + 0.3, col: f.hero ? "255,220,140" : "170,120,255", sz }); }
      if (P.length > 120) P.splice(0, P.length - 120);
      B3.hs = Math.max(B3.hs || 0, now + (f.kill ? (f.hero ? 0.13 : 0.09) : f.big ? 0.06 : 0)); }
    { const old = B3.pops.find(q => q.who === f.who && !q.banner && now - q.at < 0.6 && q.sum != null);   // 同じ相手への続けざまの数字は1つにまとめて足す
      if (old && f.d > 0) { old.sum += f.d; old.txt = old.sum + ""; old.at = now; old.big = old.big || f.big || f.kill; old.pos = null; }
      else { B3.pops = B3.pops.filter(q => !(q.who === f.who && !q.banner)); B3.pops.push({ who: f.who, txt: (f.d > 0 ? f.d : "MISS") + "", sum: f.d > 0 ? f.d : null, at: now, col: f.hero ? "#ffd27a" : "#ff6a5a", big: f.big || f.kill }); }
      const nb = B3.pops.filter(q => !q.banner); if (nb.length > 6) { const drop = new Set(nb.slice(0, nb.length - 6)); B3.pops = B3.pops.filter(q => !drop.has(q)); } }
    if (f.kill) { const ob = B3.pops.find(q => q.banner && q.hero === f.hero && now - q.at < 0.9); if (ob) { ob.n = (ob.n || 1) + 1; ob.txt = (f.hero ? "撃破" : "やられた") + " ×" + ob.n; ob.at = now; } else B3.pops.push({ who: f.who, txt: f.hero ? "撃破！" : "やられた…", at: now + 0.1, col: f.hero ? "#ffe9a0" : "#c9b7ff", big: true, banner: 1, hero: f.hero }); }   /* 続けて倒したときは札を1枚にまとめる */
    B3.shake = Math.max(B3.shake || 0, f.kill ? 0.35 : f.big ? 0.2 : 0.08); });
  B3.fx = B3.fx.filter(f => !(f.done && now - f.at > 1) && !(f.k === "shot" && now - f.at > f.dur));
  // 動かす
  Object.entries(want).forEach(([id, w]) => { const a = actor25(id); a.key = w.key; a.w = w;
    if (w.up != null && !a.dying) { const tu = -w.up; a.sink = a.sink == null ? tu : a.sink + (tu - a.sink) * Math.min(1, dt * 5); }
    if (!a.placed) { a.placed = true; if (!w.fixed && (w.enter || id[0] === "h")) { a.x = tun25()[0] + (Math.random() - 0.5); a.z = tun25()[1]; a.al = 0; } else { a.x = w.x; a.z = w.z; a.al = 0; } }
    a.tx = w.x; a.tz = w.enter && a.placed && a.al > 0 ? Math.max(w.z, Math.min(a.z, w.z + 3)) : w.z; a.seen = now; });
  const out = [];
  Object.values(B3.A).forEach(a => { if (!a.w) return;
    const vis = want[a.id] != null;
    // 死ぬ・消える
    if (a.dying && now > a.dying) { a.al -= dt * (window.__INVADE25 ? 4 : 2.6); if (!window.__INVADE25) a.sink = (a.sink || 0) + dt * 0.9; }   // 侵略では地面に沈めない（黒いかたまりに見えた）
    else if (!vis || (a.w.leave && Math.hypot(a.x - a.tx, a.z - a.tz) < 0.6)) a.al -= dt * 2; else a.al = Math.min(1, a.al + dt * 2.5);
    if (a.al <= 0 && (a.dying || !vis || a.w.leave)) { if (a.dying) (B3.gone || (B3.gone = new Set())).add(a.id); delete B3.A[a.id]; return; }
    // 歩く
    const dx = a.tx - a.x, dz = a.tz - a.z, dist = Math.hypot(dx, dz), spd = Math.max((a.id[0] === "h" ? 4.2 : 3.2) * (B3.size[a.key] || 1) ** 0.3, window.__INVADE25 ? dist * 5 : 0);   /* 侵略：計算の位置に追いつく（×2・×4で絵だけ置いていかれて、前に出ていないように見えた） */
    const busy = a.anim === "atk" && now - a.at < a.dur || a.anim === "hurt" && now - a.at < a.dur;
    if (!a.dying && dist > 0.15 && (!busy || window.__INVADE25)) { const st2 = Math.min(dist, spd * (B3.frz ? 0 : dt)); a.x += dx / dist * st2; a.z += dz / dist * st2; if (!window.__INVADE25) { const OBS = B3.obK === B3.roomKey ? B3.ob : (B3.obK = B3.roomKey, B3.ob = (() => { try { const on = {}; ROOMSET25[roomKind25(B3.room)].forEach(k => on[k] = true); return HAI25.foots(on).filter(o => o[2] >= 0.5); } catch (e) { return []; } })()); const rr = 0.45 * (B3.size[a.key] || 1);
      OBS.forEach(([ox, oz, or]) => { const ex = a.x - ox, ez = a.z - oz, L = Math.hypot(ex, ez), need = or + rr; if (L < need && L > 1e-3) { a.x = ox + ex / L * need; a.z = oz + ez / L * need; } }); }   /* 柵・家具・柱をすり抜けない */ if (!window.__INVADE25) Object.values(B3.A).forEach(o => { if (o === a || o.dying || !o.w) return; const ex = a.x - o.x, ez = a.z - o.z, L = Math.hypot(ex, ez), need = 0.5 * ((B3.size[a.key] || 1) + (B3.size[o.key] || 1)) * 0.75; if (L < need) { const k = (need - L) * 0.5, ux = L > 1e-3 ? ex / L : 1, uz = L > 1e-3 ? ez / L : 0; a.x += ux * k; a.z += uz * k; } });   /* 勇者どうしが1点に重ならない */ if (Math.abs(dx) > 0.2) a.face = dx > 0 ? 1 : -1; if (a.anim !== "walk") play25(a, "walk", 9); }
    else if (!busy && a.anim !== "idle" && !(dist > 0.15)) play25(a, "idle", 9);
    if (!a.dying && !busy && dist < 0.15) { const fo = a.id[0] === "h" ? B3.A[B3.tgt[a.id]] : null; const face = o => { if (o && Math.abs(o.x - a.x) > 0.6) a.face = o.x >= a.x ? 1 : -1; };   /* 向きは近い相手へ。少しの左右差では振り向かない */
      if (fo) face(fo); else if (a.id[0] === "m" || a.id === "lord") { let h = null, bd = 1e9; Object.values(B3.A).forEach(o => { if (o.id[0] !== "h" || o.dying) return; const d = Math.hypot(o.x - a.x, o.z - a.z); if (d < bd) { bd = d; h = o; } }); face(h); } }
    // 見た目
    let ox = 0, oz = 0, oy = 0;
    if (a.anim === "atk" && a.lunge) { const p = Math.min(1, (now - a.at) / a.dur), k = Math.sin(p * Math.PI) * 0.45, L = Math.hypot(a.lunge[0], a.lunge[1]) || 1, reach = window.__INVADE25 ? Math.min(L * 0.3, 1.2) : Math.min(L * 0.45, 1.6); ox = a.lunge[0] / L * reach * k * 2; oz = a.lunge[1] / L * reach * k * 2; }
    if (a.kb) { const fo = a.id[0] === "h" ? 1 : -1; oz -= a.kb * 0.6 * fo * 0.5; a.kb = Math.max(0, a.kb - dt * 3); }
    if (a.shake) { ox += (Math.random() - 0.5) * a.shake; a.shake = Math.max(0, a.shake - dt); }
    a.fl = Math.max(0, (a.fl || 0) - dt * 6);
    const L = { idle: 3.6, walk: 0.8, atk: a.dur || 0.42, hurt: a.dur || 0.35 }[a.anim] || 1, ph = a.anim === "atk" || a.anim === "hurt" ? Math.min(0.999, (now - a.at) / L) : (((now - a.at) / L) % 1 + 1) % 1;
    let pdx = 0, pdz = 0, pdy = 0; if (a.pounce) { const q = (now - a.pounce.t0) / 0.5; if (q >= 1 || a.dying) a.pounce = null; else { const f = Math.sin(q * Math.PI); pdx = (a.pounce.x - a.x) * 0.8 * f; pdz = (a.pounce.z - a.z) * 0.8 * f; pdy = 0.8 * f; } }
    const hov = pdy + (FLYB25[(a.key || '').split(':')[0]] ? 0.9 + 0.08 * Math.sin(now * 3 + (a.id.length * 7)) : 0);
    out.push({ key: a.key, back: !!(window.__INVADE25 && window.__INVBACK !== 0 && a.id[0] === "m"), x: a.x + ox + pdx, z: a.z + oz + pdz, y: -(a.sink || 0) + hov, face: a.face, anim: a.anim, ft: ph, al: Math.max(0, Math.min(1, a.al)), fl: a.fl, tint: a.dying ? [0.75, 0.6, 0.6] : null }); });
  // カメラ：戦っている子たちの真ん中へ寄せる
  let live = Object.values(B3.A).filter(a => a.al > 0.3 || (a.dying && now - a.dying < 1.2)); if (!window.__INVADE25) { B3.fitK = 1; if (live.length > 1) { let x0 = 1e9, x1 = -1e9; live.forEach(a => { x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); }); const r = B3.ov.getBoundingClientRect(), sp = Math.abs(B3.C.toScreen([x1 + 1.2, 0.8, 0])[0] - B3.C.toScreen([x0 - 1.2, 0.8, 0])[0]); if (B3.z0 && sp > 1) B3.fitK = Math.max(0.78, Math.min(1, B3.C.st.zoom * (r.width * 0.9 / sp) / (B3.z0 * (B3.duel ? 1.12 : 1)))); } }   /* 夜：戦っている子も守っている子も全員入るように（魔物が左端で切れていた） */
  const fight = live.filter(a => a.id[0] === "h" || Object.values(B3.tgt).includes(a.id)); if (fight.length && window.__INVADE25) live = fight; if (live.length && B3.follow) { let cx = 0, cz = 0; if (window.__INVADE25) { live.forEach(a => { cx += a.x; cz += a.z; }); cx /= live.length; cz /= live.length; } else { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; live.forEach(a => { x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); z0 = Math.min(z0, a.z); z1 = Math.max(z1, a.z); }); cx = (x0 + x1) / 2; cz = (z0 + z1) / 2; }
    const q = B3.C.proj([cx, 0.8, cz]); const s2 = B3.C.st; s2.cx += (q[0] - s2.cx) * Math.min(1, dt * 2); s2.cy += (q[1] - s2.cy) * Math.min(1, dt * 2); }
  // 画面ゆれ
  if (B3.shake > 0) { B3.C.st.cx += (Math.random() - 0.5) * B3.shake * 14; B3.C.st.cy += (Math.random() - 0.5) * B3.shake * 10; B3.shake = Math.max(0, B3.shake - dt * 1.5); }
  overlay25(now);
  return out; }
// ---- 数字・名前・体力・矢 ----
function overlay25(now){ const ov = B3.ov, r = ov.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (ov.width !== Math.round(r.width * dpr) || ov.height !== Math.round(r.height * dpr)) { ov.width = Math.round(r.width * dpr); ov.height = Math.round(r.height * dpr); }
  const g = ov.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
  g.textAlign = "center"; g.lineJoin = "round";
  const head = a => { const A = a.w; const sz = B3.size[a.key] || 1; return B3.C.toScreen([a.x, (a.id === "lord" ? 2.6 : 1.9) * sz + 0.2 + Math.max(0, -(a.sink || 0)), a.z]); };
  if (window.__INVADE25 && typeof INV25 !== "undefined" && INV25.gate) INV25.gate(g, now);
  // 侵略：味方（青）と敵（赤）の足元の輪
  if (window.__INVADE25) Object.values(B3.A).forEach(a => { if (!a.w || !a.w.team || a.dying || a.al < 0.3 || a.w.nobar) return;   /* 輪は隊の1人目だけ */ const sz = B3.size[a.key] || 1, up = Math.max(0, -(a.sink || 0)), c = B3.C.toScreen([a.x, up + 0.02, a.z]), e = B3.C.toScreen([a.x + 0.5 * sz, up + 0.02, a.z]), rx = Math.max(6, Math.abs(e[0] - c[0]));
    g.strokeStyle = a.w.team === 1 ? "rgba(90,170,255,.9)" : "rgba(255,80,60,.85)"; g.fillStyle = a.w.team === 1 ? "rgba(90,170,255,.16)" : "rgba(255,80,60,.14)"; g.lineWidth = 2; g.beginPath(); g.ellipse(c[0], c[1], rx, rx * 0.42, 0, 0, 7); g.fill(); g.stroke(); });
  // 体力と名前
  // 札（体力と名前）は重ならないように：手前の子から置き、ぶつかったら上へずらす。ずらしきれない名前は出さない
  const boxes = [], hit = (x0, y0, x1, y1) => boxes.some(b => x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]);
  Object.values(B3.A).filter(a => a.w && a.al >= 0.3 && !a.dying && !a.w.nobar).sort((a, b) => b.z - a.z).forEach(a => { const p = head(a), w = 26, nm = (a.id[0] === "h" || a.id === "lord" || a.id[0] === "m") ? a.w.name : "";
    g.font = "bold 10px system-ui,sans-serif"; const tw = nm ? g.measureText(nm).width + 4 : 0, H = nm ? 17 : 6; let y = p[1];
    const big = a.id === "lord" || (a.w.name && /聖騎士|剣聖|勇者|大聖女|覇王|将軍|★/.test(a.w.name));
    let nm2 = (big || window.__INVADE25 || a.id[0] === "m") ? nm : "";   /* 自分の子は名前も出す（ぶつかる時は体力だけ） */   // 夜はふつうの勇者の名前を出さない（下の一覧に出る）。重なって読めなかった
    let y0 = y; for (let k = 0; k < (big ? 3 : 1) && hit(p[0] - Math.max(w, tw) / 2, y - H + 5, p[0] + Math.max(w, tw) / 2, y + 5); k++) y -= H;
    if (nm2 && !big && hit(p[0] - Math.max(w, tw) / 2, y - H + 5, p[0] + Math.max(w, tw) / 2, y + 5)) { nm2 = ""; y = y0; for (let k = 0; k < 3 && hit(p[0] - w / 2, y - 1, p[0] + w / 2, y + 5); k++) y -= 7; }   // 名前がぶつかるなら名前は出さず、体力だけ
    if (hit(p[0] - w / 2, y - 1, p[0] + w / 2, y + 5)) return; const nmH = nm2 ? H : 6; boxes.push([p[0] - Math.max(w, nm2 ? tw : 0) / 2, y - nmH + 5, p[0] + Math.max(w, nm2 ? tw : 0) / 2, y + 5]); a.labY = y;
    g.fillStyle = "rgba(10,8,8,0.75)"; g.fillRect(p[0] - w / 2 - 1, y - 1, w + 2, 5); g.fillStyle = a.id[0] === "h" ? "#e05545" : a.id === "lord" ? "#f0c040" : "#62c46a"; g.fillRect(p[0] - w / 2, y, w * Math.max(0, a.w.hp), 3);
    if (nm2) { g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,0.8)"; g.strokeText(nm2, p[0], y - 4); g.fillStyle = a.id === "lord" ? "#ffe08a" : a.id[0] === "m" ? "#c9f0c0" : "#ffd9c9"; g.fillText(nm2, p[0], y - 4); } });
  // 飛び道具
  B3.fx.forEach(f => { if (f.k !== "shot") return; const b = B3.A[f.to]; if (!b) return; const p = Math.min(1, (now - f.at) / f.dur);
    const s0 = B3.C.toScreen([f.from[0], 1.0 + (f.from[3] || 0), f.from[1]]), s1 = B3.C.toScreen([b.x, 1.0, b.z]); const arc = f.from[3] ? 10 : 18;
    const at = q => [s0[0] + (s1[0] - s0[0]) * q, s0[1] + (s1[1] - s0[1]) * q - Math.sin(q * Math.PI) * arc]; const [x, y] = at(p);
    if (f.kind === "arrow") { const [x2, y2] = at(Math.max(0, p - 0.08)); const L = Math.hypot(x - x2, y - y2) || 1, ux = (x - x2) / L, uy = (y - y2) / L;
      g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - ux * 20, y - uy * 20); g.lineTo(x + ux * 5, y + uy * 5); g.stroke(); g.strokeStyle = "#efe2c4"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - ux * 20, y - uy * 20); g.lineTo(x, y); g.stroke(); g.fillStyle = "#dfe6ec"; g.beginPath(); g.moveTo(x + ux * 6, y + uy * 6); g.lineTo(x - uy * 4, y + ux * 4); g.lineTo(x + uy * 4, y - ux * 4); g.fill();
      g.strokeStyle = "#c8493a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - ux * 20, y - uy * 20); g.lineTo(x - ux * 14, y - uy * 14); g.stroke(); return; }
    if (f.kind === "magic") { for (let t = 4; t >= 0; t--) { const [tx, ty] = at(Math.max(0, p - t * 0.04)); g.fillStyle = `rgba(150,190,255,${0.15 + 0.12 * (4 - t)})`; g.beginPath(); g.arc(tx, ty, 4 + (4 - t) * 1.2, 0, 7); g.fill(); }
      g.fillStyle = "#f2f6ff"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); return; }
    if (f.kind === "web") { g.strokeStyle = "rgba(235,235,240,.85)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(s0[0], s0[1]); for (let q = 0.1; q <= p; q += 0.1) { const [qx, qy] = at(q); g.lineTo(qx + Math.sin(q * 30) * 1.5, qy); } g.stroke(); g.fillStyle = "#f4f4f8"; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); return; }
    if (f.kind === "spit") { for (let t = 3; t >= 0; t--) { const [tx, ty] = at(Math.max(0, p - t * 0.05)); g.fillStyle = `rgba(120,220,90,${0.2 + 0.2 * (3 - t)})`; g.beginPath(); g.arc(tx, ty, 3 + (3 - t), 0, 7); g.fill(); } return; }
    if (f.kind === "spore") { for (let t = 0; t < 6; t++) { const [tx, ty] = at(Math.max(0, p - t * 0.03)); g.fillStyle = `rgba(210,230,120,${0.5 - t * 0.07})`; g.beginPath(); g.arc(tx + Math.sin(t * 2.3 + p * 9) * 5, ty + Math.cos(t * 1.7 + p * 7) * 4, 2.5, 0, 7); g.fill(); } return; }
    if (f.kind === "fire") { for (let t = 4; t >= 0; t--) { const [tx, ty] = at(Math.max(0, p - t * 0.04)); g.fillStyle = `rgba(255,${120 + t * 20},40,${0.15 + 0.15 * (4 - t)})`; g.beginPath(); g.arc(tx, ty, 3 + (4 - t) * 1.3, 0, 7); g.fill(); } return; }
    if (f.kind === "eye") { for (let t = 4; t >= 0; t--) { const [tx, ty] = at(Math.max(0, p - t * 0.04)); g.fillStyle = `rgba(180,90,255,${0.12 + 0.13 * (4 - t)})`; g.beginPath(); g.arc(tx, ty, 3 + (4 - t) * 1.2, 0, 7); g.fill(); } return; }
    g.fillStyle = f.kind === "fire" ? "#ff8a2a" : f.kind === "eye" ? "#c070ff" : f.kind === "rock" ? "#a99a85" : "#f3e6c0"; g.beginPath(); g.arc(x, y, f.kind === "fire" ? 5 : 3, 0, 7); g.fill(); });
  // 斬った光
  Object.values(B3.A).forEach(a => { if (a.anim !== "atk" || !a.lunge) return; const p = (now - a.at) / (a.dur || 0.42); if (p < 0.3 || p > 0.7) return; const b = B3.A[B3.tgt[a.id]] || null; if (Math.hypot(a.lunge[0], a.lunge[1]) > 4.5) return;   // 遠い相手への弧は出さない（宙に浮いて見えた）
    const L = Math.hypot(a.lunge[0], a.lunge[1]) || 1; const c = B3.C.toScreen([a.x + a.lunge[0] * 0.6, 1.0, a.z + a.lunge[1] * 0.6]); const k = (p - 0.3) / 0.4;
    g.strokeStyle = `rgba(255,245,220,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(c[0], c[1], 10 + 8 * k, -2.4 + k * 1.2, -0.6 + k * 1.2); g.stroke(); });
  // 火花・とどめ
  if (B3.pt) { B3.pt = B3.pt.filter(q => now - q.at < (q.k === "soul" ? 1.3 : q.k === "bit" ? q.life : q.k === "ring" ? 0.6 : 0.28));
    g.save(); g.globalCompositeOperation = "lighter";
    B3.pt.forEach(q => { const t = now - q.at; if (t < 0) return; const c = B3.C.toScreen([q.x, q.y, q.z]);
      if (q.k === "spark") { const k = t / 0.28, R = (q.big ? 26 : 15) * (0.4 + k), al = 1 - k; g.fillStyle = `rgba(255,255,240,${al * 0.9})`; g.beginPath(); g.arc(c[0], c[1], (q.big ? 9 : 5) * (1 - k * 0.6), 0, 7); g.fill();
        g.strokeStyle = `rgba(${q.col},${al})`; g.lineWidth = q.big ? 3 : 2; g.beginPath(); for (let n = 0; n < (q.big ? 8 : 5); n++) { const an = q.r0 + n * 6.28 / (q.big ? 8 : 5); g.moveTo(c[0] + Math.cos(an) * R * 0.45, c[1] + Math.sin(an) * R * 0.45); g.lineTo(c[0] + Math.cos(an) * R, c[1] + Math.sin(an) * R); } g.stroke(); return; }
      if (q.k === "bit") { const k = t / q.life; g.fillStyle = `rgba(${q.col},${1 - k})`; g.beginPath(); g.arc(c[0] + q.vx * t, c[1] + q.vy * t + 120 * t * t, 2.6 * (1 - k * 0.5), 0, 7); g.fill(); return; }
      if (q.k === "ring") { const k = t / 0.6, e = B3.C.toScreen([q.x + 1.6 * q.sz * k + 0.3, q.y, q.z]), rx = Math.abs(e[0] - c[0]); g.strokeStyle = `rgba(${q.col},${0.8 * (1 - k)})`; g.lineWidth = 3 * (1 - k) + 1; g.beginPath(); g.ellipse(c[0], c[1], rx, rx * 0.4, 0, 0, 7); g.stroke(); return; }
      if (q.k === "soul") { const k = t / 1.3, y = c[1] - k * 90, x = c[0] + Math.sin(k * 9) * 6; const gr = g.createRadialGradient(x, y, 0, x, y, 14); gr.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - k)})`); gr.addColorStop(0.4, `rgba(${q.col},${0.6 * (1 - k)})`); gr.addColorStop(1, `rgba(${q.col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
        for (let n = 1; n < 5; n++) { g.fillStyle = `rgba(${q.col},${0.35 * (1 - k) * (1 - n / 5)})`; g.beginPath(); g.arc(c[0] + Math.sin((k - n * 0.04) * 9) * 6, y + n * 7, 5 - n, 0, 7); g.fill(); } } });
    g.restore(); }
  // 数字
  B3.pops = B3.pops.filter(p => now - p.at < 1.1).sort((a, b) => (a.banner ? 1 : 0) - (b.banner ? 1 : 0));
  B3.pops.forEach(p => { if (now < p.at) return; const a = B3.A[p.who]; if (!a && !p.pos) return; if (!a && !p.banner && now - p.at > 0.35) return;   /* 相手が消えたあとの数字は早めに消す */ if (!p.pos) p.pos = [a.x, a.z, a.key]; const s = head({ id: p.who, x: p.pos[0], z: p.pos[1], key: p.pos[2], w: {} });
    if (p.lane == null) { const live = B3.pops.filter(q => q !== p && q.lane != null && now - q.at < 0.8 && Math.abs((q.sx ?? 0) - s[0]) < 40); let L = 0; while (live.some(q => q.lane === L)) L++; p.lane = L; p.sx = s[0]; }
    const lab = a && a.labY != null ? a.labY - 12 : s[1] - 22, k = (now - p.at) / 1.1, y = Math.min(s[1] - 22, lab) - k * 22 - (p.banner ? 18 : Math.floor(p.lane / 2) * 16), sxl = p.banner ? s[0] : s[0] + (p.lane % 2 ? 20 : -20) * (p.lane ? 1 : 0); g.globalAlpha = Math.min(1, (1 - k) * 2);
    if (!p.banner && (sxl < 8 || sxl > r.width - 8)) return;   // 画面の外の子の数字は出さない（端に積もっていた）
    const X = Math.max(22, Math.min(r.width - 22, sxl)), Y = Math.max(p.banner ? 70 : 52, y);   // 画面の外に出さない（上は部屋の札の下まで）
    if (p.banner) { g.font = "900 18px system-ui,sans-serif"; const bw = g.measureText(p.txt).width + 16; g.fillStyle = "rgba(20,8,6,0.75)"; g.fillRect(X - bw / 2, Y - 18, bw, 24); g.strokeStyle = p.col; g.lineWidth = 1.5; g.strokeRect(X - bw / 2, Y - 18, bw, 24); g.fillStyle = p.col; g.fillText(p.txt, X, Y); g.globalAlpha = 1; return; }
    g.font = `900 ${p.big ? 17 : 13}px system-ui,sans-serif`; g.lineWidth = 4; g.strokeStyle = "rgba(20,8,6,0.9)"; g.strokeText(p.txt, X, Y); g.fillStyle = p.col; g.fillText(p.txt, X, Y); g.globalAlpha = 1; });
  if (B3.duel || (B3.duelAt && now - B3.duelAt < 2.4)) { const pul = 0.5 + 0.5 * Math.sin(now * 3), vg = g.createRadialGradient(r.width / 2, r.height / 2, Math.min(r.width, r.height) * 0.35, r.width / 2, r.height / 2, Math.max(r.width, r.height) * 0.75);
    vg.addColorStop(0, "rgba(120,0,0,0)"); vg.addColorStop(1, `rgba(120,10,0,${B3.duel ? 0.28 + 0.12 * pul : 0})`); g.fillStyle = vg; g.fillRect(0, 0, r.width, r.height);
    const L = B3.A.lord; if (L && B3.duel) { const c = B3.C.toScreen([L.x, 0.05, L.z]), e = B3.C.toScreen([L.x + 1.4 * (B3.size[L.key] || 1), 0.05, L.z]), rx = Math.abs(e[0] - c[0]); g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = `rgba(255,70,40,${0.5 + 0.3 * pul})`; g.lineWidth = 3; g.beginPath(); g.ellipse(c[0], c[1], rx, rx * 0.4, 0, 0, 7); g.stroke(); g.restore(); }
    const t = now - (B3.duelAt || -9); if (t > 0 && t < 2.4) { const al = t < 0.3 ? t / 0.3 : t > 1.9 ? (2.4 - t) / 0.5 : 1, sc = t < 0.3 ? 1.4 - t / 0.3 * 0.4 : 1, Y = r.height * 0.3;
      g.save(); g.globalAlpha = al; g.fillStyle = "rgba(20,4,2,.78)"; g.fillRect(0, Y - 30, r.width, 52); g.fillStyle = "#c83a24"; g.fillRect(0, Y - 30, r.width, 2); g.fillRect(0, Y + 20, r.width, 2);
      g.translate(r.width / 2, Y); g.scale(sc, sc); g.font = "900 26px 'Zen Antique','Shippori Mincho B1',serif"; g.lineWidth = 5; g.strokeStyle = "#2a0804"; g.strokeText("主の間の決戦", 0, 6); g.fillStyle = "#ffd27a"; g.fillText("主の間の決戦", 0, 6); g.restore(); } }
  if (window.__INVADE25 && typeof INV25 !== "undefined") INV25.overlay(g, now, r);
  else if (r.height > r.width * 1.2 && N && N.heroes) hud25(g, r); }
// 縦画面：下の空いたところに、主と勇者の体力の一覧（2Dの画面と同じ情報）
function hud25(g, r){ const hs = N.heroes.filter(h => h.st !== "dead" && h.st !== "escaped").slice(0, 8), J = { warrior: "⚔", thief: "🗡", priest: "✚", mage: "✦", knight: "♛", hunter: "➶" };
  const rows = Math.ceil(hs.length / 2) + 1, x0 = 10, w = r.width - 20, rh = 17, y0 = r.height - 110 - rows * rh;
  g.fillStyle = "rgba(12,8,6,0.62)"; g.fillRect(x0, y0 - 6, w, rows * rh + 8); g.textAlign = "left"; g.font = "bold 11px system-ui,sans-serif";
  const bar = (x, y, bw, v, col) => { g.fillStyle = "rgba(0,0,0,.7)"; g.fillRect(x, y, bw, 5); g.fillStyle = col; g.fillRect(x, y, bw * Math.max(0, Math.min(1, v)), 5); };
  const L = N.lord; if (L) { g.fillStyle = "#ffe08a"; g.fillText(`👑 主 ${Math.max(0, L.hp)}/${L.max}`, x0 + 6, y0 + 8); bar(x0 + 110, y0 + 2, w - 120, L.hp / L.max, "#f0c040"); }
  hs.forEach((h, k) => { const cx = x0 + 6 + (k % 2) * (w / 2), cy = y0 + rh * (1 + Math.floor(k / 2)) + 8; g.fillStyle = h.st === "in" ? "#ffd9c9" : "#988"; g.fillText(`${J[h.job] || "・"}${h.name}`.slice(0, 6), cx, cy); bar(cx + 78, cy - 6, w / 2 - 92, h.hp / h.max, h.boss ? "#ff8040" : "#e05545"); });
  g.textAlign = "center"; }
// ---- 部屋の切りかえボタン ----
function roomTabs25(){ const t = document.querySelector("#b3d25 .b3tabs"); if (!t || !N) return; const L = lordIdx(S);
  const busy = new Set(N.heroes.filter(h => h.st === "in").map(h => h.walk != null ? h.cor : h.pos));
  let h = `<button data-a="bat3dt">2Dで見る</button><button class="${B3.pin == null ? "on" : ""}" data-b3="auto">自動</button>`;
  for (let i = 0; i <= L; i++) h += `<button class="${B3.pin === i ? "on" : ""}${B3.room === i ? " cur" : ""}" data-b3="${i}">${i === L ? "主の間" : (i + 1) + "部屋"}${busy.has(i) ? "⚔" : ""}</button>`;
  if (t.dataset.h !== h) { t.dataset.h = h; t.innerHTML = h; } }   // 変わったときだけ作りなおす（押している途中のボタンが消えないように）
document.addEventListener("click", ev => { const b = ev.target.closest("[data-b3]"); if (!b || !B3) return; ev.stopPropagation(); const v = b.dataset.b3; B3.pin = v === "auto" ? null : +v; B3.switchAt = -9; roomTabs25(); }, true);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="bat3dt"]'); if (!b) return; ev.stopPropagation(); bat3dOn25 = !bat3dOn25; try { localStorage.setItem("bat3d25", bat3dOn25 ? "1" : "0"); } catch (e) {} if (!bat3dOn25) b3Close25(); render(); }, true);
// ---- つける・はずす ----
function b3Close25(){ const d0 = document.getElementById("dw"); if (d0) d0.classList.remove("b3on"); if (B3) { try { B3.C && B3.C.destroy(); } catch (e) {} B3.box && B3.box.remove(); B3 = null; } }
function b3Mount25(){
  if (window.__INVADE25) return;
  if (!bat3dOn25 || view !== "night" || !N) { if (B3 && (!N || view !== "night")) b3Close25(); return; }
  const dw = document.getElementById("dw"); if (!dw) return;
  if (B3 && B3.N !== N) b3Close25();
  if (!B3) { const box = document.createElement("div"); box.id = "b3d25"; box.innerHTML = `<canvas class="b3cv"></canvas><canvas class="b3ov"></canvas><div class="b3tabs"></div><div class="b3info"></div>`;
    const info = { set textContent(v){ const e = box.querySelector(".b3info"); if (e) e.textContent = v; } };
    const cv = box.querySelector(".b3cv"); dw.appendChild(box);
    B3 = { box, cv, ov: box.querySelector(".b3ov"), N, A: {}, fx: [], pops: [], tgt: {}, ang: {}, spots: {}, hi: (N.hit25 || []).length, size: {}, room: null, roomKey: null, pin: null, follow: true, now: 0 };
    const C = Cave3D24(cv, info, { vk: window.__INVADE25 ? 1.5 : (window.__CV3DVK || 1), actors: frame25, noActorBake: true }); B3.C = C; if (!C) { b3Close25(); return; }
    C.st.scale = 2; C.st.zoom = 0.9;
    const kinds = kinds25(); kinds.forEach(k => { const c = { sp: k.sp, evo: k.evo }; B3.size[k.key] = Math.max(0.8, sclOf24(c) * (SPBOUND24[kitOf24(k.sp)][1] / 1.6)); });
    try { B3.pre = []; S.path.forEach((r, j) => { const k = roomKind25(j); if (!BGSHIP25[k]) return; ["c", "d"].forEach(t => { const im = new Image(); im.src = `bg25/${k}_${t}.webp?v=${BGSHIP25[k]}`; B3.pre.push(im); }); }); } catch (e) {}   /* 部屋を移るとき「描いています」が出ないよう、全部屋の絵を先に読む */
    const i = focus25(); B3.room = i; B3.roomKey = roomKey25(i); setRoom25(i); C.setKinds(kinds, bakeRoom25());
    kinds.forEach(k => { const c = { sp: k.sp, evo: k.evo }, scl = sclOf24(c), msc = Math.min(2.2, 1 + (scl - 1) * 0.6), L = (typeof CHR3D24 !== "undefined" && CHR3D24[k.sp]) || null;
      const bip = ["goblin", "skeleton", "imp", "kobold", "orc", "golem", "human", "demon", "gobx", "lich", "noble"].includes(kitOf24(k.sp));
      const pp = typeof PPU25 !== "undefined" && PPU25[k.sp + ":" + k.evo]; if (L) C.useStrip(k.key, L[Math.min(L.length - 1, k.evo)] || L[0], pp ? pp[0] : 36 * msc / scl, !bip);
      if (window.__INVADE25 && typeof BACK25 !== "undefined" && BACK25[k.sp]) C.useStrip(k.key + "~b", "back/" + k.sp + "_" + Math.min(2, k.evo) + ".webp?v=" + BACK25[k.sp], (typeof BACKPPU25 !== "undefined" && BACKPPU25[k.sp + ":" + Math.min(2, k.evo)]) || (pp ? pp[0] : 36 * msc / scl), !bip); });
    roomTabs25(); }
  else if (B3.box.parentNode !== dw) dw.appendChild(B3.box);
  dw.classList.add("b3on"); roomTabs25(); }
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { b3Mount25(); } catch (e) { console.error(e); } return v; }; }
// 3Dのときは1手をゆっくり（動きが見えるように）
tick = (prev => function (){ if (!bat3dOn25 || !N) return prev.apply(this, arguments);
  clearTimeout(timer); if (!N) return;
  if (B3 && B3.C && !B3.C.bgReady()) { timer = setTimeout(() => tick(), 150); return; }
  // 勇者が部屋に入ってくる途中・敵に向かって歩いている途中は、戦いを少し待つ（入ってすぐ倒れて何も見えない、をなくす）
  if (B3 && B3.A && !N.done) { const walking = Object.values(B3.A).some(a => a.id[0] === "h" && !a.dying && a.al > 0.2 && Math.hypot(a.x - a.tx, a.z - a.tz) > 0.9); const t = Date.now();
    if (B3.t0w == null) B3.t0w = t; if ((t - B3.t0w < (speed === 3 ? 700 : 1500)) || (walking && (B3.holdT == null || t - B3.holdT < (speed === 3 ? 900 : 2000)))) { if (B3.holdT == null) B3.holdT = t; timer = setTimeout(() => tick(), 120); return; } }
  if (B3) B3.holdT = null;
  timer = setTimeout(() => { stepNight5(S, N);
    if (N.done) { render(); timer = setTimeout(() => { if (N && N.done) endRaid(); }, N.lordFight24 ? 3200 : 2400); return; }
    if (Date.now() - touchT > 600) render(); else caveUpdate(); tick(); }, (speed === 3 ? 200 : N.lordFight24 ? 800 : 560) * (window.__B3SLOW || 1)); })(tick);
// 夜の画面のボタン（3D戦闘 ON/OFF）
nightPanel = (prev => function (){ let h = prev.apply(this, arguments); try { h = `<div class="b3t"><button class="mini${bat3dOn25 ? " on" : ""}" data-a="bat3dt">${bat3dOn25 ? "2Dで見る" : "🎥 3Dで見る"}</button></div>` + h; } catch (e) {} return h; })(nightPanel);

// ---- 襲撃の日の昼に、裏で洞窟とキャラを描いて取っておく（夜は読み込むだけ） ----
const bakeRoom25 = () => { const on = {}; ROOMSET25.plain.forEach(k => on[k] = true); delete on.gate; delete on.gate2; return HAI25.room(on); };
let PRE25 = null, PRE25sig = "";
function preKinds25(){ const K = {}, add = (sp, evo) => { const key = sp + ":" + evo; if (!K[key] && SP3D24[kitOf24(sp)]) K[key] = { key, sp, evo }; };
  S.mons.filter(m => m.home != null).forEach(m => add(m.sp, m.evos || 0));
  let lv = 1; try { lv = forecast5(S).lv; } catch (e) {} const t = heroTier(lv, false);
  ["warrior", "thief", "priest", "mage", "hunter", "knight"].forEach(j => add(j, t)); add("knight", Math.max(1, heroTier(lv + 1, true))); add("lord", 0);
  return Object.values(K); }
function prebake25(){
  if (!bat3dOn25 || PRE25 || view !== "day" || !S || N || typeof daysToRaid9 !== "function") return;
  const dr = daysToRaid9(S); if (dr == null || dr > 1) return;
  // 絵を配ってある部屋は焼かない（スマホが重くなるので）。配っていない部屋があるときだけ、前もって焼く
  const L = lordIdx(S), rooms = []; for (let i = 0; i <= L; i++) { if (BGSHIP25[roomKind25(i)]) continue; const k = roomKey25(i); if (!rooms.includes(k)) rooms.push(k); }
  if (!rooms.length) return;
  const kinds = preKinds25(), sig = rooms.join("|") + "#" + kinds.map(k => k.key).join(","); if (sig === PRE25sig) return;
  const cv = document.createElement("canvas"); cv.width = cv.height = 4; let n = 0;
  const C = Cave3D24(cv, null, { vk: window.__CV3DVK || 1, bgOnly: true, budget: 6, onDone: () => { n++; if (n < rooms.length) { C.setRoom(rooms[n]); } else { PRE25sig = sig; C.destroy(); PRE25 = null; } } });
  if (!C) return; PRE25 = C; C.setRoom(rooms[0]); C.setKinds(kinds, bakeRoom25()); }
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { if (view === "day" && !N) setTimeout(prebake25, 1500); else if (PRE25 && N) { PRE25.destroy(); PRE25 = null; } } catch (e) {} return v; }; }

// 26：「迎え撃つ」の2回押しで、同じ場所の「最後まで」が押されて戦闘が飛ぶのを防ぐ（始まって1.5秒は効かない）
{ const _r = render; render = function (){ try { if (N && !N.st25) N.st25 = Date.now(); } catch (e) {} return _r.apply(this, arguments); }; }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="skip"]'); if (!b || !N) return; if (Date.now() - (N.st25 || 0) < 1500) { ev.stopPropagation(); ev.preventDefault(); } }, true);
