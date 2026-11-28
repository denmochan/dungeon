# 悪魔（案A「礼儀正しい悪魔」）と魔王（案A「炎獄の皇帝」）（11/28 本人が2D案から選んだ）
import re, importlib.util, os
spec = importlib.util.spec_from_file_location('gh', 'gen_hero.py'); gh = importlib.util.module_from_spec(spec); spec.loader.exec_module(gh)
flat, metal, COMMON = gh.flat, gh.metal, gh.COMMON

# ---------- 悪魔「宵の公子」（11/28 本人「美形路線」→ 2D案で「1」。骨は脚を2.0倍＝吸血鬼と同じ背の高さ） ----------
DEMON = '// 悪魔（11/28 2D案「宵の公子」）：青白い肌・白い短髪（前髪が片目にかかる）・後ろへ流れる黒い長い角・切れ長の目（目もとは影・顔の絵）・深い青緑の長いコートに銀の刺しゅうと高いえり・黒い手袋・マントのように垂らした翼・しっぽ\n' + COMMON + r'''
float udTri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,nor=cross(ba,ac);
 return sqrt((sign(dot(cross(ba,nor),pa))+sign(dot(cross(cb,nor),pb))+sign(dot(cross(ac,nor),pc))<2.0)?min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.0,1.0)-pa),dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.0,1.0)-pb)),dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.0,1.0)-pc)):dot(nor,pa)*dot(nor,pa)/dot(nor,nor));}
vec2 hero(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r=vec2(1e3,2.0);
 {float hd=sEll(h-vec3(0.0,0.01,0.01),vec3(0.165,0.21,0.19));hd=smin(hd,sEll(h-vec3(0.0,-0.09,0.05),vec3(0.115,0.11,0.12)),0.07);hd=smin(hd,sEll(h-vec3(0.0,-0.04,0.17),vec3(0.018,0.026,0.02)),0.025);
  hd=smin(hd,sTap(p,J[1]+vec3(0.0,0.05,-0.01),H+vec3(0.0,-0.16,-0.04),0.058,0.052),0.04);r=U(r,vec2(hd,2.0));}
 r=U(r,vec2(sTap(e,vec3(0.15,0.0,-0.02),vec3(0.24,0.06,-0.08),0.03,0.005),2.0));   // とがった耳
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;float hn=smin(sTap(h,vec3(0.09*sg,0.14,0.04),vec3(0.17*sg,0.33,-0.1),0.045,0.034),sTap(h,vec3(0.17*sg,0.33,-0.1),vec3(0.22*sg,0.42,-0.46),0.034,0.004),0.02);r=U(r,vec2(hn,23.0));}   // 後ろへ流れる黒い長い角
 r=U(r,vec2(sTap(e,vec3(0.03,0.045,0.188),vec3(0.11,0.052,0.168),0.012,0.008),26.0));   // 細い眉
 {float hr=max(sEll(h-vec3(0.0,0.04,-0.02),vec3(0.185,0.225,0.21)),-max(h.y-0.06,-0.04-h.z));hr=max(hr,-(h.y+0.14));
  hr=smin(hr,sTap(h,vec3(0.02,0.18,0.12),vec3(-0.12,0.1,0.17),0.05,0.012),0.03);hr=smin(hr,sTap(h,vec3(0.06,0.18,0.1),vec3(0.17,0.1,0.1),0.04,0.01),0.03);hr+=0.004*sin(h.x*70.0+h.y*30.0);r=U(r,vec2(hr,24.0));}   // 白い短髪（前髪が片目にかかる）
 for(int s=0;s<2;s++){vec3 a=s==0?J[3]:J[6],b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];vec3 d=normalize(c-b);r=U(r,vec2(sTap(p,a,b,0.072,0.062),6.0));r=U(r,vec2(sTap(p,b,c-d*0.04,0.062,0.07),6.0));r=U(r,vec2(sTap(p,c-d*0.07,c-d*0.045,0.075,0.077),13.0));r=U(r,vec2(sEll(p-c-d*0.03,vec3(0.048,0.058,0.042)),7.0));}   // そで・銀のそで口・黒い手袋
 for(int s=0;s<2;s++){vec3 a=s==0?J[9]:J[12],b=s==0?J[10]:J[13],c=s==0?J[11]:J[14];r=U(r,vec2(min(sTap(p,a,b,0.08,0.062),sTap(p,b,c,0.062,0.048)),4.0));vec3 ft=vec3(c.x,0.0,c.z);r=U(r,vec2(smin(sTap(p,vec3(c.x,0.16,c.z),vec3(c.x,0.06,c.z),0.05,0.05),sEll(p-ft-vec3(0.0,0.045,0.08),vec3(0.055,0.045,0.15)),0.03),5.0));}   // 脚と黒いくつ
 {vec3 q=p-J[0];float t=clamp((J[1].y-p.y)/J[1].y,0.0,1.0);float rr=length(q.xz*vec2(1.0,1.2));float an=atan(q.x,q.z);float ch=sEll(p-J[1]-vec3(0.0,-0.06,0.0),vec3(0.23,0.22,0.17));
  float co=max(rr-(0.19+0.12*t+0.1*t*t)-0.01*sin(an*6.0)*t,max(p.y-J[1].y,0.12-p.y));co=smin(co,ch,0.08);co=max(co,-max(abs(q.x)-0.02-0.12*smoothstep(0.55,0.0,p.y),-q.z));r=U(r,vec2(co,16.0));}   // 長いコート（前は下で開く）
 {vec3 q=p-J[1]-vec3(0.0,0.1,-0.03);float cl=max(abs(sEll(q,vec3(0.2,0.2,0.18)))-0.014,max(-q.y-0.03,q.y-0.15));cl=max(cl,-(q.z-0.04+0.6*q.y));r=U(r,vec2(cl,17.0));}   // 高いえり
 r=U(r,vec2(band(p-J[0]-vec3(0.0,0.05,0.0),0.2,0.17,0.025),21.0));r=U(r,vec2(hbx(p-J[0]-vec3(0.0,0.05,0.17),vec3(0.025,0.022,0.008))-0.004,18.0));   // ベルトと銀のバックル
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 B=J[1];vec3 A=B+vec3(0.14*sg,0.08,-0.12),E=B+vec3(0.36*sg,0.34,-0.2),T=B+vec3(0.48*sg,0.1,-0.24),F1=B+vec3(0.46*sg,-0.5,-0.26),F2=B+vec3(0.3*sg,-0.68,-0.22),F3=B+vec3(0.14*sg,-0.5,-0.18);
  float bn=min(sTap(p,A,E,0.03,0.022),sTap(p,E,T,0.022,0.01));bn=min(bn,min(sTap(p,T,F1,0.016,0.006),sTap(p,E,F2,0.014,0.005)));r=U(r,vec2(bn,25.0));
  float mb=min(min(udTri(p,A,E,F3),udTri(p,E,F2,F3)),min(udTri(p,E,F1,F2),udTri(p,E,T,F1)))-0.01;mb=max(mb,-(length(p-mix(F1,F2,0.5)-vec3(0.0,-0.08,0.0))-0.09));mb=max(mb,-(length(p-mix(F2,F3,0.5)-vec3(0.0,-0.08,0.0))-0.08));r=U(r,vec2(mb,22.0));}   // マントのように垂らした翼
 {vec3 a=J[0]+vec3(0.0,-0.05,-0.17),b=J[0]+vec3(0.16,-0.5,-0.36),c=J[0]+vec3(0.36,-0.62,-0.26);float tl=smin(sTap(p,a,b,0.028,0.02),sTap(p,b,c,0.02,0.014),0.02);vec3 q=p-c-vec3(0.05,0.03,0.0);tl=min(tl,max(sEll(q,vec3(0.055,0.055,0.014)),dot(q,normalize(vec3(-1.0,-1.0,0.0)))-0.028));r=U(r,vec2(tl,25.0));}   // しっぽ
 return r;}
vec2 xmod(vec2 b,vec3 p){return hero(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 h=p-J[2];
''' + ''.join(' if(m>%.1f){%s}\n' % (m - 0.5, c) for m, c in sorted({
    28: 'return vec4(pow(vec3(0.82,0.5,1.0),vec3(2.2))*3.0,0.6);',
    26: flat(0.14, 0.12, 0.18, 0.2, 0.0),
    25: flat(0.16, 0.1, 0.22, 0.3, 0.1),
    24: 'vec3 c=mix(vec3(0.8,0.8,0.81),vec3(0.98,0.98,0.99),smoothstep(-0.2,0.9,n.y))*(0.85+0.15*sin(h.x*70.0+h.y*30.0));return vec4(pow(c,vec3(2.2)),0.4);',
    23: 'vec3 c=vec3(0.06,0.05,0.08)*(0.5+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);return vec4(pow(c,vec3(2.2)),0.8);',
    22: 'vec3 c=mix(vec3(0.1,0.06,0.16),vec3(0.24,0.14,0.32),sh)*(0.85+0.2*fbm(p*8.0));return vec4(pow(c,vec3(2.2)),0.4);',
    21: flat(0.08, 0.07, 0.09, 0.5),
    18: metal(0.82, 0.85, 0.9),
    17: 'vec3 c=vec3(0.12,0.27,0.3)*(0.74+0.34*sh);c=mix(c,vec3(0.78,0.82,0.86),seam(fract(p.y*14.0)-0.5,0.08)*0.6);return vec4(pow(c,vec3(2.2)),0.35);',
    16: 'vec3 c=vec3(0.11,0.25,0.28)*(0.74+0.34*sh)*(0.9+0.15*fbm(p*8.0));float em=seam(abs(p.x)-0.03,0.01)*step(0.0,p.z)+seam(sin((p.y*9.0)+abs(p.x)*12.0),0.06)*step(0.0,p.z)*step(abs(p.x),0.22)*step(0.5,p.y);c=mix(c,vec3(0.8,0.84,0.88),min(1.0,em)*0.8);return vec4(pow(c,vec3(2.2)),0.35);',
    13: metal(0.82, 0.85, 0.9),
    7: flat(0.06, 0.05, 0.07, 0.4, 0.05),
    6: 'vec3 c=vec3(0.11,0.25,0.28)*(0.74+0.34*sh)*(0.9+0.15*fbm(p*8.0));return vec4(pow(c,vec3(2.2)),0.35);',
    5: 'vec3 c=vec3(0.06,0.05,0.07)*(0.55+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.5+n.z*0.6),10.0);return vec4(pow(c,vec3(2.2)),0.8);',
    4: flat(0.08, 0.07, 0.1, 0.3, 0.1),
    2: 'vec3 c=vec3(0.8,0.82,0.95)*(0.78+0.3*sh);c*=1.0-0.5*smoothstep(0.012,0.0,abs(h.y+0.1))*step(0.1,h.z)*step(abs(h.x),0.035);return vec4(pow(c,vec3(2.2)),0.2);',   # 青白い肌（目もとは影）
}.items(), reverse=True)) + ' return vec4(1.0);}\n'
open('xtra/demon.glsl', 'w').write(DEMON)

# ---------- 魔王「炎獄の皇帝」：冥王の形に、炎と獣を足す ----------
src = open('xtra/underlord.glsl').read()
src = src.replace(src.split('\n', 1)[0], '// 魔王（11/28 本人「美形路線」→ 2D案「黒曜の覇王」）：冥王の形（顔の右半分が骨の仮面・角の黒い王冠・高いえり・赤い裏地のマント）に、黒の長髪（毛先が燃えさし）・溶岩のひびの黒い鎧・肩よろいの黒いとげ・すその炎・琥珀の胸の玉を足した', 1)
ADD = r'''
 for(int k=0;k<9;k++){float a=float(k)*0.7-2.8;vec3 b0=J[0]+vec3(0.3*sin(a),0.0,0.3*cos(a)-0.08);b0.y=0.03;float hk=0.16+0.08*fract(float(k)*0.618);r=U(r,vec2(sTap(p,b0,b0+vec3(0.02*sin(float(k)*3.0),hk,0.0),0.05,0.004),29.0));}   // すその炎

 for(int s=0;s<2;s++){vec3 sh=s==0?J[3]:J[6];float sg=s==0?-1.0:1.0;for(int k=0;k<3;k++){vec3 b0=sh+vec3((0.02+0.05*float(k))*sg,0.14,-0.06+0.06*float(k));r=U(r,vec2(sTap(p,b0,b0+vec3(0.08*sg,0.16-0.03*float(k),-0.02),0.03,0.004),30.0));}}   // 肩よろいの黒いとげ
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;for(int k=0;k<3;k++){float fk=float(k);vec3 a=H+vec3((0.13+0.02*fk)*sg,0.0,0.06-0.08*fk),b=H+vec3((0.17+0.03*fk)*sg,-0.38,0.08-0.1*fk),c=H+vec3((0.19+0.04*fk)*sg,-0.62-0.06*fk,0.04-0.12*fk);float hl=smin(sTap(p,a,b,0.04,0.034),sTap(p,b,c,0.034,0.012),0.03);r=U(r,vec2(hl,(p.y<c.y+0.1)?29.0:24.0));}}   // 黒の長髪（毛先が燃えさし）
'''
i = src.find('\n return r;}\nvec2 xmod')
src = src[:i] + ADD + src[i:]
src = src.replace('vec4 xcol(vec3 p,vec3 n,float m){', 'vec4 xcol0(vec3 p,vec3 n,float m){', 1)
src += r'''vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 if(m>29.5){vec3 c=vec3(0.1,0.08,0.12)*(0.5+0.62*sh)+vec3(0.3)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);return vec4(pow(c,vec3(2.2)),0.9);}   // 黒いとげ
 if(m>28.5){float t=fbm(p*12.0);vec3 c=mix(vec3(1.0,0.35,0.05),vec3(1.0,0.85,0.35),smoothstep(0.3,0.8,t));return vec4(pow(c,vec3(2.2))*1.9,0.6);}   // 炎
 if(m>27.5)return vec4(pow(vec3(1.0,0.62,0.12),vec3(2.2))*1.8,0.9);   // 琥珀の玉・目の奥の光
 vec4 c=xcol0(p,n,m);
 if((m>15.5&&m<17.5)||(m>19.5&&m<20.5)||(m>3.5&&m<4.5)){float lv=seam(fbm(p*5.0)-0.5,0.018)*step(0.42,fbm(p*2.2+3.0));c.rgb=mix(c.rgb,pow(vec3(1.0,0.4,0.08),vec3(2.2))*1.8,lv);}   // 溶岩のひび
 return c;}
'''
src = src.replace('vec3(0.6,0.05,0.1),0.3,0.12)', 'vec3(0.6,0.05,0.1),0.3,0.12)')
open('xtra/maou.glsl', 'w').write(src)
print('ok')
