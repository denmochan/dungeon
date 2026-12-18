// ================= 洞窟ビュー：勇者から見たダンジョン（上から見たマップ） =================
let caveOn = (() => { try { return localStorage.getItem("dm8cave") !== "0"; } catch (e) { return true; } })();
let caveFloor = 0, caveFollow = true;
const CV = { el: null, sig: "", maps: [], ents: {}, heroes: {}, lastF: -1, wander: {} };
const CW = 15, SPX = 7;
// 部屋の並びから、層ごとのマップを作る。本道はまん中を縦に、脇道は横へ
function caveGen(S){
  const out = [], last = lastFloor(S), seed = S.seed || 7;
  for (let f = 0; f <= last; f++) {
    let st = (seed * 9301 + f * 49297 + 233) % 233280; const rnd = () => (st = (st * 9301 + 49297) % 233280) / 233280;
    const mains = S.path.map((r, i) => i).filter(i => floorOf(S, i) === f && S.path[i].side == null);
    const g = [], H0 = 4 + mains.length * 18 + 6;
    for (let y = 0; y < H0; y++) g.push(Array(CW).fill("#"));
    const set = (x, y, c) => { if (g[y] && x > 0 && x < CW - 1) g[y][x] = c; };
    const dig = (x, y) => { if (g[y] && g[y][x] === "#") set(x, y, "."); };
    set(SPX, 1, "U"); const halls = {}; let y = 1;
    mains.forEach(i => {
      const big = S.path[i].kind === "den", zz = big ? szOf18(S.path[i]) - 1 : 0, c = Math.max(1, Math.min(4, corr10(S, i))), y0 = y + 1 + c, y1 = y0 + (big ? 4 + zz : 3), X0 = big ? 3 - zz : 4, X1 = big ? 11 + zz : 10;
      for (let yy = y + 1; yy < y0; yy++) dig(SPX, yy);
      for (let yy = y0; yy <= y1; yy++) for (let x = X0; x <= X1; x++) set(x, yy, ",");
      halls[i] = { x0: X0, y0, x1: X1, y1, tx: SPX, py1: y, cs: [SPX, Math.round((y + y0) / 2)], ns: big ? facSlots18(S.path[i]) : 3 };
      y = y1;
      const sides = sidesOf11(S, i);
      if (sides.length) {
        const ry = y1 + 2;
        for (let yy = y1 + 1; yy <= ry + 3; yy++) dig(SPX, yy);
        sides.forEach((j, k) => {
          const R = S.path[j], cv = Math.max(1, Math.min(3, corr10(S, j))), left = k === 0, row = ry + 1;
          if (R.kind === "dead") {
            const ex = left ? SPX - 1 - cv - 1 : SPX + 1 + cv + 1;
            for (let x = Math.min(SPX, ex); x <= Math.max(SPX, ex); x++) dig(x, row);
            dig(ex, row + 1);
            halls[j] = { x0: ex, y0: row, x1: ex, y1: row + 1, tx: ex, py1: row, cs: [(SPX + ex) / 2, row], dead: true };
          } else {
            const x0 = left ? SPX - 1 - cv - 2 : SPX + 1 + cv, x1 = x0 + 2;
            for (let yy = ry; yy <= ry + 2; yy++) for (let x = x0; x <= x1; x++) set(x, yy, ",");
            for (let x = left ? x1 + 1 : SPX + 1; x <= (left ? SPX - 1 : x0 - 1); x++) dig(x, row);
            halls[j] = { x0, y0: ry, x1, y1: ry + 2, tx: left ? x1 : x0, py1: row, cs: [left ? (x1 + SPX) / 2 : (SPX + x0) / 2, row], side: true };
          }
        });
        y = ry + 3;
      }
    });
    let D = null, H = y + 2;
    if (f < last) { dig(SPX, y + 1); set(SPX, y + 2, "D"); D = [SPX, y + 2]; H = y + 4; }
    const deco = [], ds = DECOSET9[S.floors[f].theme] || DECOSET9.soil;
    for (let yy = 0; yy < H; yy++) for (let x = 0; x < CW; x++) { const ch = g[yy][x]; if ((ch === "." || ch === ",") && rnd() < (ch === "." ? 0.18 : 0.06)) deco.push([x + rnd() * 0.6 - 0.3, yy + rnd() * 0.5, ds[Math.floor(rnd() * ds.length)]]); }
    out.push({ f, W: CW, H, g: g.slice(0, H).map(r => r.join("")), halls, U: [SPX, 1], D, theme: S.floors[f].theme, deco });
  }
  return out;
}
const cWalk = (M, x, y) => M.g[y] && M.g[y][x] && M.g[y][x] !== "#";
function cBfs(M, a, b){
  const key = p => p[0] + "," + p[1], prev = { [key(a)]: null }, q = [a];
  while (q.length) { const c = q.shift(); if (c[0] === b[0] && c[1] === b[1]) break;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const n = [c[0] + dx, c[1] + dy]; if (cWalk(M, n[0], n[1]) && !(key(n) in prev)) { prev[key(n)] = c; q.push(n); } }); }
  if (!(key(b) in prev)) return [b];
  const out = []; let c = b; while (c) { out.unshift(c); c = prev[key(c)]; } return out.slice(1);
}
// 層をまたいだ道のり
function cRoute(from, to){
  const out = []; let f = from.f, p = [from.x, from.y];
  while (f !== to.f) {
    const M = CV.maps[f], down = to.f > f, gate = down ? M.D : M.U;
    if (!gate) break;
    cBfs(M, p, gate).forEach(([x, y]) => out.push({ f, x, y }));
    f += down ? 1 : -1; const N2 = CV.maps[f]; if (!N2) break; p = down ? N2.U : N2.D; out.push({ f, x: p[0], y: p[1] });
  }
  if (CV.maps[f]) cBfs(CV.maps[f], p, [to.x, to.y]).forEach(([x, y]) => out.push({ f, x, y }));
  return out;
}
const hallOf = i => { for (const M of CV.maps) if (M.halls[i]) return { M, h: M.halls[i] }; return null; };
// 広間の中の立ち位置（勇者は入口側、魔物は奥側）
function slotIn(i, side, k){
  const o = hallOf(i); if (!o) return null; const h = o.h, w = h.x1 - h.x0 + 1;
  if (w < 5) { const cols = side === "hero" ? [h.x0 + 0.1, h.x0 + 0.9, h.x0 + 0.5] : [h.x1 - 0.1, h.x1 - 0.9, h.x1 - 0.5], rows = [h.y0 + 0.6, h.y1 - 0.2, h.y0 + 1.2];
    return { f: o.M.f, x: cols[k % cols.length], y: rows[k % rows.length] }; }
  if (w >= 7) { const cx = (h.x0 + h.x1) / 2, R = [h.y0 + 1.7, h.y0 + 2.7, h.y0 + 3.6, h.y0 + 2.2, h.y0 + 3.2];
    const C = side === "hero" ? [cx - 1.4, cx - 2.3, cx - 1.4, cx - 3.2, cx - 3.0] : [cx + 0.5, cx + 1.4, cx + 0.5, cx + 2.3, cx + 2.2];
    return { f: o.M.f, x: C[k % 5] + (k >= 5 ? (side === "hero" ? -0.6 : 0.6) : 0), y: R[k % 5] }; }
  const cols = side === "hero" ? [h.x0 + 1, h.x0 + 2, h.x0 + 1, h.x0 + 2] : [h.x0 + 4, h.x0 + 5, h.x0 + 4, h.x0 + 5, h.x0 + 3];
  const rows = side === "hero" ? [h.y0 + 1, h.y0 + 2, h.y0 + 3, h.y0 + 2] : [h.y0 + 2, h.y0 + 1, h.y0 + 3, h.y0 + 2, h.y0 + 3];
  return { f: o.M.f, x: Math.min(h.x1 - 0.5, cols[k % cols.length] + (k >= 4 ? 0.5 : 0)), y: rows[k % rows.length] };
}
// 通路の途中（部屋の手前）
function corrSpot10(i, id){ const o = hallOf(i); if (!o || !o.h.cs) return null; const [x, y] = o.h.cs; return { f: o.M.f, x: x + ((id % 2) ? 0.25 : -0.25), y }; }
// 施設ごとの立ち位置
// 大部屋を3つの区画に分ける（左・まん中・右）
function subHall12(h, k){ const w = (h.x1 - h.x0 + 1) / (h.ns || 3); return { x0: h.x0 + k * w, x1: h.x0 + (k + 1) * w - 1, y0: h.y0, y1: h.y1 }; }
function FAC_SPOTS9(h){
  const w = h.x1 - h.x0 + 1, X = t => h.x0 + w * t - 0.5, mid = (h.x0 + h.x1) / 2;
  return { wall: [[mid - 0.7, h.y0 + 1.15], [mid + 0.7, h.y0 + 1.15], [mid, h.y0 + 1.3]], cart: [mid + 0.5, h.y1 - 0.35],
    beds: [[mid, h.y0 + 1.55], [mid, h.y0 + 3.0], [mid, h.y0 + 3.0]], dummy: [mid - 0.2, h.y0 + 1.6],
    pair: [[mid - 0.7, h.y0 + 2.9], [mid + 0.7, h.y0 + 2.9]], ladder: [mid, h.y0 + 1.6], nest: [mid, h.y0 + 1.6] };
}
// ---------- 描画 ----------
function caveTiles(M){
  const T = CAVE8[M.theme] || CAVE8.soil; let h = "";
  for (let y = 0; y < M.H; y++) for (let x = 0; x < CW; x++) {
    const c = M.g[y][x]; let k = "floor";
    if (c === "#") k = cWalk(M, x, y + 1) ? "face" : "wall"; else if (c === ",") k = "hall"; else if (c === "U") k = "up"; else if (c === "D") k = "down";
    const V = T[k + "V"], hv = ((x * 73856093) ^ (y * 19349663) ^ (M.f * 83492791)) >>> 0, src = V ? V[hv % V.length] : T[k];
    let cls = "";
    if (c !== "#") { if (M.g[y - 1] && M.g[y - 1][x] === "#") cls += " aot"; if (M.g[y][x - 1] === "#") cls += " aol"; if (M.g[y][x + 1] === "#") cls += " aor"; }
    else if (k === "wall" && ((M.g[y + 1] && M.g[y + 1][x] !== "#") || M.g[y][x - 1] && M.g[y][x - 1] !== "#" || M.g[y][x + 1] && M.g[y][x + 1] !== "#")) cls += " rim";
    h += `<i class="${cls}" style="background-image:url(${src})"></i>`;
  }
  return h;
}
const cPct = (M, x, y) => `left:${(x + 0.5) / CW * 100}%;top:${(y + 1) / M.H * 100}%`;
function caveStatic(M){
  let h = `<div class="cgrid" style="grid-template-rows:repeat(${M.H},1fr)">${caveTiles(M)}</div><div class="clay">`;
  const T = THEME7[M.theme];
  h += `<span class="clab" style="${cPct(M, M.U[0], M.U[1] - 0.6)}">${M.f === 0 ? "⛰ 地上" : "↑B" + M.f}</span>`;
  if (M.D) h += `<span class="clab" style="${cPct(M, M.D[0], M.D[1] + 0.6)}">↓B${M.f + 2}</span>`;
  Object.entries(M.halls).forEach(([i, r]) => { i = +i; const R = S.path[i];
    h += `<div class="chall" data-room="${i}" style="left:${r.x0 / CW * 100}%;top:${r.y0 / M.H * 100}%;width:${(r.x1 - r.x0 + 1) / CW * 100}%;height:${(r.y1 - r.y0 + 1) / M.H * 100}%"><span class="cname${r.dead ? " sm" : ""}">${R.kind === "lord" ? "👑 主の間" : R.kind === "dead" ? "🌀" : esc(roomTitle(S, i))}</span></div>`;
    const tk = R.trait === "cavern" ? "t_stalactite" : R.trait === "pillars" ? "t_pillar" : R.trait ? "t_" + R.trait : null;
    const pr = (src, x, y, w, extra = "") => `<img class="cprop${extra}" src="${src}" style="${cPct(M, x, y)};width:${w / CW * 100}%">`;
    if (R.kind === "lord") h += pr(ROOMIMG.throne.src, r.x0 + 3, r.y0 + 0.3, 2.2);
    else if (tk && ROOMIMG[tk] && R.trait !== "entrance") { const big = R.trait === "lake" || R.trait === "spring"; h += pr(ROOMIMG[tk].src, r.x0 + (big ? 1.4 : 0.8), r.y1 - (big ? 0.5 : 0.7), big ? 2.2 : 1.1); }
    (R.facs || []).forEach((fac, si) => { const sub = subHall12(r, si), sp = FAC_SPOTS9(sub), mid = (sub.x0 + sub.x1) / 2, P = typeof PROP16 !== "undefined" ? PROP16 : null;
      const big = (k, x, y, extra = "") => P && P[k] ? pr(P[k], x, y, PROP16D[k][0] / 16 * 1.25, extra) : "";
      h += `<span class="cfz z-${fac}" style="left:${sub.x0 / CW * 100}%;top:${(r.y0 + 0.15) / M.H * 100}%;width:${(sub.x1 - sub.x0 + 1) / CW * 100}%;height:${(r.y1 - r.y0 + 0.7) / M.H * 100}%"></span>`;
      if (fac === "mine") { h += big("mine", mid, r.y0 + 0.2, " glint"); h += big("cart", sp.cart[0], sp.cart[1]); }
      if (fac === "bed") sp.beds.slice(0, 2).forEach(([x, y]) => { h += big("bed", x, y); });
      if (fac === "train") h += big("train", mid + 0.2, r.y0 + 0.35);
      if (fac === "watch") h += big("watch", mid, r.y0 + 0.25);
      if (["snipe", "trapw", "cook", "altar", "grave"].includes(fac)) h += big(fac, mid, r.y0 + 0.45, fac === "cook" || fac === "altar" ? " glint" : "");
      if (fac === "door") h += big("door", r.tx, r.y0 - 0.55, " door");
      if (fac === "alcove") h += `<span class="calc" style="${cPct(M, mid, r.y0 + 0.2)};width:${1.4 / CW * 100}%"></span>`;
      h += `<span class="cfacl" style="${cPct(M, mid, r.y1 + 0.75)}">${FAC9[fac].icon}${FAC9[fac].name}${flv16(R, fac) > 1 ? `<i class="cst">${"★".repeat(flv16(R, fac))}</i>` : ""}</span>`; });
    const sp = FAC_SPOTS9(r, R);
    if (false && R.fac === "mine") { sp.wall.forEach(([x, y]) => { h += pr(PROP9.ore, x, y - 0.35, 1.1); }); h += pr(PROP9.cart, sp.cart[0], sp.cart[1], 1.2); }
    if (R.fac === "bed") sp.beds.forEach(([x, y]) => { h += pr(PROPIMG.straw.src, x, y, 1.5); });
    if (R.fac === "train") h += pr(PROPIMG.dummy.src, sp.dummy[0], sp.dummy[1] - 0.2, 1.0);
    if (R.fac === "watch") h += pr(PROP9.watch, sp.ladder[0], sp.ladder[1] - 0.4, 1.3);
    if (R.fac === "nest") h += pr(PROP9.nest, sp.nest[0], sp.nest[1], 2.0);
    h += `<span class="cglow" style="${cPct(M, (r.x0 + r.x1 + 1) / 2, (r.y0 + r.y1 + 1) / 2)};width:${(r.x1 - r.x0 + 4) / CW * 100}%"></span>`;
    if ((R.kind === "den" || R.kind === "lord") && typeof DECO18 !== "undefined") {   // 部屋の飾り（地形・施設・方針で変わる）
      const hv = (i * 2654435761 >>> 0), th = M.theme || "soil";
      const dk = (k, x, y, extra = "", sc = 1) => DECO18[k] ? `<img class="cprop cdec2${extra}" src="${DECO18[k].src}" style="${cPct(M, x, y)};width:${DECO18[k].w / 22 * sc / CW * 100}%">` : "";
      const fl = R.facs || [], cx = (r.x0 + r.x1) / 2;
      h += dk("cobweb_corner", r.x0 - 0.1, r.y0 - 0.2, " web") + (hv % 2 ? dk("cobweb_corner", r.x1 + 0.1, r.y0 - 0.2, " web flipx") : "");
      h += dk("wall_" + th, cx + ((hv >> 2) % 2 ? 1.6 : -1.6), r.y0 - 0.55);
      if (R.kind === "lord") {
        h += dk("banner_red", r.x0 + 1.2, r.y0 - 0.7) + dk("banner_red", r.x1 - 1.2, r.y0 - 0.7);
        h += dk("rug_red", r.x0 + 3, r.y1 - 0.4, "", 1.6) + dk("brazier", r.x0 + 0.6, r.y1 - 0.6) + dk("brazier", r.x1 - 0.6, r.y1 - 0.6) + dk("treasure_pile", r.x1 - 1.6, r.y0 + 0.9);
      } else {
        if (R.pol === "guard") h += dk("banner_purple", cx - 3.4, r.y0 - 0.7) + dk("weapon_rack_small", r.x1 - 0.4, r.y1 - 0.2);
        if (fl.includes("mine")) h += dk(hv % 2 ? "sack_of_ore" : "crate_stack", r.x0 + 0.5, r.y1 - 0.25);
        if (fl.includes("cook")) h += dk("barrel", r.x1 - 0.3, r.y1 - 0.3);
        if (fl.includes("grave") || th === "tomb") h += dk(hv % 2 ? "skull_pile" : "coffin", r.x0 + 0.5, r.y1 - 0.3);
        if (fl.includes("altar")) h += dk("candles", r.x1 - 0.4, r.y0 + 1.2);
        if (th === "fungal") h += dk("mushrooms_small", r.x1 - 0.5, r.y1 - 0.2); if (th === "crystal") h += dk("crystal_cluster", r.x1 - 0.5, r.y1 - 0.25);
        if (th === "lava") h += dk("lava_crack_glow", cx + 2.5, r.y1 - 0.1); if (th === "damp") h += dk("puddle", cx - 2.2, r.y1 - 0.1);
        if (hv % 5 < 2) h += dk("bone_pile", cx + ((hv >> 4) % 2 ? 2.6 : -2.6), r.y1 + 0.05);
        if (hv % 7 === 3) h += dk("chain_hanging", r.x0 + 1.6, r.y0 - 0.2);
        if (hv % 4 === 1) h += dk("lantern_hanging", r.x1 - 1.6, r.y0 - 0.1);
      }
    }
    if (R.kind === "den" && R.fac !== "gate") { h += pr(PROPIMG.torch.src, r.x0 + 0.2, r.y0 - 0.6, 0.62, " flick"); h += pr(PROPIMG.torch.src, r.x1 - 0.2, r.y0 - 0.6, 0.62, " flick"); }
    if (R.fac === "gate" || R.kind === "lord") { h += pr(PROPIMG.torch.src, r.x0 + 0.2, r.y0 - 0.6, 0.62, " flick"); h += pr(PROPIMG.torch.src, r.x1 - 0.2, r.y0 - 0.6, 0.62, " flick"); }
  });
  trapRooms10(S).forEach(i => { const r = M.halls[i]; if (!r || typeof PROP10 === "undefined") return; h += `<img class="cprop ctrap" src="${PROP10.spike}" style="${cPct(M, r.cs[0], r.cs[1] - 0.3)};width:${0.9 / CW * 100}%">`; });
  (M.deco || []).forEach(([x, y, k]) => { h += `<img class="cdeco" src="${DECO9[k]}" style="${cPct(M, x, y - 0.5)};width:${0.55 / CW * 100}%">`; });
  return h + `</div><div class="cents"></div>`;
}
function caveShell(){
  const tabs = CV.maps.map(M => `<button class="${M.f === caveFloor ? "on" : ""}" data-a="cfl" data-v="${M.f}">B${M.f + 1}${M.f === caveFloor || CV.maps.length < 2 ? " " + THEME7[M.theme].name : ""}</button>`).join("");
  return `<div class="cbar"><div class="ctabs">${N ? "" : `<button class="${caveFloor === -1 ? "on" : ""}" data-a="cfl" data-v="-1">${CV.maps.length >= 3 && caveFloor !== -1 ? "⛰" : "⛰ 地上"}</button>`}${tabs}</div>${N ? `<button class="${caveFollow ? "on" : ""}" data-a="cfollow">🎥</button>` : (S.path.length >= MAX_PATH ? `<button class="digb" data-a="dig">⛏ 満室${CV.maps.length >= 3 ? "" : ` <b>${MAX_PATH}/${MAX_PATH}</b>`}</button>` : `<button class="digb" data-a="dig">⛏ ${CV.maps.length >= 3 ? "" : "掘る "}<b>${CV.maps.length >= 3 ? "" : "DP "}${typeof tplCost13 === "function" && S.path.length < MAX_PATH ? tplCost13(S, "earn", 2) : digCost7(S)}</b></button>`)}</div>`;
}
function caveMount(){
  const host = $("cavehost"); if (!host) return;
  const sig = JSON.stringify(S.path.map(r => [r.kind, r.f, r.trait, r.role, r.fac, (r.facs || []).join(), JSON.stringify(r.flv || {}), r.sz || 1])) + S.floors.map(F => F.theme).join(",") + "|" + trapRooms10(S).join(",");
  if (sig !== CV.sig) { CV.maps = caveGen(S); CV.sig = sig; CV.lastF = -1; }
  caveFloor = Math.min(caveFloor, CV.maps.length - 1);
  if (caveFloor === -1 && N) caveFloor = 0;
  if (caveFloor === -1) { host.innerHTML = caveShell(); surfaceMount(host); return; }
  if (N && caveFollow) { const lead = caveLeader(); if (lead) caveFloor = lead.f; }
  // 層はタブで切りかえず、縦につなげて並べる（下へなぞるほど深い）
  if (!CV.el) { CV.el = document.createElement("div"); CV.el.className = "cavestack"; }
  host.innerHTML = caveShell(); host.appendChild(CV.el);
  if (CV.el.dataset.sig !== CV.sig || !CV.els || CV.els.length !== CV.maps.length) {
    CV.el.innerHTML = CV.maps.map((M, k) => (k ? `<div class="cdepth24"><span>▼ B${M.f + 1}　${THEME7[M.theme].name}</span></div>` : "") + `<div class="cave" data-f="${M.f}" style="aspect-ratio:${CW} / ${M.H}">${caveStatic(M)}</div>`).join("");
    CV.els = [...CV.el.querySelectorAll(".cave")]; CV.el.dataset.sig = CV.sig; CV.ents = {}; CV.lastF = -2; }
  CV.el.querySelectorAll(".cname").forEach(e => { const i = +e.parentNode.dataset.room; if (S.path[i] && S.path[i].kind === "dead") e.textContent = "🌀"; else if (S.path[i] && S.path[i].kind !== "lord") e.textContent = roomTitle(S, i) + (known10(S, i) ? " 🗺" : ""); });
  CV.els.forEach(e => { e.classList.toggle("raidnight", !!(N && !N.scout && N.time !== "day")); e.classList.toggle("raidday", !!(N && (N.scout || N.time === "day"))); });
  CV.lastF = caveFloor;
  caveMarks();
  caveUpdate();
}
// 選んでいる広間・引っ越し先の予想
function caveMarks(){
  if (!CV.el) return;
  const mv = null;
  CV.el.querySelectorAll(".chall").forEach(e => {
    const i = +e.dataset.room, R = S.path[i];
    e.classList.toggle("sel", !N && roomSel === i);
    let p = e.querySelector(".cpred");
    if (!N && mv && R.kind === "den" && mv.home !== i) { if (!p) { p = document.createElement("span"); p.className = "cpred"; e.appendChild(p); } p.textContent = MOOD_FACE(moodAt(S, mv.sp, i)); }
    else if (p) p.remove();
  });
}
// 先頭の勇者（いちばん奥にいる）
function caveLeader(){
  if (!N) return null; let best = null;
  N.heroes.forEach(h => { const v = CV.heroes[h.id]; if (v && h.st === "in" && (!best || h.pos > best.pos)) best = { pos: h.pos, f: v.f, y: v.y }; });
  return best;
}
const flEl = f => CV.els && CV.els[f];
const flL = f => { const e = flEl(f); return e && e.querySelector(".cents"); };
function cEnt(key, html, cls, f){
  let e = CV.ents[key]; const L = flL(f);
  if (!e) { e = document.createElement("div"); e.innerHTML = html; CV.ents[key] = e; }
  if (L && e.parentNode !== L) L.appendChild(e);   // 層をまたいだら、その層へ移す
  e.className = "cent " + cls; return e;
}
function caveUpdate(){
  if (!CV.el || !CV.els || !CV.maps.length || caveFloor < 0) return;
  const seen = new Set();
  const put = (key, html, cls, at, hp) => {
    if (!at || !CV.maps[at.f]) return null; seen.add(key); const M = CV.maps[at.f];
    const e = cEnt(key, html, cls, at.f); e.style.left = ((at.x + 0.5) / CW * 100) + "%"; e.style.top = ((at.y + 1) / M.H * 100) + "%"; e.style.zIndex = 10 + Math.round(at.y * 2);
    const b = e.querySelector(".chp i"); if (b && hp != null) b.style.width = Math.max(0, hp * 100) + "%";
    return e;
  };
  // 魔物
  if (N) {
    CV.el.querySelectorAll(".cpop.talk").forEach(e => e.remove());
    const per = {};
    N.mons.forEach(m => { const k = per[m.pos] = (per[m.pos] || 0) + 1; const fighting = N.heroes.some(h => h.st === "in" && h.pos === m.pos);
      const e19 = put("n" + m.ref.id, `<div class="cfl left">${img(m.ref.sp, m.ref.evos, "sp")}</div><div class="chp"><i></i></div>`, (m.down ? "down an-still" : m.sleep > 0 ? "an-sleep" : fighting ? "an-fight" + (N.t % 2 !== (m.ref.id % 2) ? " lgL" : "") : "") + (m.hit && N.t - m.hit < 1 ? " u hit" : ""), (m.mto != null ? corrSpot10(m.mto === m.home ? m.home : m.home, m.ref.id + 1) : slotIn(m.pos, "mon", m.slot19 != null && !m.down ? m.slot19 : k - 1)), m.hp / m.max); if (e19) { e19.classList.toggle("idle19", !!m.idle19); e19.classList.toggle("shiny19", !!(m.ref && m.ref.shiny19)); } });
    S.mons.filter(m => restLeft7(S, m) && m.home != null && S.path[m.home] && S.path[m.home].kind === "den").forEach((m, k) => {
      const s = slotIn(m.home, "mon", 3 + k); const e = put("r" + m.id, `<div class="cfl left">${img(m.sp, m.evos, "sp")}</div><span class="cmood">💤</span>`, "an-sleep rest", s, null); });
  } else {
    const now = Date.now();
    S.path.forEach((r, i) => { if (r.kind === "lord") return; residents5(S, i).forEach((m, k) => {
      const w = wanderOf(m, i, k), walking = w.until > now;
      const e = put("m" + m.id, `<div class="cfl left">${img(m.sp, m.evos, "sp")}</div><span class="cmood"></span>${m.eq19 && typeof EQON19 !== "undefined" && EQON19 ? `<span class="eqb19">${ITEM19[m.eq19.k].icon}</span>` : ""}`, (walking ? "walk" : restLeft7(S, m) ? "an-sleep rest" : (w.cls || animCls(m))) + (w.right ? " left" : ""), w, null);
      if (e) e.classList.toggle("shiny19", !!m.shiny19);
      if (e) { e.style.transition = walking ? `left ${w.dur}ms linear,top ${w.dur}ms linear` : ""; e.querySelector(".cmood").textContent = restLeft7(S, m) ? "💤" : S.hungry ? "😫" : (j => j && typeof ROLEI18 !== "undefined" && ROLEI18[j] ? ROLEI18[j][0] : MOOD_FACE(moodOf(S, m)))(jobOf12(S, m)); } }); });
  }
  // 主
  const li = lordIdx(S), ls = slotIn(li, "mon", 0); if (ls) { ls.x = hallOf(li).h.x0 + 3; ls.y = hallOf(li).h.y0 + 1.6; }
  put(N ? "lordn" : "lord", `<div class="cfl left">${img("lord", lordTier(), "sp")}</div>${N ? `<div class="chp gold"><i></i></div>` : ""}`, N && N.heroes.some(h => h.st === "in" && h.pos === li) ? "an-fight" : "", ls, N ? N.lord.hp / N.lord.max : null);
  // 勇者
  if (N) {
    const per = {};
    N.heroes.forEach((h, n) => {
      if (h.st === "wait") return;
      let v = CV.heroes[h.id];
      if (!v) { const M0 = CV.maps[0]; v = CV.heroes[h.id] = { f: 0, x: M0.U[0], y: M0.U[1], q: [], tgt: "" }; }
      const k = per[h.pos] = (per[h.pos] || 0) + 1;
      const lostAt = h.lostUntil > N.t && hallOf(h.pos) && hallOf(h.pos).h.alc;
      let to = h.st === "escaped" ? { f: 0, x: CV.maps[0].U[0], y: CV.maps[0].U[1] } : lostAt ? { f: hallOf(h.pos).M.f, x: lostAt[0], y: lostAt[1] } : h.cor != null ? corrSpot10(h.cor, h.id) : slotIn(h.pos, "hero", k - 1);
      if (h.st === "dead") to = null;
      const key = to ? to.f + ":" + to.x + ":" + to.y : "";
      if (to && key !== v.tgt) { v.tgt = key; v.q = cRoute({ f: v.f, x: Math.round(v.x), y: Math.round(v.y) }, { f: to.f, x: Math.round(to.x), y: Math.round(to.y) }); v.fx = to.x; }
      const gone = h.st === "escaped" && !v.q.length;
      if (gone) return;
      const fighting = h.st === "in" && !v.q.length && N.mons.some(m => !m.down && m.pos === h.pos) || (h.pos === li && h.st === "in" && !v.q.length);
      put("h" + h.id, `<div class="cfl">${img(heroId(h), heroTier(h.lv, h.boss), "sp")}</div><div class="chp red"><i></i></div>`, "hero " + (h.st === "dead" ? "down an-still" : v.q.length ? "walk" : fighting ? "an-fight" + (N.t % 2 === (h.id % 2) ? " lgR" : "") : "") + (v.left ? " left" : "") + (h.flee ? " flee" : ""), v, h.hp / h.max);
    });
  } else CV.heroes = {};
  Object.keys(CV.ents).forEach(k => { if (!seen.has(k)) { CV.ents[k].remove(); delete CV.ents[k]; } });
  cavePops();
}
// ---------- 夜の戦い：ダメージの数字を拾う（画面だけ） ----------
if (typeof hurtHero5 === "function") {
  const _hh = hurtHero5, _hm = hitMon5;
  hurtHero5 = function (S, N, h, d, killer) { const b = h.hp, st = h.st; _hh(S, N, h, d, killer); if (N.pops && st === "in") N.pops.push({ k: "h", id: h.id, d: Math.max(0, Math.round(b - Math.max(0, h.hp))), kill: h.st === "dead", shot: N._shot || null, crit: !!N._crit, gain: h.st === "dead" && N.kills && N.kills.length ? N.kills[N.kills.length - 1].gain : 0, frac: Math.min(1, Math.max(0, b - Math.max(0, h.hp)) / Math.max(1, h.max)), boss: !!h.boss }); };
  hitMon5 = function (S, N, m, d, h) { const b = m.hp; _hm(S, N, m, d, h); if (N.pops) N.pops.push({ k: "m", id: m.ref.id, d: Math.max(0, Math.round(b - m.hp)), down: m.down, big: !!N._big }); };
}
function cavePops(){
  if (!N || !N.pops || !CV.el) return;
  const list = N.pops.splice(0);
  list.slice(-14).forEach(p => {
    if (p.k === "drop") { const e = CV.ents["h" + p.id], L = e && e.parentNode; if (e && L) { const d = document.createElement("div"); d.className = "cpop drop19"; d.style.setProperty("--ic", IRAR19[p.it.ri][1]); d.textContent = ITEM19[p.it.k].icon + " " + p.it.name + "！"; d.style.left = e.style.left; d.style.top = `calc(${e.style.top} - 14%)`; L.appendChild(d); setTimeout(() => d.remove(), 1800); sfx16(p.it.ri >= 2 ? "hatch" : "coin"); } return; }
    if (p.k === "fever") { if (typeof fever19 === "function") fever19(); return; }
    if (p.k === "t") { const o = hallOf(p.room); if (!o) return;
      // 部屋の大きな文字は、ひとつずつ順番に（同じ場所に重ねない）
      // 夜の部屋の知らせ（陣形・待ち伏せ…）は、画面下の1行に出す。洞窟の中は戦いの数字だけ
      if (N && view === "night") { N.tline21 = { text: (typeof roomTitle === "function" ? roomTitle(S, p.room) + "：" : "") + p.text, at: Date.now(), cls: p.cls || "" }; const el = document.querySelector(".nlog21"); if (el) { el.textContent = N.tline21.text; el.className = "nlog21 t"; } return; }
      CV.tq = CV.tq || {}; const now = Date.now(), at = Math.max(now, CV.tq[p.room] || 0); CV.tq[p.room] = at + 750;
      setTimeout(() => cPop(o.M.f, (o.h.x0 + o.h.x1) / 2, o.h.y0 + 0.6, p.text, "big rt21 " + (p.cls || ""), 1000), at - now); return; }
    const e = CV.ents[(p.k === "h" ? "h" : "n") + p.id]; if (!e) return;
    const L = e.parentNode; if (!L) return; const FE = L.parentNode;
    const d = document.createElement("div");
    if (p.kill || p.big) { FE.classList.remove("shake"); void FE.offsetWidth; FE.classList.add("shake"); }
    sfx16(p.kill ? "kill" : p.down ? "down" : p.big ? "big" : "hit"); if (p.shot) sfx16("shot");
    if (p.shot) { const fe = CV.ents["n" + p.shot.from]; if (fe) { const sh = document.createElement("div"); sh.className = "cshot " + p.shot.kind; sh.style.left = fe.style.left; sh.style.top = `calc(${fe.style.top} - 3%)`; L.appendChild(sh); requestAnimationFrame(() => requestAnimationFrame(() => { sh.style.left = e.style.left; sh.style.top = `calc(${e.style.top} - 3%)`; })); setTimeout(() => sh.remove(), 420); } }
    // 同じ相手への小さいダメージは、出ている数字に足して1つにまとめる（数字が縦に積み上がらない）
    // まとめる単位は「部屋ごと・どっちが受けたか」：1部屋に数字は2つまで（勇者が受けた／魔物が受けた）
    // 部屋ごとの「ダメージ表示」：部屋の上の左（勇者が受けた）と右（魔物が受けた）に固定して数字を足していく
    if (!p.kill && !p.down) { try {
      const pos = p.k === "h" ? (N.heroes.find(x => x.id === p.id) || {}).pos : (S.mons.find(x => x.id === p.id) || {}).home, o2 = pos != null && hallOf(pos);
      if (o2) { CV.tk = CV.tk || {}; const tk = (p.k === "h" ? "h" : "n") + pos; let t = CV.tk[tk];
        if (!t || !t.el.isConnected || Date.now() - t.at > 1500) { const el = document.createElement("div"); el.className = "tick21 " + (p.k === "h" ? "toh" : "tom"); (flL(o2.M.f) || L).appendChild(el);
          const x = p.k === "h" ? o2.h.x0 + 1.2 : o2.h.x1 - 1.2; el.style.left = ((x + 0.5) / CW * 100) + "%"; el.style.top = ((o2.h.y0 + 1.1) / o2.M.H * 100) + "%"; t = CV.tk[tk] = { el, sum: 0, at: 0, big: false }; }
        t.sum += p.d; t.at = Date.now(); t.big = t.big || p.big || p.crit; t.el.innerHTML = `<small>${p.k === "h" ? "勇者へ" : "魔物へ"}</small>${t.sum}${t.big ? "!" : ""}`; t.el.classList.remove("bump"); void t.el.offsetWidth; t.el.classList.add("bump");
        clearTimeout(t.tm); t.tm = setTimeout(() => { t.el.classList.add("out"); setTimeout(() => t.el.remove(), 400); }, 1400);
        e.classList.remove("lgR", "lgL"); void e.offsetWidth; e.classList.add("knock"); setTimeout(() => e.classList.remove("knock"), 220); return; } } catch (err) {} }
    const rk = (() => { try { if (p.k === "h") { const h = N && N.heroes.find(x => x.id === p.id); return h ? "r" + h.pos : p.id; } const m = S.mons.find(x => x.id === p.id); return m ? "r" + m.home : p.id; } catch (e) { return p.id; } })();
    const key = (p.k === "h" ? "h" : "n") + rk; CV.dmg = CV.dmg || {};
    const old = CV.dmg[key];
    if (!p.kill && !p.down && !p.crit && old && old.el.isConnected && Date.now() - old.at < 700) { old.big = old.big || p.big;
      old.sum += p.d; old.at = Date.now(); old.el.textContent = old.big ? `効果抜群 ${old.sum}` : String(old.sum); old.el.style.animation = "none"; void old.el.offsetWidth; old.el.style.animation = ""; old.el.style.fontSize = Math.min(17, 12 + Math.sqrt(old.sum) * 0.5) + "px";
      clearTimeout(old.t); old.t = setTimeout(() => { old.el.remove(); delete CV.dmg[key]; }, 900);
      e.classList.remove("lgR", "lgL"); void e.offsetWidth; e.classList.add("knock"); setTimeout(() => e.classList.remove("knock"), 220); return; }
    d.className = "cpop dmg " + (p.k === "h" ? "toh" : "tom") + (p.big ? " big" : "") + (p.kill || p.down ? " ko" : "") + (p.crit ? " crit" : "");
    d.textContent = p.kill ? "撃破！" : p.down ? "やられた…" : p.big ? `効果抜群 ${p.d}` : p.crit ? `会心 ${p.d}!!` : String(p.d);
    if (p.k === "h" && !p.kill && p.frac != null) d.style.fontSize = Math.round(12 + 4 * Math.sqrt(p.frac) + (p.crit ? 2 : 0)) + "px";
    if (typeof juice19 === "function") juice19(p, e, L);
    // 数字は「その相手の頭の上」に固定。撃破などの大きな文字だけ少し上へ
    // 別の相手と同じ場所なら、横にずらす
    CV.dlist = (CV.dlist || []).filter(q => q.el.isConnected);
    if (!p.kill && !p.down && CV.dlist.length >= 6) return;   // 数字が多すぎるときは、撃破以外を出さない
    const pk = e.style.left + e.style.top, same = CV.dlist.filter(q => q.pos === pk).length;
    const sx = p.kill || p.down ? 0 : (p.k === "h" ? -34 : 34); d.style.left = `calc(${e.style.left} + ${sx}px)`; d.style.top = `calc(${e.style.top} - ${p.kill || p.down ? 4 : 9}%)`;
    L.appendChild(d);
    // 出ている数字と重なったら、重ならなくなるまで上へずらす（画面上の実際の位置で判定）
    { const live = CV.dlist.filter(q => q.el !== d).map(q => q.el.getBoundingClientRect()); let dy = 0;
      for (let k = 0; k < 6; k++) { const r = d.getBoundingClientRect(); const hit = live.find(o => r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top); if (!hit) break; dy += (r.bottom - hit.top) + 2; d.style.marginTop = (-dy) + "px"; } }
    const rec = { el: d, sum: p.d, at: Date.now(), pos: e.style.left + e.style.top }; CV.dlist.push(rec); rec.t = setTimeout(() => { d.remove(); if (CV.dmg[key] === rec) delete CV.dmg[key]; }, 900);
    rec.big = !!p.big; if (!p.kill && !p.down && !p.crit) CV.dmg[key] = rec;
    e.classList.remove("lgR", "lgL"); void e.offsetWidth;   // 打たれた側がのけぞる
    e.classList.add("knock"); setTimeout(() => e.classList.remove("knock"), 220);
  });
}
// ---------- 昼の暮らし：施設ごとに働く ----------
function wanderOf(m, i, k){
  let w = CV.wander[m.id];
  if (!w || w.room !== i) { const s = slotIn(i, "mon", k) || { f: 0, x: 0, y: 0 }; w = CV.wander[m.id] = { room: i, f: s.f, x: s.x, y: s.y, until: 0, dur: 0, right: false, next: Date.now() + 300 + Math.random() * 1500, phase: 0, cls: "" }; }
  return w;
}
function cGo(w, tx, ty, now, speed = 520){
  const d = Math.hypot(tx - w.x, ty - w.y); if (d < 0.2) return true;
  w.dur = Math.round(d * speed); w.right = tx > w.x; w.x = tx; w.y = ty; w.until = now + w.dur; return false;
}
// 洞窟の中にふわっと出る文字（💎＋、💤、ダメージなど）
function cPop(f, x, y, text, cls = "", ms = 1100){
  if (!CV.el || !CV.els) return; const M = CV.maps[f]; if (!M) return; if (typeof day3dOn25 !== "undefined" && day3dOn25 && !N) return;   // 3Dの昼は2Dの文字（⛏など）を出さない
  const d = document.createElement("div"); d.className = "cpop " + cls; d.textContent = text;
  // 文字が重ならないように：近くに出ている文字があれば、上へずらす。多すぎるときは小さい文字を出さない
  const now = Date.now(); CV.pops = (CV.pops || []).filter(q => q.until > now && q.f === f);
  const minor = /hitp|frac|tink|eye|zz/.test(cls) || text.length <= 3;
  if (CV.pops.some(q => q.t === text && Math.abs(q.x - x) < 2)) return;   // 同じ文字が近くに出ていたら出さない
  if (minor && CV.pops.length >= 6) return;
  let jx = /talk|zz/.test(cls) ? 0 : (Math.random() - 0.5) * 0.5, yy = y + 0.2;
  const wide = Math.max(1, text.length * 0.18);
  const gap = /big/.test(cls) ? 1.0 : 0.6; if (/rt21/.test(cls)) CV.pops = CV.pops.filter(q => !q.rt);
  for (let k = 0; k < 4 && CV.pops.some(q => Math.abs(q.x - (x + jx)) < (q.w + wide) / 2 && Math.abs(q.y - yy) < gap); k++) yy -= gap;
  if (CV.pops.some(q => Math.abs(q.x - (x + jx)) < (q.w + wide) / 2 && Math.abs(q.y - yy) < gap)) { if (minor) return; }
  CV.pops.push({ f, x: x + jx, y: yy, w: wide, t: text, rt: /rt21/.test(cls), until: now + Math.min(ms, 1200) });
  d.style.left = ((x + 0.5 + jx) / CW * 100) + "%"; d.style.top = (yy / M.H * 100) + "%";
  const L = flL(f); if (!L) return; L.appendChild(d); setTimeout(() => d.remove(), ms);
}
// 魔物のひとりごと：いまの状況（襲撃まで何日か・仕事・因縁の勇者）をぽつりと言う
let talkAt = 0;
function caveTalk(now){
  if (now < talkAt || caveFloor < 0) return; talkAt = now + 5000 + Math.random() * 4000;
  const cand = [];
  S.path.forEach((r, i) => { if (r.kind !== "den") return; const o = hallOf(i); if (!o) return; residents5(S, i).forEach(m => { const w = CV.wander && CV.wander[m.id]; if (w && now >= w.until) cand.push({ m, r, w, F: o.M.f }); }); });
  if (!cand.length) return; const c = cand[Math.floor(Math.random() * cand.length)], dr = daysToRaid9(S);
  const L = [];
  if (S.hungry) L.push("腹へった…", "ごはん、まだ？", "力が出ない…");
  else if (restLeft7(S, c.m)) L.push("いてて…", "まだ休みたい…");
  else {
    if (dr === 0) L.push("今夜、来るぞ…", "守りは足りてるか？"); else if (dr === 1) L.push("明日か…", "そろそろ来るな"); else L.push("今日は平和だな");
    if (jobOf12(S, c.m) === "mine") L.push("いい石が出た！", "まだ掘れるぞ");
    if (jobOf12(S, c.m) === "train") L.push("もっと強く！", "次は負けない");
    if (jobOf12(S, c.m) === "bed") L.push("むにゃ…");
    if (jobOf12(S, c.m) === "watch") L.push(intel9(S) && S.fc ? `${S.fc.jobs.length}人来るぞ` : "上がうるさい");
    if (jobOf12(S, c.m) === "nest") L.push("たまごまだかな");
    if ((S.rivals || []).length) L.push(`${S.rivals[0].name}、また来るのか…`);
    if (c.m.lv >= 10) L.push("ここはおれが守る");
  }
  cPop(c.F, c.w.x, c.w.y - 1.1, L[Math.floor(Math.random() * L.length)], "talk", 2600);
}
function lifeTick(){
  if (N || !CV.el || !S) return;
  const now = Date.now(); let moved = false;
  S.path.forEach((r, i) => { if (r.kind !== "den") return; const o = hallOf(i); if (!o) return; const h = o.h, F = o.M.f;
    const res = residents5(S, i), awake = res.filter(m => !restLeft7(S, m));
    res.forEach((m, k) => {
      const w = wanderOf(m, i, k);
      if (now < w.until) return;            // 歩いている途中
      if (w.until && now - w.until < 400) moved = true;
      if (now < w.next) return;
      const fac = jobOf12(S, m), si = (r.facs || []).indexOf(fac), sp = FAC_SPOTS9(si >= 0 ? subHall12(h, si) : h), ak = awake.filter(o => jobOf12(S, o) === fac).indexOf(m);
      if (restLeft7(S, m) && fac !== "bed") { w.cls = "an-sleep"; w.next = now + 3000; if (Math.random() < 0.3) cPop(F, w.x, w.y - 1, "💤", "zz"); return; }
      if (fac === "bed") { const [bx, by] = sp.beds[Math.max(0, ak) % 2]; if (cGo(w, bx, by - 0.2, now)) { w.cls = "an-sleep"; w.next = now + 2500 + Math.random() * 2000; if (Math.random() < 0.4) cPop(F, w.x, w.y - 1, "💤", "zz"); } else { w.cls = ""; w.next = w.until; moved = true; } return; }
      if (fac === "mine") {
        // 壁を掘る → トロッコへ運ぶ → 壁へ
        if (w.phase === 0) { const [wx, wy] = sp.wall[(ak + (w.cyc || 0)) % 2]; if (cGo(w, wx, wy + 0.35, now)) { w.cls = "an-work"; w.phase = 1; w.next = now + 2600 + Math.random() * 2400; } else { w.cls = ""; w.next = w.until; moved = true; } return; }
        if (w.phase === 1) { cPop(F, w.x, w.y - 1.1, "⛏", "tink"); w.phase = (w.sw = (w.sw || 0) + 1) % 3 ? 1 : 2; w.next = now + 800; return; }
        if (w.phase === 2) { if (cGo(w, sp.cart[0] - 0.6, sp.cart[1], now)) { w.cls = ""; w.phase = 3; w.next = now + 500; cPop(F, sp.cart[0], sp.cart[1] - 1, "+💎", "gem"); } else { w.cls = ""; w.next = w.until; moved = true; } return; }
        w.phase = 0; w.cyc = (w.cyc || 0) + 1; w.next = now + 200; return;
      }
      if (fac === "train") {
        // 訓練：かかしのまわりに輪になって、それぞれ打ちこむ（ずっとその場で動く）
        const n = awake.filter(o => jobOf12(S, o) === "train").length, ang = (Math.max(0, ak) / Math.max(1, n)) * Math.PI * 2 + 0.4, R = 1.0 + (n > 4 ? 0.6 : 0.2);
        const tx = Math.max(h.x0 + 0.5, Math.min(h.x1 - 0.5, sp.dummy[0] + Math.cos(ang) * R)), ty = Math.max(h.y0 + 1, Math.min(h.y1 - 0.3, sp.dummy[1] + 0.3 + Math.sin(ang) * R * 0.55));
        if (cGo(w, tx, ty, now)) { w.cls = "an-fight"; w.right = tx < sp.dummy[0]; w.next = now + 900 + Math.random() * 500;
          if (Math.random() < 0.3) cPop(F, w.x, w.y - 1.2, Math.random() < 0.6 ? "💥" : "+経験", "hitp"); } else { w.cls = ""; w.next = w.until; moved = true; } return;
      }
      if (fac === "teach") {
        const ti = (r.facs || []).indexOf("train"), sp2 = FAC_SPOTS9(ti >= 0 ? subHall12(h, ti) : h);
        if (cGo(w, Math.min(h.x1 - 0.5, sp2.dummy[0] + 1.9), sp2.dummy[1] - 0.1, now)) { w.cls = "an-glare"; w.right = false; w.next = now + 1800; if (Math.random() < 0.35) cPop(F, w.x, w.y - 1.3, Math.random() < 0.5 ? "🎓" : "そこだ！", "eye"); } else { w.cls = ""; w.next = w.until; moved = true; } return;
      }
      if (fac === "snipe" || fac === "trapw" || fac === "cook") {
        if (cGo(w, sp.ladder[0] + (ak % 2 ? 0.7 : -0.7), sp.ladder[1] + 0.9, now)) { w.cls = "an-work"; w.next = now + 2800 + Math.random() * 2000; if (Math.random() < 0.35) cPop(F, w.x, w.y - 1.1, fac === "snipe" ? "🎯" : fac === "trapw" ? "🔧" : "🍖", "tink"); } else { w.cls = ""; w.next = w.until; moved = true; } return;
      }
      if (fac === "watch") {
        if (ak === 0) { if (cGo(w, sp.ladder[0], sp.ladder[1] - 2.35, now)) { w.cls = "an-glare"; w.next = now + 3500; if (Math.random() < 0.4) cPop(F, w.x, w.y - 1.3, "👀", "eye"); } else { w.cls = ""; w.next = w.until; moved = true; } return; }
      }
      if (fac === "nest") { const a = (k / Math.max(1, res.length)) * Math.PI * 2 + now / 4000, rx = sp.nest[0] + Math.cos(a) * 1.4, ry = sp.nest[1] + 0.3 + Math.sin(a) * 0.7;
        cGo(w, rx, ry, now, 700); w.cls = "an-hop"; w.next = w.until + 400; moved = true; if (Math.random() < 0.15) cPop(F, sp.nest[0], sp.nest[1] - 0.9, "💕", "love"); return; }
      // 入口・そのほか：見回り
      const tx = h.x0 + 0.6 + Math.random() * (h.x1 - h.x0 - 0.2), ty = h.y0 + 1 + Math.random() * (h.y1 - h.y0 - 1.2);
      if (Math.hypot(tx - w.x, ty - w.y) < 0.8) { w.next = now + 800; return; }
      cGo(w, tx, ty, now); w.cls = ""; w.next = w.until + 1200 + Math.random() * 3000; moved = true;
    }); });
  caveTalk(now);
  if (moved) caveUpdate();
}
setInterval(lifeTick, 300);
// 勇者を1マスずつ歩かせる
setInterval(() => {
  if (!N || !caveOn || !CV.el) return;
  let moved = false;
  Object.values(CV.heroes).forEach(v => {
    if (!v.q.length) return;
    const n = Math.max(1, Math.ceil(v.q.length / 7)) * (speed === 3 ? 2 : 1);
    for (let k = 0; k < n && v.q.length; k++) { const p = v.q.shift(); if (p.x !== v.x) v.left = p.x < v.x; v.f = p.f; v.x = p.x; v.y = p.y; }
    if (!v.q.length && v.fx != null) v.x = v.fx;
    moved = true;
  });
  if (moved) {
    if (caveFollow) { const lead = caveLeader(); if (lead && lead.f !== caveFloor) caveFloor = lead.f; }
    caveUpdate(); caveScroll();
  }
}, 150);
function caveScroll(){
  if (caveFloor < 0) return;
  if (!caveFollow || !N) return; const lead = caveLeader(), dw = $("dw"); if (!lead || !dw || !CV.el) return;
  const M = CV.maps[lead.f], FE = flEl(lead.f); if (!M || !FE) return;
  const y = CV.el.offsetTop + FE.offsetTop + (lead.y + 0.5) / M.H * FE.clientHeight, want = y - dw.clientHeight * 0.45;
  if (Math.abs(dw.scrollTop - want) > 30) dw.scrollTop = want;
}
// 層の見出しへ（タブの代わりのジャンプ）
function caveScrollTo(f){ const dw = $("dw"), FE = flEl(f); if (!dw || !FE || !CV.el) return; const want = CV.el.offsetTop + FE.offsetTop - (f ? 30 : 0); if (Math.abs(dw.scrollTop - want) > 40) dw.scrollTo({ top: want, behavior: "smooth" }); }
