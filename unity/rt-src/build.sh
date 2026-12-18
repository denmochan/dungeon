cd /mnt/user-data/outputs/dm/proto10 && python3 - <<'PY'
D='/mnt/user-data/outputs/dm/'; P=D+'proto5/'
css=open('src/base8.css').read()+open('src/ui9.css').read()+open('src/theme16.css').read()
import re, os
# 文字を読みやすく（9〜11pxを11〜12pxへ。地図の上の小さい札はそのまま）
css=re.sub(r'font-size:\s*(9|10|11)px', lambda m: 'font-size:'+{'9':'10','10':'11','11':'12'}[m.group(1)]+'px', css)
js='\n'.join([open('src30/yado00.js').read(), open(P+'data5.js').read(), open('data10.js').read(), open('data11.js').read(), open('data12.js').read(), open('data22.js').read(), open(P+'sprites5.js').read(), open(D+'monsters/monimg_p.js').read(), open(D+'monsters/monimg10_p.js').read(), open(D+'monsters/monanim_p.js').read(), open(D+'monsters/chr3d_p.js').read(), (open(D+'monsters/chrmine_p.js').read() if os.path.exists(D+'monsters/chrmine_p.js') else 'const CHRMINE25 = {};'), (open(D+'monsters/chrwalk_p.js').read() if os.path.exists(D+'monsters/chrwalk_p.js') else 'const CHRWALK25 = {};'), open(D+'monsters/props/props.js').read(), open(D+'monsters/rooms/rooms.js').read(), open(D+'monsters/mini/mini.js').read(), open(D+'cave/cavetiles8.js').read(), open(D+'cave/props9.js').read(), open(D+'cave/town9.js').read(), open(D+'cave/deco9.js').read(), open(D+'cave/props10.js').read(), open(D+'cave/props16.js').read(), open(D+'cave/props17.js').read(), open(D+'cave/deco18.js').read(), open(D+'cave/chest19.js').read(), open(D+'cave/trap24.js').read(), open(P+'logic5.js').read(), open('logic7.js').read(), open('logic8.js').read(), open('logic9.js').read(), open('logic10.js').read(), open('logic11.js').read(), open('logic12.js').read(), open('logic13.js').read(), open('logic14.js').read(), open('logic15.js').read(), open('logic16.js').read(), open('logic17.js').read(), open('logic18.js').read(), open('logic19.js').read(), open('cave8.js').read(), open('surface9.js').read(), open('src/sfx16.js').read(), open('src/parts8.js').read(), open('src/ui9.js').read(), open('src/ui10.js').read(), open('src/ui11.js').read(), open('src/ui13.js').read(), open('src/ui18.js').read(), open('src/juice19.js').read(), open('src/page20.js').read(), open('src/ux21.js').read(), open('src/bgm19.js').read(), open('src/ui16.js').read(), open('src/fix23.js').read(), open('src/trap24.js').read(), open('src/deco24.js').read(), open('src/peek24.js').read(), open('src/sdf24.js').read(), open('src/room3d24.js').read(), open('src/cave24.js').read(), open('src/cave3d24.js').read(), open('src/kit25.js').read(), open('src/haichi25.js').read(), open('src/peek3d24.js').read(), open('src/chr3d24.js').read(), open('src/night24.js').read(), open('src/battle3d25.js').read(), open('src/inv25.js').read(), open('src/strip24.js').read(), open('src/hi25.js').read(), open('src/back25.js').read(), open('src/day3d25.js').read(), open('src/kakera25.js').read(), open('src/fix25.js').read(), open('src/soul26.js').read(), open('src/open26.js').read(), open('src/off26.js').read(), open('src/meshv26.js').read(), open('src/orbit26.js').read(), (open('src/job27.js').read() if os.path.exists('src/job27.js') else 'const JOB27 = {};'), (open('src/job28.js').read() if os.path.exists('src/job28.js') else 'const JOB28 = {};'), open('src/fp26.js').read(), open('src/fix27.js').read(), open('src/dawn28.js').read(), open('src/talk28.js').read(), open('src/fix28.js').read(), open('src/inv28.js').read(), open('src/bal28.js').read(), open('src/fix29.js').read(), open('src/trap29.js').read()])
# 色違いの子は、どの画面でも色違いの色で描く（img(m.sp, m.evos ...) → simg23(m, m.evos ...)）。地図はもともと色違い対応なので cave は除く
_cv=open('cave8.js').read()
js=js.replace(_cv,'\u0000CAVE\u0000')
js=re.sub(r'(?<![\w.])img\((\w+(?:\.\w+)?)\.sp, \1\.evos', r'simg23(\1, \1.evos', js)
js=js.replace('\u0000CAVE\u0000',_cv)
html='<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="ダンジョン"><meta name="theme-color" content="#120d0a"><link rel="apple-touch-icon" href="icon.png">\n<title>ダンジョンマスター（仮）</title>\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DotGothic16&family=Noto+Sans+JP:wght@400;700&family=Shippori+Mincho+B1:wght@500&family=Zen+Antique&display=swap" rel="stylesheet">\n<style>'+css+'</style>\n</head>\n<body>\n<div id="app"></div>\n<script>\n'+js+'\n</script>\n</body>\n</html>\n'
import os as _os
if _os.environ.get('LAYER'):
    _fp=open('src/fp26.js').read(); extra=(open('src/job29.js').read() if _os.path.exists('src/job29.js') else 'const JOB29 = {};')+'\n'+'\n'.join(open('src30/'+f).read() for f in ['body30data.js','layer30.js','cost31.js','kk30.js','weapon30.js','trait30.js','name30.js','pact30.js','nav30.js','fp30.js','life30.js','night30.js','hero30.js','main30.js','result30.js','yoru30.js','ui30.js','help30.js','yoko30.js','prep37.js','lab3d30.js','first38.js','land39.js','clean39.js','dup39.js','cand41.js','keep42.js','day42.js','lod43.js','no2d44.js','perf45.js','p2_46.js','p3_47.js','fx50.js','cm50.js','rp51.js','ns52.js','form55.js','leg70.js','perf73.js','hunt74.js','ui74.js','vill81.js','yado82.js','room83.js','place84.js','role86.js','settei87.js','talk88.js'])
    assert html.count(_fp)==1
    html=html.replace(_fp, _fp+'\n'+extra).replace('"chika-proto10-v1"','"chika-layer30-v1"').replace('</style>','.lay30tag{position:fixed;left:6px;bottom:6px;z-index:99;background:#5a2d8a;color:#fff;font-size:11px;padding:2px 6px;border-radius:6px;pointer-events:none;opacity:.85}</style>',1)
    # 呼び名をそろえる：2Dの画面も「入口の層・第○層」に（歩く画面と別の名前になっていた）
    _o1='if (i === 0) return "入口" + (r.pol ? POL13[r.pol].icon : ""); if (r.kind === "den") return `第${i}の間${r.pol ? POL13[r.pol].icon : ""}`;'
    assert html.count(_o1)==1
    html=html.replace(_o1,'if (i === 0) return "入口の層" + (r.pol ? POL13[r.pol].icon : ""); if (r.kind === "den") return `第${i}層${r.pol ? POL13[r.pol].icon : ""}`;')
    # 広げると層に広間が増えることを書く（定員と施設の枠しか書いていなかった）
    _o2='<small class="nx">→ 定員${SZ18.cap[sz + 1]}・施設${SZ18.slots[sz + 1]}枠</small>'
    assert html.count(_o2)==1
    html=html.replace(_o2,'<small class="nx">→ 広間がふえる・${COST_ON31 ? "コスト+" + COSTEXP31 : "定員" + SZ18.cap[sz + 1]}・施設${SZ18.slots[sz + 1]}枠</small>')
    # 主の間もリアルタイムで戦うとき（rt版）は、1手ずつの主の攻撃・主への攻撃を止める（リアルタイム側が叩く）
    _o3='if (!N.lord.down) { const tg = inRoom().filter(h => h.pos === L); if (tg.length) {'
    assert html.count(_o3)>=1, html.count(_o3)
    html=html.replace(_o3,'if (!N.lord.down && !(typeof lordRt30 === "function" && lordRt30(N))) { const tg = inRoom().filter(h => h.pos === L); if (tg.length) {')
    _o4='} else if (h.pos === L && !N.lord.down) { let dd'
    assert html.count(_o4)==1, html.count(_o4)
    html=html.replace(_o4,'} else if (h.pos === L && !N.lord.down && !(typeof lordRt30 === "function" && lordRt30(N))) { let dd')
    _o5='if (v.sweep && at.length > 1 && !N2.lord.down && N2.lord.hp > 0)'
    assert html.count(_o5)==1, html.count(_o5)
    html=html.replace(_o5,'if (v.sweep && at.length > 1 && !N2.lord.down && N2.lord.hp > 0 && !(typeof lordRt30 === "function" && lordRt30(N2)))')
    open(_os.environ.get('OUT') or 'chika-layer30.html','w').write(html)
else:
    open('chika-proto10.html','w').write(html)
PY
