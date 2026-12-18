// ================= キャラの絵を3D版にする（タイトルの「キャラ3D」で切りかえ・最初は入） =================
titleScreen = (prev => function (){ let h = prev.apply(this, arguments); try { if (typeof CHR3D24 !== "undefined") h = h.replace('<button class="dim" data-a="sfx">', `<button class="dim" data-a="chr3d">${CHR3DON24 ? "🧊 キャラ3D ON" : "🧊 キャラ3D OFF"}</button><button class="dim" data-a="sfx">`); } catch (e) {} return h; })(titleScreen);
document.addEventListener("click", ev => { const b = ev.target.closest('[data-a="chr3d"]'); if (!b) return; ev.stopPropagation(); try { localStorage.setItem("chr3d24", CHR3DON24 ? "0" : "1"); } catch (e) {} location.reload(); }, true);
// タイトル画面は元の2Dの絵のまま
{ const _r = render; render = function (){ const v = _r.apply(this, arguments); try { document.body.classList.toggle("ttl25", !!title); } catch (e) {} return v; }; }
