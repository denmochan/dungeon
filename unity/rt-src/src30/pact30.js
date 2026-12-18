// ================= pact30：縛り（本人「難しさを選べるとよい。何を難しくするかを選べるとよし」）。重い縛りほど魂が多い =================
const P30 = [
  { id: "hp", ic: "🛡", n: "勇者が硬い", d: "勇者の体力 +40%", w: 1 },
  { id: "atk", ic: "🗡", n: "勇者が鋭い", d: "勇者の攻撃 +30%", w: 1 },
  { id: "many", ic: "👥", n: "勇者が多い", d: "勇者がいつも1人多い", w: 2 },
  { id: "poor", ic: "💎", n: "稼ぎが細い", d: "掘る💎 -30%", w: 1 },
  { id: "trap", ic: "🪤", n: "罠が効きにくい", d: "罠のダメージ -40%", w: 1 },
  { id: "lord", ic: "👑", n: "主が弱る", d: "夜の主の体力 -40%", w: 2 },
];
const pact30 = k => !!(typeof S !== "undefined" && S && (S.pact30 || []).includes(k));
const pactW30 = T => P30.filter(p => (T.pact30 || []).includes(p.id)).reduce((a, p) => a + p.w, 0);
const pactRate30 = T => 1 + 0.25 * pactW30(T);
let PSEL30 = null;
partySize5 = (prev => S0 => prev(S0) + ((S0.pact30 || []).includes("many") ? 1 : 0))(partySize5);
makeParty5 = (prev => function (S0, rnd) { const out = prev.apply(this, arguments); try { const P = S0.pact30 || []; if (P.length) out.forEach(h => { if (P.includes("hp")) { h.hp = Math.round(h.hp * 1.4); h.max = h.hp; } if (P.includes("atk")) h.atk = Math.round(h.atk * 1.3); }); } catch (e) {} return out; })(makeParty5);
jobGain9 = (prev => function (S0, m, i) { const g = prev.apply(this, arguments); try { if (g && g.dp && (S0.pact30 || []).includes("poor")) return { ...g, dp: Math.max(1, Math.round(g.dp * 0.7)) }; } catch (e) {} return g; })(jobGain9);
startNight8 = (prev => function (S0, rnd) { const N0 = prev.apply(this, arguments); try { if ((S0.pact30 || []).includes("lord") && N0 && N0.lord) { N0.lord.max = Math.round(N0.lord.max * 0.6); N0.lord.hp = Math.min(N0.lord.hp, N0.lord.max); } } catch (e) {} return N0; })(startNight8);
/* 魂：縛りの重さぶん多くもらえる（転生・契約達成のとき） */
rebirth8 = (prev => function (S0) { const M = metaOf8(S0), b = M.souls, r = (pactW30(S0)); const T = prev.apply(this, arguments); try { const got = M.souls - b; if (got > 0 && r) M.souls += Math.round(got * 0.25 * r); } catch (e) {} return T; })(rebirth8);
nextContract9 = (prev => function (S0) { const M = metaOf8(S0), b = M.souls, r = pactW30(S0); const out = prev.apply(this, arguments); try { const got = M.souls - b; if (got > 0 && r) M.souls += Math.round(got * 0.25 * r); } catch (e) {} return out; })(nextContract9);
/* 難易度の画面に縛りを足す（2周目から。はじめての主さまには出さない） */
diffScreen15 = (prev => function () { let h = prev.apply(this, arguments); try { if (!PSEL30) PSEL30 = new Set(S.pact30 || metaOf8(S).lastPact30 || []); const T = { pact30: [...PSEL30] }, D = DIFF15[diffSel];
  const box = `<div class="pact30"><div class="ph"><b>⛓ 縛り</b><small>好きに組み合わせる。重いほど魂が多い</small><span class="gold">魂 ×${D.rate}${PSEL30.size ? ` ×${pactRate30(T).toFixed(2)}` : ""}</span></div><div class="pl">${P30.map(p => `<button data-a="pc30" data-v="${p.id}" class="${PSEL30.has(p.id) ? "on" : ""}"><div class="r1"><span>${p.ic}</span><b>${p.n}</b><i>${"⛓".repeat(p.w)}</i></div><small>${p.d}</small></button>`).join("")}</div></div>`;
  const at = h.indexOf('<button class="main big" data-a="diffgo"'); return at > 0 ? h.slice(0, at) + box + h.slice(at) : h + box; } catch (e) { return h; } })(diffScreen15);
document.addEventListener("click", ev => { const t = ev.target.closest && ev.target.closest('[data-a="pc30"],[data-a="diffgo"],[data-a="start"]'); if (!t || typeof S === "undefined" || !S) return; const a = t.dataset.a;
  if (a === "pc30") { ev.stopImmediatePropagation(); ev.preventDefault(); const k = t.dataset.v; PSEL30 = PSEL30 || new Set(); PSEL30.has(k) ? PSEL30.delete(k) : PSEL30.add(k); render(); return; }
  if (a === "diffgo") { if (freshRun15(S)) { S.pact30 = [...(PSEL30 || [])]; metaOf8(S).lastPact30 = S.pact30.slice(); PSEL30 = null; } return; }
  if (a === "start") { try { if (freshRun15(S) && !diffScr && !S.diffOk23 && diffMax15(S) === 0 && (metaOf8(S).runs || 0) >= 1) { ev.stopImmediatePropagation(); ev.preventDefault(); diffScr = true; diffSel = 0; render(); } } catch (e) {} } }, true);
{ const st = document.createElement("style"); st.textContent = `.pact30{width:100%;max-width:560px;margin:8px auto;text-align:left}.pact30 .ph{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.pact30 .ph small{opacity:.75;font-size:11px}.pact30 .ph .gold{margin-left:auto}
.pact30 .pl{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:5px;margin-top:5px}.pact30 .pl button{display:flex!important;flex-direction:column;align-items:stretch;text-align:left;padding:5px 8px;font-size:13px;gap:1px}.pact30 .pl .r1{display:flex;align-items:center;gap:5px}.pact30 .pl .r1 span{font-size:16px}.pact30 .pl .r1 i{margin-left:auto;font-style:normal;font-size:10px;opacity:.8}.pact30 .pl button small{font-size:10.5px;opacity:.8}.pact30 .pl button.on{background:#7a2a1e!important;border-color:#e8b84a!important;color:#fff}`; document.head.appendChild(st); }
/* 夜の画面のすみに、いまの縛りを出す */
/* 転生の魂の上乗せは rebirth8 の包みで足す（ここで二重に足していたのを消した） */
