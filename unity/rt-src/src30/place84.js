/* ================= place84：配置の画面（本人 12/12「いっそ全部配置設定させるか。前衛後衛も鉱石掘る場所も宿舎も、ある程度区画で絞って」→ 地図と3Dの両方で置く c） =================
   段1（この版）：上から見た層の地図で置く
   ・層の地図をます目で見せ、区画ごとに置けるものを色で分ける
       赤＝前衛の区画（入口から近い側）／青＝後衛の区画（奥）／緑の点線＝宿舎を置ける所（壁ぎわ）
   ・魔物をタップ→ます目をタップで、その子の持ち場が決まる。赤に置けば前衛、青に置けば後衛（前の 🛡/🏹 と同じ m.fr83 も合わせる）
   ・宿舎をタップ→緑の所をタップで、その層のそこに宿舎が建つ（3Dの絵は段2）
   ・「🪄 おまかせに戻す」で、この層の手置きを消す
   段2（まだ）：3Dの中を歩いてその場で置く／宿舎の絵／掘る場所
   スイッチ：PL_ON84（?pl84=0 で切） */
var PL_ON84 = true;
try { const q = /[?&]pl84(?:=(\d))?/.exec(location.search); if (q) PL_ON84 = q[1] !== "0"; } catch (e) {}
const PL84 = { room: null, sel: null };
/* 12/13 おまかせの試算（S が写しに入れかわっている間）に、本物の3Dの層を書きかえていた → 写しの間は3Dに触らない */
const simS87 = () => { try { return !S || !!S.sim23 || (typeof PRE27 !== "undefined" && PRE27 && S === PRE27.clone); } catch (e) { return false; } };
/* 12/12 本人「台座いらんな 概念」→ 台座は切る（型の形と、前衛・後衛の区画・宿舎の壁ぎわだけ残す）。?ped84=1 で戻せる */
var PED_ON84 = false; try { const q = /[?&]ped84(?:=(\d))?/.exec(location.search); if (q) PED_ON84 = q[1] !== "0"; } catch (e) {}

/* ---- 区画：入口からの道のりで前衛・後衛を分け、壁ぎわの広間のマスを宿舎の所にする ---- */
function zones84(S0, i) {
  const G = g30(S0, i); if (!G) return null; const W = G.W, H = G.H, mid = (W - 1) >> 1, rc = g30reach77(G), ok = (x, y) => g30at(G, x, y) > 0 && !(rc && !rc.has(y * W + x));
  const d = new Array(W * H).fill(-1), q = [[mid, 0]]; d[mid] = 0;
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!ok(nx, ny) || d[ny * W + nx] >= 0) continue; d[ny * W + nx] = d[y * W + x] + 1; q.push([nx, ny]); } }
  const cells = []; for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (ok(x, y) && d[y * W + x] >= 0) cells.push({ x, y, v: g30at(G, x, y), d: d[y * W + x] });
  const ds = cells.map(c => c.d).sort((a, b) => a - b), cut = ds[Math.floor(ds.length * 0.4)] ?? 0;
  cells.forEach(c => { c.z = c.d <= cut ? "front" : "back"; c.edge = c.v >= 2 && c.d > 2 && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => g30at(G, c.x + dx, c.y + dy) === 0).length >= 2;   /* 宿舎の所：入口すぐでない広間の角（岩が2面以上）。前は壁ぎわ全部で、ほぼ全マスが点線になっていた */ });
  const at = {}; cells.forEach(c => { at[c.x + "," + c.y] = c; });
  const sl = G.sl84 || null; if (sl) { cells.forEach(c => { c.edge = false; }); sl.forEach(q => { const c = at[q.x + "," + q.y]; if (c) { c.slot = q.k; c.z = q.k === "B" ? "back" : q.k === "F" ? "front" : c.z; c.edge = q.k === "D"; } }); }
  return { G, W, H, mid, cells, at, sl };
}

/* ---- 手置きの持ち場を、夜も昼も使う（g30home の一番外側で上書き） ---- */
g30home = (prev => function (S0, i) { const out = prev.apply(this, arguments); if (!PL_ON84) return out;
  try { const Z = zones84(S0, i); if (!Z) return out; const cnt = {};
    Object.values(out).forEach(c => { const k = c[0] + "," + c[1]; cnt[k] = Math.max(cnt[k] || 0, (c[2] || 0) + 1); });
    S0.mons.filter(m => m.home === i && m.cell83 && m.cell83.r === i).forEach(m => { const k = m.cell83.x + "," + m.cell83.y; if (!Z.at[k]) { delete m.cell83; return; } const o = out[m.id]; if (o) { const ok2 = o[0] + "," + o[1]; cnt[ok2] = Math.max(0, (cnt[ok2] || 1) - 1); } out[m.id] = [m.cell83.x, m.cell83.y, cnt[k] || 0]; cnt[k] = (cnt[k] || 0) + 1; });
    /* 型の層：手で置いていない子も台座に入れる（前衛の子は🛡、後衛の子は🏹。足りなければ空いている方） */
    const G = Z.G; if (G.sl84) { const taken = new Set(S0.mons.filter(m => m.home === i && m.cell83 && m.cell83.r === i).map(m => m.cell83.x + "," + m.cell83.y)), free = k => G.sl84.filter(q => q.k === k && !taken.has(q.x + "," + q.y));
      S0.mons.filter(m => m.home === i && m.sp !== "maou" && !(m.cell83 && m.cell83.r === i)).sort((a, b) => a.id - b.id).forEach(m => { let back = m.fr83 === "back"; if (!m.fr83) { try { back = fr70(m).includes("後衛"); } catch (e) {} }
        const L = free(back ? "B" : "F"), q = L[0] || free(back ? "F" : "B")[0]; if (q) { taken.add(q.x + "," + q.y); out[m.id] = [q.x, q.y, 0]; return; }
        /* 台座が足りない子：岩の中に残さない（12/12 坑道で台座より子が多いと、元の形の場所＝岩の中に立っていた）。同じ側の、まだ誰もいない広間のマスへ（壁から離れたマスを先に） */
        const rockN = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => g30at(G, c.x + dx, c.y + dy) === 0).length;
        const C2 = Z.cells.filter(c => c.v >= 2 && !c.slot && !taken.has(c.x + "," + c.y)).sort((a, b) => ((a.z === (back ? "back" : "front")) ? 0 : 10) + rockN(a) - (((b.z === (back ? "back" : "front")) ? 0 : 10) + rockN(b)));
        const z = C2[0]; if (!z) return; taken.add(z.x + "," + z.y); out[m.id] = [z.x, z.y, 0]; }); }
  } catch (e) {} return out; })(g30home);

/* ---- 画面 ---- */
function plOpen84(i) { if (!PL_ON84) return; const D = dens20(); PL84.room = i != null && S.path[i] ? i : (D.includes(roomSel) ? roomSel : D[0]); PL84.sel = null; plDraw84(); }
function plClose84() { const e = document.getElementById("pl84"); if (e) e.remove(); try { CV.sig = ""; } catch (e) {} render(); }
function plDraw84() {
  let box = document.getElementById("pl84"); if (!box) { box = document.createElement("div"); box.id = "pl84"; document.body.appendChild(box); box.addEventListener("click", plClick84); }
  const i = PL84.room, Z = zones84(S, i); if (!Z) { box.innerHTML = `<div class="pl84in"><div class="hint">この層は地図がありません</div><button data-p="close">閉じる</button></div>`; return; }
  const vh = Math.min(innerHeight, innerWidth) * 0.80, cs = Math.max(18, Math.floor(vh / Z.H)), w = cs * Z.W, h = cs * Z.H;
  const ms = S.mons.filter(m => m.home === i && m.sp !== "maou"), home = (() => { try { return g30home(S, i); } catch (e) { return {}; } })();
  const dorms = (S.dorms82 || []);
  let grid = ""; for (let y = 0; y < Z.H; y++) for (let x = 0; x < Z.W; x++) { const c = Z.at[x + "," + y], top = (Z.H - 1 - y) * cs, left = x * cs;
    const cls = !c ? (y === 0 && x === Z.mid ? "ent" : "rock") : c.z; grid += `<div class="c84 ${cls} ${c && c.edge ? "edge" : ""} ${Z.sl ? (c && c.slot ? "sl84c s84" + c.slot : "nos84") : ""}" data-p="cell" data-x="${x}" data-y="${y}" style="left:${left}px;top:${top}px;width:${cs}px;height:${cs}px">${Z.sl && c && c.slot ? `<span class="sl84">${c.slot === "F" ? "🛡" : c.slot === "B" ? "🏹" : "🏠"}</span>` : ""}</div>`; }
  const stack = {}; let toks = "";
  ms.forEach(m => { const c = home[m.id]; if (!c) return; const k = c[0] + "," + c[1], n = stack[k] = (stack[k] || 0) + 1, z = Z.at[k], sz = cs * 0.72, left = c[0] * cs + (cs - sz) / 2 + (n - 1) * cs * 0.42, top = (Z.H - 1 - c[1]) * cs + (cs - sz) / 2 - (n - 1) * cs * 0.3;
    toks += `<div class="t84 ${PL84.sel === "m" + m.id ? "on" : ""} ${m.cell83 ? "hand" : ""} ${z ? z.z : ""}" data-p="mon" data-v="${m.id}" style="left:${left}px;top:${top}px;width:${sz}px;height:${sz}px">${img(m.sp)}<span class="nm84">${m.nick.slice(0, 4)}</span></div>`; });
  dorms.filter(d => d.room === i && d.cell).forEach(d => { const sz = cs * 0.7, left = d.cell[0] * cs + (cs - sz) / 2, top = (Z.H - 1 - d.cell[1]) * cs + (cs - sz) / 2; toks += `<div class="t84 dorm ${PL84.sel === "d" + d.id ? "on" : ""}" data-p="dorm" data-v="${d.id}" style="left:${left}px;top:${top}px;width:${sz}px;height:${sz}px">🏠</div>`; });
  const tabs = dens20().map(k => `<button class="${k === i ? "on" : ""}" data-p="room" data-v="${k}">${(() => { try { return roomShort20(k); } catch (e) { return "層" + k; } })()}</button>`).join("");
  const loose = dorms.filter(d => !d.cell || d.room == null).map(d => `<button class="${PL84.sel === "d" + d.id ? "on" : ""}" data-p="dorm" data-v="${d.id}">🏠 ${baseName82(d.sp)}の宿舎（まだ置いていない）</button>`).join("");
  const selM = PL84.sel && PL84.sel[0] === "m" && S.mons.find(o => o.id === +PL84.sel.slice(1)), selD = PL84.sel && PL84.sel[0] === "d" && dorms.find(o => o.id === +PL84.sel.slice(1));
  const tip = selM ? `${selM.nick} をどこに置く？ <b class="fz">赤</b>＝前衛　<b class="bz">青</b>＝後衛` : selD ? `宿舎をどこに建てる？ <b class="ez">緑の点線</b>（📚訓練部屋の宿舎の間）` : `魔物か宿舎をタップしてから、置きたいマス目をタップ`;
  box.innerHTML = `<div class="pl84in"><div class="map84" style="width:${w}px;height:${h}px">${grid}${toks}<div class="entl">入口 ▼</div></div>
    <div class="side84"><div class="hd">🗺 配置</div><div class="tabs84">${tabs}</div><div class="tip84">${tip}</div>
      <div class="lg84"><span class="fz">■ 前衛</span><span class="bz">■ 後衛</span><span class="ez">▢ 宿舎の所</span></div>
      <div class="tpl84"><div class="hint">部屋の型（変えると、この層の手置きは消える）</div>${["", ...Object.keys(TPL84)].map(k => `<button class="${(S.path[i].tpl84 || "") === k ? "on" : ""}" data-p="tpl" data-v="${k}">${k ? TPL84[k].name : "元の形"}</button>`).join("")}${S.path[i].tpl84 ? `<div class="hint">${TPL84[S.path[i].tpl84].note}</div>` : ""}</div>
      ${loose ? `<div class="loose84">${loose}</div>` : ""}
      <div class="row84"><button data-p="auto">🪄 この層をおまかせに戻す</button><button class="main" data-p="close">閉じる</button></div></div></div>`;
}
function plClick84(ev) { const b = ev.target.closest("[data-p]"); if (!b) return; ev.stopPropagation(); const p = b.dataset.p, v = b.dataset.v, i = PL84.room;
  if (p === "close") return plClose84();
  if (p === "room") { PL84.room = +v; PL84.sel = null; return plDraw84(); }
  if (p === "tpl") { if ((S.path[i].tpl84 || "") !== v) { setTpl84(i, v || null); try { toast(`この層を「${v ? TPL84[v].name : "元の形"}」にした`); } catch (e) {} } PL84.sel = null; return plDraw84(); }
  if (p === "auto") { S.mons.forEach(m => { if (m.home === i && m.cell83) { delete m.cell83; delete m.fr83; } }); PL84.sel = null; try { save(); } catch (e) {} try { toast("この層の配置をおまかせに戻した"); } catch (e) {} return plDraw84(); }
  if (p === "mon") { PL84.sel = PL84.sel === "m" + v ? null : "m" + v; return plDraw84(); }
  if (p === "dorm") { PL84.sel = PL84.sel === "d" + v ? null : "d" + v; return plDraw84(); }
  if (p === "cell") { const x = +b.dataset.x, y = +b.dataset.y, Z = zones84(S, i), c = Z && Z.at[x + "," + y]; if (!PL84.sel) return;
    if (PL84.sel[0] === "m") { const m = S.mons.find(o => o.id === +PL84.sel.slice(1)); if (!m || !c) { try { toast("岩の中には置けない"); } catch (e) {} return; }
      if (Z.sl) { if (!c.slot || c.slot === "D") { try { toast("この型では 🛡・🏹 の台座にだけ置ける"); } catch (e) {} return; } const who = S.mons.find(o => o !== m && o.cell83 && o.cell83.r === i && o.cell83.x === x && o.cell83.y === y); if (who) { if (m.cell83 && m.cell83.r === i) who.cell83 = { ...m.cell83 }; else { delete who.cell83; } } }   /* 台座は1体。いる子とは入れかえ */
      m.cell83 = { r: i, x, y }; m.fr83 = c.z; PL84.sel = null; try { save(); } catch (e) {} return plDraw84(); }
    if (PL84.sel[0] === "d") { const d = (S.dorms82 || []).find(o => o.id === +PL84.sel.slice(1)); if (!d || !c || !c.edge) { try { toast("宿舎は緑の点線（広間の角）にだけ建てられる"); } catch (e) {} return; }
      if ((S.dorms82 || []).some(o => o !== d && o.room === i && o.cell && o.cell[0] === x && o.cell[1] === y)) { try { toast("そこにはもう宿舎がある"); } catch (e) {} return; }
      d.room = i; d.cell = [x, y]; PL84.sel = null; try { save(); } catch (e) {} return plDraw84(); } } }

/* ---- 入口：部屋の画面のボタン ---- */
roomPage20 = (prev => function (i) { let h = prev.apply(this, arguments); if (!PL_ON84) return h; try { h = h.replace('<button data-a="mons">👾 一覧</button>', '<button data-a="pl84">🗺 配置</button><button data-a="mons">👾 一覧</button>'); } catch (e) {} return h; })(roomPage20);
document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest('[data-a="pl84"]'); if (!b || !PL_ON84) return; ev.stopImmediatePropagation(); ev.preventDefault(); plOpen84(roomSel); }, true);
{ const st = document.createElement("style"); st.textContent = `#pl84{position:fixed;inset:0;z-index:9000;background:rgba(10,8,6,.94);display:flex;align-items:center;justify-content:center;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 8px max(10px,env(safe-area-inset-left))}
.pl84in{display:flex;gap:14px;align-items:center;max-width:100%;max-height:100%}
.map84{position:relative;flex:0 0 auto;border:2px solid #5a4630;border-radius:6px;background:#1a1410}
.c84{position:absolute;box-sizing:border-box}.c84.rock{background:#14100c}.c84.ent{background:#3a2c1a}
.c84.front{background:#5a2a24;border:1px solid rgba(255,140,120,.25)}.c84.back{background:#24304e;border:1px solid rgba(140,170,255,.25)}
.c84.edge{outline:2px dashed rgba(120,230,140,.65);outline-offset:-4px}
.t84{position:absolute;border-radius:50%;background:#2c2218;border:2px solid #c9a46a;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:18px;box-shadow:0 2px 4px rgba(0,0,0,.6)}
.t84{overflow:visible}.t84 img,.t84 canvas{width:100%!important;height:100%!important;object-fit:contain;border-radius:50%}.nm84{position:absolute;left:50%;top:100%;transform:translateX(-50%);font-size:10px;line-height:1;white-space:nowrap;color:#fff;background:rgba(0,0,0,.7);padding:1px 3px;border-radius:4px;pointer-events:none}.t84.front{border-color:#ff8a78}.t84.back{border-color:#8fb0ff}.t84.hand::after{content:"✋";position:absolute;right:-6px;top:-6px;font-size:10px}
.t84.dorm{border-radius:8px;background:#2b3a22;border-color:#8fe39a}.t84.on{outline:3px solid #ffe08a;outline-offset:2px;z-index:3}
.entl{position:absolute;left:50%;bottom:-20px;transform:translateX(-50%);font-size:12px;color:#d8c3a0}
.side84{display:flex;flex-direction:column;gap:8px;min-width:0;max-width:300px;color:#ecdcc0}
.side84 .hd{font-size:18px;font-weight:700}.tabs84{display:flex;flex-wrap:wrap;gap:4px}.tabs84 button{min-height:34px;padding:2px 8px}.tabs84 button.on{background:#e8b84a;color:#2a1a08}
.tip84{font-size:14px;line-height:1.5}.lg84{display:flex;gap:10px;font-size:12px}.fz{color:#ff8a78}.bz{color:#8fb0ff}.ez{color:#8fe39a}
.c84.nos84{opacity:.55}.c84.sl84c{box-shadow:inset 0 0 0 2px rgba(255,220,140,.55);border-radius:8px}.sl84{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;line-height:1;opacity:.6;overflow:hidden}.sl84 img{width:60%!important;height:60%!important}.tpl84{display:flex;flex-wrap:wrap;gap:4px}.tpl84 .hint{flex:1 1 100%;font-size:12px}.tpl84 button{min-height:34px;padding:2px 8px}.tpl84 button.on{background:#e8b84a;color:#2a1a08}
.loose84{display:flex;flex-direction:column;gap:4px}.loose84 button.on{outline:2px solid #ffe08a}.row84{display:flex;gap:6px;flex-wrap:wrap}.row84 button{min-height:40px}`; document.head.appendChild(st); }

/* ================= 部屋の型と台座（12/12 本人「おすすめで行ってみるか」＝a 台座＋b 型を選ぶ） =================
   型：層の形を4つの型から選べる（元の形にも戻せる）。型ごとに台座（🛡前衛の陣・🏹後衛の高台・🏠宿舎の穴）の場所が決まっている
   配置の画面では、型の層は台座にだけ置ける（1台座に1体・宿舎は1つ） */
const TPL84 = {   /* 入口（下）にすぐ広間がくっつく形だけ（12/6 本人「入り口の細いところなくそう」）。道（-）は広間と広間の間と、降り口への道だけ */
  road: { name: "縦長", note: "細長い広間に小部屋。前で止めて少しずつ削る", rows: [
    "......-......",
    ".....#B#.....",
    ".....###.....",
    "...D##B##D...",
    ".....###.....",
    ".....###.....",
    "....#F#F#....",
    ".....###.....",
    ".....###.....",
    "...D##F##D...",
    ".....###.....",
    ".....###.....",
    "....#F#F#....",
    ".....###.....",
    "......-......"] },
  hall: { name: "大広間", note: "大きな広間ひとつ。囲んで一気にたたく", rows: [
    "......-......",
    "......-......",
    "......-......",
    "......-......",
    "..D#B#B#B#D..",
    "..#########..",
    "..#########..",
    "..#########..",
    "..##F#F#F##..",
    "..#########..",
    "..#########..",
    "..D#######D..",
    "..#########..",
    "....#####....",
    "......-......"] },
  two: { name: "二段", note: "手前と奥に広間。手前で受けて、細い道の先の奥で仕留める", rows: [
    "......-......",
    "......-......",
    "...#######...",
    "..D#B#B#B#D..",
    "...#######...",
    "......-......",
    "......-......",
    "......-......",
    "......-......",
    "...#######...",
    "..D#F#F#F#D..",
    "...#######...",
    "...#######...",
    "....#####....",
    "......-......"] },
  maze: { name: "迷路", note: "奥のわき道の小部屋に隠れて、横から待ち伏せ", rows: [
    "......-......",
    "......-......",
    ".B##..-..##B.",
    ".#D#--#--#D#.",
    ".###..-..###.",
    "......-......",
    "..##--#--##..",
    "..#F..-..F#..",
    "..##..-..##..",
    "......-......",
    "...#######...",
    "..F#######F..",
    "...#######...",
    "....#####....",
    "......-......"] }
};
function tplMake84(key, i, R) { const T = TPL84[key], W = L30.W, H = L30.H, c = new Array(W * H).fill(0), sl = [];
  T.rows.forEach((row, r) => { const y = H - 1 - r; for (let x = 0; x < W; x++) { const ch = row[x] || "."; if (ch === "-") c[y * W + x] = 1; else if (ch !== ".") { c[y * W + x] = 2; if ("FBD".includes(ch)) sl.push({ k: ch, x, y }); } } });
  const t = [], TR = (typeof trapsOf24 === "function" ? trapsOf24(R) : []) || [], cor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (c[y * W + x] === 1) cor.push([x, y]);
  TR.forEach((tp, k) => { const q = cor[Math.min(cor.length - 1, Math.floor((k + 0.5) * cor.length / Math.max(1, TR.length)))]; if (q && !t.some(z => z[0] === q[0] && z[1] === q[1])) t.push([q[0], q[1], tp.k, tp.lv || 0]); });
  const out = { W, H, V: L30.V, c: c.join(""), t, tp84: key, e30: 1 }; if (PED_ON84) out.sl84 = sl; return out; }
g30make = (prev => function (i, R) { if (PL_ON84 && R && R.tpl84 && TPL84[R.tpl84] && R.kind !== "lord") return tplMake84(R.tpl84, i, R); return prev.apply(this, arguments); })(g30make);
/* 12/14 型の行を作り直したとき（道場に宿舎の間を足した等）、前の版で作った部屋は古い形のままだった。型の中身の印を部屋に覚えさせ、違えば作り直す */
function tsig84(key) { const T = TPL84[key]; if (!T) return ""; let h = 0; for (const ch of T.rows.join("/")) h = (h * 31 + ch.charCodeAt(0)) | 0; return String(h); }
function setTpl84(i, key) { const R = S.path[i]; if (!R || R.kind === "lord") return; if (key && !TPL84[key]) return;
  if (!R.tpl84 && R.g30) R.gn84 = R.g30.gn || 0;   /* 元の形で広げた回数を覚えておく（元に戻すとき足し直す） */
  R.tpl84 = key || null; const gn = key ? 0 : (R.gn84 || 0); R.g30 = null; const G = g30(S, i); if (G && key) G.tsig84 = tsig84(key); if (!key && gn && G) { try { for (let k = 1; k <= gn; k++) { G.gn = k; g30grow(G, i * 31 + k); } } catch (e) {} }
  S.mons.forEach(m => { if (m.cell83 && m.cell83.r === i) delete m.cell83; }); (S.dorms82 || []).forEach(d => { if (d.room === i) { d.cell = null; d.room = null; } });
  /* 3Dの部屋は形の写し（Rm.G30）を持っている。新しい形に差しかえると、fp30 の loop が形の変化（ck）を見て作り直す */
  try { const F = window.__fp26, Rm = F && (F.rooms || []).find(r => r.i === i); if (Rm && G && !simS87()) { Rm.G30 = G; Rm.ck = null; } } catch (e) {} try { if (!simS87()) save(); } catch (e) {} }
