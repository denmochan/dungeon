# 悪魔（案A「礼儀正しい悪魔」）と魔王（案A「炎獄の皇帝」）（11/28 本人が2D案から選んだ）
import re, importlib.util, os
spec = importlib.util.spec_from_file_location('gh', 'gen_hero.py'); gh = importlib.util.module_from_spec(spec); spec.loader.exec_module(gh)
flat, metal, COMMON = gh.flat, gh.metal, gh.COMMON

# ---------- 悪魔「礼儀正しい悪魔」（骨は脚を1.6倍・約4頭身） ----------
DEMON = '// 悪魔（11/28 2D案A「礼儀正しい悪魔」）：紫の肌・みがいた巻き角・とがった耳・黄色い目と寄せた眉・牙の笑い・ベストと金のボタン・白いえりに赤い蝶ネクタイ・白い手袋・黒いズボンととがったくつ・コウモリの翼・先がとがったしっぽ\n' + COMMON + r'''
float udTri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,nor=cross(ba,ac);
 return sqrt((sign(dot(cross(ba,nor),pa))+sign(dot(cross(cb,nor),pb))+sign(dot(cross(ac,nor),pc))<2.0)?min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa),dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb)),dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc)):dot(nor,pa)*dot(nor,pa)/dot(nor,nor));}
vec2 hero(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r=headN(p);
 r=U(r,vec2(sTap(e,vec3(0.16,0.0,-0.01),vec3(0.3,0.08,-0.06),0.035,0.006),2.0));   // とがった耳
 {float hn=sTap(e,vec3(0.1,0.13,0.0),vec3(0.18,0.24,-0.06),0.042,0.036);hn=smin(hn,sTap(e,vec3(0.18,0.24,-0.06),vec3(0.27,0.2,-0.08),0.036,0.03),0.02);hn=smin(hn,sTap(e,vec3(0.27,0.2,-0.08),vec3(0.29,0.08,-0.02),0.03,0.022),0.02);hn=smin(hn,sTap(e,vec3(0.29,0.08,-0.02),vec3(0.25,0.03,0.07),0.022,0.006),0.015);hn+=0.003*sin(length(e-vec3(0.2,0.15,-0.04))*160.0);r=U(r,vec2(hn,23.0));}   // みがいた巻き角（ふし）
 r=U(r,vec2(sEll(e-vec3(0.065,-0.01,0.168),vec3(0.03,0.02,0.014)),28.0));r=U(r,vec2(sTap(e,vec3(0.025,0.035,0.175),vec3(0.11,0.06,0.155),0.014,0.01),26.0));   // 黄色い目と、寄せた眉
 {float mo=min(sTap(h,vec3(-0.06,-0.105,0.172),vec3(0.0,-0.115,0.178),0.011,0.011),sTap(h,vec3(0.0,-0.115,0.178),vec3(0.07,-0.09,0.17),0.011,0.011));r=U(r,vec2(mo,26.0));for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;r=U(r,vec2(sTap(h,vec3(0.035*sg,-0.105,0.175),vec3(0.035*sg,-0.14,0.172),0.012,0.003),19.0));}}   // 笑った口と牙
 {float hr=max(sEll(h-vec3(0.0,0.05,-0.03),vec3(0.19,0.19,0.19)),-max(h.y-0.08+0.3*max(0.0,0.05-abs(h.x)),-h.z-0.02));hr=max(hr,-(h.y+0.08));r=U(r,vec2(hr,24.0));}   // なでつけた黒髪
 r=U(r,armsN(p,0.07,0.06,2.0,2.0,7.0));   // 紫の腕と白い手袋
 for(int s=0;s<2;s++){vec3 b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];r=U(r,vec2(sTap(p,mix(b,c,0.8),mix(b,c,0.88),0.07,0.072),7.0));}   // 手袋の口
 r=U(r,legsN(p,0.09,4.0));r=U(r,bootsN(p,0.09,0.16,5.0,10.0,5.0,0.0,1.6));
 float ch=sEll(p-J[1]-vec3(0.0,-0.06,0.0),vec3(0.24,0.23,0.17));ch=smin(ch,sEll(p-J[0]-vec3(0.0,0.1,0.0),vec3(0.18,0.16,0.14)),0.1);r=U(r,vec2(ch,16.0));   // 胴（シャツ）
 {vec3 q=p-J[1];float vs=sEll(q-vec3(0.0,-0.08,0.0),vec3(0.25,0.25,0.18));vs=smin(vs,sEll(p-J[0]-vec3(0.0,0.1,0.0),vec3(0.19,0.17,0.15)),0.08);float w=0.015+0.22*max(0.0,q.y+0.3);vs=max(vs,-max(abs(q.x)-w,-q.z));vs=max(vs,-(q.y+0.48));r=U(r,vec2(vs,17.0));   // ベスト（前がV字にあく）
  for(int k=0;k<3;k++){r=U(r,vec2(length(p-J[1]-vec3(0.0,-0.2-0.07*float(k),0.168))-0.014,18.0));}}
 {vec3 q=p-J[1]-vec3(0.0,0.06,0.0);float cl=max(abs(sEll(q,vec3(0.16,0.08,0.14)))-0.012,-(q.y+0.02));r=U(r,vec2(cl,19.0));   // 白いえり
  vec3 b=p-J[1]-vec3(0.0,0.02,0.15);float bt=min(sEll(vec3(abs(b.x)-0.035,b.y,b.z),vec3(0.04,0.028,0.02)),sEll(b,vec3(0.016,0.016,0.018)));r=U(r,vec2(bt,20.0));}   // 赤い蝶ネクタイ
 r=U(r,vec2(band(p-J[0]-vec3(0.0,0.03,0.0),0.185,0.15,0.025),21.0));r=U(r,vec2(hbx(p-J[0]-vec3(0.0,0.03,0.152),vec3(0.025,0.022,0.008))-0.004,18.0));   // ベルトと金のバックル
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 B=J[1];vec3 A=B+vec3(0.1*sg,0.05,-0.15),E=B+vec3(0.42*sg,0.42,-0.3),T=B+vec3(0.8*sg,0.3,-0.36),F1=B+vec3(0.78*sg,-0.12,-0.32),F2=B+vec3(0.52*sg,-0.25,-0.25),F3=B+vec3(0.26*sg,-0.18,-0.2);
  float bn=min(sTap(p,A,E,0.03,0.022),sTap(p,E,T,0.022,0.008));bn=min(bn,min(sTap(p,E,F1,0.016,0.006),sTap(p,E,F2,0.016,0.006)));r=U(r,vec2(bn,25.0));
  float mb=min(min(udTri(p,A,E,F3),udTri(p,E,F2,F3)),min(udTri(p,E,F1,F2),udTri(p,E,T,F1)))-0.01;mb=max(mb,-(length(p-mix(F1,F2,0.5)-vec3(0.06*sg,-0.08,0.0))-0.12));mb=max(mb,-(length(p-mix(F2,F3,0.5)-vec3(0.03*sg,-0.07,0.0))-0.1));mb=max(mb,-(length(p-mix(T,F1,0.5)-vec3(0.08*sg,-0.04,0.0))-0.1));r=U(r,vec2(mb,22.0));}   // コウモリの翼
 {vec3 a=J[0]+vec3(0.0,-0.02,-0.15),b=J[0]+vec3(0.14,-0.35,-0.36),c=J[0]+vec3(0.36,-0.42,-0.3);float tl=smin(sTap(p,a,b,0.03,0.022),sTap(p,b,c,0.022,0.016),0.02);vec3 q=p-c-vec3(0.05,0.03,0.0);tl=min(tl,max(sEll(q,vec3(0.06,0.06,0.015)),dot(q,normalize(vec3(-1.0,-1.0,0.0)))-0.03));r=U(r,vec2(tl,15.5+0.0));}   // 先がとがったしっぽ
 return r;}
vec2 xmod(vec2 b,vec3 p){return hero(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
''' + ''.join(' if(m>%.1f){%s}\n' % (m - 0.5, c) for m, c in sorted({
    28: 'return vec4(pow(vec3(1.0,0.85,0.2),vec3(2.2))*1.9,0.6);',   # 黄色い目
    26: flat(0.16, 0.06, 0.18, 0.2, 0.0),   # 眉・口
    25: flat(0.3, 0.18, 0.36, 0.3, 0.1),   # 翼の骨
    24: flat(0.1, 0.08, 0.12, 0.45, 0.2, 40.0),   # 黒髪
    23: 'vec3 c=vec3(0.93,0.88,0.76)*(0.55+0.55*sh)+vec3(0.35)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);c*=0.9+0.12*fbm(p*30.0);return vec4(pow(c,vec3(2.2)),0.9);',   # みがいた角
    22: 'vec3 c=mix(vec3(0.2,0.1,0.26),vec3(0.38,0.22,0.46),sh)*(0.85+0.2*fbm(p*8.0));return vec4(pow(c,vec3(2.2)),0.4);',   # 翼の膜
    21: flat(0.1, 0.08, 0.1, 0.5),   # ベルト
    20: flat(0.8, 0.1, 0.16, 0.4, 0.05),   # 蝶ネクタイ
    19: flat(0.96, 0.95, 0.94, 0.2, 0.03),   # えり
    18: metal(0.95, 0.76, 0.3),   # 金のボタン・バックル
    17: 'vec3 c=vec3(0.2,0.13,0.26)*(0.74+0.34*sh)*(0.9+0.15*fbm(p*vec3(40.0,8.0,40.0)));return vec4(pow(c,vec3(2.2)),0.35);',   # ベスト（細いたての筋）
    16: flat(0.92, 0.9, 0.9, 0.2, 0.03),   # シャツ
    15: flat(0.56, 0.36, 0.66, 0.3, 0.06),   # しっぽ
    13: metal(0.95, 0.76, 0.3),   # くつの金具
    10: flat(0.06, 0.05, 0.06, 0.6),   # くつ底
    7: flat(0.96, 0.95, 0.94, 0.2, 0.03),   # 白い手袋
    5: 'vec3 c=vec3(0.08,0.07,0.09)*(0.55+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.5+n.z*0.6),10.0);return vec4(pow(c,vec3(2.2)),0.8);',   # みがいたくつ
    4: flat(0.12, 0.1, 0.14, 0.3, 0.1),   # 黒いズボン
    2: flat(0.62, 0.42, 0.74, 0.3, 0.06),   # 紫の肌
}.items(), reverse=True)) + ' return vec4(1.0);}\n'
open('xtra/demon.glsl', 'w').write(DEMON)

# ---------- 魔王「炎獄の皇帝」：冥王の形に、炎と獣を足す ----------
src = open('xtra/underlord.glsl').read()
src = src.replace(src.split('\n', 1)[0], '// 魔王（11/28 本人が2D案A「炎獄の皇帝」を選んだ）：冥王の形（顔の右半分がガイコツ・高いえり・赤い裏地のマント）に、燃える角の王冠・溶岩のひびの黒い鎧・肩の炎の獣の頭・すその炎・琥珀の胸の玉を足した', 1)
ADD = r'''
 for(int s=0;s<2;s++){vec3 sh=s==0?J[3]:J[6];float sg=s==0?-1.0:1.0;vec3 c=sh+vec3(0.06*sg,0.13,0.08);float bh=sEll(p-c,vec3(0.1,0.09,0.1));bh=smin(bh,sEll(p-c-vec3(0.0,-0.03,0.09),vec3(0.06,0.05,0.06)),0.03);bh=max(bh,-sEll(p-c-vec3(0.0,-0.06,0.13),vec3(0.04,0.015,0.04)));r=U(r,vec2(bh,30.0));   // 肩の炎の獣の頭
  for(int k=0;k<2;k++){float kx=k==0?-1.0:1.0;r=U(r,vec2(length(p-c-vec3(0.035*kx,0.02,0.085))-0.016,31.0));}
  for(int k=0;k<5;k++){float a=-1.3+0.65*float(k);vec3 b0=c+vec3(0.08*sin(a),0.04,0.08*cos(a)-0.04);r=U(r,vec2(sTap(p,b0,b0+vec3(0.04*sin(a),0.12+0.04*cos(float(k)),-0.06),0.035,0.004),29.0));}}   // 獣のたてがみの炎
 {vec3 q=h-vec3(0.0,0.17,-0.01);for(int k=0;k<5;k++){float a=-0.9+0.45*float(k);vec3 b0=vec3(0.18*sin(a),0.1,0.19*cos(a));r=U(r,vec2(sTap(q,b0,b0+vec3(0.02*sin(a),0.2+0.1*(1.0-abs(a)),-0.04),0.04,0.004),29.0));}}   // 王冠の炎
 for(int k=0;k<9;k++){float a=-2.2+0.55*float(k);float rr=0.6+0.05*sin(float(k)*2.3);vec3 b0=vec3(rr*sin(a),0.03,-rr*cos(a)*0.87+J[1].z-0.06);r=U(r,vec2(sTap(p,b0,b0+vec3(0.0,0.16+0.08*sin(float(k)*1.7),0.0),0.06,0.004),29.0));}   // マントのすその炎
'''
i = src.find('\n return r;}\nvec2 xmod')
src = src[:i] + ADD + src[i:]
src = src.replace('vec4 xcol(vec3 p,vec3 n,float m){', 'vec4 xcol0(vec3 p,vec3 n,float m){', 1)
src += r'''vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 if(m>30.5)return vec4(pow(vec3(1.0,0.3,0.1),vec3(2.2))*2.0,0.6);   // 獣の目
 if(m>29.5){vec3 c=vec3(0.5,0.32,0.16)*(0.5+0.62*sh)+vec3(0.25)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);return vec4(pow(c,vec3(2.2)),0.9);}   // 獣の頭（青銅）
 if(m>28.5){float t=fbm(p*12.0);vec3 c=mix(vec3(1.0,0.35,0.05),vec3(1.0,0.85,0.35),smoothstep(0.3,0.8,t));return vec4(pow(c,vec3(2.2))*1.9,0.6);}   // 炎
 if(m>27.5)return vec4(pow(vec3(1.0,0.62,0.12),vec3(2.2))*1.8,0.9);   // 琥珀の玉・目の奥の光
 vec4 c=xcol0(p,n,m);
 if((m>15.5&&m<17.5)||(m>19.5&&m<20.5)||(m>3.5&&m<4.5)){float lv=seam(fbm(p*5.0)-0.5,0.018)*step(0.42,fbm(p*2.2+3.0));c.rgb=mix(c.rgb,pow(vec3(1.0,0.4,0.08),vec3(2.2))*1.8,lv);}   // 溶岩のひび
 return c;}
'''
src = src.replace('vec3(0.6,0.05,0.1),0.3,0.12)', 'vec3(0.6,0.05,0.1),0.3,0.12)')
open('xtra/maou.glsl', 'w').write(src)
print('ok')
