// イフリート（11/28 2D案C「溶岩よろいの魔人」。顔は前の版のまま）：黒曜石の肩よろい（とげ）と胸の板・ひびから溶岩の光・炎をまとう太い腕・黒曜石の腕輪・大きなこぶし・腰から下は太い炎の柱・燃える髪と黒い角・光る目と怒った眉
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

vec2 ifr(vec3 p){vec3 H=J[2];vec3 h=p-H;vec3 e=vec3(abs(h.x),h.y,h.z);vec2 r=vec2(1e3,1.0);
 {float bd=sEll(p-J[1]-vec3(0.0,-0.03,-0.02),vec3(0.3,0.2,0.19));bd=smin(bd,sEll(p-J[0]-vec3(0.0,0.12,0.0),vec3(0.2,0.17,0.15)),0.1);
  for(int s=0;s<2;s++)bd=smin(bd,length(p-(s==0?J[3]:J[6]))-0.12,0.06);   // 肩
  bd=smin(bd,sTap(p,J[1]+vec3(0.0,0.1,0.0),H+vec3(0.0,-0.14,-0.03),0.1,0.085),0.05);r=U(r,vec2(bd,2.0));}
 {vec3 q=p-J[1]-vec3(0.0,-0.04,0.0);float pl=max(abs(sEll(q,vec3(0.25,0.19,0.2)))-0.022,max(-q.z+0.02,max(q.y-0.14,-q.y-0.2)));pl=max(pl,abs(q.x)-0.2);r=U(r,vec2(pl,20.0));}   // 黒曜石の胸の板
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 S=s==0?J[3]:J[6];vec3 q=S+vec3(0.03*sg,0.06,-0.01);float pd=sEll(p-q,vec3(0.17,0.11,0.16));pd=max(pd,-(p.y-q.y+0.07));
  pd=smin(pd,sTap(p,q+vec3(0.06*sg,0.05,0.0),q+vec3(0.2*sg,0.25,-0.04),0.05,0.004),0.02);pd=smin(pd,sTap(p,q+vec3(0.02*sg,0.07,0.06),q+vec3(0.08*sg,0.22,0.08),0.035,0.003),0.02);r=U(r,vec2(pd,20.0));}   // 黒曜石の肩よろいととげ
 {float hd=sEll(h-vec3(0.0,0.0,0.0),vec3(0.16,0.18,0.16));hd=smin(hd,sEll(h-vec3(0.0,-0.09,0.04),vec3(0.13,0.1,0.13)),0.05);hd=smin(hd,sEll(h-vec3(0.0,0.05,0.1),vec3(0.14,0.04,0.07)),0.04);   // 頭・あご・まゆの出っぱり（顔は前の版のまま）
  hd=smin(hd,sEll(h-vec3(0.0,-0.02,0.16),vec3(0.03,0.03,0.03)),0.03);r=U(r,vec2(hd,15.0));}
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;float hn=smin(sTap(h,vec3(0.11*sg,0.1,0.0),vec3(0.24*sg,0.17,-0.03),0.05,0.035),sTap(h,vec3(0.24*sg,0.17,-0.03),vec3(0.27*sg,0.34,-0.07),0.035,0.004),0.02);r=U(r,vec2(hn,23.0));}   // 黒い角
 r=U(r,vec2(sEll(e-vec3(0.062,0.01,0.148),vec3(0.035,0.012,0.014)),28.0));   // 光る目
 r=U(r,vec2(sTap(e,vec3(0.02,0.028,0.165),vec3(0.11,0.058,0.14),0.015,0.011),26.0));   // 怒った眉
 {float fl=1e3;for(int i=0;i<9;i++){float a2=float(i)*0.7-0.3;vec3 s=vec3(sin(a2)*0.13,0.13+0.03*cos(a2*2.0),cos(a2)*0.08-0.06);vec3 tp=s+vec3(sin(a2)*0.07,0.26+0.12*fract(float(i)*0.618),-0.08);fl=min(fl,smin(sTap(h,s,mix(s,tp,0.5),0.075,0.05),sTap(h,mix(s,tp,0.5),tp,0.05,0.004),0.02));}r=U(r,vec2(fl,24.0));}   // 燃える髪
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 a=s==0?J[3]:J[6],b=s==0?J[4]:J[7],c=s==0?J[5]:J[8];vec3 d=normalize(c-b);
  float ar=smin(sTap(p,a,b,0.12,0.1),sEll(p-mix(a,b,0.45),vec3(0.135,0.11,0.13)),0.04);ar=smin(ar,sTap(p,b,c,0.1,0.09),0.04);ar=smin(ar,sEll(p-c-d*0.06,vec3(0.1,0.095,0.1)),0.03);r=U(r,vec2(ar,3.0));   // 太い腕と大きなこぶし
  r=U(r,vec2(sTap(p,mix(b,c,0.45),mix(b,c,0.85),0.115,0.115),9.0));   // 黒曜石の腕輪
  float fa=1e3;for(int k=0;k<4;k++){float t=0.15+0.2*float(k);vec3 o=mix(a,c,t)+vec3(0.09*sg,0.03,-0.03);fa=min(fa,sTap(p,o,o+vec3(0.08*sg,0.16-0.02*float(k),-0.05),0.045,0.004));}r=U(r,vec2(fa,10.0));}   // 腕にまとう炎
 r=U(r,vec2(band(p-J[0]-vec3(0.0,0.05,0.0),0.215,0.175,0.035),21.0));   // 腰の黒い帯
 {float d=1e3;vec3 a=J[0]+vec3(0.0,0.03,0.0);for(int i=0;i<6;i++){float t=float(i);vec3 b=a+vec3(0.05*sin(t*1.7+0.5),-0.085,0.04*cos(t*1.7+0.5)-0.015);d=smin(d,sTap(p,a,b,0.2-0.033*t,0.167-0.033*t),0.03);a=b;}d=smin(d,sTap(p,a,a+vec3(0.03,-0.06,-0.02),0.01,0.002),0.02);
  for(int i=0;i<12;i++){float an=float(i)*2.4;float ht=fract(float(i)*0.618);float rr=0.19-0.15*ht;vec3 b=J[0]+vec3(sin(an)*rr,-0.06-0.42*ht,cos(an)*rr*0.85);d=smin(d,sTap(p,b,b+vec3(sin(an)*0.09,0.14+0.06*ht,cos(an)*0.08),0.055,0.004),0.03);}
  r=U(r,vec2(d,16.0));}   // 腰から下の太い炎の柱
 return r;}
vec2 xmod(vec2 b,vec3 p){return ifr(p);}
vec2 xbody(vec3 p){return vec2(1e3,1.0);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);vec3 h=p-J[2];vec3 e=vec3(abs(h.x),h.y,h.z);
 if(m>27.5){return vec4(pow(vec3(1.0,0.95,0.6),vec3(2.2))*2.6,0.6);}
 if(m>25.5){vec3 c=vec3(0.120,0.050,0.030)*(0.74+0.34*sh)*(1.0-0.00+0.00*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.20);}
 if(m>23.5){float t=clamp((h.y-0.12)/0.3,0.0,1.0);vec3 c=mix(vec3(1.0,0.3,0.02),vec3(1.0,0.66,0.08),t)*(0.85+0.3*fbm(p*9.0));return vec4(pow(c,vec3(2.2))*1.05,0.0);}
 if(m>22.5){vec3 c=vec3(0.1,0.07,0.06)*(0.5+0.6*sh)+vec3(0.3)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);return vec4(pow(c,vec3(2.2)),0.8);}
 if(m>20.5){vec3 c=vec3(0.100,0.070,0.080)*(0.74+0.34*sh)*(1.0-0.10+0.10*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.40);}
 if(m>19.5){vec3 c=vec3(0.09,0.07,0.09)*(0.5+0.6*sh)+vec3(0.35)*pow(max(0.0,n.y*0.6+n.z*0.5),10.0);float k=1.0-smoothstep(0.0,0.03,abs(fbm(p*3.5)-0.5)*1.6);c=mix(c,vec3(1.0,0.45,0.08)*1.6,k);return vec4(pow(c,vec3(2.2)),0.85);}
 if(m>15.5){float t=clamp(0.2+(J[0].y-p.y)/0.6,0.0,1.0);float st=fbm(vec3(p.x*9.0,p.y*2.5,p.z*9.0));vec3 c=mix(vec3(1.0,0.28,0.02),vec3(1.0,0.75,0.15),clamp(t*0.7+st*0.6-0.2,0.0,1.0));return vec4(pow(c,vec3(2.2))*1.15,0.0);}
 if(m>14.5){vec3 c=vec3(0.82,0.25,0.1)*(0.74+0.34*sh);c*=1.0-0.75*(1.0-smoothstep(0.0,0.009,abs(h.y+0.1+0.6*h.x*h.x)))*step(0.1,h.z)*step(abs(h.x),0.06);return vec4(pow(c,vec3(2.2)),0.35);}
 if(m>9.5){float t=clamp(0.4+(p.y-0.6)/0.4,0.0,1.0);vec3 c=mix(vec3(1.0,0.3,0.02),vec3(1.0,0.66,0.08),t)*(0.85+0.3*fbm(p*9.0));return vec4(pow(c,vec3(2.2))*1.05,0.0);}
 if(m>8.5){vec3 c=vec3(0.09,0.07,0.09)*(0.5+0.6*sh)+vec3(0.35)*pow(max(0.0,n.y*0.6+n.z*0.5),10.0);float k=1.0-smoothstep(0.0,0.03,abs(fbm(p*3.5)-0.5)*1.6);c=mix(c,vec3(1.0,0.45,0.08)*1.6,k);return vec4(pow(c,vec3(2.2)),0.85);}
 if(m>2.5){vec3 c=mix(vec3(0.55,0.12,0.05),vec3(0.82,0.24,0.1),sh)*(0.92+0.14*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.35);}
 if(m>1.5){vec3 c=mix(vec3(0.55,0.12,0.05),vec3(0.85,0.26,0.1),sh)*(0.92+0.14*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.35);}
 return vec4(1.0);}
