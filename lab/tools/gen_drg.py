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

ELDER = r'''// 古竜（11/28 2D案B「白銀の古竜」）：白銀のうろこ・古いひびと苔（上の面）・青く光る水晶の角と背びれ・背の水晶のかたまり・白いたてがみとひげ・青く光る目
const float XK=0.01;
#define XSKIN 1
vec2 xmod(vec2 b,vec3 p){return b;}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec2 xbody(vec3 p){float d=1e3;
 for(int k=0;k<3;k++){vec3 a=k==0?J[4]:k==1?J[8]:J[12],b=k==0?J[5]:k==1?J[9]:J[13];vec3 t=normalize(b-a);vec3 up=normalize(vec3(0.0,1.0,0.0)-t*t.y);vec3 sd=normalize(cross(t,up));vec3 o=mix(a,b,0.5)+up*0.22;
  for(int j=0;j<3;j++){float fj=float(j)-1.0;vec3 dir=normalize(up+sd*fj*0.6+t*0.15*fj);float s=0.1-0.02*abs(fj);d=min(d,sTap(p,o+sd*fj*0.08-up*0.05,o+sd*fj*0.08+dir*(0.34-0.1*abs(fj)),s,0.008));}}   // 背の水晶のかたまり
 return vec2(d,9.0);}
vec4 xskin(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 c=mix(vec3(0.62,0.68,0.8),vec3(0.95,0.97,1.0),sh)*(0.94+0.08*fbm(p*9.0))+vec3(0.25,0.3,0.35)*pow(max(0.0,n.y*0.5+n.z*0.6),6.0);
 vec2 sg=fract(vec2(p.x*8.0+p.z*5.0,p.y*9.0+p.z*6.0));c*=1.0-0.18*smoothstep(0.1,0.0,min(sg.x,sg.y));   // うろこの段
 c*=1.0-0.4*seam(fbm(p*4.0)-0.5,0.01)*step(0.58,fbm(p*2.0+3.0));   // 古いひび
 c=mix(c,vec3(0.3,0.45,0.22)*(0.8+0.3*fbm(p*18.0)),smoothstep(0.7,0.76,fbm(p*3.0+7.0))*smoothstep(0.3,0.8,n.y));   // 苔（上を向いた面）
 return vec4(pow(c,vec3(2.2)),0.6);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 cry=mix(vec3(0.35,0.75,1.0),vec3(0.85,0.98,1.0),smoothstep(-0.2,0.9,n.y))*(0.8+0.3*fbm(p*12.0))+vec3(0.5)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);
 if(m>8.5)return vec4(pow(cry,vec3(2.2))*1.7,0.9);   // 水晶のかたまり
 if(m>7.5){vec3 c=vec3(0.92,0.94,0.98)*(0.75+0.3*sh)*(0.85+0.2*fbm(p*vec3(30.0,8.0,30.0)));return vec4(pow(c,vec3(2.2)),0.3);}   // 白いたてがみ
 if(m>6.5){vec3 c=vec3(0.35,0.12,0.2)*(0.6+0.4*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 口の中
 if(m>5.5)return vec4(pow(vec3(0.4,0.95,1.0),vec3(2.2))*2.4,0.6);   // 青く光る目
 if(m>3.5){vec3 c=vec3(0.95,0.96,1.0)*(0.8+0.25*sh);return vec4(pow(c,vec3(2.2)),0.3);}   // 白いひげ
 return vec4(pow(cry,vec3(2.2))*1.6,0.9);}   // 水晶の角・つめ・背びれ
'''
open('xtra/elderdragon.glsl', 'w').write(ELDER)
print('ok')
