// 悪魔（11/28 2D案A「礼儀正しい悪魔」）：紫の肌・みがいた巻き角・とがった耳・黄色い目と寄せた眉・牙の笑い・ベストと金のボタン・白いえりに赤い蝶ネクタイ・白い手袋・黒いズボンととがったくつ・コウモリの翼・先がとがったしっぽ
const float XK=0.02;
vec2 U(vec2 a,vec2 b){return b.x<a.x?b:a;}
float hbx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0);}
float band(vec3 q,float rx,float rz,float hy){return max(sEll(q,vec3(rx,4.0,rz)),abs(q.y)-hy);}
vec2 headN(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);
 float hd=sEll(h-vec3(0.0,0.01,0.0),vec3(0.185,0.2,0.18));hd=smin(hd,sEll(h-vec3(0.0,-0.085,0.035),vec3(0.14,0.115,0.135)),0.07);
 hd=smin(hd,sEll(e-vec3(0.18,-0.01,-0.01),vec3(0.028,0.05,0.035)),0.02);
 hd=smin(hd,sEll(h-vec3(0.0,-0.04,0.17),vec3(0.02,0.022,0.02)),0.03);
 hd=smin(hd,sTap(p,J[1]+vec3(0.0,0.05,-0.01),H+vec3(0.0,-0.15,-0.04),0.065,0.06),0.04);
 return vec2(hd,2.0);}
vec2 armsN(vec3 p,float ra,float rf,float mU,float mF,float mH){vec2 r=vec2(1e3,1.0);
 for(int s=0;s<2;s++){vec3 a=s==0?J[3]:J[6],b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];vec3 d=normalize(c-b);
  r=U(r,vec2(smin(sTap(p,a,b,ra,ra*0.85),sEll(p-mix(a,b,0.4),vec3(ra*1.08,0.1,ra*1.05)),0.03),mU));r=U(r,vec2(smin(sTap(p,b,mix(b,c,0.85),ra*0.85,rf),sEll(p-mix(b,c,0.25),vec3(ra*0.95,0.08,ra*0.92)),0.03),mF));
  float hn=sEll(p-c-d*0.03,vec3(0.052,0.062,0.046));hn=smin(hn,sEll(p-c-d*0.075+vec3(0.0,0.0,-0.012),vec3(0.048,0.035,0.05)),0.02);hn=smin(hn,sTap(p,c+d*0.02+vec3(0.0,0.0,0.04),c+d*0.06+vec3(0.0,0.0,0.055),0.016,0.014),0.012);r=U(r,vec2(hn,mH));}
 return r;}
vec2 legsN(vec3 p,float rt,float mP){vec2 r=vec2(1e3,1.0);
 for(int s=0;s<2;s++){vec3 a=s==0?J[9]:J[12],b=s==0?J[10]:J[13],c=s==0?J[11]:J[14];
  float lg=smin(sTap(p,a,b,rt,rt*0.75),sTap(p,b,c,rt*0.72,rt*0.55),0.03);lg=smin(lg,sEll(p-mix(a,b,0.35),vec3(rt*1.06,0.12,rt*1.04)),0.04);lg=smin(lg,sEll(p-mix(b,c,0.3)-vec3(0.0,0.0,-0.025),vec3(rt*0.68,0.1,rt*0.68)),0.04);r=U(r,vec2(lg,mP));}
 return r;}
vec2 bootsN(vec3 p,float rt,float bh,float mB,float mS,float mC,float cuff,float toe){vec2 r=vec2(1e3,1.0);
 for(int s=0;s<2;s++){vec3 c=s==0?J[11]:J[14];vec3 ft=vec3(c.x,0.0,c.z);
  float bt=smin(sTap(p,vec3(c.x,bh,c.z),vec3(c.x,0.07,c.z),rt*0.6+0.004,rt*0.56),sEll(p-ft-vec3(0.0,0.055,0.06+0.02*toe),vec3(0.066,0.05,0.12+0.03*toe)),0.04);r=U(r,vec2(bt,mB));
  float so=max(sEll(p-ft-vec3(0.0,0.03,0.06+0.02*toe),vec3(0.074,0.05,0.13+0.03*toe)),abs(p.y-0.022)-0.022);r=U(r,vec2(so,mS));r=U(r,vec2(max(sEll(p-ft-vec3(0.0,0.03,-0.07),vec3(0.06,0.05,0.05)),abs(p.y-0.045)-0.045),mS));
  if(cuff>0.5){float cf=sTap(p,vec3(c.x,bh-0.015,c.z),vec3(c.x,bh+0.04,c.z),rt*0.66+0.018,rt*0.7+0.022);r=U(r,vec2(cf,mC));}
  else{float st=band(p-vec3(c.x,bh-0.08,c.z),rt*0.6+0.016,rt*0.6+0.016,0.012);r=U(r,vec2(st,mC));r=U(r,vec2(hbx(p-vec3(c.x,bh-0.08,c.z+rt*0.6+0.012),vec3(0.018,0.016,0.006)),13.0));}}
 return r;}
float pouch(vec3 p,vec3 c,vec3 s){float b=hbx(p-c,s)-0.012;b=min(b,hbx(p-c-vec3(0.0,s.y*0.6,s.z*0.25),vec3(s.x*1.04,s.y*0.45,s.z*0.85))-0.01);return b;}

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
 if(m>27.5){return vec4(pow(vec3(1.0,0.85,0.2),vec3(2.2))*1.9,0.6);}
 if(m>25.5){vec3 c=vec3(0.160,0.060,0.180)*(0.74+0.34*sh)*(1.0-0.00+0.00*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>24.5){vec3 c=vec3(0.300,0.180,0.360)*(0.74+0.34*sh)*(1.0-0.10+0.10*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.30);}
 if(m>23.5){vec3 c=vec3(0.100,0.080,0.120)*(0.74+0.34*sh)*(1.0-0.20+0.20*2.0*fbm(p*40.0));return vec4(pow(c,vec3(2.2)),0.45);}
 if(m>22.5){vec3 c=vec3(0.93,0.88,0.76)*(0.55+0.55*sh)+vec3(0.35)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);c*=0.9+0.12*fbm(p*30.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>21.5){vec3 c=mix(vec3(0.2,0.1,0.26),vec3(0.38,0.22,0.46),sh)*(0.85+0.2*fbm(p*8.0));return vec4(pow(c,vec3(2.2)),0.4);}
 if(m>20.5){vec3 c=vec3(0.100,0.080,0.100)*(0.74+0.34*sh)*(1.0-0.15+0.15*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.50);}
 if(m>19.5){vec3 c=vec3(0.800,0.100,0.160)*(0.74+0.34*sh)*(1.0-0.05+0.05*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.40);}
 if(m>18.5){vec3 c=vec3(0.960,0.950,0.940)*(0.74+0.34*sh)*(1.0-0.03+0.03*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>17.5){vec3 c=vec3(0.950,0.760,0.300)*(0.5+0.62*sh)+vec3(0.28)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);c*=0.92+0.12*fbm(p*25.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>16.5){vec3 c=vec3(0.2,0.13,0.26)*(0.74+0.34*sh)*(0.9+0.15*fbm(p*vec3(40.0,8.0,40.0)));return vec4(pow(c,vec3(2.2)),0.35);}
 if(m>15.5){vec3 c=vec3(0.920,0.900,0.900)*(0.74+0.34*sh)*(1.0-0.03+0.03*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>14.5){vec3 c=vec3(0.560,0.360,0.660)*(0.74+0.34*sh)*(1.0-0.06+0.06*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.30);}
 if(m>12.5){vec3 c=vec3(0.950,0.760,0.300)*(0.5+0.62*sh)+vec3(0.28)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);c*=0.92+0.12*fbm(p*25.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>9.5){vec3 c=vec3(0.060,0.050,0.060)*(0.74+0.34*sh)*(1.0-0.15+0.15*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.60);}
 if(m>6.5){vec3 c=vec3(0.960,0.950,0.940)*(0.74+0.34*sh)*(1.0-0.03+0.03*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>4.5){vec3 c=vec3(0.08,0.07,0.09)*(0.55+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.5+n.z*0.6),10.0);return vec4(pow(c,vec3(2.2)),0.8);}
 if(m>3.5){vec3 c=vec3(0.120,0.100,0.140)*(0.74+0.34*sh)*(1.0-0.10+0.10*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.30);}
 if(m>1.5){vec3 c=vec3(0.620,0.420,0.740)*(0.74+0.34*sh)*(1.0-0.06+0.06*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.30);}
 return vec4(1.0);}
