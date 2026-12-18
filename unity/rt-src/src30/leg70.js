/* leg70（12/2 本人「蜘蛛足伸びすぎ」）：蜘蛛の形（spider・nightspider・stonespider・eyespider・菌糸の巣 fungus）の骨の式は、
   J[2]＝[t×1.5, 0, 0]（歩きの足の運び）を歩き以外の動きでも返していた。待つ・よける・よろける・弓・息切れでは t が「夜が始まってからの秒」なので、
   時間がたつほど足が何mも横へ伸びた（図鑑で再現：歩く・攻撃は正常、待つ・弓・よける・よろけるで伸びる）。歩き以外では 0 にする。?leg70=0 で前のまま */
var LEG_ON70 = true;
try { const q = /[?&]leg70(?:=(\d))?/.exec(location.search); if (q) LEG_ON70 = q[1] !== "0"; } catch (e) {}
if (LEG_ON70 && typeof rigSp24 === "function") rigSp24 = (prev => function (sp0, mode, t) { const R = prev.apply(this, arguments);
  try { if (/^(spider|nightspider|stonespider|eyespider|fungus)$/.test(sp0) && mode !== "walk" && R && R.J && R.J[2] && R.J[2][0]) { const J = R.J.slice(); J[2] = [0, J[2][1], J[2][2]]; return Object.assign({}, R, { J }); } } catch (e) {}
  return R; })(rigSp24);
/* 12/3 図鑑の全種族点検（全74種族×10の動き）で見つかった2件。?leg70=0 で前のまま
   1) 沼トロル：足もとの沼の水たまりが体の一部で、吹っ飛ぶ・倒れる・よけるの体の回転をそのまま受け、背中に大きな輪が立った → 体の傾きを小さく
   2) イフリート：よろける・弓・吹っ飛ぶ（hurt／cast の腕）で、前腕がこぶしのない太い筒になった（同じ骨の小鬼・魔王は正常＝イフリートの網の手首の結びつきの問題）→ その動きの腕は「待つ」の腕のまま */
if (LEG_ON70) (function wait() { if (typeof window === "undefined") return; if (typeof window.__labPose !== "function") { setTimeout(wait, 300); return; } if (window.__labPose.__l70) return;
  const prev = window.__labPose; const f = function (sp, st, k, o) { if (sp === "bogtroll" && st === "knock") return f.call(this, sp, "stagger", k, o); const P = prev.apply(this, arguments);
    try { if (sp === "bogtroll" && P && P.root) { P.root.pitch = (P.root.pitch || 0) * 0.15; P.root.roll = (P.root.roll || 0) * 0.15; }
      if (sp === "ifrit" && P && P.R && P.R.J && /^(stagger|knock|bow|bowdraw|bowshoot|dodge|tired|down)$/.test(st)) { const I = prev.call(this, sp, "idle", 0, o); if (I && I.R && I.R.J) { const J = P.R.J.slice(); for (let i = 3; i <= 8; i++) if (I.R.J[i]) J[i] = I.R.J[i]; P.R = Object.assign({}, P.R, { J }); } } } catch (e) {}
    return P; }; f.__l70 = 1; window.__labPose = f; })();
