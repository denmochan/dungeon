/* form55：襲撃の夜のはじめに、魔物の体を夜の持ち場へそろえる（FORM_ON55 の続き。life30 の「襲撃の日は持ち場で構える」とセット）
   昼の間にすぐ「迎え撃つ」を押すと、持ち場へ歩く前に夜が始まり、体は昼にいた所（寝床・鉱脈の前）のまま、計算は持ち場のマス、と食いちがった。
   食いちがいが大きいと、計算ではとなりなのに体は離れていて戦いが始まらない（にらみ合い）。夜が始まる瞬間（幕の裏）に、2.5m以上ずれている体だけ持ち場へ置く。
   持ち場のマスの真ん中が岩なら、いちばん近い歩ける所。 ?form55=0 で前のまま（life30 の構えも止まる） */
var FORMN_ON55 = true;
var FX_ON80 = true; try { const q = /[?&]fx80(?:=(\d))?/.exec(location.search); if (q) FX_ON80 = q[1] !== "0"; } catch (e) {}
var FRM_ON70 = true; try { const q = /[?&]frm70(?:=(\d))?/.exec(location.search); if (q) FRM_ON70 = q[1] !== "0"; } catch (e) {}
try { const q = /[?&]form55(?:=(\d))?/.exec(location.search); if (q) FORMN_ON55 = q[1] !== "0"; } catch (e) {}
if (FORMN_ON55) startRaid9 = (prev => function (S0) { const N0 = prev.apply(this, arguments);
  try { if (!S0 || S0.sim23 || !N0 || N0.scout) return N0; const F = window.__fp26; if (!F || !F.rooms) return N0; let n = 0;
    (N0.mons || []).forEach(m => { if (!m.ref || m.down || m.home == null) return; const R = F.rooms[m.home]; if (!R || R.classic || !R.G30 || !R.CS) return;
      const a = (R.acts || []).find(o => o.m && !o.hero && !o.lord && !o.g30 && o.m.id === m.ref.id); if (!a) return;
      let c = null; try { c = g30home(S0, m.home)[m.ref.id]; } catch (e) {} if (!c) return;
      const x0 = (c[0] - (R.G30.W - 1) / 2) * R.CS, z0 = -c[1] * R.CS; if (Math.hypot(a.x - x0, a.z - z0) < 2.5 && F.where(a.x, R.Z + a.z)) return;   /* 12/2：近くても岩の中なら置き直す */
      let got = null; for (let r = 0; r < 4.5 && !got; r += 0.3) for (let k = 0; k < (r ? 16 : 1) && !got; k++) { const x = x0 + Math.cos(k / 16 * 6.2832) * r, z = z0 + Math.sin(k / 16 * 6.2832) * r; if (z < -1.5 && F.where(x, R.Z + z)) got = [x, z]; }
      if (!got) return; Object.assign(a, { x: got[0], z: got[1], tx: got[0], tz: got[1], wq: [], bt: null, wfx30: null, walking: false, r: 0 }); n++; });
    window.__form55n = (window.__form55n || 0) + n; } catch (e) { console.warn("form55", e); }
  return N0; })(startRaid9);

/* 前衛・後衛（本人 12/1「前衛後衛くらいはあっていい」）：夜の持ち場（g30home）は、同じ層の戦う子のマスを並べ替えて、
   近くで戦う子（前衛：盾役・大きい子が先）を入口に近いマスへ、弓・魔法・回復（後衛）を奥のマスへ。施設で働く子のマスはそのまま。
   マスの数・場所は前と同じで、だれがどこに立つかだけが変わる（予報の計算・夜の計算・昼の構えが同じマスを使う） */
if (FORMN_ON55 && typeof g30home === "function") g30home = (prev => function (S0, i) { const out = prev.apply(this, arguments);
  try { const G = g30(S0, i); if (!G) return out; const HL = g30halls(G), fh = HL[0] ? new Set(HL[0].cells.map(c => c[0] + "," + c[1])) : new Set(), fac = g30fac(S0, i);
    const work = m => { try { return fac && (FRM_ON70 ? ["snipe", "trapw", "cook"] : WORK12.concat(["snipe", "trapw", "cook"])).includes(fac) && jobOf12(S0, m) === fac; } catch (e) { return false; } };   /* FRM_ON70：夜も持ち場で働く子（狙撃・罠・料理）だけ外す。掘る・寝る・鍛える・見張りの子も夜は戦うので並べる */
    const away = m => { if (!FRM_ON70) return false; try { if (typeof restLeft9 === "function" && restLeft9(S0, m) && !(typeof fullHeal7 === "function" && fullHeal7(S0, m.home))) return true; } catch (e) {} try { return (S0.guard30 || []).includes(m.id); } catch (e) { return false; } };   /* 12/3 監査：けがで休む子・近衛は今夜いないので、先頭に並べると穴があく。いない子は後ろのマスへ */
    const ms = S0.mons.filter(m => m.home === i && out[m.id] && !work(m)); if (ms.length < 2) return out;
    const back = m => { if (m.fr83) return m.fr83 === "back" ? 1 : 0;   /* 12/6 本人：前衛・後衛を自分で決められる（room83）。決めていなければ自動 */
      try { const b = body30({ sp: m.sp, role: m.role, s11: m.s11, job: m.job, ref: m, fx: m.fx }, false); let wk = ""; try { wk = FRM_ON70 ? wp30(m).k : ""; } catch (e) {} return b.ranged || b.heal || wk === "bow" || wk === "magic" ? 1 : 0; } catch (e) { return 0; } };
    /* 12/4 監査（昼6）：「迎え撃つ」を押した瞬間にその日の訓練の経験が入り、Lvが上がった子は体力が増えて、昼に構えていた並びと夜の並びが入れかわった。
       襲撃の日は、その日はじめて並べたときの強さを覚えて、その日のあいだはそれで並べる（あとから来た子だけ、その時の強さ）。?fx80=0 で前のまま */
    const fk80 = (FX_ON80 && S0 && !S0.sim23) ? (S0.day + ":" + (S0.raidNo || 0)) : null; if (fk80 && (!S0.f80 || S0.f80.k !== fk80)) S0.f80 = { k: fk80, v: {} };
    const front = m => { const sv = fk80 ? S0.f80.v[m.id] : null; if (sv != null) return sv; const v = front0(m); if (fk80) S0.f80.v[m.id] = v; return v; };
    const front0 = m => { try { if (FRM_ON70) { const b = BODY30V2[m.sp] || [1, 1, 1, 1, 1]; return monHp5(m) * (b[3] || 1) * (m.role === "tank" ? 1.5 : 1); } return (BODY30V2[m.sp] || [1, 1, 1, 1, 1])[4] + (m.role === "tank" ? 1 : 0); } catch (e) { return 1; } };   /* FRM_ON70（12/2 本人「体力低いやつが前おる・前衛の概念がない」）：前は体の大きさで並べていた。体力×硬さ（盾役は1.5倍）の大きい子ほど入口側 */
    const order = ms.slice().sort((a, b) => (away(a) ? 1 : 0) - (away(b) ? 1 : 0) || back(a) - back(b) || front(b) - front(a) || a.id - b.id);
    if (FRM_ON70) { const inH = c => fh.has(c[0] + "," + c[1]), fight = ms.filter(m => !inH(out[m.id])), fc0 = [...new Set(fight.map(m => out[m.id][0] + "," + out[m.id][1]))].map(k => k.split(",").map(Number));   /* 12/3 監査7：掘る・鍛える子のマス（施設の広間）と戦う子のマス（戦う広間）がまざって並べられ、盾役だけ施設の広間に分かれることがあった。戦う広間があれば、夜に戦う子は全員そこへ */
      if (fight.length && fc0.length) { const used = {}; Object.keys(out).forEach(id => { const c = out[id]; if (c && !inH(c)) { const k = c[0] + "," + c[1]; used[k] = Math.max(used[k] || 0, (c[2] || 0) + 1); } });
        ms.filter(m => inH(out[m.id])).forEach(m => { let c = fc0[0]; fc0.forEach(q => { if ((used[q[0] + "," + q[1]] || 0) < (used[c[0] + "," + c[1]] || 0)) c = q; }); const k = c[0] + "," + c[1]; out[m.id] = [c[0], c[1], used[k] || 0]; used[k] = (used[k] || 0) + 1; }); } }
    let dd = null; try { const mid = (G.W - 1) >> 1; for (let x0 = 0; x0 < G.W && !dd; x0++) { const xx = mid + (x0 % 2 ? -1 : 1) * ((x0 + 1) >> 1); if (g30at(G, xx, 0)) dd = g30dist(G, xx, 0); } if (!dd) for (let y0 = 1; y0 < G.H && !dd; y0++) for (let x = 0; x < G.W; x++) if (g30at(G, x, y0)) { dd = g30dist(G, x, y0); break; } } catch (e) { dd = null; }
    const st = c => { const v = dd ? dd[c[1] * G.W + c[0]] : -1; return v >= 0 ? v : c[1] * 2; };   /* 12/3 監査7：「前」は y ではなく、入口から道をたどった歩数で決める（横に並んだ広間で前後が逆になっていた） */
    const cells = ms.map(m => out[m.id]).sort((p, q) => st(p) - st(q) || p[2] - q[2] || p[0] - q[0]);
    order.forEach((m, k) => { out[m.id] = cells[k]; }); } catch (e) { console.warn("form55 g30home", e); }
  return out; })(g30home);

/* 前衛・後衛の表示（12/2 本人「前衛後衛だそう」）：魔物の札の「得意・いま」の行に出す。近くで戦う子は🛡前衛、弓・魔法・回復の子は🏹後衛。
   夜は前衛が入口側（体力×硬さの大きい子ほど前）、後衛は奥に立つ（上の g30home）。控えの子には出さない */
function fr70(m) { try { if (!FRM_ON70 || !m || m.home == null) return ""; if (m.fr83) return m.fr83 === "back" ? "　［後衛］" : "　［前衛］"; const b = body30({ sp: m.sp, role: m.role, s11: m.s11, job: m.job, ref: m, fx: m.fx }, false);
  let wk = ""; try { wk = wp30(m).k; } catch (e) {} return b.ranged || b.heal || wk === "bow" || wk === "magic" ? "　［後衛］" : "　［前衛］"; }   /* 12/3 点検：弓の子（得意🏹狙う）が🛡前衛と出ていた。武器が弓・魔法の子も後衛。記号は得意（🏹）や盾（🛡）とまぎれないよう［前衛］［後衛］に */ catch (e) { return ""; } }
