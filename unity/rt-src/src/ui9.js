// ================= proto9 画面：ダンジョンの街づくり =================
let S = null, N = null, view = "day", modal = null, stage = null, queue = [], timer = null, speed = 1, DX = null, toastT = null;
let roomSel = null, roomOpen = null, addPick = null, lastRep = null, movePick = null;
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const img = (id, f = 0, cls = "sp", style = "") => (typeof MONANIM !== "undefined" && MONANIM.img(id, f, cls, style)) || `<img class="${cls}" src="${drawSprite(id, f)}" style="${style}" alt="">`;
const roomTitle = (S, i) => { const r = S.path[i]; if (!r) return ""; if (r.kind === "lord") return "主の間"; if (r.kind === "dead") return "🌀行き止まり"; if (i === 0) return "入口" + (r.pol ? POL13[r.pol].icon : ""); if (r.kind === "den") return `第${i}の間${r.pol ? POL13[r.pol].icon : ""}`; const F = facOf9(r); return F ? F.icon + F.name : "部屋"; };
const traitName = r => r && r.trait && TRAIT7[r.trait] && r.trait !== "entrance" ? TRAIT7[r.trait].icon + TRAIT7[r.trait].name : "";
// 洞窟の中での動き方：施設＝仕事
function animCls(m){
  if (!S || m.home == null) return ""; const r = S.path[m.home]; if (!r) return "";
  if (restLeft9(S, m)) return "an-sleep";
  const f = r.fac; if (f === "bed") return "an-sleep"; if (f === "mine") return "an-work"; if (f === "train") return "an-fight"; if (f === "watch") return "an-glare"; if (f === "nest") return "an-happy";
  const md = moodOf(S, m); return md > 0 ? "an-happy" : md < 0 ? "an-sad" : "";
}
function woundLine(m, i){ return restLeft9(S, { ...m, home: i }) ? `<small class="wl">💤 <span class="bad">休み あと${m.rest}日</span>（💤寝床なら すぐ元気）</small>` : ""; }

// ---------- 保存（この端末＋アカウント） ----------
let facOpen = null;
let title = true, altar = false, altarSel = "dp", diffScr = false, diffSel = 0;   // 起動したらまずタイトル（メインメニュー）
let SAVED_AT = 0, CLOUD = null, cloudBusy = false, cloudLast = "", cloudTimer = null;
const payload = () => ({ S, UID5 });
function save(){
  SAVED_AT = Date.now();
  try { localStorage.setItem(SAVE9, JSON.stringify({ ...payload(), at: SAVED_AT })); } catch (e) {}
  if (CLOUD) { clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudPush, 1200); }
}
async function cloudPush(){
  if (!CLOUD) return; if (cloudBusy) { cloudTimer = setTimeout(cloudPush, 800); return; }
  const json = JSON.stringify(payload()); if (json === cloudLast) return;
  cloudBusy = true; try { await CLOUD.set({ json, at: SAVED_AT }); cloudLast = json; } catch (e) {} cloudBusy = false;
}
function applySave(d){ if (d && d.S && d.S.v === 1 && d.S.day) { S = d.S; UID5 = Math.max(UID5, d.UID5 || 1); ensureRoom7(S); metaOf8(S); } }
function load(){ try { const d = JSON.parse(localStorage.getItem(SAVE9)); if (d) { applySave(d); SAVED_AT = d.at || 0; } } catch (e) {} if (!S || !S.day) S = newRun9(); if (!S.seed) S.seed = 1 + Math.floor(Math.random() * 99999); metaOf8(S); ensureRoom7(S); syncNight9(S); }
async function cloudInit(){
  try {
    if (!window.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    const id = user && await user.id(); if (!db || !id) return;
    const ref = db.doc("data/users/" + id + "/proto10"); const snap = await ref.get();
    if (snap.exists) { const b = snap.data(); if (b && b.json && (b.at || 0) > SAVED_AT && view !== "night") { applySave(JSON.parse(b.json)); SAVED_AT = b.at; cloudLast = b.json; try { localStorage.setItem(SAVE9, JSON.stringify({ ...payload(), at: SAVED_AT })); } catch (e) {} render(); } else if (b && b.json) cloudLast = b.json; }
    CLOUD = ref; if (!snap.exists || ((snap.data() || {}).at || 0) < SAVED_AT) cloudPush();
  } catch (e) {}
}

// ---------- 昼のパネル ----------
const JOB_TIP = { hunter: "遠視で迷わず待ち伏せも見抜く・弓", warrior: "打たれ強い", thief: "罠を外す・宝を盗む", priest: "回復する（死霊に強い）", mage: "部屋の全員を焼く", knight: "名のある勇者" };
function dayHead(){
  const dr = daysToRaid9(S), boss = S.fc && S.fc.boss;
  const tm = S.fc && S.fc.time && intel9(S) ? (S.fc.time === "day" ? "☀昼" : "🌙夜") : "";
  const raid = (dr === 0 ? `<b class="bad">⚔ 今日 襲撃！${tm ? "（" + tm + "）" : ""}${boss ? "（ボス）" : ""}</b>` : dr != null ? `⚔ 次の襲撃まで <b class="gold">あと${dr}日</b>` : "") + (S.scoutDay === S.day ? `　<b class="bad">👣 偵察が近づいている</b>` : "");
  const skip = dr != null && dr >= 2 && !tutOn() ? `<button class="skipb" data-a="skipraid">⏩ 襲撃の日まで</button>` : "";
  return `<div class="daybox"><div class="dayl"><b>📅 ${S.day}日目</b>${skip}<span class="hint"> / ${CONTRACT_LEN9}日の契約${S.contract.lv > 1 ? `（${S.contract.lv}回目）` : ""}</span></div><div>${raid}</div><div class="cal">${RAID_DAYS9.map(d => `<i class="${d < S.day ? "past" : d === S.day ? "now" : ""} ${[15, 30].includes(d) ? "boss" : ""}" style="left:${(d - 1) / (CONTRACT_LEN9 - 1) * 100}%"></i>`).join("")}<b style="left:${(S.day - 1) / (CONTRACT_LEN9 - 1) * 100}%"></b></div></div>`;
}
function raidBox(){
  const fc = forecast9(S), eye = intel9(S), dr = daysToRaid9(S);
  if (dr == null) return "";
  const n = fc.jobs.length + (fc.boss ? 1 : 0);
  let h = `<div class="fc"><div><b>次に来る勇者</b>${eye ? ` Lv${estLv17(S, fc)}` : ""}${fc.boss ? ' <span class="bad">＋名のある勇者</span>' : ""}</div>`;
  if ((S.rivals || []).length) h += `<div class="hint bad">🗡 因縁：${S.rivals.map(r => `${esc(r.name)}（${JOB5[r.job].name}・${r.times + 1}回目）`).join("・")}</div>`;
  // 見張りがいなくても、前の日には「うわさ」で顔ぶれと狙いがわかる（対策を考える時間をつくる）。見張りがいれば何日も前から、強さ・スキル・時間まで
  const rumor = !eye && dr <= 1;
  if (!eye && !rumor) h += `<div class="jobs">${Array(n).fill('<span class="unk">？</span>').join("")}</div><div class="hint">${n}人。<b>前の日</b>になると、うわさで顔ぶれがわかる。👁見張る子がいれば、今すぐ・もっとくわしく見える${facUnlocked9(S, "watch") ? "" : "（見張り台は1回襲撃をしのぐと作れる）"}</div>`;
  else { const cnt = {}; fc.jobs.forEach(j => cnt[j] = (cnt[j] || 0) + 1);
    h += `<div class="jobs">${fc.jobs.map(j => img(j, heroTier(fc.lv))).join("")}${fc.boss ? img("knight", heroTier(fc.lv, true)) : ""}</div><div class="hint">${Object.keys(cnt).map(j => `<b>${JOB5[j].name}×${cnt[j]}</b>：🎯${heroIntent15(S, j)}`).join("<br>")}${fc.boss ? `<br><b>名のある勇者</b>：🎯${heroIntent15(S, "warrior", true)}` : ""}</div>${rumor ? `<div class="hint">（うわさ。👁見張る子がいれば、強さ・スキル・来る時間までわかる）</div>` : ""}`;
    if ((eye || rumor) && fc.events && fc.events.length) h += `<div class="hint gold">${fc.events.slice(-3).map(e => "⛰ " + esc(e.t || e)).join("<br>")}</div>`;
    if (eye >= 3) h += `<div class="hint">準備の分：攻撃×${fc.buff.atk.toFixed(2)}・体力×${fc.buff.hp.toFixed(2)}</div>`; }
  return h + `</div>`;
}
// 朝の「倒した ○」を夜の結果画面（raidResult15＝倒れた勇者の数）と同じ数え方にする。
// rt版の夜はリアルタイム側が勇者を倒すので N.kills（1手の計算で倒したときだけ積む）にほとんど入らず、
// 結果「2/2人を倒した」→朝「倒した 0」、「4/4」→「倒した 2」とずれていた（Q）。勇者の st を数えればどちらの夜でも合う
{ const _en9k = endNight8; endNight8 = function (S0, N0) { const o = _en9k.apply(this, arguments);
  try { if (o && N0 && N0.heroes && !N0.scout) o.kills = N0.heroes.filter(h => h.st === "dead").length; } catch (e) {} return o; }; }
function repBox(){
  const r = lastRep; if (!r) return "";
  let h = `<div class="box lastres"><b>🌅 ${r.day}日目のふりかえり</b>`;
  if (r.raid && r.raid.rivalDown) h += `<div class="gold">🗡 因縁の${r.raid.rivalDown.map(x => esc(x.name)).join("・")}をついに倒した！（+${r.raid.rivalDown.reduce((a, x) => a + x.g, 0)}）</div>`;
  if (r.raid && !r.raid.lordDown && r.raid.escaped) h += `<div class="hint">逃げた勇者は名前を覚えて、また挑んでくる</div>`;
  if (r.scout) h += `<div>👣 昼の偵察：${r.scout.escaped ? `<span class="bad">${r.scout.escaped}人に逃げられた（次の襲撃は対策してくる）</span>` : `<span class="good">全員たおした（次の勇者は様子を知らない）</span>`}</div>`;
  if (r.raid) h += `<div>${r.raid.lordDown ? '<span class="bad">主が倒れた…</span>' : `⚔ 襲撃をしのいだ！ 倒した <b>${r.raid.kills}</b>・逃げた ${r.raid.escaped}　<span class="gold">+${fmt8(S.gain23 && S.gain23.n === S.raidNo ? S.gain23.v : r.raid.dp)}</span>`}</div>`;   /* 💎は結果の画面と同じ「実際に増えた分」（S.gain23）。前は夜の稼ぎに割合をかけ直した数で、結果「+1388」→朝「+1395」とずれた（Q） */
  h += `<div>💎 掘った <span class="gold">+${fmt8(r.dp)}</span>${r.mined.length ? `（${r.mined.length}体）` : ""}${r.trained.length ? `　⚔️ 鍛えた ${r.trained.length}体` : ""}</div>`;
  if (r.mas18 && r.mas18.length) h += `<div class="mas18l">${r.mas18.map(([m, k, n]) => `<span class="mas18">${esc(m.nick)} ${ROLEI18[k][0]}${ROLEI18[k][1]}${MAS22(n)}${n === 2 ? `　技「${TECH18[k][0]}」を覚えた！` : ""}</span>`).join("")}</div>`;
  if (r.lvups.length) h += `<div class="good" style="font-size:12px">⬆ ${[...new Set(r.lvups)].map(m => `${esc(m.nick)} Lv${m.lv}`).join("　")}</div>`;
  const rest = S.mons.filter(m => restLeft9(S, m)); if (rest.length) h += `<div style="font-size:12px"><span class="bad">💤 休み</span> ${rest.map(m => esc(m.nick)).join("・")} <span class="hint">→💤寝床ならすぐ元気</span></div>`;
  if (r.unlocked && r.unlocked.length) h += `<div class="gold">🔓 新しい部屋：${r.unlocked.map(k => FAC9[k].icon + FAC9[k].name).join("・")}</div>`;
  h += `</div>`;
  if (queue.length) h += `<button class="main" data-a="next" style="width:100%">✨ 見る（${queue.length}）</button>`;
  return h;
}
function dayPanel(){
  if (roomSel != null && S.path[roomSel]) return roomSheet(roomSel);
  const bench = S.mons.filter(m => m.home == null);
  let h = dayHead() + repBox() + raidBox();
  if (bench.length) h += `<div class="box bad">控えに${bench.length}体いる（部屋に置かないと働かないし戦わない）${S.path.some((r, i) => r.kind === "den" && residents5(S, i).length < capOfSlot7(S, i)) ? `<button class="main" data-a="autoplace" style="width:100%;margin-top:4px">🪄 空いている部屋におまかせで置く</button>` : `<button class="main" data-a="dig" style="width:100%;margin-top:4px">⛏ 部屋がいっぱい：新しい部屋を掘る</button>`}</div>`;
  if (S.report && S.report.room && S.report.room.length) { const imp = S.report.room.filter(e => e.kind !== "good").slice(0, 4);
    if (imp.length) h += `<div class="hint gold">けさの洞窟</div>` + imp.map(e => `<div class="ev ${e.kind}" data-room="${e.room}">${e.sps.map(sp => img(sp, 0, "sp", "width:22px;height:22px")).join("")}<span>${esc(e.text)}</span></div>`).join(""); }
  h += `<div class="hint">大部屋をタップ：住ませる子・施設・部屋の方針を決める</div>`;
  return h;
}
// ---------- 部屋シート ----------
function gainText(m, i){ const g = jobGain9(S, m, i) || {}; return g.dp ? `💎+${g.dp}/日` : g.xp && S.path[i].fac === "train" ? `⚔️経験+${g.xp}/日` : g.eye ? `👁 見張り+${g.eye}` : S.path[i].fac === "bed" ? "💤" : ""; }
function roomSheet(i){
  const r = S.path[i], f = floorOf(S, i), T = THEME7[themeOf7(S, i)], res = residents5(S, i), cap = capOfSlot7(S, i), F = facOf9(r);
  let h = `<div class="rshead"><b>${esc(roomTitle(S, i))}</b><span class="hint">B${f + 1} ${T.name} ${T.tags.map(t => TAG7[t] + t).join("")}${traitName(r) ? "・" + traitName(r) : ""}</span><span class="sp"></span><button class="rsx" data-a="rsclose">✕</button></div>`;
  h += `<div class="hint">${F.text}${f ? `　👑主の加護 攻撃・体力+${Math.round(depthBuff7() * f * 100)}%` : ""}</div>`;
  if (traitOf(r) && r.trait !== "entrance") h += `<div class="hint">${traitOf(r).icon}${traitOf(r).name}：${traitOf(r).text}</div>`;
  if (addPick != null) {
    const a = S.mons.find(o => o.id === addPick);
    if (a) return h + `<div class="lab">満室。だれと入れ替える？</div>` + res.map(o => `<div class="row rsm">${img(o.sp, o.evos, "sp", "width:36px;height:36px")}<div class="tx"><b>${esc(o.nick)}</b> ${monName5(o)} Lv${o.lv}<small>${esc(a.nick)}→ここ ${MOOD_FACE(moodAt(S, a.sp, i))}　${esc(o.nick)}→${a.home == null ? "控え" : esc(roomTitle(S, a.home)) + " " + MOOD_FACE(moodAt(S, o.sp, a.home))}</small></div><div class="fb"><button class="main" data-a="rswap" data-id="${o.id}">入れ替え</button></div></div>`).join("") + `<button data-a="rsback">← もどる</button>`;
    addPick = null;
  }
  h += `<div class="rs-res"><div class="lab">住んでいる ${res.length}/${cap}</div>` + (res.length ? res.map(m => { const w = moodWhy(m.sp, i);
    return `<div class="row rsm"><span class="bigface">${restLeft9(S, m) ? "💤" : w.face}</span><span data-a="mon" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:36px;height:36px")}</span><div class="tx" data-a="mon" data-id="${m.id}"><b>${esc(m.nick)}</b> ${monName5(m)} Lv${m.lv} <span class="gold">${gainText(m, i)}</span><small class="why">${w.html}</small>${woundLine(m, i)}</div><div class="fb"><button data-a="rout" data-id="${m.id}">外す</button></div></div>`; }).join("") : `<div class="hint">だれもいない</div>`) + `</div>`;
  if (r.fac === "nest") {
    if (res.length >= 2) { const p = mixPreview7(S, res[0], res[1]), known = p.sp && (S.dex.includes(p.sp) || !p.special);
      h += `<div class="box mixp">${img(res[0].sp, res[0].evos, "sp", "width:40px;height:40px")}<b>＋</b>${img(res[1].sp, res[1].evos, "sp", "width:40px;height:40px")}<b>→</b>${p.sp ? (known ? img(p.sp, 0, "sp", "width:40px;height:40px") : '<b style="font-size:30px">❔</b>') : "？"}<div class="mixt">${p.sp ? `<b>${known ? MON[p.sp].forms[0][0] : "？？？"}</b>${p.plus ? ` <span class="gold">+${p.plus}</span>` : ""}　${p.ok ? '<span class="good">配合できる（2体はいなくなり1体の子が生まれる）</span>' : `<span class="bad">${p.why}</span>`}` : ""}</div></div>${p.ok ? `<button class="main" data-a="nestmix" style="width:100%">🥚 配合する</button>` : ""}`; }
    else h += `<div class="hint">2体住ませると配合できる</div>`;
  }
  const cand = S.mons.filter(m => m.home !== i).sort((a, b) => (a.home != null) - (b.home != null) || moodAt(S, b.sp, i) - moodAt(S, a.sp, i) || b.lv - a.lv);
  if (cand.length) h += `<div class="lab">ここに住ませる</div>` + cand.map(m => { const full = res.length >= cap;
    return `<div class="row rsm"><span class="bigface">${MOOD_FACE(moodAt(S, m.sp, i))}</span>${img(m.sp, m.evos, "sp", "width:36px;height:36px")}<div class="tx"><b>${esc(m.nick)}</b> ${monName5(m)} Lv${m.lv} <span class="gold">${gainText(m, i)}</span><small>${m.home == null ? '<span class="bad">控え</span>' : "いま " + esc(roomTitle(S, m.home)) + " B" + (floorOf(S, m.home) + 1)}</small></div><div class="fb"><button class="${full ? "" : "main"}" data-a="radd" data-id="${m.id}">${full ? "入れ替え" : "ここへ"}</button></div></div>`; }).join("");
  if (i !== 0) h += `<div class="lab">部屋を作りかえる（DP ${REFIT_COST9}）</div><div class="roles">${FAC9_IDS.filter(k => k !== "dead" && (r.side != null) === SIDE_FAC11.includes(k)).map(k => facUnlocked9(S, k) ? `<button class="${r.fac === k ? "on" : ""}" data-a="refit" data-v="${k}" ${r.fac !== k && S.dp < REFIT_COST9 ? "disabled" : ""}>${FAC9[k].icon}${FAC9[k].name}</button>` : `<button disabled>🔒${FAC9[k].name}</button>`).join("")}</div>`;
  return h;
}
function monRow(m){
  const f = formOf(m);
  return `<div class="row" data-a="mon" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(m.nick)}</b> ${f[0]}${m.plus ? `<span class="gold">+${m.plus}</span>` : ""} Lv${m.lv}${roleTag(m.sp)}<small>${restLeft9(S, m) ? '<span class="bad">💤休み</span> ' : ""}${m.home != null ? MOOD_FACE(moodOf(S, m)) + " " + esc(roomTitle(S, m.home)) + " B" + (floorOf(S, m.home) + 1) : '<span class="bad">控え</span>'}</small><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>`;
}
function monsModal(){ return `<h2>👾 魔物（${S.mons.length}）</h2>` + (S.mons.length >= 2 ? `<button class="main" data-a="mixopen" style="width:100%;margin-bottom:6px">🥚 配合する</button>` : "") + S.mons.slice().sort((a, b) => (a.home == null) - (b.home == null) || b.lv - a.lv).map(m => monRow(m)).join("") + `<button data-a="close">閉じる</button>`; }
function moveModal(){
  const m = S.mons.find(o => o.id === movePick); if (!m) return `<button data-a="close">閉じる</button>`;
  return `<h2>${img(m.sp, m.evos, "sp", "width:32px;height:32px")}${esc(m.nick)}の部屋</h2><div class="hint">顔は住んだときの機嫌</div>` + S.path.map((r, i) => r.kind !== "den" ? "" : `<div class="row rsm ${m.home === i ? "on" : ""}" data-a="moveto" data-v="${i}"><span class="bigface">${MOOD_FACE(moodAt(S, m.sp, i))}</span><div class="tx"><b>${esc(roomTitle(S, i))}</b> B${floorOf(S, i) + 1} <span class="gold">${gainText(m, i)}</span><small>${residents5(S, i).length}/${capOfSlot7(S, i)}${m.home === i ? "　いまここ" : ""}</small></div></div>`).join("") + `<div class="pk">${m.home != null ? `<button data-a="rout" data-id="${m.id}">控えへ</button>` : ""}<button data-a="close">閉じる</button></div>`;
}

// ---------- 店 ----------
// 買った子の行き先：層に空きがなければ、主の間（コストが入れば）。前は層が満員だと、主の間が「コスト 0/32」で空いていても控えに回っていた（Q）。
// おまかせの試算・並べ直し（bestRoom9 そのもの）は変えない：買ったとき・大物を呼んだときだけ（エージェントT）
function buyRoom9(S0, sp, m){
  const b = bestRoom9(S0, sp, m); if (b != null) return b;
  try { if (typeof COST_ON31 !== "undefined" && COST_ON31) { const li = lordIdx(S0); if (li >= 0 && ok31(S0, li, m || { sp })) return li; } } catch (e) {}
  return null;
}
// 配合で生まれた子の行き先：親（1体目）のいた部屋にコストが入ればそこ。入らなければ買ったときと同じ決め方（空きのある層→主の間→控え）。
// 前はコストを見ずに親の部屋へ入れ、あとで上限ごえの並べ直し（fixCost31）で黙って第5層へ移っていた（Q）。ex：同時にいなくなる親（予告のとき）
function mixHome9(S0, home, m, ex){
  const h0 = m.home; m.home = null;
  try { if (home != null && S0.path[home] && S0.path[home].kind === "den" && (typeof ok31 !== "function" || ok31(S0, home, m, ex))) return home; return buyRoom9(S0, m.sp, m); }
  catch (e) { return home; } finally { m.home = h0; }
}
const homeName9 = i => i == null ? "🪑 控え（空きがない）" : S.path[i] && S.path[i].kind === "lord" ? "👑 主の間" : roomTitle(S, i);
function shopFit(sp, o){
  const b = buyRoom9(S, sp, o ? { sp, sk: o.sk || {}, lv: 1, evos: 0, plus: 0, quirk: "brave", exp: 0 } : { sp });   /* 買ったときと同じ見積もりで（スキル込み） */
  const lord = b != null && S.path[b] && S.path[b].kind === "lord";
  return `<div class="fits">${S.floors.map((F, f) => `<span class="fit">B${f + 1}${MOOD_FACE(moodTheme7(sp, F.theme))}</span>`).join("")}</div><div class="hint fitto">${b == null ? '<span class="bad">空きなし→控え</span>' : lord ? (tooBig31(S, { sp }) ? '<b class="lord9">→ 👑主の間に住む（大物：層の天井に入らない）</b>' : '<b class="lord9">→ 👑主の間に住む（層に空きがない）</b><br><small>部屋を掘る・広げると層へ移る</small>') : `→ ${esc(roomTitle(S, b))} B${floorOf(S, b) + 1} ${MOOD_FACE(moodAt(S, sp, b))}`}</div><div class="hint">${prefText(sp)}</div>`;
}
function shopModal(){
  return `<h2>🛒 魔物を呼ぶ</h2><div class="hint">毎朝入れかわる。同じ種族でもスキルが違う。買った子はおまかせで空いている部屋に住む</div>
    <div class="grid3">${S.shop.map((o, i) => { const D = MON[o.sp]; return `<div class="shopc" ${o.sold ? 'style="opacity:.35"' : ""}>${img(o.sp)}<b>${D.forms[0][0]}</b><div>★${D.star}${roleTag(o.sp)}</div>${shopWhy13(o)}<div class="sks">${Object.keys(o.sk || {}).map(k => skChip10(k, 1)).join("")}</div><div class="hint">🍖食費 ${FOOD16({ sp: o.sp, lv: 1 })}/日〜</div>${shopFit(o.sp, o)}<button data-a="dexsp" data-v="${o.sp}" style="min-height:28px;font-size:11px">くわしく</button>${o.sold ? "<b>済</b>" : `<button class="main" data-a="buy" data-v="${i}" ${S.dp < price5(o.sp, o) ? "disabled" : ""}>DP ${price5(o.sp, o)}</button>`}</div>`; }).join("")}</div>
    <div class="pk"><button data-a="reroll" ${S.dp < reroll5Cost(S) ? "disabled" : ""}>入れかえ ${reroll5Cost(S)}</button><button data-a="mixsel">🥚 配合の早見表</button></div>
    <button data-a="close">閉じる</button>`;
}
// ---------- 掘る ----------
let digSel = { theme: null, fac: "mine" };
function digModal(){
  const nf = needNewFloor(S), ch = digChoices7(S);
  if (nf && !ch.includes(digSel.theme)) digSel.theme = null;
  if (!facUnlocked9(S, digSel.fac)) digSel.fac = "mine";
  const who = tags => { const f = S.mons.filter(m => prefOf(m.sp).like.some(t => tags.includes(t))), hh = S.mons.filter(m => prefOf(m.sp).dis.some(t => tags.includes(t)));
    return (f.length ? `<br><span class="good">喜ぶ：${[...new Set(f.map(m => monName5(m)))].join("・")}</span>` : "") + (hh.length ? `<br><span class="bad">いやがる：${[...new Set(hh.map(m => monName5(m)))].join("・")}</span>` : ""); };
  let h = `<h2>⛏ 部屋を掘る <span class="gold">DP ${digCost7(S)}</span></h2>`;
  if (S.path.length >= MAX_PATH) return h + `<div class="box">部屋はこれ以上掘れない（最大${MAX_PATH}部屋）。部屋を開いて「広げる」と、定員と施設の枠が増える</div><button data-a="close">閉じる</button>`;
  h += `<div class="lab2">${nf ? "① " : ""}なんの部屋にする？</div><div class="roles">${FAC9_IDS.map(k => facUnlocked9(S, k) ? `<button class="${digSel.fac === k ? "on" : ""}" data-a="digfac" data-v="${k}">${FAC9[k].icon}${FAC9[k].name}</button>` : `<button disabled>🔒${FAC9[k].name}</button>`).join("")}</div><div class="hint">${FAC9[digSel.fac].text}</div>`;
  if (nf) h += `<div class="lab2">② 下の層の環境（この層の部屋みんなに効く）</div>` + ch.map(k => { const T = THEME7[k];
    return `<div class="row pick ${digSel.theme === k ? "on" : ""}" data-a="digth" data-v="${k}" style="border-color:${T.col}"><span class="swatch" style="background:url(${CAVE8[k].floor}) 0 0/24px;image-rendering:pixelated"></span><div class="tx"><b>${T.name}</b> ${T.tags.map(t => TAG7[t] + t).join(" ")}<small>${who(T.tags)}</small></div></div>`; }).join("");
  else h += `<div class="hint">主の間の手前に、新しい部屋ができる（特徴はランダム）</div>`;
  const ok = (!nf || digSel.theme) && S.dp >= digCost7(S);
  return h + `<div class="pk"><button data-a="close">やめる</button><button class="main" data-a="dig3" ${ok ? "" : "disabled"}>⛏ 掘る</button></div>`;
}
// ---------- 主 ----------
// 回復のボタン。💎が足りないと払える分だけ回るので、そのときは「全回復」と書かない（Q：「全回復💎138」で61→199/300しか戻らなかった）。
// 足りないときは「回復（💎○で+○）」の1つだけにする（半分・全部の両方に同じ値段が並ぶと、どちらを押しても同じで迷う）
function healBtns9(){
  const mx = lordMax5(S), hp = S.lord.hp, half = Math.max(0, Math.round(mx * 0.5 - hp)), full = Math.max(0, mx - hp), dp = Math.max(0, Math.floor(S.dp));
  const part = (a) => dp <= 0 ? `<button disabled>回復（💎が足りない）</button>` : `<button data-a="${a}">回復（💎${dp}で+${dp}）</button>`;
  if (full <= 0) return `<button data-a="heal" disabled>体力は満タン</button>`;
  if (half > 0 && dp < half) return part("healh28");
  const hb = half > 0 ? `<button data-a="healh28">半分まで回復（💎${half}）</button>` : "";
  return hb + (dp >= full ? `<button data-a="heal">全回復（💎${full}）</button>` : part("heal"));
}
function lordModal(){
  const M = metaOf8(S);
  return `<h2>👑 主（あなた）</h2><div class="card"><div class="big">${img("lord", lordTier(), "sp", "width:112px;height:112px")}</div><div>Lv${S.lord.lv}<br>体力 ${S.lord.hp}/${lordMax5(S)}<br>攻撃 ${lordAtk5(S)}${lordNight18(S).atk > lordAtk5(S) ? `<span class="good">（夜は${lordNight18(S).atk}）</span>` : ""}<br>🔰結界 ${lordNight18(S).ward}<div class="hint">倒れたら転生（魂は残る。<b>💎と魔物とダンジョンは消える</b>）。毎朝およそ2割回復。結界は襲撃ごとに張りなおし、先にダメージを吸う。魔物が強いほど結界も夜の攻撃も強くなる</div></div></div>
    <div class="pk">${healBtns9()}<button data-a="train" ${S.dp < train5Cost(S) ? "disabled" : ""}>鍛える ${train5Cost(S)}</button></div>
    <div class="box">📜 契約：${CONTRACT_LEN9}日のあいだダンジョンを守りきる。${CONTRACT_LEN9}日目の夜に最後の大襲撃が来る</div>
    <div class="hint">👻魂 ${M.souls}（タイトルの🔮主に刻むで使う）</div>
    <div class="box">しのいだ襲撃 <b class="gold">${S.raidsWon || 0}</b>回・転生${M.runs}回</div>
    <details class="dz27"><summary>⚠ やり直し（転生・全部消す）</summary><button data-a="giveup" style="background:transparent;color:var(--dim)">今すぐ転生する（魂 +${soulsFor8(S)}）</button><button data-a="wipe" style="background:transparent;color:var(--red,#e66)">🗑 全部消して最初から</button></details>
    <button data-a="close">閉じる</button>`;
}
function contractModal(){
  return `<h2>📜 契約達成！</h2><div class="box gold" style="text-align:center;font-size:16px">${CONTRACT_LEN9}日 守りきった！</div>${S.newDiff18 != null ? `<div class="box good" style="text-align:center">🔓 難易度「${DIFF15[S.newDiff18].icon}${DIFF15[S.newDiff18].name}」が開いた！（次の周回から選べる）</div>` : ""}<div class="hint">次の契約へ進んでも、ここで転生しても、開いた難易度と契約の報酬はもらえる</div><div class="hint">このダンジョンのまま次の契約へ進める。次の勇者はもっと強い。</div><div class="box">👻 契約の報酬 +${soulsRate15(S, 10 + 10 * S.contract.lv)}<br>💎 手元のDP <b>${S.dp}</b> はそのまま次の契約へ持っていける</div>
    <button class="main" data-a="contnext" style="width:100%">次の契約へ（${S.contract.lv + 1}回目）</button><button data-a="giveup">ここで転生する</button>`;
}
function awayModal(r){
  const t = Math.round(r.ms / 60000), tt = t >= 60 ? Math.floor(t / 60) + "時間" + (t % 60 ? (t % 60) + "分" : "") : t + "分";
  let h = `<h2>🌙 留守のあいだに</h2><div class="hint">${tt}のあいだに${r.days}日すぎた（5分で1日・最大${AWAY_CAP9}日）</div><div class="box">DP <span class="gold">+${fmt8(r.dp)}</span>${r.raids.length ? `<br>⚔ 襲撃 ${r.raids.length}回：${r.raids.map(x => `${x.day}日目 ${x.down ? "主が倒れた" : `倒した${x.kills}`}`).join("・")}` : ""}</div>`;
  if (r.lvups.length) { const c = {}; r.lvups.forEach(m => c[m.id] = m); h += `<div class="good">⬆ ${Object.values(c).map(m => `${esc(m.nick)} Lv${m.lv}`).join("　")}</div>`; }
  if (r.lordDown) return h + `<button class="main" data-a="awaydown" style="width:100%">次へ</button>`;
  return h + `<button class="main" data-a="close" style="width:100%">おかえり</button>`;
}

function rebirthModal(){
  const got = soulsFor8(S), M = metaOf8(S);
  return `<h2>👑 主が倒れた…</h2><div class="box">${Math.max(1, S.day - 1)}日目まで生きのびた。しのいだ襲撃 <b class="gold">${S.raidsWon || 0}</b>回（これまでの最高 ${Math.max(M.bestNight, S.raidsWon || 0)}回）</div>
    <div class="box gold" style="text-align:center;font-size:18px">👻 魂 +${got}</div>
    <div class="hint">魔物も部屋もゼロにもどる。でも魂と📕魔王の書の強化と図鑑は残る</div>
    <button class="main" data-a="rebirth" style="width:100%">転生する</button>`;
}
// ---------- 夜（襲撃） ----------
function nightPanel(){
  const live = N.heroes.filter(h => h.st === "in" || h.st === "wait").length;
  return (N.scout ? `<div class="box">☀ <b>昼の偵察</b>：倒せば次の勇者は様子を知らないまま。逃すと対策してくる</div>` : "") + `<div class="ctl"><button class="${speed === 1 ? "on" : ""}" data-a="spd" data-v="1">×1</button><button class="${speed === 3 ? "on" : ""}" data-a="spd" data-v="3">×3</button><button data-a="skip">最後まで</button></div><div class="hint">🎥で先頭の勇者を追う・上のB1/B2で層を見る</div>
    <div class="heroes">${N.heroes.map(h => `<div class="hc ${h.st === "dead" ? "dead" : h.st === "escaped" ? "esc" : ""}">${img(heroId(h), heroTier(h.lv, h.boss))}<div style="flex:1;min-width:0">${esc(h.name)}<span class="hski">${Object.keys(h.sk || {}).map(k => HSK10[k] ? HSK10[k].icon : "").join("")}</span>${h.walk != null ? "🚶" : ""}<div class="bar"><i style="width:${h.hp / h.max * 100}%"></i></div></div></div>`).join("")}</div>
    <div class="hint">残り${live}人・倒した${N.kills.length}・👑${N.lord.hp}</div>
    <div class="log" id="log">${N.events.slice(-30).map(e => `<div class="${e.kind === "kill" ? "k" : e.kind === "esc" || e.kind === "bad" ? "e" : e.kind === "combo" ? "c" : ""}">${e.who ? `<b>${esc(e.who)}</b>「${esc(e.text)}」` : esc(e.text)}</div>`).join("")}</div>`;
}
let dayRep = null;
function nextDay(){
  if (S.ended || S.contractDone) return;
  roomSel = roomOpen = null; addPick = null;
  dayRep = newRep9(); dayJobs9(S, dayRep);
  if (caveFloor < 0) caveFloor = 0;
  if (isRaid9(S)) { N = startRaid9(S); N.pops = []; view = "night"; CV.heroes = {}; caveFollow = true; stage = { k: "raid", step: 0 }; sfx16("horn"); render(); return; }
  if (S.scoutDay === S.day) { N = startScout9(S); N.pops = []; view = "night"; CV.heroes = {}; caveFollow = true; render(); tick(); return; }
  dayRep.room = morning7(S);
  closeDay();
}
function tick(){ clearTimeout(timer); if (!N) return; timer = setTimeout(() => { stepNight5(S, N); if (N.done) { render(); timer = setTimeout(() => { if (N && N.done) endRaid(); }, speed === 3 ? 500 : 900); return; } if (Date.now() - touchT > 600) render(); else caveUpdate(); tick(); }, speed === 3 ? 130 : 300); }
function endRaid(){
  clearTimeout(timer);
  if (N.scout) { const o = endScout9(S, N); N = null; view = "day"; dayRep.scout = o; dayRep.lvups.push(...o.lvups); dayRep.room = morning7(S); closeDay(); return; }
  const res = raidResult15(S, N);
  const out = endRaid9(S, N); N = null; view = "day";
  dayRep.raid = out; dayRep.lvups.push(...out.lvups); dayRep.evos.push(...out.evos); dayRep.room = out.room;
  closeDay(); res.dp = out.dp; res.stolen = out.stolen || 0; res.map = out.mapAdd || 0; res.ach = out.ach || []; stage = { k: "result", step: 0, ...res }; sfx16(out.lordDown ? "lose" : "win"); render();
}
// 襲撃の日の朝まで一気に進める（偵察が来る日・進化があれば止まる）
function skipToRaid(){
  if (S.ended || S.contractDone || N) return;
  roomSel = roomOpen = null; addPick = null;
  const sum = newRep9(); sum.skills = []; sum.skFull = []; sum.multi = 0; sum.from = S.day;
  while (daysToRaid9(S) > 0 && !S.ended && !S.contractDone) {   // 偵察の日も飛ばす（偵察はその場で決着）
    const r = runDay9(S); sum.multi++; sum.day = r.day; sum.dp += r.dp; ["mined", "trained", "lvups", "evos", "unlocked"].forEach(k => sum[k].push(...(r[k] || []))); sum.skills.push(...(r.skills || [])); sum.food = (sum.food || 0) + (r.food || 0); sum.hungry = sum.hungry || r.hungry; sum.skFull.push(...(r.skFull || []));
    if (r.evos.length) break;
  }
  sum.resting = []; lastRep = sum;
  sum.evos.forEach(e => queue.push({ k: "evo", ...e }));
  toast(`${sum.multi}日すすめた`);
  save(); render(); if ($("pn")) $("pn").scrollTop = 0;
}
function closeDay(){
  const rep = finishDay9(S, dayRep); lastRep = rep; dayRep = null; if (!rep.raid) { sfx16("coin"); if (rep.lvups.length) setTimeout(() => sfx16("lvup"), 180); }
  rep.evos.forEach(e => queue.push({ k: "evo", ...e }));
  if (S.ended) modal = rebirthModal; else if (S.contractDone) modal = contractModal;
  save(); render(); if ($("pn")) $("pn").scrollTop = 0;
}
let touchT = 0;
["pointerdown", "touchstart", "wheel"].forEach(t => document.addEventListener(t, e => { touchT = Date.now();
  if (N && e.target.closest && e.target.closest("#dw") && !e.target.closest(".cbar") && t !== "pointerdown") caveFollow = false;
}, { passive: true, capture: true }));
document.addEventListener("touchmove", e => { if (N && e.target.closest && e.target.closest("#dw")) caveFollow = false; }, { passive: true, capture: true });

// ---------- 描画 ----------
function render(){
  if (title) { $("app").innerHTML = titleScreen() + (modal ? `<div class="modal"><div class="mbox">${modal().replace('<button data-a="lord">← 主へ</button>', '<button data-a="close">閉じる</button>')}</div></div>` : ""); return; }
  const app = $("app"), keepDw = $("dw") ? $("dw").scrollTop : null, keepP = $("pn") ? $("pn").scrollTop : 0;
  const pn0 = $("pn"), pnBottom = !pn0 || pn0.scrollTop + pn0.clientHeight >= pn0.scrollHeight - 40, keepTabs = document.querySelector(".ctabs") ? document.querySelector(".ctabs").scrollLeft : 0;
  const bench = S.mons.filter(m => m.home == null).length, dr = daysToRaid9(S);
  const top = `<div class="top"><span>📅<b>${Math.min(S.day, CONTRACT_LEN9)}</b>/${CONTRACT_LEN9}</span>${dr != null ? `<span class="${dr === 0 ? "bad" : ""}">⚔${dr === 0 ? "今日" : "あと" + dr}</span>` : ""}<span class="dpv">💎 <b>${fmt8(S.dp)}</b>${(v => `<small class="inc${v < 0 ? " neg" : ""}">${v < 0 ? "" : "+"}${v}/日${(z => z ? ` 💤${z}` : "")(S.mons.filter(m => m.home != null && restLeft9(S, m)).length)}</small>`)(income15(S))}${S.hungry ? '<small class="neg">腹ぺこ</small>' : ""}</span><span>👑<b>${N && N.lord ? N.lord.hp : S.lord.hp}</b></span><span class="sp"></span>${!N ? `<button data-a="title">🏠</button><button data-a="tut">❓</button>` : ""}<button data-a="dex">📖</button></div>`;
  const panel = view === "night" && N ? nightPanel() : dayPanel();
  const raidTonight = isRaid9(S);
  const nav = view === "night" ? "" : `<div class="nav"><button data-a="mons">👾<br>魔物${bench ? '<span class="dot"></span>' : ""}</button><button data-a="shop">🛒<br>店</button><button data-a="mixopen">🥚<br>配合${mixList11(S).some(o => o.st === "ok") ? '<span class="dot"></span>' : ""}</button><button data-a="lord">👑<br>主</button><button class="main ${raidTonight ? "raid" : ""}" data-a="nextday" ${S.ended || S.contractDone ? "disabled" : ""}>${raidTonight ? "⚔️ 迎え撃つ" : S.scoutDay === S.day ? "👣 偵察が来る" : `☀️ 次の日へ${!(typeof tutOn === "function" && tutOn()) ? '<span class="gift19">🎁</span>' : ""}`}</button></div>`;
  app.innerHTML = top + `<div class="main-area${roomSel != null && !N && !stage ? " rs-open" : ""}"><div class="dw cv" id="dw"><div id="cavehost"></div></div><div class="side"><div class="panel" id="pn">${panel}</div>${nav}</div></div>`
    + (modal ? `<div class="modal"><div class="mbox">${modal()}</div></div>` : "")
    + (stage ? `<div class="stage ${stage.k}">${stage.k === "raid" ? raidStage15() : stage.k === "result" ? resultStage15(stage) : stage.k === "evo" ? evoStage(stage) : stage.k === "chest" ? chestStage19(stage) : eggStage(stage)}</div>` : "");
  caveMount(); if (typeof MONANIM !== "undefined") MONANIM.tick();
  const dw = $("dw"); if (dw && keepDw != null) dw.scrollTop = keepDw; caveScroll();
  if ($("pn")) $("pn").scrollTop = keepP;
  { const t = document.querySelector(".ctabs"); if (t) t.scrollLeft = keepTabs; }
  const lg = $("log"); if (lg && pnBottom) { const pn = $("pn"); pn.scrollTop = pn.scrollHeight; }
}
addEventListener("resize", render);

// ---------- 操作 ----------
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"), rm = ev.target.closest("[data-room]");
  if (stage) {
    const a = b && b.dataset.a;
    if (stage.k === "raid") { if (a === "raidgo") { stage = null; render(); tick(); } return; }
    if (stage.k === "result") { if (a === "stagenext") nextStage(); return; }
    if (stage.k === "evo" && stage.step === 0) { flash(); stage.step = 1; render(); return; }
    if (a === "crack") { stage.step++; if (stage.step === 3) flash(); render(); return; }
    if (a === "stagenext") nextStage();
    return;
  }
  if (ev.target.classList.contains("modal")) { if (S.ended || S.contractDone) return; modal = null; DX = null; render(); return; }
  if (!b && rm && N) return;
  if (!b && rm && view === "day" && !modal) {
    const i = +rm.dataset.room;
    if (S.path[i].kind === "lord") { modal = lordModal; render(); return; }
    addPick = null; roomSel = roomOpen = roomSel === i ? null : i;
    if (roomSel != null) caveFloor = floorOf(S, i);
    render(); if ($("pn")) $("pn").scrollTop = 0; return;
  }
  if (!b) return;
  const a = b.dataset.a, d = b.dataset;
  switch (a) {
    case "nextday": if (tutOn()) { const k = TUT.findIndex(t => t.allowNext); if (k >= 0 && S.tut <= k) { S.tut = k + 1; tutShown = -1; } } nextDay(); return;
    case "rsclose": roomSel = roomOpen = null; addPick = null; SW19 = null; break;
    case "rsback": addPick = null; break;
    case "out":
    case "rout": { const m = S.mons.find(o => o.id === +d.id); if (m) { m.home = null; toast(`${m.nick}を控えにした`); save(); } if (modal === moveModal) modal = null; } break;
    case "radd": { const m = S.mons.find(o => o.id === +d.id); if (!m) break; if (placeIn9(S, m, roomSel)) { toast(`${m.nick}を${roomTitle(S, roomSel)}へ`); save(); } else addPick = m.id; } break;
    case "rswap": { const a2 = S.mons.find(o => o.id === addPick), o = S.mons.find(x => x.id === +d.id); if (a2 && o) { const ah = a2.home; a2.home = o.home; o.home = ah; toast(`${a2.nick}と${o.nick}を入れ替えた`); addPick = null; save(); } } break;
    case "refit": if (refit9(S, roomSel, d.v)) { toast(`${FAC9[d.v].icon}${FAC9[d.v].name}に作りかえた`); CV.sig = ""; save(); } break;
    case "nestmix": { const res0 = residents5(S, roomSel); if (res0.length >= 2) { PICKSEL11 = []; modal = nestPickModal; } } break;
    case "nestpick": { const k = d.v, at = PICKSEL11.indexOf(k); if (at >= 0) PICKSEL11.splice(at, 1); else if (PICKSEL11.length < (typeof mixPickMax19 === "function" ? mixPickMax19() : 2)) PICKSEL11.push(k); else toast(`選べるのは${typeof mixPickMax19 === "function" ? mixPickMax19() : 2}つまで`); } break;
    case "nestgo": { PICK11 = d.v === "auto" ? null : PICKSEL11.slice(); modal = null; }
    // fallthrough
    case "nestmix_do": { const res = residents5(S, roomSel); if (res.length >= 2) { const r = mix7(S, res[0].id, res[1].id); if (r) { r.m.home = mixHome9(S, roomSel, r.m); queue.push({ k: "egg", ...r }); toast(`${r.inherit.length ? "受け継いだ：" + r.inherit.map(k => SK11[k].icon + SK11[k].name).join("・") + "　" : ""}${r.extra ? "新しく：" + SK11[r.extra].icon + SK11[r.extra].name : ""}`); save(); nextStage(); return; } } } break;
    case "move": movePick = +d.id; modal = moveModal; break;
    case "moveto": { const m = S.mons.find(o => o.id === movePick), i = +d.v; if (!m) break; if (placeIn9(S, m, i)) { toast(`${m.nick}を${roomTitle(S, i)}へ`); modal = null; save(); } else { modal = null; roomSel = roomOpen = i; caveFloor = floorOf(S, i); addPick = m.id; } } break;
    case "dig": digSel = { mode: "main", theme: null, fac: "mine", corr: 2, at: null }; modal = digModal; break;
    case "digth": digSel.theme = d.v; break;
    case "digfac": digSel.fac = d.v; break;
    case "dig3": if (digSel.mode === "side") { if (digSel.at != null && digSide11(S, digSel.at, digSel.fac, digSel.corr)) { toast(`⛏ 脇道に${FAC9[digSel.fac].icon}${FAC9[digSel.fac].name}を掘った！`); modal = null; CV.sig = ""; save(); } else toast("掘れない（DP不足か、脇道がいっぱい）"); break; } { const nf = needNewFloor(S); if (dig9(S, digSel.theme, digSel.fac, digSel.corr)) { toast(`⛏ 大部屋を掘った！${FAC9[digSel.fac] ? "（" + FAC9[digSel.fac].icon + FAC9[digSel.fac].name + "つき）" : ""}${nf ? `（${THEME7[digSel.theme].name}の層へ）` : ""}`); modal = null; CV.sig = ""; const ni = lordIdx(S) - 1; roomSel = roomOpen = ni; caveFloor = floorOf(S, ni); save(); } else toast("DPが足りない"); } break;
    case "cfl": caveFloor = +d.v; caveFollow = false; if (!N && caveFloor >= 0) { roomSel = roomOpen = null; } break;
    case "cfollow": caveFollow = !caveFollow; break;
    case "mons": modal = monsModal; break;
    case "mon": modal = () => monCard(+d.id) + ""; break;
    case "autoplace": { const n = autoPlace11(S); toast(n ? `${n}体を置いた（掘るのが得意な子は鉱脈へ）` : "空いている部屋がない（⛏掘るか、入れ替えて）"); save(); } break;
    case "skipraid": skipToRaid(); break;
    case "digside": { const m0 = roomSel != null && S.path[roomSel] && S.path[roomSel].side == null && S.path[roomSel].kind !== "lord" ? roomSel : null; digSel = { mode: "side", at: m0, fac: "mine", corr: 1, theme: null }; modal = digModal; } break;
    case "digmode": digSel.mode = d.v; if (d.v === "side" && !SIDE_FAC11.includes(digSel.fac)) digSel.fac = "mine"; if (d.v === "main" && !MAIN_FAC11.includes(digSel.fac)) digSel.fac = "hall"; break;
    case "digat": digSel.at = +d.v; break;
    case "digcorr": digSel.corr = +d.v; break;
    case "corrx": if (extendCorr11(S, roomSel)) { toast("🚶 通路をのばした"); CV.sig = ""; save(); } else toast("のばせない（DP不足か、最長）"); break;
    case "forget": { const m = S.mons.find(o => o.id === +d.id); if (m && forgetSkill10(S, m.id, d.v)) { m.skFullNote = null; toast(`${m.nick}は${SK11[d.v].name}を忘れた`); save(); } } break;
    case "shop": modal = shopModal; break;
    case "buy": { const m = buy5(S, +d.v); if (m) { sfx16("coin"); m.home = null; m.home = buyRoom9(S, m.sp, m); toast(`${m.nick}（${monName5(m)}）が来た！${m.home == null ? "（控え）" : S.path[m.home].kind === "lord" ? (typeof tooBig31 === "function" && tooBig31(S, m) ? "→ 👑主の間に住む（大物）" : "→ 👑主の間に住む（層に空きがない・掘ると層へ）") : "→" + roomTitle(S, m.home)}`); save(); } } break;
    case "reroll": if (reroll5(S)) save(); break;
    case "mixsel": MX = []; modal = mixSelModal; break;
    case "mixpick": { const id = +d.id, k = MX.indexOf(id); if (k >= 0) MX.splice(k, 1); else { MX.push(id); if (MX.length > 2) MX.shift(); } } break;
    case "mixask": case "mixsel2": { const a = S.mons.find(m => m.id === MX[0]), b = S.mons.find(m => m.id === MX[1]); if (a && b && mixPreview7(S, a, b).ok) { PICKSEL11 = []; modal = mixSkillModal; } } break;
    case "mixgo": { sfx16("hatch"); PICK11 = d.v === "auto" ? null : PICKSEL11.slice(); const a = S.mons.find(m => m.id === MX[0]); const home = a ? a.home : null; const r = mix7(S, MX[0], MX[1]); if (!r) { const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]), p = A && B && typeof mixPreview7 === "function" ? mixPreview7(S, A, B) : null; { const why = (p && p.why) || "条件をみたしていない（Lvが足りないかも）"; toast(`配合できない：${why}`); try { banner19(`<small>🥚 配合できない</small><i>${why}</i>`, "", 2200); } catch (e) {} } break; } modal = null;
      if (r) { const b = r.m; b.home = mixHome9(S, home, b); MX = []; queue.push({ k: "egg", ...r }); toast(`${r.inherit.length ? "受け継いだ：" + r.inherit.map(k => SK11[k].icon + SK11[k].name).join("・") + "　" : ""}${r.extra ? "新しく：" + SK11[r.extra].icon + SK11[r.extra].name : ""}`); save(); nextStage(); return; } } break;
    case "release": { const id = +d.id, m = S.mons.find(o => o.id === id); modal = () => `<h2>${m.nick}を逃がす？</h2><div class="quote">「${esc(formOf(m)[2].down)}」</div><div class="pk"><button class="main" data-a="release2" data-id="${id}">逃がす</button><button data-a="close">やめる</button></div>`; } break;
    case "release2": { const m = S.mons.find(o => o.id === +d.id); if (m && m.eq19) unequip19(S, m); } release5(S, +d.id); modal = null; save(); break;
    case "lord": modal = lordModal; break;
    case "heal": heal5(S); save(); break;
    case "healh28": { const c = Math.min(S.dp, Math.max(0, Math.round(lordMax5(S) * 0.5 - S.lord.hp))); if (c > 0) { S.dp -= c; S.lord.hp += c; save(); } } break;
    case "train": train5(S); save(); break;
    case "dex": DX = null; modal = dexModal; break;
    case "dexsp": DX = d.v; modal = dexModal; break;
    case "spd": speed = +d.v; try { localStorage.setItem("chika-spd", String(speed)); } catch (e) {} break;
    case "skip": if (Date.now() - (N.st25 || 0) < 1500) break;   // 始まってすぐの「最後まで」は効かない（迎え撃つの2回押し対策）
      clearTimeout(timer); try { N.rt30t = null; window.__eng30 = false; N.heroes.forEach(h => { h.rtBusy30 = 0; }); } catch (e) {} while (!N.done) stepNight5(S, N); endRaid(); return;   /* 12/3 監査：「最後まで」の直後0.4秒ぶんの手は、まだ体の戦い中あつかいで殴り合いが止まり、見ていた戦いと違う結果になった */
    case "next": if (modal !== rebirthModal && modal !== contractModal) modal = null; if (queue.length) { nextStage(); return; } break;
    case "close": modal = null; DX = null; break;
    case "bgm19": BGMON19 = !BGMON19; try { localStorage.setItem("chika-bgm", BGMON19 ? "1" : "0"); } catch (e) {} break;
    case "eqopen": EQM19 = +d.id; modal = eqModal19; break;
    case "fuse19": { const [k, ri] = d.v.split(":"); const it = fuseItems19(S, k, +ri); if (it) { flash(); sfx16("hatch"); setTimeout(() => sfx16("win"), 200); banner19(`<small>合成成功！</small><i>${ITEM19[it.k].icon} ${it.name}</i><small>${IRAR19[it.ri][0]}・${ITEM19[it.k].t(it.val)}</small>`, "wipe", 1800); save(); } } break;
    case "eqput": { const m = S.mons.find(o => o.id === EQM19); if (m && equip19(S, m, +d.v)) { sfx16("coin"); toast(`${m.nick}に${m.eq19.name}を持たせた`); save(); modal = () => monCard(m.id); } } break;
    case "equn": { const m = S.mons.find(o => o.id === +d.id); if (m && unequip19(S, m)) { save(); modal = () => monCard(m.id); } } break;
    case "mixclear": PICKSEL11 = []; break;
    case "mixswap": { const [n, id] = d.v.split(":").map(Number), m = S.mons.find(o => o.id === id); if (m && MX[1 - n] !== id) { MX[n] = id; PICKSEL11 = []; } } break;
    case "bakopen": modal = backupModal18; break;
    case "bakuse": { const L = backups18(), b = L[+d.v]; if (b) { backup18("戻す前"); try { applySave(JSON.parse(b.json)); save(); if (CLOUD) cloudPush(); toast("バックアップから戻した"); modal = null; title = true; } catch (e) { toast("戻せなかった"); } } } break;
    case "vpick": { const n = +d.v, at = VSEL18.indexOf(n); if (at >= 0) VSEL18.splice(at, 1); else if (VSEL18.length < vaultCap18(S)) VSEL18.push(n); else toast(`連れていけるのは${vaultCap18(S)}体まで（🏺主の器で増える）`); } break;
    case "vgo": { S.vaultAsked18 = 1; const got = bringFromVault18(S, VSEL18); VSEL18 = []; modal = null; if (got.length) toast(`${got.map(m => m.nick).join("・")}がついてきた！`); CV.sig = ""; save(); } break;
    case "giveup": modal = () => `<h2>転生する？</h2><div class="box gold">👻 魂 +${soulsRate15(S, soulsFor8(S) + contractBonus18(S))}${contractBonus18(S) ? "（契約の報酬こみ）" : ""}</div><div class="hint">魔物とダンジョンは消える。魂・魔王の書・図鑑は残る</div>${vaultOk22(S) ? `<div class="hint">🏺 1体だけ保管庫に残せる</div>` : `<div class="box bad21b">🏺 この周回はまだ契約を達成していないので、保管庫には<b>だれも残せない</b></div>`}${!S.ended && !S.contractDone ? `<div class="hint">契約の途中で転生すると、夜の分の魂は1/4になる</div>` : ""}<div class="pk"><button class="main" data-a="rebirth">転生する</button><button data-a="close">やめる</button></div>`; break;
    case "vsave": saveToVault18(S, +d.id);
    // fallthrough
    case "vskip": S.vaultDone18 = 1;
    // fallthrough
    case "rebirth": if (!S.vaultDone18 && S.mons.length && vaultOk22(S)) { modal = vaultSaveModal18; break; } { const meta = metaOf8(S), got = soulsRate15(S, soulsFor8(S) + contractBonus18(S)); title = true; meta.souls += got; meta.runs++; meta.bestNight = Math.max(meta.bestNight, S.raidsWon || 0); meta.dex = [...new Set((meta.dex || []).concat(S.dex))]; const tut = S.tut; S = newRun9(meta); S.tut = tut; lastRep = null; } N = null; view = "day"; queue = []; roomSel = roomOpen = null; caveFloor = 0; CV.sig = ""; CV.wander = {}; modal = bookModal; save(); break;
    case "contnext": { const got = nextContract9(S); toast(`次の契約へ！ 👻+${got}`); modal = null; lastRep = null; save(); } break;
    case "bookopen": modal = bookModal; break;
    case "book": if (buyBook8(S, d.v)) { toast(`${BOOK8[d.v].icon}${BOOK8[d.v].name} Lv${bookLv8(S, d.v)}`); save(); } break;
    case "awaydown": modal = rebirthModal; break;
    case "tut": title = false; tutStart(); return;
    case "start": if (freshRun15(S) && !diffScr && !S.diffOk23 && diffMax15(S) === 0) { setDiff15(S, 0); S.diffOk23 = true; save(); enterGame(); return; }
      if (freshRun15(S) && !diffScr && !S.diffOk23) { diffScr = true; diffSel = Math.min(S.diff || metaOf8(S).lastDiff28 || 0, diffMax15(S)); break; } diffScr = false; enterGame(); return;
    case "diffsel": diffSel = +d.v; break;
    case "records": modal = recordModal15; break;
    case "diffgo": if (setDiff15(S, diffSel)) { S.diffOk23 = true; diffScr = false; save(); enterGame(); return; } break;
    case "diffback": diffScr = false; break;
    case "pol": { const r = S.path[roomSel]; if (r) { r.pol = d.v || null; toast(r.pol ? `方針：${POL13[r.pol].icon}${POL13[r.pol].name}` : "方針：おまかせ"); CV.sig = ""; save(); } } break;
    case "rebal": { S.undo13 = S.mons.map(m => [m.id, m.home, m.job]); const n = autoAll19(S); toast(n ? `🪄 ${n}体を並べ直した（↩戻せる）` : (S.mons.some(m => m.rest) ? "🪄 動かせる子はいない（けがの子は📌休み中なので動かさない）" : "🪄 いまの並びがいちばん")); CV.sig = ""; save(); } break;
    case "undo13": if (undo13(S)) { toast("もとに戻した"); CV.sig = ""; save(); } break;
    case "lock": { const m = S.mons.find(o => o.id === +d.id); if (m) { m.lock = !m.lock; toast(m.lock ? `🔒${m.nick}を固定` : `${m.nick}の固定をやめた`); save(); } } break;
    case "slotpick": { const [i, k] = d.v.split(":"); const m = SW19 != null && S.mons.find(o => o.id === SW19); if (m) { if (putRole18(S, m, +i, k)) { toast(`${m.nick}：${ROLEI18[k][0]}${ROLEI18[k][1]}`); CV.sig = ""; save(); } else toast("そこには入れられない"); SW19 = null; break; } slotPick18 = { i: +i, k }; } break;
    case "rsw": { const id = +d.id; if (SW19 == null) { SW19 = id; break; } if (SW19 === id) { SW19 = null; break; } swapRole19(S, SW19, id); SW19 = null; CV.sig = ""; save(); } break;
    case "swcard": { const id = SW19; SW19 = null; if (id != null) { modal = () => monCard(id); } } break;
    case "swfree": { const m = S.mons.find(o => o.id === SW19); if (m) { m.job = null; m.job19 = null; toast(`${m.nick}：おまかせに戻した`); save(); } SW19 = null; } break;
    case "swno": SW19 = null; break;
    case "slotback": slotPick18 = null; break;
    case "slotput": { const m = S.mons.find(o => o.id === +d.id); if (m && slotPick18 && putRole18(S, m, slotPick18.i, slotPick18.k)) { toast(`${m.nick}：${ROLEI18[slotPick18.k][0]}${ROLEI18[slotPick18.k][1]}`); slotPick18 = null; CV.sig = ""; save(); } else toast("入れられない"); } break;
    case "af19open": modal = autoAllModal19; break;
    case "af19p": { const [i, k] = d.v.split(":"); const r = S.path[+i]; if (r) { r.pol = k; CV.sig = ""; save(); } } break;
    case "swpin": { const m = S.mons.find(o => o.id === SW19); if (m) { const pl = roomPlan14(S, m.home), k = pl[m.id] === "bed" ? null : pl[m.id] || "fight"; if (k) { m.job = k === "fight" ? "guard" : k; m.job19 = null; toast(`📌 ${m.nick}を${ROLEI18[k][0]}${ROLEI18[k][1]}に固定`); save(); } else toast("休んでいる子は固定できない"); } SW19 = null; } break;
    case "af19f": { const [i, v] = d.v.split(":"); const r = S.path[+i]; if (r) { r.fpct19 = v === "a" ? null : +v; save(); } } break;
    case "af19d": { const C = afc19(S); C.daily = !C.daily; save(); } break;
    case "af19s": { const C = afc19(S), L = afSteps19(S); C.steps = [d.v, ...L.filter(k => k !== d.v)]; save(); } break;
    case "af19unpin": { const n = S.mons.filter(m => m.job).length; S.mons.forEach(m => { m.job = null; m.job19 = null; }); toast(`📌 ${n}体の固定を外して、おまかせに戻した`); save(); } break;
    case "benchall19": { S.undo13 = S.mons.map(m => [m.id, m.home, m.job]); let n = 0; S.mons.forEach(m => { if (!m.job && m.home != null) { m.home = null; m.job19 = null; n++; } }); toast(`🪑 ${n}体を控えにした`); CV.sig = ""; save(); } break;
    case "af19thr": afc19(S).thr = +d.v; save(); break;
    case "af19o": { const C = afc19(S); C.order = [d.v, ...C.order.filter(k => k !== d.v)]; save(); } break;
    case "af19t": { const F = afOf19(S); F[d.v] = !F[d.v]; save(); } break;
    case "af19go": { S.undo13 = S.mons.map(m => [m.id, m.home, m.job]); const n = autoAll19(S); modal = null; CV.sig = ""; toast(n ? `🪄 ${n}体の住む場所を入れかえた` : (S.mons.some(m => m.rest) ? "🪄 動かせる子はいない（けがの子は📌休み中なので動かさない）" : "🪄 いまの並びがいちばん")); save(); } break;
    case "slotfree": { const m = S.mons.find(o => o.id === +d.id); if (m) { m.job = null; toast(`${m.nick}：おまかせに戻した`); save(); } } break;
    case "slotauto": { const i = +d.v, mine0 = residents5(S, i).filter(m => jobOf12(S, m) === "mine"); residents5(S, i).forEach(m => { m.job = null; m.job19 = null; });
      // おまかせにしても、掘る子は減らさない（減るなら、もとの掘る子を掘るにもどす）
      const now = residents5(S, i).filter(m => jobOf12(S, m) === "mine").length; if (now < mine0.length) mine0.forEach(m => { m.job19 = "mine"; m.job19h = i; });
      toast("この部屋の役目をおまかせにした"); save(); } break;
    case "roomexp": { const i = +d.v; if (expand18(S, i)) { sfx16("dig"); toast(`⛏ ${roomTitle(S, i)}を広げた！（${COST_ON31 ? costLab31(S, i) : "定員" + capOfSlot7(S, i)}）`); CV.sig = ""; save(); } else toast("DPが足りない"); } break;
    case "openroomm": modal = null; roomSel = roomOpen = +d.v; caveFloor = floorOf(S, +d.v); if (typeof rtab20 !== "undefined") rtab20 = "mons"; break;
    case "openroom": modal = null; roomSel = roomOpen = +d.v; caveFloor = floorOf(S, +d.v); if (typeof rtab20 !== "undefined") rtab20 = "fac"; break;
    case "digtpl": digSel.tpl = d.v; break;
    case "dig13": { const i = digTpl13(S, digSel.tpl, digSel.corr); if (i !== false) { sfx16("dig"); toast(`⛏ ${TPL13[digSel.tpl].name}を掘った！`); modal = null; CV.sig = ""; roomSel = roomOpen = i; caveFloor = floorOf(S, i); save(); } else toast("DPが足りない"); } break;
    case "jobcyc": { const m = S.mons.find(o => o.id === +d.id); if (m) { const j = cycleJob12(S, m); toast(`${m.nick}：${j === "guard" ? "🛡構え（働かず、最初の一撃+20%）" : j ? FAC9[j].icon + FAC9[j].name : "🪄おまかせ"}`); save(); } } break;
    case "facopen": facOpen = facOpen === roomSel ? null : roomSel; break;
    case "facadd": if (buildFac12(S, roomSel, d.v)) { facOpen = null; toast(`${FAC9[d.v].icon}${FAC9[d.v].name}を置いた`); CV.sig = ""; save(); } else toast("置けない（DP不足か、枠がいっぱい）"); break;
    case "sfx": SFXON16 = !SFXON16; try { localStorage.setItem("chika-sfx", SFXON16 ? "1" : "0"); } catch (e) {} if (SFXON16) sfx16("coin"); break;
    case "facup": if (upgradeFac16(S, roomSel, d.v)) { toast(`${FAC9[d.v].icon}${FAC9[d.v].name}を強化した Lv${flv16(S.path[roomSel], d.v)}`); save(); } else toast("DPが足りない"); break;
    case "facrm": if (removeFac12(S, roomSel, d.v)) { toast(`${FAC9[d.v].name}を外した`); CV.sig = ""; save(); } break;
    case "mixopen": MX = []; PICKSEL11 = []; modal = mixScreen; break;
    case "mixdo": { const [t, k] = d.v.split(":"), o = mixList11(S).find(x => (t === "h" ? x.special && x.k === k : !x.special && x.x === k)); if (o && o.a && o.b) { MX = [o.a.id, o.b.id]; PICKSEL11 = []; modal = mixConfirm; } } break;
    case "altar": altar = true; break;
    case "altarsel": altarSel = d.v; break;
    case "altarback": altar = false; break;
    case "title": title = true; modal = null; roomSel = roomOpen = null; addPick = null; save(); break;
    case "wipe": modal = () => `<h2>🗑 全部消して最初から？</h2><div class="box bad">魔物・ダンジョン・👻魂・📕魔王の書・図鑑、ぜんぶ消える。元に戻せない</div><div class="pk"><button class="main" data-a="wipe2">全部消す</button><button data-a="lord">やめる</button></div>`; break;
    case "wipe2": backup18("全部消す前"); S = newRun9(); metaOf8(S).wipeGen = Date.now(); S.tut = 0; lastRep = null; N = null; view = "day"; modal = null; queue = []; roomSel = roomOpen = null; caveFloor = 0; CV.sig = ""; CV.wander = {}; tutShown = -1; save(); toast("最初からはじめた"); break;
  }
  render();
});

// ---------- チュートリアル ----------
const TUT = [
  { t: "やあ、新しい主さま！ ぼくは案内役のコウモリ、キキ。ここがあなたのダンジョンだよ。" },
  { sel: "#dw .cave", t: "魔物は<b>大部屋</b>で働いて暮らす。勇者が来たら、住んでいる部屋で戦うよ。" },
  { sel: '#dw .chall[data-room="0"]', wait: 1, t: "光っている<b>入口の部屋</b>をタップしてみて。", done: () => roomSel === 0 },
  { sel: "#pn .roles18", t: "ここが部屋の中。住む子は<b>役目の枠</b>に分かれるよ：⚔戦う・💎掘る・📚鍛える・🎓教える…。枠は<b>施設</b>をつけると増える。ふだんは🪄おまかせで、＋をタップすれば自分で入れられる。" },
  { sel: '#pn [data-a="rsclose"]', wait: 1, t: "<b>✕</b>で閉じよう。", done: () => roomSel == null },
  { sel: "#pn .daybox", t: "勇者は<b>何日かおき</b>に来る。魔物は毎朝DPを<b>食べる</b>から、掘る子と戦う子のバランスが大事。ダンジョンが強いほど、腕利きの勇者が来るよ。", when: () => !modal },
  { sel: '.nav [data-a="nextday"]', wait: 1, allowNext: 1, t: "<b>次の日へ</b>を押すと、1日の仕事が終わって朝になる。押してみて！", done: () => S.day >= 2, when: () => !modal },
  { sel: "#pn .lastres", t: "朝になると<b>仕事の結果</b>が出る。アプリを閉じているあいだは<b>時間が止まる</b>から、自分のペースで進めてね。", when: () => !modal && !stage },
  { sel: '.nav [data-a="shop"]', t: "🛒<b>店</b>で魔物を呼べる。魔物は毎朝DPを<b>食べる</b>から、まずは掘るのが得意な子から。", when: () => !modal && !stage },
  { sel: '.cbar [data-a="dig"]', t: "<b>⛏掘る</b>で大部屋を増やす。「稼ぐ部屋」などの<b>型</b>を選べば施設つきで掘れるよ。", when: () => !modal },
  { sel: "#dw .cave", t: "部屋のあいだの<b>通路</b>が長いほど勇者は疲れる。でも助けに<b>駆けつける子</b>も遅くなる。逃げた勇者は<b>地図</b>を持ち帰るから、なるべく逃がさないで。", when: () => !modal },
  { sel: '.cbar [data-v="-1"]', t: "<b>⛰地上</b>では勇者が村で準備している。👁見張り台に魔物がいると、だれが来るか見えるし、<b>待ち伏せ</b>もできるよ。", when: () => !modal },
  { sel: '.nav [data-a="lord"]', t: "<b>30日</b>守りきれば契約達成、次の難易度が開く。主が倒れても<b>魂</b>が残って、🔮主に刻むで次の周回を強くできる。", when: () => !modal && !stage },
  { sel: '.top [data-a="tut"]', t: "これでおしまい！ わからなくなったら上の<b>❓</b>でもう一回見られるよ。がんばってね、主さま！", when: () => !stage },
];
let tutEl = null, tutShown = -1, tutScrolled = -1;
const tutOn = () => !title && S && typeof S.tut === "number" && S.tut < TUT.length;
function tutStart(){ S.tut = 0; modal = null; roomSel = roomOpen = null; addPick = null; tutShown = -1; save(); render(); }
document.addEventListener("click", ev => {
  if (!tutOn()) return;
  const tb = ev.target.closest("[data-tut]");
  if (tb) { ev.stopPropagation(); if (tb.dataset.tut === "next") tutNext(); else { S.tut = TUT.length; save(); } return; }
  const st = TUT[S.tut];
  if (st.quiet || !tutEl || tutEl.style.display === "none") return;
  if (st.wait && st.sel && tutEls(st).some(e => e.contains(ev.target))) return;
  if (ev.target.closest(".tutb")) { ev.stopPropagation(); return; }
  // 案内はじゃまをしない（ほかのボタンも押せる）。押せないと「固まった」と感じるので
}, true);
requestAnimationFrame(tutFrame);

// ---------- 起動 ----------
load(); if (S.tut == null) S.tut = 0;
setTimeout(() => { render(); cloudInit(); }, 0);   // ほかのファイルの定義が全部そろってから描く
// タイトルから「はじめる／つづきから」を押したとき
function enterGame(){
  title = false; modal = null;
/* 留守のあいだに日は進めない（勝手に日が飛んだと感じた）。かわりに、留守の長さに応じて最大1日ぶんの💎だけ */
if (SAVED_AT && !tutOn() && !S.ended && !S.contractDone) { try { const ms = Date.now() - SAVED_AT, v = typeof income15 === "function" ? income15(S) : 0; if (ms >= 1800000 && v > 0) { const g = Math.max(1, Math.round(v * Math.min(1, ms / 28800000))); S.dp += g; save(); setTimeout(() => toast(`🌙 留守のあいだに 💎+${g}`), 900); } } catch (e) {} }
if (!modal) { if (S.ended) modal = rebirthModal; else if (S.contractDone) modal = contractModal; }
SAVED_AT = 0; render();
}
