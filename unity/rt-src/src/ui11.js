// ================= proto11 画面：本道と脇道・スキル100 =================
let PICKSEL11 = [];
// 掘る：本道をのばす／脇道を掘る。通路の長さも決める
function digModal(){
  const side = digSel.mode === "side", nf = !side && needNewFloor(S), ch = digChoices7(S);
  if (nf && !ch.includes(digSel.theme)) digSel.theme = null;
  const facs = side ? SIDE_FAC11 : MAIN_FAC11;
  if (!facs.includes(digSel.fac)) digSel.fac = facs[0];
  const mains = S.path.map((r, i) => i).filter(i => S.path[i].side == null && S.path[i].kind !== "lord");
  const cost = side ? sideCost11(S, digSel.fac) + (digSel.corr - 1) * 20 : digCost7(S);
  let h = `<h2>⛏ 掘る <span class="gold">DP ${cost}</span></h2>
    <div class="roles"><button class="${!side ? "on" : ""}" data-a="digmode" data-v="main">⬇ 本道をのばす</button><button class="${side ? "on" : ""}" data-a="digmode" data-v="side">↔ 脇道を掘る</button></div>
    <div class="hint">${side ? "本道の部屋から横に掘る。暮らす部屋（勇者は寄り道しないと来ない）か、迷わせる行き止まり。脇部屋の子は自分の部屋を守る（🏃駆けつけ持ちだけ本道へ来る）" : "主の間の手前に、勇者が必ず通る部屋を足す。守りの広間か見張り穴"}</div>`;
  if (side) h += `<div class="lab2">① どの部屋の脇？</div><div class="roles">${mains.map(i => { const n = sidesOf11(S, i).length; return `<button class="${digSel.at === i ? "on" : ""}" data-a="digat" data-v="${i}" ${n >= SIDE_MAX11 ? "disabled" : ""}>${esc(roomTitle(S, i))} B${floorOf(S, i) + 1}（${n}/${SIDE_MAX11}）</button>`; }).join("")}</div>`;
  h += `<div class="lab2">${side ? "②" : "①"} なんの部屋？</div><div class="roles">${facs.map(k => k === "dead" || facUnlocked9(S, k) ? `<button class="${digSel.fac === k ? "on" : ""}" data-a="digfac" data-v="${k}">${FAC9[k].icon}${FAC9[k].name}</button>` : `<button disabled>🔒${FAC9[k].name}</button>`).join("")}</div><div class="hint">${FAC9[digSel.fac].text}</div>`;
  h += `<div class="lab2">${side ? "③" : "②"} 手前の通路の長さ</div><div class="roles">${[1, 2, 3].map(c => `<button class="${digSel.corr === c ? "on" : ""}" data-a="digcorr" data-v="${c}">${"▮".repeat(c)} ${["短い", "ふつう", "長い"][c - 1]}${side && c > 1 ? ` +${(c - 1) * 20}` : ""}</button>`).join("")}</div><div class="hint">長い通路は、勇者が歩くあいだ弓・投石・罠で一方的に削れる。そのぶん奥の部屋に着くのは遅い</div>`;
  if (nf && !digSel.theme) digSel.theme = ch[Math.floor(Math.random() * ch.length)];   // 新しい層の見た目はおまかせ（ゲームには効かない）
  if (nf) h += `<div class="hint">⬇ この部屋から新しい層（B${lastFloor(S) + 2}）になる</div>`;
  const ok = (side ? digSel.at != null : (!nf || digSel.theme)) && S.dp >= cost && (side || S.path.length < MAX_PATH);
  return h + `<div class="pk"><button data-a="close">やめる</button><button class="main" data-a="dig3" ${ok ? "" : "disabled"}>⛏ 掘る</button></div>`;
}
// 配合：受け継ぐスキルを選ぶ
function nestPickModal(){
  const res = residents5(S, roomSel); if (res.length < 2) return `<button data-a="close">閉じる</button>`;
  const [A, B] = res, pool = mixPool18(A, B);
  let h = `<h2>🥚 配合：受け継ぐスキル</h2><div class="hint">${esc(A.nick)}と${esc(B.nick)}のスキルから<b>2つまで</b>選ぶ。生まれつきのスキルと、<b>新しいスキルが1つ</b>増える</div>` + mixInnNote18(A, B);
  h += pool.map(k => { const on = PICKSEL11.includes(k); return `<div class="row pick ${on ? "on" : ""}" data-a="nestpick" data-v="${k}">${skChip10(k, 1)}<div class="tx"><small>${skText11(k, 1)}</small></div>${on ? "✅" : ""}</div>`; }).join("");
  return h + `<div class="pk"><button data-a="nestgo" data-v="auto">🪄 おまかせ</button><button class="main" data-a="nestgo" data-v="pick">🥚 配合する（${PICKSEL11.length}/2）</button></div><button data-a="close">やめる</button>`;
}
// 部屋の働き（勇者から見た）
function roomDungeonLine10(i){
  const r = S.path[i], bits = [], c = corr10(S, i);
  bits.push(r.side != null ? `↔脇道（${esc(roomTitle(S, r.side))}の横）` : "⬇本道（勇者が必ず通る）");
  if (c) bits.push(`🚶通路 ${"▮".repeat(c)}`);
  const sd = sidesOf11(S, i); if (r.side == null && sd.length) bits.push(`脇道：${sd.map(j => roomTitle(S, j)).join("・")}`);
  if (r.fac === "watch") bits.push("👁待ち伏せ");
  if (r.fac === "hall") bits.push("🛡最初の一撃+20%");
  if (r.fac === "bed") bits.push('<span class="bad">💤昼の襲撃で寝込みを襲われる</span>');
  if (r.fac === "mine" && r.side != null) bits.push('<span class="bad">💎盗賊が魔石を盗みに来る</span>');
  if (trapRooms10(S).includes(i)) bits.push("🪤手前に罠");
  if (known10(S, i)) bits.push('<span class="bad">🗺勇者に地図を知られている</span>');
  return `<div class="dline">${bits.join("　")}</div>`;
}
const _roomSheet10 = roomSheet;
roomSheet = function (i){
  const r = S.path[i];
  if (r && r.kind === "dead") return `<div class="rshead"><b>🌀 行き止まり</b><span class="sp"></span><button class="rsx" data-a="rsclose">✕</button></div><div class="hint">${FAC9.dead.text}</div>${roomDungeonLine10(i)}<div class="pk"><button data-a="corrx">🚶 通路をのばす DP${CORR_COST11}</button></div>`;
  let h = _roomSheet10(i); if (addPick != null || !r) return h;
  const btn = [];
  if (i > 0 && (r.corr || corr10base(S, i)) < CORR_MAX11) btn.push(`<button data-a="corrx">🚶 通路をのばす DP${CORR_COST11}</button>`);
  if (r.side == null && r.kind !== "lord" && sidesOf11(S, i).length < SIDE_MAX11) btn.push(`<button class="main" data-a="digside">↔ ここから脇道を掘る</button>`);
  return h + (btn.length ? `<div class="pk">${btn.join("")}</div>` : "");
};
// 魔物のカード：スキルは買った時に決まり、Lvで強くなる（Ⅰ→Ⅱ→Ⅲ）
function monCard(id){
  const m = S.mons.find(o => o.id === id); if (!m) return `<button data-a="close">閉じる</button>`;
  const D = MON[m.sp], f = formOf(m), fx = monFx5(m), list = skList10(m), L = skStar11(m);
  return `<div class="card"><div class="big">${img(m.sp, m.evos, "sp", "width:112px;height:112px")}</div><div style="flex:1;min-width:0">
      <div class="h2" style="flex-wrap:wrap">${esc(m.nick)}<span style="font-size:12px;color:var(--text)">${f[0]}${m.plus ? "+" + m.plus : ""}</span></div>
      <div>Lv${m.lv} ${rk(m.sp)}${roleTag(m.sp)}</div>
      <div class="hint">体力${monHp5(m)}　攻撃${monAtk5(m)}</div><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>
    <div class="quote">「${esc(f[2].go)}」</div>
    <div class="box"><div class="lab" style="margin:0 0 4px">スキル ${list.length}/${SK_MAX11}<span class="hint">　スキルはLvで強くなる（Lv10でⅡ・Lv20でⅢ）</span></div>
      ${list.map(([k]) => `<div class="skrow">${skChip10(k, L)}<span class="hint">${skText11(k, L)}</span></div>`).join("")}
      <div class="hint">スキルは生まれた時に決まる。あとから増やすには、配合（親から受け継いで1つ増える）か📜スキルの書</div></div>
    <div class="box"><b>${ROLES[D.role].icon}${ROLES[D.role].name}</b>：${ROLES[D.role].text}<br><span class="gold">${fxLine(fx)}</span></div>
    <div class="forms">${D.forms.map((F, k) => `<div class="f ${k === m.evos ? "now" : ""}">${img(m.sp, k)}<div>${F[0]}</div><div>${k === 0 ? "" : "Lv" + EVO_LV5[k - 1]}</div></div>`).join("")}</div>
    <div class="hint">${esc(D.bio)}</div>
    <div class="pk"><button class="main" data-a="move" data-id="${m.id}">🏠 引っ越し</button>${m.home != null ? `<button data-a="out" data-id="${m.id}">控えへ</button>` : ""}<button data-a="rel21open" data-id="${m.id}">👋 手放す</button></div>
    <button data-a="close">閉じる</button>`;
}
function monRow(m){
  const f = formOf(m);
  return `<div class="row" data-a="mon" data-id="${m.id}">${img(m.sp, m.evos, "sp", "width:40px;height:40px")}<div class="tx"><b>${esc(m.nick)}</b> ${f[0]}${m.plus ? `<span class="gold">+${m.plus}</span>` : ""} Lv${m.lv}<div class="sks">${skList10(m).map(([k, L]) => skChip10(k, L)).join("")}</div><small>${restLeft9(S, m) ? '<span class="bad">💤休み</span> ' : ""}${m.home != null ? esc(roomTitle(S, m.home)) + " B" + (floorOf(S, m.home) + 1) : '<span class="bad">控え</span>'}</small><div class="xp"><i style="width:${m.exp / expNext5(m) * 100}%"></i></div></div></div>`;
}
// 朝：盗まれた魔石
const _repBox10 = repBox;
repBox = function (){ let h = _repBox10(); const r = lastRep; const st = r && ((r.raid && r.raid.stolen) || (r.scout && r.scout.stolen)); if (!st) return h; const at = h.lastIndexOf("</div>"); return h.slice(0, at) + `<div class="bad" style="font-size:12px">💎 脇道の鉱脈を荒らされ、魔石を${st23(st)}盗まれた</div>` + h.slice(at); };

// 配合（魔物一覧から2体）：受け継ぐスキルを選ぶ。おまかせならすぐ
function mixSkillModal(){
  const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return `<button data-a="mixsel">もどる</button>`;
  const p = mixPreview7(S, A, B), pool = mixPool18(A, B);
  let h = `<h2>🥚 配合</h2><div class="box mixp">${img(A.sp, A.evos, "sp", "width:44px;height:44px")}<b>＋</b>${img(B.sp, B.evos, "sp", "width:44px;height:44px")}<b>→</b>${p.sp && (S.dex.includes(p.sp) || !p.special) ? img(p.sp, 0, "sp", "width:44px;height:44px") : "<b>？</b>"}</div>`;
  h += `<div class="pk"><button class="main" data-a="mixgo" data-v="auto" style="flex:1">🪄 おまかせで配合</button></div>`;
  h += `<div class="hint">または、受け継ぐスキルを<b>2つまで</b>選ぶ（生まれつき＋新しく1つ増える）</div>` + mixInnNote18(A, B);
  h += pool.map(k => { const on = PICKSEL11.includes(k); return `<div class="row pick ${on ? "on" : ""}" data-a="nestpick" data-v="${k}">${skChip10(k, 1)}<div class="tx"><small>${skText11(k, 1)}</small></div>${on ? "✅" : ""}</div>`; }).join("");
  return h + `<div class="pk"><button data-a="mixsel">もどる</button><button data-a="mixgo" data-v="pick" ${PICKSEL11.length ? "" : "disabled"}>選んだ${PICKSEL11.length}つで配合</button></div>`;
}
function moodWhy(sp, i){ return { face: "", total: 0, html: "" }; }   // 機嫌はなくした

// ---------- タイトル（メインメニュー）：まん中に主。魔法陣の上に立つ ----------
const circleSvg = (cls = "") => `<svg class="mcirc ${cls}" viewBox="0 0 200 200"><g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="96" stroke-width="2"/><circle cx="100" cy="100" r="84" stroke-width="1"/><circle cx="100" cy="100" r="58" stroke-width="1.5"/>
  <polygon points="100,16 173,142 27,142" stroke-width="1.2"/><polygon points="100,184 27,58 173,58" stroke-width="1.2"/></g>
  <g class="runes" fill="currentColor" font-size="9" text-anchor="middle">${"ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ".split("").map((c, k) => { const a = k / 24 * Math.PI * 2; return `<text x="${100 + Math.cos(a) * 90}" y="${103 + Math.sin(a) * 90}">${c}</text>`; }).join("")}</g></svg>`;
function titleScreen(){
  if (altar) return altarScreen();
  if (diffScr) return diffScreen15();
  const M = metaOf8(S), fresh = !SAVED_AT && !S.diffOk23 && S.day <= 1 && ((S.contract && S.contract.lv) || 1) <= 1 && !S.raidsWon;
  const st = fresh ? "はじめての主さま" : `契約${(S.contract && S.contract.lv) || 1}　${S.day}日目　⚔${S.raidsWon || 0}回しのいだ`;
  const seals = BOOK8_IDS.reduce((a, k) => a + bookLv8(S, k), 0);
  return `<div class="title"><div class="embers">${Array.from({ length: 14 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${(k * 0.73) % 6}s;animation-duration:${5 + (k % 4)}s"></i>`).join("")}</div>
    <div class="tlogo"><div class="tsub">迷宮の主になって、勇者を迎え撃て</div><div class="tname">ダンジョンマスター<span>（仮）</span></div></div>
    <div class="tlord">${circleSvg("spin")}<div class="tl-sp">${img("lord", Math.min(2, Math.floor(seals / 4)), "sp", "width:150px;height:150px")}</div></div>
    <div class="tinfo">${st}<br><span class="gold">👻 魂 ${M.souls}</span>　刻印 ${seals}　転生${M.runs}回</div>
    <div class="tmenu">
      <button class="main big" data-a="start">${fresh ? "▶ はじめる" : "▶ つづきから"}</button>
      <button data-a="altar">🔮 主に刻む<small>魂で刻印を刻み、次の周回を強くする</small></button>
      <button data-a="dex">📚 図鑑<small>出会った魔物と配合のレシピ</small></button>
      <button data-a="bakopen">🗂 バックアップ<small>${backups18().length}件</small></button><button data-a="xopen20">🔑 引き継ぎ<small>コード</small></button>
      <button data-a="records">📜 記録と実績<small>${ACH15.filter(a => (metaOf8(S).ach || {})[a[0]]).length}/${ACH15.length} 達成</small></button>
      <button data-a="tut">❓ 遊び方<small>チュートリアルをもう一度</small></button>
      <button class="dim" data-a="sfx">${SFXON16 ? "🔊 効果音 ON" : "🔇 効果音 OFF"}</button><button class="dim" data-a="bgm19">${BGMON19 ? "🎵 BGM ON" : "🎵 BGM OFF"}</button><button class="dim" data-a="wipe">🗑 データを消す</button>
    </div></div>`;
}
// 主の祭壇：主のまわりに刻印が6つ。タップで選んで、魂で刻む
function altarScreen(){
  const M = metaOf8(S), k0 = altarSel, B = BOOK8[k0], lv = bookLv8(S, k0), c = bookCost8(S, k0);
  const seals = BOOK8_IDS.map((k, i) => { const a = (-90 + i * 360 / BOOK8_IDS.length) * Math.PI / 180, L = bookLv8(S, k); return `<button class="seal ${k === k0 ? "on" : ""} ${L ? "lit" : ""}" data-a="altarsel" data-v="${k}" style="left:${50 + Math.cos(a) * 41}%;top:${50 + Math.sin(a) * 41}%"><span>${BOOK8[k].icon}</span><b>${L}</b></button>`; }).join("");
  const tot = BOOK8_IDS.reduce((a, k) => a + bookLv8(S, k), 0);
  return `<div class="title altar">
    <div class="altop"><button data-a="altarback">← もどる</button><span class="gold">👻 魂 <b>${M.souls}</b></span></div>
    <div class="tlord big">${circleSvg("spin glow")}<div class="tl-sp">${img("lord", Math.min(2, Math.floor(tot / 4)), "sp", "width:130px;height:130px")}</div>${seals}</div>
    <div class="aldesc"><div class="h2">${B.icon} ${B.name} <span class="gold">Lv${lv}</span></div>
      <div>${lv ? B.text(lv) + " → " : ""}<span class="good">${B.text(lv + 1)}</span></div>
      <button class="main" data-a="book" data-v="${k0}" ${M.souls >= c ? "" : "disabled"} style="width:100%;margin-top:8px">🔮 魂${c}で刻む</button>
      <div class="hint">刻印は転生しても残る。魂は主が倒れたとき（または転生したとき）、しのいだ襲撃の数だけもらえる</div></div></div>`;
}

// 生まれる子の予告：Lvは強いほうの親と同じ、進化はそのLvで決まる（bal28 の breed5 と同じ決め方）。
// 前は1つ目の姿の名前（「→ ゴーレム」）を出していて、Lv10で生まれた「迷宮の巨神」と食いちがった（Q・エージェントT）
function mixKid11(A, B, sp) { const D = MON[sp], lv = Math.max(A ? A.lv : 1, B ? B.lv : 1); let ev = lv >= EVO_LV5[1] ? 2 : lv >= EVO_LV5[0] ? 1 : 0;
  [A, B].forEach(m => { if (m && m.sp === sp) ev = Math.max(ev, m.evos || 0); }); ev = Math.min(ev, D.forms.length - 1);
  return { sp, lv, evos: ev, name: D.forms[ev][0], cost: typeof cost31 === "function" && typeof COST_ON31 !== "undefined" && COST_ON31 ? cost31(sp) : null }; }
// ---------- 配合の画面：作れるものが一目で分かる。1タップで配合 ----------
function mixScreen(){
  const L = mixList11(S), known = sp => S.dex.includes(sp);
  const row = o => { const A = o.a, B = o.b, child = o.special ? o.k : o.x;
    const face = (sp, m) => m ? img(m.sp, m.evos, "sp", "width:36px;height:36px") : `<span class="ghost">${img(sp, 0, "sp", "width:36px;height:36px")}</span>`;
    const K = mixKid11(A, B, child);
    const res = o.special && !known(child) ? `<span class="q">？</span>` : img(child, K.evos, "sp", "width:40px;height:40px");
    const name = (o.special ? (known(child) ? K.name : "？？？") : `${K.name}+${Math.floor((((A && A.plus) || 0) + ((B && B.plus) || 0)) / 2) + 1}`) + (K.cost != null && (!o.special || known(child)) ? ` <small class="c37">コスト${K.cost}</small>` : "");
    const risk = [A, B].some(m => m && (m.evos || 0) > 0), tag = o.st === "ok" ? `<button class="${risk ? "" : "main"}" data-a="mixdo" data-v="${o.special ? "h:" + o.k : "s:" + o.x}">🥚 配合</button>` : o.st === "lv" ? `<span class="hint mxh">両方Lv${o.need}で作れる<br>${[A, B].filter(Boolean).map(m => m.lv >= o.need ? `<span class="good">✔</span>` : `あとLv${o.need - m.lv}`).join("・")}</span>` : `<span class="hint mxh">あと<b>${MON[A ? o.y : o.x].forms[0][0]}</b><br>がいれば</span>`;   /* 横画面で右の文字が切れていた（「Lv1（あと4）・Lv…」）ので短く2行に（エージェントT） */
    return `<div class="mixrow ${o.st}">${face(o.x, A)}<b>＋</b>${face(o.y, B)}<b>→</b>${res}<div class="tx"><b>${name}</b>${o.special ? '<small class="gold">新しい種族</small>' : '<small>同じ種族で強く</small>'}${risk && o.st === "ok" ? '<small class="bad">⚠ 進化した子が消える</small>' : ""}</div>${tag}</div>`; };   /* ⚠ は名前の下に（ボタンの横に置いたら名前が縦1列に潰れた） */
  const rk = o => [o.a, o.b].some(m => m && (m.evos || 0) > 0) ? 1 : 0, ok = L.filter(o => o.st === "ok").sort((a, b) => rk(a) - rk(b)), rest = L.filter(o => o.st !== "ok");
  return `<h2>🥚 配合</h2><div class="hint">2体がいなくなり、1体の子が生まれる。子は親のスキルを受け継ぎ（おまかせ）、新しく1つ増える</div>
    ${ok.length ? `<div class="lab2">いま作れる</div>${ok.map(row).join("")}` : `<div class="box hint">いま作れる組み合わせはない</div>`}
    ${rest.length ? `<div class="lab2">もう少しで作れる</div>${rest.map(row).join("")}` : ""}
    <button data-a="close">閉じる</button>`;
}
// 配合する前の確認：親2体と、受け継ぐスキル（おまかせが基本）
function mixConfirm(){
  const A = S.mons.find(m => m.id === MX[0]), B = S.mons.find(m => m.id === MX[1]); if (!A || !B) return mixScreen();
  const p = mixPreview7(S, A, B), pool = mixPool18(A, B);
  return `<h2>🥚 配合</h2><div class="box mixp">${img(A.sp, A.evos, "sp", "width:48px;height:48px")}<b>＋</b>${img(B.sp, B.evos, "sp", "width:48px;height:48px")}<b>→</b>${p.special && !S.dex.includes(p.sp) ? "<b>？</b>" : img(p.sp, 0, "sp", "width:52px;height:52px")}</div>
    <div class="hint">${esc(A.nick)} Lv${A.lv}（${roomTitle(S, A.home ?? 0)}）と ${esc(B.nick)} Lv${B.lv}。子は${esc(A.nick)}のいた部屋に住む</div>
    ${mixSkillPick18(A, B, pool)}
    <button data-a="mixopen">← もどる</button>`;
}

// ================= proto12 画面：大部屋と施設 =================
// 住んでいる子の行：仕事のボタン（タップで切りかえ）と、1日の稼ぎ
function gainText(m, i){
  const job = i === m.home ? jobOf12(S, m) : autoJob12(S, m, S.path[i]), g = jobGain9(S, m, i) || {};
  const lab = job ? FAC9[job].icon + FAC9[job].name : "🛡構え";
  const out = g.dp ? `💎+${g.dp}/日` : g.xp && job === "train" ? `⚔️+${g.xp}/日` : g.eye ? `👁+${g.eye}` : job === "bed" ? "💤" : "";
  return i === m.home ? `<button class="mini job" data-a="jobcyc" data-id="${m.id}">${m.job ? "" : "🪄"}${lab}</button> ${out}` : `${lab} ${out}`;
}
// 部屋の施設（1枠。11/20：部屋の属性は1つ。属性ごとに部屋の形を変える）
function facSlots12(i){
  const r = S.path[i]; if (!r || r.kind !== "den") return "";
  const F = facsOf12(r);
  const NS = facSlots18(r), sz = szOf18(r), ec = expCost18(S, r);
  let h = `<div class="sz18"><span class="szb">広さ ${"▰".repeat(sz)}<i>${"▰".repeat(3 - sz)}</i></span><small>${COST_ON31 ? costLab31(S, i) + "・1体のコスト" + lim31(S, i).one + "まで" : "定員" + capOfSlot7(S, i)}・施設${NS}枠</small>${ec != null ? `<button class="mini up" data-a="roomexp" data-v="${i}" ${S.dp < ec ? "disabled" : ""}>広げる<br>💎${ec}</button><small class="nx">→ 定員${SZ18.cap[sz + 1]}・施設${SZ18.slots[sz + 1]}枠</small>` : `<small class="gold">いちばん広い</small>`}</div><div class="lab">施設 ${F.length}/${NS}</div><div class="facrows">${F.map(k => { const lv = flv16(r, k), up = UP16.includes(k), c = UPCOST16[lv + 1];
    return `<div class="frow"><span class="fi">${FAC9[k].icon}</span><div class="ft"><b>${FAC9[k].name}</b>${up ? `<span class="stars">Lv${lv}<i>/3</i></span>` : ""}<small>${FAC9[k].text}</small>${up && lv < 3 ? `<small class="nx">強化で ${UPTEXT16[k]}</small>` : ""}</div>${up && lv < 3 ? `<button class="mini up" data-a="facup" data-v="${k}" ${S.dp < c ? "disabled" : ""}>強化<br>💎${c}</button>` : ""}<button class="x" data-a="facrm" data-v="${k}">✕</button></div>`; }).join("")}${F.length < NS ? `<button class="fch add" data-a="facopen">＋ 施設を置く 💎${FAC_COST12}</button>` : ""}</div>`;
  if (facOpen === i && F.length < NS) h += `<div class="facpick">${FAC12.filter(k => !F.includes(k)).map(k => { const ok = k === "alcove" || facUnlocked9(S, k); return `<button class="fpk" data-a="facadd" data-v="${k}" ${ok ? "" : "disabled"}><b>${ok ? FAC9[k].icon : "🔒"}${FAC9[k].name}</b><small>${ok ? FAC9[k].text : `襲撃を${FAC9[k].unlock}回しのぐと使える`}</small></button>`; }).join("")}</div>`;
  return h;
}
roomDungeonLine10 = function (i){
  const r = S.path[i], bits = [], c = corr10(S, i);
  if (c) bits.push(`🚶手前の通路 ${"▮".repeat(c)}`);
  if (hasFac12(r, "watch")) bits.push("👁見張りがいれば待ち伏せ");
  if (hasFac12(r, "alcove")) bits.push("🌀勇者が迷い込む");
  if (hasFac12(r, "bed")) bits.push('<span class="bad">💤昼の襲撃で、寝ている子が襲われる</span>');
  if (hasFac12(r, "mine")) bits.push('<span class="bad">💎盗賊に魔石を盗まれる</span>');
  if (trapRooms10(S).includes(i)) bits.push("🪤手前に罠");
  if (known10(S, i)) bits.push('<span class="bad">🗺勇者に地図を知られている</span>');
  return bits.length ? `<div class="dline">${bits.join("　")}</div>` : "";
};
const _roomSheet11 = roomSheet;
roomSheet = function (i){
  let h = _roomSheet11(i); const r = S.path[i]; if (addPick != null || !r || r.kind !== "den") return h;
  h = h.replace('<button class="main" data-a="digside">↔ ここから脇道を掘る</button>', "");
  // 「作りかえる」（1部屋1用途の名残）は消して、施設の枠を出す
  h = h.replace(/<div class="lab">作りかえる[\s\S]*?<\/div><\/div>/, "");
  const at = h.indexOf('<div class="rs-res">');
  return at < 0 ? h + facSlots12(i) : h.slice(0, at) + facSlots12(i) + h.slice(at);
};
// 掘る：大部屋を本道に足すだけ。最初の施設を1つ選ぶ（無料）
function digModal(){
  const nf = needNewFloor(S), ch = digChoices7(S);
  if (nf && !digSel.theme) digSel.theme = ch[Math.floor(Math.random() * ch.length)];
  if (!FAC12.includes(digSel.fac) && digSel.fac !== "none") digSel.fac = "mine";
  const cost = digCost7(S);
  let h = `<h2>⛏ 大部屋を掘る <span class="gold">DP ${cost}</span></h2><div class="hint">主の間の手前に、勇者が必ず通る大部屋を足す。中に施設を3つまで置ける</div>`;
  h += `<div class="lab2">① 最初の施設（無料）</div><div class="roles">${FAC12.map(k => k === "alcove" || facUnlocked9(S, k) ? `<button class="${digSel.fac === k ? "on" : ""}" data-a="digfac" data-v="${k}">${FAC9[k].icon}${FAC9[k].name}</button>` : `<button disabled>🔒${FAC9[k].name}</button>`).join("")}<button class="${digSel.fac === "none" ? "on" : ""}" data-a="digfac" data-v="none">なし</button></div>${FAC9[digSel.fac] ? `<div class="hint">${FAC9[digSel.fac].text}</div>` : ""}`;
  h += `<div class="lab2">② 手前の通路の長さ</div><div class="roles">${[1, 2, 3].map(c => `<button class="${digSel.corr === c ? "on" : ""}" data-a="digcorr" data-v="${c}">${"▮".repeat(c)} ${["短い", "ふつう", "長い"][c - 1]}</button>`).join("")}</div><div class="hint">長い通路は、勇者が歩くあいだ弓・投石・罠で削れる。そのぶん援軍（駆けつけ）も遠い</div>`;
  if (nf) h += `<div class="hint">⬇ この部屋から新しい層（B${lastFloor(S) + 2}）になる</div>`;
  const ok = S.dp >= cost && S.path.length < MAX_PATH;
  return h + `<div class="pk"><button data-a="close">やめる</button><button class="main" data-a="dig3" ${ok ? "" : "disabled"}>⛏ 掘る</button></div>`;
}

// 難易度を選ぶ（はじめての契約のときだけ）
function diffScreen15(){
  const mx = diffMax15(S), D = DIFF15[diffSel];
  const list = DIFF15.map((x, i) => { const lock = i > mx; return `<button class="drow ${i === diffSel ? "on" : ""} ${lock ? "lock" : ""}" data-a="diffsel" data-v="${i}" ${lock ? "disabled" : ""}><span class="di">${lock ? "🔒" : x.icon}</span><span class="dn">${x.name}</span><span class="dr">魂×${x.rate}</span></button>`; }).join("");
  return `<div class="title diff">
    <div class="altop"><button data-a="diffback">← もどる</button><span class="gold">難易度をえらぶ</span></div>
    <div class="dsel">${list}</div>
    <div class="ddesc"><div class="demb">${D.icon}</div><div class="h2">${D.name}</div><div>${D.text}</div>
      <div class="dstats"><span>勇者の強さ <b>×${(D.fame || 1).toFixed(1)}${D.rate > (D.fame || 1) + 0.05 && DIFF15.indexOf(D) >= 2 ? `→×${D.rate}` : ""}</b></span><span>勇者の数 <b>+${D.party}</b></span><span>魂 <b class="gold">×${D.rate}</b></span></div>
      <div class="hint">契約を達成すると、次の難易度が開く</div></div>
    <button class="main big" data-a="diffgo" style="width:100%;max-width:340px">▶ ${D.name}ではじめる</button></div>`;
}
