// ================= proto10 画面：スキル・ダンジョンの働き =================
// ui9.js の同名の関数を上書きする（あとに書いた方が勝つ）
const facName10 = r => { const F = facOf9(r); return F ? F.icon + F.name : ""; };
function skLearnLine10(m, i = m.home) {
  const p = skPlan10(S, m, i); if (!p) return "";
  const D = SK10[p.k];
  if (p.max) return `<span class="hint">${D.icon}${D.name}は極めた</span>`;
  if (p.full) return `<span class="bad">${D.icon}${D.name}を覚えたいが枠がいっぱい</span>`;
  return `<span class="skl">${D.icon}${D.name}${p.L ? ROMAN22(p.L + 1) : ""}まで あと${p.left}日</span>`;
}
// 部屋シートの「1日の仕事」に、覚えているスキルを足す
function gainText(m, i){
  const g = jobGain9(S, m, i) || {}, r = S.path[i];
  const a = g.dp ? `💎+${g.dp}/日` : g.xp && r.fac === "train" ? `⚔️経験+${g.xp}/日` : g.eye ? `👁 見張り+${g.eye}` : r.fac === "bed" ? "💤" : "";
  const p = skPlan10(S, m, i), D = p && SK10[p.k];
  return a + (p && !p.max ? ` <span class="skl">${D.icon}${p.full ? "枠×" : `${D.name}あと${p.left}日`}</span>` : "");
}
// ダンジョンとしての働き（勇者から見たこの部屋）
function roomDungeonLine10(i){
  const r = S.path[i], bits = [], c = corr10(S, i);
  if (c) bits.push(`🚶通路 ${"▮".repeat(c)}${c >= 3 ? "（長い：撃ち放題）" : ""}`);
  if (alc10(S, i)) { const t = floorTags(S, i); bits.push(`🌀行き止まりあり（迷わせる${t.includes("暗") ? "・暗いのでよく迷う" : t.includes("光") ? "・明るいのであまり迷わない" : ""}）`); }
  if (r.fac === "watch") bits.push("👁待ち伏せ");
  if (r.fac === "bed") bits.push('<span class="bad">💤寝込みを襲われる</span>');
  const tp = trapRooms10(S).includes(i); if (tp) bits.push("🪤手前にトゲ罠");
  if (known10(S, i)) bits.push('<span class="bad">🗺勇者に地図を知られている</span>');
  return bits.length ? `<div class="dline">${bits.join("　")}</div>` : "";
}
const _roomSheet9 = roomSheet;
roomSheet = function (i){
  let h = _roomSheet9(i);
  if (addPick != null) return h;
  const r = S.path[i];
  const learn = r.kind === "den" ? (() => { const k = facSkill10(r.fac, "goblin"), km = facSkill10(r.fac, "ghost"); if (!k) return ""; return `<div class="hint">📖 ここで覚えるスキル：${SK10[k].icon}${SK10[k].name}${km !== k ? `（魔法の子は${SK10[km].icon}${SK10[km].name}）` : ""}</div>`; })() : "";
  const at = h.indexOf('<div class="rs-res">');
  return at < 0 ? h : h.slice(0, at) + learn + roomDungeonLine10(i) + h.slice(at);
};
function monRow(m){
  const f = formOf(m);
  return `<div class="row" data-a="mon" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(m.nick)}</b> ${f[0]}${m.plus ? `<span class="gold">+${m.plus}</span>` : ""} Lv${m.lv}<div class="sks">${skChips10(m)}</div><small>${restLeft9(S, m) ? '<span class="bad">💤休み</span> ' : ""}${m.home != null ? esc(roomTitle(S, m.home)) + " B" + (floorOf(S, m.home) + 1) + "　" + skLearnLine10(m) : '<span class="bad">控え</span>'}</small><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>`;
}
// 魔物のカード：まずスキル。相性や性格の細かい話は下に小さく
function monCard(id){
  const m = S.mons.find(o => o.id === id); if (!m) return `<button data-a="close">閉じる</button>`;
  const D = MON[m.sp], f = formOf(m), fx = monFx5(m), slots = skSlots10(m), list = skList10(m);
  let h = `<div class="card"><div class="big">${img(m.sp, m.evos, "sp", "width:112px;height:112px")}</div><div style="flex:1;min-width:0">
      <div class="h2" style="flex-wrap:wrap">${esc(m.nick)}<span style="font-size:12px;color:var(--text)">${f[0]}${m.plus ? "+" + m.plus : ""}</span></div>
      <div>Lv${m.lv} ${rk(m.sp)}${roleTag(m.sp)}</div>
      <div class="hint">体力${monHp5(m)}　攻撃${monAtk5(m)}</div><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>
    <div class="quote">「${esc(f[2].go)}」</div>
    <div class="box"><div class="lab" style="margin:0 0 4px">スキル ${list.length}/${slots}<span class="hint">　（枠は進化で増える）</span></div>
      ${list.map(([k, L]) => `<div class="skrow">${skChip10(k, L)}<span class="hint">${SK10[k].text(L)}</span>${INNATE10[m.sp] === k ? '<span class="hint">生まれつき</span>' : `<button class="mini" data-a="forget" data-id="${m.id}" data-v="${k}">忘れる</button>`}</div>`).join("")}
      ${Array(Math.max(0, slots - list.length)).fill('<div class="skrow"><span class="skc emp">あき</span></div>').join("")}
      <div style="margin-top:4px">${m.home != null ? `${facName10(S.path[m.home])}にいる → ${skLearnLine10(m) || '<span class="hint">ここでは覚えるものがない</span>'}` : '<span class="bad">控え（部屋に置くと覚える）</span>'}</div>
      <div class="hint">⛏鉱脈→💪怪力　⚔️訓練場→🗡剣術（魔法の子は🔥/🌑）　💤寝床→♻️再生　👁見張り穴→🔭遠視　🚪入口→🛡かばう</div></div>
    <div class="box"><b>${ROLES[D.role].icon}${ROLES[D.role].name}</b>：${ROLES[D.role].text}<br><span class="gold">${fxLine(fx)}</span></div>
    <div class="forms">${D.forms.map((F, k) => `<div class="f ${k === m.evos ? "now" : ""}">${img(m.sp, k)}<div>${F[0]}</div><div>${k === 0 ? "" : "Lv" + EVO_LV5[k - 1]}</div></div>`).join("")}</div>
    <div class="hint">${esc(D.bio)}</div><div class="hint">${prefText(m.sp)}${m.home != null ? `　いまの部屋 ${MOOD_FACE(moodOf(S, m))}` : ""}</div>
    <div class="pk"><button class="main" data-a="move" data-id="${m.id}">🏠 引っ越し</button>${m.home != null ? `<button data-a="out" data-id="${m.id}">控えへ</button>` : ""}<button data-a="rel21open" data-id="${m.id}">👋 手放す</button></div>
    <button data-a="close">閉じる</button>`;
  return h;
}
const _speciesCard9 = speciesCard;
speciesCard = function (sp){ const h = _speciesCard9(sp), k = INNATE10[sp]; if (!k) return h; const at = h.indexOf('<div class="hint">'); return h.slice(0, at) + `<div class="box">生まれつき：${skChip10(k, 1)}<span class="hint">${typeof skText11 === "function" ? skText11(k, 1) : (SK10[k] ? SK10[k].text(1) : "")}</span></div>` + h.slice(at); };
// 朝のふりかえり：覚えたスキル・地図
const _repBox9 = repBox;
repBox = function (){
  let h = _repBox9(); const r = lastRep; if (!r) return h;
  let add = "";
  if (r.multi) h = h.replace(/🌅 [0-9]+日目のふりかえり/, `🌅 ${r.from}〜${r.day}日目のふりかえり（${r.multi}日ぶん）`);
  if (r.skills && r.skills.length) add += `<div class="gold" style="font-size:12px">📖 ${r.skills.map(x => `${esc(x.m.nick)}が${SK10[x.k].icon}${SK10[x.k].name}${ROMAN22(x.L)}を覚えた`).join("　")}</div>`;
  if (r.skFull && r.skFull.length) add += `<div class="hint">${r.skFull.map(x => `${esc(x.m.nick)}は${SK10[x.k].name}を覚えたいが枠がいっぱい`).join("・")}（カードで忘れさせられる）</div>`;
  const mp = (r.raid && r.raid.mapAdd) || (r.scout && r.scout.mapAdd); if (mp) add += `<div class="bad" style="font-size:12px">🗺 逃げた勇者が地図を持ち帰った（${mapCount10(S)}部屋ぶん知られている）</div>`;
  const at = h.lastIndexOf("</div>"); return at < 0 ? h : h.slice(0, at) + add + h.slice(at);
};
// 次に来る勇者：スキルと地図
const _raidBox9 = raidBox;
raidBox = function (){
  let h = _raidBox9(); const fc = S.fc; if (!fc || !h) return h;
  const eye = intel9(S), mk = mapCount10(S);
  let add = "";
  if (eye && fc.time) add += `<div class="hint ${fc.time === "day" ? "bad" : ""}">${fc.time === "day" ? "☀ <b>昼</b>に来る：魔物は仕事中で出遅れ、寝床は寝込みを襲われる（見張りがいれば出遅れない）" : "🌙 <b>夜</b>に来る：魔物の時間。みんな起きていて攻撃+10%"}</div>`;
  else if (!eye && (S.raidNo || 0) >= 2) add += `<div class="hint">いつ来るか（☀昼/🌙夜）は見張りがいないと分からない</div>`;
  if (mk) add += `<div class="hint bad">🗺 勇者は${mk}部屋ぶんの地図を持っている（その部屋では迷わず、待ち伏せも見抜く。地図は契約が変わるまで消えない）</div>`;
  if (eye) add += `<div class="hsk">${fc.jobs.map((j, i) => { const sk = fcSk10(fc, i); return `<div class="hskr">${img(j, heroTier(fc.lv), "sp", "width:26px;height:26px")}${Object.entries(sk).map(([k, L]) => skChip10(k, L, true)).join("")}</div>`; }).join("")}</div>`;
  const at = h.lastIndexOf("</div>"); return h.slice(0, at) + add + h.slice(at);
};
