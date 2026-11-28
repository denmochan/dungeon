# ドラゴン（案A「紅玉の飛竜」）と古竜（案B「白銀の古竜」）（11/28 本人が2D案から「2」）。もとの形に足して、色を付けなおす（XMIN=1.5 で材質2以上も xcol、XSKIN で材質1）
# ドラゴンの材質：1 体と翼の骨、2 角・つめ・とげ、3 翼の膜としっぽの先、6 目、7 口の中
# 古竜：ドラゴンの形と骨を借りる（材質はドラゴンと同じ。足したもの：9 水晶のかたまりと大きな角）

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

ELDER = r'''// 古竜（11/28 本人が見本の絵を出した「こんな感じで」）：ドラゴンの形と骨を借りる（SHAPE30 elderdragon:"dragon"）。灰色とくすんだ黄土のまだら・体中の葉のようなぎざぎざのうろこ（形で重ねた）・体と翼のうずまきの模様・ぼろぼろに破れた翼の膜・首から尾まで並ぶ葉の形のぎざぎざの板・脚の外のとげ・頭のぎざぎざのとさか・後ろへなびく長いリボンのようなひげ・尾の先の葉のひれ・琥珀の目
const float XK=0.01;
#define XSKIN 1
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}
float scl(vec3 p){float u=-p.z*6.5-p.y*2.5,v=p.y*6.5+p.x*5.0;float fv=fract(v)-0.5;float su=fract(u+0.5*floor(v));float w=0.42*(1.0-su)+0.06;return su*smoothstep(w,w-0.08,abs(fv));}
vec2 xmod(vec2 b,vec3 p){if(b.y<1.5&&(abs(p.x)<0.5||p.y<J[0].y+0.2)){b.x-=0.04*scl(p);}   // 体中の葉のようなぎざぎざのうろこ（後ろへ向いて重なる）
 if(b.y>2.5&&b.y<3.5){vec2 q=vec2(p.x*1.3,p.z)+vec2(0.0,p.y*0.5);float ho=(0.7-vnoise(vec3(q*3.5,3.0)))*0.25;float h2=(0.74-vnoise(vec3(q*8.0,7.0)))*0.12;b.x=max(b.x,-min(ho,h2));}return b;}   // 翼の膜を破る（穴と下のぼろぼろのふち）
float leaf(vec3 p,vec3 a,vec3 d,float L,float W){vec3 q=p-a;vec3 sd=normalize(cross(d,vec3(0.0,1.0,0.0)+vec3(0.001)));float t=clamp(dot(q,d)/L,0.0,1.0);vec3 c=q-d*t*L;float w=W*3.2*t*pow(1.0-t,1.3)+0.004;return length(vec3(dot(c,sd)*3.0,c-sd*dot(c,sd)))/1.0-w;}
vec2 xbody(vec3 p){vec2 r=vec2(1e3,9.0);vec3 n0=J[0]+vec3(0.0,0.26,0.55);
 for(int i=0;i<22;i++){float k=float(i)/21.0;vec3 a;float sz;
  if(i<6){float t=float(i)/6.0;a=t<0.5?mix(n0,J[10],t*2.0):mix(J[10],J[1]+vec3(0.0,-0.05,-0.18),t*2.0-1.0);a+=vec3(0.0,0.14,-0.04);sz=0.2;}
  else if(i<12){a=J[0]+vec3(0.0,0.38,0.45-float(i-6)*0.17);sz=0.34-0.02*float(i-6);}
  else{float t=float(i-12)/10.0;a=t<0.4?mix(J[2],J[3],t/0.4):mix(J[3],J[4],(t-0.4)/0.6);a+=vec3(0.0,0.2*(1.0-t)+0.06,0.0);sz=0.26*(1.0-t*0.7);}
  vec3 d=normalize(vec3(0.03*sin(float(i)*2.1),1.0,-0.55));r.x=min(r.x,leaf(p,a-d*0.05,d,sz*1.5,0.07+sz*0.15));r.x=min(r.x,leaf(p,a+vec3(0.0,-0.02,-0.08),normalize(d+vec3(0.0,-0.3,-0.4)),sz*0.8,0.05));}   // 首から尾まで並ぶ葉の形のぎざぎざの板
 for(int i=0;i<4;i++){vec3 f=J[5+i];bool fr=i<2;float sx=sign(f.x);vec3 kn=vec3(f.x*1.05,J[0].y*(fr?0.5:0.55),f.z+(fr?-0.05:0.12));for(int k=0;k<2;k++){vec3 a=kn+vec3(0.0,0.12*float(k),-0.05*float(k));r.x=min(r.x,leaf(p,a,normalize(vec3(sx*0.8,0.5,-0.6)),0.2-0.05*float(k),0.05));}}   // 脚の外のとげ
 {vec3 a=J[4];vec3 d=normalize(J[4]-J[3]);r.x=min(r.x,leaf(p,a-d*0.1,normalize(d+vec3(0.0,0.25,0.0)),0.6,0.12));r.x=min(r.x,leaf(p,a-d*0.25,normalize(d+vec3(0.0,1.0,0.0)),0.35,0.08));}   // 尾の先の葉のひれ
 {vec3 h=HR*(p-J[1]);vec3 e=vec3(abs(h.x),h.y,h.z);
  for(int k=0;k<4;k++){float fk=float(k);float cr=leaf(e,vec3(0.06+0.03*fk,0.14-0.01*fk,0.0-0.08*fk),normalize(vec3(0.3+0.15*fk,0.8,-0.7)),0.22-0.02*fk,0.045);r.x=min(r.x,cr);}   // 頭のぎざぎざのとさか
  float rb=1e3;for(int s=0;s<2;s++){float fs=float(s);vec3 a=vec3(0.09+0.03*fs,0.08-0.1*fs,-0.06+0.06*fs);for(int k=0;k<8;k++){float t0=float(k)/8.0,t1=float(k+1)/8.0;
    vec3 b0=a+vec3(0.1+0.22*t0,0.1*sin(t0*6.0+fs*2.5)-0.35*t0*t0+0.1*t0,-1.15*t0),b1=a+vec3(0.1+0.22*t1,0.1*sin(t1*6.0+fs*2.5)-0.35*t1*t1+0.1*t1,-1.15*t1);rb=min(rb,sTap(e,b0,b1,0.03-0.01*t0,0.03-0.01*t1));}}   // 後ろへなびく長いリボンのひげ
  {vec3 a=vec3(0.06,-0.03,0.42);for(int k=0;k<6;k++){float t0=float(k)/6.0,t1=float(k+1)/6.0;vec3 b0=a+vec3(0.35*t0,0.15*sin(t0*5.0)-0.1*t0,-0.5*t0),b1=a+vec3(0.35*t1,0.15*sin(t1*5.0)-0.1*t1,-0.5*t1);rb=min(rb,sTap(e,b0,b1,0.024,0.024-0.004*t1));}}   // 鼻先のひげ
  r=U(r,vec2(rb,4.0));}
 return r;}
float swirl(vec2 q,float R){float rr=length(q);float an=atan(q.y,q.x);float sp=fract(log(rr+0.001)*2.2-an/6.2832);return (1.0-smoothstep(0.0,0.12,abs(sp-0.5)-0.28))*smoothstep(R,R*0.8,rr)*smoothstep(0.0,0.02,rr);}
vec3 elcol(vec3 p,vec3 n,float sh){vec3 dk=vec3(0.36,0.38,0.43),kh=vec3(0.82,0.76,0.52),ol=vec3(0.5,0.52,0.38);
 float m1=smoothstep(0.3,0.52,fbm(p*2.2+1.0));vec3 c=mix(dk,kh,m1);c=mix(c,ol,0.35*smoothstep(0.5,0.7,fbm(p*3.5+5.0)));
 vec2 lq=vec2(p.z*7.0+p.x*3.0,p.y*7.0);vec2 cell=fract(lq)-0.5;float lf=smoothstep(0.03,0.0,abs(abs(cell.x)*0.9+cell.y*0.6-0.28));c*=1.0-0.35*lf;   // 葉のように重なるうろこ
 float sw=0.0;sw=max(sw,swirl(vec2(p.z-J[0].z-0.35,p.y-J[0].y-0.05),0.2));sw=max(sw,swirl(vec2(p.z-J[0].z+0.4,p.y-J[0].y-0.05),0.22));sw=max(sw,swirl(vec2(p.z-J[2].z-0.05,p.y-J[2].y),0.14));
 c=mix(c,mix(kh*1.1,dk,m1),sw*0.75*step(0.15,abs(n.x)));   // 体のうずまき
 return c*(0.78+0.34*sh);}
vec4 xskin(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 c=elcol(p,n,sh)*(0.9+0.15*fbm(p*14.0));return vec4(pow(c,vec3(2.2)),0.3);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 if(m>8.5){vec3 c=mix(vec3(0.3,0.31,0.33),vec3(0.82,0.76,0.56),smoothstep(0.3,0.75,fbm(p*5.0)))*(0.72+0.36*sh);return vec4(pow(c,vec3(2.2)),0.3);}   // 葉の形の板・とげ
 if(m>6.5){vec3 c=vec3(0.35,0.14,0.14)*(0.6+0.4*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 口の中
 if(m>5.5)return vec4(pow(vec3(1.0,0.72,0.25),vec3(2.2))*2.2,0.6);   // 琥珀の目
 if(m>3.5){vec3 c=vec3(0.85,0.78,0.58)*(0.75+0.3*sh);return vec4(pow(c,vec3(2.2)),0.3);}   // リボンのひげ
 if(m>2.5){float sh2=0.5+0.5*sh;vec3 c=elcol(p*1.3,n,sh2);vec2 q=vec2(abs(p.x)-0.9,p.y-J[0].y-0.5);float sw=max(swirl(q,0.3),swirl(q-vec2(0.4,-0.3),0.2));c=mix(c,vec3(0.78,0.7,0.46)*(0.8+0.3*sh2),sw*0.7);return vec4(pow(c,vec3(2.2)),0.25);}   // 破れた翼の膜（うずまき）
 vec3 c=vec3(0.8,0.74,0.56)*(0.7+0.35*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 角・つめ
'''
open('xtra/elderdragon.glsl', 'w').write(ELDER)
print('ok')
