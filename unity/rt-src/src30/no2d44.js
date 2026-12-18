/* ================= no2d44：2Dのダンジョン画面を出さない（エージェントDG 11/30） =================
   本人（11/30 20:59、層158を iPhone 横持ちで）：「ちょいちょい2Dのダンジョンが出てくるのもだるい」
   遊ぶのは歩く画面（#fp26）だけ。なのに、歩く画面が閉じている一瞬〜数秒のあいだ、うしろの昔の2Dの画面
   （見下ろしの地図・層のタブ・day3d25 の昼の3D・右の板・上の帯）がそのまま見えていた。出ていた道（DG の通しで数えた）：
   ・つづきから／はじめる／転生のあと：fix29 が 1.2秒待ってから歩く画面を開く。報告・窓・かけらが出ていると、閉じるまで最大30秒待つ（その間ずっと2D）
   ・夜明け・結果・朝の収穫・進化：main30 が「歩く画面の上に2Dの画面ごと重ねて」見せる（PANST30）。最後の1枚を閉じてから重ねを外すまで0.4秒、2Dの地図が出る。
     結果のあとに窓（本を読ませる・ふりかえり）が続くと、窓のうしろがずっと2Dの地図
   ・掘る：層が増えたら歩く画面を閉じて作り直す（0.03秒＋組み立て）
   ・昔の2Dのキキの案内が残っているセーブ（S.tut が途中）：main30 は案内の間は歩く画面を開かない → ずっと2D
   直し方（ほかの人のファイルはさわらず、ここで足す）
   1) 2Dの画面の「ダンジョンの部分」（上の帯・地図・右の板）は、遊んでいる間はいつも隠す（visibility）。育成・部屋のページ（pgon20）・結果（.stage）・窓（.modal）・タイトルはそのまま。
      歩く画面が閉じた一瞬は、2Dでなく暗い画面になる
   2) 遊んでいる間（タイトル以外）に歩く画面が閉じていたら、0.15秒ごとに見て、すぐ開く（報告・窓・かけらが出ていても待たない：窓は main30 が歩く画面の手前へ移す。報告は PANST30 で重なる）
   3) 結果・朝の1枚のあとに窓が続いたら、2Dの画面の重ね（pan30）を外して、窓を歩く画面の上に出す
   4) 昔の2Dのキキの案内は出さない（2Dの画面の説明なので）。途中のセーブは済んだことにする（first38 の1行の案内は ❓遊び方 から出せる）
   どうしても2Dが要る所：WebGL が使えない端末（歩く画面が開けない）。そのときは隠さず、今までどおり2Dで遊べるようにする（下の can44）
   スイッチ：NO2D_ON44（?no2d44 / ?no2d44=0 で試せる） */
var NO2D_ON44 = true;   /* 横・縦（回した形）で1〜10日目＋読みこみ直し・タイトルから・昔の案内・転生・WebGL消失・データ消去を回して2Dが0回、precheck が通ったので true（DG 11/30） */
try { const q = /[?&]no2d44(?:=(\d))?/.exec(location.search); if (q) NO2D_ON44 = q[1] !== "0"; } catch (e) {}

(() => {
  if (!NO2D_ON44) return;
  /* WebGL が使えるか（使えないと歩く画面が開けないので、2Dを隠さない） */
  let can44 = true; try { const c = document.createElement("canvas"), g = c.getContext("webgl"); can44 = !!g; if (g) { const x = g.getExtension("WEBGL_lose_context"); x && x.loseContext(); } } catch (e) { can44 = false; }
  if (!can44) { console.warn("no2d44: WebGL なし。2Dの画面のまま"); return; }
  const st = document.createElement("style"); st.textContent = `
body.no2d44 #app>.top,body.no2d44 #app>.main-area:not(.pgon20){visibility:hidden!important;pointer-events:none!important}
body.no2d44 #app:has(>.main-area.pgon20)>.top{visibility:visible!important;pointer-events:auto!important}
body.no2d44{background:#0c0806}
body.no2d44:has(#fp26 .dig30) .fg38{display:none!important}
body.no2d44 #fp26 .dig30{inset:max(10px,5%) max(14px,8%)!important;border-radius:14px;border:1px solid #6a5444;box-shadow:0 10px 30px #000c;background:rgba(18,13,10,.94)!important}`; document.head.appendChild(st);
  /* 5) ⋯ほか →「🪤 罠と施設を動かす」（fp30 の digOpen）：層の見下ろしの地図が、歩く画面をまるごと隠す全画面だった → 歩く画面の上の窓にする（まわりに歩く画面が見える）。
        地図のマスは窓の大きさから決まる（fp30 が ov の幅・高さで CZ を出す）ので、窓を小さくすれば地図も窓に収まる。罠を置くマスを選ぶのに地図は要るので、地図そのものは残す。
        窓の間は first38 の1行の案内（.fg38）を隠す（窓の「罠を動かす」のボタンに重なっていた） */
  const inGame = () => typeof S !== "undefined" && S && !(typeof title !== "undefined" && title);
  let fails = 0, lastTry = 0;
  setInterval(() => { try {
    document.body.classList.toggle("no2d44", fails < 4);   /* 4回続けて開けなかったら（壊れた端末）、2Dを見せる */
    if (!inGame()) return;
    if (typeof TUT !== "undefined" && typeof S.tut === "number" && S.tut < TUT.length) { S.tut = TUT.length; try { if (typeof tutShown !== "undefined") tutShown = -1; save(); render(); } catch (e) {} }   /* 4)（render でキキの吹き出しも消える） */
    if (document.getElementById("fp26")) { fails = 0; return; }
    if (document.getElementById("gal3d")) return;   /* lab3d30 の図鑑（?gallery）は、歩く画面を閉じて1人で描く */
    if (typeof N !== "undefined" && N && N.done) return;   /* 夜が終わって結果へ移るところ（endRaid を待つ） */
    if (Date.now() - lastTry < 600) return;   /* 開いている最中（組み立て）にもう一度呼ばない */
    lastTry = Date.now(); fpOpen26();
    if (document.getElementById("fp26")) { fails = 0; if (typeof modal !== "undefined" && modal) render(); }   /* 窓を歩く画面の手前へ移す（main30 の render の後ろ） */
    else fails++;
  } catch (e) { fails++; console.warn("no2d44", e); } }, 150);
  /* 3) 結果・朝の収穫が終わって窓だけ残ったら、2Dの重ねを外す（窓は歩く画面の上へ） */
  setInterval(() => { try { if (!inGame() || !document.body.classList.contains("pan30") || !PANST30) return;
    if ((typeof stage !== "undefined" && stage) || !(typeof modal !== "undefined" && modal) || (typeof queue !== "undefined" && queue.length) || !document.getElementById("fp26")) return;
    PANST30 = 0; pan30(false); page20 = null; roomSel = roomOpen = null; render(); } catch (e) {} }, 200);
})();
