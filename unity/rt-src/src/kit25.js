// ================= 25：強い子の作り直し（竜・骨竜・古竜・魔王・冥王・主）と、強さで大きさの段差 =================
// 竜の頭（トカゲ型）：h=頭の中の点、jaw=口の開き。距離と材料を返す（1肌 2角・牙 6目 7口の中）
const DRAGONHEAD25 = `
vec2 dHead25(vec3 h,float jaw,float bone,float east){
 float sk=sEll(h-vec3(0.0,0.03,-0.04),vec3(0.19,0.165,0.22));
 vec3 s=h;s.y*=1.3;float up=sTap(s,vec3(0.0,0.03,0.04),vec3(0.0,0.0,0.46+east*0.06),0.15,0.075)/1.3;
 float d=smin(sk,up,0.07);
 vec3 jq=h-vec3(0.0,-0.075,0.0);float ca=cos(jaw),sa=sin(jaw);jq=vec3(jq.x,ca*jq.y+sa*jq.z,-sa*jq.y+ca*jq.z);
 float lj=sTap(jq*vec3(1.0,1.5,1.0),vec3(0.0,0.0,-0.02),vec3(0.0,-0.02,0.38+east*0.05),0.12,0.05)/1.5;
 d=smin(d,lj,0.025);
 vec3 e=vec3(abs(h.x),h.y,h.z);
 d=smin(d,sEll(e-vec3(0.1,0.1,0.07),vec3(0.075,0.04,0.12)),0.035);
 d=smin(d,sEll(e-vec3(0.13,-0.04,-0.06),vec3(0.07,0.06,0.09)),0.04);
 if(bone>0.5){d=max(d,-(length(e-vec3(0.1,0.05,0.11))-0.06));d=max(d,-(sEll(e-vec3(0.06,0.0,0.43),vec3(0.03,0.025,0.04))));}
 else d=max(d,-(length(e-vec3(0.045,0.02,0.47))-0.022));
 vec2 r=vec2(d,1.0);
 float ins=sEll(h-vec3(0.0,-0.075,0.18),vec3(0.09,0.03+jaw*0.25,0.2));if(jaw>0.08&&ins<r.x)r=vec2(ins,7.0);
 float hn;
 if(east>0.5){hn=min(sTap(e,vec3(0.08,0.12,-0.12),vec3(0.13,0.36,-0.3),0.035,0.02),sTap(e,vec3(0.13,0.36,-0.3),vec3(0.22,0.5,-0.36),0.02,0.008));
  hn=min(hn,sTap(e,vec3(0.12,0.3,-0.26),vec3(0.24,0.36,-0.2),0.016,0.006));
  float wk=sTap(e,vec3(0.07,-0.02,0.42),vec3(0.22,-0.05,0.5),0.012,0.008);wk=min(wk,sTap(e,vec3(0.22,-0.05,0.5),vec3(0.42,-0.2,0.42),0.008,0.004));if(wk<r.x)r=vec2(wk,4.0);}
 else{hn=min(sTap(e,vec3(0.09,0.12,-0.1),vec3(0.2,0.25,-0.4),0.06,0.03),sTap(e,vec3(0.2,0.25,-0.4),vec3(0.25,0.42,-0.6),0.03,0.006));
  hn=min(hn,sTap(e,vec3(0.15,0.0,-0.12),vec3(0.31,-0.02,-0.34),0.035,0.004));
  hn=min(hn,sTap(e,vec3(0.17,-0.1,-0.02),vec3(0.27,-0.16,-0.18),0.025,0.003));}
 if(hn<r.x)r=vec2(hn,2.0);
 for(int k=0;k<3;k++){float z=0.14+float(k)*0.09;float t=sTap(e,vec3(0.07,-0.06,z),vec3(0.065,-0.13,z+0.01),0.022,0.003);if(t<r.x)r=vec2(t,2.0);}
 float ey=length(e-vec3(0.105,0.055,0.115))-(bone>0.5?0.035:0.03);if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`;
// ---------- 竜（翼竜・骨竜） VAR.x: 0 ふつう 1 骨 ----------
KIT24.dragon = () => ({ common: DRAGONHEAD25, body: `
vec2 body(vec3 p){
 float bone=VAR.x;
 vec3 nb=J[1]+vec3(0.0,-0.06,-0.16)*HR,n0=J[0]+vec3(0.0,0.26,0.55);
 float d;
 if(bone<0.5){
  d=sEll(p-J[0]-vec3(0.0,0.0,-0.04),vec3(0.38,0.36,0.62));
  d=smin(d,sEll(p-J[0]-vec3(0.0,0.08,0.38),vec3(0.42,0.42,0.34)),0.14);
  d=smin(d,sEll(p-J[0]-vec3(0.0,0.02,-0.42),vec3(0.36,0.34,0.3)),0.12);
  d=smin(d,smin(sTap(p,n0,J[10],0.25,0.17),sTap(p,J[10],nb,0.17,0.13),0.08),0.12);
 } else {
  d=sTap(p,J[0]+vec3(0.0,0.3,-0.55),J[0]+vec3(0.0,0.34,0.5),0.06,0.075);
  for(int i=0;i<6;i++){float k=float(i)/5.0;vec3 q=p-(J[0]+vec3(0.0,0.06,-0.3+k*0.72));float rr=0.32-abs(k-0.55)*0.14;
   float rib=max(abs(length(q.xy*vec2(1.0,0.82))-rr)-0.035,abs(q.z)-0.04);rib=max(rib,q.y-0.28);d=min(d,rib);}
  d=min(d,sEll(p-J[0]-vec3(0.0,0.12,-0.48),vec3(0.24,0.12,0.16)));
  d=min(d,sEll(p-J[0]-vec3(0.0,0.0,0.42),vec3(0.3,0.16,0.08)));
  for(int i=0;i<7;i++){float k=float(i)/6.0;vec3 c=k<0.5?mix(n0,J[10],k*2.0):mix(J[10],nb,k*2.0-1.0);d=min(d,sEll(p-c,vec3(0.085,0.075,0.07)));}
 }
 // 脚
 for(int i=0;i<4;i++){vec3 f=J[5+i];bool fr=i<2;vec3 hip=vec3(f.x*0.85,J[0].y+0.02,J[0].z+(fr?0.4:-0.4));
  vec3 kn=fr?mix(hip,f,0.5)+vec3(0.0,0.0,-0.1):mix(hip,f,0.45)+vec3(0.0,0.02,0.24);vec3 an=f+vec3(0.0,0.14,fr?-0.02:-0.16);
  float bk=bone>0.5?0.45:1.0;float lg=smin(sTap(p,hip,kn,(fr?0.15:0.22)*bk,(fr?0.1:0.13)*bk),sTap(p,kn,an,(fr?0.09:0.11)*bk,0.075*bk),0.05);
  lg=smin(lg,sTap(p,an,f+vec3(0.0,0.05,0.08),0.075*bk+0.01,0.07),0.04);if(bone>0.5)lg=min(lg,length(p-kn)-0.075);d=smin(d,lg,0.07);}
 // しっぽ
 {float bk=bone>0.5?0.4:1.0;float tl=smin(sTap(p,J[0]+vec3(0.0,0.05,-0.5),J[2],0.3*bk,0.22*bk),sTap(p,J[2],J[3],0.22*bk,0.12*bk),0.06);tl=smin(tl,sTap(p,J[3],J[4],0.12*bk,0.035),0.04);
  if(bone>0.5)for(int i=0;i<6;i++){float k=float(i)/5.0;vec3 c=k<0.5?mix(J[2],J[3],k*2.0):mix(J[3],J[4],k*2.0-1.0);tl=min(tl,sEll(p-c,vec3(0.07,0.06,0.06)*(1.0-k*0.5)));}
  d=smin(d,tl,0.08);}
 vec2 r=vec2(d,1.0);
 vec2 hd=dHead25(HR*(p-J[1]),J[9].y,bone,0.0);if(hd.y<1.5)r.x=smin(r.x,hd.x,0.07);else if(hd.x<r.x)r=hd;
 // つめ
 for(int i=0;i<4;i++){vec3 f=J[5+i];for(int k=0;k<3;k++){float o=float(k)-1.0;vec3 c=f+vec3(o*0.06,0.03,0.12+0.02*(1.0-abs(o)));float cl=sTap(p,c,c+vec3(o*0.02,-0.03,0.08),0.03,0.004);if(cl<r.x)r=vec2(cl,2.0);}}
 // 背中のとげ
 for(int i=0;i<9;i++){float k=float(i)/8.0;vec3 c;vec3 dir;
  if(i<3){c=mix(nb,J[10],float(i)/2.0)+vec3(0.0,0.13,0.0);dir=vec3(0.0,0.12,-0.08);}
  else if(i<6){c=J[0]+vec3(0.0,bone>0.5?0.36:0.4,0.35-float(i-3)*0.35);dir=vec3(0.0,0.2,-0.08);}
  else{c=mix(J[2],J[4],float(i-6)/2.5)+vec3(0.0,0.12-float(i-6)*0.03,0.0);dir=vec3(0.0,0.13,-0.08);}
  float sp=sTap(p,c,c+dir*0.7,0.045,0.004);if(sp<r.x)r=vec2(sp,2.0);}
 // しっぽの先（ひし形）
 {vec3 q=p-J[4];vec3 tz=normalize(J[4]-J[3]);vec3 tx=normalize(cross(vec3(0.0,1.0,0.0),tz));vec3 l=vec3(dot(q,tx),q.y,dot(q,tz));
  float sp=sEll(l-vec3(0.0,0.0,0.06),vec3(0.17,0.025,0.16));sp=max(sp,-(abs(l.x)*0.9-l.z+0.0));if(sp<r.x)r=vec2(sp,3.0);}
 // 翼
 float fl=J[9].x;for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3((p.x-J[0].x)*sg,p.y,p.z)-vec3(0.24,J[0].y+0.3,J[0].z+0.25);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);
  vec3 el=vec3(0.55,0.22,-0.05),wr=vec3(1.1,0.42,-0.12);
  float bn=min(sTap(w,vec3(0.0),el,0.07,0.05),sTap(w,el,wr,0.05,0.035));
  vec3 f1=vec3(1.6,0.1,-0.55),f2=vec3(1.3,-0.1,-0.85),f3=vec3(0.8,-0.15,-0.9);
  bn=min(bn,min(sTap(w,wr,f1,0.03,0.008),min(sTap(w,wr,f2,0.028,0.008),sTap(w,wr,f3,0.026,0.008))));
  float cl=sTap(w,wr,wr+vec3(0.06,0.14,0.04),0.03,0.003);if(cl<r.x)r=vec2(cl,2.0);
  if(bn<r.x)r=vec2(bn,1.0);
  float pl=w.y-(0.38*clamp(w.x/1.1,0.0,1.0)+(w.z+0.1)*0.35-0.04);
  vec2 q2=w.xz;float sh=sEll(vec3(q2.x-0.82,0.0,q2.y+0.42),vec3(0.86,1.0,0.52));
  sh=max(sh,-(length(q2-vec2(0.45,-1.05))-0.3));sh=max(sh,-(length(q2-vec2(1.02,-1.08))-0.28));sh=max(sh,-(length(q2-vec2(1.55,-0.85))-0.24));sh=max(sh,-q2.x+0.02);
  float mem=max(abs(pl)-0.018,sh);
  if(bone>0.5)mem=max(mem,(0.52-vnoise(vec3(q2*4.5,7.0)))*0.3);
  if(mem<r.x)r=vec2(mem,3.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.25;float bone=VAR.x;
 if(m<1.5){vec3 lp=p-J[0];
  if(bone>0.5){c=lin(skin)*(0.8+0.3*fbm(p*14.0));c*=0.75+0.25*smoothstep(-0.3,0.4,n.y);}
  else{c=lin(skin)*(0.72+0.38*fbm(p*9.0));vec2 sg=fract(vec2(lp.x*7.0+lp.z*4.0,lp.y*8.0+lp.z*5.0));float sc=smoothstep(0.08,0.0,min(sg.x,sg.y))*0.18;c*=1.0-sc;
   float bel=smoothstep(-0.05,-0.4,n.y)*step(lp.y,0.1);c=mix(c,lin(ACC)*(0.85+0.2*step(0.5,fract(lp.z*7.0))),bel*0.85);c*=0.85+0.25*smoothstep(-0.2,0.6,n.y);}}
 else if(m<2.5){c=lin(bone>0.5?vec3(0.95,0.93,0.86):vec3(0.94,0.88,0.72))*(0.85+0.2*fbm(p*20.0));sp=0.3;}
 else if(m<3.5){c=lin(cloth)*(0.65+0.35*fbm(p*7.0));c*=0.8+0.3*smoothstep(0.4,0.8,fbm(p*vec3(3.0,3.0,14.0)));sp=0.05;}
 else if(m<6.5){c=(bone>0.5?lin(ACC):lin(vec3(1.0,0.78,0.2)))*2.6;}
 else c=lin(vec3(1.0,0.45,0.12))*1.8;
 return vec4(c,sp);}
` });
// ---------- 古竜（とぐろを巻く大蛇の竜） J[0..16]=背骨 J[17]=頭 ----------
KIT24.serpent = () => ({ common: DRAGONHEAD25, body: `
vec2 body(vec3 p){
 float d=1e3;
 for(int i=0;i<16;i++){float k=float(i)/15.0;float ra=mix(0.05,0.3,smoothstep(0.0,0.55,k))-smoothstep(0.72,1.0,k)*0.13;float k2=float(i+1)/15.0;float rb=mix(0.05,0.3,smoothstep(0.0,0.55,k2))-smoothstep(0.72,1.0,k2)*0.13;
  d=smin(d,sTap(p,J[i],J[i+1],ra,rb),0.06);}
 vec3 nb=J[17]+vec3(0.0,-0.06,-0.16)*HR;d=smin(d,sTap(p,J[16],nb,0.17,0.15),0.08);
 vec2 r=vec2(d,1.0);
 vec2 hd=dHead25(HR*(p-J[17])/1.35,J[18].y,0.0,1.0);hd.x*=1.35;if(hd.y<1.5)r.x=smin(r.x,hd.x,0.06);else if(hd.x<r.x)r=hd;
 // 背びれ
 for(int i=2;i<16;i++){vec3 a=J[i],b=J[i+1];vec3 c=mix(a,b,0.5);vec3 t=normalize(b-a);vec3 up=normalize(vec3(0.0,1.0,0.0)-t*t.y);float k=float(i)/15.0;
  float rr=mix(0.05,0.3,smoothstep(0.0,0.55,k))-smoothstep(0.7,1.0,k)*0.1;vec3 o=c+up*(rr*0.85);float fn=sTap(p,o,o+up*0.14-t*0.08,0.045,0.004);if(fn<r.x)r=vec2(fn,3.0);}
 // 前足（小さい）
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 a=J[14]+vec3(sg*0.18,-0.02,0.0);vec3 b=a+vec3(sg*0.18,-0.2,0.12);float lg=smin(sTap(p,a,b,0.07,0.05),length(p-b)-0.06,0.03);if(lg<r.x)r=vec2(smin(lg,r.x,0.03),1.0);
  for(int k=0;k<3;k++){vec3 c=b+vec3((float(k)-1.0)*0.035,-0.02,0.05);float cl=sTap(p,c,c+vec3(0.0,-0.04,0.05),0.018,0.003);if(cl<r.x)r=vec2(cl,2.0);}}
 // たてがみ
 {vec3 h=HR*(p-J[17]);for(int k=0;k<5;k++){float fk=float(k);vec3 c=vec3(0.0,0.14-fk*0.03,-0.14-fk*0.09);float mn=sTap(h,c,c+vec3(0.0,0.06,-0.16),0.06,0.01)+(vnoise(h*20.0)-0.5)*0.02;if(mn<r.x)r=vec2(mn,8.0);}}
 // 宝玉（上位）
 if(VAR.y>0.5){vec3 h=HR*(p-J[17]);float cr=1e3;for(int k=0;k<5;k++){float a=(float(k)-2.0)*0.32;cr=min(cr,sTap(h,vec3(sin(a)*0.1,0.16,-0.04+cos(a)*0.02),vec3(sin(a)*0.15,0.3+0.04*(2.0-abs(float(k)-2.0)),-0.06),0.02,0.006));}if(cr<r.x)r=vec2(cr,5.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.35;
 if(m<1.5){c=lin(skin)*(0.78+0.32*fbm(p*10.0));vec2 sg=fract(vec2(p.x*9.0+p.z*5.0,p.y*10.0-p.z*6.0));c*=1.0-smoothstep(0.1,0.0,min(sg.x,sg.y))*0.18;
  float bel=smoothstep(0.0,-0.5,n.y);c=mix(c,lin(ACC)*(0.85+0.2*step(0.5,fract((p.x+p.z)*6.0))),bel*0.8);
  float sp2=step(0.86,vnoise(p*16.0));c=mix(c,lin(vec3(1.0,0.98,0.85)),sp2*0.7);c*=0.85+0.25*smoothstep(-0.3,0.6,n.y);}
 else if(m<2.5){c=lin(vec3(0.95,0.9,0.75));}
 else if(m<3.5){c=lin(cloth)*(0.8+0.3*fbm(p*12.0));sp=0.1;}
 else if(m<4.5){c=lin(vec3(0.5,0.32,0.15))*(0.8+0.3*fbm(p*20.0));sp=0.1;}
 else if(m<5.5){c=lin(vec3(1.0,0.8,0.3))*1.6;sp=0.9;}
 else if(m<6.5){c=lin(vec3(0.3,0.95,0.95))*2.6;}
 else if(m<7.5){c=lin(vec3(1.0,0.45,0.12))*1.8;}
 else {c=lin(skin*vec3(1.05,0.95,0.75))*(0.8+0.3*fbm(p*16.0));sp=0.1;}
 return vec4(c,sp);}
` });
// ---------- 悪魔の王（冥王・魔王・主・ガーゴイル）：2本足 ----------
// VAR.x 角：0 小さい角 1 大きい曲がり角（象牙） 2 角＋冠   VAR.y 体：0 よろい 1 ローブとマント 2 怪物（幅広・巨体）
// VAR.z 武器：0 剣を前で立てる 1 杖と玉 2 なし   VAR.w 翼：0 なし 1 あり    ACC=目・玉の光
KIT24.demon = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE(").replace("d=smin(d,sHeadNE(HR*(p-J[2])),0.07);", "d=smin(d,VAR.x<0.5?sHeadNE((HR*(p-J[2])-vec3(0.0,-0.12,0.03))/0.7)*0.7:sHeadNE(HR*(p-J[2])),0.07);"), `
 if(VAR.x<0.5){vec3 hs=(HR*(p-J[2])-vec3(0.0,-0.12,0.03))/0.7;vec3 es=vec3(abs(hs.x),hs.y,hs.z);float S=0.7;
  float hm=mix(sRBox(hs-vec3(0.0,0.05,0.0),vec3(0.36,0.38,0.36),0.16),sEll(hs-vec3(0.0,0.05,0.0),vec3(0.46,0.47,0.45)),0.4);
  hm=smin(hm,sRBox(hs-vec3(0.0,-0.22,0.22),vec3(0.26,0.12,0.16),0.06),0.05);
  hm=min(hm,sRBox(hs-vec3(0.0,0.3,0.1),vec3(0.04,0.18,0.32),0.03));
  hm=max(hm,-sRBox(es-vec3(0.16,0.06,0.44),vec3(0.13,0.035,0.12),0.01));
  if(hm*S<r.x)r=vec2(hm*S,5.0);
  float ey=sEll(es-vec3(0.16,0.06,0.36),vec3(0.1,0.03,0.04));if(ey*S<r.x)r=vec2(ey*S,6.0);
  float hb=VAR.w>1.5?1.3:1.0;float hn=min(sTap(es,vec3(0.32,0.22,0.0),vec3(0.58,0.42,-0.04),0.11,0.08),sTap(es,vec3(0.58,0.42,-0.04),vec3(0.6+0.08*hb,0.62+0.42*hb,0.02),0.08,0.012));
  if(hn*S<r.x)r=vec2(hn*S,5.0);}
 // 冥王の体：大きい肩当て・赤い垂れ布・胸の赤い玉・腕と脚のよろい・光輪
 if(VAR.x<0.5){for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 sh=s==0?J[3]:J[6];vec3 q=TR*(p-sh);q.x*=sg;
   float pa=sEll(q-vec3(0.06,0.12,0.0),vec3(0.3,0.24,0.3));pa=smin(pa,sEll(q-vec3(0.14,0.0,0.0),vec3(0.24,0.18,0.26)),0.05);if(pa<r.x)r=vec2(pa,5.0);
   float rim=max(abs(sEll(q-vec3(0.06,0.12,0.0),vec3(0.32,0.26,0.32)))-0.015,-(q.y-0.0));rim=max(rim,q.y-0.06);if(rim<r.x)r=vec2(rim,8.0);
   float cl=sRBox(q-vec3(0.26,-0.42,0.0),vec3(0.035,0.42,0.2),0.02);float bot=-0.82+0.05*sin(q.z*30.0);cl=max(cl,bot-q.y);if(cl<r.x)r=vec2(cl,9.0);}
  float ar=min(min(sTap(p,J[3],J[4],0.15,0.14),sTap(p,J[6],J[7],0.15,0.14)),min(sTap(p,J[4],J[5],0.14,0.12),sTap(p,J[7],J[8],0.14,0.12)));if(ar<r.x)r=vec2(ar,5.0);
  float lg=min(min(sTap(p,J[9],J[10],0.17,0.15),sTap(p,J[12],J[13],0.17,0.15)),min(sTap(p,J[10],J[11],0.14,0.13),sTap(p,J[13],J[14],0.14,0.13)));if(lg<r.x)r=vec2(lg,5.0);
  float ch=sEll(tp-vec3(0.0,0.3,0.05),vec3(0.42,0.3,0.3));if(ch<r.x)r=vec2(ch,5.0);
  float gm=sEll(tp-vec3(0.0,0.2,0.33),vec3(0.055,0.07,0.035));if(gm<r.x)r=vec2(gm,6.0);
  if(VAR.w>1.5){vec3 q=TR*(p-J[2])-vec3(0.0,0.42,-0.3);float hl=max(abs(length(q.xy)-0.56)-0.028,abs(q.z)-0.02);if(hl<r.x)r=vec2(hl,8.0);
   for(int k=0;k<5;k++){float fk=float(k);vec3 c=vec3(sin(tm*1.3+fk*1.26)*0.75,0.25+0.4*fract(tm*0.4+fk*0.21),cos(tm*1.3+fk*1.26)*0.5);float sp=length(p-J[0]-c)-0.05;if(sp<r.x)r=vec2(sp,6.0);}}}
 if(VAR.x>0.5){vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);
  float br=sEll(e-vec3(0.14,0.13,0.27),vec3(0.13,0.05,0.08));if(br<r.x)r=vec2(smin(br,r.x,0.04),1.0);
  if(VAR.x<0.5){float hm=sEll(h-vec3(0.0,0.08,0.0),vec3(0.48,0.48,0.45));hm=max(hm,-sRBox(h-vec3(0.0,0.04,0.42),vec3(0.27,0.035,0.14),0.01));hm=max(hm,-h.y-0.18);
   hm=min(hm,sRBox(h-vec3(0.0,0.3,0.25),vec3(0.03,0.2,0.2),0.02));if(hm<r.x)r=vec2(hm,5.0);}
  float ey=sEll(e-vec3(0.13,0.04,VAR.x<0.5?0.36:0.31),vec3(0.07,0.03,0.04));if(ey<r.x)r=vec2(ey,6.0);
  float fg=sTap(e,vec3(0.1,-0.16,0.3),vec3(0.1,-0.27,0.31),0.03,0.004);if(fg<r.x)r=vec2(fg,2.0);
  float hn;
  if(VAR.x<0.5){hn=sTap(e,vec3(0.2,0.25,0.0),vec3(0.32,0.6,-0.12),0.08,0.01);}
  else{hn=min(sTap(e,vec3(0.28,0.22,0.0),vec3(0.62,0.32,-0.06),0.1,0.075),sTap(e,vec3(0.62,0.32,-0.06),vec3(0.82,0.62,0.0),0.075,0.04));hn=min(hn,sTap(e,vec3(0.82,0.62,0.0),vec3(0.8,0.9,0.08),0.04,0.006));}
  if(hn<r.x)r=vec2(hn,2.0);
  if(VAR.x>1.5){float cr=sRBox(h-vec3(0.0,0.4,0.0),vec3(0.2,0.05,0.2),0.03);cr=max(cr,-sRBox(h-vec3(0.0,0.4,0.0),vec3(0.16,0.2,0.16),0.02));
   for(int k=0;k<5;k++){float a=float(k)*1.2566;vec3 c=vec3(sin(a)*0.19,0.43,cos(a)*0.19);cr=min(cr,sTap(h,c,c+vec3(0.0,0.16,0.0),0.04,0.005));}if(cr<r.x)r=vec2(cr,8.0);}}
 // 肩当て（とげつき）・胸当て
 if(VAR.y>1.5){float big=VAR.y>1.5?1.35:1.0;for(int s=0;s<2;s++){vec3 sh=s==0?J[3]:J[6];vec3 o=normalize(vec3(sh.x-J[1].x,0.0,sh.z-J[1].z)+vec3(0.0001));
   float pa=sEll(p-sh-vec3(0.0,0.08,0.0),vec3(0.24,0.17,0.22)*big);if(pa<r.x)r=vec2(pa,5.0);
   for(int k=0;k<2;k++){vec3 c=sh+vec3(0.0,0.18*big,0.0)+o*(0.05+float(k)*0.1)*big;float sp=sTap(p,c,c+vec3(o.x*0.12,0.2,o.z*0.12)*big,0.05*big,0.004);if(sp<r.x)r=vec2(sp,2.0);}}
  float ch=sEll(tp-vec3(0.0,0.28,0.06),vec3(0.36,0.27,0.27)*vec3(big,1.0,1.0));if(ch<r.x)r=vec2(ch,5.0);
  float bl=sRBox(tp-vec3(0.0,0.06,0.02),vec3(0.33*big,0.05,0.27),0.03);if(bl<r.x)r=vec2(bl,5.0);}
 // ローブ・マント
 if(VAR.y>0.5&&VAR.y<1.5){float yy=clamp((0.12-tp.y)/0.62,0.0,1.0);float rb=length(tp.xz*vec2(1.0,1.15))-mix(0.34,0.52,yy);rb=max(rb,max(tp.y-0.2,-0.52-tp.y));if(rb<r.x)r=vec2(rb,3.0);
  float cp=sRBox(tp-vec3(0.0,0.05,-0.3),vec3(0.42+max(0.0,-tp.y)*0.2,0.58,0.03),0.02);cp=max(cp,-0.52-tp.y);float bot=-0.5+0.04*sin(tp.x*30.0);cp=max(cp,bot-tp.y);if(cp<r.x)r=vec2(cp,9.0);
  float cl=1e3;for(int k=0;k<7;k++){float a=(float(k)-3.0)*0.4;vec3 c=vec3(sin(a)*0.3,0.5,cos(a)*0.22-0.04);cl=min(cl,sTap(tp,c,c+vec3(sin(a)*0.1,0.24,cos(a)*0.06-0.04),0.05,0.006));}if(cl<r.x)r=vec2(cl,2.0);
  float gem=length(tp-vec3(0.0,0.36,0.26))-0.06;if(gem<r.x)r=vec2(gem,6.0);}
 // 怪物の体（魔王）：太い胴・大きい腕
 if(VAR.y>1.5){float bu=sEll(tp-vec3(0.0,0.3,-0.06),vec3(0.5,0.34,0.32));if(bu<r.x)r=vec2(smin(bu,r.x,0.06),1.0);
  float ar=min(sTap(p,J[3],J[4],0.19,0.17),sTap(p,J[6],J[7],0.19,0.17));ar=min(ar,min(sTap(p,J[4],J[5],0.18,0.16),sTap(p,J[7],J[8],0.18,0.16)));if(ar<r.x)r=vec2(ar,10.0);
  float lg=min(min(sTap(p,J[9],J[10],0.26,0.21),sTap(p,J[12],J[13],0.26,0.21)),min(sTap(p,J[10],J[11],0.21,0.2),sTap(p,J[13],J[14],0.21,0.2)));lg=min(lg,min(sEll(p-vec3(J[11].x,0.1,J[11].z+0.06),vec3(0.2,0.12,0.26)),sEll(p-vec3(J[14].x,0.1,J[14].z+0.06),vec3(0.2,0.12,0.26))));
  if(lg<r.x)r=vec2(smin(lg,r.x,0.06),5.0);}
 else{float gv=min(sTap(p,mix(J[4],J[5],0.35),J[5],0.12,0.13),sTap(p,mix(J[7],J[8],0.35),J[8],0.12,0.13));if(gv<r.x)r=vec2(gv,10.0);}
 // 翼
 if(VAR.w>0.5){float fl=0.25+0.15*sin(tm*3.0);for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=TR*(p-J[1]);w.x*=sg;w-=vec3(0.12,0.05,-0.22);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x-sa*w.z,w.y,sa*w.x+ca*w.z);
   vec3 a1=vec3(0.45,0.45,-0.15),a2=vec3(0.75,0.85,-0.1);float bn=min(sTap(w,vec3(0.0),a1,0.06,0.04),sTap(w,a1,a2,0.04,0.02));
   vec3 f1=vec3(1.0,0.2,-0.2),f2=vec3(0.75,-0.25,-0.18),f3=vec3(0.35,-0.35,-0.16);bn=min(bn,min(sTap(w,a2,f1,0.025,0.006),min(sTap(w,a2,f2,0.022,0.006),sTap(w,a2,f3,0.02,0.006))));
   if(bn<r.x)r=vec2(bn,1.0);float tz=-0.16+w.x*-0.05;vec2 q2=w.xy;float sh=sEll(vec3(q2.x-0.5,q2.y-0.15,0.0),vec3(0.55,0.65,1.0));
   sh=max(sh,-(length(q2-vec2(0.95,-0.35))-0.3));sh=max(sh,-(length(q2-vec2(0.5,-0.62))-0.26));sh=max(sh,-q2.x+0.05);float mem=max(abs(w.z-tz)-0.015,sh);if(mem<r.x)r=vec2(mem,11.0);}}
 // 武器
 if(VAR.z<0.5){vec3 g=mix(J[5],J[8],0.5)+vec3(0.0,0.0,0.06);vec3 dn=vec3(0.0,-1.0,0.12);
  float bl=sOBox(p,g+dn*0.08,g+dn*0.95,vec3(1.0,0.0,0.0),vec2(0.075,0.014))-0.004;if(bl<r.x)r=vec2(bl,12.0);
  float gd=sOBox(p,g+dn*0.02,g+dn*0.08,vec3(1.0,0.0,0.0),vec2(0.2,0.03));if(gd<r.x)r=vec2(gd,8.0);float hd=sTap(p,g+dn*0.02,g-dn*0.26,0.035,0.035);if(hd<r.x)r=vec2(hd,4.0);
  float pm=length(p-(g-dn*0.29))-0.05;if(pm<r.x)r=vec2(pm,6.0);}
 else if(VAR.z<1.5){vec3 w=J[5],up=normalize(vec3(-0.05,1.0,0.1));float st=sTap(p,w-up*0.7,w+up*1.0,0.04,0.035);if(st<r.x)r=vec2(st,4.0);vec3 ob=w+up*1.12;
  float o=length(p-ob)-0.12;if(o<r.x)r=vec2(o,6.0);float cw=max(abs(length(p-ob)-0.15)-0.02,-(p.y-ob.y+0.02));cw=max(cw,abs(p.x-ob.x)-0.03);if(cw<r.x)r=vec2(cw,8.0);
  float fl=sTap(p,J[8]+vec3(0.0,0.08,0.05),J[8]+vec3(0.03*sin(tm*9.0),0.38+0.05*sin(tm*13.0),0.05),0.1,0.0);if(fl<r.x)r=vec2(fl,6.0);}
`), col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.1;vec3 lp=p-J[0];
 if(m<1.5){c=lin(skin)*(0.8+0.3*fbm(p*10.0));c*=0.8+0.25*smoothstep(-0.3,0.6,n.y);
  if(VAR.y>0.5&&VAR.y<1.5&&p.y<J[0].y+0.05)c=lin(vec3(0.38,0.2,0.45))*(0.8+0.3*fbm(p*9.0));}
 else if(m<2.5){c=lin(vec3(0.93,0.88,0.74))*(0.85+0.2*fbm(p*14.0));sp=0.3;}
 else if(m<3.5){c=lin(vec3(0.38,0.2,0.45))*(0.75+0.3*fbm(p*vec3(9.0,28.0,9.0)));sp=0.05;}
 else if(m<4.5){c=lin(vec3(0.42,0.26,0.13))*(0.8+0.3*fbm(p*vec3(25.0,4.0,25.0)));}
 else if(m<5.5){c=lin(skin*0.75+vec3(0.06,0.05,0.08))*(0.75+0.35*fbm(p*16.0));sp=0.7;}
 else if(m<6.5){c=lin(ACC)*2.6;}
 else if(m<8.5){c=lin(vec3(0.95,0.72,0.25))*(0.8+0.3*fbm(p*20.0));sp=0.9;}
 else if(m<9.5){c=lin(cloth)*(0.7+0.35*fbm(p*vec3(8.0,24.0,8.0)));sp=0.05;}
 else if(m<10.5){c=lin(cloth*0.85)*(0.75+0.3*fbm(p*12.0));sp=0.4;}
 else if(m<11.5){c=lin(skin*0.6+cloth*0.25)*(0.7+0.35*fbm(p*7.0));sp=0.05;}
 else {c=lin(vec3(0.78,0.8,0.86))*(0.85+0.2*fbm(p*20.0));sp=0.9;}
 return vec4(c,sp);}
` });
// ---------- 割り当て ----------
Object.assign(KITOF24, { underlord: "demon", maou: "demon", lord: "demon", elderdragon: "serpent" });
Object.assign(SPCOLX24, {
  underlord: [[0.36, 0.32, 0.4], [0.8, 0.12, 0.12]], maou: [[0.42, 0.36, 0.5], [0.62, 0.12, 0.12]], lord: [[0.62, 0.6, 0.68], [0.7, 0.12, 0.15]],
  elderdragon: [[0.86, 0.7, 0.3], [0.85, 0.45, 0.2]], bonedragon: [[0.88, 0.86, 0.78], [0.3, 0.32, 0.34]], dragon: [[0.78, 0.2, 0.14], [0.5, 0.1, 0.12]] });
Object.assign(SPVAR24, {
  underlord: [[0, 0, 0, 1], [1.0, 0.25, 0.2]], maou: [[2, 2, 0, 0], [1.0, 0.3, 0.2]], lord: [[2, 1, 1, 1], [0.8, 0.4, 1.0]],
  dragon: [[0, 0, 0, 0], [0.95, 0.78, 0.5]], bonedragon: [[1, 0, 0, 0], [0.35, 1.0, 0.9]], elderdragon: [[0, 1, 0, 0], [0.98, 0.92, 0.65]] });
SPCOL24.demon = SPCOLX24.underlord; SPCOL24.serpent = SPCOLX24.elderdragon;
FACEIDX24.demon = -1;
// 体の当たりの球
Object.assign(SPBOUND24, { dragon: [1.0, 2.3], serpent: [0.9, 1.75], demon: [1.0, 1.9] });
// 強さで大きさに段差：★0≒1、★1は少し大きく、★2の竜・魔王は2倍前後、★3は2.5倍
const SPSCL25 = {
  orc: 1.3, gargoyle: 1.25, mimic: 1.05,
  golem: 1.5, chimera: 1.35, berserker: 1.4, minerorc: 1.4, bogtroll: 1.5, ogremage: 1.35, stonespider: 1.3, bonewarden: 1.2, ratking: 1.2, ghoul: 1.1, slimeknight: 1.1,
  dragon: 2.1, bonedragon: 2.1, flamechimera: 1.9, fortgolem: 2.1, underlord: 1.85, rotlord: 1.9, count: 1.25, vaultkeeper: 1.6, mindlord: 1.5, lavaslime: 1.5, gemeater: 1.4,
  maou: 2.7, elderdragon: 2.5, lord: 2.0 };
for (const k in SPSCL24) delete SPSCL24[k]; Object.assign(SPSCL24, SPSCL25);
const EVOSCL25 = [1, 1.1, 1.2];
// 動き
const rigSp24_0 = rigSp24;
rigSp24 = function (sp0, mode, t){
  const sp = kitOf24(sp0), ph = t * Math.PI * 2;
  if (sp === "demon") { const R = rig24(mode, t); if (R.tool === 1) R.tool = -1; return R; }
  if (sp === "dragon") { const J = Array.from({ length: 40 }, () => [0, -9, 0]); const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3.2 : 1.6)), sw = Math.sin(ph / 2.4), roar = sl ? 0 : Math.pow(Math.max(0, Math.sin(ph / 3.2)), 6);
    let HR;
    if (sl) { J[0] = [0, 0.42 + s * 0.015, 0]; J[1] = [0.55, 0.32, 0.95]; J[10] = [0.3, 0.45, 0.85]; HR = m3mul(rotY(-0.6), rotX(0.25));
      J[2] = [0, 0.3, -0.65]; J[3] = [-0.35, 0.18, -1.15]; J[4] = [-0.9, 0.12, -1.0]; }
    else { J[0] = [0, 0.82 + s * 0.015, 0]; J[1] = [sw * 0.1, 1.78 + s * 0.03 + roar * 0.1, 1.02 - roar * 0.05]; J[10] = [sw * 0.04, 1.42 + s * 0.02, 0.8]; HR = m3mul(rotY(sw * 0.3), rotX(0.05 + s * 0.05 - roar * 0.35));
      J[2] = [0, 0.7, -0.75]; J[3] = [sw * 0.3, 0.45, -1.35]; J[4] = [sw * 0.65, 0.3, -1.95]; }
    const fy = 0.0; J[5] = [-0.3, fy, sl ? 0.55 : 0.42]; J[6] = [0.3, fy, sl ? 0.55 : 0.42]; J[7] = [-0.36, fy, -0.36]; J[8] = [0.36, fy, -0.36];
    J[9] = [sl ? -0.75 : 0.35 + 0.3 * Math.sin(ph / 1.1) + roar * 0.4, sl ? 0 : 0.05 + roar * 0.4, 0];
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "serpent") { const J = Array.from({ length: 40 }, () => [0, -9, 0]); const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3.4 : 1.8)), sw = Math.sin(ph / 2.6);
    // とぐろ：外側のしっぽの先から内へ、2周目で少し上に重なる
    for (let i = 0; i < 12; i++) { const k = i / 11, a = -Math.PI / 2 - 2 * Math.PI * 1.05 * (1 - k), rr = 0.95 - k * 0.28, y = 0.1 + k * 0.12 + (k > 0.6 ? (k - 0.6) * 0.55 : 0);
      J[i] = [Math.cos(a) * rr, y + 0.02 * Math.sin(ph / 1.8 + k * 4), Math.sin(a) * rr * 0.9 - 0.1]; }
    const hy = sl ? 0.62 : 2.05 + s * 0.05, hz = sl ? 0.95 : 0.2;
    const nk = [[0, 0.75, -0.7], [sw * 0.06, 1.15, -0.62], [sw * 0.1, 1.55, -0.45], [sw * 0.14, 1.85, -0.15]];
    if (sl) { nk[0] = [-0.3, 0.6, -0.6]; nk[1] = [-0.55, 0.6, -0.2]; nk[2] = [-0.5, 0.62, 0.3]; nk[3] = [-0.25, 0.62, 0.7]; }
    nk.forEach((v, i) => J[12 + i] = v); J[16] = sl ? [0.05, 0.62, 0.85] : [sw * 0.16, hy - 0.1, hz - 0.18];
    J[17] = [sw * 0.18, hy, hz]; J[18] = [0, sl ? 0 : 0.04 + Math.pow(Math.max(0, Math.sin(ph / 3.6)), 6) * 0.4, 0];
    const HR = sl ? m3mul(rotY(0.4), rotX(0.2)) : m3mul(rotY(sw * 0.35), rotX(0.15 + s * 0.04));
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  return rigSp24_0(sp0, mode, t);
};
LOOPK24.serpent = 3.6; LOOPK24.dragon = 3.2;
SP3D24.demon = 1; SP3D24.serpent = 1;
// ---------- オーク一族（幅広でずんぐり）：VAR.x 0 オーク 1 鉱夫 2 狂戦士 3 鬼の術師 4 沼トロル ----------
KIT24.orc = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE(").replace("if(tool>0.5&&tool<1.5){", "if(tool>0.5&&tool<1.5&&(VAR.x<0.5||VAR.x>0.5&&VAR.x<2.5)){"), `
 {float bu=sEll(tp-vec3(0.0,0.3,-0.02),vec3(0.54,0.38,0.38));
  for(int s=0;s<2;s++){vec3 sh=s==0?J[3]:J[6];bu=smin(bu,sEll(p-sh-vec3(0.0,0.04,-0.02),vec3(0.25,0.23,0.24)),0.08);}
  bu=min(bu,min(sTap(p,J[3],J[4],0.17,0.15),sTap(p,J[6],J[7],0.17,0.15)));bu=min(bu,min(sTap(p,J[4],J[5],0.15,0.15),sTap(p,J[7],J[8],0.15,0.15)));
  bu=min(bu,min(sTap(p,J[9],J[10],0.2,0.16),sTap(p,J[12],J[13],0.2,0.16)));
  float nd=smin(r.x,bu,0.08);if(bu<r.x)r.y=1.0;r.x=nd;}
 {vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);float tk=sTap(e,vec3(0.14,-0.22,0.3),vec3(0.18,-0.03,0.38),0.05,0.012);if(tk<r.x)r=vec2(tk,2.0);
  float er=sTap(e,vec3(0.36,0.06,-0.02),vec3(0.52,0.16,-0.08),0.07,0.015);if(er<r.x)r=vec2(er,1.0);
  if(VAR.x<0.5){vec3 sp=J[6]+vec3(0.0,0.12,0.0);float pa=sEll(p-sp,vec3(0.27,0.14,0.26));if(pa<r.x)r=vec2(pa,5.0);float st=sTap(p,sp+vec3(0.05,0.1,0.0),sp+vec3(0.12,0.3,0.0),0.05,0.005);if(st<r.x)r=vec2(st,2.0);}
  if(VAR.x>0.5&&VAR.x<1.5){float hat=max(sEll(h-vec3(0.0,0.2,0.0),vec3(0.5,0.38,0.47)),-h.y+0.12);hat=min(hat,sEll(h-vec3(0.0,0.13,0.06),vec3(0.58,0.035,0.56)));if(hat<r.x)r=vec2(hat,9.0);
   float lm=length(h-vec3(0.0,0.36,0.4))-0.07;if(lm<r.x)r=vec2(lm,6.0);
   float ap=sRBox(tp-vec3(0.0,0.0,0.33),vec3(0.36,0.3,0.03),0.03);if(ap<r.x)r=vec2(ap,3.0);}
  if(VAR.x>1.5&&VAR.x<2.5){float hd=max(abs(sEll(h-vec3(0.0,0.08,-0.04),vec3(0.52,0.54,0.5)))-0.05,-sEll(h-vec3(0.0,-0.04,0.36),vec3(0.36,0.34,0.3)));
   hd=min(hd,sTap(e,vec3(0.22,0.42,0.0),vec3(0.3,0.66,-0.06),0.1,0.02));hd=min(hd,sEll(tp-vec3(0.0,0.42,-0.22),vec3(0.5,0.2,0.22)));if(hd<r.x)r=vec2(hd,9.0);
   vec3 w=J[8];vec3 a=w+vec3(0.0,-0.25,0.05),b=w+vec3(0.0,0.6,0.1);float hl=sTap(p,a,b,0.035,0.03);if(hl<r.x)r=vec2(hl,4.0);vec3 ah=b+vec3(0.0,-0.05,0.0);float ax=sEll(p-ah-vec3(0.12,0.0,0.0),vec3(0.13,0.16,0.03));if(ax<r.x)r=vec2(ax,5.0);
   for(int s=0;s<2;s++){vec3 c=(s==0?J[1]+vec3(-0.18,0.05,0.3):J[1]+vec3(0.15,0.1,0.32));float pt=sRBox(p-c,vec3(0.06,0.015,0.01),0.005);if(pt<r.x)r=vec2(pt,6.0);}}
  if(VAR.x>2.5&&VAR.x<3.5){float yy=clamp((0.42-tp.y)/0.95,0.0,1.0);float rb=length(tp.xz*vec2(1.0,1.1))-mix(0.5,0.72,yy*yy);rb=max(rb,max(tp.y-0.45,-0.55-tp.y));if(rb<r.x)r=vec2(rb,3.0);
   float tr=sRBox(tp-vec3(0.0,0.0,0.6),vec3(0.18,0.02,0.02),0.01);if(tr<r.x)r=vec2(tr,8.0);
   float hn=sTap(e,vec3(0.2,0.3,0.0),vec3(0.3,0.58,0.0),0.06,0.01);if(hn<r.x)r=vec2(hn,2.0);
   vec3 w=J[5],up=normalize(vec3(-0.05,1.0,0.08));float st=sTap(p,w-up*0.55,w+up*1.05,0.03,0.025);if(st<r.x)r=vec2(st,4.0);float fl=sTap(p,w+up*1.08,w+up*1.08+vec3(0.02*sin(tm*9.0),0.22,0.0),0.07,0.0);if(fl<r.x)r=vec2(fl,6.0);}
  if(VAR.x>3.5){float ms=sEll(tp-vec3(0.0,0.62,-0.12),vec3(0.66,0.5,0.52))+(vnoise(p*7.0)-0.5)*0.08;ms=max(ms,-(sEll(h-vec3(0.0,-0.1,0.35),vec3(0.42,0.36,0.3))));if(ms<r.x)r=vec2(ms,10.0);}}
`), col: GOBCOL24().replace(" else c=lin(vec3(0.42,0.36,0.30))", ` else if(m>8.5&&m<9.5){c=lin(ACC)*(0.8+0.3*fbm(p*12.0));sp=0.25;}
 else if(m>9.5&&m<10.5){c=lin(ACC)*(0.65+0.45*fbm(p*6.0));c=mix(c,lin(vec3(0.75,0.95,0.4)),step(0.82,vnoise(p*14.0))*0.8);sp=0.4;}
 else if(m>7.5&&m<8.5){c=lin(vec3(0.95,0.75,0.3));sp=0.8;}
 else c=lin(vec3(0.42,0.36,0.30))`) });
Object.assign(SPVAR24, { orc: [[0, 0, 0, 0], [0.5, 0.5, 0.55]], minerorc: [[1, 0, 0, 0], [0.88, 0.66, 0.2]], berserker: [[2, 0, 0, 0], [0.55, 0.55, 0.6]], ogremage: [[3, 0, 0, 0], [0.5, 0.25, 0.6]], bogtroll: [[4, 0, 0, 0], [0.5, 0.66, 0.3]] });
Object.assign(SPCOLX24, { minerorc: [[0.4, 0.55, 0.28], [0.5, 0.3, 0.16]], berserker: [[0.42, 0.55, 0.26], [0.45, 0.28, 0.15]], ogremage: [[0.42, 0.55, 0.3], [0.48, 0.22, 0.6]], bogtroll: [[0.36, 0.48, 0.22], [0.3, 0.38, 0.18]] });
Object.assign(SPBOUND24, { orc: [0.9, 1.7] });
// 確認用：いちばん大きい子（第3段階）を8体並べる
function caveCastBig24(room, sp = "dragon"){ const L = [];
  for (let i = 0; i < 4; i++) { L.push({ sp, evo: 2, mode: "idle", t: i * 0.7, o: [-13.5 + i * 9, 0, -6.5], r: 0.15 * (i - 1.5) }); L.push({ sp: i % 2 ? "elderdragon" : "maou", evo: 2, mode: "idle", t: i * 0.5 + 0.3, o: [-13.5 + i * 9, 0, 5.5], r: Math.PI + 0.1 * (i - 1.5) }); }
  [[-3.6, 0.2], [0.0, -0.4], [3.6, 0.5]].forEach(([x, z], i) => L.push({ sp: "goblin", mode: "slash", t: i * 0.3, o: [x, 0, z], r: i - 1 }));
  return L; }
// ---------- 目玉の一族：VAR.x 0 触手 1 コウモリの翼 2 クモの脚 3 霊の尾 4 石の箱 ----------
KIT24.eye = () => ({ body: `
vec3 eyeC(){return VAR.x>3.5?vec3(J[0].x,0.62,J[0].z+0.08):(VAR.x>1.5&&VAR.x<2.5?J[0]-vec3(0.0,0.35,0.0):J[0]);}
vec2 body(vec3 p){
 vec3 E=eyeC();vec3 b=HR*(p-E);float d=length(b)-0.42;vec2 r=vec2(d,1.0);
 if(VAR.x<0.5){for(int i=0;i<5;i++){float a=float(i)*1.2566;vec3 o=E+vec3(cos(a)*0.2,-0.3,sin(a)*0.2);vec3 tip=o+vec3(cos(a)*0.25+0.1*sin(tm*2.0+float(i)),-0.55,sin(a)*0.25+0.1*cos(tm*1.7+float(i)));
  float t=sTap(p,o,tip,0.07,0.015);if(t<r.x)r=vec2(smin(t,r.x,0.06),3.0);}}
 else if(VAR.x<1.5){float fl=0.35+0.45*sin(tm*12.0);for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3((p.x-E.x)*sg,p.y-E.y,p.z-E.z)-vec3(0.36,0.08,-0.05);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);
   float wg=sEll(w-vec3(0.3,0.05,0.0),vec3(0.34,0.22,0.03));for(int k=0;k<3;k++){wg=max(wg,-(length(w.xy-vec2(0.12+0.2*float(k),-0.24))-0.1));}wg=min(wg,sTap(w,vec3(0.0),vec3(0.6,0.18,0.0),0.03,0.01));
   float ea=sTap(w,vec3(-0.12,0.26,0.0),vec3(-0.06,0.44,0.0),0.05,0.005);if(ea<r.x)r=vec2(ea,4.0);if(wg<r.x)r=vec2(wg,3.0);}}
 else if(VAR.x<2.5){for(int i=0;i<8;i++){float sx=i<4?-1.0:1.0;float k=float(i<4?i:i-4);float ph=tm*7.0+k*1.57+(sx>0.0?0.8:0.0);
   vec3 base=E+vec3(sx*0.3,-0.12,0.22-k*0.15);vec3 foot=vec3(E.x+sx*(0.85+0.06*sin(k*1.3)),0.02+max(0.0,sin(ph))*0.08,E.z+0.6-k*0.4);
   vec3 knee=mix(base,foot,0.4)+vec3(sx*0.08,0.38,0.0);float lg=min(sTap(p,base,knee,0.05,0.035),sTap(p,knee,foot,0.035,0.012));if(lg<r.x)r=vec2(lg,4.0);}}
 else if(VAR.x<3.5){vec3 t0=E+vec3(0.0,-0.2,-0.1),t1=E+vec3(0.15*sin(tm*2.0),-0.6,-0.3),t2=E+vec3(-0.2*sin(tm*2.0+1.0),-0.85,-0.55);
   float tl=smin(sTap(p,t0,t1,0.34,0.2),sTap(p,t1,t2,0.2,0.02),0.08);if(tl<r.x)r=vec2(smin(tl,r.x,0.1),3.0);
   for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 a=E+vec3(sg*0.36,-0.1,0.05),c=a+vec3(sg*0.3,0.18+0.06*sin(tm*3.0+float(s)),0.1);float ar=smin(sTap(p,a,c,0.09,0.05),length(p-c)-0.08,0.04);if(ar<r.x)r=vec2(ar,3.0);}}
 else{vec3 q=p-vec3(J[0].x,0.0,J[0].z);float bx=sRBox(q-vec3(0.0,0.62,0.0),vec3(0.52,0.62,0.4),0.08)+(vnoise(p*9.0)-0.5)*0.03;bx=min(bx,sRBox(q-vec3(0.0,0.06,0.0),vec3(0.62,0.06,0.48),0.03));
   bx=max(bx,-(length((p-E).xy)-0.34+max(0.0,-(p-E).z)*0.0));bx=max(bx,-sRBox(q-vec3(0.0,0.62,0.6),vec3(0.36,0.36,0.3),0.06));if(bx<r.x)r=vec2(bx,7.0);
   float rn=max(abs(length((p-E).xy)-0.4)-0.04,abs((p-E).z-0.38)-0.04);if(rn<r.x)r=vec2(rn,7.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 E=eyeC();vec3 b=HR*(p-E);vec3 c;float sp=0.6;
 if(m<1.5){c=lin(skin)*(0.85+0.15*fbm(b*8.0));float rr=length(b.xy);if(b.z>0.0){if(rr<0.2)c=lin(cloth)*(0.7+0.5*fbm(b*20.0));if(rr<0.09)c=lin(vec3(0.02));if(length(b.xy-vec2(-0.05,0.06))<0.035)c=vec3(1.5);
   else if(rr>0.2&&step(0.75,fbm(vec3(b.xy*12.0,1.0)))>0.5)c=mix(c,lin(vec3(0.8,0.2,0.2)),0.6);}}
 else if(m<3.5){c=lin(VAR.x<0.5?skin*vec3(0.75,0.6,0.62):ACC)*(0.8+0.3*fbm(p*10.0));sp=0.3;}
 else if(m<4.5){c=lin(ACC*0.8)*(0.8+0.3*fbm(p*12.0));sp=0.2;}
 else {c=lin(ACC)*(0.7+0.4*fbm(p*7.0));float cr=step(0.92,1.0-abs(vnoise(p*6.0)-0.5)*2.0);c*=1.0-cr*0.4;sp=0.1;}
 return vec4(c,sp);}
` });
Object.assign(KITOF24, { eyebat: "eye", eyespider: "eye", wraitheye: "eye" });
Object.assign(SPCOLX24, { eyebat: [[0.95, 0.93, 0.9], [0.85, 0.15, 0.2]], eyespider: [[0.95, 0.93, 0.9], [0.85, 0.15, 0.2]], wraitheye: [[0.62, 0.86, 0.8], [0.85, 0.15, 0.25]], stoneeye: [[0.95, 0.92, 0.88], [0.85, 0.2, 0.2]] });
Object.assign(SPVAR24, { eyebat: [[1, 0, 0, 0], [0.55, 0.3, 0.6]], eyespider: [[2, 0, 0, 0], [0.18, 0.14, 0.18]], wraitheye: [[3, 0, 0, 0], [0.42, 0.72, 0.7]], stoneeye: [[4, 0, 0, 0], [0.48, 0.48, 0.5]] });
// ---------- 霊：VAR.x 1 キノコのかさ ----------
{ const G = KIT24.ghost; KIT24.ghost = () => { const K = G();
  return { body: K.body.replace(" return vec2(d,1.0);}", ` vec2 r=vec2(d,1.0);
 if(VAR.x>0.5){float cap=sEll(b-vec3(0.0,0.3,-0.02),vec3(0.66,0.3,0.62));cap=max(cap,-(b.y-0.2));cap+=(vnoise(b*14.0)-0.5)*0.015;if(cap<r.x)r=vec2(cap,4.0);}
 return r;}`), col: K.col.replace("vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);", "vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);if(m>3.5){vec3 cc=lin(ACC)*(0.75+0.3*fbm(b*9.0));if(n.y<-0.2)cc=lin(ACC*0.5+0.3);float sp2=step(0.8,vnoise(b*7.0));cc=mix(cc,lin(vec3(0.95,0.9,0.95)),sp2*0.8);return vec4(cc,0.1);}") }; }; }
Object.assign(SPVAR24, { sporewraith: [[1, 0, 0, 0], [0.58, 0.36, 0.7]] });
Object.assign(SPCOLX24, { sporewraith: [[0.62, 0.78, 0.7], [0.5, 0.66, 0.6]] });
// ---------- ネズミ：VAR.x 1 背中にキノコ 2 ネズミの山（王） ----------
{ const R0 = KIT24.rat; KIT24.rat = () => { const K = R0();
  return { body: K.body.replace("vec2 body(vec3 p){", "vec2 bodyR(vec3 p){") + `
vec2 body(vec3 p){
 if(VAR.x>1.5){vec2 r=vec2(1e3,1.0);for(int i=0;i<6;i++){vec3 o=i<3?vec3(-0.6+float(i)*0.6,0.0,0.0):(i<5?vec3(-0.3+float(i-3)*0.6,0.4,-0.08):vec3(0.0,0.8,-0.16));float sg=i==1||i==3?-1.0:1.0;
   vec3 q=(p-o)/0.62;q.x*=sg;q.z+=float(i)*0.03;vec2 b=bodyR(q);b.x*=0.62;if(b.x<r.x)r=b;}
  vec3 c=vec3(0.0,1.22,-0.1);float cr=max(abs(length((p-c).xz)-0.13)-0.025,abs(p.y-c.y)-0.06);for(int k=0;k<5;k++){float a=float(k)*1.2566;cr=min(cr,sTap(p,c+vec3(sin(a)*0.13,0.04,cos(a)*0.13),c+vec3(sin(a)*0.13,0.16,cos(a)*0.13),0.03,0.005));}if(cr<r.x)r=vec2(cr,8.0);
  return r;}
 vec2 r=bodyR(p);
 if(VAR.x>0.5){vec3 q=p-J[0]-vec3(0.0,0.3,-0.05);float cap=max(sEll(q-vec3(0.0,0.08,0.0),vec3(0.3,0.2,0.3)),-q.y);float st=sTap(q,vec3(0.0,-0.1,0.0),vec3(0.0,0.05,0.0),0.08,0.07);
  if(st<r.x)r=vec2(st,9.0);if(cap<r.x)r=vec2(cap,4.0);}
 return r;}
`, col: K.col.replace(" else c=lin(vec3(0.42,0.36,0.30));", ` else if(m<4.5){c=lin(ACC)*(0.8+0.3*fbm(p*10.0));c=mix(c,lin(vec3(0.95,0.93,0.88)),step(0.78,vnoise(p*9.0)));sp=0.2;}
 else if(m<8.5){c=lin(vec3(0.95,0.75,0.3));sp=0.8;}
 else if(m<9.5){c=lin(vec3(0.92,0.88,0.78));}
 else c=lin(vec3(0.42,0.36,0.30));`).replace("else if(m<6.5){", "else if(m>5.5&&m<6.5){") }; }; }
Object.assign(SPVAR24, { sporerat: [[1, 0, 0, 0], [0.85, 0.2, 0.15]], ratking: [[2, 0, 0, 0], [0.85, 0.2, 0.15]] });
Object.assign(SPBOUND24, { rat: [0.5, 1.4] });
// ---------- ゴブリンの仲間：VAR.x 1 呪術師（仮面と羽根・杖） 2 爆弾工兵 3 クモ乗り ----------
KIT24.gobx = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("if(tool>0.5&&tool<1.5){", "if(tool>0.5&&tool<1.5&&VAR.x>2.5){").replace("vec3(J[11].x,0.07,J[11].z)", "vec3(J[11].x,VAR.x>2.5?J[11].y:0.07,J[11].z)").replace("vec3(J[14].x,0.07,J[14].z)", "vec3(J[14].x,VAR.x>2.5?J[14].y:0.07,J[14].z)").replace("fL.y=0.065;", "fL.y=VAR.x>2.5?J[11].y:0.065;").replace("fR.y=0.065;", "fR.y=VAR.x>2.5?J[14].y:0.065;").replace("vec3(t.x,0.045,t.z)", "vec3(t.x,VAR.x>2.5?t.y:0.045,t.z)"), `
 {vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);
  if(VAR.x>0.5&&VAR.x<1.5){float mk=max(sEll(h-vec3(0.0,0.0,0.3),vec3(0.36,0.4,0.16)),-sEll(h-vec3(0.0,0.0,0.18),vec3(0.33,0.37,0.14)));mk=max(mk,-sEll(e-vec3(0.13,0.06,0.42),vec3(0.07,0.06,0.1)));if(mk<r.x)r=vec2(mk,2.0);
   for(int k=0;k<5;k++){float a=(float(k)-2.0)*0.38;vec3 c=vec3(sin(a)*0.3,0.3,-0.05+cos(a)*0.08);float fe=sEll(h-c-vec3(sin(a)*0.1,0.26,0.0),vec3(0.06,0.24,0.025));if(fe<r.x)r=vec2(fe,9.0+float(k)*0.01);}
   vec3 w=J[5],up=normalize(vec3(0.0,1.0,0.1));float st=sTap(p,w-up*0.5,w+up*0.8,0.03,0.025);if(st<r.x)r=vec2(st,4.0);float sk=length(p-(w+up*0.88))-0.09;if(sk<r.x)r=vec2(sk,2.0);}
  if(VAR.x>1.5&&VAR.x<2.5){vec3 bc=J[2]+vec3(0.0,0.55,-0.05);float bm=length(p-bc)-0.34;if(bm<r.x)r=vec2(bm,8.0);float fu=sTap(p,bc+vec3(0.1,0.3,0.0),bc+vec3(0.2,0.48,0.05),0.025,0.02);if(fu<r.x)r=vec2(fu,4.0);
   float sp=length(p-(bc+vec3(0.2,0.5,0.05)))-0.05;if(sp<r.x)r=vec2(sp,6.0);
   float gg=max(abs(sEll(h-vec3(0.0,0.12,0.0),vec3(0.46,0.14,0.46)))-0.03,0.0);if(gg<r.x)r=vec2(gg,4.0);for(int s=0;s<2;s++){vec3 g=vec3(s==0?-0.15:0.15,0.1,0.38);float gl=max(abs(length((h-g).xy)-0.09)-0.025,abs(h.z-g.z)-0.05);if(gl<r.x)r=vec2(gl,5.0);float ln=max(length((h-g).xy)-0.09,abs(h.z-g.z)-0.02);if(ln<r.x)r=vec2(ln,6.0);}}}
 if(VAR.x>2.5&&VAR.x<3.5){vec3 sc=vec3(J[0].x,0.42,J[0].z-0.15);float ab=sEll(p-sc-vec3(0.0,0.0,-0.35),vec3(0.42,0.34,0.46));ab=smin(ab,sEll(p-sc-vec3(0.0,-0.02,0.2),vec3(0.3,0.22,0.28)),0.06);
  for(int i=0;i<8;i++){float sx=i<4?-1.0:1.0;float k=float(i<4?i:i-4);float ph=tm*8.0+k*1.57+(sx>0.0?0.8:0.0);vec3 base=sc+vec3(sx*0.2,0.0,0.25-k*0.15);vec3 foot=vec3(sc.x+sx*(0.85+0.06*sin(k*1.3)),0.02+max(0.0,sin(ph))*0.08,sc.z+0.55-k*0.38);
   vec3 knee=mix(base,foot,0.45)+vec3(sx*0.05,0.4,0.0);ab=min(ab,min(sTap(p,base,knee,0.05,0.035),sTap(p,knee,foot,0.035,0.012)));}if(ab<r.x)r=vec2(ab,10.0);
  vec3 e=p-sc-vec3(0.0,0.05,0.42);e.x=abs(e.x);float ey=length(e-vec3(0.08,0.0,0.0))-0.045;if(ey<r.x)r=vec2(ey,6.0);}
`), col: GOBCOL24().replace(" else c=lin(vec3(0.42,0.36,0.30))", ` else if(m>8.5&&m<9.5){float k=fract(m)*100.0;c=lin(k<0.5?vec3(0.9,0.2,0.15):k<1.5?vec3(0.2,0.6,0.9):k<2.5?vec3(0.95,0.8,0.2):k<3.5?vec3(0.2,0.6,0.9):vec3(0.9,0.2,0.15));sp=0.1;}
 else if(m>9.5&&m<10.5){c=lin(ACC)*(0.75+0.35*fbm(p*9.0));vec3 q=p-vec3(J[0].x,0.42,J[0].z-0.5);if(q.y>0.15&&abs(q.x)<0.04+abs(q.z)*0.4&&abs(q.z)<0.2)c=lin(vec3(0.9,0.2,0.2));sp=0.3;}
 else if(m>7.5&&m<8.5){c=lin(vec3(0.16,0.15,0.18))*(0.8+0.3*fbm(p*10.0));sp=0.7;}
 else c=lin(vec3(0.42,0.36,0.30))`) });
Object.assign(KITOF24, { shaman: "gobx", sapper: "gobx", webgoblin: "gobx" });
FACEIDX24.gobx = 0; SPCOL24.gobx = SPCOL24.goblin; SPBOUND24.gobx = [1.0, 1.65];
Object.assign(SPVAR24, { shaman: [[1, 0, 0, 0], [0.6, 0.45, 0.15]], sapper: [[2, 0, 0, 0], [0.3, 0.3, 0.3]], webgoblin: [[3, 0, 0, 0], [0.42, 0.28, 0.48]] });
// ---------- リッチ：骸骨＋フードのローブと杖 ----------
KIT24.lich = () => { const K = KIT24.skeleton(); return { body: addBody24(K.body, `
 {vec3 tq=TR*(p-J[0]);float yy=clamp((0.5-tq.y)/1.05,0.0,1.0);float rb=length(tq.xz*vec2(1.0,1.1))-mix(0.3,0.58,yy);rb=max(rb,max(tq.y-0.5,-0.55-tq.y));rb+=0.012*sin(atan(tq.x,tq.z)*9.0);
  vec3 h=HR*(p-J[2]);float hd=max(abs(sEll(h-vec3(0.0,0.08,-0.04),vec3(0.5,0.54,0.48)))-0.04,-sEll(h-vec3(0.0,-0.05,0.36),vec3(0.34,0.38,0.3)));hd=min(hd,sTap(h,vec3(0.0,0.4,-0.25),vec3(0.0,0.2,-0.55),0.14,0.02));
  rb=min(rb,hd);for(int s=0;s<2;s++){vec3 a=s==0?J[3]:J[6];vec3 b=s==0?J[5]:J[8];rb=min(rb,sTap(p,a,mix(a,b,0.85),0.13,0.17));}if(rb<r.x)r=vec2(rb,9.0);
  vec3 w=J[8],up=normalize(vec3(0.05,1.0,0.1));float st=sTap(p,w-up*0.6,w+up*0.85,0.03,0.025);if(st<r.x)r=vec2(st,4.0);float gm=sEll(p-(w+up*0.98),vec3(0.07,0.12,0.07));if(gm<r.x)r=vec2(gm,6.0);
  float cl=max(abs(length((p-(w+up*0.98)).xz)-0.1)-0.02,abs(p.y-(w+up*0.9).y)-0.03);if(cl<r.x)r=vec2(cl,4.0);}
`), col: K.col.replace("vec4 charCol(vec3 p,vec3 n,float m){", "vec4 charCol(vec3 p,vec3 n,float m){if(m>8.5){vec3 cc=lin(cloth)*(0.7+0.35*fbm(p*vec3(8.0,22.0,8.0)));cc*=0.75+0.3*smoothstep(-0.4,0.6,n.y);return vec4(cc,0.05);}if(m>5.5&&m<6.5)return vec4(lin(ACC)*2.4,0.5);") }; };
Object.assign(KITOF24, { lich: "lich" }); SPBOUND24.lich = SPBOUND24.skeleton; SPCOL24.lich = SPCOLX24.lich;
Object.assign(SPVAR24, { lich: [[0, 0, 0, 0], [0.4, 1.0, 0.5]] }); SPCOLX24.lich = [[0.88, 0.86, 0.78], [0.38, 0.24, 0.5]];
// 乗り手は少し持ち上げる
{ const R1 = rigSp24; rigSp24 = function (sp0, mode, t){ if (sp0 === "webgoblin") { const R = rig24(mode === "sleep" || mode === "walk" ? "idle" : mode, t); R.J = R.J.map(v => v[1] < -5 ? v : [v[0], v[1] + 0.62, v[2] - 0.22]);
    [[9, 10, 11, 15, -1], [12, 13, 14, 16, 1]].forEach(([h, k, an, to, sg]) => { const H = R.J[h]; R.J[k] = [H[0] + sg * 0.2, H[1] - 0.04, H[2] + 0.18]; R.J[an] = [H[0] + sg * 0.3, H[1] - 0.24, H[2] - 0.02]; R.J[to] = [H[0] + sg * 0.32, H[1] - 0.27, H[2] + 0.06]; });
    return R; }
  const k = kitOf24(sp0); if (k === "gobx" || k === "lich") return rig24(mode, t); return R1(sp0, mode, t); }; }
SP3D24.gobx = 1; SP3D24.lich = 1;
// 11/28 沼トロル・鬼の術師を作り直し（本人の選択）：オークの式の飾り（ローブ・苔のかたまり）は使わず、lab/tools/xtra/bogtroll.glsl・ogremage.glsl で足す
SPVAR24.ogremage = [[0, 0, 0, 0], [0.5, 0.25, 0.6]]; SPVAR24.bogtroll = [[0, 0, 0, 0], [0.5, 0.66, 0.3]]; SPVAR24.berserker = [[0, 0, 0, 0], [0.55, 0.55, 0.6]];   /* 牙のオークの丸いかぶとも使わない（狼の毛皮を足す） */
// 11/28 スライム騎兵（slimeknight）：ゴブリンがスライムに乗る（本人の選択。乗り物のスライムの形は lab/tools/xtra/slimeknight.glsl で足す）
Object.assign(KITOF24, { slimeknight: "gobx" }); SPVAR24.slimeknight = [[4, 0, 0, 0], [0.3, 0.6, 0.35]]; SPCOL24.slimeknight = SPCOL24.goblin;
{ const R2 = rigSp24; rigSp24 = function (sp0, mode, t){ if (sp0 === "slimeknight") { const R = rig24(mode === "sleep" ? "idle" : mode, t); const LIFT = window.__skLift || 0.5; R.J = R.J.map(v => v[1] < -5 ? v : [v[0], v[1] + LIFT, v[2] - 0.05]);
    [[9, 10, 11, 15, -1], [12, 13, 14, 16, 1]].forEach(([h, k, an, to, sg]) => { const H = R.J[h]; R.J[k] = [H[0] + sg * 0.24, H[1] - 0.06, H[2] + 0.16]; R.J[an] = [H[0] + sg * 0.34, H[1] - 0.26, H[2] + 0.02]; R.J[to] = [H[0] + sg * 0.36, H[1] - 0.29, H[2] + 0.1]; });
    return R; } return R2(sp0, mode, t); }; }
// ---------- 広い洞窟：壁を高く、坑道を大きく、壁ぎわに松明 ----------
{ const C0 = caveFS24; caveFS24 = function (room, sps){ let s = C0(room, sps);
  const WX = W24[0] * 0.96, WZ = W24[1] * 0.96, f = v => (+v).toFixed(3), V = (x, y, z) => `vec3(${f(x * WX)},${f(y)},${f(z * WZ)})`;
  const rp = (a, b) => { if (!s.includes(a)) throw new Error("kit25 rep: " + a); s = s.split(a).join(b); };
  const SHP = SHAPE25[(ROOMS24[room] || {}).shape];
  if (SHP) rp("float caveIn(vec2 q){vec2 d=abs(q)-vec2(3.05,2.05)+1.0;float r=length(max(d,0.0))+min(max(d.x,d.y),0.0)-1.0;", shapeGl25(SHP));
  if ((ROOMS24[room] || {}).outdoor) { { const a = s.indexOf(" // かがり火（2つ）"), b = s.indexOf("\n return r;}", a); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b); }
    { const a = s.indexOf(" // 石筍・がれき"), b = s.indexOf(" p=P0;", a); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b); }
    rp("   c=mix(rk,gd,fl2);", `   c=mix(rk,gd,fl2);{vec3 pl=${(ROOMS24[room] || {}).outdoor === 2 ? 'vec3(p.z/1.15,p.y/1.15,2.6+(7.5-p.x)/1.15)' : '(p-vec3(0.0,0.0,2.0))/1.3+vec3(0.0,0.0,2.6)'};float wn=vnoise(vec3(pl.xz*0.9,4.0));
    float sq=1.0-smoothstep(0.8,1.15,length(vec2(pl.x/5.2,(pl.z+5.4)/3.6))+0.12*(vnoise(vec3(pl.xz*0.7,2.0))-0.5));
    float mp=(1.0-smoothstep(1.1,1.9,abs(pl.x+0.3*sin(pl.z*0.5))))*step(-5.0,pl.z);
    float sp=0.0;for(int i=0;i<5;i++){vec2 e=i==0?vec2(-9.2,-2.6):i==1?vec2(-12.2,-8.6):i==2?vec2(-5.6,-10.6):i==3?vec2(10.6,-8.4):vec2(10.8,-2.4);vec2 o=vec2(0.4,-5.6);vec2 ab=e-o;float t=clamp(dot(pl.xz-o,ab)/dot(ab,ab),0.0,1.0);sp=max(sp,1.0-smoothstep(0.55,1.1,length(pl.xz-o-ab*t)+0.4*(wn-0.5)));}
    float out_=step(2.4,pl.z)*(1.0-smoothstep(0.85,1.15,length(vec2(pl.x/9.0,(pl.z-5.5)/3.4))))*(0.6+0.4*vnoise(vec3(pl.xz*1.1,7.0)));
    float road=max(max(sq,mp*0.95),max(sp*0.85,out_));road=max(road,(1.0-smoothstep(1.6,2.6,abs(pl.x+0.4*sin(pl.z*0.3))))*step(2.4,pl.z));road*=0.8+0.3*smoothstep(0.3,0.6,wn);float rut=step(2.6,pl.z)*(1.0-smoothstep(0.06,0.16,abs(abs(pl.x+0.4*sin(pl.z*0.3))-0.85)));
    vec3 gr=mix(lin(vec3(0.16,0.25,0.10)),lin(vec3(0.33,0.36,0.15)),smoothstep(0.3,0.7,vnoise(vec3(p.xz*0.12,5.0))))*(0.65+0.5*fbm(p*vec3(9.0,2.0,9.0)));gr*=0.8+0.35*smoothstep(0.4,0.7,vnoise(vec3(p.xz*14.0,3.0)));gr=mix(gr,lin(vec3(0.30,0.27,0.16))*(0.7+0.4*fbm(p*3.0)),0.55*smoothstep(0.55,0.75,vnoise(vec3(p.xz*0.35,8.0)))*step(p.z,2.0));
    vec3 dt=lin(vec3(0.40,0.32,0.22))*(0.7+0.4*fbm(p*4.0));c=mix(c,mix(gr,dt,road),fl2);c*=1.0-0.35*rut*fl2;}`);
    rp("  else if(m<12.5){", `  else if(m>40.5&&m<41.5){c=lin(vec3(0.42,0.20,0.12))*(0.6+0.5*fbm(p*vec3(3.0,14.0,14.0)));sp=0.05;}
  else if(m>41.5&&m<42.5){c=lin(vec3(0.78,0.72,0.6))*(0.75+0.3*fbm(p*6.0));sp=0.05;}
  else if(m>42.5&&m<43.5){c=lin(vec3(0.45,0.43,0.42))*(0.6+0.5*fbm(p*5.0));sp=0.1;}
  else if(m>43.5&&m<44.5){c=lin(vec3(0.10,0.20,0.08))*(0.6+0.6*fbm(p*3.0));sp=0.02;}
  else if(m>44.5&&m<45.5){emi=1.0;c=lin(vec3(1.0,0.72,0.32))*0.9;}
  else if(m>45.5&&m<46.5){c=lin(vec3(0.62,0.50,0.26))*(0.6+0.5*fbm(p*vec3(14.0,4.0,14.0)));sp=0.03;}
  else if(m<12.5){`); }
  rp(" float w=-caveIn(p.xz)-p.y*0.16;", " float w=-caveIn(p.xz)-p.y*0.035;" + ((ROOMS24[room] || {}).carve || ""));
  rp("sRBox(p-vec3(0.0,0.62,-3.9),vec3(0.6,0.66,2.3),0.25)", "sRBox(p-vec3(0.0,1.25,-3.9),vec3(0.42,1.3,2.3),0.25)");
  { const sh = SHP ? SHP.c[1] + SHP.h[1] - 2.05 : 0, ss = `smoothstep(${f(-0.6 + sh)},${f(1.6 + sh)},p.z)`;
    rp("float topH=mix(2.9,0.25,smoothstep(-0.6,1.6,p.z))+(vnoise(p*1.7)-0.5)*mix(0.55,0.12,", `float topH=mix(${f(SHP ? SHP.top : 5.6)},0.3,${ss})+(vnoise(p*1.7)-0.5)*mix(1.4,0.15,`); }
  let T = [[-2.72, -1.05], [2.78, -0.95], [-1.55, -1.8], [1.6, -1.82], [-3.0, 0.55], [3.05, 0.5]];
  if (SHP) T = T.map(([x, z]) => { const d = shapeSd25(SHAPE25.base, x, z), w = shapeWall25(SHP, x, z, 0); return shapeWall25(SHP, x, z, Math.max(0.05, -d * 0.9)); });
  let props = "", lights = "";
  T.forEach(([x, z], i) => { if ((ROOMS24[room] || {}).carve && (i === 2 || i === 3)) return; const y = i < 4 ? 1.9 : 1.4; const c = V(x, y, z);
    props += ` {vec3 q=p-${c};float st=sTap(q,vec3(0.0,-0.5,0.0),vec3(0.0,0.05,0.0),0.07,0.05);float bw=max(abs(length(q.xz)-0.16)-0.04,abs(q.y-0.1)-0.1);st=min(st,bw);if(st<r.x)r=vec2(st,18.0);
  float fla=sTap(q,vec3(0.0,0.12,0.0),vec3(0.02*sin(tm*13.0+${i}.0),0.62+0.06*sin(tm*17.0+${i}.0),0.0),0.17,0.0);if(fla<r.x)r=vec2(fla,17.0);}\n`;
    lights += LIGHT24(f(x * WX), f(y + 0.5), f(z * WZ + 0.6), 1.0, 0.58, 0.24, 3.2); });
  // 床の岩・石筍（広い床がのっぺりしないように）
  props += ` for(int i=0;i<16;i++){float fi=float(i);float a=fi*0.3927+0.2;vec2 c2=${SHP ? `vec2(${f(SHP.c[0] * WX)},${f(SHP.c[1] * WZ)})+` : ""}vec2(cos(a)*${f((SHP ? SHP.h[0] - 0.6 : 2.45) * WX)},sin(a)*${f((SHP ? SHP.h[1] - 0.6 : 1.45) * WZ)})*(0.86+0.12*sin(fi*3.7));if(abs(c2.x)<${f(0.6 * WX)}&&c2.y<0.0)continue;
  float h=0.4+0.55*fract(sin(fi*12.9)*43.7);vec3 sb=vec3(c2.x,0.0,c2.y);float sg=sTap(p,sb,sb+vec3(0.07,h,0.04),0.34+0.12*fract(fi*0.37),0.05);sg=min(sg,sTap(p,sb+vec3(0.3,0.0,0.14),sb+vec3(0.33,h*0.55,0.17),0.2,0.03));sg+=(vnoise(p*5.0)-0.5)*0.11+(vnoise(p*13.0)-0.5)*0.03;if(sg<r.x)r=vec2(sg*0.85,10.0);
  float rb=sEll(p-vec3(c2.x+0.45,0.05,c2.y+0.3),vec3(0.24,0.14,0.2))+(vnoise(p*9.0)-0.5)*0.04;if(rb<r.x)r=vec2(rb,10.0);}\n`;
  // 柱（部屋の形ごと）：床から立つ岩の柱。根もとと頭は太く
  if (SHP && SHP.pil) SHP.pil.forEach(([px, pz, pr], i) => { const H = Math.min(SHP.top, 4.6), R = pr * WX * 0.62;
    props = ` {vec3 q=p-vec3(${f(px * WX)},0.0,${f(pz * WZ)});float rad=${f(R)}*(1.0+0.45*smoothstep(0.9,0.0,q.y)+0.3*smoothstep(${f(H - 0.9)},${f(H)},q.y))+(vnoise(q*2.3+${i}.0)-0.5)*0.25;float cl=max(length(q.xz)-rad,q.y-${f(H)})+(vnoise(q*6.0)-0.5)*0.08;if(cl<r.x)r=vec2(cl*0.7,10.0);}\n` + props; });
  { const RA = (ROOMS24[room] || {}).stalAvoid; if (RA && RA.length) props = props.replace("if(abs(c2.x)<", RA.map(([x, z, r]) => `if(length(c2-vec2(${f(x)},${f(z)}))<${f(r + 0.6)})continue;`).join("") + "if(abs(c2.x)<"); }   // 施設の上には床の岩を置かない
  const RR = ROOMS24[room] || {}; if (RR.noTorch) { props = props.split("\n").filter(l => !l.includes("r=vec2(st,18.0)") && !l.includes("r=vec2(fla,17.0)")).join("\n"); lights = ""; }
  if (RR.noStal) { const k = props.indexOf(" for(int i=0;i<16;i++)"); if (k >= 0) props = props.slice(0, k); }
  rp(" //PROPS\n", " //PROPS\n" + props);
  rp("   vec3 V=-rd;float rim", lights + "\n   vec3 V=-rd;float rim");
  return s; }; }
// ---------- 心読みの主：大きな脳と、床まで届くローブ ----------
{ const M0 = KIT24.mindlord; KIT24.mindlord = () => { const K = M0();
  return { body: K.body.replace("float hd=sEll(b-vec3(0.0,0.25,0.0),vec3(0.42,0.38,0.4));", "float hd=sEll(b-vec3(0.0,0.3,-0.02),vec3(0.5,0.4,0.46));hd=max(hd,-sRBox(b-vec3(0.0,0.62,0.0),vec3(0.02,0.2,0.5),0.01));")
      .replace("float rb=max(length(b.xz)-mix(0.32,0.45,clamp(-b.y/0.6,0.0,1.0)),max(b.y-0.0,-0.75-b.y));", "float rb=max(length(b.xz)-mix(0.34,0.62,pow(clamp(-b.y/1.0,0.0,1.0),1.5)),max(b.y-0.0,-1.0-b.y));float tr=max(abs(length(b.xz)-0.6)-0.03,abs(b.y+0.94)-0.05);")
      .replace("vec2 r=vec2(hd,1.0);if(rb<r.x)r=vec2(rb,3.0);", "vec2 r=vec2(hd,1.0);if(rb<r.x)r=vec2(rb,3.0);if(tr<r.x)r=vec2(tr,7.0);"),
    col: K.col.replace(" else c=lin(ACC)", " else if(m<7.5){c=lin(vec3(0.95,0.75,0.3));sp=0.8;}\n else c=lin(ACC)") }; }; }
SPBOUND24.mindlord = [0.7, 1.3];

// 冥王：段階で翼（2段目〜）と光輪（3段目）
function varOf24(sp, evo){ const v = spVar24(sp), a = v[0].slice();
  if (sp === "underlord") a[3] = evo || 0; return [a, v[1]]; }
// ---------- ガーゴイル：台座の上でうずくまる石像。VAR.w=段階で翼が大きくなる ----------
KIT24.gargoyle = () => ({ body: `
vec2 body(vec3 p){
 vec3 q=p-J[0];float d;
 float bs=sRBox(q-vec3(0.0,0.08,0.02),vec3(0.62,0.08,0.5),0.03);bs=min(bs,sRBox(q-vec3(0.0,0.2,0.02),vec3(0.54,0.05,0.43),0.02));
 vec2 r=vec2(bs,7.0);
 vec3 c=q-vec3(0.0,0.0,0.0);
 d=sEll(c-vec3(0.0,0.72,-0.05),vec3(0.36,0.34,0.3));
 d=smin(d,sEll(c-vec3(0.0,0.92,0.08),vec3(0.38,0.24,0.28)),0.1);
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;
  vec3 hp=vec3(sg*0.24,0.56,-0.05),kn=vec3(sg*0.44,0.62,0.22),an=vec3(sg*0.32,0.3,0.0),ft=vec3(sg*0.32,0.28,0.24);
  d=smin(d,smin(sTap(c,hp,kn,0.17,0.13),sTap(c,kn,an,0.12,0.09),0.05),0.06);d=smin(d,sTap(c,an,ft,0.09,0.08),0.04);
  vec3 sh=vec3(sg*0.36,0.95,0.06),el=vec3(sg*0.42,0.66,0.32),hd=vec3(sg*0.22,0.32,0.36);
  d=smin(d,smin(sTap(c,sh,el,0.12,0.1),sTap(c,el,hd,0.09,0.08),0.04),0.06);
  for(int k=0;k<3;k++){float o=float(k)-1.0;vec3 a=hd+vec3(o*0.05,-0.02,0.04);float cl=sTap(c,a,a+vec3(o*0.02,-0.05,0.07),0.025,0.004);if(cl<r.x)r=vec2(cl,2.0);}
  for(int k=0;k<3;k++){float o=float(k)-1.0;vec3 a=ft+vec3(o*0.05,-0.02,0.06);float cl=sTap(c,a,a+vec3(o*0.02,-0.04,0.07),0.025,0.004);if(cl<r.x)r=vec2(cl,2.0);}}
 vec3 h=HR*(c-vec3(0.0,1.2,0.22));vec3 e=vec3(abs(h.x),h.y,h.z);
 float hd=sEll(h,vec3(0.25,0.22,0.23));hd=smin(hd,sTap(h,vec3(0.0,-0.04,0.08),vec3(0.0,-0.08,0.3),0.14,0.1),0.06);
 hd=smin(hd,sEll(e-vec3(0.1,0.08,0.14),vec3(0.09,0.04,0.08)),0.03);
 hd=max(hd,-sRBox(h-vec3(0.0,-0.13,0.32),vec3(0.11,0.012,0.08),0.005));
 d=smin(d,hd,0.06);
 if(d<r.x)r=vec2(d,1.0);
 float ear=sTap(e,vec3(0.2,0.08,-0.02),vec3(0.38,0.2,-0.08),0.06,0.005);if(ear<r.x)r=vec2(ear,1.0);
 float hn=min(sTap(e,vec3(0.11,0.17,0.0),vec3(0.18,0.36,-0.12),0.05,0.02),sTap(e,vec3(0.18,0.36,-0.12),vec3(0.14,0.46,-0.26),0.02,0.004));if(hn<r.x)r=vec2(hn,VAR.w>1.5?8.0:1.0);
 float fg=sTap(e,vec3(0.07,-0.13,0.32),vec3(0.07,-0.2,0.33),0.018,0.003);if(fg<r.x)r=vec2(fg,2.0);
 float ey=sEll(e-vec3(0.1,0.04,0.2),vec3(0.05,0.025,0.03));if(ey<r.x)r=vec2(ey,6.0);
 float ws=1.0+VAR.w*0.28;float fl=J[9].x;
 for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3(c.x*sg,c.y,c.z)-vec3(0.2,1.0,-0.2);w/=ws;float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);
  vec3 el=vec3(0.32,0.32,-0.12),wr=vec3(0.6,0.72,-0.16);float bn=min(sTap(w,vec3(0.0),el,0.07,0.05),sTap(w,el,wr,0.05,0.03));
  vec3 f1=vec3(0.95,0.5,-0.2),f2=vec3(0.9,0.1,-0.22),f3=vec3(0.6,-0.12,-0.2);bn=min(bn,min(sTap(w,wr,f1,0.03,0.01),min(sTap(w,wr,f2,0.028,0.01),sTap(w,wr,f3,0.026,0.01))));
  float tp=sTap(w,wr,wr+vec3(-0.02,0.14,0.0),0.03,0.004);bn=min(bn,tp);
  vec2 q2=w.xy;float sh=sEll(vec3(q2.x-0.52,q2.y-0.3,0.0),vec3(0.52,0.5,1.0));sh=max(sh,-(length(q2-vec2(0.98,0.28))-0.16));sh=max(sh,-(length(q2-vec2(0.8,-0.12))-0.17));sh=max(sh,-(length(q2-vec2(0.42,-0.26))-0.16));sh=max(sh,-q2.x+0.04);
  float mem=max(abs(w.z+0.18+w.x*0.04)-0.025,sh);bn=min(bn,mem);bn*=ws;if(bn<r.x)r=vec2(bn,1.0);}
 float tl=smin(sTap(c,vec3(0.0,0.5,-0.3),vec3(0.3,0.26,-0.48),0.08,0.05),sTap(c,vec3(0.3,0.26,-0.48),vec3(0.5,0.24,-0.2),0.05,0.02),0.03);if(tl<r.x)r=vec2(smin(tl,r.x,0.04),1.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.08;
 if(m<1.5||m>6.5&&m<7.5){vec3 b=lin(m<1.5?skin:skin*0.85);c=b*(0.72+0.38*fbm(p*9.0));float cr=smoothstep(0.035,0.0,abs(vnoise(p*vec3(5.0,3.0,5.0))-0.5));c*=1.0-cr*0.6;
  c=mix(c,lin(vec3(0.38,0.5,0.25)),smoothstep(0.62,0.82,fbm(p*6.0))*smoothstep(0.7,0.2,p.y-J[0].y)*0.8);c*=0.8+0.3*smoothstep(-0.3,0.7,n.y);}
 else if(m<2.5)c=lin(skin*0.7)*(0.8+0.3*fbm(p*20.0));
 else if(m<6.5)c=lin(ACC)*2.6;
 else c=lin(vec3(0.95,0.75,0.3));
 return vec4(c,sp);}
` });
// ---------- 吸血鬼・伯爵：床までのマントと高い襟。VAR.x 0 吸血鬼 1 伯爵（帽子・大きい赤襟） VAR.w 段階 ----------
KIT24.noble = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE(").replace("if(tool>0.5&&tool<1.5){", "if(tool>9.0){"), `
 {float HS=1.0;vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);
  float hr=sEll(h-vec3(0.0,0.07,-0.04),vec3(0.475,0.47,0.46));float ax=abs(h.x);
  float yl=min(0.12+0.8*ax,0.27);yl=mix(yl,-0.16,smoothstep(0.33,0.43,ax));
  float fr=max(h.y-yl,0.02+ax*0.35-h.z);hr=max(hr,-fr);
  hr=max(hr,-(h.y+0.22-0.3*max(0.0,-h.z)));hr=max(hr,-(h.y+0.05-0.6*max(0.0,ax-0.38)+0.4*max(0.0,h.z-0.0)));if(VAR.x>0.5)hr=max(hr,h.y-0.12);
  if(hr*HS<r.x)r=vec2(hr*HS,13.0);
  float er=sTap(e,vec3(0.36,0.02,0.0),vec3(0.62,0.12,-0.06),0.08,0.01);if(er*HS<r.x)r=vec2(er*HS,1.0);
  float ey=sEll(e-vec3(0.14,0.0,0.36),vec3(0.07,0.035,0.03));if(ey*HS<r.x)r=vec2(ey*HS,6.0);
  float br=sTap(e,vec3(0.06,0.1,0.38),vec3(0.24,0.14,0.32),0.022,0.018);if(br*HS<r.x)r=vec2(br*HS,13.0);
  float fg=sTap(e,vec3(0.07,-0.17,0.35),vec3(0.07,-0.27,0.35),0.025,0.003);if(fg*HS<r.x)r=vec2(fg*HS,2.0);
  float mo=sRBox(h-vec3(0.0,-0.17,0.37),vec3(0.1,0.012,0.03),0.005);if(mo*HS<r.x)r=vec2(mo*HS,14.0);
  if(VAR.x>0.5){vec2 hq=h.xz-vec2(0.0,-0.03);float ht=max(length(hq)-0.29,abs(h.y-0.56)-0.3)-0.02;ht=min(ht,max(length(hq)-0.5,abs(h.y-0.27)-0.025)-0.01);if(ht*HS<r.x)r=vec2(ht*HS,13.0);
   float bd=max(abs(length(hq)-0.3)-0.02,abs(h.y-0.36)-0.06);if(bd*HS<r.x)r=vec2(bd*HS,15.0);}}
 {float yy=clamp((0.5-tp.y)/1.1,0.0,1.0);float rb=length(tp.xz*vec2(1.0,1.12))-mix(0.4,0.66,yy*yy*0.6+yy*0.4);rb=max(rb,max(tp.y-0.5,-0.6-tp.y));
  rb=smin(rb,sEll(tp-vec3(0.0,0.4,0.0),vec3(0.46,0.16,0.4)),0.1);rb=max(rb,-0.6-tp.y);
  float sl=sRBox(tp-vec3(0.0,0.3,0.6),vec3(0.02+0.09*smoothstep(0.2,0.5,tp.y),0.3,0.35),0.01);rb=max(rb,-sl);
  if(rb<r.x)r=vec2(rb,9.0);
  float sh=sEll(tp-vec3(0.0,0.26,0.16),vec3(0.24,0.28,0.28));if(sh<r.x)r=vec2(sh,16.0);
  float cv=sTap(tp,vec3(0.0,0.5,0.42),vec3(0.0,0.26,0.47),0.06,0.012);if(cv<r.x)r=vec2(cv,13.0);
  float gm=length(tp-vec3(0.0,0.3,0.5))-0.04;if(gm<r.x&&VAR.w>0.5)r=vec2(gm,8.0);
  if(VAR.x>0.5){  vec3 q=TR*(p-J[1])-vec3(0.0,0.3,-0.08);float cs=VAR.x>0.5?1.4:1.0+VAR.w*0.12;
  float cl=abs(length(q.xz*vec2(1.0,1.3))-(0.4+0.2*clamp(q.y/0.45,0.0,1.0))*cs)-0.025;cl=max(cl,q.z-0.02);float top=(0.22+0.34*smoothstep(0.12,0.42,abs(q.x)/cs))*cs;cl=max(cl,max(-q.y-0.02,q.y-top));
  float sl=min(min(sTap(p,J[3],J[4],0.14,0.12),sTap(p,J[6],J[7],0.14,0.12)),min(sTap(p,J[4],mix(J[4],J[5],0.75),0.12,0.12),sTap(p,J[7],mix(J[7],J[8],0.75),0.12,0.12)));if(sl<r.x)r=vec2(sl,13.0);
  if(cl<r.x)r=vec2(cl,15.0);}
  else if(VAR.w>0.5){vec3 q=TR*(p-J[1]);vec3 qa=vec3(abs(q.x),q.y,q.z);float cl=min(sTap(qa,vec3(0.36,0.42,-0.12),vec3(0.5,0.85,-0.1),0.05,0.035),sTap(qa,vec3(0.5,0.85,-0.1),vec3(0.42,1.22,0.0),0.035,0.01));if(cl<r.x)r=vec2(cl,15.0);}}
 if(VAR.w>1.5){for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=TR*(p-J[1]);w.x*=sg;w-=vec3(0.2,0.1,-0.3);float fl=0.3+0.2*sin(tm*6.0);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x-sa*w.z,w.y,sa*w.x+ca*w.z);
   vec2 q2=w.xy;float sh=sEll(vec3(q2.x-0.35,q2.y-0.1,0.0),vec3(0.38,0.32,1.0));sh=max(sh,-(length(q2-vec2(0.62,-0.22))-0.16));sh=max(sh,-(length(q2-vec2(0.3,-0.3))-0.15));sh=max(sh,-q2.x+0.03);
   float mem=max(abs(w.z)-0.02,sh);if(mem<r.x)r=vec2(mem,17.0);}
  for(int k=0;k<4;k++){float fk=float(k);vec3 c=J[1]+vec3(sin(tm*1.6+fk*1.57)*0.75,0.5+0.1*sin(tm*3.0+fk),cos(tm*1.6+fk*1.57)*0.6);float dr=length(p-c)-0.05;if(dr<r.x)r=vec2(dr,15.0);}}
`).replace("vec2 body(vec3 p){", "vec2 bodyR(vec3 p){") + `
vec2 body(vec3 p){vec3 o=vec3(J[0].x,0.0,J[0].z);vec3 q=p-o;q=q+o;vec2 r=bodyR(q);return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.1;vec3 lp=p-J[0];
 vec3 h5=vec3(J[0].x+(J[5].x-J[0].x)/1.0,J[5].y,J[0].z+(J[5].z-J[0].z)/1.0),h8=vec3(J[0].x+(J[8].x-J[0].x)/1.0,J[8].y,J[0].z+(J[8].z-J[0].z)/1.0);
 if(m<1.5&&(min(length(p-h5),length(p-h8))<0.3&&p.y<J[2].y-0.3||p.y<J[0].y+0.1)){c=lin(vec3(0.2,0.18,0.22))*(0.85+0.2*fbm(p*14.0));sp=0.3;}
 else if(m<1.5){c=lin(skin)*(0.88+0.15*fbm(p*12.0));c*=0.82+0.25*smoothstep(-0.3,0.6,n.y);}
 else if(m<2.5){c=p.y<J[0].y?lin(vec3(0.12,0.1,0.13)):lin(vec3(0.97,0.95,0.9));}
 else if(m<5.5){c=lin(vec3(0.15,0.13,0.17))*(0.8+0.3*fbm(p*12.0));}
 else if(m<6.5){c=lin(ACC)*2.4;}
 else if(m<8.5){c=lin(vec3(0.95,0.75,0.3));sp=0.8;}
 else if(m<9.5){vec3 tq=TR*(p-J[0]);float az=atan(tq.x,tq.z);float pip=step(abs(abs(az)-1.25),0.16)*step(tq.y,0.5)+step(0.36,tq.y)*step(tq.y,0.47)*step(abs(az),1.4)*step(0.2,abs(az))+step(abs(abs(az)-0.25),0.07)*step(0.05,tq.y);c=mix(lin(cloth)*(0.75+0.3*fbm(p*vec3(8.0,22.0,8.0))),lin(ACC)*(0.85+0.2*fbm(p*9.0)),clamp(pip,0.0,1.0));sp=0.15;}
 else if(m<13.5){vec3 hh=HR*(p-J[2]);float st=0.5+0.5*sin(hh.x*60.0+hh.z*8.0);c=lin(vec3(0.1,0.09,0.12))*(0.75+0.25*st+0.2*fbm(p*14.0));c+=lin(vec3(0.25,0.22,0.32))*smoothstep(0.55,0.9,n.y)*0.5;sp=0.5;}
 else if(m<14.5){c=lin(vec3(0.75,0.08,0.1));}
 else if(m<15.5){c=lin(ACC)*(0.8+0.25*fbm(p*10.0));sp=0.3;}
 else if(m<16.5){c=lin(vec3(0.95,0.94,0.92));}
 else {c=lin(vec3(0.42,0.32,0.55))*(0.8+0.3*fbm(p*9.0));}
 return vec4(c,sp);}
` });
Object.assign(KITOF24, { gargoyle: "gargoyle", vampire: "noble", count: "noble" });
FACEIDX24.noble = -1; FACEIDX24.gargoyle = -1; SPCOL24.noble = SPCOLX24.vampire; SPCOL24.gargoyle = [[0.6, 0.6, 0.62], [0.5, 0.5, 0.5]];
Object.assign(SPCOLX24, { vampire: [[0.84, 0.82, 0.92], [0.13, 0.11, 0.15]], count: [[0.92, 0.9, 0.92], [0.12, 0.1, 0.14]], gargoyle: [[0.6, 0.6, 0.63], [0.5, 0.5, 0.5]] });
Object.assign(SPVAR24, { vampire: [[0, 0, 0, 0], [0.85, 0.1, 0.14]], count: [[1, 0, 0, 0], [0.85, 0.1, 0.14]], gargoyle: [[0, 0, 0, 0], [1.0, 0.4, 0.15]] });
Object.assign(SPBOUND24, { noble: [1.0, 1.75], gargoyle: [0.8, 1.6] });
SP3D24.noble = 1; SP3D24.gargoyle = 1; LOOPK24.gargoyle = 3.2;
{ const V0 = varOf24; varOf24 = function (sp, evo){ const v = V0(sp, evo); if (sp === "vampire" || sp === "count" || sp === "gargoyle") v[0][3] = evo || 0; return v; }; }
{ const R2 = rigSp24; rigSp24 = function (sp0, mode, t){ const k = kitOf24(sp0);
  if (k === "noble") return rig24(mode, t);
  if (k === "gargoyle") { const ph = t * Math.PI * 2, J = Array.from({ length: 40 }, () => [0, -9, 0]); J[0] = [0, 0, 0];
    const HR = mode === "sleep" ? rotX(0.35) : m3mul(rotY(0.25 * Math.sin(ph / 3.2)), rotX(-0.05)); J[9] = [mode === "sleep" ? -0.3 : 0.05 * Math.sin(ph / 1.6), 0, 0];
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  return R2(sp0, mode, t); }; }
// 11/28 吸血鬼の系統：背を高く脚を長く（本人「スタイリッシュに」）。腰より下を1.7倍にのばし、上はその分持ち上げる
{ const R3 = rigSp24; let depth = 0; rigSp24 = function (sp0, mode, t){ depth++; let R; try { R = R3(sp0, mode, t); } finally { depth--; } const LEGX = { vampire: 2.0, count: 2.0, underlord: 2.0, maou: 2.0, demon: 2.0, lord: 2.0, warrior: 1.6, knight: 1.6, thief: 1.6, hunter: 1.6, mage: 1.6, priest: 1.6 };   /* 勇者6職も脚をのばして約4頭身に（11/28 本人「ゴブリンと吸血鬼の中間」） */
    if (depth > 0 || !LEGX[sp0]) return R;   /* 中で rigSp24 が呼び直されるので、いちばん外だけでのばす */ const L = (sp0 === "vampire" || sp0 === "count") && window.__nobLeg || LEGX[sp0], HY = 0.52;
    const J = R.J.map(v => !v || v[1] < -5 ? v : [v[0], v[1] < HY ? v[1] * L : v[1] + HY * (L - 1), v[2]]);
    if (mode === "idle" || mode === "sleep") { const w = window.__nobStand == null ? 1 : window.__nobStand, lr = (a, b) => a.map((x, i) => x + (b[i] - x) * w);   /* 立ち姿は背すじをのばし、腕を体に沿わせ、脚をまっすぐ（がに股でサルのように見えた） */
      const H0 = [J[5], J[8]].map(v => v && v.slice());
      [[3, 4, 5, -1], [6, 7, 8, 1]].forEach(([s, e, h, sg]) => { const S = J[s], E = [S[0] + sg * 0.07, S[1] - 0.3, S[2] - 0.02], H = [E[0] + sg * 0.02, E[1] - 0.28, E[2] + 0.06]; J[e] = lr(J[e], E); J[h] = lr(J[h], H); });
      for (let i = 17; i < J.length; i++) { const v = J[i]; if (!v || v[1] < -5 || !H0[0] || !H0[1]) continue; const d0 = Math.hypot(v[0] - H0[0][0], v[1] - H0[0][1], v[2] - H0[0][2]), d1 = Math.hypot(v[0] - H0[1][0], v[1] - H0[1][1], v[2] - H0[1][2]), k = d0 < d1 ? 0 : 1, hi = k ? 8 : 5; const dl = [0, 1, 2].map(q => J[hi][q] - H0[k][q]); J[i] = [v[0] + dl[0], v[1] + dl[1], v[2] + dl[2]]; }   /* 手に持つ物（剣・盾・杖の関節）も手といっしょに動かす（剣が手から離れて浮いていた） */
      [[9, 10, 11, 15, -1], [12, 13, 14, 16, 1]].forEach(([hp, k, an, to, sg]) => { const P = J[hp], A = [P[0] + sg * 0.03, 0.12, P[2]], K = [(P[0] + A[0]) / 2, (P[1] + A[1]) / 2, P[2] + 0.03]; J[k] = lr(J[k], K); J[an] = lr(J[an], A); J[to] = lr(J[to], [A[0], 0.05, A[2] + 0.16]); }); }
    return Object.assign({}, R, { J }); }; }
{ const R4 = rigSp24; rigSp24 = function (sp0, mode, t){ if (sp0 !== "gargoyle") return R4(sp0, mode, t); const R = R4("imp", mode, t), J = R.J.map(v => v && v.slice());   /* ガーゴイル（11/28 本人「もとの2Dが良かった」）：インプの骨で、待つときは台座の上に犬のように座る（後ろ脚をたたみ、前脚をまっすぐ台座につく）。動くときはインプの動きのまま */
    { const P = 0.2, br = mode === "idle" || mode === "sleep" ? 0.012 * Math.sin((t || 0) * 1.5) : 0;   /* 台座の高さ・息。動くときも座った形のまま（石像は台座ごと動く。脚を動かすと台座とつながった所がのびる） */
      const set = (i, v) => { if (J[i] && J[i][1] > -5) J[i] = v; };
      set(0, [0, P + 0.2, -0.08]); set(1, [0, P + 0.55 + br, 0.08]); set(2, [0, P + 0.85 + br, 0.24]);
      set(3, [-0.22, P + 0.6 + br, 0.12]); set(4, [-0.22, P + 0.34, 0.22]); set(5, [-0.2, P + 0.08, 0.3]);
      set(6, [0.22, P + 0.6 + br, 0.12]); set(7, [0.22, P + 0.34, 0.22]); set(8, [0.2, P + 0.08, 0.3]);
      set(9, [-0.17, P + 0.2, -0.06]); set(10, [-0.3, P + 0.33, 0.16]); set(11, [-0.3, P + 0.12, -0.02]); set(15, [-0.32, P + 0.06, 0.14]);
      set(12, [0.17, P + 0.2, -0.06]); set(13, [0.3, P + 0.33, 0.16]); set(14, [0.3, P + 0.12, -0.02]); set(16, [0.32, P + 0.06, 0.14]);
      if (mode === "walk") { const hy = 0.1 * Math.abs(Math.sin(Math.PI * 2 * (t || 0))); for (let i = 0; i < J.length; i++) if (J[i] && J[i][1] > -5) J[i] = [J[i][0], J[i][1] + hy, J[i][2]]; } }   /* 歩くときは台座ごとはねる */
    return Object.assign({}, R, { J }); }; }
// ---------- 主（2Dの見た目に寄せた専用の体） VAR.w=段階 ----------
KIT24.lordk = () => ({ common: COMMON24, body: (ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE(").replace("if(tool>0.5&&tool<1.5){", "if(tool>9.0){")
    .replace("d=smin(d,sHeadNE(HR*(p-J[2])),0.07);", "d=smin(d,sHeadNE((HR*(p-J[2])-vec3(0.0,-0.02,0.0))/0.95)*0.95,0.07);"), `
 {float S=0.95;vec3 h=(HR*(p-J[2])-vec3(0.0,-0.02,0.0))/S;vec3 e=vec3(abs(h.x),h.y,h.z);
  float hm=sEll(h-vec3(0.0,0.13,-0.03),vec3(0.48,0.43,0.47));hm=max(hm,-max(h.y-(0.13+0.5*abs(h.x)),0.08-h.z));hm=max(hm,-(h.y+0.08-0.3*max(0.0,-h.z)));
  hm=min(hm,sRBox(h-vec3(0.0,0.42,0.02),vec3(0.035,0.12,0.36),0.03));if(hm*S<r.x)r=vec2(hm*S,5.0);
  float ey=sEll(e-vec3(0.14,-0.03,0.37),vec3(0.075,0.032,0.03));if(ey*S<r.x)r=vec2(ey*S,6.0);
  float mo=sRBox(h-vec3(0.0,-0.16,0.34),vec3(0.085,0.005,0.06),0.003);if(mo*S<r.x+0.003)r=vec2(min(mo*S,r.x),13.0);
  float hr=sEll(e-vec3(0.38,-0.16,0.1),vec3(0.07,0.24,0.11));if(hr*S<r.x)r=vec2(hr*S,12.0);
  float hn=sTap(e,vec3(0.3,0.2,-0.02),vec3(0.62,0.42,-0.05),0.1,0.085);hn=min(hn,sTap(e,vec3(0.62,0.42,-0.05),vec3(0.72,0.85,-0.05),0.085,0.07));
  hn=min(hn,sTap(e,vec3(0.72,0.85,-0.05),vec3(0.54,1.2,0.0),0.07,0.05));hn=min(hn,sTap(e,vec3(0.54,1.2,0.0),vec3(0.22,1.32,0.04),0.05,0.02));if(hn*S<r.x)r=vec2(hn*S,2.0);
  if(VAR.w>0.5){float cr=max(abs(length(h.xz-vec2(0.0,-0.02))-0.3)-0.04,abs(h.y-0.5)-0.07);for(int k=0;k<5;k++){float a=float(k)*1.2566+0.63;vec3 c=vec3(sin(a)*0.3,0.55,cos(a)*0.3-0.02);cr=min(cr,sTap(h,c,c+vec3(0.0,0.2,0.0),0.05,0.006));}if(cr*S<r.x)r=vec2(cr*S,8.0);}}
 // 肩の骨のとげ（扇）と、胸の鎧
 {for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 q=TR*(p-J[1]);q.x*=sg;
   float pl=sEll(q-vec3(0.36,0.2,-0.02),vec3(0.32,0.16,0.28));if(pl<r.x)r=vec2(pl,5.0);
   for(int k=0;k<6;k++){float fk=float(k);vec3 b=vec3(0.16+fk*0.085,0.3-fk*0.012,-0.08);vec3 t=b+vec3(0.06+fk*0.05,0.32+0.06*sin(fk*1.7),-0.05);float sp=sTap(q,b,t,0.055,0.006);if(sp<r.x)r=vec2(sp,2.0);}
   float cl=sRBox(q-vec3(0.3,0.26,-0.06),vec3(0.3,0.05,0.16),0.04);if(cl<r.x)r=vec2(cl,2.0);}
  float ch=sEll(tp-vec3(0.0,0.36,0.04),vec3(0.42,0.34,0.3));if(ch<r.x)r=vec2(ch,5.0);
  float gm=sEll(tp-vec3(0.0,0.24,0.34),vec3(0.075,0.075,0.05));if(gm<r.x)r=vec2(gm,15.0);
  if(VAR.w>0.5){float bt=max(sRBox(tp-vec3(0.0,0.14,0.02),vec3(0.42,0.04,0.33),0.03),-sRBox(tp-vec3(0.0,0.14,0.02),vec3(0.38,0.1,0.29),0.02));if(bt<r.x)r=vec2(bt,8.0);}}
 // ローブ（真ん中に帯）・マント・すそのぎざぎざ
 {float yy=clamp((0.2-tp.y)/0.82,0.0,1.0);float hem=-0.6+0.05*abs(sin(atan(tp.x,tp.z)*7.0));
  float rb=length(tp.xz*vec2(1.0,1.12))-mix(0.4,0.54,yy);rb=max(rb,max(tp.y-0.22,hem-tp.y));if(rb<r.x)r=vec2(rb,3.0);
  float cp=abs(length(tp.xz*vec2(1.0,1.1))-mix(0.52,0.66,yy))-0.035;cp=max(cp,max(tp.y-0.5,hem-0.02-tp.y));cp=max(cp,tp.z-0.12-abs(tp.x)*0.5);if(cp<r.x)r=vec2(cp,9.0);}
 // 腕のよろい
 {float ar=min(min(sTap(p,J[3],J[4],0.15,0.13),sTap(p,J[6],J[7],0.15,0.13)),min(sTap(p,J[4],mix(J[4],J[5],0.8),0.14,0.15),sTap(p,J[7],mix(J[7],J[8],0.8),0.14,0.15)));if(ar<r.x)r=vec2(ar,10.0);}
 // 杖と宝玉・手の炎
 {vec3 w=J[5],up=normalize(vec3(-0.04,1.0,0.08));float st=sTap(p,w-up*0.75,w+up*1.1,0.045,0.04);if(st<r.x)r=vec2(st,4.0);vec3 ob=w+up*1.24;
  float o=length(p-ob)-0.14;if(o<r.x)r=vec2(o,6.0);
  if(VAR.w>0.5){for(int k=0;k<3;k++){float a=float(k)*2.094;vec3 c=ob+vec3(sin(a)*0.15,-0.14,cos(a)*0.15);float cw=sTap(p,c,c+vec3(sin(a)*0.04,0.26,cos(a)*0.04),0.035,0.008);if(cw<r.x)r=vec2(cw,8.0);}}
  else{float cw=max(abs(length(p-ob)-0.17)-0.025,-(p.y-ob.y+0.03));cw=max(cw,abs(p.x-ob.x)-0.04);if(cw<r.x)r=vec2(cw,10.0);}
  float fl=sTap(p,J[8]+vec3(0.0,0.1,0.05),J[8]+vec3(0.03*sin(tm*9.0),0.5+0.06*sin(tm*13.0),0.05),0.13,0.0);if(fl<r.x)r=vec2(fl,6.0);}
 // 翼（2段目〜）・浮かぶ玉（3段目）
 if(VAR.w>0.5){float fl=0.25+0.12*sin(tm*2.5);for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=TR*(p-J[1]);w.x*=sg;w-=vec3(0.22,0.25,-0.3);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x-sa*w.z,w.y,sa*w.x+ca*w.z);
   vec3 a1=vec3(0.45,0.5,-0.15),a2=vec3(0.8,0.95,-0.1);float bn=min(sTap(w,vec3(0.0),a1,0.06,0.04),sTap(w,a1,a2,0.04,0.02));
   vec3 f1=vec3(1.1,0.3,-0.2),f2=vec3(0.85,-0.2,-0.18),f3=vec3(0.4,-0.35,-0.16);bn=min(bn,min(sTap(w,a2,f1,0.025,0.006),min(sTap(w,a2,f2,0.022,0.006),sTap(w,a2,f3,0.02,0.006))));
   vec2 q2=w.xy;float sh=sEll(vec3(q2.x-0.55,q2.y-0.2,0.0),vec3(0.6,0.7,1.0));sh=max(sh,-(length(q2-vec2(1.02,-0.3))-0.3));sh=max(sh,-(length(q2-vec2(0.55,-0.6))-0.26));sh=max(sh,-q2.x+0.05);
   float mem=max(abs(w.z+0.16)-0.015,sh);bn=min(bn,mem);if(bn<r.x)r=vec2(bn,11.0);}}
 if(VAR.w>1.5){for(int k=0;k<4;k++){float fk=float(k);vec3 c=J[0]+vec3(sin(tm*1.4+fk*1.57)*0.85,0.5+0.35*sin(tm*2.0+fk),cos(tm*1.4+fk*1.57)*0.6);float ob=length(p-c)-0.06;if(ob<r.x)r=vec2(ob,15.0);}}
`)).replace("vec2 body(vec3 p){", "vec2 bodyR(vec3 p){") + `
vec2 body(vec3 p){vec3 o=vec3(J[0].x,0.0,J[0].z);vec3 q=p-o;q=vec3(q.x,q.y/1.22,q.z)+o;vec2 r=bodyR(q);r.x*=0.82;return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.1;vec3 lp=p-J[0];
 if(m<1.5){c=lin(skin)*(0.85+0.2*fbm(p*12.0));c*=0.82+0.25*smoothstep(-0.3,0.6,n.y);}
 else if(m<2.5){c=lin(vec3(0.93,0.88,0.74))*(0.82+0.22*fbm(p*14.0));sp=0.3;}
 else if(m<3.5){c=lin(vec3(0.36,0.2,0.45))*(0.75+0.3*fbm(p*vec3(9.0,28.0,9.0)));if(abs(lp.x)<0.085&&lp.z>0.1)c=VAR.w>0.5?lin(vec3(0.95,0.72,0.25))*(0.85+0.2*fbm(p*20.0)):lin(cloth)*(0.85+0.2*fbm(p*14.0));sp=0.05;}
 else if(m<4.5){c=lin(vec3(0.45,0.27,0.13))*(0.8+0.3*fbm(p*vec3(25.0,4.0,25.0)));}
 else if(m<5.5){c=lin(vec3(0.38,0.37,0.42))*(0.75+0.35*fbm(p*16.0));sp=0.6;}
 else if(m<6.5){c=lin(ACC)*2.5;}
 else if(m<8.5){c=lin(vec3(0.95,0.72,0.25))*(0.85+0.25*fbm(p*20.0));sp=0.9;}
 else if(m<9.5){c=lin(cloth)*(0.7+0.35*fbm(p*vec3(8.0,24.0,8.0)));if(p.y<0.1*1.22)c*=0.6;sp=0.05;}
 else if(m<10.5){c=lin(vec3(0.5,0.5,0.56))*(0.8+0.3*fbm(p*14.0));sp=0.6;}
 else if(m<11.5){c=lin(vec3(0.42,0.1,0.18))*(0.7+0.35*fbm(p*7.0));sp=0.05;}
 else if(m<12.5){c=lin(vec3(0.42,0.2,0.55))*(0.85+0.2*fbm(p*20.0));}
 else if(m<13.5){c=lin(vec3(0.16,0.03,0.06));}
 else c=VAR.w>1.5?lin(vec3(0.75,0.3,1.0))*2.0:lin(vec3(0.95,0.15,0.2))*1.6;
 return vec4(c,sp);}
` });
KITOF24.lord = "lordk"; SP3D24.lordk = 1; FACEIDX24.lordk = -1; SPBOUND24.lordk = [1.2, 2.0];
SPCOLX24.lord = [[0.74, 0.7, 0.84], [0.78, 0.12, 0.16]]; SPCOL24.lordk = SPCOLX24.lord; SPVAR24.lord = [[0, 0, 0, 0], [0.75, 0.35, 1.0]];
{ const V1 = varOf24; varOf24 = function (sp, evo){ const v = V1(sp, evo); if (sp === "lord") { v[0][3] = evo || 0; v[1] = [[0.75, 0.35, 1.0], [1.0, 0.4, 0.55], [1.0, 0.55, 0.2]][evo || 0]; } return v; }; }
{ const R3 = rigSp24; rigSp24 = function (sp0, mode, t){ if (kitOf24(sp0) === "lordk") { const R = R3("maou", mode, t);   /* 主（11/28 本人の見本「玉座の主」）：魔王と同じ骨（脚を2.0倍にのばした背の高い人型）で動かす */ if (R.tool === 1) R.tool = -1; return R; } return R3(sp0, mode, t); }; }
// ---------- 26：進化で見た目が変わるように（2Dの進化の絵に合わせた持ち物）。VAR.w＝進化段階 ----------
const EVOMAT25 = `
 if(m>6.5&&m<7.5){c=lin(vec3(0.56,0.58,0.63))*(0.75+0.35*fbm(p*14.0));sp=0.7;}
 if(m>7.5&&m<8.5){c=lin(vec3(0.52,0.33,0.17))*(0.7+0.4*fbm(p*vec3(3.0,18.0,3.0)));sp=0.05;}
 if(m>8.5&&m<9.5){c=lin(vec3(0.95,0.72,0.28))*(0.85+0.2*fbm(p*20.0));sp=0.9;}
 if(m>9.5&&m<10.5){c=lin(vec3(0.42,0.26,0.15))*(0.7+0.4*fbm(p*12.0));sp=0.02;}
 if(m>10.5&&m<11.5){c=lin(vec3(0.62,0.1,0.1))*(0.7+0.4*fbm(p*10.0));sp=0.05;}
 if(m>11.5&&m<12.5){c=lin(vec3(0.9,0.86,0.74))*(0.85+0.2*fbm(p*16.0));sp=0.3;}`;
const evoCol25 = s => { const i = s.lastIndexOf("return vec4(c,sp);}"); return i < 0 ? s : s.slice(0, i) + EVOMAT25 + "\n " + s.slice(i); };
// 鉄のかぶと（頭の上半分を覆う）
const EVOHELM25 = (crest) => `{vec3 hh=HR*(p-J[2]);float hm=max(sEll(hh-vec3(0.0,0.07,-0.01),vec3(0.43,0.41,0.41)),0.09-hh.y);if(hm<r.x)r=vec2(hm,7.0);
  float nz=sRBox(hh-vec3(0.0,-0.02,0.38),vec3(0.035,0.13,0.025),0.01);if(nz<r.x)r=vec2(nz,7.0);${crest}}`;
KIT24.skeleton = (K0 => () => { const K = K0(); return { ...K, col: evoCol25(K.col), body: addBody24(K.body, `
 if(VAR.w>0.5){vec3 sq=TR*(p-J[5]);float sh=VAR.w<1.5?max(length(sq.xy-vec2(0.0,0.05))-0.3,abs(sq.z-0.1)-0.035):sRBox(sq-vec3(0.0,-0.02,0.1),vec3(0.28,0.46,0.035),0.04);
   if(sh<r.x)r=vec2(sh,VAR.w<1.5?8.0:7.0);
   float rim=VAR.w<1.5?min(max(abs(length(sq.xy-vec2(0.0,0.05))-0.29)-0.03,abs(sq.z-0.12)-0.04),length(sq-vec3(0.0,0.05,0.16))-0.075)
     :min(sRBox(sq-vec3(0.0,0.0,0.15),vec3(0.045,0.36,0.02),0.01),sRBox(sq-vec3(0.0,0.1,0.15),vec3(0.22,0.045,0.02),0.01));
   if(rim<r.x)r=vec2(rim,VAR.w<1.5?7.0:9.0);}
 if(VAR.w>1.5)${EVOHELM25("float cr=sRBox(hh-vec3(0.0,0.47,-0.02),vec3(0.035,0.09,0.3),0.03);if(cr<r.x)r=vec2(cr,11.0);")}
`) }; })(KIT24.skeleton);
KIT24.goblin = (K0 => () => { const K = K0(); return { ...K, col: evoCol25(K.col), body: addBody24(K.body, `
 if(VAR.w>0.5&&VAR.w<1.5){vec3 hh=HR*(p-J[2]);float hd=max(sEll(hh-vec3(0.0,0.1,-0.06),vec3(0.46,0.44,0.46)),-sEll(hh-vec3(0.0,0.02,0.22),vec3(0.36,0.34,0.4)));hd=max(hd,-0.14-hh.y);if(hd<r.x)r=vec2(hd,10.0);
   vec3 tq=TR*(p-J[0]);float qv=sTap(tq,vec3(0.14,0.1,-0.28),vec3(-0.1,0.62,-0.32),0.09,0.08);if(qv<r.x)r=vec2(qv,10.0);
   float ar=1e3;for(int i=0;i<3;i++){float fi=float(i);vec3 a0=vec3(-0.1+fi*0.05,0.62,-0.32+fi*0.03);ar=min(ar,sTap(tq,a0,a0+vec3(-0.06,0.2,-0.02),0.03,0.02));}if(ar<r.x)r=vec2(ar,12.0);
   vec3 bq=TR*(p-J[5]);float bw=max(max(abs(length(bq.xy-vec2(-0.42,0.08))-0.6)-0.05,abs(bq.z-0.18)-0.05),-0.14-bq.x);if(bw<r.x)r=vec2(bw,8.0);
   float bs=sTap(bq,vec3(-0.14,0.65,0.18),vec3(-0.14,-0.49,0.18),0.014,0.014);if(bs<r.x)r=vec2(bs,12.0);}
 if(VAR.w>1.5){${EVOHELM25("float hn=min(sTap(vec3(abs(hh.x),hh.y,hh.z),vec3(0.3,0.28,0.0),vec3(0.52,0.62,-0.05),0.07,0.015),1e3);if(hn<r.x)r=vec2(hn,12.0);")}
   vec3 tq=TR*(p-J[0]);float cp=sRBox(tq-vec3(0.0,0.25,-0.26),vec3(0.3,0.36,0.025),0.02);if(cp<r.x)r=vec2(cp,11.0);}
`) }; })(KIT24.goblin);
{ const V2 = varOf24; varOf24 = function (sp, evo){ const v = V2(sp, evo); if (sp === "goblin" || sp === "skeleton") v[0][3] = evo || 0; return v; }; }

// 進化で色を変える（2Dの進化の絵の色に合わせる）：[肌, 服] を段階ごとに
const EVOCOL25 = {
  slime: [null, [[0.46, 0.56, 0.16], [0.6, 0.7, 0.2]], [[0.16, 0.3, 0.22], [0.4, 0.2, 0.5]]],
  ghost: [null, [[0.78, 0.93, 0.82], [0.6, 0.8, 0.7]], [[0.3, 0.26, 0.42], [0.2, 0.16, 0.3]]],
  myconid: [null, [[0.93, 0.87, 0.72], [0.55, 0.3, 0.72]], [[0.9, 0.82, 0.68], [0.72, 0.12, 0.16]]],
  spider: [null, [[0.36, 0.2, 0.2], [0.95, 0.5, 0.15]], [[0.3, 0.18, 0.3], [0.95, 0.8, 0.3]]],
  mimic: [null, [[0.45, 0.28, 0.14], [0.85, 0.2, 0.2]], [[0.5, 0.14, 0.12], [0.95, 0.75, 0.3]]],
  golem: [null, [[0.5, 0.56, 0.66], [0.35, 0.75, 1.0]], [[0.74, 0.72, 0.66], [1.0, 0.8, 0.3]]],
  bat: [null, [[0.55, 0.16, 0.3], [0.75, 0.2, 0.25]], [[0.62, 0.42, 0.72], [0.45, 0.2, 0.55]]],
  orc: [null, [[0.32, 0.42, 0.24], [0.47, 0.49, 0.54]], [[0.25, 0.34, 0.18], [0.35, 0.22, 0.12]]],
  rat: [null, [[0.6, 0.45, 0.32], [0.45, 0.3, 0.2]], [[0.76, 0.63, 0.46], [0.4, 0.3, 0.55]]],
  kobold: [null, [[0.6, 0.5, 0.38], [0.35, 0.3, 0.55]], [[0.66, 0.5, 0.3], [0.3, 0.45, 0.78]]],
  imp: [null, [[0.86, 0.26, 0.15], [0.5, 0.12, 0.14]], [[0.62, 0.12, 0.1], [0.3, 0.05, 0.08]]],
};

// スライムは足で歩かない：つぶれる→伸びて跳ぶ→着地でつぶれる、の6コマ
{ const R4 = rigSp24; rigSp24 = function (sp0, mode, t){
  if (mode === "walk" && kitOf24(sp0) === "slime") { const R = R4(sp0, "idle", 0), u = ((t / 0.8) % 1 + 1) % 1, k = Math.round(u * 6) % 6;
    const H = [[1.16, 0.78, 0], [0.9, 1.18, 0.06], [0.95, 1.1, 0.26], [1.0, 1.0, 0.4], [0.96, 1.08, 0.24], [1.05, 0.92, 0.04]][k];
    const rx = 0.55 * H[0], ry = 0.44 * H[1], rz = 0.5 * H[0], ly = H[2];
    R.J[0] = [0, ry * 0.78 + ly, 0]; R.J[1] = [rx, ry, rz]; R.J[2] = [0, ry * 0.78 + ly, rz * 0.6]; R.J[3] = [-0.26 * rx, 0.2 + ly, rz * 0.82]; R.HR = rotX(k === 2 ? -0.12 : k === 4 ? 0.1 : 0); return R; }
  return R4(sp0, mode, t); }; }

// ---------- 進化の見た目（11/20）：1段階目＝角、2段階目＝金の冠。頭（J[2]）に付ける。kitごとに位置と大きさを合わせる ----------
// 自前の進化の絵がある型（ゴブリン・ガイコツ・主・アンダーロード・伯爵/吸血鬼・ガーゴイル・勇者）は除く
const EVOANC25 = { _: [2, 0, 0.3, 0, 1.0], slime: [2, 0, 0.5, -0.35, 1.3], myconid: [0, 0, 1.22, 0, 1.4], mimic: [0, 0, 0.66, 0, 1.4], eye: [0, 0, 0.5, 0, 1.4], spider: [1, 0, 0.26, 0, 1.0], mindlord: [0, 0, 0.86, 0, 1.4], lich: [2, 0, 0.55, -0.05, 1.1], bat: [0, 0, 0.26, 0, 0.9], dragon: [2, 0, 0.35, 0, 1.5], serpent: [2, 0, 0.3, 0, 1.4] };
const EVOSKIP25 = { goblin: 1, skeleton: 1, lordk: 1, demon: 1, noble: 1, gargoyle: 1, human: 1 };
function EVOADD25(kit){ if (EVOSKIP25[kit]) return ""; const [ji, ox, oy, oz, s] = EVOANC25[kit] || EVOANC25._, f = v => (+v).toFixed(3);
  return `
 if(EVO>0.5){vec3 eh=(HR*(p-J[${ji}])-vec3(${f(ox)},${f(oy)},${f(oz)}))/${f(s)};
  if(EVO<1.5){float hn=sTap(vec3(abs(eh.x),eh.y,eh.z),vec3(0.13,-0.02,0.0),vec3(0.27,0.24,-0.07),0.07,0.014)*${f(s)};if(hn<r.x)r=vec2(hn,56.0);}
  else{float cw=max(abs(length(eh.xz)-0.19)-0.028,abs(eh.y-0.02)-0.055);
   for(int i=0;i<5;i++){float a=float(i)*1.2566+1.5708;vec3 b=vec3(cos(a)*0.19,0.05,sin(a)*0.19);cw=min(cw,sTap(eh,b,b+vec3(cos(a)*0.02,0.17,sin(a)*0.02),0.045,0.008));}
   cw*=${f(s)};if(cw<r.x)r=vec2(cw,55.0);float gm=(length(eh-vec3(0.0,0.03,0.2))-0.045)*${f(s)};if(gm<r.x)r=vec2(gm,57.0);}}
`; }
const EVOMATADD25 = s => s.replace(/vec4 charCol\(vec3 p,vec3 n,float m\)\{/, m0 => m0 + `if(m>54.5&&m<57.5){vec3 c=m<55.5?lin(vec3(1.0,0.76,0.26))*(0.85+0.3*fbm(p*22.0)):m<56.5?lin(vec3(0.92,0.86,0.72))*(0.75+0.25*fbm(p*18.0)):lin(vec3(1.0,0.15,0.22))*1.2;return vec4(c,m<55.5||m>56.5?1.0:0.35);}`);
