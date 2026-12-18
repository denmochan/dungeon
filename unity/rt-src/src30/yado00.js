/* yado00：宿舎・雑兵の試作（yado82）のスイッチと、セーブの分け方。スクリプトの一番はじめに置く（ui9.js がその場で load() するため）
   ・テスト版（/rtx/）では最初から入る。公式版・ほかは ?yado=1 のときだけ。?yado=0 で切
   ・入っているあいだは、セーブを別の箱（chika-proto10-v1-yado）に分ける。公式版のセーブはさわらない
     はじめて入ったときだけ、公式版のセーブを写して始める（いまの進み具合から試せる） 12/6 本人「店に宿舎がない」 */
var YADO_ON82 = false;
try { YADO_ON82 = /\/rtx\//.test(location.pathname); const q = /[?&]yado(?:=(\d))?/.exec(location.search); if (q) YADO_ON82 = q[1] !== "0"; if (window.__yado82 != null) YADO_ON82 = !!window.__yado82; } catch (e) {}
if (YADO_ON82 && !window.__yado82nosplit) { try {
  const P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
  /* セーブの名前はビルドで書きかわる（proto10→layer30）ので、名前をそのまま書かず形で見分ける */
  const isK = k => typeof k === "string" && (/^chika-(proto10|layer30)-v1$/.test(k) || k === "chika-bak18"), k2 = k => isK(k) ? k + "-yado" : k;
  [/* はじめて：公式版のセーブを写す */ "proto10", "layer30"].forEach(n => { const k = "chika-" + n + "-v1"; if (g.call(localStorage, k + "-yado") == null) { const o = g.call(localStorage, k); if (o != null) s.call(localStorage, k + "-yado", o); } });
  P.getItem = function (k) { return g.call(this, this === localStorage ? k2(k) : k); };
  P.setItem = function (k, v) { return s.call(this, this === localStorage ? k2(k) : k, v); };
  P.removeItem = function (k) { return r.call(this, this === localStorage ? k2(k) : k); };
} catch (e) {} }
