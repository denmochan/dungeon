// 主（11/28 本人の見本「玉座の主」）：顔は闇（かすかな紫の光）・顔の前に銀のとがった面・枝分かれした大きな銀の冠・白いとげとげの毛皮のえり・胸に金の鎖と紫の宝石の飾り・紫と黒の長いローブ（前に金のふちの白い帯と金の模様）・広いそで・長い爪の銀のこて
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

float gem(vec3 q,float s){return (abs(q.x)+abs(q.y)*0.45+abs(q.z))*0.6-s;}
vec2 lord(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r=vec2(1e3,2.0);
 {float hd=sEll(h-vec3(0.0,0.0,0.0),vec3(0.16,0.2,0.17));hd=smin(hd,sTap(p,J[1]+vec3(0.0,0.05,-0.01),H+vec3(0.0,-0.15,-0.03),0.075,0.065),0.04);r=U(r,vec2(hd,2.0));}   // 闇の頭
 r=U(r,vec2(sEll(e-vec3(0.06,0.0,0.15),vec3(0.028,0.008,0.01)),28.0));   // かすかな紫の光
 {float fp=sTap(h,vec3(0.0,0.15,0.165),vec3(0.0,-0.1,0.2),0.03,0.005);fp=min(fp,sTap(e,vec3(0.0,0.12,0.17),vec3(0.13,0.07,0.12),0.018,0.006));fp=min(fp,sTap(e,vec3(0.13,0.07,0.12),vec3(0.16,-0.06,0.06),0.012,0.004));r=U(r,vec2(fp,22.0));}   // 顔の前の銀のとがった飾り（顔は闇のまま）
 {float cr=band(h-vec3(0.0,0.13,0.0),0.165,0.17,0.028);
  cr=min(cr,smin(sTap(h,vec3(0.0,0.14,0.13),vec3(0.0,0.4,0.11),0.04,0.024),sTap(h,vec3(0.0,0.4,0.11),vec3(0.0,0.62,0.06),0.024,0.004),0.02));   // まん中の長いとげ
  cr=min(cr,sTap(h,vec3(0.0,0.36,0.11),vec3(0.11,0.5,0.1),0.016,0.003));cr=min(cr,sTap(h,vec3(0.0,0.36,0.11),vec3(-0.11,0.5,0.1),0.016,0.003));
  for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 a=vec3(0.09*sg,0.14,0.1),b=vec3(0.2*sg,0.36,0.06),c=vec3(0.3*sg,0.56,0.0);cr=min(cr,smin(sTap(h,a,b,0.03,0.02),sTap(h,b,c,0.02,0.004),0.015));
   cr=min(cr,sTap(h,mix(a,b,0.6),vec3(0.33*sg,0.34,0.06),0.014,0.003));cr=min(cr,sTap(h,mix(b,c,0.4),vec3(0.17*sg,0.55,0.05),0.012,0.003));}   // 左右の枝
  for(int k=0;k<6;k++){float an=float(k)*1.047+0.52;vec3 o=vec3(sin(an)*0.165,0.14,cos(an)*0.17);cr=min(cr,sTap(h,o,o+vec3(sin(an)*0.03,0.12,cos(an)*0.03),0.018,0.003));}   // 冠の小さなとげ
  r=U(r,vec2(cr,22.0));}
 {vec3 q=p-J[1]-vec3(0.0,0.06,-0.02);float fr=max(sEll(q,vec3(0.34,0.13,0.28)),-sEll(q,vec3(0.13,0.4,0.13)));
  for(int k=0;k<16;k++){float an=float(k)*0.3927;vec3 o=vec3(sin(an)*0.3,0.0,cos(an)*0.24);vec3 dd=normalize(vec3(sin(an),-0.6+0.3*fract(float(k)*0.618),cos(an)));fr=smin(fr,sTap(q,o,o+dd*(0.12+0.05*fract(float(k)*0.37)),0.05,0.004),0.02);}
  for(int k=0;k<8;k++){float an=float(k)*0.785+0.4;vec3 o=vec3(sin(an)*0.2,0.1,cos(an)*0.16);fr=smin(fr,sTap(q,o,o+vec3(sin(an)*0.08,0.1,cos(an)*0.06),0.045,0.004),0.02);}
  r=U(r,vec2(fr,17.0));}   // 白いとげとげの毛皮のえり
 {vec3 A=J[1]+vec3(-0.2,0.0,0.16),B=J[1]+vec3(0.2,0.0,0.16);float ch=1e3;for(int c=0;c<2;c++){float sg=0.14+0.12*float(c);for(int k=0;k<8;k++){float t0=float(k)/8.0,t1=float(k+1)/8.0;vec3 a=mix(A,B,t0)+vec3(0.0,-sg*4.0*t0*(1.0-t0),0.05*4.0*t0*(1.0-t0)),b=mix(A,B,t1)+vec3(0.0,-sg*4.0*t1*(1.0-t1),0.05*4.0*t1*(1.0-t1));ch=min(ch,sTap(p,a,b,0.014,0.014));}}
  r=U(r,vec2(ch,18.0));
  float gm=1e3;for(int k=0;k<3;k++){float t=0.25+0.25*float(k);vec3 c=mix(A,B,t)+vec3(0.0,-0.26*4.0*t*(1.0-t)-0.06,0.05*4.0*t*(1.0-t)+0.01);gm=min(gm,gem(p-c,k==1?0.04:0.028));}r=U(r,vec2(gm,19.0));}   // 胸の金の鎖と宝石
 {vec3 q=p-J[0];float t=clamp((J[1].y-p.y)/J[1].y,0.0,1.0);float rr=length(q.xz*vec2(1.0,1.15));float ro=max(rr-(0.2+0.14*t+0.14*t*t),max(p.y-J[1].y-0.02,-p.y+0.005));
  ro=smin(ro,sEll(p-J[1]-vec3(0.0,-0.05,0.0),vec3(0.26,0.22,0.19)),0.08);r=U(r,vec2(ro,16.0));}   // 床まで届く長いローブ
 for(int s=0;s<2;s++){vec3 a=s==0?J[3]:J[6],b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];vec3 d=normalize(c-b);
  r=U(r,vec2(smin(sTap(p,a,b,0.085,0.09),sTap(p,b,c-d*0.06,0.09,0.15),0.03),6.0));   // 広いそで
  float gl=sEll(p-c-d*0.01,vec3(0.055,0.065,0.05));for(int k=0;k<4;k++){float o=(float(k)-1.5)*0.026;vec3 sd=normalize(cross(d,vec3(0.0,1.0,0.0)));vec3 b0=c+d*0.04+sd*o;gl=smin(gl,sTap(p,b0,b0+d*0.08+vec3(0.0,-0.02,0.0),0.014,0.01),0.01);gl=min(gl,sTap(p,b0+d*0.08+vec3(0.0,-0.02,0.0),b0+d*0.19+vec3(0.0,-0.1,0.03),0.012,0.002));}
  r=U(r,vec2(gl,13.0));}   // 長い爪の銀のこて
 for(int s=0;s<2;s++){vec3 a=s==0?J[9]:J[12],b=s==0?J[10]:J[13],c=s==0?J[11]:J[14];r=U(r,vec2(min(sTap(p,a,b,0.07,0.055),sTap(p,b,c,0.055,0.045)),4.0));vec3 ft=vec3(c.x,0.0,c.z);r=U(r,vec2(sEll(p-ft-vec3(0.0,0.04,0.06),vec3(0.05,0.04,0.12)),5.0));}   // ローブの中の脚
 return r;}
vec2 xmod(vec2 b,vec3 p){return lord(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 h=p-J[2];
 if(m>27.5){return vec4(pow(vec3(0.75,0.45,1.0),vec3(2.2))*1.6,0.6);}
 if(m>21.5){vec3 c=vec3(0.800,0.820,0.880)*(0.5+0.62*sh)+vec3(0.28)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);c*=0.92+0.12*fbm(p*25.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>18.5){vec3 c=mix(vec3(0.35,0.15,0.6),vec3(0.85,0.7,1.0),pow(max(0.0,n.y*0.5+n.z*0.6),3.0));return vec4(pow(c,vec3(2.2))*1.3,0.95);}
 if(m>17.5){vec3 c=vec3(0.950,0.750,0.300)*(0.5+0.62*sh)+vec3(0.28)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);c*=0.92+0.12*fbm(p*25.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>16.5){vec3 c=mix(vec3(0.62,0.58,0.72),vec3(0.98,0.97,1.0),sh)*(0.88+0.16*fbm(p*vec3(30.0,10.0,30.0)));return vec4(pow(c,vec3(2.2)),0.2);}
 if(m>15.5){vec3 c=mix(vec3(0.16,0.09,0.24),vec3(0.36,0.22,0.5),sh)*(0.9+0.12*fbm(p*6.0));vec3 q=p-J[0];float pan=step(0.5,fract(atan(q.x,q.z)*1.27+0.25));c=mix(c,c*0.45,pan*0.6);float bx=abs(abs(p.x)-0.085);float st=step(bx,0.04)*step(0.0,q.z);vec3 wc=vec3(0.92,0.9,0.95)*(0.75+0.3*sh);float pt=seam(fract(p.y*8.0)-0.5,0.1)*seam(bx,0.02);wc=mix(wc,vec3(0.85,0.68,0.3),pt*0.8);c=mix(c,wc,st);c=mix(c,vec3(0.95,0.75,0.32)*(0.7+0.4*sh),max(seam(bx-0.04,0.006)*step(0.0,q.z),seam(p.y-0.05,0.02)));float ar=seam(fract(atan(q.x,q.z)*2.55)-0.5,0.03)*step(p.y,0.6)*step(0.12,p.y)*(1.0-st);c=mix(c,vec3(0.85,0.68,0.3),ar*0.55);return vec4(pow(c,vec3(2.2)),0.3);}
 if(m>12.5){vec3 c=vec3(0.780,0.800,0.860)*(0.5+0.62*sh)+vec3(0.28)*pow(max(0.0,n.y*0.6+n.z*0.5),6.0);c*=0.92+0.12*fbm(p*25.0);return vec4(pow(c,vec3(2.2)),0.9);}
 if(m>5.5){vec3 c=mix(vec3(0.16,0.09,0.24),vec3(0.38,0.24,0.52),sh)*(0.9+0.12*fbm(p*6.0));return vec4(pow(c,vec3(2.2)),0.3);}
 if(m>4.5){vec3 c=vec3(0.080,0.060,0.100)*(0.74+0.34*sh)*(1.0-0.15+0.15*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.50);}
 if(m>3.5){vec3 c=vec3(0.100,0.070,0.120)*(0.74+0.34*sh)*(1.0-0.15+0.15*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>1.5){vec3 c=vec3(0.05,0.03,0.08)*(0.7+0.4*sh);return vec4(pow(c,vec3(2.2)),0.1);}
 return vec4(1.0);}
