// ================= name30：名前は種族に合うものから（狼に「ホネ」がつくのは変だった）。自分で決めることもできる =================
const NAMES30 = {
  beast: "キバ ハヤテ クロ シロ ガロ ルプス ギン コテツ ヤマト ライ ジン ラグ ポチ ハチ フブキ アラシ ツバキ モミジ カゲ リク ソウ タケル グレン ヴォルフ ロボ ブチ チャチャ ミナモ イブキ ノワール ハク ガルム フェン ウル トキ ナギ ゴウ ルナ セツナ カイ チビ ムサシ ジロウ ラッシュ ドン ボス ミミ スズ".split(" "),
  rodent: "チュウ ネズ チョロ コロ ポッケ カジリ ヒゲ チップ ナッツ モグ ピコ チー ススケ クルミ ドングリ ハムロ トト ミル チロ ペペ ククル コッペ タビ ネネ ポポ ミント ラタ ジャンク ガジガジ ヨル スミ ニブル ピップ コソ ハシリ".split(" "),
  bat: "コウ バット ヨル ムーン キキ ハネ ツバサ ヒラリ ナイト シャドウ キュウ ヴァン ピピ フワ クロハ トバリ ヨミ ミッド ソナー エコー".split(" "),
  slime: "プル ポヨ ムニ トロ ぷるる モチ ゼリ ポタ ぬる ドロ ピチョ タプ ミズ スラ プリン グミ ペタ ポチャ ムチ ニュル トロリ プニ ボヨン マル ツル コロン ヌー シズク アワ ポコ ヌメ リム ペロ ブヨ ポルン タレ".split(" "),
  bone: "ホネ カラン ガイコ ボーン シャレ ドクロ コツ カタカタ スカル ガラ ホネゾウ コキ リブ ケン フィーマ カルシ ムクロ シカバネ ナラク クガ ヒョウ ゲンジ サムラ ボロ ジジ ガイ ヨミジ タマシ カコ アバラ スネ ボネオ ゴツ".split(" "),
  goblin: "ゴブ ガギ ズル ボッカ ギギ ゲッコ ザク ドゥル グリ ヤミ トト ベル ブッチ ガンス ジャギ ズモ ノッポ チビゴ ガブ ゲン ボロゾ ムグ ザッパ ギョロ ドラン ハグ ブブ ヌッカ ガッツ ジグ ラッツ ゴロツ ズンダ バルゴ ギャン".split(" "),
  orc: "ゴルド ガンズ ドルガ ブルグ ザルグ ゴウバ ムガ ドーガ グロム バズ ガロウ ドグマ ボルグ ザンガ グルド オルガ ラグナ ドム ボウガ ガイア".split(" "),
  demon: "ベル ザザ メル リリス アザ モロ ヴィナ ゼル ネビ ロキ マモ アスタ バアル イブリ クロウ ルシ ガープ シャクス ダンタ フォラ ムルム レビ アモン ヴァル オセ".split(" "),
  ghost: "ヒュー ユラ モヤ ゆうれ カスミ ウスミ スー フワリ オボロ トバリ シノ ヨミ カゲロウ ヒトダマ ミスト アオビ レイ コダマ ソヨ ハカナ".split(" "),
  eye: "ギョロ メダマ ミール アイ ジト ヒトミ ミハリ ガン マナコ ジッ ノゾキ アイズ キョロ ルック センリ".split(" "),
  dragon: "ヒバナ ドラ リュウ ホムラ カエン グレン ブレイズ ルビー サラマ ヒノコ エンジ オウカ ガルダ ヴリトラ ファフ イグニス ラヴァ ソル アカツキ コウエン".split(" "),
  rock: "ゴロ イワオ ガン ロック ゴーレム ドッシ イシマル カタ ゴツ ジャリ ボルダ ゲンブ ガンテツ テツ イワ ストン ガーゴ ハガネ クロガネ オモシ".split(" "),
  bug: "ツム イト クモリ ヌイ アミ ハリ チクチク ヤツメ スパイ ウェブ シノビ ハチ ムカデ カサカサ ジガ ヌシ アシナガ".split(" "),
  plant: "キノ シメジ マイタケ ポコ ホコリ カビ ツクシ ナメコ エノキ モス ポッシ キノコ フサ ミドリ コケ シダ ツタ ネッコ".split(" "),
  chest: "ハコ タカラ ガブリ フタ カギ ミミック ガチャ ニセモン ツボ コッソ".split(" "),
};
function nameKind30(sp) { const s = sp || "", D = (typeof MON !== "undefined" && MON[s]) || {}, f = D.fam || "";
  if (/wolf|jackal|chimera|wolfrider/.test(s)) return "beast"; if (/rat/.test(s)) return "rodent"; if (/bat/.test(s)) return "bat"; if (/slime/.test(s) || f === "slime") return "slime";
  if (/skeleton|bone|skel|warden|lich|ghoul/.test(s)) return "bone"; if (/orc|ogre|berserker/.test(s)) return "orc"; if (/goblin|kobold|sapper|underlord|vaultkeeper/.test(s)) return "goblin";
  if (/ghost|wraith|spore/.test(s)) return "ghost"; if (/eye/.test(s)) return "eye"; if (/dragon|salamander|ifrit|lava|ember|flame/.test(s)) return "dragon"; if (/golem|gargoyle|stone/.test(s)) return "rock";
  if (/mimic|chest/.test(s)) return "chest"; if (/spider|web/.test(s)) return "bug"; if (/fungus|myconid|gemeater/.test(s)) return "plant"; if (/imp|demon|count|vampire|maou|mind|shaman/.test(s) || f === "demon") return "demon";
  return f === "beast" ? "beast" : f === "undead" ? "bone" : f === "matter" ? "rock" : f === "nature" ? "plant" : f === "dragon" ? "dragon" : "goblin"; }
function name30(sp, used) { const L = NAMES30[nameKind30(sp)] || NAMES30.goblin, free = L.filter(n => !used.has(n)); if (free.length) return free[Math.floor(Math.random() * free.length)]; const b = L[Math.floor(Math.random() * L.length)]; for (let k = 2; k < 99; k++) if (!used.has(b + k)) return b + k; return b; }
newMon5 = (prev => function (sp) { const m = prev.apply(this, arguments); try { if (m && !m.named30) { const used = new Set((typeof S !== "undefined" && S && S.mons ? S.mons : []).map(x => x.nick)); m.nick = name30(m.sp, used); } } catch (e) {} return m; })(newMon5);
// 名前を変える（自分で決める／おまかせ）
monCard = (prev => function (id) { const h = prev.apply(this, arguments); try { const m = S.mons.find(o => o.id === id); if (!m || N) return h; return h.replace('<div class="box wp30">', `<div class="tok27"><button data-a="nm30" data-v="${m.id}">✏ 名前を変える</button></div><div class="box wp30">`); } catch (e) { return h; } })(monCard);
function nameModal30(id) { const m = S.mons.find(o => o.id === id); if (!m) return `<button data-a="close">閉じる</button>`; const used = new Set(S.mons.filter(o => o !== m).map(x => x.nick)), sug = []; for (let k = 0; k < 6; k++) { const n = name30(m.sp, new Set([...used, ...sug])); if (!sug.includes(n)) sug.push(n); }
  return `<h2>✏ ${esc(m.nick)}の名前</h2><input id="nm30in" maxlength="8" value="${esc(m.nick)}" style="width:100%;box-sizing:border-box;font-size:18px;padding:10px;border-radius:10px;border:1px solid #6a5444;background:#1e1612;color:#fff"><div class="hint" style="margin:6px 0">8文字まで。おまかせの候補（${({ beast: "けもの", rodent: "ねずみ", bat: "こうもり", slime: "スライム", bone: "ほね", goblin: "小鬼", orc: "大鬼", demon: "悪魔", ghost: "霊", eye: "目玉", dragon: "竜", rock: "岩", bug: "虫", plant: "きのこ", chest: "宝箱" })[nameKind30(m.sp)] || ""}らしい名前）：</div><div style="display:flex;flex-wrap:wrap;gap:6px">${sug.map(n => `<button data-a="nm30pick" data-v="${esc(n)}">${esc(n)}</button>`).join("")}</div><div class="mixbtn18" style="margin-top:10px"><button data-a="mcard27" data-v="${m.id}">やめる</button><button class="main" data-a="nm30ok" data-v="${m.id}">決める</button></div>`; }
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="nm30"],[data-a="nm30pick"],[data-a="nm30ok"]'); if (!b || !S) return; ev.stopImmediatePropagation(); ev.preventDefault(); const a = b.dataset.a;
  if (a === "nm30") { const id = +b.dataset.v; modal = () => nameModal30(id); render(); return; }
  if (a === "nm30pick") { const i = document.getElementById("nm30in"); if (i) i.value = b.dataset.v; return; }
  if (a === "nm30ok") { const m = S.mons.find(o => o.id === +b.dataset.v), i = document.getElementById("nm30in"), v = i ? i.value.trim().slice(0, 8) : ""; if (m && v) { m.nick = v; m.named30 = 1; try { save(); toast(`✏ 名前を「${v}」にした`); } catch (e) {} } modal = () => monCard(m.id); render(); } }, true);
// 前のセーブで、ほかの種族の名前（狼に「ホネ」など）がついている子は、一度だけ種族に合う名前に直す（自分でつけた名前はそのまま）
applySave = (prev => function () { const r = prev.apply(this, arguments); try { if (S && S.mons && !S.nm30fix) { S.nm30fix = 1; const all = {}; Object.keys(NAMES30).forEach(k => NAMES30[k].forEach(n => { (all[n] = all[n] || []).push(k); })); const used = new Set(S.mons.map(m => m.nick)); S.mons.forEach(m => { if (m.named30) return; const ks = all[m.nick]; if (ks && !ks.includes(nameKind30(m.sp))) { used.delete(m.nick); m.nick = name30(m.sp, used); used.add(m.nick); } }); } } catch (e) {} return r; })(applySave);
/* 生きている子どうしで名前がかぶらないように（エージェントT 11/29夜。Q：1日目の3体のうち2体が「ペコ」、後半に「ギギ」が3体）。
   newMon5 は S.mons にいる子の名前を避けるが、始めの3体（S.mons に入る前に続けて作る）・保管庫から連れてきた子（名前を引き継ぐ）・配合の子などはすり抜けていた。
   そこで昼の画面を描くたびに見て、かぶっていたら、あとから来た子（id が大きい方）を種族に合う別の名前にする。自分でつけた名前（named30）は変えない。夜のあいだは名札が変わらないよう触らない */
function dedupe30(S0) { if (!S0 || !S0.mons || S0.sim23) return 0; const seen = new Set(), used = new Set(S0.mons.map(m => m.nick)); let n = 0;
  S0.mons.slice().sort((a, b) => (b.named30 ? 1 : 0) - (a.named30 ? 1 : 0) || (a.id || 0) - (b.id || 0)).forEach(m => { if (!seen.has(m.nick)) { seen.add(m.nick); return; } if (m.named30) return;
    const nn = name30(m.sp, used); m.nick = nn; used.add(nn); seen.add(nn); n++; });
  return n; }
{ const _r = render; render = function () { try { if (typeof S !== "undefined" && S && !N && dedupe30(S)) save(); } catch (e) {} return _r.apply(this, arguments); }; }
