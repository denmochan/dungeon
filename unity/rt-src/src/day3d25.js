// ================= 25：昼のダンジョン画面を3Dにする（部屋を3D洞窟の写真の形で縦に並べる） =================
// 部屋を押す＝選ぶ、もう一度＝のぞく、は今まで通り（部屋の札に .chall と data-room を付けているので、今の操作がそのまま効く）
let day3dOn25 = (() => { try { return localStorage.getItem("day3d25") !== "0"; } catch (e) { return true; } })();
const D3 = { img: {}, spr: {}, raf: 0, act: {} };
const DCROP25 = [15, 105, 1050, 525], DVR25 = [1080, 708];
function dproj25(x, y, z){ const c = CAMP24, v = V3.s([x, y, z], c.e), rt = c.M.slice(0, 3), up = c.M.slice(3, 6), fw = c.M.slice(6, 9), zz = V3.d(v, fw);
  const ix = V3.d(v, rt) / zz * c.fl * DVR25[1] + DVR25[0] / 2, iy = DVR25[1] - (V3.d(v, up) / zz * c.fl * DVR25[1] + DVR25[1] / 2);
  return [(ix - DCROP25[0]) / DCROP25[2], (iy - DCROP25[1]) / DCROP25[3], c.fl * DVR25[1] / zz / DCROP25[2], zz]; }
const dimg25 = src => D3.img[src] || (D3.img[src] = (() => { const im = new Image(); im.onload = () => { im.ok = 1; try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); im.px = g.getImageData(0, 0, im.width, im.height).data; } catch (e) {} }; im.src = src; return im; })());
// 足もとの床の明るさ（0〜1）。まわり5×5点の平均
function dlum25(im, u, v){ if (!im.px) return 0.5; let s = 0, n = 0; const W = im.width, H = im.height;
  for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) { const x = Math.max(0, Math.min(W - 1, Math.round(u * W) + dx)), y = Math.max(0, Math.min(H - 1, Math.round(v * H) + dy)), i = (y * W + x) * 4; s += im.px[i] * 0.3 + im.px[i + 1] * 0.59 + im.px[i + 2] * 0.11; n++; }
  return s / n / 255; }
// 足もとの光の色（たいまつのオレンジ・結晶の青など）を拾う
function dcol25(im, u, v){ if (!im.px) return [200, 160, 120]; let r = 0, g = 0, b = 0, n = 0; const W = im.width, H = im.height;
  for (let dy = -10; dy <= 10; dy += 5) for (let dx = -10; dx <= 10; dx += 5) { const x = Math.max(0, Math.min(W - 1, Math.round(u * W) + dx)), y = Math.max(0, Math.min(H - 1, Math.round(v * H) + dy)), i = (y * W + x) * 4; r += im.px[i]; g += im.px[i + 1]; b += im.px[i + 2]; n++; }
  return [r / n, g / n, b / n]; }
const dbip25 = sp => ["goblin", "skeleton", "imp", "kobold", "orc", "golem", "human", "demon", "gobx", "lich", "noble"].includes(kitOf24(sp));
function dspr25(sp, evo){ const k = sp + ":" + evo; if (D3.spr[k] !== undefined) return D3.spr[k]; const L = typeof CHR3D24 !== "undefined" && CHR3D24[sp]; if (!L) return D3.spr[k] = null;
  // 大型は細かく焼いた絵（S px のマス）を使う。大きさ・足もとは 128 のマスに直して持つ
  const HI = typeof HI25 !== "undefined" && HI25[k], hs = HI ? HI.S / 128 : 1;
  const im = new Image(); const o = { im, ok: false, ppu: HI ? HI.ppu / hs : (PPU25[k] || PPU25[sp + ":0"] || [36])[0], bip: dbip25(sp), foot: 122, hs };
  im.onload = () => { try { const N = Math.round(128 * hs), c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, N, N).data; let b = 0, t = N;   /* willReadFrequently（エージェントLD 11/30）：GPU の板から読み戻すと、夜の始めに勇者の絵を読むたび大きく止まっていた（CPU 4倍遅くで夜の最初40秒の8割） */ for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 128) { b = y; if (y < t) t = y; } o.foot = b / hs; o.top = t / hs; } catch (e) {} o.ok = true; };
  im.src = HI ? "hi/" + sp + "_" + evo + "_i.webp?v=" + HI.v : L[Math.min(L.length - 1, evo)] || L[0]; return D3.spr[k] = o; }
// ---- 魔物の軽いAI：仲間とからむ（寄って話す・強い子についていく）＋仕事の流れ（鉱石を運ぶ・訓練の合間に休む） ----
const TALK25 = [["今日も掘ったな", "腕がパンパンだ"], ["勇者、また来るかな", "来たら返り討ちだ"], ["腹へった…", "あとで鍋だな"], ["主さま、こわいよな", "しっ、聞こえるぞ"],
  ["その傷どうした？", "訓練でな"], ["いい石出た？", "まあまあだな"], ["眠い…", "おれもだ"], ["新入りか？", "よろしくな"], ["昨日の勇者、強かったな", "次は負けねえ"], ["ここ、住みやすいな", "主さまのおかげだ"]];
function dsay25(i, a, text, talk){ if (!text || !String(text).trim()) return; const L = D3.pops[i] || (D3.pops[i] = []); if (L.length >= 4) return; L.push({ a, u: 0.5, v: 0.5, text, cls: talk ? "talk" : "gem", talk, lift: 0, t0: performance.now() / 1000, ms: talk ? 2.4 : 1.2 }); }
function dai25(R, i, now, dt, hitOb, crossOb){ const A = R.acts, P = R.pile || (R.pile = [0, 0]);
  const inView = (x, z, r) => { const p = dproj25(x, 0, z), pw = r / 0.85 * p[2] * DAYK25; return p[0] - pw > 0.1 && p[0] + pw < 0.9 && p[1] > 0.36 && p[1] < 0.84 && (!R.fl || R.fl(x, z, r)); };
  const ok = (a, x, z) => { const r = a.rr || 0.4; return inView(x, z, r) && !hitOb(x, z, r) && !crossOb(a.x, a.z, x, z, r) && !A.some(b => b !== a && Math.hypot(b.x - x, b.z - z) < (b.rr || 0.4) + r); };
  const go = (a, x, z) => { a.tx = x; a.tz = z; }, at = a => Math.hypot(a.tx - a.x, a.tz - a.z) < 0.12, faceTo = (a, b) => { a.face = b.x > a.x ? 1 : -1; };
  const free = a => a.mode === "idle" && !a.lord && !a.boss && !a.task && !(a.busy > now);
  if (!R.exit) { R.exit = [0, 4]; for (let z = 10; z > 2; z -= 0.25) if (inView(0, z, 0.6) && !hitOb(0, z, 0.6)) { R.exit = [0, z]; break; } }   // 下の階への階段（手前のまん中）
  A.forEach(a => { const r = a.rr || 0.4;
    // 仕事：掘る子は何回か叩いたら、鉱石をかかえて岩の横の山へ運ぶ
    if (DPILE25 && a.mode === "mine" && a.rk && !a.task) { if (a.carryAt == null) a.carryAt = now + 5 + Math.random() * 6;
      if (now > a.carryAt) { const sd = a.x < a.rk[0] ? -1 : 1; a.task = "carry"; a.side = sd; a.home2 = [a.x, a.z]; a.mode = "walkT"; go(a, a.rk[0] + sd * (a.rk[2] + 3.4), a.rk[1] + 4.6); a.tEnd = now + 12; } }
    else if (a.task === "carry" && (at(a) || now > a.tEnd)) { P[a.side < 0 ? 0 : 1] = Math.min(9, P[a.side < 0 ? 0 : 1] + 1); a.task = "back"; go(a, a.home2[0], a.home2[1]); a.tEnd = now + 12; }
    else if (a.task === "back" && a.carryAt != null && (at(a) || now > a.tEnd)) { a.x = a.home2[0]; a.z = a.home2[1]; go(a, a.x, a.z); a.task = null; a.mode = "mine"; a.carryAt = now + 8 + Math.random() * 8; }
    // 訓練：ときどき稽古場のふちへ下がって一息つき、また戻る（師範はその場）
    else if ((a.mode === "slash" || a.mode === "lift") && a.look && !a.boss && !a.task) { if (a.restAt == null) a.restAt = now + 9 + Math.random() * 10;
      if (now > a.restAt) { const dx = a.x - a.look[0], dz = a.z - (a.look[1] + 4.3), L = Math.hypot(dx, dz) || 1; let tx = a.x + dx / L * 2.4, tz = a.z + dz / L * 1.6;
        if (inView(tx, tz, r) && !hitOb(tx, tz, r)) { a.task = "rest"; a.m0 = a.mode; a.home2 = [a.x, a.z]; a.mode = "walkT"; go(a, tx, tz); a.tEnd = now + 8; } else a.restAt = now + 6; } }
    else if (a.task === "rest" && a.mode === "walkT" && (at(a) || now > a.tEnd)) { a.mode = "restS"; go(a, a.x, a.z); a.restEnd = now + 3.5 + Math.random() * 2; dsay25(i, a, Math.random() < 0.5 ? "ふう…" : "きつい…", true); }
    else if (a.task === "rest" && a.mode === "restS" && now > a.restEnd) { a.mode = "walkT"; a.task = "back2"; go(a, a.home2[0], a.home2[1]); a.tEnd = now + 8; }
    else if (a.task === "back2" && (at(a) || now > a.tEnd)) { a.x = a.home2[0]; a.z = a.home2[1]; go(a, a.x, a.z); a.task = null; a.mode = a.m0; a.face = a.look[0] > a.x ? 1 : -1; a.restAt = now + 12 + Math.random() * 10; }
    // 運び役：鉱石の山からひとつ拾い、下の階への階段まで運ぶ（そこで+💎）→ 自分の場所へ戻る
    else if (a.task === "haul1" && (at(a) || now > a.tEnd)) { if (at(a) && P[a.side] > 0) { P[a.side]--; a.cargo = 1; a.task = "haul2"; const E = R.exit; go(a, E[0] + (Math.random() - 0.5) * 1.4, E[1]); a.tEnd = now + 16; } else { a.task = null; a.next = now + 2; } }
    else if (a.task === "haul2" && (at(a) || now > a.tEnd)) { a.cargo = 0; R.got = (R.got || 0) + 1; { const q = dproj25(a.x, 0, a.z), L = D3.pops[i] || (D3.pops[i] = []); L.push({ a: null, u: q[0], v: q[1] - 0.12, text: "+💎", cls: "gem", talk: false, lift: 0, t0: performance.now() / 1000, ms: 1.4 }); }
      a.task = "plan"; a.plan = [{ x: a.hx, z: a.hz, wait: 0.3 }]; a.waitEnd = null; go(a, a.hx, a.hz); a.tEnd = now + Math.max(9, Math.hypot(a.hx - a.x, a.hz - a.z) + 3); }
    // 仲間：ひまな子は、近くの子のところへ話しに行く／強い子についていく／ふらっと歩く
    else if (free(a) && now > a.next) { a.next = now + 4 + Math.random() * 5; dgoal25(R, i, a, now, ok, inView, hitOb); }
    else if (a.task === "plan") { const st = a.plan[0];
      if (!st) { a.task = null; a.next = now + 2 + Math.random() * 3; }
      else if (at(a) || now > a.tEnd) { if (a.waitEnd == null) { a.waitEnd = now + (st.wait || 0); go(a, a.x, a.z); if (st.look) a.face = st.look[0] > a.x ? 1 : -1; if (st.say) dsay25(i, a, st.say, st.talk !== false); if (st.sit) a.mode = "restS"; if (st.nap) { a.mode = st.brood ? "restS" : "sleep"; if (st.brood) a.y = 0.25; } }
        else if (now > a.waitEnd) { a.waitEnd = null; if (a.mode === "restS" || (a.mode === "sleep" && st.nap)) { a.mode = "idle"; a.y = 0; } a.plan.shift(); const nx = a.plan[0]; if (nx) { go(a, nx.x, nx.z); a.tEnd = now + Math.max(9, Math.hypot(nx.x - a.x, nx.z - a.z) / 1.0 + 3); } } } }
    else if (a.task === "visit" && (at(a) || now > a.tEnd)) { const f = a.peer; if (at(a) && f) { faceTo(a, f); faceTo(f, a); const T = TALK25[Math.floor(Math.random() * TALK25.length)]; dsay25(i, a, T[0], true); a.reply = [now + 1.3, T[1]]; a.task = "chat"; a.tEnd = now + 4.5; f.busy = now + 4.5; } else { a.task = null; if (f) f.busy = 0; } }
    else if (a.task === "chat") { if (a.reply && now > a.reply[0]) { dsay25(i, a.peer, a.reply[1], true); a.reply = null; } if (now > a.tEnd) { a.task = null; a.next = now + 3 + Math.random() * 3; if (a.peer) { a.peer.busy = 0; a.peer.next = now + 2; } a.peer = null; } }
    else if (a.task === "follow") { const L2 = a.lead; if (!L2 || now > a.tEnd) { a.task = null; a.lead = null; }
      else { const tx = L2.x - (L2.face || 1) * ((L2.rr || 0.4) + r + 0.8), tz = L2.z + 0.3; if (inView(tx, tz, r) && !hitOb(tx, tz, r)) go(a, tx, tz); } }
    // 動かす（岩・家具にぶつかりそうなら止まる）
    // 歩く：なめらかに動き出して、着く手前でゆっくり止まる。向きはしっかり横へ動いたときだけ変える
    const dx = a.tx - a.x, dz = a.tz - a.z, L = Math.hypot(dx, dz), vmax = a.task === "carry" || a.task === "back" ? 1.0 : a.task === "haul1" || a.task === "haul2" ? 1.4 : 1.2, want = a.mode === "mine" || L < 0.05 ? 0 : Math.min(vmax, L * 1.8);
    const tvx = L > 0.001 ? dx / L * want : 0, tvz = L > 0.001 ? dz / L * want : 0, kk = Math.min(1, dt * 5); a.vx = (a.vx || 0) + (tvx - (a.vx || 0)) * kk; a.vz = (a.vz || 0) + (tvz - (a.vz || 0)) * kk;
    const sp = Math.hypot(a.vx, a.vz); a.walking = sp > 0.12 && a.mode !== "mine";
    if (sp > 0.001) { const nx = a.x + a.vx * dt, nz = a.z + a.vz * dt;
      if (!a.lord && (!a.task || a.task === "plan" || a.task === "follow" || a.task === "haul1" || a.task === "haul2") && hitOb(nx, nz, r) && !hitOb(a.x, a.z, r) && !(a.task === "plan" && a.plan && a.plan[0] && a.plan[0].nap && Math.hypot(a.tx - nx, a.tz - nz) < 2.2)) { a.tx = a.x; a.tz = a.z; a.vx = a.vz = 0; a.walking = false; a.next = now + 0.3; }
      else { a.x = nx; a.z = nz; a.dist = (a.dist || 0) + sp * dt; if (Math.abs(a.vx) > 0.35) a.face = a.vx > 0 ? 1 : -1; } } });
  // 重ならない：動ける子どうしが近すぎたら、少しずつ押しあう（働いている子・寝ている子は動かさない）
  const mv = a => !a.lord && !a.boss && (a.mode === "idle" || a.mode === "walkT");
  for (let u = 0; u < A.length; u++) for (let v = u + 1; v < A.length; v++) { const a = A[u], b = A[v], ma = mv(a), mb = mv(b); if (!ma && !mb) continue;
    const dx = b.x - a.x, dz = (b.z - a.z) * 1.3, d = Math.hypot(dx, dz) || 0.01, need = ((a.rr || 0.4) + (b.rr || 0.4)) * 0.95; if (d >= need) continue;
    const push = Math.min(0.05, (need - d) * dt * 2.5), ux = dx / d, uz = dz / d / 1.3, wa = ma && mb ? 0.5 : ma ? 1 : 0, wb = 1 - wa;
    const ax = a.x - ux * push * wa * 2, az = a.z - uz * push * wa * 2, bx = b.x + ux * push * wb * 2, bz = b.z + uz * push * wb * 2;
    if (ma && !hitOb(ax, az, a.rr || 0.4) && inView(ax, az, a.rr || 0.4)) { a.x = ax; a.z = az; } if (mb && !hitOb(bx, bz, b.rr || 0.4) && inView(bx, bz, b.rr || 0.4)) { b.x = bx; b.z = bz; }
    if (ma && !a.task && Math.hypot(a.tx - b.x, a.tz - b.z) < need) { a.tx = a.x; a.tz = a.z; } if (mb && !b.task && Math.hypot(b.tx - a.x, b.tz - a.z) < need) { b.tx = b.x; b.tz = b.z; } }
}
// 目的を決める：見回り／仕事の見物／話す／強い子についていく／ひと休み（どれも、行き先と、そこで何をするかがある）
const CHEER25 = ["がんばれ", "いい音だ", "おれにもやらせろ", "すげえな", "腰が入ってないぞ", "もっと強く！"];
// あまり動かない子（石像・宝箱・岩の番人など）。たまに少し向きを変えるだけで、ほとんどその場にいる
const STILL25 = { gargoyle: 1, golem: 1, fortgolem: 1, mimic: 1, hauntchest: 1, vaultkeeper: 1, stoneeye: 1, fungus: 1 };
function dgoal25(R, i, a, now, ok, inView, hitOb){ const A = R.acts, r = a.rr || 0.4, lv = (a.m && a.m.lv) || 1;
  if (a.m && STILL25[a.m.sp]) { if (a.stillUntil > now) { a.tx = a.x; a.tz = a.z; return; }
    if (Math.random() < 0.85) { a.stillUntil = now + 10 + Math.random() * 14; a.tx = a.x; a.tz = a.z; return; }
    for (let n = 0; n < 6; n++) { const ang = Math.random() * 6.28, dd = 0.6 + Math.random() * 0.9, tx = a.hx + Math.cos(ang) * dd, tz = a.hz + Math.sin(ang) * dd * 0.6; if (ok(a, tx, tz)) { a.tx = tx; a.tz = tz; break; } } a.stillUntil = now + 8; return; }
  const others = A.filter(b => b !== a && b.mode === "idle" && !b.lord && !b.boss && !b.task && !(b.busy > now) && Math.hypot(b.x - a.x, b.z - a.z) < 10);
  const workers = A.filter(b => b !== a && (b.mode === "mine" || b.mode === "slash" || b.mode === "lift") && !b.task);
  const guard = a.m && (a.m.job === "guard" || a.m.role === "guard"), d = typeof daysToRaid9 === "function" ? daysToRaid9(S) : null, near = d != null && d <= 1, tired = !!S.hungry;
  const rk = (A.find(b => b.rk) || {}).rk, pileN = R.pile && rk ? R.pile[0] + R.pile[1] : 0;
  // 襲撃が近いほど見回り・入口に集まる。腹ぺこの日は座りこむ。元気な日は鉱石運び・仕事の見物
  const W = [["patrol", (near ? 0.3 : d === 2 ? 0.35 : 0.1) + (guard ? 0.3 : 0)], ["gather", near && !tired ? 0.75 : 0], ["haul", DPILE25 && pileN && !tired ? 0.6 : 0], ["watch", workers.length && !tired ? 0.2 : 0], ["talk", others.length ? 0.3 : 0], ["follow", others.some(b => b.m && (b.m.lv || 1) > lv) ? 0.08 : 0], ["rest", tired && !(R.beds || []).length ? 0.9 : 0.06], ["nap", (R.beds || []).length ? (tired ? 0.9 : 0.3) : 0], ["brood", (R.nests || []).length && !near ? 0.35 : 0], ["wander", 0.12]];
  let x = Math.random() * W.reduce((s, w) => s + w[1], 0), g = "wander"; for (const w of W) { if ((x -= w[1]) <= 0) { g = w[0]; break; } }
  const plan = (P, icon) => { const Q = P.filter(s => s.nap || (inView(s.x, s.z, r) && !hitOb(s.x, s.z, r))); if (!Q.length) return false; a.task = "plan"; a.plan = Q; a.waitEnd = null; a.tx = Q[0].x; a.tz = Q[0].z; a.tEnd = now + Math.max(9, Math.hypot(Q[0].x - a.x, Q[0].z - a.z) / 1.0 + 3); return true; };
  if (g === "patrol") { const sd = Math.random() < 0.5 ? -1 : 1; if (plan([{ x: (Math.random() < 0.5 ? -1 : 1) * (3.4 + Math.random() * 1.5), z: -4.8 + Math.random() * 0.8, wait: 1.6, look: [0, -9], say: Math.random() < 0.5 ? (d != null && d <= 3 ? (d === 0 ? "今夜来るぞ" : `勇者まであと${d}日`) : "異常なし") : null },
      { x: sd * (8 + Math.random() * 5), z: -3 + Math.random() * 6, wait: 1.4, say: Math.random() < 0.3 ? "こっちもよし" : null }, { x: a.hx, z: a.hz, wait: 0.5 }], "👀")) return; }
  if (g === "watch") { const w = workers[Math.floor(Math.random() * workers.length)], sd = w.x > 0 ? 1 : -1, tx = w.x + sd * (2.2 + r), tz = w.z + 0.9;
    if (plan([{ x: tx, z: tz, wait: 4.5, look: [w.x, w.z], say: CHEER25[Math.floor(Math.random() * CHEER25.length)] }, { x: a.hx, z: a.hz, wait: 0.3 }], "👀")) return; }
  if (g === "talk") { const f = others.sort((p, q) => (q.sp === a.sp) - (p.sp === a.sp) || Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0], sd = a.x < f.x ? -1 : 1, tx = f.x + sd * (r + (f.rr || 0.4) + 0.5), tz = f.z;
    if (ok(a, tx, tz)) { a.task = "visit"; a.peer = f; f.busy = now + 12; f.tx = f.x; f.tz = f.z; a.tx = tx; a.tz = tz; a.tEnd = now + 7; return; } }
  if (g === "follow") { const L2 = others.filter(b => b.m && (b.m.lv || 1) > lv).sort((p, q) => (q.m.lv || 1) - (p.m.lv || 1))[0]; if (L2) { a.task = "follow"; a.lead = L2; a.tEnd = now + 7; return; } }
  if (g === "rest") { const sd = a.x < 0 ? -1 : 1, tx = sd * (11 + Math.random() * 4), tz = a.z + (Math.random() - 0.5) * 2;
    if (plan([{ x: tx, z: tz, wait: 5 + Math.random() * 3, sit: true, say: tired ? (Math.random() < 0.5 ? "腹へった…" : "力が出ねえ") : Math.random() < 0.5 ? "ふう…" : "ひと休み" }, { x: a.hx, z: a.hz, wait: 0.3 }], "💤")) return; }
  if (g === "haul" && rk) { const sides = [0, 1].filter(q => R.pile[q] > 0).map(q => [q, ...dpileXZ25(rk, q)]).sort((p, q) => Math.hypot(p[1] - a.x, p[2] - a.z) - Math.hypot(q[1] - a.x, q[2] - a.z));
    for (const [q, px, pz] of sides) { const tx = px + (a.x < px ? -1 : 1) * (1.1 + r), tz = pz + 0.2; if (ok(a, tx, tz)) { a.task = "haul1"; a.side = q; go(a, tx, tz); a.tEnd = now + Math.max(9, Math.hypot(tx - a.x, tz - a.z) + 3); if (Math.random() < 0.3) dsay25(i, a, "運ぶか", true); return; } } }
  if (g === "nap") { const B = (R.beds || []).filter(([x, z]) => !A.some(b => b !== a && Math.hypot(b.x - x, b.z - z) < 1.2 || (b.plan && b.plan.some(q => q.nap && Math.hypot(q.x - x, q.z - z) < 0.5)))).sort((p, q) => Math.hypot(p[0] - a.x, p[1] - a.z) - Math.hypot(q[0] - a.x, q[1] - a.z));
    if (B.length && plan([{ x: B[0][0], z: B[0][1], wait: 9 + Math.random() * 9, nap: true, say: Math.random() < 0.3 ? (tired ? "腹へった…" : "ちょっと寝る") : null }, { x: a.hx, z: a.hz, wait: 0.3 }], "")) return; }
  if (g === "brood") { const B = (R.nests || []).filter(([x, z]) => !A.some(b => Math.hypot(b.x - x, b.z - z) < 1.0 || (b.plan && b.plan.some(q => q.nap && Math.hypot(q.x - x, q.z - z) < 0.5))));
    if (B.length) { const n = B[Math.floor(Math.random() * B.length)]; if (plan([{ x: n[0], z: n[1] + 0.15, wait: 8 + Math.random() * 8, nap: true, brood: true, say: Math.random() < 0.3 ? "あったかい…" : null }, { x: a.hx, z: a.hz, wait: 0.3 }], "")) return; } }
  if (g === "gather") { const L = ["来るなら来い", d === 0 ? "今夜だな…" : "明日だな…", "腕が鳴るぜ", "ここは通さねえ"];
    if (plan([{ x: (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 3.4), z: -3.6 + Math.random() * 1.8, wait: 6 + Math.random() * 4, look: [0, -9], say: Math.random() < 0.5 ? L[Math.floor(Math.random() * L.length)] : null }, { x: a.hx, z: a.hz, wait: 0.3 }], "")) return; }
  for (let n = 0; n < 8; n++) { const ang = Math.random() * 6.28, d = Math.random() * 2.2, tx = a.hx + Math.cos(ang) * d, tz = a.hz + Math.sin(ang) * d * 0.6; if (ok(a, tx, tz)) { a.tx = tx; a.tz = tz; break; } } }
// 運んだ鉱石の山（岩の左右）
// 鉱石の山・運び役（見た目がいまいちなので止めている）
const DPILE25 = false;
// 鉱石ひとかけ：ごつごつした石に、光る結晶が刺さっている（下のまん中が x,y、半幅 u）
const ORE25 = [["#7fd8ff", "#e2f8ff", "#2b6f9e"], ["#b890ff", "#efe4ff", "#5b3c9e"], ["#6ee8a2", "#e0ffec", "#257f50"], ["#ffcf6a", "#fff3cc", "#a06a14"]];
function dore25(g, x, y, u, k, now){ const R = n => { const v = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const pts = []; for (let j = 0; j < 7; j++) { const a = Math.PI + j / 6 * Math.PI, rr = 0.82 + R(j) * 0.3; pts.push([x + Math.cos(a) * u * rr, y - u * 0.05 + Math.sin(a) * u * 1.05 * rr]); }
  pts.push([x + u * 0.9, y]); pts.push([x - u * 0.9, y]);
  g.beginPath(); pts.forEach(([px, py], j) => j ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath();
  g.fillStyle = "#4b3d34"; g.fill(); g.lineWidth = Math.max(1, u * 0.14); g.strokeStyle = "#140e0b"; g.stroke();
  g.fillStyle = "#6c5948"; g.beginPath(); g.ellipse(x - u * 0.35, y - u * 0.62, u * 0.3, u * 0.22, -0.5, 0, 7); g.fill();
  g.fillStyle = "#2e241e"; g.beginPath(); g.ellipse(x + u * 0.3, y - u * 0.18, u * 0.5, u * 0.16, 0, 0, 7); g.fill();
  const C = ORE25[Math.floor(R(9) * 4)], ns = 2 + (R(5) < 0.4 ? 1 : 0);
  for (let s2 = 0; s2 < ns; s2++) { const bx = x + (s2 - (ns - 1) / 2) * u * 0.38 + (R(20 + s2) - 0.5) * u * 0.2, by = y - u * 0.8, h = u * (0.6 + R(30 + s2) * 0.4) * (s2 === 1 ? 1.15 : 0.8), w = u * 0.2, t = (s2 - (ns - 1) / 2) * 0.45 + (R(40 + s2) - 0.5) * 0.3;
    const ex = bx + Math.sin(t) * h, ey = by - Math.cos(t) * h, nx = Math.cos(t) * w, ny = Math.sin(t) * w;
    g.beginPath(); g.moveTo(bx - nx, by - ny); g.lineTo(bx - nx + (ex - bx) * 0.75, by - ny + (ey - by) * 0.75); g.lineTo(ex, ey); g.lineTo(bx + nx + (ex - bx) * 0.75, by + ny + (ey - by) * 0.75); g.lineTo(bx + nx, by + ny); g.closePath();
    g.fillStyle = C[0]; g.fill(); g.strokeStyle = C[2]; g.lineWidth = Math.max(1, u * 0.1); g.stroke();
    g.beginPath(); g.moveTo(bx - nx * 0.5, by - ny * 0.5); g.lineTo(bx - nx * 0.4 + (ex - bx) * 0.72, by - ny * 0.4 + (ey - by) * 0.72); g.lineTo(ex, ey); g.lineTo(bx + (ex - bx) * 0.6, by + (ey - by) * 0.6); g.closePath(); g.fillStyle = C[1]; g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
    if (!s2 && now != null) { const tw = Math.max(0, Math.sin(now * 2.3 + k * 1.7)); if (tw > 0.8) { const z = u * 0.5 * (tw - 0.8) * 5; g.fillStyle = "#fffbe8"; g.beginPath(); g.moveTo(ex, ey - z); g.lineTo(ex + z * 0.22, ey); g.lineTo(ex, ey + z); g.lineTo(ex - z * 0.22, ey); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - z, ey); g.lineTo(ex, ey + z * 0.22); g.lineTo(ex + z, ey); g.lineTo(ex, ey - z * 0.22); g.closePath(); g.fill(); } } } }
// 運んだ鉱石の山（岩の左右）：下の段から積む。影→かけら
function dpileXZ25(rk, s){ const sd = s ? 1 : -1; return [rk[0] + sd * (rk[2] + 3.4) + sd * 1.0, rk[1] + 4.4]; }
function dpile25(g, R, W, H){ const P = R.pile; if (!P || !DPILE25) return; const m = R.acts.find(a => a.rk); if (!m) return; const rk = m.rk, now = performance.now() / 1000;
  [0, 1].forEach(s => { const n = P[s]; if (!n) return; const [px, pz] = dpileXZ25(rk, s), p = dproj25(px, 0, pz), x = p[0] * W, y = p[1] * H, u = Math.max(4, p[2] * W * 0.9);
    const rows = [4, 3, 2], spots = [], R2 = n => { const v = Math.sin(n * 91.7 + s * 13.1) * 9341.3; return v - Math.floor(v); }; let left = n; rows.forEach((c, r) => { const m2 = Math.min(c, left); left -= m2; for (let q = 0; q < m2; q++) spots.push([(q - (m2 - 1) / 2) * u * 1.2 + (R2(q + r * 5) - 0.5) * u * 0.3, -r * u * 0.75 + (R2(q * 3 + r) - 0.5) * u * 0.2]); });
    g.fillStyle = "rgba(0,0,0,0.28)"; g.beginPath(); g.ellipse(x, y + u * 0.05, u * (1.0 + Math.min(4, n) * 0.55), u * 0.45, 0, 0, 7); g.fill();
    spots.forEach(([ox, oy], q) => dore25(g, x + ox, y + oy, u, s * 17 + q * 3 + 1, now)); }); }
// 歩くときの体のゆれ（よちよち）の大きさ：足のない子は大きめ、大型は小さめ
const WAD25 = { ghost: 0.13, eye: 0.11, mindlord: 0.09, noble: 0.07, mimic: 0.1, myconid: 0.12, gargoyle: 0.09, serpent: 0.05, dragon: 0.05, chimera: 0.05, demon: 0.04, lich: 0.05, golem: 0.04 };
// 跳ねて進む子の、6コマそれぞれの高さ（影を小さく薄くする）
const HOP25 = { slime: [0, 0.15, 0.65, 1.0, 0.6, 0.1], mimic: [0, 0.15, 0.7, 1.0, 0.55, 0.1], myconid: [0, 0.15, 0.65, 1.0, 0.55, 0.1], gargoyle: [0, 0.15, 0.7, 1.0, 0.55, 0.1], eye: [0.5, 0.9, 1, 0.5, 0.1, 0], ghost: [0.5, 0.9, 1, 0.5, 0.1, 0], mindlord: [0.5, 0.9, 1, 0.5, 0.1, 0] };
// 歩く18コマ（正面6・背中6・横6）
function dwalk25(sp, evo){ const k = "walk:" + sp + ":" + evo; if (D3.spr[k] !== undefined) return D3.spr[k]; const L = typeof CHRWALK25 !== "undefined" && CHRWALK25[sp], HI = typeof HI25 !== "undefined" && HI25[sp + ":" + evo]; const e = HI && HI.w ? ["hi/" + sp + "_" + evo + "_w.webp?v=" + HI.v, ...HI.w] : L && (L[evo] || L[0]); if (!e) return D3.spr[k] = null;
  const A = Array.isArray(e) ? e : [e, 128, 128, 0, 0], im = new Image(), o = D3.spr[k] = { im, ok: false, cw: A[1], ch: A[2], ox: A[3], oy: A[4], hs: HI && HI.w ? (HI.wS || HI.S) / 128 : 1 }; im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data, B = [];   /* willReadFrequently：上と同じ（エージェントLD） */
    for (let r = 0; r < 13; r++) { let b = -1; for (let y = 0; y < o.ch; y++) for (let x = 0; x < o.cw; x++) if (d[((r * o.ch + y) * im.width + x) * 4 + 3] > 128) b = y; if (b >= 0) B.push(b); } B.sort((a, b) => a - b); if (B.length) o.foot = (o.oy + B[B.length >> 1]) / o.hs; } catch (e) {} o.ok = true; }; im.src = A[0]; return o; }
// 掘るコマ（横向き4コマ）：つるはしの当たる点 hx,hy（絵の中の位置）つき
function dmine25(sp, evo){ const k = "mine:" + sp + ":" + evo; if (D3.spr[k] !== undefined) return D3.spr[k]; const L = typeof CHRMINE25 !== "undefined" && CHRMINE25[sp]; const e = L && (L[evo] || L[0]); if (!e) return D3.spr[k] = null;
  const im = new Image(), o = D3.spr[k] = { im, ok: false, hx: e[1], hy: e[2] }; im.onload = () => { o.ok = true; }; im.src = e[0]; return o; }
// 主の後ろ姿（昼の主の間で、奥の入口をにらんで立つ）
function dback25(evo){ const k = "back:" + evo; if (D3.spr[k] !== undefined) return D3.spr[k]; const im = new Image(), o = D3.spr[k] = { im, ok: false, ppu: (PPU25["lord:" + evo] || [17])[0], bip: true, foot: 122 };
  im.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, 128, 128).data; let b = 0, t = 128; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3] > 128) { b = y; if (y < t) t = y; } o.foot = b; o.top = t; } catch (e) {} o.ok = true; };
  im.src = `bg25/lordback_${Math.min(2, evo || 0)}.png?v=2`; return o; }
// ---- 部屋の中の子：立ち位置と動き ----
function droom25(i){ const kind = roomKind25(i), on = {}; ROOMSET25[kind].forEach(k => on[k] = true);
  const res = S.path[i].kind === "lord" ? [] : residents5(S, i);
  const rest = S.mons.filter(m => restLeft7(S, m) && m.home === i && !res.includes(m));
  const all = res.concat(rest), sig = kind + "|" + all.map(m => m.id + ":" + m.sp + ":" + (m.evos || 0)).join(",");
  let R = D3.act[i]; if (R && R.sig === sig) return R;
  const job = m => { if (restLeft7(S, m)) return "sleep"; let j = null; try { j = peekMon24(m, i).job; } catch (e) {} return j === "mine" ? "mine" : j === "train" ? "train" : j === "watch" ? "watch" : j === "nest" ? "nest" : j === "bed" ? "sleep" : "idle"; };
  const list = all.map(m => ({ sp: m.sp, evo: m.evos || 0, n: 1, act: job(m) }));
  const cast = HAI25.place(on, list, 11 + i * 17);
  // 岩・家具・門のある場所（ここには立たない・ここを通らない）
  const BEDS = HAI25.beds ? HAI25.beds(on) : [], NESTS = HAI25.nests ? HAI25.nests(on) : [], OB = HAI25.foots(on).filter(o => o[2] >= 0.5).concat([[0, -7.2, 2.6]]), rOf = m => HAI25.footR({ sp: m.sp, evo: m.evos || 0 }) * 0.85 * DAYK25 / 1.8;   // 大きく描いたぶん、ぶつかる大きさも大きく
  const inOb = (x, z, r) => OB.some(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or + r);
  const outOf = (x, z, r) => { for (let n = 0; n < 12; n++) { const o = OB.find(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or + r); if (!o) break; const dx = x - o[0], dz = z - o[1], L = Math.hypot(dx, dz) || 1, need = o[2] + r + 0.05; x = o[0] + dx / L * need; z = o[1] + dz / L * need; } return [x, z]; };
  const order = all.map((m, k) => ({ m, a: list[k] })).sort((a, b) => HAI25.footR({ sp: b.m.sp, evo: b.m.evos || 0 }) - HAI25.footR({ sp: a.m.sp, evo: a.m.evos || 0 }));
  const FL = HAI25.floorIn(on), fit = (x, z, r) => { for (let n = 0; n < 30; n++) { const p = dproj25(x, 0, z), pw = r * p[2] * DAYK25; if (p[0] - pw > 0.1 && p[0] + pw < 0.9 && p[1] > 0.36 && p[1] < 0.84 && (!FL || FL(x, z, r))) break; x *= 0.92; z = z * 0.9 + 0.3; } return [x, z]; };
  const acts = []; cast.forEach((c, k) => { const o = order[k]; if (!o) return; const [fx0, fz0] = c.mode === "mine" || c.mode === "sleep" || c.mode === "nest" || c.look || c.boss ? [c.o[0], c.o[2]] : fit(c.o[0], c.o[2], HAI25.footR({ sp: o.m.sp, evo: o.m.evos || 0 })); /* 掘る子・寝る子は、岩や寝床のそばから動かさない */ const fixed = c.mode === "sleep" || c.mode === "nest" || c.look || c.boss, [fx1, fz1] = fixed ? [fx0, fz0] : outOf(fx0, fz0, rOf(o.m)); c.o[0] = fx1; c.o[2] = fz1; acts.push({ rr: rOf(o.m), boss: !!c.boss, m: o.m, sp: o.m.sp, evo: o.m.evos || 0, x: c.o[0], y: c.y || 0, z: c.o[2], hx: c.o[0], hz: c.o[2], tx: c.o[0], tz: c.o[2], mode: c.mode, look: c.look, rk: c.rk, face: c.look ? (c.look[0] > c.o[0] ? 1 : -1) : Math.random() < 0.5 ? 1 : -1, next: 0, ph: Math.random() * 3 }); });
  if (S.path[i].kind === "lord") acts.push({ lord: true, back: true, sp: "lord", evo: typeof lordTier === "function" ? lordTier() : 0, x: 0, y: 1.3, z: 7.7, hx: 0, hz: 7.7, tx: 0, tz: 7.7, mode: "idle", face: 1, next: 1e12, ph: 0 });
  return D3.act[i] = { sig, kind, acts, OB, beds: BEDS, nests: NESTS, fl: HAI25.floorIn(on) }; }
// ---- 手前に立つ物（岩・柱・たいまつ・壁）のうしろに入った子を隠す ----
// bg25/<部屋>_o.webp：半分の大きさ、明るさ＝カメラからの距離（255は床で、隠さない）
const OCCV25 = {"entry_mine":"eaa10f","guard":"a9e3c4","bed":"731b5f","bed_nest":"372434","bed_watch":"bdd999","entry":"41bb45","lord":"cd63af","lordday":"cd63af","mine":"eca9bb","mine_bed":"f13a8a","mine_nest":"4604f9","mine_watch":"47cf1e","nest":"60e489","nest_watch":"ec9bda","plain":"d8547b","train":"27fc86","train_bed":"ac3a29","train_mine":"710769","train_nest":"c72422","train_watch":"6baed6","watch":"a55a51"};
function docc25(bk){ const k = "occ:" + bk; if (D3.img[k]) return D3.img[k]; const o = D3.img[k] = { ok: 0 }; if (!OCCV25[bk]) return o;
  const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, im.width, im.height).data, q = new Uint8Array(im.width * im.height); for (let j = 0; j < q.length; j++) q[j] = d[j * 4];
    o.q = q; o.w = im.width; o.h = im.height; o.mc = new Map(); o.ok = 1; } catch (e) {} };
  im.src = `bg25/${bk}_o.webp?v=${OCCV25[bk]}`; return o; }
// 描いたばかりの子のうち、手前の物より奥にある所を消す（下の背景の絵が見える）
function dhide25(g, O, W, H, x0, y0, x1, y1, P, fy, pu){ if (!O || !O.ok || window.__NOOCC) return;
  // 体の高さごとに奥行きをくらべる：足もとだけでくらべると、背の高い岩の先（カメラに近い）に体の上のほうが隠されてしまう
  const e = CAMP24.e, dq = h => Math.floor((Math.hypot(P[0] - e[0], P[1] + h - e[1], P[2] - e[2]) - 0.9) / 110 * 254), qf = dq(0);
  const a0 = Math.max(0, Math.floor(x0 / W * O.w)), a1 = Math.min(O.w, Math.ceil(x1 / W * O.w)), b0 = Math.max(0, Math.floor(y0 / H * O.h)), b1 = Math.min(O.h, Math.ceil(y1 / H * O.h));
  if (a1 <= a0 || b1 <= b0) return;
  const key = a0 + "," + b0 + "," + a1 + "," + b1 + "," + qf + "," + (pu ? Math.round(pu) + "," + Math.round(fy) : ""); let M = O.mc.get(key);
  if (M === undefined) { const w = a1 - a0, h = b1 - b0; let id = null;
    for (let y = b0; y < b1; y++) { const qy = pu ? dq(Math.max(0, (fy - (y + 0.5) / O.h * H) / pu)) : qf; for (let x = a0; x < a1; x++) if (O.q[y * O.w + x] < qy) { if (!id) id = new ImageData(w, h); id.data[((y - b0) * w + (x - a0)) * 4 + 3] = 255; } }
    M = null; if (id) { M = document.createElement("canvas"); M.width = w; M.height = h; M.getContext("2d").putImageData(id, 0, 0); }
    if (O.mc.size > 500) O.mc.clear(); O.mc.set(key, M); }
  if (!M) return; g.save(); g.globalCompositeOperation = "destination-out"; g.imageSmoothingEnabled = false; g.drawImage(M, a0 / O.w * W, b0 / O.h * H, (a1 - a0) / O.w * W, (b1 - b0) / O.h * H); g.restore(); }
// ---- 歩く子を、その場で3Dで描く（360度ビューアと同じゴブリン）。向き15度きざみ×足の運び6コマ、描いた絵は取っておく ----
const DRT25 = { gl: null, fit: {}, fr: new Map(), q: [], bg: [], warm: {}, idb: {}, saved: {}, busy: false, n: 0, bad: !window.__RT25, lost: 0, ms: [] };
const DRTV25 = "1";   // 描き方を変えたら上げる（スマホに保存した絵を作り直させる）
function drtGL25(){ if (DRT25.gl || DRT25.bad) return DRT25.gl;
  try { const c = document.createElement("canvas"); c.width = c.height = 128; const gl = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false }); if (!gl || !window.STRIP24) throw 0;
    // 3Dが失われたら（スマホの都合で起きる）、作り直す。3回失われたら、前もって作った絵に切りかえる
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); if (DRT25.gl === gl) { DRT25.gl = null; DRT25.lost++; if (DRT25.lost >= 3) DRT25.bad = true; } });
    DRT25.gl = gl; } catch (e) { DRT25.bad = true; } return DRT25.gl; }
const drtKey25 = (sp, evo) => "rt:" + DRTV25 + ":" + sp + ":" + evo + ":" + CACHE25.hash(JSON.stringify([spCol24(sp), typeof varOf24 !== "undefined" ? varOf24(sp, evo) : 0, sclOf24({ sp, evo }), typeof EVOCOL25 !== "undefined" && EVOCOL25[sp] ? EVOCOL25[sp][evo] : 0]));
// 欲しい絵を返す。まだなければ「すぐ描く」列に入れ、それまでは一番近い向きの絵で代用する（前の2コマの歩き方には戻さない）
function drt25(sp, evo, ai, ph){ const b = sp + ":" + evo + ":", F = DRT25.fr.get(b + ai + ":" + ph); if (F) { F.u = DRT25.n; return F; }
  const k = b + ai + ":" + ph; if (!DRT25.q.includes(k)) { DRT25.q.push(k); if (DRT25.q.length > 24) DRT25.q.shift(); } drtKick25();
  for (let d = 1; d <= 12; d++) for (const a2 of [ai - d, ai + d]) { if (a2 < 0 || a2 > 12) continue; const G = DRT25.fr.get(b + a2 + ":" + ph); if (G) return G; }
  for (let d = 1; d <= 3; d++) { const G = DRT25.fr.get(b + ai + ":" + ((ph + d) % 6)); if (G) return G; } return null; }
// その種類の全部の向き（13×6コマ）を用意する。スマホに保存してあれば読むだけ、なければ手があいた時に少しずつ描く
function drtWarm25(sp, evo){ const b = sp + ":" + evo; if (DRT25.warm[b] || DRT25.bad) return; DRT25.warm[b] = 1; drtLoad25(sp, evo);
  for (const ai of [0, 12, 6, 3, 9, 1, 2, 4, 5, 7, 8, 10, 11]) for (let ph = 0; ph < 6; ph++) DRT25.bg.push(b + ":" + ai + ":" + ph); drtKick25(); }
function drtLoad25(sp, evo){ const b = sp + ":" + evo; if (DRT25.idb[b]) return; DRT25.idb[b] = "load";
  CACHE25.get(drtKey25(sp, evo)).then(v => { try { if (v && v.f && v.f.length) { v.f.forEach(e => { const k = b + ":" + e[0]; if (DRT25.fr.has(k)) return; const im = document.createElement("canvas"); im.width = e[1]; im.height = e[2];
        im.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(e[5]), e[1], e[2]), 0, 0); im.id = "rt:" + k; DRT25.fr.set(k, { im, ox: e[3], oy: e[4], u: DRT25.n }); }); DRT25.fit[b] = v.fit; DRT25.saved[b] = 1; } } catch (e) {}
    DRT25.idb[b] = "done"; drtKick25(); }); }
function drtSave25(sp, evo){ const b = sp + ":" + evo; if (DRT25.saved[b]) return; const f = [];
  for (let ai = 0; ai <= 12; ai++) for (let ph = 0; ph < 6; ph++) { const F = DRT25.fr.get(b + ":" + ai + ":" + ph); if (!F) return; const d = F.im.getContext("2d").getImageData(0, 0, F.im.width, F.im.height).data; f.push([ai + ":" + ph, F.im.width, F.im.height, F.ox, F.oy, d.buffer]); }
  DRT25.saved[b] = 1; CACHE25.put(drtKey25(sp, evo), { fit: DRT25.fit[b], f }); }
function drtKick25(later){ if (DRT25.busy || DRT25.kick || DRT25.bad) return; DRT25.kick = 1;
  const go = () => { DRT25.kick = 0; drtRun25(); }; if (later) setTimeout(go, later); else if (DRT25.q.length) setTimeout(go, 0); else if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 300 }); else setTimeout(go, 60); }
// 1回に1コマだけ描く（1コマが長くかかっても、画面が止まるのは1回きり）
async function drtRun25(){ if (DRT25.busy || DRT25.bad) return; const gl = drtGL25(); if (!gl) { if (!DRT25.bad) drtKick25(1500); return; }
  const pick = L => { for (let j = L.length - 1; j >= 0; j--) { const c = L[j], b = c.split(":").slice(0, 2).join(":"); if (DRT25.fr.has(c)) { L.splice(j, 1); continue; } if (DRT25.idb[b] === "load") continue; L.splice(j, 1); return c; } return null; };
  let k = pick(DRT25.q); if (!k) { DRT25.bg.reverse(); k = pick(DRT25.bg); DRT25.bg.reverse(); }
  if (!k) { if (DRT25.q.length || DRT25.bg.length) drtKick25(200); return; }
  const [sp, evo, ai, ph] = k.split(":"), fk = sp + ":" + evo;
  // 描き方の準備がまだなら、画面を止めずに待つ
  try { if (!STRIP24.progReady(gl, kitOf24(sp))) { DRT25.q.unshift(k); drtKick25(120); return; } } catch (e) { DRT25.q.unshift(k); drtFail25(e); return; }
  DRT25.busy = true;
  try { const t1 = performance.now();
    if (!DRT25.fit[fk]) DRT25.fit[fk] = await STRIP24.bakeStrip(gl, sp, +evo, 128, null, true);
    const cv = await STRIP24.bakeStrip(gl, sp, +evo, 128, null, false, [{ mode: "walk", t: (+ph) / 6 * 0.8, view: -(+ai) * Math.PI / 12, rc: 0 }], DRT25.fit[fk]);
    if (gl.isContextLost()) throw new Error("context lost");
    // 絵のある所だけ切り出して取っておく（メモリを食わないように）
    const d = cv.getContext("2d").getImageData(0, 0, 128, 128).data; let x0 = 128, y0 = 128, x1 = -1, y1 = -1;
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    let im = cv, ox = 0, oy = 0; if (x1 >= x0) { im = document.createElement("canvas"); im.width = x1 - x0 + 1; im.height = y1 - y0 + 1; im.getContext("2d").drawImage(cv, -x0, -y0); ox = x0; oy = y0; }
    im.id = "rt:" + k; DRT25.fr.set(k, { im, ox, oy, u: DRT25.n }); DRT25.ms.push(Math.round(performance.now() - t1)); if (DRT25.ms.length > 50) DRT25.ms.shift();
    drtSave25(sp, +evo);
    if (DRT25.fr.size > 1600) [...DRT25.fr.entries()].sort((a, b) => a[1].u - b[1].u).slice(0, 300).forEach(([kk]) => DRT25.fr.delete(kk)); }
  catch (e) { DRT25.q.unshift(k); drtFail25(e); }
  DRT25.busy = false; if (DRT25.q.length || DRT25.bg.length) drtKick25(); }
function drtFail25(e){ console.warn("drt", e); const gl = DRT25.gl; if (!gl || gl.isContextLost()) { if (gl && DRT25.gl === gl) { DRT25.gl = null; DRT25.lost++; } if (DRT25.lost >= 3) DRT25.bad = true; else drtKick25(1500); } else DRT25.bad = true; }
// ---- 1部屋を描く ----
const DAYK25 = 2.4;
const DHOV25 = { bat: 1, firebat: 1, eyebat: 1, ghost: 1, imp: 1, wraitheye: 1, eye: 1, sporewraith: 1 };   // 飛ぶ子は少し浮かせて描く（床に寝そべって見えた）   // 昼の画面だけ、キャラを大きめに描く（遠くて見えにくいので）
const DFR25 = { idle: [0, 4, 1.6], walk: [15, 2, 0.5], hop: [11, 4, 0.6], atk: [5, 4, 0.55], sleep: [4, 1, 1] };
function dcard25(card, i, now, dt){ DRT25.n++;
  const cv = card.querySelector("canvas"), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  const R = droom25(i), bk = R.kind === "lord" ? "lordday" : R.kind, src = `bg25/${bk}_full.webp?v=${BGSHIP25[bk] || 5}f2`, bg = dimg25(src);
  { const im = card.querySelector(".d3bg"); if (im && im.dataset.src !== src) { im.dataset.src = src; im.src = src; } }
  // 動き：ときどき近くへ歩く（働いている子・寝ている子はその場）
  // 歩く先は、岩・家具の上と、それを横切る道を選ばない（8回ためして、だめならその場にいる）
  const OB = R.OB || [], hitOb = (x, z, r) => OB.some(([ox, oz, or]) => Math.hypot(x - ox, z - oz) < or + r);
  const crossOb = (x0, z0, x1, z1, r) => { for (let s = 1; s <= 6; s++) { const q = s / 6; if (hitOb(x0 + (x1 - x0) * q, z0 + (z1 - z0) * q, r)) return true; } return false; };
  dai25(R, i, now, dt, hitOb, crossOb);
  // 前のコマと何も変わらなければ描きなおさない（スマホで重くならないように）
  { const fq = a => { if (a.mode === "sleep" || a.mode === "spar" || a.mode === "slash") return Math.floor(now * 12); const F = a.mode === "mine" ? [0, 4, 1.1] : DFR25[a.mode === "sleep" ? "sleep" : a.walking ? "walk" : "idle"]; return Math.floor(((now + a.ph) / F[2] * F[1]) % F[1]); };
    const sig = W + "x" + H + "|" + R.acts.map(a => (a.x * 20 | 0) + "," + (a.z * 20 | 0) + "," + fq(a) + (a.walking ? "w" + Math.floor((a.dist || 0) * 6) : "") + (a.task || "") + a.mode + (a.face > 0 ? "r" : "l")).join(";") + "|" + ((D3.pops[i] || []).length ? now : 0) + "|" + (bg.px ? 1 : 0);
    if (card._sig === sig) return; card._sig = sig; }
  g.clearRect(0, 0, W, H);
  dpile25(g, R, W, H); const OC = docc25(bk);
  R.acts.slice().sort((a, b) => a.z - b.z).forEach(a => { const o = a.back ? dback25(a.evo) : dspr25(a.sp, a.evo); if (!o || !o.ok) return;
    let spx = 0, spz = 0, spy = 0; if (a.mode === "spar" && a.look && !a.walking) { const q = ((now + a.ph * 1.7) % 2.6) / 2.6; if (q < 0.34) { const f = Math.sin(q / 0.34 * Math.PI), dx = a.look[0] - a.x, dz = a.look[1] - a.z, L = Math.hypot(dx, dz) || 1; spx = dx / L * 0.9 * f; spz = dz / L * 0.9 * f; spy = 0.55 * f; a.face = dx > 0 ? 1 : -1; } a.spq = q; }   /* 足で戦う子（四つ足・スライム）は稽古場へ飛びかかって戻る */
    const p = dproj25(a.x + spx, (a.y || 0) + spy, a.z + spz), fx = p[0] * W, fy = p[1] * H; let k = p[2] * W / o.ppu * DAYK25 * (a.lord ? 0.55 : 1); { const hp = (o.foot - (o.top || 0)) * k; if (hp > H * 0.3) k *= H * 0.3 / hp; } const s = 128 * k;
    // 1歩で進む距離は、画面に描いている体の高さに合わせる（大きく描かないのに歩幅だけ大きいと、足を動かさずに滑って見える）
    if (!a.lord && o.top != null) a.cyc = Math.min(1.9, Math.max(0.3, 0.55 * (o.foot - o.top) * k / Math.max(1, p[2] * W)));   // 大型も歩幅は上限まで（足の運びが遅すぎると滑って見える）   // 大きい子は部屋の高さの3割まで
    // 掘る子：横向きの「掘る」コマを使い、つるはしの先が岩のふちにちょうど当たる位置に立たせる
    let MI = null, mdir = 1, fx2 = fx;
    if (a.mode === "mine" && o.bip && a.look && a.rk) { const M = dmine25(a.sp, a.evo); if (M && M.ok) { MI = M; mdir = a.look[0] > a.x ? 1 : -1;
      const [cx, cz, hw, hz] = a.rk, q = (a.z - cz) / hz, w = hw * Math.sqrt(Math.max(0.05, 1 - q * q)), T = dproj25(cx - mdir * w * 1.22, 0, a.z);   /* 岩の山の絵は楕円より大きい：少し外から叩く（山にめりこんで見えた） */
      fx2 = T[0] * W - (M.hx - 64) * k * mdir; a.hitP = [fx2 + (M.hx - 64) * k * mdir, fy + (M.hy - o.foot - 1) * k]; } }
    const st = a.mode === "sleep" ? "sleep" : a.walking ? (o.bip ? "walk" : "hop") : (a.mode === "mine" || a.mode === "train" || a.mode === "slash" || a.mode === "lift") && o.bip ? "atk" : "idle";
    // 歩いている子：進む向き（手前・奥・横）の絵を使い、足の運びを進んだ距離に合わせる
    const cyc = a.cyc || 1.04 * sclOf24({ sp: a.sp, evo: a.evo }) * DAYK25;   // 1歩きの距離（0.8秒で進む分）
    let WK = null, wflip = null, RT = null; const wph = Math.floor((a.dist || 0) / Math.max(0.4, cyc) * 6) % 6;
    if (!a.lord && !DRT25.bad && o.ok) drtWarm25(a.sp, a.evo); const WS = a.lord ? null : dwalk25(a.sp, a.evo);   // 歩く絵は、歩き出す前から読んでおく
    if (!MI && a.walking && !a.lord && !DHOV25[a.sp]) { const sp2 = Math.hypot(a.vx || 0, a.vz || 0);
      /* 進む向きをなめらかにする（斜めの道で向きが小刻みに揺れないように） */
      if (sp2 > 0.15) { const h = Math.atan2(a.vx || 0, a.vz || 0); if (a.hd == null) a.hd = h; let dh = h - a.hd; dh -= Math.round(dh / (2 * Math.PI)) * 2 * Math.PI; a.hd += dh * Math.min(1, dt * 5); a.hd -= Math.round(a.hd / (2 * Math.PI)) * 2 * Math.PI; }
      const ph = a.hd ?? 0, q = Math.abs(ph) / (Math.PI / 12), sg = ph < 0;
      /* 向き：0＝手前へ、6＝横、12＝奥へ（左向きは左右反転）。少しの揺れでは変えない */
      if (typeof a.ai !== "number" || Math.abs(q - a.ai) > 0.75) a.ai = Math.round(q);
      if (a.wsg === undefined || (sg !== a.wsg && Math.abs(ph) > 0.2 && Math.PI - Math.abs(ph) > 0.2)) a.wsg = sg; const flip = a.ai > 0 && a.ai < 12 && a.wsg;
      if (!DRT25.bad) { RT = drt25(a.sp, a.evo, a.ai, wph); if (RT) wflip = flip; }
      else if (WS && WS.ok && WS.im.height >= WS.ch * 13) { RT = { im: WS.im, sx: wph * WS.cw, sy: a.ai * WS.ch, w: WS.cw, h: WS.ch, ox: WS.ox, oy: WS.oy + (WS.foot != null ? Math.round((o.foot - WS.foot) * WS.hs) : 0), fi: a.ai * 6 + wph, hs: WS.hs }; wflip = flip; } }
    const F = MI ? [0, 4, 1.1] : DFR25[st], fr = RT ? (RT.fi || 0) : WK ? a.wd * 6 + wph : F[0] + Math.floor(((now + a.ph) / F[2] * F[1]) % F[1]); const SRC = MI ? MI.im : RT ? RT.im : WK ? WK.im : o.im;
    const lum = dlum25(bg, p[0], p[1] - 0.04), br = Math.max(a.lord ? 0.8 : 0.42, Math.min(1.05, 0.3 + lum * 2.2));
    g.save(); { const sx = MI ? fx2 : fx, hop = a.walking && !o.bip && HOP25[kitOf24(a.sp)] ? HOP25[kitOf24(a.sp)][Math.floor((a.dist || 0) / 0.4 * 6) % 6] : 0, rx = Math.max(4, ((a.rr || 0.4) / 0.85) * p[2] * W * 0.85 * DAYK25) * (1 - hop * 0.5), ry = rx * 0.36, cy = fy - ry * 0.35;
      g.save(); g.translate(sx, cy); g.scale(1, ry / rx); const sg = g.createRadialGradient(0, 0, 0, 0, 0, rx); sg.addColorStop(0, `rgba(0,0,0,${(0.5 * (1 - hop * 0.6)).toFixed(2)})`); sg.addColorStop(0.55, `rgba(0,0,0,${(0.32 * (1 - hop * 0.6)).toFixed(2)})`); sg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); }
    const lc = dcol25(bg, p[0], p[1] - 0.02), lm = Math.max(lc[0], lc[1], lc[2], 1), lt = lc.map(v => Math.round(v / lm * 6) / 6);   // 光の色（明るさをのぞいた色み）
    const bq = Math.round(br * 20) / 20, tk = (SRC.src || SRC.id) + "|" + fr + "|" + bq + "|" + lt.join(","), TC = D3.tc || (D3.tc = new Map()); let T = TC.get(tk);
    if (!T) { if (TC.size > 600) TC.clear(); const HS = RT ? (RT.hs || 1) : (WK || MI ? 1 : (o.hs || 1)), N = Math.round(128 * HS); T = document.createElement("canvas"); T.width = T.height = N; const tg = T.getContext("2d"), put = () => RT ? (RT.w ? tg.drawImage(RT.im, RT.sx, RT.sy, RT.w, RT.h, RT.ox, RT.oy, RT.w, RT.h) : tg.drawImage(RT.im, RT.ox, RT.oy)) : tg.drawImage(SRC, fr * N, 0, N, N, 0, 0, N, N); put();
      tg.globalCompositeOperation = "multiply"; tg.fillStyle = `rgba(${Math.round(lt[0] * 255)},${Math.round(lt[1] * 255)},${Math.round(lt[2] * 255)},0.45)`; tg.fillRect(0, 0, T.width, T.height); tg.globalCompositeOperation = "destination-in"; put();
      if (bq < 0.99) { tg.globalCompositeOperation = "source-atop"; tg.fillStyle = `rgba(16,9,5,${(1 - bq).toFixed(2)})`; tg.fillRect(0, 0, T.width, T.height); }
      else if (bq > 1.01) { tg.globalCompositeOperation = "source-atop"; tg.fillStyle = `rgba(255,190,110,${((bq - 1) * 2).toFixed(2)})`; tg.fillRect(0, 0, T.width, T.height); } TC.set(tk, T); }
    g.translate(MI ? fx2 : fx, fy);
    // 足のない子・大型は、歩くとき左右に体をゆらして（よちよち）、一歩ごとに少し上下する：止まった絵が床を滑って見えないように
    if (a.walking && !MI) { const am = WAD25[kitOf24(a.sp)]; if (am) { const ph = (a.dist || 0) / Math.max(0.3, cyc) * Math.PI * 2; g.rotate(am * Math.sin(ph)); g.translate(0, -Math.abs(Math.sin(ph)) * s * 0.035); } }
    if (MI ? mdir < 0 : (WK || RT) ? wflip : a.face < 0) g.scale(-1, 1); g.drawImage(T, 0, 0, T.width, T.height, -s / 2, -(o.foot + 1) * k - (DHOV25[a.sp] ? s * (0.22 + 0.03 * Math.sin(now * 3 + (a.ph || 0) * 7)) : 0), s, s); g.restore();
    if (!MI) { const sx = fx; dhide25(g, OC, W, H, sx - s / 2 - 2, fy - (o.foot + 1) * k - 2, sx + s / 2 + 2, fy + s * 0.12, [a.x, a.y || 0, a.z], fy, p[2] * W); }
    // つるはしが当たったコマ：岩から石のかけらと結晶の光が飛ぶ
    if (MI && fr === 2 && a.hitP) { const ph = (((now + a.ph) / 1.1 * 4) % 1), [hx, hy] = a.hitP, u = Math.max(1, k * 1.6); g.save();
      g.globalAlpha = 1 - ph * 0.8; g.fillStyle = "rgba(255,245,200,0.9)"; g.beginPath(); g.arc(hx, hy, (2 + 5 * (1 - ph)) * u, 0, 7); g.fill();
      for (let j = 0; j < 5; j++) { const an = -2.6 + j * 0.55 + (a.ph * 7 % 1) * 0.3, dd = (4 + 10 * ph) * u, px = hx - mdir * Math.cos(an) * dd * 0.9 + mdir * 2 * u, py = hy + Math.sin(an) * dd * 0.8 + ph * ph * 10 * u;
        g.fillStyle = j % 2 ? "#8a7a68" : (j === 2 ? "#c9a8ff" : "#9fe4ff"); g.fillRect(px, py, 1.6 * u, 1.6 * u); } g.restore(); }
    // 稽古：打ちこんだ瞬間に火花、跳んだ子は着地で土ぼこり。寝ている子は Zz
    if ((a.mode === "slash" || a.mode === "lift") && a.look && !a.walking && o.bip) { const ph = ((now + a.ph) / 0.55 * 4) % 4; if (a.mode === "slash" && ph >= 2 && ph < 2.6) { const dx = a.look[0] - a.x, dz = a.look[1] - a.z, L = Math.hypot(dx, dz) || 1, hp = dproj25(a.x + dx / L * 1.0, 0.9, a.z + dz / L * 1.0), hx = hp[0] * W, hy = hp[1] * H, q = (ph - 2) / 0.6, u = Math.max(1, k * 1.4);
        g.save(); g.globalAlpha = 1 - q; g.strokeStyle = "rgba(255,240,200,.95)"; g.lineWidth = 1.4 * u; g.beginPath(); for (let j = 0; j < 5; j++) { const an = j * 1.256 + a.ph; g.moveTo(hx + Math.cos(an) * 2 * u, hy + Math.sin(an) * 2 * u); g.lineTo(hx + Math.cos(an) * (4 + 6 * q) * u, hy + Math.sin(an) * (4 + 6 * q) * u); } g.stroke(); g.restore(); } }
    if (a.mode === "spar" && a.spq != null && a.spq >= 0.3 && a.spq < 0.5) { const q = (a.spq - 0.3) / 0.2, u = Math.max(1, k * 1.4); g.save(); g.globalAlpha = 0.5 * (1 - q); g.fillStyle = "#b89a78"; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(fx + (j - 1.5) * (5 + 6 * q) * u, fy - q * 3 * u, (2 + 2 * q) * u, 0, 7); g.fill(); } g.restore(); }
    if (a.mode === "sleep" && !a.walking) { const u = Math.max(1, k * 1.2), ty = fy - (o.foot - (o.top != null ? o.top : 14)) * k * 0.6; g.save(); g.textAlign = "center"; g.fillStyle = "#d8e4ff"; for (let j = 0; j < 3; j++) { const q = ((now * 0.35 + j / 3 + (a.ph || 0)) % 1); g.globalAlpha = Math.sin(q * Math.PI) * 0.85; g.font = `bold ${Math.round((5 + 4 * q) * u)}px system-ui`; g.fillText(j % 2 ? "z" : "Z", fx + (4 + q * 10 + Math.sin(q * 6) * 2) * u, ty - q * 16 * u); } g.restore(); }
    // 名札：えらんだ部屋の子だけ、足もとに名前（どの子かわかるように）
    if (a.m && !a.lord && roomSel === i && a.m.nick) { const u = Math.max(1, k * 1.2); g.save(); g.font = `bold ${Math.round(8 * u)}px system-ui,sans-serif`; g.textAlign = "center"; const t = a.m.nick, tw = g.measureText(t).width; g.fillStyle = "rgba(10,8,6,.6)"; g.fillRect((MI ? fx2 : fx) - tw / 2 - 3, fy + 2 * u, tw + 6, 10 * u); g.fillStyle = "#e8f5d8"; g.fillText(t, MI ? fx2 : fx, fy + 10 * u); g.restore(); }
    // 頭の上のしるし
    a.sx = MI ? fx2 : fx; a.sy = fy - (o.foot - (o.top != null ? o.top : 14) + 3) * k;   // 頭のてっぺん
    if (a.task === "carry" || a.cargo) { const u = Math.max(3, s * 0.1), x = a.sx + (a.face < 0 ? -1 : 1) * s * 0.12, y = fy - s * 0.3; g.save(); dore25(g, x, y, u, (a.ph * 97 | 0) + 5, null); g.restore(); }
    let ic = ""; if (a.m) { if (restLeft7(S, a.m)) ic = "💤"; else if (S.hungry) ic = "😫"; }   // 仕事のアイコン（💎など）は、床に宝石が散らばって見えるので出さない
    if (ic) { g.save(); g.globalAlpha = 0.9; g.font = `${Math.round(10 * dpr)}px system-ui`; g.textAlign = "center"; g.fillText(ic, fx, a.sy); g.restore(); } });
  dpops25(g, i, R, now, dpr, W, H); }
// ---- 頭の上にふわっと出る文字（2Dの cPop を3Dの部屋へ回す） ----
D3.pops = {};
function dpops25(g, i, R, now, dpr, W, H){ const L = D3.pops[i]; if (!L || !L.length) return;
  D3.pops[i] = L.filter(p => now - p.t0 < p.ms);
  // 先に置き場所を決める：吹き出しを先に、ほかの文字は重ならないところまで上へ（多すぎたら小さい文字は出さない）
  const gp = [0, -9.4], pg = dproj25(gp[0], 2.75, gp[1]);
  const placed = [{ x0: 0, y0: 0, x1: 78 * dpr, y1: 30 * dpr }, { x0: pg[0] * W - 32 * dpr, y0: 0, x1: pg[0] * W + 32 * dpr, y1: pg[1] * H + 4 * dpr }], items = D3.pops[i].slice().sort((a, b) => (b.talk ? 1 : 0) - (a.talk ? 1 : 0) || a.t0 - b.t0);
  items.forEach(p => { if (p.hide) return; const q = (now - p.t0) / p.ms; p.al = q < 0.1 ? q / 0.1 : q > 0.86 ? (1 - q) / 0.14 : 1;
    let x, y; if (p.a && p.a.sx != null && R.acts.includes(p.a)) { x = p.a.sx; y = p.a.sy - 10 * dpr; } else { x = p.u * W; y = p.v * H; }
    y -= (p.talk ? 3 : 12) * dpr * q;
    if (p.talk) { g.font = `bold ${Math.round(10.5 * dpr)}px system-ui`; p.w = g.measureText(p.text).width + 12 * dpr; p.h = 18 * dpr; y -= 6 * dpr; }
    else { g.font = `900 ${Math.round(13 * dpr)}px system-ui`; p.w = g.measureText(p.text).width + 4 * dpr; p.h = 15 * dpr; }
    x = Math.max(p.w / 2 + 2, Math.min(W - p.w / 2 - 2, x)); y = Math.max(p.h / 2 + 2, y);
    const hit = (x, y) => placed.find(b => x - p.w / 2 < b.x1 && x + p.w / 2 > b.x0 && y - p.h / 2 < b.y1 && y + p.h / 2 > b.y0);
    { const x0 = x, y0 = y; for (const [ddx, ddy] of [[0, 0], [0, -p.h - 2], [p.w * 0.6, 0], [-p.w * 0.6, 0], [p.w * 0.6, -p.h - 2], [-p.w * 0.6, -p.h - 2]]) { x = x0 + ddx; y = y0 + ddy; if (!hit(x, y)) break; } }   // 言った子のそばから離さない（置けなければ出さない）
    if (hit(x, y)) { p.hide = true; return; } p.x = x; p.y = y; placed.push({ x0: x - p.w / 2, y0: y - p.h / 2, x1: x + p.w / 2, y1: y + p.h / 2 }); });
  items.forEach(p => { if (p.hide) return; const x = p.x, y = p.y; g.save(); g.globalAlpha = Math.max(0, p.al); g.textAlign = "center"; g.textBaseline = "middle";
    if (p.talk) { const tw = p.w, th = p.h; g.font = `bold ${Math.round(10.5 * dpr)}px system-ui`;
      g.fillStyle = "rgba(255,250,238,0.95)"; g.strokeStyle = "rgba(40,24,12,0.9)"; g.lineWidth = 1.5 * dpr; g.beginPath(); if (g.roundRect) g.roundRect(x - tw / 2, y - th / 2, tw, th, 7 * dpr); else g.rect(x - tw / 2, y - th / 2, tw, th); g.fill(); g.stroke();
      const ax = p.a && p.a.sx != null ? Math.max(x - tw / 2 + 8 * dpr, Math.min(x + tw / 2 - 8 * dpr, p.a.sx)) : x;
      g.beginPath(); g.moveTo(ax - 4 * dpr, y + th / 2 - 1); g.lineTo(ax, y + th / 2 + 5 * dpr); g.lineTo(ax + 4 * dpr, y + th / 2 - 1); g.fill(); g.fillStyle = "#2a1a0e"; g.fillText(p.text, x, y + 0.5 * dpr); }
    else { g.font = `900 ${Math.round(13 * dpr)}px system-ui`; g.lineWidth = 3 * dpr; g.strokeStyle = "rgba(20,10,4,0.85)"; g.strokeText(p.text, x, y);
      g.fillStyle = /gem/.test(p.cls) ? "#8ff0ff" : /hitp/.test(p.cls) ? "#ffd27a" : /love/.test(p.cls) ? "#ff9ad0" : "#fff"; g.fillText(p.text, x, y); }
    g.restore(); }); }
cPop = (prev => function (f, x, y, text, cls = "", ms = 1100){
  try { if (day3dOn25 && !N && view === "day" && document.querySelector(".d3stack")) {
    let ri = -1; S.path.forEach((r, i) => { if (ri >= 0) return; const o = hallOf(i); if (!o || o.M.f !== f) return; const h = o.h; if (x >= h.x0 - 0.6 && x <= h.x1 + 0.6 && y >= h.y0 - 2.2 && y <= h.y1 + 0.6) ri = i; });
    if (ri >= 0 && D3.act[ri]) { const R = D3.act[ri], o = hallOf(ri).h; let best = null, bd = 1.9;
      R.acts.forEach(a => { if (!a.m) return; const w = CV.wander && CV.wander[a.m.id]; if (!w) return; const d = Math.hypot(w.x - x, w.y - (y + 1.1)); if (d < bd) { bd = d; best = a; } });
      const L = D3.pops[ri] || (D3.pops[ri] = []), t0 = performance.now() / 1000, talk = /talk/.test(cls);
      if (!best) return prev.apply(this, arguments);   // だれのものか分からない文字・アイコンは3Dの部屋に出さない（壁の上に浮くので）   // 話している子が見つからない吹き出しは出さない
      if (!L.some(p => p.text === text && (p.a === best || (!talk && text.length <= 2)) && t0 - p.t0 < 1.0) && L.length < 4) {
        const lift = best ? L.filter(p => p.a === best && t0 - p.t0 < p.ms).length : 0;
        L.push({ a: best, u: 0.15 + 0.7 * Math.max(0, Math.min(1, (x - o.x0) / Math.max(1, o.x1 - o.x0))), v: 0.5, text, cls, talk, lift, t0, ms: Math.min(talk ? 2.6 : 1.4, ms / 1000) }); } } } } catch (e) {}
  return prev.apply(this, arguments); })(cPop);
// ---- 部屋と部屋をつなぐトンネル（小さな絵を毎コマ描く。たいまつがゆらぐ） ----
function dtun25(cv, seed, now){ const Wc = cv.parentNode.clientWidth || 370, Hc = Math.round(cv.clientHeight || 70); if (cv.height !== Hc || cv.width !== Math.round(Wc)) { cv.height = Hc; cv.width = Math.round(Wc); if (D3.tunB) delete D3.tunB[seed]; }
  const g = cv.getContext("2d"), W = cv.width, H = cv.height; let s = seed * 9301 + 49297; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const B = D3.tunB || (D3.tunB = {}); let base = B[seed];
  if (!base) { base = B[seed] = document.createElement("canvas"); base.width = W; base.height = H; const b = base.getContext("2d"), P = (x, y, c) => { b.fillStyle = c; b.fillRect(x, y, 1, 1); };
    const gp = (() => { try { return [0, -9.4]; } catch (e) { return [0, -9.4]; } })(), pg = dproj25(gp[0], 2.75, gp[1]);
    const yT = 4, yG = Math.round(H - 40 - 0.11 * Wc + pg[1] * Wc / 2) + 1, xG = pg[0] * W, xT = xG;   // 上の部屋の床の穴／下の部屋の門の上
    const tt = y => Math.max(0, Math.min(1, (y - yT) / (yG - yT)));
    const cx = y => xT + (xG - xT) * tt(y) + Math.sin(tt(y) * Math.PI) * Math.sin(seed * 1.7) * 7, hw = y => 9.5 + Math.sin(y * 0.35 + seed) * 1.0;
    const wob = Array.from({ length: H }, () => R()); for (let k = 0; k < 3; k++) for (let y = 1; y < H - 1; y++) wob[y] = (wob[y - 1] + wob[y] + wob[y + 1]) / 3;
    const rw = y => 18 + Math.sin(tt(y) * Math.PI) * 22 + (wob[y] - 0.5) * 14;
    // 岩（はしは透かして、部屋の絵になじませる）
    for (let y = yT - 6; y < yG + 3; y++) { const c = cx(y), w = rw(y), ev = y < yT ? (yT - y) / 6 : y > yG - 4 ? (y - yG + 4) / 7 : 0;
      for (let x = Math.floor(c - w); x <= Math.ceil(c + w); x++) { const e = Math.abs(x - c) / w, al = (e < 0.65 ? 1 : Math.max(0, (1 - e) / 0.35)) * Math.max(0, 1 - ev), st = 0.5 + 0.5 * Math.sin(y * 0.55 + x * 0.08 + Math.sin(x * 0.2) * 1.5), n = R() * 0.35 + st * 0.65;
        if (al <= 0) continue; const v = 22 + n * 22 - e * 8; P(x, y, `rgba(${(v * 1.25) | 0},${v | 0},${(v * 0.78) | 0},${al.toFixed(2)})`); if (R() < 0.04 && e < 0.8) P(x, y, `rgba(90,74,58,${al.toFixed(2)})`); } }
    for (let k = 0; k < 36; k++) { const y = yT + Math.floor(R() * (yG - yT)), c = cx(y), sd = R() < 0.5 ? -1 : 1, x = Math.round(c + sd * (hw(y) + 3 + R() * 12)); P(x, y, "#4e3f30"); P(x + 1, y, "#3c3026"); P(x, y + 1, "#120d0a"); P(x + 1, y + 1, "#120d0a"); }
    // 通路（入口と出口は明るく、まん中は暗い）・石の段
    for (let y = yT; y < yG; y++) { const c = cx(y), w = hw(y), lit = Math.abs(tt(y) - 0.5) * 2;
      for (let x = Math.floor(c - w); x <= Math.ceil(c + w); x++) { const e = Math.abs(x - c) / w; const v = 0.3 + 0.7 * lit * lit; const r0 = 58 + 56 * v - 25 * e, g0 = 42 + 40 * v - 18 * e, b0 = 28 + 24 * v - 12 * e; P(x, y, `rgb(${r0 | 0},${g0 | 0},${b0 | 0})`); }
      if ((y - yT) % 5 === 1) for (let x = Math.floor(c - w) + 1; x < Math.ceil(c + w); x++) P(x, y, `rgba(160,128,90,${0.15 + 0.3 * lit})`);
      if ((y - yT) % 5 === 2) for (let x = Math.floor(c - w) + 1; x < Math.ceil(c + w); x++) P(x, y, "rgba(10,7,5,0.35)");
      P(Math.floor(c - w) - 1, y, "#0e0b08"); P(Math.ceil(c + w) + 1, y, "#0e0b08"); }
    for (let k = 0; k < 14; k++) { const y = yT + 3 + Math.floor(R() * (yG - yT - 6)), c = cx(y), x = Math.round(c + (R() < 0.5 ? -1 : 1) * (hw(y) - 1)); P(x, y, "#7a6650"); P(x, y + 1, "#2a2018"); }
    // 上の入口：床のふちに開いた穴と、ふちの石
    { const c = cx(yT), w = hw(yT) + 3; for (let x = Math.floor(c - w); x <= Math.ceil(c + w); x++) { const e = (x - c) / w, dy = Math.round(Math.sqrt(Math.max(0, 1 - e * e)) * 3); for (let d = 0; d <= dy; d++) P(x, yT - d, d === dy ? (x % 3 ? "#6e5c48" : "#4a3c30") : "#0b0806"); P(x, yT - dy - 1, "rgba(0,0,0,0.45)"); } }
    // 木の枠
    [0.34, 0.66].forEach(f => { const y = Math.round(yT + (yG - yT) * f), c = cx(y), w = hw(y) + 1.5, L = Math.floor(c - w), Rr = Math.ceil(c + w);
      for (let x = L - 1; x <= Rr + 1; x++) { P(x, y - 2, "#b07a44"); P(x, y - 1, "#8a5a32"); P(x, y, "#6b4526"); P(x, y + 1, "#4a2f18"); P(x, y + 2, "rgba(10,6,3,0.6)"); if ((x + seed) % 7 === 0) P(x, y, "#5a3a20"); }
      for (let d = -2; d <= 8; d++) { [L - 1, L, Rr, Rr + 1].forEach((xx, j) => P(xx, y + d, d < -1 ? "#b07a44" : j === 0 || j === 3 ? "#5a3a20" : "#8a5a32")); P(L - 2, y + d, "#21160c"); P(Rr + 2, y + d, "#21160c"); }
      [L - 1, L, Rr, Rr + 1].forEach(xx => P(xx, y + 9, "#140d07")); });
    // 下の出口：石を組んだアーチ（その下に部屋の門が来る）
    { const c = cx(yG), r = hw(yG) + 6; for (let y = Math.round(yG - r * 0.55); y <= yG; y++) for (let x = Math.round(c - r + 2); x <= Math.round(c + r - 2); x++) { const ex = (x - c) / (r - 2), ey = (yG - y) / (r * 0.55 - 1); if (ex * ex + ey * ey < 1) P(x, y, `rgba(8,6,4,${(0.85 - 0.5 * (1 - ey)).toFixed(2)})`); }
    }
    // 出口の向こうからの部屋の灯り
    { const c = cx(yG), q = b.createRadialGradient(c, yG + 2, 1, c, yG + 2, 16); q.addColorStop(0, "rgba(255,180,100,0.28)"); q.addColorStop(1, "rgba(255,170,90,0)"); b.globalCompositeOperation = "lighter"; b.fillStyle = q; b.fillRect(0, 0, W, H); b.globalCompositeOperation = "source-over"; }
    base.ty = Math.round(yT + (yG - yT) * 0.5); base.ts = R() < 0.5; base.tx = Math.round(cx(base.ty) + (base.ts ? -1 : 1) * (hw(base.ty) + 4)); }
  g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0);
  // たいまつ（壁にかけて、ゆらぐ灯り）
  const fk = 0.75 + 0.25 * Math.sin(now * 11 + seed) * Math.sin(now * 6.7 + seed * 2), x = base.tx, y = base.ty;
  const rg = g.createRadialGradient(x + 0.5, y, 0, x + 0.5, y, 22 * (0.9 + 0.2 * fk)); rg.addColorStop(0, `rgba(255,170,70,${0.55 * fk})`); rg.addColorStop(1, "rgba(255,140,50,0)");
  g.globalCompositeOperation = "lighter"; g.fillStyle = rg; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
  g.fillStyle = "#2a1a0c"; g.fillRect(x - 1, y + 2, 3, 1); g.fillStyle = "#5a3a1e"; g.fillRect(x, y + 1, 1, 6); g.fillStyle = "#ff9a3a"; g.fillRect(x - 1, y - 2, 3, 3); g.fillStyle = "#ffd36a"; g.fillRect(x, y - 3, 1, 3);
  g.fillStyle = fk > 0.8 ? "#fff6c8" : "#ffc04a"; g.fillRect(x, y - 4 - (fk > 0.9 ? 1 : 0), 1, 2); if (fk > 0.85) { g.fillStyle = "rgba(255,140,50,0.9)"; g.fillRect(x + (now * 3 % 2 > 1 ? 2 : -2), y - 5, 1, 1); } }
// ---- 並べる ----
function dstack25(){
  const host = document.getElementById("cavehost"); if (!host || !CV.el || caveFloor < 0) return;
  let st = host.querySelector(".d3stack"); if (!st) { st = document.createElement("div"); st.className = "d3stack"; host.appendChild(st); }
  const L = lordIdx(S), sig = CV.sig + "|" + S.path.map((r, i) => r.kind + roomTitle(S, i) + (typeof used31 === "function" ? used31(S, i) + "/" + lim31(S, i).tot : "")).join(",") + "|" + roomSel;
  if (st.dataset.sig !== sig) { st.dataset.sig = sig; let h = "", lastF = -1;
    S.path.forEach((r, i) => { if (r.kind === "dead") return; const f = r.f || 0;
      if (f !== lastF) { if (lastF >= 0 || f > 0) h += `<div class="d3floor">▼ B${f + 1}　${THEME7[(S.floors[f] || {}).theme] ? THEME7[S.floors[f].theme].name : ""}</div>`; if (lastF >= 0) h += `<div class="d3tun"><canvas width="370" height="70" data-s="${i}"></canvas></div>`; lastF = f; }
      else h += `<div class="d3tun"><canvas width="370" height="70" data-s="${i}"></canvas></div>`;
      const name = r.kind === "lord" ? "👑 主の間" : esc(roomTitle(S, i));
      h += `<div class="chall d3card${roomSel === i ? " sel" : ""}" data-room="${i}" data-th="${(S.floors[f] || {}).theme || "soil"}"><img class="d3bg" alt=""><div class="d3edge"></div><canvas></canvas><span class="cname">${name}${typeof COST_ON31 !== "undefined" && COST_ON31 ? `<small class="c31n">${costLab31(S, i)}</small>` : ""}</span><button class="o26go" data-room="${i}">🔄 回して見る</button></div>`; });
    st.innerHTML = h; }
  // 階のボタン（B1・B2…）を押したら、その階の部屋のところへ動かす
  if (D3.fl25 === undefined) D3.fl25 = caveFloor; if (D3.fl25 !== caveFloor) { D3.fl25 = caveFloor; const tgt = caveFloor > 0 ? st.querySelectorAll(".d3floor")[caveFloor - 1] : st.firstElementChild; if (tgt) setTimeout(() => { try { tgt.scrollIntoView({ block: "start" }); } catch (e) {} }, 30); }
  CV.el.style.display = "none"; }
function dloop25(t){ D3.raf = 0; if (!day3dOn25 || N || view !== "day") return; D3.raf = requestAnimationFrame(dloop25);
  if (t - (D3.lastT || 0) < 40) return; D3.lastT = t;   // 1秒に24回まで（スマホで重くならないように）
  const now = t / 1000, dt = Math.min(0.1, now - (D3.last || now)); D3.last = now; const vh = window.innerHeight;
  D3.skipTun = t - (D3.tunT || 0) < 90; if (!D3.skipTun) D3.tunT = t;
  if (!D3.skipTun) document.querySelectorAll(".d3stack .d3tun canvas").forEach(c => { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; try { dtun25(c, +c.dataset.s, now); } catch (e) {} });
  document.querySelectorAll(".d3stack .d3card").forEach(c => { const r = c.getBoundingClientRect(); if (r.bottom < -40 || r.top > vh + 40) return; try { dcard25(c, +c.dataset.room, now, dt); } catch (e) {} }); }
caveMount = (prev => function (){ const v = prev.apply(this, arguments);
  try { if (day3dOn25 && !N && caveFloor >= 0) { dstack25(); if (!D3.raf) D3.raf = requestAnimationFrame(dloop25); }
    else { const st = document.querySelector(".d3stack"); if (st) st.remove(); if (CV.el) CV.el.style.display = ""; } } catch (e) { console.error(e); } return v; })(caveMount);
// 部屋を選んだときの枠
caveMarks = (prev => function (){ const v = prev.apply(this, arguments); try { document.querySelectorAll(".d3stack .d3card").forEach(e => e.classList.toggle("sel", roomSel === +e.dataset.room)); } catch (e) {} return v; })(caveMarks);
// 切りかえボタン
caveShell = (prev => function (){ let h = prev.apply(this, arguments); if (N || caveFloor < 0) return h; try { h = h.replace('<div class="ctabs">', `<button class="d3t${day3dOn25 ? " on" : ""}" data-a="day3dt">${day3dOn25 ? "2Dへ" : "3Dへ"}</button><div class="ctabs">`); } catch (e) {} return h; })(caveShell);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="day3dt"]'); if (!b) return; ev.stopPropagation(); day3dOn25 = !day3dOn25; try { localStorage.setItem("day3d25", day3dOn25 ? "1" : "0"); } catch (e) {} render(); }, true);

// のぞく機能は、昼の画面が3Dになったので使わない（ボタンを消し、部屋を2回押しても開かない）
peekOpen24 = function (){};
// チュートリアル：3D表示中は 2Dの「.cave」が隠れているので、代わりに3Dの部屋の並びを指す
tutEls = (prev => function (st){ const a = prev(st); if (a.length || !st || !st.sel || !/\.cave\b/.test(st.sel)) return a;
  const s = st.sel.replace(/\.cave\b/g, ".d3stack .d3card"); const b = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); return b.length ? b.slice(0, 1) : [...document.querySelectorAll(".d3stack")]; })(tutEls);

// 画面が切りかわった直後（夜→昼など）の0.5秒は、ボタンを押しても効かない（前の画面のつもりの押し間違いを防ぐ）
{ let lv = null, lt = 0; const _r = render; render = function (){ const v = _r.apply(this, arguments); try { const k = view + "|" + !!N + "|" + (modal ? 1 : 0); if (k !== lv) { lv = k; lt = Date.now(); } } catch (e) {} return v; };
  document.addEventListener("click", ev => { if (Date.now() - lt < 450 && ev.target.closest && ev.target.closest("button,[data-a]") && !ev.target.closest(".tutov")) { ev.stopPropagation(); ev.preventDefault(); } }, true); }
