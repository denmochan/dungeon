# ドラゴン（案A「紅玉の飛竜」）と古竜（案B「白銀の古竜」）（11/28 本人が2D案から「2」）。もとの形に足して、色を付けなおす（XMIN=1.5 で材質2以上も xcol、XSKIN で材質1）
# ドラゴンの材質：1 体と翼の骨、2 角・つめ・とげ、3 翼の膜としっぽの先、6 目、7 口の中
# 古竜の材質：1 体、2 角・つめ、3 背びれ、4 ひげ、6 目、7 口の中、8 たてがみ（足したもの：9 水晶のかたまり）

DRAGON = r'''// ドラゴン（11/28 2D案A「紅玉の飛竜」）：深い赤のうろこ（段の模様）・クリーム色の腹の板（横の筋）・金の角・クリーム色のとげとつめ・赤黒い翼の膜（骨にそったすじ）・金に光る目
const float XK=0.01;
#define XSKIN 1
vec2 xmod(vec2 b,vec3 p){return b;}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
vec4 xskin(vec3 p,vec3 n,float m){vec3 lp=p-J[0];float sh=smoothstep(-0.4,0.9,n.y);
 vec3 c=mix(vec3(0.42,0.06,0.06),vec3(0.86,0.16,0.12),sh)*(0.85+0.25*fbm(p*9.0));
 vec2 sg=fract(vec2(p.x*9.0+p.z*5.0,p.y*10.0+p.z*6.0));c*=1.0-0.22*smoothstep(0.1,0.0,min(sg.x,sg.y));   // うろこの段
 float bel=smoothstep(-0.05,-0.45,n.y)*step(p.y,J[0].y+0.15);float nk=smoothstep(0.15,0.55,n.z-0.4*n.y)*step(J[0].y+0.25,p.y)*step(p.y,J[1].y-0.12)*step(abs(p.x),0.22);
 float pl=max(bel,nk*0.9);vec3 cb=vec3(0.95,0.84,0.6)*(0.8+0.25*sh);cb*=1.0-0.35*seam(fract(p.y*9.0+p.z*6.0)-0.5,0.06);c=mix(c,cb,pl);   // クリーム色の腹の板
 return vec4(pow(c,vec3(2.2)),0.35);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 if(m>6.5){vec3 c=vec3(0.45,0.08,0.08)*(0.6+0.4*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 口の中
 if(m>5.5)return vec4(pow(vec3(1.0,0.82,0.2),vec3(2.2))*2.2,0.6);   // 金に光る目
 if(m>2.5){vec3 c=mix(vec3(0.28,0.03,0.06),vec3(0.62,0.1,0.1),sh)*(0.85+0.2*fbm(p*6.0));float ang=atan(p.z-J[0].z-0.25,abs(p.x)-0.24);c*=1.0-0.45*seam(fract(ang*2.6)-0.5,0.05);return vec4(pow(c,vec3(2.2)),0.3);}   // 翼の膜（骨にそったすじ）
 float hd=smoothstep(0.75,0.45,distance(p,J[1]));vec3 g=vec3(1.0,0.78,0.25)*(0.55+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);vec3 cr=vec3(0.95,0.88,0.7)*(0.78+0.3*sh);
 vec3 c=mix(cr,g,hd);return vec4(pow(c,vec3(2.2)),mix(0.3,0.85,hd));}   // 頭の角は金、とげとつめはクリーム
'''
open('xtra/dragon.glsl', 'w').write(DRAGON)

ELDER = r'''// 古竜（11/28 2D案B「白銀の古竜」。本人「形がわるい」→ 形を全部作りなおし）：太いとぐろ・大きな頭と長い鼻・枝分かれした水晶の角・長いひげとあごひげ・首の後ろの長い白いたてがみ・背の水晶のひれ・前足と水晶のつめ・白銀のうろこ・古いひびと苔（上の面）・青く光る水晶の角と背びれ・背の水晶のかたまり・白いたてがみとひげ・青く光る目
const float XK=0.01;
#define XSKIN 1
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}
float rad(float k){return mix(0.06,0.34,smoothstep(0.0,0.35,k))-smoothstep(0.55,0.85,k)*0.17;}
vec2 eld(vec3 p){vec2 r=vec2(1e3,1.0);
 {float d=1e3;for(int i=0;i<16;i++){float k=float(i)/16.0,k2=float(i+1)/16.0;d=smin(d,sTap(p,J[i],J[i+1],rad(k),rad(k2)),0.08);}
  vec3 hb=J[17]+vec3(0.0,-0.05,-0.2)*HR;d=smin(d,sTap(p,J[16],hb,rad(1.0),0.19),0.06);r=vec2(d,1.0);}   // 太いとぐろと首
 {float HSC=1.45;vec3 h=HR*(p-J[17]-vec3(0.0,0.05,0.0))/HSC;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r2=vec2(1e3,1.0);
  float hd=sEll(h-vec3(0.0,0.03,0.0),vec3(0.21,0.18,0.25));hd=smin(hd,sEll(h-vec3(0.0,-0.02,0.3),vec3(0.14,0.1,0.24)),0.08);hd=smin(hd,sEll(h-vec3(0.0,-0.12,0.18),vec3(0.13,0.06,0.24)),0.05);
  hd=smin(hd,sTap(e,vec3(0.08,0.11,0.2),vec3(0.15,0.13,0.0),0.05,0.04),0.04);hd=smin(hd,sEll(e-vec3(0.06,0.02,0.5),vec3(0.05,0.045,0.05)),0.04);
  hd=max(hd,-(length(e-vec3(0.05,0.03,0.545))-0.018));hd=max(hd,-max(abs(h.y+0.08)-0.008,-h.z+0.15));r2=vec2(hd,1.0);   // 大きな頭・長い鼻・まゆの出っぱり・口の線
  r2=U(r2,vec2(length(e-vec3(0.125,0.07,0.17))-0.042,6.0));   // 青く光る目
  for(int k=0;k<3;k++){float z=0.24+0.08*float(k);r2=U(r2,vec2(sTap(e,vec3(0.085,-0.09,z),vec3(0.08,-0.15,z+0.01),0.016,0.003),5.0));}   // きば
  {float hn=smin(sTap(e,vec3(0.1,0.15,-0.04),vec3(0.2,0.4,-0.28),0.055,0.04),sTap(e,vec3(0.2,0.4,-0.28),vec3(0.26,0.62,-0.46),0.04,0.006),0.02);hn=min(hn,sTap(e,vec3(0.18,0.34,-0.24),vec3(0.34,0.44,-0.18),0.03,0.005));hn=min(hn,sTap(e,vec3(0.23,0.5,-0.37),vec3(0.36,0.62,-0.34),0.024,0.004));r2=U(r2,vec2(hn,2.0));}   // 枝分かれした水晶の角
  {float wk=smin(sTap(e,vec3(0.08,-0.03,0.48),vec3(0.3,-0.08,0.6),0.018,0.012),sTap(e,vec3(0.3,-0.08,0.6),vec3(0.5,-0.32,0.52),0.012,0.004),0.01);r2=U(r2,vec2(wk,4.0));}   // 長いひげ
  {float bd=1e3;for(int k=0;k<4;k++){float fk=float(k);bd=min(bd,sTap(e,vec3(0.04+0.04*fk,-0.14,0.12-0.06*fk),vec3(0.06+0.06*fk,-0.34+0.04*fk,0.0-0.08*fk),0.03,0.006));}r2=U(r2,vec2(bd,8.0));r2.x*=HSC;if(r2.y<1.5)r.x=smin(r.x,r2.x,0.06);else r=U(r,r2);}}   // あごひげ
 for(int i=12;i<16;i++){vec3 a=J[i],b=J[i+1];vec3 t=normalize(b-a);vec3 bk=normalize(vec3(0.0,0.0,-1.0)-t*t.z);for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 o=mix(a,b,0.5)+bk*rad(float(i)/16.0)*0.6+vec3(sg*0.07,0.0,0.0);vec3 tp=o+bk*0.22+vec3(sg*0.1,-0.32,0.0);r=U(r,vec2(smin(sTap(p,o,mix(o,tp,0.5)+vec3(0.0,0.03,0.0),0.055,0.04),sTap(p,mix(o,tp,0.5)+vec3(0.0,0.03,0.0),tp,0.04,0.006),0.03),8.0));}}   // 首の後ろの長い白いたてがみ
 for(int i=1;i<10;i++){vec3 a=J[i],b=J[i+1];vec3 c=mix(a,b,0.5);vec3 t=normalize(b-a);vec3 up=normalize(vec3(0.0,1.0,0.0)-t*t.y);float rr=rad(float(i)/16.0);vec3 o=c+up*rr*0.8;r=U(r,vec2(sTap(p,o,o+up*(0.12+0.25*rr)-t*0.1,0.05+0.08*rr,0.005),2.0));}   // 背の水晶のひれ
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 a=J[13]+vec3(sg*0.15,-0.02,0.06),b=a+vec3(sg*0.12,-0.24,0.18),c=b+vec3(0.0,-0.02,0.16);r.x=smin(r.x,smin(sTap(p,a,b,0.1,0.075),sTap(p,b,c,0.075,0.065),0.04),0.05);
  for(int k=0;k<4;k++){float o=float(k)-1.5;vec3 q=c+vec3(o*0.04,0.0,0.04);r=U(r,vec2(sTap(p,q,q+vec3(o*0.02,-0.06,0.07),0.022,0.003),2.0));}}   // 前足と水晶のつめ
 return r;}
vec2 xmod(vec2 b,vec3 p){return eld(p);}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec2 xbody(vec3 p){float d=1e3;
 for(int k=0;k<3;k++){vec3 a=k==0?J[4]:k==1?J[8]:J[12],b=k==0?J[5]:k==1?J[9]:J[13];vec3 t=normalize(b-a);vec3 up=normalize(vec3(0.0,1.0,0.0)-t*t.y);vec3 sd=normalize(cross(t,up));vec3 o=mix(a,b,0.5)+up*0.22;
  for(int j=0;j<3;j++){float fj=float(j)-1.0;vec3 dir=normalize(up+sd*fj*0.6+t*0.15*fj);float s=0.1-0.02*abs(fj);d=min(d,sTap(p,o+sd*fj*0.08-up*0.05,o+sd*fj*0.08+dir*(0.34-0.1*abs(fj)),s,0.008));}}   // 背の水晶のかたまり
 return vec2(d,9.0);}
vec4 xskin(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 c=mix(vec3(0.55,0.65,0.85),vec3(0.9,0.95,1.0),sh)*(0.95+0.06*fbm(p*9.0))+vec3(0.35,0.4,0.45)*pow(max(0.0,n.y*0.5+n.z*0.6),5.0);
 vec2 sg=fract(vec2(p.x*8.0+p.z*5.0,p.y*9.0+p.z*6.0));c*=1.0-0.18*smoothstep(0.1,0.0,min(sg.x,sg.y));   // うろこの段
 c*=1.0-0.3*seam(fbm(p*4.0)-0.5,0.008)*step(0.62,fbm(p*2.0+3.0));   // 古いひび
  return vec4(pow(c,vec3(2.2)),0.75);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 cry=mix(vec3(0.35,0.75,1.0),vec3(0.85,0.98,1.0),smoothstep(-0.2,0.9,n.y))*(0.8+0.3*fbm(p*12.0))+vec3(0.5)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);
 if(m>8.5)return vec4(pow(cry,vec3(2.2))*1.7,0.9);   // 水晶のかたまり
 if(m>7.5){vec3 c=vec3(0.92,0.94,0.98)*(0.75+0.3*sh)*(0.85+0.2*fbm(p*vec3(30.0,8.0,30.0)));return vec4(pow(c,vec3(2.2)),0.3);}   // 白いたてがみ
 if(m>6.5){vec3 c=vec3(0.35,0.12,0.2)*(0.6+0.4*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 口の中
 if(m>5.5)return vec4(pow(vec3(0.4,0.95,1.0),vec3(2.2))*2.4,0.6);   // 青く光る目
 if(m>3.5){vec3 c=vec3(0.95,0.96,1.0)*(0.8+0.25*sh);return vec4(pow(c,vec3(2.2)),0.3);}   // 白いひげ・きば
 return vec4(pow(cry,vec3(2.2))*1.6,0.9);}   // 水晶の角・つめ・背びれ
'''
open('xtra/elderdragon.glsl', 'w').write(ELDER)
print('ok')
