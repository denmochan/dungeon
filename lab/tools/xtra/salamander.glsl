// 火トカゲ（11/28 2D案B「炎のヤモリ」）：細い赤橙の体・背中に炎のたてがみ・大きな金の目（たての瞳）・丸い指先・クリーム色の腹・巻いた尾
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
 if(m>13.5){float t=clamp((p.y-0.3)/0.3,0.0,1.0);vec3 c=mix(vec3(1.0,0.3,0.02),vec3(1.0,0.66,0.08),t)*(0.85+0.3*fbm(p*9.0));return vec4(pow(c,vec3(2.2))*1.05,0.0);}
 if(m>12.5){vec3 c=vec3(1.000,0.800,0.500)*(0.74+0.34*sh)*(1.0-0.05+0.05*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.30);}
 if(m>11.5){vec3 c=vec3(1.0,0.78,0.15)*(0.85+0.25*sh);return vec4(pow(c,vec3(2.2))*1.3,0.7);}
 if(m>10.5){vec3 c=vec3(0.060,0.030,0.020)*(0.74+0.34*sh)*(1.0-0.00+0.00*2.0*fbm(p*10.0));return vec4(pow(c,vec3(2.2)),0.60);}
 if(m>1.5){float bl=smoothstep(0.1,-0.5,n.y);vec3 c=mix(vec3(0.9,0.3,0.12),vec3(1.0,0.78,0.48),bl)*(0.74+0.34*sh)*(0.9+0.18*fbm(p*14.0));float sp=step(0.72,fbm(p*7.0))*step(0.2,n.y);c=mix(c,vec3(0.55,0.12,0.06),sp*0.6);c*=1.0-0.75*(1.0-smoothstep(0.0,0.008,abs(h.y+0.01+0.25*h.x*h.x)))*step(0.12,h.z)*step(abs(h.x),0.13);return vec4(pow(c,vec3(2.2)),0.35);}
 return vec4(1.0);}
