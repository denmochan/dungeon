// ================= proto28：侵略の戦場を作り直す =================
// テストで出たこと：①前列・後列を変えても強さが変わらない ②戦場で前列と後列が見分けられない ③魔物が門へ向かわず真ん中で止まる
// ---------- 1) 並びの向き・不向き：前列は体の強い子、後列は飛ぶ子・飛び道具・支える子 ----------
const invKind28 = m => { const R = (MON[m.sp] || {}).role, fly = !!INVFLY25[m.sp], shot = Object.keys(m.sk || {}).some(k => INVRSK25[k]) || (fly && /dragon|chimera|ifrit/.test(m.sp));
  return shot ? "shot" : fly ? "fly" : (R === "heal" || R === "hex") ? "sup" : (R === "tank") ? "tank" : "melee"; };
const INVFIT28 = {   // [体力, 攻撃]
  front: { tank: [1.25, 1.0], melee: [1.1, 1.15], shot: [0.8, 0.85], fly: [0.85, 0.9], sup: [0.8, 0.85] },
  back: { tank: [1.0, 0.75], melee: [1.0, 0.8], shot: [1.0, 1.3], fly: [1.0, 1.2], sup: [1.05, 1.2] } };
const invFit28 = (m, row) => INVFIT28[row][invKind28(m)];
const invGood28 = (m, row) => { const f = invFit28(m, row), o = invFit28(m, row === "front" ? "back" : "front"); return f[0] * f[1] >= o[0] * o[1] - 1e-6; };
const invBest28 = m => { const a = invFit28(m, "front"), b = invFit28(m, "back"); return a[0] * a[1] >= b[0] * b[1] ? "front" : "back"; };
const invRowOf28 = m => (window.__invRow = window.__invRow || {})[m.id] || invBest28(m);
// 戦いに反映
{ const _s = INV25.start; INV25.start = function (list, vt, node) { const st = _s.apply(this, arguments);
  try { st.mons.forEach(bm => { const f = invFit28(bm.ref, bm.row || "front"); bm.hp = bm.max = Math.round(bm.max * f[0]); bm.atk = Math.round(bm.atk * f[1]); bm.fit28 = invGood28(bm.ref, bm.row || "front"); }); } catch (e) { console.error(e); }
  return st; }; }
// 編成の強さ（戦いと同じかけ算で）
const invUs28 = (L, rowOf) => ({ hp: L.reduce((a, m) => a + monHp5(m) * invFit28(m, rowOf(m))[0], 0), atk: L.reduce((a, m) => a + monAtk5(m) * invFit28(m, rowOf(m))[1], 0) });
/* ほんとうに何回か戦わせて勝ち目を出す（力の足し算だけの目安は「互角」で全滅することがあった） */
const SIM28 = { key: "", v: null };
function invSim28(L, node, n) { n = n || 5; const key = node.id + "|" + L.map(m => m.id + (window.__invRow || {})[m.id] + m.lv + (m.evos || 0)).join(","); if (SIM28.key === key) return SIM28.v;
  const old = INV25.swap(null), B0 = typeof B3 !== "undefined" ? B3 : null, R0 = Math.random, t0 = performance.now(); let win = 0, kill = 0, lost = 0, tot = 0, done = 0;
  try { B3 = null; for (let k = 0; k < n; k++) { Math.random = invRng25(9173 + k * 7919 + (node.x | 0)); const st = INV25.start(L, node.vt, node); let g = 0; while (!st.over && g++ < 1500) INV25.run(0.1);
      done++; if (st.over === "win") win++; kill += st.vil.filter(v => v.dead).reduce((a, v) => a + (v.n || 1), 0); tot += st.vil.reduce((a, v) => a + (v.n || 1), 0); lost += st.mons.filter(m => m.dead).length; if (performance.now() - t0 > 1500) break; } }
  catch (e) { console.error(e); } finally { Math.random = R0; B3 = B0; INV25.swap(old); }
  const v = done ? { win, n: done, kill: kill / done, tot: tot / done, lost: lost / done } : null; SIM28.key = key; SIM28.v = v; return v; }
const invOdds28 = X => X < 0.8 ? ["有利", "g"] : X < 1.05 ? ["互角", "y"] : X < 1.4 ? ["不利", "o"] : ["むぼう", "r"];

// ---------- 2) 編成の画面：勝ち目のメーター・向き不向きの印・おすすめの並び ----------
invOpenForm25 = (prev => function (node) { try { const R = window.__invRow = window.__invRow || {}; S.mons.forEach(m => { if (!R[m.id]) R[m.id] = invBest28(m); }); } catch (e) {} prev.apply(this, arguments);
  try { node = node || window.__invNode || null; const el = document.querySelector(".inv25form"); if (!el) return;
    const card = () => el.querySelector(".inv25card"), ms = S.mons.slice(), th = node ? INV25.est(node) : null;
    const deco = () => { const c = card(); if (!c) return;
      const ids = [...c.querySelectorAll('input[type=checkbox]:checked')].map(x => +x.dataset.id), L = ms.filter(m => ids.includes(m.id));
      c.querySelectorAll("[data-row]").forEach(b => { const m = ms.find(q => q.id === +b.dataset.row); if (!m) return; const r = invRowOf28(m), good = invGood28(m, r); b.textContent = (r === "back" ? "後列" : "前列") + (good ? "◎" : "△"); b.classList.toggle("bad28", !good); b.title = good ? "向いている" : "反対の列のほうが強い"; });
      let met = c.querySelector(".inv28met"); if (!met) { met = document.createElement("div"); met.className = "inv28met"; const h = c.querySelector(".inv25hint"); h.after(met); }
      if (!L.length) { met.innerHTML = ""; return; }
      const us = invUs28(L, invRowOf28), bad = L.filter(m => !invGood28(m, invRowOf28(m))).length;
      let h = "";
      if (th) { const X = invX25(th, us), sim = node ? invSim28(L, node) : null, r = sim ? sim.win / sim.n : null, [w, k] = r == null ? invOdds28(X) : r >= 0.8 ? ["有利", "g"] : r >= 0.4 ? ["互角", "y"] : r > 0 ? ["不利", "o"] : ["むぼう", "r"];
        h += `<div class="o28 ${k}"><b>勝ち目：${w}</b><span>こちらの力 ${Math.round(100 / X)}（守り100）</span></div><div class="bar28"><i class="${k}" style="width:${Math.max(4, Math.min(100, r == null ? 62 / X : 8 + 92 * (sim.win + sim.kill / Math.max(1, sim.tot) * 0.6) / (sim.n + 0.6)))}%"></i></div>`
          + (sim ? `<div class="f28">🎲 ためしに${sim.n}回戦わせると <b>${sim.win}勝</b>・守り${Math.round(sim.tot)}人のうち平均${Math.round(sim.kill)}人を倒し、魔物は平均${sim.lost.toFixed(1)}体倒れる</div>` : ""); }
      h += `<div class="f28">${bad ? `△ 向いていない列の子が${bad}体 → 前列は体の強い子、後列は飛ぶ子・飛び道具・回復や呪いの子` : "◎ みんな向いている列にいる"}</div>`;
      h += `<button class="best28" style="${bad ? "" : "visibility:hidden"}">🪄 おすすめの並びにする</button>`;   /* 出たり消えたりで下のカードがずれないよう、場所はいつも取る */
      met.innerHTML = h; const bb = met.querySelector(".best28"); if (bb) bb.onclick = () => { L.forEach(m => { window.__invRow[m.id] = invBest28(m); }); redraw(); }; };
    // もとの画面は押すたびに作り直すので、そのたびに飾りなおす
    const redraw = () => { const c = card(); if (!c) return; const t = c.querySelector('input[type=checkbox]'); if (t) t.dispatchEvent(new Event("change")); };
    new MutationObserver(() => { if (card() && !card().querySelector(".inv28met")) deco(); }).observe(el, { childList: true });
    el.addEventListener("click", () => setTimeout(deco, 0));
    /* けがで休んでいる子（💤）は最初は外す。印も付ける */
    const rest = m => { try { return restLeft9(S, m) > 0; } catch (e) { return false; } };
    const mark = () => { const c = card(); if (!c) return; c.querySelectorAll("input[type=checkbox]").forEach(x => { const m = ms.find(q => q.id === +x.dataset.id); if (m && rest(m)) { const sp = x.parentElement.querySelector("span small"); if (sp && !/💤/.test(sp.textContent)) sp.textContent += "・💤休み中"; } }); };
    new MutationObserver(mark).observe(el, { childList: true });
    { const c = card(); const first = c ? [...c.querySelectorAll("input[type=checkbox]:checked")].filter(x => { const m = ms.find(q => q.id === +x.dataset.id); return m && rest(m); }) : []; first.forEach(x => { const y = card().querySelector(`input[data-id="${x.dataset.id}"]`); if (y) { y.checked = false; y.dispatchEvent(new Event("change")); } }); }
    mark(); deco();
  } catch (e) { console.error(e); } })(invOpenForm25);

// ---------- 3) 戦場：足もとの輪の下に「前」「後」（向いていない列なら △） ----------
{ const _o = INV25.overlay; INV25.overlay = function (g, now, r) {
  try { const st = INV25.st; if (st && B3 && B3.C) { g.save();
    st.mons.forEach(m => { if (m.dead) return; const A = B3.A[m.id]; if (!A || A.al < 0.3 || A.dying) return; const front = m.row !== "back", q = B3.C.toScreen([A.x, 0.02, A.z]); if (!q) return;
      const show = st.t < 8 || !m.fit28; g.globalAlpha = show ? 1 : 0.75; g.font = `800 ${show ? 11 : 9}px system-ui,sans-serif`; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,.85)";
      const t = (front ? "前" : "後") + (m.fit28 ? "" : "△"); g.strokeText(t, q[0], q[1] + 16); g.fillStyle = front ? "#ffd27a" : "#9fd0ff"; g.fillText(t, q[0], q[1] + 16); });
    g.restore(); } } catch (e) {}
  return _o.apply(this, arguments); }; }
