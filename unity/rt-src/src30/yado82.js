/* ================= yado82：宿舎・雑兵・名付け・維持費（本人 12/5 夜に決定。設計ページ shinryaku.html「12/5 決定：雑兵と名前つき」） =================
   ・手に入る子はみんな雑兵（表示は「ゴブリンA・B」）。気に入った子に「名付け」すると名前つきになる
   ・名付けの枠：3＋魂の刻印「名付けの枠」（1段ごとに+1）
   ・名付けを外すと Lv5 に戻る（Lv5未満は Lv1）。2段目の進化は消える
   ・進化：名前つき Lv5・Lv10、雑兵 Lv5・Lv15
   ・雑兵は夜に倒れると死ぬ（戻らない）。名前つきは死なず、次の襲撃が終わるまで休む。寝床は休みを1日2日ずつ縮める
   ・配合：親のどちらかが名前つきなら、子は名前つき
   ・宿舎：店で建てる。★1=600DP（店の値段×6）。同じ種族の2個目は2倍、3個目は4倍。強化 Lv2=850・Lv3=2000（★で倍率）
     Lv1=3日に1匹（N70 R25 SR5）、Lv2=2日に1匹（店と同じ N48 R30 SR15 SSR7）、Lv3=毎日（N35 R30 SR25 SSR10）。その宿舎の子が3匹いたら止まる
   ・維持費：全員が毎日払う。1日＝コスト、大食い×1.5、少食×0.5（切り上げ・最低1）。主の側（魔王）は0
   スイッチ：YADO_ON82。セーブを公式版と共有しているので、既定は切。?yado=1 で入る（?yado=0 で切）。一度入れたセーブは S.y82 が立つ */
/* YADO_ON82 は src30/yado00.js（スクリプトの一番はじめ）で決める */
const Y82 = {
  base: 3, cap: 3, iv: [3, 2, 1], up: [850, 2000],
  odds: [[70, 25, 5, 0], [48, 30, 15, 7], [35, 30, 25, 10]],
  big: /orc|ogre|berserker|wolf|jackal|troll|chimera|dragon/, small: /slime|ghost|wraith|spore|skeleton|skel|bone|golem|gargoyle|stone/
};
/* 検査用：?y82d=0 で雑兵が死なない（前の休み）・?y82u=0 で維持費なし */
/* 検査用：雑兵の死に方（12/6 夜、本人に出した3案を試すため）。?y82m=half（倒れた雑兵の半分は重傷で戻る）・win（主が守りきった夜は全員戻る）・cheap（宿舎の値段が半分）。既定は all（全員死ぬ） */
const Y82M = (() => { try { const q = /[?&]y82m=(\w+)/.exec(location.search); return q ? q[1] : (window.__y82m || "all"); } catch (e) { return "all"; } })();
const Y82X = { d: !/[?&]y82d=0/.test(location.search), u: /[?&]y82u=1/.test(location.search) };   /* u：別建てのDP維持費。12/6 未明、今の「食費」（logic16）と二重だったので既定で切った */
const y82on = () => YADO_ON82 && typeof S !== "undefined" && S && S.mons;
const isLord82 = m => m && m.sp === "maou";
const named82 = m => !!(m && (m.nm82 || isLord82(m)));
function slots82(S0) { let b = 0; try { b = bookLv8(S0, "name82") || 0; } catch (e) {} return Y82.base + b; }
const usedSlots82 = S0 => S0.mons.filter(m => m.nm82 && !isLord82(m)).length;
/* 維持費＝今の食費（2＋Lv×0.35＋格×3）に、大食い×1.5・少食×0.5。控えも半額にしない（本人「控えとか関係なく全キャラ」） */
const eatK82 = m => { const s = m.sp || ""; return Y82.big.test(s) ? 1.5 : Y82.small.test(s) ? 0.5 : 1; };
food16 = (prev => function (S0) { if (!YADO_ON82 || !S0 || !S0.y82) return prev.apply(this, arguments); const raw = S0.mons.reduce((a, m) => a + (isLord82(m) ? 0 : FOOD16(m) * eatK82(m)), 0), c = (S0.contract && S0.contract.lv) || 1; return Math.round(raw * (1 - foodCut16(S0)) * (1 + 0.3 * (c - 1))); })(food16);
function upk82old(m) { if (isLord82(m)) return 0; const c = typeof cost31 === "function" ? cost31(m) : 2, s = m.sp || ""; const k = Y82.big.test(s) ? 1.5 : Y82.small.test(s) ? 0.5 : 1; return Math.max(1, Math.ceil(c * k)); }
const upk82 = m => isLord82(m) ? 0 : Math.max(1, Math.round(FOOD16(m) * eatK82(m)));
const upkAll82 = S0 => S0.mons.reduce((a, m) => a + upk82(m), 0);
const upkOld82 = S0 => S0.mons.reduce((a, m) => a + upk82old(m), 0);
function baseName82(sp) { try { return MON[sp].forms[0][0]; } catch (e) { return sp; } }
function gruntNick82(S0, m) { const b = baseName82(m.sp), used = new Set(S0.mons.filter(o => o !== m).map(o => o.nick)), L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let k = 0; k < 9; k++) for (let i = 0; i < L.length; i++) { const n = b + L[i] + (k ? k + 1 : ""); if (!used.has(n)) return n; } return b; }
function toGrunt82(S0, m) { if (!m || isLord82(m)) return; if (m.nm82 || m.nk82 == null) m.nk82 = m.nk82 || m.nick; delete m.nm82; m.nick = gruntNick82(S0, m); }
function toNamed82(S0, m) { if (!m) return; m.nm82 = 1; if (m.nk82) { const used = new Set(S0.mons.filter(o => o !== m).map(o => o.nick)); m.nick = used.has(m.nk82) && typeof name30 === "function" ? name30(m.sp, used) : m.nk82; } else if (typeof name30 === "function") m.nick = name30(m.sp, new Set(S0.mons.map(o => o.nick))); }
/* 雑兵の進化は Lv15 で2段目。どこから進化が決まっても、ここで正す */
function fixEvo82(m) { if (!m || named82(m)) return; if ((m.evos || 0) >= 2 && m.lv < 15) m.evos = 1; }
/* はじめて入れたセーブ：Lv の高い順に枠の数だけ名前つき、残りは雑兵 */
function migrate82(S0) { if (!YADO_ON82 || !S0 || !S0.mons || S0.y82) return; S0.y82 = 1; S0.dorms82 = S0.dorms82 || [];
  const L = S0.mons.filter(m => !isLord82(m)).sort((a, b) => b.lv - a.lv || a.id - b.id), n = slots82(S0);
  L.forEach((m, i) => { if (i < n) m.nm82 = 1; else toGrunt82(S0, m); fixEvo82(m); }); }

/* ---- 魂の刻印「名付けの枠」 ---- */
if (YADO_ON82) { try { BOOK8.name82 = { name: "名付けの枠", icon: "📛", base: 10, max: 5, grp: "d", text: lv => `名前つきにできる子 ${Y82.base + lv}体` }; BOOK8_IDS.push("name82"); } catch (e) {} }

/* ---- 新しく来た子は雑兵 ---- */
newMon5 = (prev => function () { const m = prev.apply(this, arguments); try { if (YADO_ON82 && m && !isLord82(m) && typeof S !== "undefined" && S && S.mons && S.y82) { m.nk82 = m.nick; m.nick = gruntNick82(S, m); } } catch (e) {} return m; })(newMon5);
/* ---- 進化：雑兵は2段目が Lv15 ---- */
gainXp9 = (prev => function (S0, m, xp, rep) { if (!YADO_ON82 || !m || named82(m)) return prev.apply(this, arguments); const keep = EVO_LV5[1]; EVO_LV5[1] = 15; try { return prev.apply(this, arguments); } finally { EVO_LV5[1] = keep; } })(gainXp9);
/* ---- 配合：親のどちらかが名前つきなら子も名前つき ---- */
breed5 = (prev => function (S0, a, b) { const A = S0 && S0.mons.find(m => m.id === a), B = S0 && S0.mons.find(m => m.id === b), nm = !!((A && A.nm82) || (B && B.nm82)); const r = prev.apply(this, arguments);
  try { if (YADO_ON82 && S0.y82 && r && r.m) { if (nm) toNamed82(S0, r.m); else if (r.m.nm82) toGrunt82(S0, r.m); fixEvo82(r.m); } } catch (e) {} return r; })(breed5);

/* ---- 宿舎 ---- */
const dormBase82 = sp => (SHOP_PRICE[(MON[sp] && MON[sp].star) || 1] || 100) * (Y82M === "cheap" ? 3 : 6);
const dormN82 = (S0, sp) => (S0.dorms82 || []).filter(d => d.sp === sp).length;
/* 12/7 本人「一個目の宿舎はチュートリアルもかねてただでいい」：その周回で1つ目の宿舎はタダ（S.dFree82 が立つまで） */
const free82 = S0 => !S0.dFree82 && !(S0.dorms82 || []).length;
const dormPrice82 = (S0, sp) => free82(S0) ? 0 : dormBase82(sp) * Math.pow(2, dormN82(S0, sp));
const dormUpPrice82 = d => d.lv >= 3 ? null : Math.round(Y82.up[d.lv - 1] * dormBase82(d.sp) / 600 / 10) * 10;
const dormAlive82 = (S0, d) => S0.mons.filter(m => m.dorm82 === d.id).length;
function rollRar82(lv, rnd) { const o = Y82.odds[lv - 1], x = rnd() * 100; return x < o[3] ? "SSR" : x < o[3] + o[2] ? "SR" : x < o[3] + o[2] + o[1] ? "R" : "N"; }
function buyDorm82(S0, sp) { const p = dormPrice82(S0, sp); if (S0.dp < p) return false; S0.dp -= p; S0.dFree82 = 1; S0.dorms82 = S0.dorms82 || []; S0.dormId82 = (S0.dormId82 || 0) + 1; S0.dorms82.push({ id: S0.dormId82, sp, lv: 1, t: 0 }); return true; }
function upDorm82(S0, id) { const d = (S0.dorms82 || []).find(x => x.id === id); if (!d) return false; const p = dormUpPrice82(d); if (p == null || S0.dp < p) return false; S0.dp -= p; d.lv++; return true; }
function spawn82(S0, d, rnd = Math.random) { const L = S0.mons.filter(m => m.home != null), avg = L.length ? L.reduce((a, m) => a + m.lv, 0) / L.length : 1, lv = Math.max(1, Math.round(avg * 0.6));
  const m = newMon5(d.sp, lv); m.rar19 = rollRar82(d.lv, rnd); if (rnd() < (typeof SHINY_P19 !== "undefined" ? SHINY_P19 : 0.01) && typeof makeShiny19 === "function") makeShiny19(m);   /* 12/12 全部1% */
  if (typeof EVO_LV5 !== "undefined") m.evos = lv >= 15 ? 2 : lv >= EVO_LV5[0] ? 1 : 0; m.home = null; m.dorm82 = d.id; S0.mons.push(m); return m; }
function dormDay82(S0, rnd = Math.random) { const born = []; (S0.dorms82 || []).forEach(d => { d.t = (d.t || 0) + 1; const iv = Y82.iv[d.lv - 1]; if (d.t < iv) return; if (dormAlive82(S0, d) >= Y82.cap) { d.t = iv; return; } d.t = 0; born.push(spawn82(S0, d, rnd)); }); return born; }

/* ---- 毎日：宿舎が湧く・維持費・休み ---- */
dayJobs9 = (prev => function (S0, rep) { const r = prev.apply(this, arguments); try { if (!YADO_ON82 || !S0 || !S0.mons || S0.sim23) return r; migrate82(S0);
    S0.mons.forEach(m => { if (m.rest82 > 0) { const R = S0.path[m.home], bed = m.home == null || (R && (R.fac === "bed" || (R.facs || []).includes("bed")));   /* 12/12 本人「寝床は普通に控えにしよう」：控えで休むと倍の速さ */ m.rest82 = Math.max(0, m.rest82 - (bed ? 2 : 1)); m.rest = m.rest82 > 0 ? 1 : 0; } fixEvo82(m); });
    const born = dormDay82(S0), up = upkOld82(S0); if (Y82X.u) S0.dp = Math.max(0, S0.dp - up); else S0.y82up = 0; S0.y82up = up; S0.y82upT = (S0.y82upT || 0) + up;
    if (rep) { rep.born82 = born.map(m => m.nick); rep.up82 = up; }
    if (free82(S0) && !S0.dHint82 && typeof toast === "function" && !window.__nolog19) { S0.dHint82 = 1; const iv = setInterval(() => { try { if ((typeof N !== "undefined" && N) || (typeof stage !== "undefined" && stage) || modal) return; clearInterval(iv); toast("🏠 店の「宿舎」で、1つ目はタダで建てられる。建てるとその種族が何日かに1匹わく"); } catch (e) { clearInterval(iv); } }, 900); }   /* 12/12 襲撃の夜の最中に出ていた → 昼の画面に戻ってから */
    if (born.length && typeof toast === "function" && !window.__nolog19) setTimeout(() => { try { toast(`🏠 宿舎で ${born.map(m => m.nick + "（" + (m.rar19 || "N") + "）").join("・")} が生まれた`); } catch (e) {} }, 400);
  } catch (e) { console.error(e); } return r; })(dayJobs9);

/* ---- 夜：雑兵は死ぬ・名前つきは次の襲撃が終わるまで休む ---- */
function nightEnd82(S0, N0, R0) { if (!YADO_ON82 || !S0 || !S0.y82 || !N0 || !N0.mons) return []; const dead = [];
  const nx = typeof nextRaid9 === "function" ? (RAID_DAYS9.find(d => d > S0.day) || S0.day + 3) : S0.day + 3;
  N0.mons.forEach(bm => { const m = bm.ref; if (!bm.down || bm._h30 || !m || isLord82(m)) return;   /* _h30：夜の3Dで「その場にいなかった」だけの子（倒れていない） */ const spare = Y82M === "half" ? Math.random() < 0.5 : Y82M === "win" ? !(R0 && R0.lordDown) : false; if (m.nm82 || spare) { m.rest82 = nx - S0.day + 1; m.rest = 1; } else if (Y82X.d) dead.push(m); });
  dead.forEach(m => { try { if (typeof unequip19 === "function" && m.eq19) unequip19(S0, m.id); } catch (e) {} try { release5(S0, m.id); } catch (e) { S0.mons = S0.mons.filter(o => o !== m); } });
  S0.y82dead = (S0.y82dead || 0) + dead.length; S0.y82lastDead = dead.map(m => m.nick);
  if (dead.length && typeof toast === "function" && !window.__nolog19) setTimeout(() => { try { toast(`💀 ${dead.map(m => m.nick).join("・")} は戻らなかった`); } catch (e) {} }, 1200);
  return dead; }
endRaid9 = (prev => function (S0, N0) { const keep = YADO_ON82 && N0 && N0.mons ? N0.mons.map(bm => ({ bm, down: bm.down })) : null; const r = prev.apply(this, arguments);
  try { if (keep) { keep.forEach(o => { o.bm.down = o.down; }); const d = nightEnd82(S0, N0, r); if (r) r.dead82 = d.map(m => m.nick); } } catch (e) { console.error(e); } return r; })(endRaid9);
endScout9 = (prev => function (S0, N0) { const keep = YADO_ON82 && N0 && N0.mons ? N0.mons.map(bm => ({ bm, down: bm.down })) : null; const r = prev.apply(this, arguments);
  try { if (keep) { keep.forEach(o => { o.bm.down = o.down; }); nightEnd82(S0, N0); } } catch (e) { console.error(e); } return r; })(endScout9);

/* ---- 読みこみ：入れた最初に一度だけ振り分け ---- */
applySave = (prev => function () { const r = prev.apply(this, arguments); try { if (YADO_ON82 && S && S.mons) migrate82(S); } catch (e) {} return r; })(applySave);
newRun9 = (prev => function () { const S0 = prev.apply(this, arguments); try { if (YADO_ON82 && S0 && S0.mons) { S0.y82 = 0; migrate82(S0); } } catch (e) {} return S0; })(newRun9);

/* ---- 名付ける・外す ---- */
function nameOn82(id) { const m = S.mons.find(o => o.id === id); if (!m || m.nm82) return; if (usedSlots82(S) >= slots82(S)) { toast(`名付けの枠がいっぱい（${slots82(S)}）。魂の刻印「名付けの枠」で増える`); return; } const old = m.nick; toNamed82(S, m); toast(`📛 ${old} に「${m.nick}」と名付けた`); save(); }
function nameOff82(id) { const m = S.mons.find(o => o.id === id); if (!m || !m.nm82) return; const lv0 = m.lv, old = m.nick; m.lv = m.lv >= 5 ? 5 : 1; m.exp = 0; m.evos = Math.min(m.evos || 0, m.lv >= 5 ? 1 : 0); toGrunt82(S, m); toast(`${old} の名を外した（Lv${lv0}→${m.lv}）。いまは ${m.nick}`); save(); }
let nmOffAsk82 = null;
monCard = (prev => function (id) { const h = prev.apply(this, arguments); try { if (!y82on() || !S.y82 || N) return h; const m = S.mons.find(o => o.id === id); if (!m || isLord82(m)) return h;
    const u = usedSlots82(S), n = slots82(S), cost = upk82(m);
    const tag = m.nm82 ? `<span class="y82t nm">📛 名前つき</span>` : `<span class="y82t gr">雑兵</span>`;
    const btn = m.nm82 ? (nmOffAsk82 === m.id ? `<button class="bad21" data-a="y82off" data-v="${m.id}">本当に外す（Lv${m.lv}→${m.lv >= 5 ? 5 : 1}）</button>` : `<button data-a="y82offask" data-v="${m.id}">名を外す</button>`)
      : `<button ${u >= n ? "disabled" : ""} data-a="y82on" data-v="${m.id}">📛 名付ける（${u}/${n}）</button>`;
    const note = m.nm82 ? `倒れても死なない（次の襲撃が終わるまで休む。控えなら倍の速さで治る）・2段目の進化 Lv10` : `夜に倒れると戻らない・2段目の進化 Lv15`;
    const add = `<div class="y82box">${tag}${btn}<div class="hint">${note}・食費 ${cost}DP/日</div></div>`;
    let k = h.indexOf('<div class="aptl">'); if (k < 0) k = h.indexOf('<div class="pk"'); return k >= 0 ? h.slice(0, k) + add + h.slice(k) : h + add; } catch (e) { return h; } })(monCard);

/* ---- 店：宿舎の棚 ---- */
function dormShelf82() { const sps = [...new Set([...(S.shop || []).filter(Boolean).map(o => o.sp), ...(S.dorms82 || []).map(d => d.sp)])].filter(sp => MON[sp] && sp !== "maou");
  const own = (S.dorms82 || []).map(d => { const up = dormUpPrice82(d), al = dormAlive82(S, d), iv = Y82.iv[d.lv - 1];
    return `<div class="y82d"><div class="sim">${img(d.sp)}</div><div class="tx"><b>${baseName82(d.sp)}の宿舎 Lv${d.lv}</b><div class="hint">${iv}日に1匹・いま${al}/${Y82.cap}匹${al >= Y82.cap ? "（いっぱいで止まっている）" : `・次まで${Math.max(0, iv - (d.t || 0))}日`}</div></div>${up != null ? `<button data-a="y82up" data-v="${d.id}" ${S.dp < up ? "disabled" : ""}>強化 ${up}</button>` : `<span class="hint">最大</span>`}</div>`; }).join("");
  const sale = sps.map(sp => { const p = dormPrice82(S, sp), k = dormN82(S, sp); return `<div class="y82d"><div class="sim">${img(sp)}</div><div class="tx"><b>${baseName82(sp)}の宿舎</b>${k ? `<small>（${k + 1}個目）</small>` : ""}<div class="hint">3日に1匹・ランクはでたらめ・★${MON[sp].star}</div></div><button class="main" data-a="y82buy" data-v="${sp}" ${S.dp < p ? "disabled" : ""}>${p ? "DP " + p : "🎁 タダで建てる"}</button></div>`; }).join("");
  return `<div class="y82shelf"><h3>🏠 宿舎</h3><div class="hint">建てると、その種族が何日かに1匹わく（3匹いたら止まる）。食費はいま 💎${upkAll82(S)}/日くらい</div>${own}${sale}</div>`; }
let shopTab82 = "mon";   /* 12/6 本人：店の一番下だと宿舎が分かりづらい → 店の上に「👾 魔物 / 🏠 宿舎」の切りかえ */
shopModal = (prev => function () { const h = prev.apply(this, arguments); try { if (!y82on() || !S.y82) return h; const k = h.indexOf("</h2>"); if (k < 0) return h + dormShelf82();
    const nD = (S.dorms82 || []).length, tabs = `<div class="y82tabs"><button class="${shopTab82 === "mon" ? "on" : ""}" data-a="y82tab" data-v="mon">👾 魔物</button><button class="${shopTab82 === "dorm" ? "on" : ""}" data-a="y82tab" data-v="dorm">🏠 宿舎${nD ? ` <small>${nD}</small>` : free82(S) ? ` <small class="y82free">1つタダ</small>` : ""}</button></div>`;
    const head = h.slice(0, k + 5), body = h.slice(k + 5); return head + tabs + (shopTab82 === "dorm" ? dormShelf82().replace("<h3>🏠 宿舎</h3>", "") : body); } catch (e) { return h; } })(shopModal);

document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-a]"); if (!b || !y82on()) return; const a = b.dataset.a, v = b.dataset.v, f = {
  y82on: () => { nameOn82(+v); nmOffAsk82 = null; }, y82offask: () => { nmOffAsk82 = +v; }, y82off: () => { nameOff82(+v); nmOffAsk82 = null; },
  y82tab: () => { shopTab82 = v === "dorm" ? "dorm" : "mon"; },
  y82buy: () => { if (buyDorm82(S, v)) { toast(`🏠 ${baseName82(v)}の宿舎を建てた`); save(); } }, y82up: () => { if (upDorm82(S, +v)) { toast("🏠 宿舎を強化した"); save(); } } }[a];
  if (!f) return; ev.stopImmediatePropagation(); ev.preventDefault(); f(); try { CV.sig = ""; } catch (e) {} render(); }, true);
{ const st = document.createElement("style"); st.textContent = `.y82box{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.05)}.y82box .hint{flex:1 1 100%;font-size:12px}
.y82t{font-size:12px;padding:2px 8px;border-radius:999px;font-weight:700}.y82t.nm{background:#6b4a12;color:#ffe2a0}.y82t.gr{background:#3a3a3a;color:#ddd}
.y82tabs{display:flex;gap:6px;margin:4px 0 6px}.y82tabs button{flex:1;min-height:40px;font-weight:700}.y82free{background:#2f8a3a;color:#fff;border-radius:999px;padding:1px 6px;font-size:11px;margin-left:2px}.y82tabs button.on{background:linear-gradient(#e8b84a,#b8862a);color:#2a1a08;border-color:#ffd88a}
.y82shelf{margin:6px 0;padding:8px;border-radius:12px;background:rgba(0,0,0,.25)}.y82shelf h3{margin:2px 0 4px;font-size:15px}
.y82d{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.08)}.y82d .sim{width:40px;height:40px;flex:0 0 40px}.y82d .sim img,.y82d .sim canvas{width:40px;height:40px}.y82d .tx{flex:1;min-width:0}.y82d button{min-height:36px;white-space:nowrap}`; document.head.appendChild(st); }

/* ---- シミュレーション用：機械の遊び方（tools/prog30.js から呼ぶ） ---- */
window.__yadoPol82 = function (S0) { if (!YADO_ON82 || !S0 || !S0.y82) return; const keep = 250;
  /* 名付け：枠が空いていたら、Lv の高い雑兵から */
  while (usedSlots82(S0) < slots82(S0)) { const g = S0.mons.filter(m => !m.nm82 && !isLord82(m)).sort((a, b) => b.lv - a.lv)[0]; if (!g) break; toNamed82(S0, g); }
  /* 宿舎：持っていなければ、店にいる一番安い種族で建てる。持っていれば強化 */
  const D = S0.dorms82 || []; if (!D.length) { const sp = (S0.shop || []).filter(Boolean).map(o => o.sp).sort((a, b) => dormPrice82(S0, a) - dormPrice82(S0, b))[0]; if (sp && S0.dp >= dormPrice82(S0, sp) + keep) buyDorm82(S0, sp); }
  else { const d = D.find(x => x.lv < 3 && S0.dp >= dormUpPrice82(x) + keep); if (d) upDorm82(S0, d.id); }
  /* 控えの雑兵：宿舎がいっぱいなら、一番弱い子を手放す（DPに） */
  D.forEach(d => { if (dormAlive82(S0, d) < Y82.cap) return; const w = S0.mons.filter(m => m.dorm82 === d.id && m.home == null && !m.nm82).sort((a, b) => a.lv - b.lv)[0]; if (w && typeof relDp21 === "function") { S0.dp += relDp21(w); release5(S0, w.id); } }); };
/* 「つづきから」は applySave を前の名前で呼ぶ所があり、上の振り分けが走らなかった。昼の画面を描くときにも見る */
render = (prev => function () { try { if (YADO_ON82 && typeof S !== "undefined" && S && S.mons && !S.y82 && !N && !S.sim23) migrate82(S); } catch (e) {} return prev.apply(this, arguments); })(render);
