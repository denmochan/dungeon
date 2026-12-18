// ================= 夜の戦いを見やすく：主の間の決戦・打たれた光・終わりの「間」 =================
// 主の間で戦っているあいだは、1手をゆっくり（×1で750ms）。決戦が一瞬で終わらないように
tick = function () { clearTimeout(timer); if (!N) return;
  const slow = N.lordFight24 && speed === 1 && !N.done;
  timer = setTimeout(() => { stepNight5(S, N);
    if (N.done) { render(); const hold = N.lordFight24 ? 2400 : speed === 3 ? 600 : 1300; timer = setTimeout(() => { if (N && N.done) endRaid(); }, hold); return; }
    if (Date.now() - touchT > 600) render(); else caveUpdate(); tick(); }, slow ? 750 : speed === 3 ? 150 : 450); };
// 主の間の様子を見張る（画面だけ）
caveUpdate = (prev => function (){
  prev.apply(this, arguments);
  try { const LF = CV.els && CV.els[floorOf(S, lordIdx(S))]; if (!N || N.scout || !LF) { (CV.els || []).forEach(e => e.classList.remove("lordfight24")); return; }
    const li = lordIdx(S), inLord = N.heroes.some(h => h.st === "in" && h.pos === li), near = N.heroes.some(h => h.st === "in" && h.cor === li);
    if ((inLord || near) && !N.lordFight24) { N.lordFight24 = 1; caveFollow = true; if (!(typeof B3 !== "undefined" && B3)) try { banner19("<small>⚔ 決戦</small><i>勇者が主の間へ向かっている！</i>", "wipe", 1500); } catch (e) {} }
    LF.classList.toggle("lordfight24", inLord);
    const le = CV.ents.lordn; if (!le) return;
    le.classList.toggle("lordbig24", inLord);
    const hp = N.lord.hp; if (N.lordHp24 != null && hp < N.lordHp24 - 0.5) {
      const d = Math.round(N.lordHp24 - hp); le.classList.remove("lordhit24"); void le.offsetWidth; le.classList.add("lordhit24");
      LF.classList.remove("shake"); void LF.offsetWidth; LF.classList.add("shake");
      const o = hallOf(li); if (o) cPop(o.M.f, o.h.x0 + 3, o.h.y0 + 0.4, `👑 -${d}`, "big lordd24", 1100);
      try { sfx16("down"); } catch (e) {}
    }
    N.lordHp24 = hp;
  } catch (e) {}
})(caveUpdate);

// 層のボタンは「その層へなぞって移動」（タブで画面を切りかえない）
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="cfl"]'); if (!b) return; const f = +b.dataset.v; if (f < 0) return; setTimeout(() => { try { caveScrollTo(f); } catch (e) {} }, 30); }, true);
// なぞって見えている層を、上のボタンの「いまここ」にする
document.addEventListener("scroll", ev => { try { if (!ev.target || ev.target.id !== "dw" || !CV.els || N) return; const dw = ev.target, mid = dw.scrollTop + dw.clientHeight * 0.35; let cur = 0;
  CV.els.forEach((e, k) => { if (CV.el.offsetTop + e.offsetTop <= mid) cur = k; });
  document.querySelectorAll('.ctabs [data-a="cfl"]').forEach(b => b.classList.toggle("on", +b.dataset.v === cur)); } catch (e) {} }, true);
