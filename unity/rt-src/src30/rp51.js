/* rp51：夜の途中で閉じて開き直すと、夜をまるごとやり直せた（T2 やりこみ勢 12/1：主11%・魔物18体倒れた → 主100%・全員元気）
   prep37 は「襲撃が始まった瞬間の S に戻して、同じ顔ぶれで最初から」。iPhone でタブが落ちたときのための作りだが、
   「負けそうなら閉じる」でいくらでも引き直せるので、主が倒れる重みがなくなっていた。
   直し：夜のあいだ1秒ごとに「主の体力・魔物の体力と倒れたか・倒した勇者」を小さく保存しておき（localStorage の rp51）、
         開き直して同じ襲撃が始まったら、それを上からかぶせる。主の傷・倒れた魔物はそのまま、倒した勇者は倒したまま（💎もそのぶん入る）。
         勇者の立ち位置は入口からになる（つづきの位置までは戻さない）。夜が終わったら（endRaid）消す。
   スイッチ：RP_ON51（false で前のまま。?rp51=0 で試せる） */
var RP_ON51 = true;
var ES_ON79 = true; try { const q = /[?&]es79(?:=(\d))?/.exec(location.search); if (q) ES_ON79 = q[1] !== "0"; } catch (e) {}
try { const q = /[?&]rp51(?:=(\d))?/.exec(location.search); if (q) RP_ON51 = q[1] !== "0"; } catch (e) {}
(function () {
  const KEY = "rp51";
  const kOf = S0 => [S0.raidPending || S0.day, (S0.contract && S0.contract.lv) || 1, (S0.meta && S0.meta.runs) || 0, S0.seed || 0].join(":");
  const hk = h => (h.name || "") + "|" + (h.job || "");
  const ls = { get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }, del() { try { localStorage.removeItem(KEY); } catch (e) {} } };
  const raidOn = () => { try { return typeof N !== "undefined" && N && !N.scout && !N.done && S && !S.sim23 && !S.ended && S.raidPending; } catch (e) { return false; } };
  if (!RP_ON51) return;

  /* 開き直したとき：かぶせる記録があるか（prep37 が S を襲撃の始まりに戻したあと。同じ日・同じ契約・同じ転生回数・同じ種だけ） */
  let pend = null; try { const r = ls.get(); if (r && S && S.raidPending && !S.ended && r.k === kOf(S)) pend = r; else if (r) ls.del(); } catch (e) {}
  let applied = false;
  function apply() { if (!pend || applied || !raidOn() || !N.heroes || !N.heroes.length || !N.lord) return false; applied = true; const r = pend; pend = null;
    try { const L = N.lord; if (r.lh != null && r.lh < L.hp) { L.hp = Math.max(0, r.lh); if (L.hp <= 0) { L.hp = 0; L.down = true; } } if (r.nls) { try { S.lastStand23 = r.sls; N.lastStand23 = 1; L.down = false; L.hp = Math.max(1, Math.min(L.hp, r.lh || 1)); } catch (e) {} }   /* 「ぎりぎり生きのびる」はこの夜にもう使った（S は襲撃の前に戻っているので、印も戻す） */
      (N.mons || []).forEach(m => { const v = m.ref && r.m[m.ref.id]; if (!v) return; if (v[1]) { m.hp = 0; m.down = true; m.revive = 0; } else if (v[0] < m.hp) m.hp = Math.max(1, v[0]); });
      N.heroes.forEach(h => { const v = r.h[hk(h)]; if (!v || h.st === "dead") return;
        if (v[1] === "dead") { h.hp = 0; h.st = "dead"; const gain = Math.round((45 + 12 * (h.lv || 1)) * (h.boss ? 5 : 1)); N.dp = (N.dp || 0) + gain; (N.kills = N.kills || []).push({ name: h.name, job: h.job, boss: h.boss, gain, by: null }); }
        else if (ES_ON79 && v[1] === "escaped") { h.st = "escaped"; h.flee = false; if (v[2]) h.loot = v[2]; if (v[3]) h.out63 = 1; if (v[4]) h.wy30 = v[4]; }   /* 監査（昼15）：逃げた勇者は逃げたまま（前は入口からやり直して、盗まれた分・逃げられた分が「なかったこと」になった） */
        else if (v[0] < h.hp) h.hp = Math.max(1, v[0]); });
      if (ES_ON79) { if (r.st && r.st > (N.stolen || 0)) N.stolen = r.st; if (r.ch) r.ch.forEach((c, i) => { const R0 = S.path[i]; if (R0 && c != null && R0.chest != null && c < R0.chest) R0.chest = c; }); }   /* 盗まれた魔石・持ち出された宝箱も戻さない */
      window.__rp51 = { at: Date.now(), lh: N.lord.hp, mDown: N.mons.filter(m => m.down).length, hDead: N.heroes.filter(h => h.st === "dead").length };
    } catch (e) { console.error("rp51", e); }
    return true; }

  /* 1秒ごとに記録（夜のあいだだけ。小さい：体力の数と印だけ） */
  setInterval(() => { if (!raidOn()) return; if (pend) { apply(); return; }
    try { const m = {}, h = {}; N.mons.forEach(o => { if (o.ref) m[o.ref.id] = [Math.round(o.hp), o.down ? 1 : 0]; }); N.heroes.forEach(o => { h[hk(o)] = [Math.round(o.hp), o.st, o.loot || 0, o.out63 ? 1 : 0, o.wy30 || 0]; });
      ls.set({ k: kOf(S), lh: Math.round(N.lord.hp), nls: N.lastStand23 ? 1 : 0, sls: S.lastStand23, m, h, st: N.stolen || 0, ch: S.path.map(R0 => R0 && R0.chest != null ? R0.chest : null) }); } catch (e) {} }, 1000);
  { const _er = endRaid; endRaid = function () { ls.del(); pend = null; return _er.apply(this, arguments); }; }

  /* 開き直しの一言：prep37 の「はじめから」をやめて、かぶせたあとの数で「つづき」を出す（fix28 の元の一言をそのまま使う） */
  setTimeout(() => { try { if (typeof resume28 !== "function") return; const r0 = resume28;
    resume28 = function () { if (pend) { apply(); try { RS37 = false; } catch (e) {} } else if (applied) { try { RS37 = false; } catch (e) {} } return r0.apply(this, arguments); }; } catch (e) { console.error(e); } }, 30);
  /* resume28 が呼ばれなくても、夜が始まったらかぶせる */
  const iv = setInterval(() => { if (!pend) { clearInterval(iv); return; } apply(); }, 150); setTimeout(() => clearInterval(iv), 60000);
})();
