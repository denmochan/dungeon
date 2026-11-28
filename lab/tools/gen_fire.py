# 火トカゲ（案B「炎のヤモリ」）とイフリート（案A「炎の魔人」）（11/28 本人が2D案から「3」）
import importlib.util
spec = importlib.util.spec_from_file_location('gh', 'gen_hero.py'); gh = importlib.util.module_from_spec(spec); spec.loader.exec_module(gh)
flat, metal, COMMON = gh.flat, gh.metal, gh.COMMON

def cols(d):
    return ''.join(' if(m>%.1f){%s}\n' % (m - 0.5, c) for m, c in sorted(d.items(), reverse=True)) + ' return vec4(1.0);}\n'

FLAME = 'float t=clamp(%s,0.0,1.0);vec3 c=mix(vec3(1.0,0.3,0.02),vec3(1.0,0.66,0.08),t)*(0.85+0.3*fbm(p*9.0));return vec4(pow(c,vec3(2.2))*1.05,0.0);'

# ---------- 火トカゲ「炎のヤモリ」：骨は四つ足（J1 頭・J2 腰・J3/J4 尾・J5〜8 足）。材質はすべて15未満（点で重みをつける） ----------
SAL = '// 火トカゲ（11/28 2D案B「炎のヤモリ」）：細い赤橙の体・背中に炎のたてがみ・大きな金の目（たての瞳）・丸い指先・クリーム色の腹・巻いた尾\n' + COMMON + r'''
vec2 sal(vec3 p){vec2 r=vec2(1e3,1.0);vec3 C=vec3(0.0,0.21,0.3),Hp=J[2]+vec3(0.0,-0.03,0.04);
 {float bd=sTap(p,Hp,C,0.16,0.17);bd=smin(bd,sEll(p-mix(Hp,C,0.5),vec3(0.21,0.14,0.44)),0.06);bd=smin(bd,sTap(p,C,J[1]+vec3(0.0,-0.01,-0.06),0.15,0.12),0.06);   // 胴と首
  vec3 h=p-J[1];float hd=sEll(h-vec3(0.0,0.03,0.06),vec3(0.2,0.13,0.23));hd=smin(hd,sEll(h-vec3(0.0,0.0,0.18),vec3(0.15,0.08,0.14)),0.05);bd=smin(bd,hd,0.05);   // 平たい頭
  float tl=smin(sTap(p,Hp,J[3],0.12,0.075),sTap(p,J[3],J[4],0.075,0.035),0.04);tl=smin(tl,sTap(p,J[4],J[4]+vec3(0.0,0.13,0.08),0.035,0.018),0.03);tl=smin(tl,sTap(p,J[4]+vec3(0.0,0.13,0.08),J[4]+vec3(0.0,0.2,0.0),0.018,0.012),0.02);bd=smin(bd,tl,0.05);   // 先が巻いた尾
  r=U(r,vec2(bd,2.0));}
 for(int i=0;i<4;i++){vec3 f=i==0?J[5]:i==1?J[6]:i==2?J[7]:J[8];float sx=sign(f.x);vec3 a=vec3(sx*0.12,0.2,f.z*0.9),e=vec3(sx*0.3,0.24,f.z+0.02),ft=f+vec3(0.0,0.04,0.0);
  r=U(r,vec2(smin(sTap(p,a,e,0.09,0.07),sTap(p,e,ft,0.07,0.055),0.03),2.0));
  for(int k=0;k<4;k++){float an=(float(k)-1.5)*0.55+(f.z>0.0?0.35:-0.2)*sx;vec3 d=vec3(sin(an)*sx,0.0,cos(an)*(f.z>0.0?1.0:0.6));vec3 tp=ft+d*0.1-vec3(0.0,0.02,0.0);r=U(r,vec2(min(sTap(p,ft,tp,0.026,0.018),length(p-tp)-0.032),13.0));}}   // 足と丸い指先
 {vec3 h=p-J[1];vec3 e=vec3(abs(h.x),h.y,h.z);vec3 E=vec3(0.12,0.12,0.13);r=U(r,vec2(length(e-E)-0.078,12.0));vec3 dr=normalize(vec3(0.55,0.35,0.76));r=U(r,vec2(sEll(e-E-dr*0.07,vec3(0.014,0.048,0.014)),11.0));   // 大きな金の目とたての瞳
  r=U(r,vec2(sEll(e-vec3(0.04,0.06,0.315),vec3(0.01,0.008,0.008)),11.0));}   // 鼻の穴
 for(int i=0;i<5;i++){float t=float(i)/4.0;vec3 b=mix(Hp+vec3(0.0,0.11,0.06),C+vec3(0.0,0.12,0.02),t);float hh=0.2+0.12*sin(t*3.14);vec3 tp=b+vec3(0.025*sin(float(i)*2.3),hh,-0.1);r=U(r,vec2(smin(sTap(p,b,mix(b,tp,0.45)+vec3(0.0,0.0,0.03),0.065,0.045),sTap(p,mix(b,tp,0.45)+vec3(0.0,0.0,0.03),tp,0.045,0.004),0.03),14.0));}   // 背中の炎のたてがみ
 return r;}
vec2 xmod(vec2 b,vec3 p){return sal(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 h=p-J[1];
''' + cols({
    14: FLAME % '(p.y-0.3)/0.3',
    13: flat(1.0, 0.8, 0.5, 0.3, 0.05),
    12: 'vec3 c=vec3(1.0,0.78,0.15)*(0.85+0.25*sh);return vec4(pow(c,vec3(2.2))*1.3,0.7);',
    11: flat(0.06, 0.03, 0.02, 0.6, 0.0),
    2: 'float bl=smoothstep(0.1,-0.5,n.y);vec3 c=mix(vec3(0.9,0.3,0.12),vec3(1.0,0.78,0.48),bl)*(0.74+0.34*sh)*(0.9+0.18*fbm(p*14.0));'
       'float sp=step(0.72,fbm(p*7.0))*step(0.2,n.y);c=mix(c,vec3(0.55,0.12,0.06),sp*0.6);'
       'c*=1.0-0.75*(1.0-smoothstep(0.0,0.008,abs(h.y+0.01+0.25*h.x*h.x)))*step(0.12,h.z)*step(abs(h.x),0.13);'   # 口の線
       'return vec4(pow(c,vec3(2.2)),0.35);',
})
open('xtra/salamander.glsl', 'w').write(SAL)

# ---------- イフリート「炎の魔人」：骨はインプ。脚は作らず、腰から下は炎の渦。こぶしで戦う ----------
IFR = '// イフリート（11/28 2D案A「炎の魔人」）：赤橙の筋肉の上半身・脚はなく腰から下は炎の渦・燃える髪と黒い角・光る目と怒った眉・金の腕輪と切れた鎖・帯\n' + COMMON + r'''
float tor(vec3 q,float R,float r){return length(vec2(length(q.xy)-R,q.z))-r;}
vec2 ifr(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r=vec2(1e3,1.0);
 {float bd=sEll(p-J[1]-vec3(0.0,-0.03,-0.02),vec3(0.3,0.2,0.19));bd=smin(bd,sEll(p-J[0]-vec3(0.0,0.12,0.0),vec3(0.19,0.17,0.15)),0.1);
  for(int s=0;s<2;s++){vec3 q=p-J[1]-vec3((s==0?-1.0:1.0)*0.11,0.02,0.15);bd=smin(bd,sEll(q,vec3(0.12,0.09,0.06)),0.05);}   // 胸の筋肉
  for(int s=0;s<2;s++)bd=smin(bd,length(p-(s==0?J[3]:J[6]))-0.12,0.06);   // 肩
  bd=smin(bd,sTap(p,J[1]+vec3(0.0,0.1,0.0),H+vec3(0.0,-0.14,-0.03),0.1,0.085),0.05);r=U(r,vec2(bd,2.0));}
 {float hd=sEll(h-vec3(0.0,0.0,0.0),vec3(0.16,0.18,0.16));hd=smin(hd,sEll(h-vec3(0.0,-0.09,0.04),vec3(0.13,0.1,0.13)),0.05);hd=smin(hd,sEll(h-vec3(0.0,0.05,0.1),vec3(0.14,0.04,0.07)),0.04);   // 頭・あご・まゆの出っぱり
  hd=smin(hd,sEll(h-vec3(0.0,-0.02,0.16),vec3(0.03,0.03,0.03)),0.03);r=U(r,vec2(hd,15.0));}
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;float hn=smin(sTap(h,vec3(0.11*sg,0.1,0.0),vec3(0.24*sg,0.17,-0.03),0.05,0.035),sTap(h,vec3(0.24*sg,0.17,-0.03),vec3(0.27*sg,0.34,-0.07),0.035,0.004),0.02);r=U(r,vec2(hn,23.0));}   // 黒い角
 r=U(r,vec2(sEll(e-vec3(0.062,0.01,0.148),vec3(0.035,0.012,0.014)),28.0));   // 光る目
 r=U(r,vec2(sTap(e,vec3(0.02,0.028,0.165),vec3(0.11,0.058,0.14),0.015,0.011),26.0));   // 怒った眉
 {float fl=1e3;for(int i=0;i<9;i++){float a2=float(i)*0.7-0.3;vec3 s=vec3(sin(a2)*0.13,0.13+0.03*cos(a2*2.0),cos(a2)*0.08-0.06);vec3 tp=s+vec3(sin(a2)*0.07,0.26+0.12*fract(float(i)*0.618),-0.08);fl=min(fl,smin(sTap(h,s,mix(s,tp,0.5),0.075,0.05),sTap(h,mix(s,tp,0.5),tp,0.05,0.004),0.02));}r=U(r,vec2(fl,24.0));}   // 燃える髪
 for(int s=0;s<2;s++){vec3 a=s==0?J[3]:J[6],b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];vec3 d=normalize(c-b);
  float ar=smin(sTap(p,a,b,0.105,0.085),sEll(p-mix(a,b,0.45),vec3(0.12,0.1,0.115)),0.04);ar=smin(ar,sTap(p,b,c,0.085,0.075),0.04);ar=smin(ar,sEll(p-c-d*0.05,vec3(0.085,0.08,0.085)),0.03);r=U(r,vec2(ar,3.0));   // 太い腕とこぶし
  r=U(r,vec2(sTap(p,mix(b,c,0.5),mix(b,c,0.88),0.1,0.1),9.0));   // 金の腕輪
  vec3 L=mix(b,c,0.7)+vec3(0.0,-0.1,0.0);for(int k=0;k<3;k++){vec3 q=p-L-vec3(0.0,-0.055*float(k),0.0);q=k==1?q.zyx:q;r=U(r,vec2(tor(q.xzy*vec3(1.0,1.0,0.75),0.026,0.009),8.0));}}   // 切れた鎖
 r=U(r,vec2(band(p-J[0]-vec3(0.0,0.07,0.0),0.21,0.17,0.045),21.0));r=U(r,vec2(hbx(p-J[0]-vec3(0.0,0.07,0.17),vec3(0.05,0.045,0.012))-0.006,18.0));   // 帯と金の留め具
 {float d=1e3;vec3 a=J[0]+vec3(0.0,0.02,0.0);for(int i=0;i<6;i++){float t=float(i);vec3 b=a+vec3(0.08*sin(t*1.7+0.5),-0.085,0.06*cos(t*1.7+0.5)-0.02);d=smin(d,sTap(p,a,b,0.19-0.03*t,0.16-0.03*t),0.03);a=b;}d=smin(d,sTap(p,a,a+vec3(0.06,-0.1,-0.04),0.02,0.003),0.02);
  for(int i=0;i<10;i++){float an=float(i)*2.4;float ht=fract(float(i)*0.618);float rr=0.2-0.14*ht;vec3 b=J[0]+vec3(sin(an)*rr,-0.05-0.4*ht,cos(an)*rr*0.85);d=smin(d,sTap(p,b,b+vec3(sin(an)*0.08,0.16+0.06*ht,cos(an)*0.07),0.05,0.004),0.03);}
  r=U(r,vec2(d,16.0));}   // 腰から下の炎の渦
 return r;}
vec2 xmod(vec2 b,vec3 p){return ifr(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 h=p-J[2];vec3 e=vec3(abs(h.x),h.y,h.z);
''' + cols({
    28: 'return vec4(pow(vec3(1.0,0.95,0.6),vec3(2.2))*2.6,0.6);',
    26: flat(0.12, 0.05, 0.03, 0.2, 0.0),
    24: FLAME % '(h.y-0.12)/0.3',
    23: 'vec3 c=vec3(0.1,0.07,0.06)*(0.5+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);return vec4(pow(c,vec3(2.2)),0.8);',
    21: flat(0.45, 0.08, 0.06, 0.3, 0.1),
    18: metal(0.95, 0.72, 0.25),
    16: FLAME % '0.3+(J[0].y-p.y)/0.7',
    15: 'vec3 c=vec3(0.82,0.25,0.1)*(0.74+0.34*sh);c*=1.0-0.75*(1.0-smoothstep(0.0,0.009,abs(h.y+0.1+0.6*h.x*h.x)))*step(0.1,h.z)*step(abs(h.x),0.06);return vec4(pow(c,vec3(2.2)),0.35);',   # 顔（口の線）
    9: metal(0.95, 0.72, 0.25),
    8: metal(0.7, 0.55, 0.25),
    3: 'vec3 c=mix(vec3(0.55,0.12,0.05),vec3(0.82,0.24,0.1),sh)*(0.92+0.14*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.35);',
    2: 'vec3 c=mix(vec3(0.55,0.12,0.05),vec3(0.85,0.26,0.1),sh)*(0.92+0.14*fbm(p*10.0));vec3 q=p-J[1];'
       'float ab=step(abs(q.x),0.11)*step(q.y,-0.12)*step(0.08,q.z)*(1.0-smoothstep(0.0,0.012,min(abs(q.x),abs(fract(q.y*11.0)-0.5)*0.09)));c*=1.0-0.45*ab;return vec4(pow(c,vec3(2.2)),0.35);',   # 腹筋の線
})
open('xtra/ifrit.glsl', 'w').write(IFR)
print('ok')
