/* ns52：昼の偵察をなくす（本人 12/1「偵察いらん説」→ a）
   偵察（襲撃のない日に3割で1〜2人来る）は昔の2Dの夜の画面のままで、効くのは「逃がすと次の襲撃が対策してくる」だけ。
   遊ぶ人はさわれず、別の作りのせいで日が飛ぶ・💎が増えるなどの不具合の元にもなっていた。
   直し：日の終わり（finishDay9）で決める偵察の日を、いつも「なし」にする。読みこんだセーブに偵察の日が残っていても消す。
   スイッチ：NS_ON52（false で前のまま。?ns52=0 で試せる） */
var NS_ON52 = true;
try { const q = /[?&]ns52(?:=(\d))?/.exec(location.search); if (q) NS_ON52 = q[1] !== "0"; } catch (e) {}
if (NS_ON52) {
  finishDay9 = (prev => function (S0) { const r = prev.apply(this, arguments); try { if (S0) S0.scoutDay = 0; } catch (e) {} return r; })(finishDay9);
  try { if (S && S.scoutDay && !(typeof N !== "undefined" && N)) { S.scoutDay = 0; delete S.scoutRun28; } } catch (e) {}
}
