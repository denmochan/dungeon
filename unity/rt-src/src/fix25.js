// ================= 第3回テストプレイの直し =================
// 夜の操作（×1・×3・最後まで）は画面が描き直されるたびに作り直されるので、指を離すまでに消えてタップが空振りしていた。
// 指が触れた瞬間に押したことにする（すぐ後の本物のクリックは二重にならないよう捨てる）
{ const SEL = '.nctl19 [data-a], .ctl [data-a="spd"], .ctl [data-a="skip"], [data-a="bat3dt"], [data-b3]'; let pd = 0;
  document.addEventListener("pointerdown", ev => { const b = ev.target.closest && ev.target.closest(SEL); if (!b) return; pd = Date.now(); b.click(); }, true);
  document.addEventListener("click", ev => { if (!ev.isTrusted || Date.now() - pd > 700) return; const b = ev.target.closest && ev.target.closest(SEL); if (b) { ev.stopPropagation(); ev.preventDefault(); } }, true); }
// 夜の2Dの画面にも「3Dで見る」を出す（いったん2Dにすると戻せなかった）
{ const _r = render; render = function () { const r = _r.apply(this, arguments); try { if (typeof view !== "undefined" && view === "night" && N && typeof bat3dOn25 !== "undefined" && !bat3dOn25) { const cf = document.querySelector('[data-a="cfollow"]'); if (cf && !cf.parentElement.querySelector(".b3back25")) cf.insertAdjacentHTML("beforebegin", '<button class="b3back25" data-a="bat3dt">🎥 3Dで見る</button>'); } } catch (e) {} return r; }; }
// 昼の3D：いま見えている階に、階ボタンの金枠を合わせる（押した階と見えている階がずれていた）
{ let tq = 0; const upd = () => { tq = 0; try { if (typeof day3dOn25 === "undefined" || !day3dOn25 || N) return; const st = document.querySelector(".d3stack"); if (!st) return;
    const fl = [...st.querySelectorAll(".d3floor")], y0 = 140; let f = 0; fl.forEach((d, k) => { if (d.getBoundingClientRect().top < y0 + 60) f = k + 1; });
    document.querySelectorAll('[data-a="cfl"]').forEach(b => { const v = +b.dataset.v; if (v >= 0) b.classList.toggle("on", v === f); }); } catch (e) {} };
  window.addEventListener("scroll", () => { if (!tq) tq = requestAnimationFrame(upd); }, { passive: true, capture: true });
  document.addEventListener("scroll", () => { if (!tq) tq = requestAnimationFrame(upd); }, { passive: true, capture: true }); }
