// ================= 25：ダンジョンの配置ためし（施設の置く・置かない＋魔物の配置） =================
// 施設：今の3部屋の家具を1つずつ切り出し、広い洞窟の中で重ならない位置へずらして置く

// 入口と出口の門（戦闘で勇者が出入りする）。奥の壁と右の壁
const GATE25 = (x0, z0, side) => { const x = (+x0).toFixed(2), z = (+z0).toFixed(2), q = side === 2 ? `vec3(-(p.z-(${z})),p.y,p.x-(${x}))` : side ? `vec3(p.z-(${z}),p.y,-(p.x-(${x})))` : `vec3(p.x-(${x}),p.y,p.z-(${z}))`;
  return ` {vec3 q=${q};float vd=sRBox(q-vec3(0.0,1.35,-0.45),vec3(1.55,1.35,0.4),0.05);if(vd<r.x)r=vec2(vd,26.0);
  float fr=min(sTap(q,vec3(-1.75,0.0,0.0),vec3(-1.75,2.85,0.0),0.17,0.15),sTap(q,vec3(1.75,0.0,0.0),vec3(1.75,2.85,0.0),0.17,0.15));
  fr=min(fr,sTap(q,vec3(-2.05,2.85,0.0),vec3(2.05,2.85,0.0),0.19,0.19));fr=min(fr,sTap(q,vec3(-1.75,2.3,0.05),vec3(-1.1,2.85,0.05),0.07,0.07));fr=min(fr,sTap(q,vec3(1.75,2.3,0.05),vec3(1.1,2.85,0.05),0.07,0.07));
  if(fr<r.x)r=vec2(fr,12.0);
  float st=1e3;for(int i=0;i<7;i++){float a=float(i)/6.0*3.1416;st=min(st,sEll(q-vec3(cos(a)*2.35,max(0.0,sin(a))*3.25,-0.15),vec3(0.42,0.38,0.32)));}st+=(vnoise(q*7.0)-0.5)*0.05;if(st<r.x)r=vec2(st,10.0);}`; };
// 巣：わらの輪とたまご（s=大きさ、n=たまごの数）
const NEST25 = (x, z, s, n) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), S = (+s).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/${S};float ns=length(vec2(length(q.xz*vec2(1.0,1.2))-0.95,q.y-0.22))-0.32+(vnoise(q*13.0)-0.5)*0.09;if(ns*${S}<r.x)r=vec2(ns*${S},13.0);
  float bt=sEll(q-vec3(0.0,0.12,0.0),vec3(0.85,0.12,0.72))+(vnoise(q*11.0)-0.5)*0.04;if(bt*${S}<r.x)r=vec2(bt*${S},14.0);
  for(int i=0;i<3;i++){if(i>=${n})break;vec3 c=i==0?vec3(-0.32,0.48,-0.14):i==1?vec3(0.34,0.46,0.02):vec3(0.0,0.44,0.4);vec3 e=q-c;e.xy=mat2(0.96,0.28,-0.28,0.96)*e.xy;float eg=sEll(e,vec3(0.3,0.4,0.3));if(eg*${S}<r.x)r=vec2(eg*${S},15.0);}}`; };
// 見張り：壁に立てかけたはしごと、上の足場
const LADDER25 = (x, z, side) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), Q = side ? `vec3(p.z-(${Z}),p.y,-(p.x-(${X})))` : `(p-vec3(${X},0.0,${Z}))`;
  return ` {vec3 q=${Q}/1.55;vec3 A=vec3(0.0,0.0,0.0),B=vec3(0.0,4.4,-1.5);float ld=1e3;
  for(int s=0;s<2;s++){float sx=s==0?-0.42:0.42;ld=min(ld,sTap(q,A+vec3(sx,0.0,0.0),B+vec3(sx,0.0,0.0),0.065,0.06));}
  for(int i=1;i<10;i++){float t=float(i)/10.0;vec3 c=mix(A,B,t);ld=min(ld,sTap(q,c-vec3(0.42,0.0,0.0),c+vec3(0.42,0.0,0.0),0.04,0.04));}ld*=1.55;if(ld<r.x)r=vec2(ld,12.0);
  float pf=sRBox(q-vec3(0.0,4.35,-2.1),vec3(1.3,0.07,0.75),0.02)*1.55;if(pf<r.x)r=vec2(pf,22.0);
  float po=min(sTap(q,vec3(-1.15,0.0,-2.65),vec3(-1.15,4.3,-2.65),0.08,0.08),sTap(q,vec3(1.15,0.0,-2.65),vec3(1.15,4.3,-2.65),0.08,0.08));po=min(po,sTap(q,vec3(-1.15,0.0,-1.45),vec3(-1.15,4.3,-1.45),0.08,0.08));po=min(po,sTap(q,vec3(1.15,0.0,-1.45),vec3(1.15,4.3,-1.45),0.08,0.08));
  po=min(po,sTap(q,vec3(-1.25,4.75,-1.4),vec3(1.25,4.75,-1.4),0.04,0.04));po=min(po,sTap(q,vec3(-1.25,4.42,-1.4),vec3(-1.25,4.75,-1.4),0.04,0.04));po=min(po,sTap(q,vec3(1.25,4.42,-1.4),vec3(1.25,4.75,-1.4),0.04,0.04));po*=1.55;if(po<r.x)r=vec2(po,12.0);
  float lt=sRBox(q-vec3(0.85,4.62,-1.95),vec3(0.13,0.18,0.13),0.03);if(lt*1.55<r.x)r=vec2(lt*1.55,18.0);float gl=sEll(q-vec3(0.85,4.62,-1.95),vec3(0.09,0.13,0.09));if(gl*1.55<r.x)r=vec2(gl*1.55,17.0);}`; };
// 入口のとげバリケード（丸太に、とがった杭を×に組む）
const BARR25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/1.6;float bl=sTap(q,vec3(-1.9,0.5,0.0),vec3(1.9,0.5,0.0),0.13,0.13);
  bl=min(bl,sTap(q,vec3(-1.9,0.5,0.0),vec3(1.9,0.5,0.0),0.17,0.17));for(int i=0;i<5;i++){float x0=-1.6+float(i)*0.8;bl=min(bl,sTap(q,vec3(x0-0.5,0.0,1.25),vec3(x0+0.55,1.45,-1.35),0.09,0.005));bl=min(bl,sTap(q,vec3(x0+0.5,0.0,1.25),vec3(x0-0.55,1.45,-1.35),0.09,0.005));}
  bl+=(vnoise(q*9.0)-0.5)*0.02;bl*=1.6;if(bl<r.x)r=vec2(bl,12.0);}`; };
// 見張り部屋の小物：地図の机・腰かけ・たる・遠めがね
const WATCH25 = () => ` {vec3 q=p-vec3(11.0,0.0,3.6);float tb=sRBox(q-vec3(0.0,0.85,0.0),vec3(1.1,0.06,0.7),0.02);if(tb<r.x)r=vec2(tb,22.0);
  float lg=1e3;for(int i=0;i<4;i++){vec2 c=vec2(i<2?-0.95:0.95,mod(float(i),2.0)<0.5?-0.55:0.55);lg=min(lg,sTap(q,vec3(c.x,0.0,c.y),vec3(c.x,0.82,c.y),0.06,0.06));}if(lg<r.x)r=vec2(lg,12.0);
  float mp=sRBox(q-vec3(-0.1,0.925,0.05),vec3(0.62,0.012,0.45),0.005);if(mp<r.x)r=vec2(mp,15.0);
  float cd=sTap(q,vec3(0.75,0.91,-0.4),vec3(0.75,1.08,-0.4),0.045,0.04);if(cd<r.x)r=vec2(cd,15.0);float fl=sEll(q-vec3(0.75,1.14,-0.4),vec3(0.03,0.06,0.03));if(fl<r.x)r=vec2(fl,17.0);
  vec3 s=q-vec3(-1.3,0.0,1.0);float st=sRBox(s-vec3(0.0,0.5,0.0),vec3(0.3,0.05,0.3),0.03);for(int i=0;i<3;i++){float a=float(i)*2.094;st=min(st,sTap(s,vec3(cos(a)*0.24,0.0,sin(a)*0.24),vec3(cos(a)*0.15,0.48,sin(a)*0.15),0.04,0.035));}if(st<r.x)r=vec2(st,12.0);}
 {for(int i=0;i<3;i++){vec3 c=i==0?vec3(10.4,0.0,7.1):i==1?vec3(11.35,0.0,7.45):vec3(10.85,0.92,7.25);vec3 q=p-c;float br=max(length(q.xz)-(0.4+0.06*cos((q.y-0.46)*2.6)),abs(q.y-0.46)-0.46)-0.02;if(br<r.x)r=vec2(br,23.0);}}
 {vec3 q=p-vec3(13.0,0.0,2.4);float tp=1e3;for(int i=0;i<3;i++){float a=float(i)*2.094+0.3;tp=min(tp,sTap(q,vec3(cos(a)*0.5,0.0,sin(a)*0.5),vec3(0.0,1.3,0.0),0.035,0.03));}if(tp<r.x)r=vec2(tp,12.0);
  float sg=sTap(q,vec3(-0.12,1.32,0.42),vec3(0.16,1.52,-0.5),0.1,0.065);if(sg<r.x)r=vec2(sg,18.0);float rg=sTap(q,vec3(-0.1,1.33,0.36),vec3(-0.08,1.345,0.3),0.115,0.115);if(rg<r.x)r=vec2(rg,22.0);}`;
// 主の間：石の壇・玉座・赤いじゅうたん・紫の火の台・旗・どくろ
// 主の間の中身（元の向き：壇は奥 z=-6.3、玉座は手前 +z を向く）
const DAIS25 = `  float ds=sRBox(q-vec3(0.0,0.12,0.0),vec3(4.2,0.12,1.9),0.04);ds=min(ds,sRBox(q-vec3(0.0,0.34,-0.35),vec3(3.3,0.12,1.45),0.04));ds=min(ds,sRBox(q-vec3(0.0,0.56,-0.7),vec3(2.4,0.12,1.05),0.04));if(ds<rr.x)rr=vec2(ds,30.0);`;
const CHAIR25 = `  vec3 t=q-vec3(0.0,0.68,-1.1);float th=sRBox(t-vec3(0.0,0.35,0.0),vec3(0.75,0.12,0.6),0.04);th=min(th,sRBox(t-vec3(0.0,1.45,-0.5),vec3(0.8,1.25,0.12),0.05));
  th=min(th,sRBox(vec3(abs(t.x),t.y,t.z)-vec3(0.78,0.75,0.0),vec3(0.1,0.3,0.55),0.04));th=min(th,sRBox(t-vec3(0.0,0.12,0.0),vec3(0.7,0.12,0.55),0.03));if(th<rr.x)rr=vec2(th,30.0);
  float cu=sRBox(t-vec3(0.0,0.5,0.05),vec3(0.62,0.06,0.5),0.05);cu=min(cu,sRBox(t-vec3(0.0,1.45,-0.36),vec3(0.62,1.05,0.04),0.04));if(cu<rr.x)rr=vec2(cu,27.0);
  float gd=sTap(vec3(abs(t.x),t.y,t.z),vec3(0.82,0.08,-0.5),vec3(0.82,2.75,-0.5),0.06,0.06);gd=min(gd,sTap(t,vec3(-0.85,2.72,-0.5),vec3(0.85,2.72,-0.5),0.07,0.07));if(gd<rr.x)rr=vec2(gd,28.0);
  float sk=1e3;for(int i=0;i<5;i++){float a=(float(i)-2.0)*0.38;sk=min(sk,sTap(t,vec3(sin(a)*0.75,2.75,-0.5),vec3(sin(a)*1.25,2.75+cos(a)*(i==2?1.1:0.8),-0.55),0.08,0.01));}if(sk<rr.x)rr=vec2(sk,15.0);
  float gm=sEll(t-vec3(0.0,2.45,-0.36),vec3(0.16,0.2,0.06));if(gm<rr.x)rr=vec2(gm,29.0);`;
const CARPET25 = (c, h) => ` {vec3 q=p;float cp=sRBox(q-vec3(0.0,0.05,${c}),vec3(1.15,0.04,${h}),0.01);if(cp<r.x)r=vec2(cp,27.0);
  float cb=max(abs(abs(q.x)-1.0)-0.06,max(abs(q.z-(${c}))-(${h}),abs(q.y-0.09)-0.012));if(cb<r.x)r=vec2(cb,28.0);}`;
const HALL25 = `
 {for(int i=0;i<6;i++){float sx=mod(float(i),2.0)<0.5?-3.0:3.0;float zz=i<2?-3.4:i<4?0.6:4.4;vec3 q=p-vec3(sx,0.0,zz);
  float st=sTap(q,vec3(0.0,0.0,0.0),vec3(0.0,1.25,0.0),0.16,0.09);st=min(st,sRBox(q-vec3(0.0,0.05,0.0),vec3(0.32,0.05,0.32),0.02));if(st<r.x)r=vec2(st,30.0);
  float bw=max(abs(length(q-vec3(0,1.42,0))-0.34)-0.04,q.y-1.4);if(bw<r.x)r=vec2(bw,28.0);
  float fl=sTap(q,vec3(0.0,1.42,0.0),vec3(0.06*sin(tm*9.0+float(i)),1.42+0.85+0.08*sin(tm*13.0+float(i)*2.0),0.0),0.3,0.0);if(fl<r.x)r=vec2(fl,29.0);}}
 {for(int i=0;i<7;i++){float fi=float(i);vec3 c=vec3((i<4?-7.0:7.0)+sin(fi*2.3)*0.6,0.18+(mod(fi,3.0)<0.5?0.25:0.0),-5.2+cos(fi*1.7)*0.7);vec3 q=p-c;
  float sk=sEll(q,vec3(0.2,0.18,0.22));sk=max(sk,-sEll(q-vec3(0.08,0.02,0.16),vec3(0.06,0.06,0.08)));sk=max(sk,-sEll(q-vec3(-0.08,0.02,0.16),vec3(0.06,0.06,0.08)));if(sk<r.x)r=vec2(sk,20.0);}}`;
const BANNER25 = ` {for(int i=0;i<2;i++){vec3 q=p-vec3(i==0?-3.9:3.9,0.0,-8.55);float bn=sRBox(q-vec3(0.0,3.2,0.0),vec3(0.7,1.6,0.04),0.02);bn=max(bn,-(q.y-1.6-0.6*abs(q.x)+0.05));if(bn<r.x)r=vec2(bn,27.0);
  float rd=sTap(q,vec3(-0.85,4.85,0.05),vec3(0.85,4.85,0.05),0.05,0.05);float em=sEll(q-vec3(0.0,3.6,0.05),vec3(0.3,0.36,0.03));if(rd<r.x)r=vec2(rd,28.0);if(em<r.x)r=vec2(em,28.0);}}`;
// 主の間（入口を向く）用の玉座：背もたれを低くして、カメラ側から主の後ろ姿が見えるように
const CHAIRD25 = CHAIR25.replace("vec3(0.0,1.45,-0.5),vec3(0.8,1.25,0.12)", "vec3(0.0,0.95,-0.5),vec3(0.8,0.75,0.12)").replace("vec3(0.0,1.45,-0.36),vec3(0.62,1.05,0.04)", "vec3(0.0,0.95,-0.36),vec3(0.62,0.55,0.04)")
  .replace("vec3(0.82,2.75,-0.5)", "vec3(0.82,1.75,-0.5)").replace("vec3(-0.85,2.72,-0.5),vec3(0.85,2.72,-0.5)", "vec3(-0.85,1.72,-0.5),vec3(0.85,1.72,-0.5)")
  .replace("vec3(sin(a)*0.75,2.75,-0.5),vec3(sin(a)*1.25,2.75+cos(a)*(i==2?1.1:0.8),-0.55)", "vec3(sin(a)*0.75,1.75,-0.5),vec3(sin(a)*1.05,1.75+cos(a)*(i==2?0.6:0.42),-0.55)").replace("vec3(0.0,2.45,-0.36)", "vec3(0.0,1.5,-0.36)");
const THRONE_B25 = ` {vec3 q=(p-vec3(0.0,0.0,-6.3))/1.4;vec2 rr=vec2(1e3,0.0);
${DAIS25}
${CHAIR25}
  rr.x*=1.4;if(rr.x<r.x)r=rr;}
${CARPET25("5.5", "9.1")}
${HALL25}`;
const THRONE_D25 = ` {vec3 q=(p-vec3(0.0,0.0,-6.3))/1.4;vec2 rr=vec2(1e3,0.0);
${DAIS25}
${CHAIRD25}
  rr.x*=1.4;if(rr.x<r.x)r=rr;}
${CARPET25("2.4", "6.0")}
${HALL25}`;
const THRONE25 = mode => ` {vec3 P1=p;p=${mode === "D" ? "vec3(-p.x,p.y,-p.z)" : "vec3(p.z,p.y,-(p.x-6.0))"};
${mode === "D" ? THRONE_D25 : THRONE_B25}
 p=P1;}
${BANNER25}`;
// 壁の鉱脈：壁から少しはみ出した鉱石の岩と、青く光る結晶
const VEIN25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), a = Math.atan2(-x, 0.3 - z), dx = Math.sin(a).toFixed(3), dz = Math.cos(a).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});vec3 nd=vec3(${dx},0.0,${dz});vec3 sd=vec3(nd.z,0.0,-nd.x);
  vec3 l=vec3(dot(q,sd),q.y,dot(q,nd));float v=sEll(l-vec3(0.0,1.35,-0.1),vec3(1.7,1.45,0.55));v=smin(v,sEll(l-vec3(-0.7,0.3,0.3),vec3(0.6,0.4,0.45)),0.2);v=smin(v,sEll(l-vec3(0.8,0.22,0.25),vec3(0.45,0.28,0.38)),0.15);
  v+=(vnoise(q*5.0)-0.5)*0.12;if(v<r.x)r=vec2(v,24.0);
  float cr=1e3;for(int i=0;i<6;i++){float fi=float(i);vec3 b=vec3(0.0,0.5+mod(fi*0.73,1.0)*1.9,0.0)+sd*(fi-2.5)*0.5+nd*0.35;vec3 tip=b+nd*(0.35+0.15*mod(fi,2.0))+vec3(0.0,0.25,0.0)+sd*(fi-2.0)*0.1;cr=min(cr,sTap(q,b,tip,0.11,0.01));}
  if(cr<r.x)r=vec2(cr,21.0);}`; };
// 大きな鉱脈1つ：奥の壁いっぱいに広がる鉱石の層と、たくさんの結晶
const VEINBIG25 = (x, z, w) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), W = (+w).toFixed(2), a = Math.atan2(-x, 0.3 - z), dx = Math.sin(a).toFixed(3), dz = Math.cos(a).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});vec3 nd=vec3(${dx},0.0,${dz});vec3 sd=vec3(nd.z,0.0,-nd.x);vec3 l=vec3(dot(q,sd),q.y,dot(q,nd));
  float v=sEll(l-vec3(0.0,1.9,-0.3),vec3(${W},2.2,0.75));v=smin(v,sEll(l-vec3(-${W}*0.45,0.45,0.35),vec3(1.1,0.6,0.7)),0.3);v=smin(v,sEll(l-vec3(${W}*0.4,0.35,0.3),vec3(0.9,0.5,0.6)),0.3);v=smin(v,sEll(l-vec3(0.1,0.25,0.55),vec3(0.8,0.35,0.5)),0.25);
  v+=(vnoise(q*4.0)-0.5)*0.16;if(v<r.x)r=vec2(v,24.0);
  float cr=1e3;for(int i=0;i<14;i++){float fi=float(i);float u=(mod(fi*0.618,1.0)-0.5)*1.7*${W};float h=0.4+mod(fi*0.37,1.0)*3.2;float ins=sqrt(max(0.0,1.0-(u*u)/(${W}*${W})-(h-1.9)*(h-1.9)/4.84));
   vec3 b=sd*u+vec3(0.0,h,0.0)+nd*(0.75*ins-0.3+0.15);vec3 tip=b+nd*(0.4+0.3*mod(fi,3.0)/2.0)+vec3(0.0,0.2,0.0)+sd*(mod(fi,2.0)-0.5)*0.3;cr=min(cr,sTap(q,b,tip,0.13+0.05*mod(fi,2.0),0.01));}
  if(cr<r.x)r=vec2(cr,21.0);}`; };
// 鉱石の層から突き出す結晶のかたまり（壁の表面あたりから手前へ）
const SEAMX25 = () => ` {for(int i=0;i<9;i++){float fi=float(i);vec3 c=vec3(2.6+fi*0.85+sin(fi*3.1)*0.3,0.12,-10.0+cos(fi*2.3)*0.25);vec3 q=p-c;float k=sEll(q,vec3(0.32+0.12*mod(fi,2.0),0.2+0.08*mod(fi,3.0),0.28))+(vnoise(q*9.0)-0.5)*0.05;if(k<r.x)r=vec2(k,24.0);
   if(mod(fi,3.0)<0.5){float cr=sTap(q,vec3(0.0,0.1,0.0),vec3(0.12,0.45,0.15),0.09,0.01);if(cr<r.x)r=vec2(cr,21.0);}}}`;
// 2Dの「鉱脈」と同じ形：壁ぎわの大きな岩に、紫・水色・緑の大きな結晶が生え、つるはしが刺さっている
// 寝室（11/20）：低い板壁で四角く区切った部屋。板張りの床に赤い敷物、ベッド4台は壁ぞいに整列、枕元に小さな台とろうそく、すみに炉と鍋
const BED1_25 = `  float fr=min(sTap(b,vec3(-1.05,0.13,-0.68),vec3(1.05,0.13,-0.68),0.09,0.09),sTap(b,vec3(-1.05,0.13,0.68),vec3(1.05,0.13,0.68),0.09,0.09));
  fr=min(fr,sTap(b,vec3(-1.08,0.0,-0.72),vec3(-1.08,0.66,-0.72),0.08,0.07));fr=min(fr,sTap(b,vec3(-1.08,0.0,0.72),vec3(-1.08,0.66,0.72),0.08,0.07));fr=min(fr,sRBox(b-vec3(-1.08,0.42,0.0),vec3(0.05,0.2,0.7),0.02));
  fr=min(fr,sTap(b,vec3(1.05,0.0,-0.68),vec3(1.05,0.3,-0.68),0.07,0.06));fr=min(fr,sTap(b,vec3(1.05,0.0,0.68),vec3(1.05,0.3,0.68),0.07,0.06));fr+=(vnoise(b*vec3(14.0,4.0,4.0))-0.5)*0.02;if(fr<r.x)r=vec2(fr,12.0);
  float mt=sRBox(b-vec3(0,0.27,0),vec3(0.98,0.12,0.6),0.12)+(vnoise(b*11.0)-0.5)*0.05+(vnoise(b*vec3(30.0,8.0,30.0))-0.5)*0.03;if(mt<r.x)r=vec2(mt,13.0);
  float bl=sRBox(b-vec3(0.3,0.32,0.0),vec3(0.66,0.11,0.66),0.07)+0.03*sin(b.x*7.0+b.z*2.0)*smoothstep(0.3,0.65,abs(b.z))+(vnoise(b*6.0)-0.5)*0.025;bl=max(bl,0.17-b.y);if(bl<r.x)r=vec2(bl,27.0);
  float fo=sRBox(b-vec3(-0.34,0.44,0.0),vec3(0.08,0.035,0.62),0.03);if(fo<r.x)r=vec2(fo,28.0);
  float pw=sEll(b-vec3(-0.72,0.45,0.0),vec3(0.22,0.1,0.38));if(pw<r.x)r=vec2(pw,15.0);`;
const BEDROOM25 = () => ` {vec3 q=p;
  float fl=sRBox(q-vec3(0.0,0.06,-1.5),vec3(5.55,0.06,3.1),0.01);float sm=abs(fract((q.z+4.6)*1.5)-0.5);if(fl<r.x)r=vec2(fl,sm>0.44?12.0:22.0);
  float wl=sRBox(q-vec3(0.0,0.42,-4.6),vec3(5.68,0.42,0.09),0.02);wl=min(wl,sRBox(vec3(abs(q.x),q.y,q.z)-vec3(5.6,0.42,-1.5),vec3(0.09,0.42,3.1),0.02));
  wl=min(wl,sRBox(vec3(abs(q.x),q.y,q.z)-vec3(3.38,0.42,1.6),vec3(2.22,0.42,0.09),0.02));wl+=(vnoise(q*vec3(2.0,16.0,2.0))-0.5)*0.012;
  {vec3 a=vec3(abs(q.x),q.y,q.z);wl=min(wl,min(sTap(a,vec3(5.6,0.0,-4.6),vec3(5.6,1.1,-4.6),0.11,0.1),min(sTap(a,vec3(5.6,0.0,1.6),vec3(5.6,1.1,1.6),0.11,0.1),sTap(a,vec3(1.16,0.0,1.6),vec3(1.16,1.2,1.6),0.11,0.1))));}if(wl<r.x)r=vec2(wl,12.0);
  for(int i=0;i<4;i++){vec3 c=i==0?vec3(-3.2,0.1,-3.3):i==1?vec3(0.0,0.1,-3.3):i==2?vec3(3.2,0.1,-3.3):vec3(-3.2,0.1,-0.45);vec3 b=q-c;
${BED1_25}}
  {vec3 a=vec3(abs(q.x),q.y,q.z)-vec3(1.6,0.0,-3.85);float ns=sRBox(a-vec3(0.0,0.3,0.0),vec3(0.26,0.28,0.24),0.03);if(ns<r.x)r=vec2(ns,12.0);
   float cd=sTap(a,vec3(0.0,0.58,0.0),vec3(0.0,0.78,0.0),0.05,0.045);if(cd<r.x)r=vec2(cd,15.0);float fl2=sTap(a,vec3(0.0,0.8,0.0),vec3(0.0,0.95,0.0),0.04,0.0);if(fl2<r.x)r=vec2(fl2,17.0);}
  {float rg=sRBox(q-vec3(0.0,0.13,-1.25),vec3(0.62,0.015,2.55),0.01);if(rg<r.x)r=vec2(rg,27.0);}
 }`;
const OREROCK25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/1.45;vec2 rr=vec2(1e3,0.0);
  float rk=sEll(q-vec3(0.0,0.9,-0.5),vec3(2.5,1.55,1.75));rk=smin(rk,sEll(q-vec3(-1.6,0.4,0.4),vec3(1.0,0.6,0.8)),0.35);rk=smin(rk,sEll(q-vec3(1.7,0.35,0.3),vec3(0.9,0.5,0.7)),0.35);
  rk+=(vnoise(q*3.2)-0.5)*0.2+(vnoise(q*9.0)-0.5)*0.04;if(rk<rr.x)rr=vec2(rk,24.0);
  float c1=min(min(sTap(q,vec3(-0.35,1.5,0.1),vec3(-0.35,1.5,0.1)+(vec3(-0.5,3.9,0.35)-vec3(-0.35,1.5,0.1))*0.7,0.496,0.446),sTap(q,vec3(-0.35,1.5,0.1)+(vec3(-0.5,3.9,0.35)-vec3(-0.35,1.5,0.1))*0.7,vec3(-0.5,3.9,0.35),0.446,0.03)),min(sTap(q,vec3(-0.9,1.35,0.5),vec3(-0.9,1.35,0.5)+(vec3(-1.35,2.75,0.95)-vec3(-0.9,1.35,0.5))*0.7,0.264,0.238),sTap(q,vec3(-0.9,1.35,0.5)+(vec3(-1.35,2.75,0.95)-vec3(-0.9,1.35,0.5))*0.7,vec3(-1.35,2.75,0.95),0.238,0.03)));if(c1<rr.x)rr=vec2(c1,31.0);
  float c2=min(min(sTap(q,vec3(-1.6,1.1,0.2),vec3(-1.6,1.1,0.2)+(vec3(-2.0,3.0,0.45)-vec3(-1.6,1.1,0.2))*0.7,0.384,0.346),sTap(q,vec3(-1.6,1.1,0.2)+(vec3(-2.0,3.0,0.45)-vec3(-1.6,1.1,0.2))*0.7,vec3(-2.0,3.0,0.45),0.346,0.03)),min(sTap(q,vec3(1.35,0.75,0.75),vec3(1.35,0.75,0.75)+(vec3(1.75,1.85,1.25)-vec3(1.35,0.75,0.75))*0.7,0.256,0.230),sTap(q,vec3(1.35,0.75,0.75)+(vec3(1.75,1.85,1.25)-vec3(1.35,0.75,0.75))*0.7,vec3(1.75,1.85,1.25),0.230,0.03)));if(c2<rr.x)rr=vec2(c2,33.0);
  float c3=min(min(sTap(q,vec3(0.75,1.25,0.45),vec3(0.75,1.25,0.45)+(vec3(1.0,2.95,0.8)-vec3(0.75,1.25,0.45))*0.7,0.400,0.360),sTap(q,vec3(0.75,1.25,0.45)+(vec3(1.0,2.95,0.8)-vec3(0.75,1.25,0.45))*0.7,vec3(1.0,2.95,0.8),0.360,0.03)),min(sTap(q,vec3(0.15,0.9,1.05),vec3(0.15,0.9,1.05)+(vec3(0.3,1.75,1.6)-vec3(0.15,0.9,1.05))*0.7,0.208,0.187),sTap(q,vec3(0.15,0.9,1.05)+(vec3(0.3,1.75,1.6)-vec3(0.15,0.9,1.05))*0.7,vec3(0.3,1.75,1.6),0.187,0.03)));if(c3<rr.x)rr=vec2(c3,32.0);
  float hd=sTap(q,vec3(1.55,1.75,0.35),vec3(2.45,3.15,0.55),0.07,0.06);if(hd<rr.x)rr=vec2(hd,12.0);
  float ph=sTap(q,vec3(1.7,3.0,0.55),vec3(2.9,3.35,0.5),0.09,0.05);ph=min(ph,sTap(q,vec3(1.7,3.0,0.55),vec3(1.95,2.6,0.6),0.08,0.03));if(ph<rr.x)rr=vec2(ph,18.0);
  for(int i=0;i<6;i++){float fi=float(i);vec3 c=vec3(-2.6+fi*1.05+sin(fi*2.7)*0.3,0.1,1.3+cos(fi*1.9)*0.35);float k=sEll(q-c,vec3(0.24,0.16,0.2));if(k<rr.x)rr=vec2(k,24.0);
   if(mod(fi,2.0)<0.5){float cs=sTap(q,c+vec3(0.0,0.05,0.0),c+vec3(0.08,0.38,0.06),0.08,0.01);if(cs<rr.x)rr=vec2(cs,31.0+mod(fi,3.0));}}rr.x*=1.45;if(rr.x<r.x)r=rr;}`; };
// 訓練場（部屋の真ん中）：板張りの丸い稽古場・石のふち・わら人形・奥に武器立てと師範の敷物
const DOJO25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/1.6;vec2 rr=vec2(1e3,0.0);float rl=length(q.xz);
  float fl=max(rl-3.0,abs(q.y-0.05)-0.05);if(fl<rr.x)rr=vec2(fl,22.0);
  float bd=max(max(rl-3.45,2.95-rl),abs(q.y-0.09)-0.09)+(vnoise(q*6.0)-0.5)*0.03;if(bd<rr.x)rr=vec2(bd,10.0);
  for(int i=0;i<3;i++){float a=i==0?3.14159:i==1?0.0:1.5708;vec3 c=vec3(cos(a)*2.45,0.0,sin(a)*2.45);vec3 dq=q-c;
   float po=sTap(dq,vec3(0.0,0.1,0.0),vec3(0.0,1.75,0.0),0.07,0.06);po=min(po,sTap(dq,vec3(-0.42,1.25,0.0),vec3(0.42,1.25,0.0),0.05,0.05));if(po<rr.x)rr=vec2(po,12.0);
   float st=sTap(dq,vec3(0.0,0.72,0.0),vec3(0.0,1.42,0.0),0.27,0.24);st=min(st,sEll(dq-vec3(0.0,1.74,0.0),vec3(0.2,0.22,0.19)));st=min(st,sEll(vec3(abs(dq.x),dq.y,dq.z)-vec3(0.44,1.25,0.0),vec3(0.13,0.09,0.09)));st+=(vnoise(dq*16.0)-0.5)*0.07+(vnoise(dq*vec3(4.0,30.0,4.0))-0.5)*0.03;if(st<rr.x)rr=vec2(st,13.0);
   float rp=min(max(abs(length(dq.xz)-0.27)-0.025,abs(dq.y-0.9)-0.035),max(abs(length(dq.xz)-0.25)-0.025,abs(dq.y-1.36)-0.035));if(rp<rr.x)rr=vec2(rp,14.0);
   float tg=sEll(dq-vec3(0.0,1.12,0.25),vec3(0.17,0.17,0.04));if(tg<rr.x)rr=vec2(tg,27.0);}
  for(int i=0;i<8;i++){float a=float(i)*0.7854+0.39;vec3 c=vec3(cos(a)*3.3,0.0,sin(a)*3.3);float ps=sTap(q-c,vec3(0.0,0.0,0.0),vec3(0.0,0.85,0.0),0.08,0.07);if(ps<rr.x)rr=vec2(ps,12.0);}
  {float ra=atan(q.z,q.x);float rope=max(abs(length(q.xz)-3.3)-0.03,abs(q.y-0.7+0.07*cos(ra*8.0-0.39*8.0))-0.03);if(rope<rr.x)rr=vec2(rope,14.0);}
  float rug=max(sEll(q-vec3(0.0,0.02,-2.7),vec3(0.95,0.04,0.6)),-q.y);if(rug<rr.x)rr=vec2(rug,27.0);
  vec3 w=q-vec3(3.3,0.0,-3.4);float rk=min(sTap(w,vec3(-1.4,0.0,0.0),vec3(-1.4,1.7,0.0),0.08,0.07),sTap(w,vec3(1.4,0.0,0.0),vec3(1.4,1.7,0.0),0.08,0.07));
  rk=min(rk,sTap(w,vec3(-1.55,1.45,0.0),vec3(1.55,1.45,0.0),0.06,0.06));rk=min(rk,sTap(w,vec3(-1.55,0.5,0.05),vec3(1.55,0.5,0.05),0.05,0.05));if(rk<rr.x)rr=vec2(rk,12.0);
  float sw=1e3;for(int i=0;i<5;i++){float sx=-1.0+float(i)*0.5;sw=min(sw,sTap(w,vec3(sx,0.35,0.12),vec3(sx+0.05,1.75,0.1),0.045,0.02));}if(sw<rr.x)rr=vec2(sw,18.0);rr.x*=1.6;if(rr.x<r.x)r=rr;}`; };
// ---- 部屋の形（属性ごと）：洞窟の単位（x÷6.336, z÷5.76）。c=中心, h=半分の大きさ, r=角の丸み(ell=だ円), top=天井, cut=手前の壁を下げる位置 ----
const SHAPE25 = {
  base:   { c: [0, 0], h: [3.05, 2.05], r: 1.0, top: 5.6 },
  // 鉱脈：横に長い坑道。奥の右に掘り進んだくぼみ、手前の左に小さな横穴
  tunnel: { c: [-0.2, -0.5], h: [2.9, 1.25], r: 0.45, top: 4.4, add: [[2.2, -1.25, 1.15, 0.95, 0.55], [-2.55, 0.85, 1.05, 0.8, 0.6], [2.75, 0.55, 0.6, 0.5, 0.45]] },
  // 訓練所：まるい闘技場。ふちに石の柱が4本
  arena:  { c: [0, -0.05], h: [2.85, 2.0], ell: 1, top: 5.6, pil: [[-2.3, -0.7, 0.2], [2.3, -0.7, 0.2], [-0.95, -1.8, 0.17], [0.95, -1.8, 0.17]] },
  // 寝床：低いほら穴。左右の手前に小部屋のようなふくらみ
  den:    { c: [0, -0.3], h: [2.0, 1.65], r: 1.0, top: 4.4, add: [[-2.45, 0.6, 1.0, 0.9, 0.85], [2.5, 0.45, 1.0, 0.95, 0.85]] },
  // 巣：大きな空洞。太い岩の柱が2本
  cavern: { c: [0, 0.05], h: [3.35, 2.25], r: 1.6, top: 7.5, pil: [[-1.75, -0.8, 0.36], [1.8, -0.5, 0.3]] },
  // 見張り：細い縦穴。左奥に足場へのくぼみ
  shaft:  { c: [0.25, 0], h: [2.55, 2.05], r: 1.3, top: 7.0, add: [[-2.3, -1.2, 0.8, 0.7, 0.6]] },
  // 主の間：まっすぐな壁の広間。柱が2列
  hall:   { c: [0, 0], h: [3.0, 2.1], r: 0.35, top: 5.6, pil: [[-1.95, -1.25, 0.17], [1.95, -1.25, 0.17], [-2.45, -0.15, 0.17], [2.45, -0.15, 0.17]] },
  // 入口：手前に向かってひらく、ななめの広間
  gatehall: { c: [0.35, -0.3], h: [2.55, 1.7], r: 0.7, top: 5.6, add: [[-1.9, 0.95, 1.45, 0.95, 0.8], [2.7, -1.35, 0.75, 0.65, 0.55]] },
  // 守る部屋：角ばった砦の広間。手前の両すみに太い柱
  fort:   { c: [0, -0.15], h: [3.0, 1.95], r: 0.55, top: 5.6, pil: [[-2.35, -1.2, 0.27], [2.35, -1.2, 0.27]], add: [[0, -1.95, 1.1, 0.5, 0.3]] },
  open:   { open: 1, c: [0, 0], h: [3.05, 2.05], r: 1.0, top: 0.3 } };
const SW25 = [6.336, 5.76];
// 形の距離（外がプラス）。add=くっつける角丸の四角 [cx,cz,hx,hz,r]、pil=柱 [x,z,半径]（柱の中は岩）
const sdRR25 = (qx, qz, hx, hz, r) => { const dx = Math.abs(qx) - hx + r, dz = Math.abs(qz) - hz + r; return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0) - r; };
const sminJ25 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const shapeSd25 = (S, qx, qz, noPil) => { const x0 = qx, z0 = qz; qx -= S.c[0]; qz -= S.c[1]; let r;
  if (S.ell) r = (Math.hypot(qx / S.h[0], qz / S.h[1]) - 1) * Math.min(S.h[0], S.h[1]); else r = sdRR25(qx, qz, S.h[0], S.h[1], S.r);
  (S.add || []).forEach(([cx, cz, hx, hz, rr]) => { r = sminJ25(r, sdRR25(x0 - cx, z0 - cz, hx, hz, rr), 0.6); });
  if (!noPil) (S.pil || []).forEach(([px, pz, pr]) => { r = Math.max(r, pr - Math.hypot(x0 - px, z0 - pz)); });
  return r; };
const shapeGl25 = S => { const f = v => (+v).toFixed(3); const c = `q-=vec2(${f(S.c[0])},${f(S.c[1])});`;
  if (S.open) return `float caveIn(vec2 q){float r=-9.0;`;
  let body = `vec2 q0=q;${c}`;
  body += S.ell ? `float r=(length(q/vec2(${f(S.h[0])},${f(S.h[1])}))-1.0)*${f(Math.min(S.h[0], S.h[1]))};`
    : `vec2 d=abs(q)-vec2(${f(S.h[0])},${f(S.h[1])})+${f(S.r)};float r=length(max(d,0.0))+min(max(d.x,d.y),0.0)-${f(S.r)};`;
  (S.add || []).forEach(([cx, cz, hx, hz, rr]) => { body += `{vec2 e=abs(q0-vec2(${f(cx)},${f(cz)}))-vec2(${f(hx)},${f(hz)})+${f(rr)};float a=length(max(e,0.0))+min(max(e.x,e.y),0.0)-${f(rr)};float h=max(0.6-abs(r-a),0.0)/0.6;r=min(r,a)-h*h*0.15;}`; });
  return `float caveIn(vec2 q){${body}`; };
// 壁の上の点（中心から dir の方向へ、壁より inset 内側）
const shapeWall25 = (S, x, z, inset) => { const dx = x - S.c[0], dz = z - S.c[1], L = Math.hypot(dx, dz) || 1; let a = 0, b = 6;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (shapeSd25(S, S.c[0] + dx / L * m, S.c[1] + dz / L * m, 1) < -inset) a = m; else b = m; } return [S.c[0] + dx / L * a, S.c[1] + dz / L * a]; };
// 寝床のほら穴：壁にほった横穴（世界の座標）
const BURROWS25 = [[-5.6, -1], [5.6, -1], [-1, -3.4], [1, -3.4]];   // [x, 向き(-1=奥の壁)] / [向き(±1=左右の壁), z]
const burrowAt25 = () => { const S = SHAPE25.den, L = [];
  [-1.68, -0.9, 0.9, 1.68].forEach((x, k) => { const e = Math.abs(x) - (S.h[0] - S.r), w = [x, S.c[1] - (S.h[1] - S.r) - (e > 0 ? Math.sqrt(Math.max(0, S.r * S.r - e * e)) : S.r)], side = false;
    L.push({ cx: w[0], cz: w[1], side, x: w[0] * SW25[0], z: w[1] * SW25[1] }); }); return L; };
const BURROWCARVE25 = () => burrowAt25().map(b => { const f = v => (+v).toFixed(3); const rad = b.side ? `vec3(0.26,1.05,0.36)` : `vec3(0.33,1.05,0.27)`;
  const ox = b.side ? Math.sign(b.cx) * 0.14 : 0, oz = b.side ? 0 : -0.12;
  return `w=max(w,-(sEll(p-vec3(${f(b.cx)},0.3,${f(b.cz - 0.15)}),vec3(0.33,2.3,0.8))+(vnoise(p*6.0)-0.5)*0.04));`; }).join("");
const BURROWS25TXT = () => burrowAt25().map(b => { const f = v => (+v).toFixed(2); const ix = b.side ? -Math.sign(b.x) * 0.2 : 0, iz = b.side ? 0 : 0.35;
  const X = b.x, Z = b.z - 0.9, rx = 1.5, rz = 1.2;
  return ` {vec3 q=p-vec3(${f(X)},0.0,${f(Z)});float hy=sEll(q-vec3(0.0,0.05,0.0),vec3(${f(rx)},0.32,${f(rz)}))+(vnoise(q*9.0)-0.5)*0.06+(vnoise(q*23.0)-0.5)*0.025;if(hy<r.x)r=vec2(hy,13.0);
  float fu=sEll(q-vec3(${f(b.side ? 0 : -0.2)},0.22,${f(b.side ? 0.2 : 0.05)}),vec3(${f(rx * 0.62)},0.12,${f(rz * 0.6)}))+(vnoise(q*14.0)-0.5)*0.03;if(fu<r.x)r=vec2(fu,14.0);}`; }).join("\n");
// 坑道の木の枠（奥の壁ぞい）
const burrowBeds25 = () => burrowAt25().map(b => [b.x, b.z - 0.4]);
const TIMBER25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float b=min(sBox(q-vec3(-1.25,1.7,0.0),vec3(0.17,1.7,0.17)),sBox(q-vec3(1.25,1.7,0.0),vec3(0.17,1.7,0.17)));
  b=min(b,sBox(q-vec3(0.0,3.35,0.0),vec3(1.6,0.18,0.2)));b=min(b,sTap(q,vec3(-1.25,2.6,0.1),vec3(-0.6,3.25,0.1),0.08,0.08));b=min(b,sTap(q,vec3(1.25,2.6,0.1),vec3(0.6,3.25,0.1),0.08,0.08));b-=0.02;b+=(vnoise(q*vec3(3.0,14.0,3.0))-0.5)*0.03;if(b<r.x)r=vec2(b,12.0);}`; };
// ---- 侵略モードの戦地：草原の村（夜） ----
const VHOUSE25 = (x, z, w, d, h, rot, big, roofM = 41, wallM = 42) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), c = Math.cos(rot).toFixed(3), sn = Math.sin(rot).toFixed(3), W = (+w).toFixed(2), D = (+d).toFixed(2), Hh = (+h).toFixed(2), RH = (h * 0.75).toFixed(2), RD = (+d + 0.35).toFixed(2), RW = (+w + 0.35).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});q=vec3((${c})*q.x-(${sn})*q.z,q.y,(${sn})*q.x+(${c})*q.z);
  float bd=sBox(q-vec3(0.0,${(h / 2).toFixed(2)},0.0),vec3(${W},${(h / 2).toFixed(2)},${D}))-0.03;if(bd<r.x)r=vec2(bd,${wallM}.0);
  float pl=min(sBox(q-vec3(-${W},${(h / 2).toFixed(2)},${D}),vec3(0.12,${(h / 2).toFixed(2)},0.12)),sBox(q-vec3(${W},${(h / 2).toFixed(2)},${D}),vec3(0.12,${(h / 2).toFixed(2)},0.12)));pl=min(pl,sBox(q-vec3(0.0,${Hh},${D}),vec3(${W},0.1,0.1)));if(pl<r.x)r=vec2(pl,12.0);
  vec2 rq=vec2(abs(q.z),q.y-${Hh});vec2 nn=normalize(vec2(${RH},${RD}));float rf=max(max(dot(rq,nn)-${RH}*${RD}/length(vec2(${RH},${RD})),-rq.y),abs(q.x)-${RW});rf=max(rf,-(max(max(dot(rq,nn)-${RH}*${RD}/length(vec2(${RH},${RD}))+0.18,-rq.y-0.05),abs(q.x)-${RW}+0.15)));rf+=(vnoise(q*vec3(2.0,9.0,9.0))-0.5)*0.05;if(rf<r.x)r=vec2(rf*0.8,${roofM}.0);
  float dr=sBox(q-vec3(0.0,0.8,${D}),vec3(0.42,0.8,0.06));if(dr<r.x)r=vec2(dr,12.0);
  for(int i=0;i<2;i++){float sx=i==0?-1.0:1.0;float wn=sBox(q-vec3(sx*${(w * 0.55).toFixed(2)},${(h * 0.58).toFixed(2)},${D}),vec3(0.32,0.3,0.05));if(wn<r.x)r=vec2(wn,45.0);}
  ${big ? `float ch=sBox(q-vec3(${(w * 0.5).toFixed(2)},${(h + 1.4).toFixed(2)},-0.3),vec3(0.3,0.9,0.3));if(ch<r.x)r=vec2(ch,43.0);` : ""}}`; };
const VTREE25 = (x, z, s) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), S = (+s).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/${S};float tr=sTap(q,vec3(0.0),vec3(0.05,2.0,0.0),0.22,0.14);if(tr*${S}<r.x)r=vec2(tr*${S},12.0);
  float lf=min(sEll(q-vec3(0.0,2.6,0.0),vec3(1.4,1.2,1.4)),min(sEll(q-vec3(0.7,2.2,0.4),vec3(0.9,0.8,0.9)),sEll(q-vec3(-0.6,2.0,-0.3),vec3(0.9,0.8,0.9))));lf+=(vnoise(q*4.0)-0.5)*0.35+(vnoise(q*11.0)-0.5)*0.1;if(lf*${S}<r.x)r=vec2(lf*${S}*0.7,44.0);}`; };
const VPOST25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float st=sTap(q,vec3(0.0),vec3(0.0,2.1,0.0),0.09,0.07);if(st<r.x)r=vec2(st,12.0);float bw=max(abs(length(q.xz)-0.18)-0.05,abs(q.y-2.15)-0.1);if(bw<r.x)r=vec2(bw,18.0);
  vec3 fq=q-vec3(0.0,2.2,0.0);float fw=0.05*sin(tm*9.0+fq.y*5.0+${X});float fla=min(sEll(fq-vec3(fw,0.2,0.0),vec3(0.17,0.24,0.17)),sEll(fq-vec3(fw*1.8+0.03,0.5,0.0),vec3(0.09,0.22,0.09)));fla+=(vnoise(fq*10.0+vec3(0.0,-tm*4.0,0.0))-0.5)*0.08;if(fla<r.x)r=vec2(fla*0.8,17.0);}`; };
const VFENCE25 = (x0, z0, x1, z1) => { const f = v => (+v).toFixed(2);
  return ` {vec3 a=vec3(${f(x0)},0.0,${f(z0)}),b=vec3(${f(x1)},0.0,${f(z1)});vec3 ab=b-a;float t=clamp(dot(p-a,ab)/dot(ab,ab),0.0,1.0);vec3 c=a+ab*t;vec3 q=p-c;
  float rl=min(length(q-vec3(0.0,0.55,0.0))-0.06,length(q-vec3(0.0,0.95,0.0))-0.06);float n=length(ab);float k=floor(t*n/1.6+0.5)*1.6/n;vec3 pc=a+ab*clamp(k,0.0,1.0);float po=sTap(p,pc,pc+vec3(0.0,1.15,0.0),0.1,0.08);rl=min(rl,po);if(rl<r.x)r=vec2(rl,12.0);}`; };
const VPALI25 = () => ` {float px=p.x;float k=floor(px/0.62+0.5)*0.62;if(abs(k)>2.6){vec3 q=p-vec3(k,0.0,-12.3+0.25*sin(k*0.7));float lg=sTap(q,vec3(0.0),vec3(0.0,3.1+0.35*fract(sin(k*12.9)*43.7),0.0),0.27,0.05);lg+=(vnoise(q*vec3(9.0,2.0,9.0))-0.5)*0.04;if(lg<r.x)r=vec2(lg*0.85,12.0);}
  vec3 g=p-vec3(0.0,0.0,-12.3);float gt=min(sBox(g-vec3(-2.4,2.3,0.0),vec3(0.28,2.3,0.28)),sBox(g-vec3(2.4,2.3,0.0),vec3(0.28,2.3,0.28)));gt=min(gt,sBox(g-vec3(0.0,4.4,0.0),vec3(2.9,0.25,0.3)));if(gt<r.x)r=vec2(gt,12.0);
  float dk=sBox(g-vec3(0.0,0.0,-2.0),vec3(30.0,0.6,1.6));if(dk<r.x)r=vec2(dk,26.0);}`;
const VWELL25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float wl=max(abs(length(q.xz)-0.95)-0.22,q.y-0.85);wl+=(vnoise(q*8.0)-0.5)*0.06;if(wl<r.x)r=vec2(wl,43.0);float wa=max(length(q.xz)-0.75,q.y-0.6);if(wa<r.x)r=vec2(wa,26.0);
  float pp=min(sBox(q-vec3(-1.0,1.3,0.0),vec3(0.08,1.3,0.08)),sBox(q-vec3(1.0,1.3,0.0),vec3(0.08,1.3,0.08)));if(pp<r.x)r=vec2(pp,12.0);
  vec2 rq=vec2(abs(q.z),q.y-2.5);float rf=max(max(dot(rq,normalize(vec2(0.7,1.2)))-0.6,-rq.y),abs(q.x)-1.35);if(rf<r.x)r=vec2(rf,41.0);}`; };
const VHAY25 = (x, z, s) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), S = (+s).toFixed(2);
  return ` {vec3 q=(p-vec3(${X},0.0,${Z}))/${S};float hy=sEll(q-vec3(0.0,0.5,0.0),vec3(1.0,1.0,1.0))+(vnoise(q*7.0)-0.5)*0.12;hy=max(hy,-q.y);if(hy*${S}<r.x)r=vec2(hy*${S}*0.85,13.0);}`; };
const VFIELD25 = (x, z, w, d) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), W = (+w).toFixed(2), D = (+d).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float bx=sBox(q-vec3(0.0,0.0,0.0),vec3(${W},0.6,${D}));if(bx<1.0){float rw=abs(fract(q.z*1.1)-0.5)/1.1-0.17;float cr=max(max(rw,q.y-0.42-0.12*vnoise(q*6.0)),bx);cr+=(vnoise(q*vec3(14.0,4.0,14.0))-0.5)*0.08;if(cr<r.x)r=vec2(cr*0.8,46.0);}}`; };
const VTOWER25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float lg=1e3;for(int i=0;i<4;i++){vec2 c=vec2(i<2?-0.9:0.9,mod(float(i),2.0)<0.5?-0.9:0.9);lg=min(lg,sTap(q,vec3(c.x,0.0,c.y),vec3(c.x*0.75,4.6,c.y*0.75),0.13,0.11));}
  lg=min(lg,sBox(q-vec3(0.0,4.6,0.0),vec3(1.15,0.12,1.15)));lg=min(lg,max(sBox(q-vec3(0.0,5.1,0.0),vec3(1.15,0.45,1.15)),-sBox(q-vec3(0.0,5.2,0.0),vec3(1.0,0.6,1.0))));if(lg<r.x)r=vec2(lg,12.0);
  vec2 rq=vec2(length(q.xz),q.y-5.9);float rf=max(dot(rq,normalize(vec2(1.0,1.1)))-0.95,-rq.y);if(rf<r.x)r=vec2(rf*0.8,46.0);}`; };
const VCART25 = (x, z, rot) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), c = Math.cos(rot).toFixed(3), sn = Math.sin(rot).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});q=vec3((${c})*q.x-(${sn})*q.z,q.y,(${sn})*q.x+(${c})*q.z);float bx=max(sBox(q-vec3(0.0,0.85,0.0),vec3(1.1,0.35,0.65)),-sBox(q-vec3(0.0,1.0,0.0),vec3(1.0,0.35,0.55)));
  for(int i=0;i<2;i++){float sz=i==0?-0.72:0.72;float wh=max(abs(length(q.xy-vec2(0.1,0.5))-0.45)-0.06,abs(q.z-sz)-0.06);bx=min(bx,wh);}bx=min(bx,sTap(q,vec3(1.1,0.7,0.0),vec3(2.6,0.35,0.0),0.05,0.05));if(bx<r.x)r=vec2(bx,12.0);
  float ld=sEll(q-vec3(0.0,1.15,0.0),vec3(0.85,0.3,0.45))+(vnoise(q*8.0)-0.5)*0.1;if(ld<r.x)r=vec2(ld,13.0);}`; };
const VCHEV25 = (x0, x1, z) => { const f = v => (+v).toFixed(2);
  return ` {vec3 q=p-vec3(0.0,0.0,(${f(z)}));float bx=clamp(q.x,(${f(x0)}),(${f(x1)}));float bm=length(vec2(q.x-bx,q.y-0.75))-0.17;bm=max(length(vec3(q.x-bx,q.y-0.75,q.z))-0.17,-1.0);
  float k=clamp(floor((q.x-(${f(x0)}))/1.25+0.5)*1.25+(${f(x0)}),(${f(x0)}),(${f(x1)}));vec3 c=q-vec3(k,0.0,0.0);
  float s1=sTap(c,vec3(0.25,0.0,-1.0),vec3(-0.15,2.1,1.35),0.15,0.01);float s2=sTap(c,vec3(-0.25,0.0,1.0),vec3(0.2,1.9,-1.0),0.14,0.02);float s3=sTap(c,vec3(0.6,0.75,0.0),vec3(0.75,1.0,1.9),0.1,0.01);s1=min(s1,s3);
  float st=min(bm,min(s1,s2));st+=(vnoise(q*vec3(3.0,9.0,9.0))-0.5)*0.03;if(st<r.x)r=vec2(st*0.85,12.0);}`; };
const VSTUMP25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float st=max(length(q.xz)-0.45-0.05*sin(atan(q.z,q.x)*7.0),q.y-0.45);if(st<r.x)r=vec2(st,12.0);}`; };
const VRING25 = (bk) => ` {vec2 c=vec2(0.0,-5.0);vec2 R=vec2(17.5,7.6);vec2 d=(p.xz-c)/R;float a=atan(d.y,d.x);float N=150.0;float ai=(floor(a/6.2832*N+0.5))/N*6.2832;
  vec2 lc=c+vec2(cos(ai),sin(ai))*R;float gap=step(abs(ai-1.5708),0.14);
  if(gap<0.5){vec3 q=p-vec3(lc.x,0.0,lc.y);float hh=3.0+0.4*fract(sin(ai*91.7)*437.5);float lg=min(sTap(q,vec3(0.0),vec3(0.0,hh-0.55,0.0),0.34,0.31),sTap(q,vec3(0.0,hh-0.56,0.0),vec3(0.0,hh,0.0),0.31,0.02));lg+=0.012*sin(atan(q.z,q.x)*9.0);lg+=(vnoise(q*vec3(9.0,2.0,9.0))-0.5)*0.04;if(lg<r.x)r=vec2(lg*0.8,12.0);}
${bk ? `  vec3 g=p-vec3(0.0,0.0,2.6);float gt=1e3;for(int i=0;i<2;i++){float sx=i==0?-1.0:1.0;vec3 t=g-vec3(sx*3.0,0.0,0.0);
   gt=min(gt,sTap(t,vec3(-1.05*sx,0.0,-1.05),vec3(-0.95*sx,2.2,-0.95),0.17,0.15));gt=min(gt,sTap(t,vec3(1.05*sx,0.0,-1.05),vec3(1.0*sx,1.3,-1.0),0.17,0.16));gt=min(gt,sTap(t,vec3(-1.05*sx,0.0,1.05),vec3(-1.0*sx,0.8,1.0),0.17,0.16));
   gt=min(gt,sTap(t,vec3(1.05*sx,0.15,1.2),vec3(2.6*sx,0.2,4.2),0.16,0.14));gt=min(gt,sTap(t,vec3(-0.4*sx,0.15,1.3),vec3(-1.2*sx,0.18,4.6),0.15,0.13));
   vec3 pq=t-vec3(0.3*sx,0.45,2.6);float ca=0.38,cb=0.25*sx;pq=vec3(pq.x,cos(ca)*pq.y-sin(ca)*pq.z,sin(ca)*pq.y+cos(ca)*pq.z);pq=vec3(cos(cb)*pq.x-sin(cb)*pq.z,pq.y,sin(cb)*pq.x+cos(cb)*pq.z);
   gt=min(gt,sBox(pq,vec3(1.35,0.12,1.35)));gt=min(gt,max(sBox(pq-vec3(0.0,0.4,0.0),vec3(1.35,0.35,1.35)),-sBox(pq-vec3(0.0,0.55,0.0),vec3(1.2,0.6,1.2))));}
  vec3 dq=g-vec3(-1.3,0.09,1.9);float ra=0.5;dq=vec3(cos(ra)*dq.x-sin(ra)*dq.z,dq.y,sin(ra)*dq.x+cos(ra)*dq.z);float dr=sBox(dq,vec3(1.0,0.09,1.6));dr=min(dr,sBox(dq-vec3(0.0,0.12,-0.7),vec3(1.0,0.06,0.12)));dr=min(dr,sBox(dq-vec3(0.0,0.12,0.8),vec3(1.0,0.06,0.12)));
  vec3 eq=g-vec3(1.6,0.25,1.2);float rb=-0.6,rc=0.28;eq=vec3(cos(rb)*eq.x-sin(rb)*eq.z,eq.y,sin(rb)*eq.x+cos(rb)*eq.z);eq=vec3(eq.x,cos(rc)*eq.y-sin(rc)*eq.z,sin(rc)*eq.y+cos(rc)*eq.z);dr=min(dr,sBox(eq,vec3(1.0,0.09,1.6)));
  dr=min(dr,sTap(g,vec3(-3.2,0.25,0.6),vec3(2.4,0.3,2.2),0.24,0.22));dr+=abs(fract(dq.x*2.2)-0.5)*0.02;gt=min(gt,dr);if(gt<r.x)r=vec2(gt,12.0);
  for(int i=0;i<2;i++){float sx=i==0?-1.0:1.0;vec3 t=g-vec3(sx*3.8,0.0,1.6);float bw=max(abs(length(t.xz)-0.3)-0.07,abs(t.y-0.12)-0.12);if(bw<r.x)r=vec2(bw,18.0);
   vec3 fq=t;float fw=0.06*sin(tm*9.0+sx*3.0+fq.y*5.0);float fla=min(sEll(fq-vec3(fw,0.28,0.0),vec3(0.34,0.36,0.3)),sEll(fq-vec3(fw*1.8+0.05,0.7,0.02),vec3(0.16,0.34,0.16)));fla=min(fla,sEll(fq-vec3(0.35+fw,0.25,0.2),vec3(0.18,0.24,0.16)));fla+=(vnoise(fq*9.0+vec3(0.0,-tm*4.0,sx))-0.5)*0.1;if(fla<r.x)r=vec2(fla*0.8,17.0);}
` : `  vec3 g=p-vec3(0.0,0.0,2.6);float gt=1e3;for(int i=0;i<2;i++){float sx=i==0?-1.0:1.0;vec3 t=g-vec3(sx*3.0,0.0,0.0);
   for(int k=0;k<4;k++){vec2 o=vec2(k<2?-1.05:1.05,mod(float(k),2.0)<0.5?-1.05:1.05);gt=min(gt,sTap(t,vec3(o.x,0.0,o.y),vec3(o.x*0.85,4.4,o.y*0.85),0.17,0.14));}
   gt=min(gt,sBox(t-vec3(0.0,4.4,0.0),vec3(1.35,0.12,1.35)));gt=min(gt,max(sBox(t-vec3(0.0,4.8,0.0),vec3(1.35,0.35,1.35)),-sBox(t-vec3(0.0,4.95,0.0),vec3(1.2,0.6,1.2))));}
  gt=min(gt,sBox(g-vec3(0.0,4.0,0.0),vec3(3.2,0.22,0.25)));
  vec3 dq=g-vec3(0.0,0.0,0.0);float dr=sBox(dq-vec3(-1.05,1.6,0.0),vec3(1.0,1.6,0.14));dr=min(dr,sBox(dq-vec3(1.05,1.6,0.0),vec3(1.0,1.6,0.14)));
  float pl=abs(fract(dq.x*2.2)-0.5)*0.03;dr+=pl;dr=min(dr,sBox(dq-vec3(0.0,0.9,0.18),vec3(2.0,0.12,0.06)));dr=min(dr,sBox(dq-vec3(0.0,2.4,0.18),vec3(2.0,0.12,0.06)));gt=min(gt,dr);if(gt<r.x)r=vec2(gt,12.0);
  for(int i=0;i<2;i++){float sx=i==0?-1.0:1.0;vec3 t=g-vec3(sx*3.0+sx*0.8,0.0,-0.8);float bw=max(abs(length(t.xz)-0.3)-0.07,abs(t.y-4.75)-0.14);if(bw<r.x)r=vec2(bw,18.0);float st=sTap(t,vec3(0.0,4.5,0.0),vec3(0.0,4.65,0.0),0.08,0.08);if(st<r.x)r=vec2(st,18.0);
   vec3 fq=t-vec3(0.0,4.75,0.0);float fw=0.06*sin(tm*9.0+sx*3.0+fq.y*5.0);float fla=min(sEll(fq-vec3(fw,0.28,0.0),vec3(0.24,0.32,0.24)),sEll(fq-vec3(fw*1.8+0.05,0.68,0.02),vec3(0.13,0.3,0.13)));fla=min(fla,sEll(fq-vec3(-0.08+fw,0.5,-0.06),vec3(0.1,0.22,0.1)));fla+=(vnoise(fq*9.0+vec3(0.0,-tm*4.0,sx))-0.5)*0.1;if(fla<r.x)r=vec2(fla*0.8,17.0);}
`}
}`;
const VCHAPEL25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return VHOUSE25(x, z, 2.0, 2.6, 3.0, 1.5708, 0, 41) + ` {vec3 q=p-vec3(${X},0.0,${Z}+2.4);float tw=sBox(q-vec3(0.0,2.9,0.0),vec3(0.95,2.9,0.95))-0.02;if(tw<r.x)r=vec2(tw,42.0);
  float bl=sBox(q-vec3(0.0,4.6,0.0),vec3(1.0,0.55,1.0));bl=max(bl,-sBox(q-vec3(0.0,4.6,0.0),vec3(0.62,0.42,1.2)));bl=max(bl,-sBox(q-vec3(0.0,4.6,0.0),vec3(1.2,0.42,0.62)));if(bl<r.x)r=vec2(bl,12.0);
  vec2 rq=vec2(max(abs(q.x),abs(q.z)),q.y-5.8);float sp=max(dot(rq,normalize(vec2(2.6,1.0)))-1.0,-rq.y);if(sp<r.x)r=vec2(sp*0.8,41.0);
  float bel=sEll(q-vec3(0.0,4.55,0.0),vec3(0.3,0.33,0.3));if(bel<r.x)r=vec2(bel,28.0);float dr=sBox(q-vec3(0.0,1.0,0.95),vec3(0.5,1.0,0.06));if(dr<r.x)r=vec2(dr,12.0);}`; };
const VLINE25 = (x0, z0, x1, z1) => { const f = v => (+v).toFixed(2);
  return ` {vec3 a=vec3(${f(x0)},2.0,${f(z0)}),b=vec3(${f(x1)},2.0,${f(z1)});vec3 ab=b-a;float po=min(sTap(p,vec3(a.x,0.0,a.z),a+vec3(0.0,0.2,0.0),0.08,0.07),sTap(p,vec3(b.x,0.0,b.z),b+vec3(0.0,0.2,0.0),0.08,0.07));if(po<r.x)r=vec2(po,12.0);
  float t=clamp(dot(p-a,ab)/dot(ab,ab),0.0,1.0);vec3 c=a+ab*t-vec3(0.0,0.25*sin(t*3.1416),0.0);float ln=length(p-c)-0.025;if(ln<r.x)r=vec2(ln,12.0);
  float L=length(ab);float k=floor(t*L/1.0)+0.5;float tk=clamp(k/L,0.08,0.92);vec3 cc=a+ab*tk-vec3(0.0,0.25*sin(tk*3.1416)+0.38,0.0);vec3 q=p-cc;vec3 dir=normalize(ab);float u=dot(q,dir);vec3 qq=vec3(u,q.y,dot(q,vec3(-dir.z,0.0,dir.x)));
  float cl=sBox(qq,vec3(0.32,0.36,0.03))+0.02*sin(qq.x*9.0+qq.y*4.0);if(cl<r.x)r=vec2(cl*0.8,mod(k,2.0)<1.0?42.0:13.0);}`; };
const VWOOD25 = (x, z, rot) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), c = Math.cos(rot).toFixed(3), sn = Math.sin(rot).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});q=vec3((${c})*q.x-(${sn})*q.z,q.y,(${sn})*q.x+(${c})*q.z);float wd=1e3;for(int i=0;i<3;i++){float fy=float(i);for(int j=0;j<4;j++){float fx=float(j)-1.5+mod(fy,2.0)*0.5;if(fx>1.6)continue;
  vec3 o=vec3(fx*0.42,0.2+fy*0.36,0.0);float lg=max(length((q-o).xy)-0.19,abs(q.z)-0.8);wd=min(wd,lg);}}if(wd<r.x)r=vec2(wd,12.0);}`; };
const VBARREL25 = (x, z) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});float br=max(length(q.xz)-0.42-0.06*sin(clamp(q.y/1.0,0.0,1.0)*3.1416),abs(q.y-0.5)-0.5);if(br<r.x)r=vec2(br,12.0);float bd=max(abs(length(q.xz)-0.46)-0.025,abs(abs(q.y-0.5)-0.3)-0.05);if(bd<r.x)r=vec2(bd,18.0);}`; };
const VCRATE25 = (x, z, s) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), S = (+s).toFixed(2);
  return ` {vec3 q=p-vec3(${X},${S},${Z});float cr=sBox(q,vec3(${S}))-0.03;if(cr<r.x)r=vec2(cr,22.0);}`; };
const VGARDEN25 = (x, z, w, d, rot) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), W = (+w).toFixed(2), D = (+d).toFixed(2), c = Math.cos(rot).toFixed(3), sn = Math.sin(rot).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});q=vec3((${c})*q.x-(${sn})*q.z,q.y,(${sn})*q.x+(${c})*q.z);float bx=sBox(q,vec3(${W},1.0,${D}));if(bx<0.8){float rw=abs(fract(q.z*1.4)-0.5)/1.4-0.12;float cp=max(rw,bx);cp=max(cp,q.y-0.28-0.25*vnoise(q*7.0));cp+=(vnoise(q*12.0)-0.5)*0.08;if(cp<r.x)r=vec2(cp*0.8,44.0);}
  vec2 e=abs(q.xz)-vec2(${W}+0.3,${D}+0.3);float fe=max(max(e.x,e.y),-max(e.x+0.08,e.y+0.08));fe=max(fe,abs(q.y-0.45)-0.45);float pk=abs(fract(dot(q.xz,vec2(1.0))*1.2)-0.5);fe=max(fe,min(q.y-0.35,pk-0.32));if(fe<r.x)r=vec2(fe,12.0);}`; };
const VBOARD25 = (x, z, rot) => { const X = (+x).toFixed(2), Z = (+z).toFixed(2), c = Math.cos(rot).toFixed(3), sn = Math.sin(rot).toFixed(3);
  return ` {vec3 q=p-vec3(${X},0.0,${Z});q=vec3((${c})*q.x-(${sn})*q.z,q.y,(${sn})*q.x+(${c})*q.z);float bd=min(sBox(q-vec3(-0.75,0.9,0.0),vec3(0.07,0.9,0.07)),sBox(q-vec3(0.75,0.9,0.0),vec3(0.07,0.9,0.07)));bd=min(bd,sBox(q-vec3(0.0,1.35,0.0),vec3(0.85,0.45,0.05)));
  vec2 rq=vec2(abs(q.z),q.y-1.9);float rf=max(max(dot(rq,normalize(vec2(0.35,0.5)))-0.25,-rq.y),abs(q.x)-1.0);bd=min(bd,rf);if(bd<r.x)r=vec2(bd,12.0);float pp=sBox(q-vec3(0.1*sin(q.x*5.0),1.35,0.07),vec3(0.6,0.3,0.01));if(pp<r.x)r=vec2(pp,42.0);}`; };
const VDEBRIS25 = () => ` {float ar=1e3;for(int i=0;i<9;i++){float fi=float(i);vec2 c=vec2(-7.0+fi*1.75+1.2*sin(fi*2.3),4.6+2.6*fract(sin(fi*7.13)*91.7));vec3 q=p-vec3(c.x,0.0,c.y);vec3 d=normalize(vec3(0.25*sin(fi*3.1),1.0,-0.55));float s1=sTap(q,vec3(0.0),d*1.05,0.03,0.03);ar=min(ar,s1);
   float fe=sBox(q-d*0.95,vec3(0.02,0.1,0.07));if(fe<r.x)r=vec2(fe,42.0);}if(ar<r.x)r=vec2(ar,12.0);
  float rk=1e3;for(int i=0;i<7;i++){float fi=float(i);vec2 c=vec2(-10.0+fi*3.4+1.5*sin(fi*5.1),5.0+3.5*fract(sin(fi*3.7)*51.3));rk=min(rk,sEll(p-vec3(c.x,0.05,c.y),vec3(0.35+0.2*fract(fi*0.71),0.22,0.3)));}rk+=(vnoise(p*7.0)-0.5)*0.08;if(rk<r.x)r=vec2(rk*0.85,43.0);
  vec3 w=p-vec3(-5.6,0.12,6.4);w=vec3(w.x,w.z,-w.y);float wh=max(abs(length(w.xy)-0.75)-0.07,abs(w.z)-0.07);wh=max(wh,-(dot(normalize(w.xy),vec2(0.6,0.8))-0.6));float sk=1e3;for(int k=0;k<5;k++){float a=float(k)*0.9;vec2 dd=vec2(cos(a),sin(a));sk=min(sk,max(abs(dot(w.xy,vec2(-dd.y,dd.x)))-0.04,max(abs(w.z)-0.05,max(dot(w.xy,dd)-0.75,-dot(w.xy,dd)))));}wh=min(wh,sk);if(wh<r.x)r=vec2(wh,12.0);}`;
const VWALK25 = () => ` {float ax=abs(p.x);if(ax>4.3&&ax<12.8){float zc=-5.0+7.6*sqrt(max(0.0,1.0-(p.x/17.5)*(p.x/17.5)))-0.75;vec3 q=vec3(p.x,p.y,p.z-zc);
  float wk=sBox(vec3(0.0,q.y-2.75,q.z),vec3(1.0,0.09,0.55));wk=max(wk,max(4.3-ax,ax-12.8));float k=floor(p.x/1.7+0.5)*1.7;
  float po=min(sBox(vec3(p.x-k,q.y-1.37,q.z+0.45),vec3(0.1,1.37,0.1)),sBox(vec3(p.x-k,q.y-1.37,q.z-0.45),vec3(0.1,1.37,0.1)));po=max(po,max(4.2-ax,ax-12.9));wk=min(wk,po);
  float lad=max(sBox(vec3(ax-4.7,q.y-1.15,q.z+1.0),vec3(0.35,1.2,0.06)),-sBox(vec3(ax-4.7,mod(q.y,0.45)-0.22,q.z+1.0),vec3(0.27,0.17,0.2)));wk=min(wk,lad);
  wk+=abs(fract(p.x*2.4)-0.5)*0.02;if(wk<r.x)r=vec2(wk,12.0);}}`;
const VK25 = 1.3, VLT25 = (x, y, z) => [x * VK25, y * VK25, (z - 2.6) * VK25 + 2.0].map(v => v.toFixed(2)).join(",");
// 横向きの戦場：村をまわして、門が左を向くように置く（世界 → 村の中の座標：x=z/K, z=2.6+(GX-x)/K）
const VSK25 = 1.15, VSGX25 = 7.5, VLTS25 = (x, y, z) => [VSGX25 - (z - 2.6) * VSK25, y * VSK25, x * VSK25].map(v => v.toFixed(2)).join(",");
const VILLAGE25 = (bk, side) => (side ? " {vec3 pW=p;p=vec3(p.z/" + VSK25.toFixed(2) + ",p.y/" + VSK25.toFixed(2) + ",2.6+(" + VSGX25.toFixed(2) + "-p.x)/" + VSK25.toFixed(2) + ");r.x/=" + VSK25.toFixed(2) + ";\n"
  : " {vec3 pW=p;p=(p-vec3(0.0,0.0,2.0))/" + VK25.toFixed(2) + "+vec3(0.0,0.0,2.6);r.x/=" + VK25.toFixed(2) + ";\n") + [
  VHOUSE25(-9.2, -2.6, 1.7, 1.5, 2.3, 1.15, 0, 46), VHOUSE25(-12.2, -8.6, 1.9, 1.5, 2.4, 0.55, 0, 46), VHOUSE25(-5.6, -10.6, 1.6, 1.4, 2.2, 0.12, 0, 46),
  VCHAPEL25(4.2, -11.4), VHOUSE25(10.6, -8.4, 1.9, 1.6, 2.5, -0.6), VHOUSE25(10.8, -2.4, 1.6, 1.4, 2.2, -1.2, 0, 46),
  VWELL25(0.4, -5.6), VLINE25(-12.6, -4.6, -9.6, -6.4), VWOOD25(13.4, -5.0, 1.2), VBARREL25(7.4, -5.6), VBARREL25(8.2, -5.0), VCRATE25(7.6, -4.2, 0.4),
  VGARDEN25(-14.0, -3.4, 1.4, 1.0, 1.15), VBOARD25(-3.2, -2.2, 0.3), VHAY25(13.0, 0.2, 0.9), VCART25(4.6, -2.2, -0.4),
  VPOST25(-2.2, -0.4), VPOST25(2.4, -0.6), VTOWER25(-10.0, -12.6),
  VTREE25(-19.6, 6.0, 1.3), VTREE25(19.4, 7.0, 1.3), VTREE25(-20.5, -6.0, 1.4), VTREE25(20.6, -5.2, 1.4), VTREE25(-17.0, 11.0, 1.1), VTREE25(16.5, 11.5, 1.1),
  VCHEV25(-13.5, -5.0, 4.4), VCHEV25(5.0, 13.5, 4.4), VDEBRIS25(),
  VWALK25(), VRING25(bk)].join("\n") + "\n p=pW;r.x*=" + (side ? VSK25 : VK25).toFixed(2) + ";}";
const HAI25 = (() => {
  const L = r => ROOMS24[r].props.split("\n");
  const T = L("train"), M = L("mine"), S = L("sleep");
  const G = { train: [-9, -2], trainC: [0, -1.5], mine: [8, 0], sleep: [-4, 5.3], crate: [-2, -1.5] };   // まとまりごとのずらし（洞窟の単位）
  const MODS = [
    { id: "stake", name: "木人（打ちこみ台）", g: "train", txt: T.slice(1, 4).join("\n"), foot: [[2.54, -4.43, 0.7]] },
    { id: "rocks", name: "岩の山", g: "train", txt: T[4], foot: [[6.8, -3.9, 1.0]] },
    { id: "ring", name: "訓練の円（石の輪）", g: "train", txt: T[5], foot: [] },
    { id: "dojo", name: "訓練場（部屋の真ん中）", g: "none", txt: DOJO25(0, -0.5), light: "LIGHT(0.0,3.6,0.8,1.0,0.75,0.45,4.0)", foot: [[-3.9, -0.5, 0.7], [3.9, -0.5, 0.7], [0, 3.4, 0.7], [5.3, -5.9, 2.4]], ringAt: [0, -0.5] },
    { id: "pit1", name: "たき火（訓練所）", g: "train", txt: "FIREPIT(0.0,-2.45)", light: "LIGHT(0.0,0.75,-2.45,1.0,0.55,0.22,4.2)", foot: [[0, -2.45, 0.8]] },
    { id: "ore", name: "壁の鉱脈（3か所）", g: "none", txt: VEIN25(3.8, -10.6) + VEIN25(7.6, -10.6) + VEIN25(15.6, -7.6), foot: [[3.8, -9.8, 1.4], [7.6, -9.8, 1.4], [14.9, -7.0, 1.4]], vein: [[3.8, -10.6], [7.6, -10.6], [15.6, -7.6]] },
    { id: "rail", name: "線路とトロッコ", g: "mine", txt: M.slice(4, 9).join("\n"), foot: [[0, -0.4, 0.9], [0, -3.5, 0.6], [0, 1.5, 0.6]] },
    { id: "pebble", name: "鉱石のかけら", g: "mine", txt: M[9], foot: [] },
    { id: "pick", name: "つるはし立て", g: "mine", txt: M[10], foot: [[-2.25, -4.9, 0.5]] },
    { id: "lamp", name: "ランタンの柱", g: "mine", txt: M.slice(11, 13).join("\n"), light: "LIGHT(-0.85,1.22,0.9,1.0,0.66,0.32,3.0)", foot: [[-1.2, 0.9, 0.5]] },
    { id: "bed", name: "寝室（板壁・ベッド4つ）", g: "sleep", txt: BEDROOM25(), light: "LIGHT(-1.6,1.3,-3.85,1.0,0.68,0.36,2.8) LIGHT(1.6,1.3,-3.85,1.0,0.68,0.36,2.8)",
      foot: [[-4.3, -3.4, 1.6], [-1.45, -3.4, 1.6], [1.45, -3.4, 1.6], [4.3, -3.4, 1.6], [-4.3, -0.5, 1.6], [-1.45, -0.6, 1.4], [1.45, -0.6, 1.4], [4.3, -0.5, 1.6], [-5.6, 1.4, 0.8], [5.6, 1.4, 0.8], [-2.4, 1.6, 0.9], [2.4, 1.6, 0.9], [-4.0, 1.6, 0.9], [4.0, 1.6, 0.9], [-5.6, -1.5, 0.9], [5.6, -1.5, 0.9]],
      beds: [[-3.4, -3.3], [-0.2, -3.3], [3.0, -3.3], [-3.4, -0.45]] },
    { id: "pot", name: "炉と鍋（寝室のすみ）", g: "sleep", txt: "FIREPIT(3.2,-0.5)\n" + S.slice(5, 9).join("\n").split("vec3(0.0,0.0,-0.9)").join("vec3(3.2,0.0,-0.5)"), light: "LIGHT(3.2,0.6,-0.5,1.0,0.55,0.22,3.6)", foot: [[3.2, -0.5, 0.9]] },
    { id: "crate", name: "木箱とランタン", g: "crate", txt: "CRATES", light: "LANTERNL", foot: [[-1.8, -4.2, 0.8], [-3.2, 3.55, 0.6]] },
    { id: "gate", name: "入口の門（奥の壁）", g: "none", txt: GATE25(0, -9.4, 0), light: "LIGHT(0.0,2.4,-8.4,1.0,0.6,0.3,2.2)", foot: [[0, -9.2, 1.8]] },
    { id: "gate2", name: "出口の門（右の壁）", g: "none", txt: GATE25(18.4, 0, 1), light: "LIGHT(17.2,2.4,0.0,1.0,0.6,0.3,2.0)", foot: [[18.0, 0, 1.6]] },
    { id: "nest", name: "巣（たまご）", g: "none", txt: NEST25(0, -2.0, 1.9, 3) + NEST25(-11.0, 5.8, 1.25, 2) + NEST25(4.2, 4.2, 1.25, 3), light: "LIGHT(0.0,1.8,-2.0,1.0,0.72,0.42,4.0)", foot: [[0, -2.0, 2.6], [-11.0, 5.8, 1.8], [4.2, 4.2, 1.8]] },
    { id: "nestS", name: "巣（たまご・端よせ）", g: "none", txt: NEST25(-9.5, -3.0, 1.7, 3) + NEST25(-11.0, 5.8, 1.25, 2) + NEST25(4.2, 4.2, 1.25, 3), light: "LIGHT(-9.5,1.8,-3.0,1.0,0.72,0.42,4.0)", foot: [[-9.5, -3.0, 2.4], [-11.0, 5.8, 1.8], [4.2, 4.2, 1.8]] },
    { id: "nestL", name: "巣（左よせ）", g: "none", txt: NEST25(-9.5, -3.0, 1.7, 3) + NEST25(-11.0, 5.8, 1.25, 2) + NEST25(-4.6, 5.6, 1.25, 3), light: "LIGHT(-9.5,1.8,-3.0,1.0,0.72,0.42,4.0)", foot: [[-9.5, -3.0, 2.4], [-11.0, 5.8, 1.8], [-4.6, 5.6, 1.8]] },
    { id: "nestR", name: "巣（右よせ）", g: "none", txt: NEST25(7.0, -2.8, 1.7, 3) + NEST25(12.2, 5.0, 1.25, 2) + NEST25(5.2, 5.8, 1.25, 3), light: "LIGHT(7.0,1.8,-2.8,1.0,0.72,0.42,4.0)", foot: [[7.0, -2.8, 2.4], [12.2, 5.0, 1.8], [5.2, 5.8, 1.8]] },
    { id: "ladder", name: "見張りのはしごと足場", g: "none", txt: LADDER25(12.9, 5.0, 1), light: "LIGHT(15.2,6.0,5.0,0.75,0.85,1.0,3.6)", foot: [[13.1, 5.0, 1.5], [15.4, 5.0, 2.0]] },
    { id: "watch2", name: "地図の机とたる・遠めがね", g: "none", txt: WATCH25(), light: "LIGHT(11.0,1.4,3.2,1.0,0.7,0.35,2.6)", foot: [[11.0, 3.6, 1.4], [9.7, 4.6, 0.5], [10.9, 7.3, 1.0], [13.0, 2.4, 0.7]] },
    { id: "barr", name: "とげのバリケード", g: "none", txt: BARR25(-4.4, -5.0) + BARR25(4.4, -5.0) + BARR25(-10.6, -3.4) + BARR25(10.6, -3.4), foot: [-7.2, -4.4, -1.6, 1.6, 4.4, 7.2, -13.4, -10.6, -7.8, 7.8, 10.6, 13.4].map((x, k) => [x, k < 6 ? -5.0 : -3.4, 1.2]) },
    { id: "throneB", name: "玉座の間（戦い・横向き）", g: "none", txt: THRONE25("B"), light: "LIGHT(9.4,2.1,-3.0,0.7,0.3,1.0,2.6) LIGHT(9.4,2.1,3.0,0.7,0.3,1.0,2.6) LIGHT(1.6,2.1,-3.0,0.7,0.3,1.0,2.2) LIGHT(1.6,2.1,3.0,0.7,0.3,1.0,2.2) LIGHT(12.0,4.2,0.0,0.75,0.35,1.0,3.0) LIGHT(4.5,2.0,0.0,1.0,0.55,0.3,2.0)",
      foot: [[12.3, 0, 5.8], [9.4, -3, 0.6], [9.4, 3, 0.6], [5.4, -3, 0.6], [5.4, 3, 0.6], [1.6, -3, 0.6], [1.6, 3, 0.6], [11.2, -7.0, 0.9], [11.2, 7.0, 0.9]] },
    { id: "throneD", name: "玉座の間（昼・手前の壇）", g: "none", txt: THRONE25("D"), light: "LIGHT(-3.0,2.1,3.4,0.7,0.3,1.0,2.6) LIGHT(3.0,2.1,3.4,0.7,0.3,1.0,2.6) LIGHT(-3.0,2.1,-0.6,0.7,0.3,1.0,2.2) LIGHT(3.0,2.1,-0.6,0.7,0.3,1.0,2.2) LIGHT(-3.0,2.1,-4.4,0.7,0.3,1.0,2.0) LIGHT(3.0,2.1,-4.4,0.7,0.3,1.0,2.0) LIGHT(0.0,3.0,6.0,0.75,0.35,1.0,2.6)",
      foot: [[0, 6.3, 5.8]] },
    { id: "gateW", name: "主の間の入口（左の壁）", g: "none", txt: GATE25(-18.2, 0, 2), light: "LIGHT(-16.8,2.4,0.0,1.0,0.6,0.3,2.2)", foot: [[-17.6, 0, 1.8]] },
    { id: "orebig", name: "大きな鉱脈（奥の壁）", g: "none", txt: VEINBIG25(8.6, -10.6, 3.6), light: "LIGHT(8.0,2.0,-8.0,0.35,0.7,1.0,2.2)", foot: [[8.6, -9.6, 3.2]], vein: [[6.4, -10.6], [8.6, -10.6], [10.8, -10.4]] },
    { id: "seam", name: "壁の鉱石の層", g: "none", txt: SEAMX25(), light: "LIGHT(6.0,2.2,-8.6,0.35,0.7,1.0,2.4)", foot: [[6.0, -9.6, 3.6]], vein: [[3.4, -10.6], [6.0, -10.6], [8.6, -10.6]] },
    { id: "orerockC", name: "結晶の鉱脈（部屋の真ん中）", g: "none", txt: OREROCK25(0, 1.2), light: "LIGHT(-0.6,3.4,3.7,0.75,0.6,1.0,3.0)", foot: [[0, 0.5, 3.4], [0, -2.4, 2.8], [-2.6, -1.2, 2.2], [2.6, -1.2, 2.2]], spots: [[-4.9, 2.6], [4.9, 2.6], [-4.2, 3.4], [4.2, 3.4], [-5.3, 1.7], [5.3, 1.7]], rockAt: [0, 0.5], rk: [0, 1.0, 3.5, 2.3] },
    { id: "orerock", name: "結晶の鉱脈（2Dと同じ形）", g: "none", txt: OREROCK25(8.0, -9.9), light: "LIGHT(7.4,3.6,-6.8,0.75,0.6,1.0,3.0)", foot: [[8.0, -8.4, 4.0]], spots: [[0.4, -7.4], [15.6, -7.4], [1.0, -6.4], [15.0, -6.4], [1.6, -8.2], [14.4, -8.2]], rockAt: [8.0, -9.0], rk: [8.0, -10.0, 3.6, 2.3] },
    { id: "burrow", name: "壁のほら穴の寝床（4つ）", g: "none", txt: BURROWS25TXT(), carve: 1, light: "LIGHT(0.0,1.2,-1.0,1.0,0.6,0.3,3.2)", foot: [], bedsF: 1 },
    { id: "oreT", name: "坑道の壁の鉱脈", g: "none", txt: VEIN25(3.6, -10.7) + VEIN25(7.8, -10.7) + VEIN25(15.2, -10.4), foot: [[3.6, -9.9, 1.4], [7.8, -9.9, 1.4], [15.2, -9.6, 1.4]], vein: [[3.6, -10.7], [7.8, -10.7], [15.2, -10.4]] },
    { id: "timber", name: "坑道の木の枠", g: "none", txt: TIMBER25(-3.6, -10.9) + TIMBER25(11.5, -10.9) + TIMBER25(-14.5, -10.5), foot: [[-4.85, -10.6, 0.5], [-2.35, -10.6, 0.5], [10.25, -10.6, 0.5], [12.75, -10.6, 0.5]] },
    { id: "moon", name: "縦穴の月あかりとがれき", g: "none", txt: ` {vec3 q=p-vec3(-6.0,0.0,-2.5);float rb=1e3;for(int i=0;i<9;i++){float fi=float(i);float a=fi*0.698+0.3;vec2 c=vec2(cos(a)*3.1,sin(a)*2.3)*(0.9+0.2*sin(fi*2.7));rb=min(rb,sEll(vec3(q.x-c.x,q.y-0.1,q.z-c.y),vec3(0.55+0.25*fract(fi*0.61),0.35+0.2*fract(fi*0.37),0.5)));}
  rb=min(rb,sEll(q-vec3(1.2,0.15,0.6),vec3(0.9,0.5,0.7)));rb+=(vnoise(q*7.0)-0.5)*0.12;if(rb<r.x)r=vec2(rb*0.85,10.0);}`, light: "LIGHT(-6.0,4.2,-2.5,0.4,0.65,1.0,45.0) LIGHT(-6.0,1.8,-2.5,0.4,0.6,1.0,6.0)", foot: [[-6.0, -2.5, 1.2], [-2.9, -2.5, 0.7], [-9.1, -2.5, 0.7]] },
    { id: "village", name: "草原の村（夜）", g: "none", txt: VILLAGE25(), outdoor: 1, light: `LIGHT(${VLT25(-3.8,5.6,1.8)},1.0,0.6,0.28,8.0) LIGHT(${VLT25(3.8,5.6,1.8)},1.0,0.6,0.28,8.0) LIGHT(${VLT25(-2.2,2.9,-0.4)},1.0,0.6,0.28,5.5) LIGHT(${VLT25(2.4,2.9,-0.6)},1.0,0.6,0.28,5.5) LIGHT(${VLT25(-10.0,6.2,-12.6)},1.0,0.55,0.25,4.5) LIGHT(${VLT25(0.4,3.0,-6.5)},1.0,0.7,0.35,4.0)`, foot: [] },
    { id: "villageB", name: "草原の村（門が壊れた後）", g: "none", txt: VILLAGE25(1), outdoor: 1, light: `LIGHT(${VLT25(-3.8,0.9,4.2)},1.0,0.6,0.28,8.0) LIGHT(${VLT25(3.8,0.9,4.2)},1.0,0.6,0.28,8.0) LIGHT(${VLT25(-2.2,2.9,-0.4)},1.0,0.6,0.28,5.5) LIGHT(${VLT25(2.4,2.9,-0.6)},1.0,0.6,0.28,5.5) LIGHT(${VLT25(-10.0,6.2,-12.6)},1.0,0.55,0.25,4.5) LIGHT(${VLT25(0.4,3.0,-6.5)},1.0,0.7,0.35,4.0)`, foot: [] },
    { id: "villageS", name: "草原の村・横（夜）", g: "none", txt: VILLAGE25(0, 1), outdoor: 2, light: `LIGHT(${VLTS25(-3.8,5.6,1.8)},1.0,0.6,0.28,8.0) LIGHT(${VLTS25(3.8,5.6,1.8)},1.0,0.6,0.28,8.0) LIGHT(${VLTS25(-2.2,2.9,-0.4)},1.0,0.6,0.28,5.5) LIGHT(${VLTS25(2.4,2.9,-0.6)},1.0,0.6,0.28,5.5) LIGHT(${VLTS25(-10.0,6.2,-12.6)},1.0,0.55,0.25,4.5) LIGHT(${VLTS25(0.4,3.0,-6.5)},1.0,0.7,0.35,4.0) LIGHT(-14.0,6.5,-2.0,0.42,0.52,0.78,38.0) LIGHT(-4.0,6.5,3.0,0.42,0.52,0.78,38.0) LIGHT(-9.0,6.5,8.0,0.42,0.52,0.78,30.0)`, foot: [] },
    { id: "villageSB", name: "草原の村・横（門が壊れた後）", g: "none", txt: VILLAGE25(1, 1), outdoor: 2, light: `LIGHT(${VLTS25(-3.8,0.9,4.2)},1.0,0.6,0.28,8.0) LIGHT(${VLTS25(3.8,0.9,4.2)},1.0,0.6,0.28,8.0) LIGHT(${VLTS25(-2.2,2.9,-0.4)},1.0,0.6,0.28,5.5) LIGHT(${VLTS25(2.4,2.9,-0.6)},1.0,0.6,0.28,5.5) LIGHT(${VLTS25(-10.0,6.2,-12.6)},1.0,0.55,0.25,4.5) LIGHT(${VLTS25(0.4,3.0,-6.5)},1.0,0.7,0.35,4.0) LIGHT(-14.0,6.5,-2.0,0.42,0.52,0.78,38.0) LIGHT(-4.0,6.5,3.0,0.42,0.52,0.78,38.0) LIGHT(-9.0,6.5,8.0,0.42,0.52,0.78,30.0)`, foot: [] },
    { id: "shOpen", shell: 1, shape: "open", foot: [] },
    { id: "shTunnel", shell: 1, shape: "tunnel", foot: [] }, { id: "shArena", shell: 1, shape: "arena", foot: [] }, { id: "shDen", shell: 1, shape: "den", foot: [] },
    { id: "shCavern", shell: 1, shape: "cavern", foot: [] }, { id: "shShaft", shell: 1, shape: "shaft", foot: [] }, { id: "shHall", shell: 1, shape: "hall", foot: [] }, { id: "shGate", shell: 1, shape: "gatehall", foot: [] }, { id: "shFort", shell: 1, shape: "fort", foot: [] },
    { id: "dummy", name: "わら人形", shell: 1, foot: [[-2.05 * 6.34, 0.55 * 5.76, 0.8]] },
    { id: "rack", name: "武器立て", shell: 1, foot: [[-1.35 * 6.34, -1.65 * 5.76, 0.8]] },
    { id: "torch", name: "壁の松明", shell: 1, foot: [[-14.6, 3.4, 1.1], [14.8, 2.4, 1.1]] },
    { id: "stal", name: "石筍と岩", shell: 1, foot: [] }];
  const off0 = m => m.g === "none" ? [0, 0] : G[m.g] || [0, 0];
  const off = m => { const o = off0(m); return m.sh ? [o[0] + m.sh[0], o[1] + m.sh[1]] : o; };
  // 2つ施設の部屋では「id@dx,dz」でまとまりごと動かす（重ならないように）
  const modsOf = on => { const L = []; Object.keys(on).forEach(k => { if (!on[k]) return; const [id, sh] = k.split("@"), i = MODS.findIndex(m => m.id === id); if (i < 0) return;
    L.push([i, sh ? Object.assign({}, MODS[i], { id: k, sh: sh.split(",").map(Number) }) : MODS[i]]); }); return L.sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  const shp = (m, [x, z]) => m.sh ? [x + m.sh[0], z + m.sh[1]] : [x, z];
  const wrap = (m) => { const [dx, dz] = off(m); return ` {vec3 P1=p;p=p-vec3(${dx.toFixed(2)},0.0,${dz.toFixed(2)});\n${m.txt}\n p=P1;}`; };
  const lightOf = m => { const [dx, dz] = off(m); if (m.light === "LANTERNL") return `LIGHT(${(-3.2 + dx).toFixed(2)},0.75,${(3.55 + dz).toFixed(2)},1.0,0.7,0.35,1.6)`;
    return m.light.replace(/LIGHT\(([^,]+),([^,]+),([^,]+),/, (q, x, y, z) => `LIGHT(${(+x + dx).toFixed(2)},${y},${(+z + dz).toFixed(2)},`); };
  // 選んだ施設から部屋を作る（名前は中身ごとに変える）
  function room(on){ const MS = modsOf(on), key = "c_" + MS.map(m => m.id.replace("@", "A").replace(/,/g, "_").replace(/-/g, "m").replace(/\./g, "p")).join("_");
    if (!ROOMS24[key]) { const ms = MS.filter(m => !m.shell);
      ROOMS24[key] = { props: "\n" + ms.map(wrap).join("\n"), lights: ms.filter(m => m.light).map(lightOf).join(" "), keepDummy: !!on.dummy, noRack: !on.rack, noTorch: !on.torch, noStal: !on.stal, noBeam: true, seam: on.seam ? [6.0, -10.5, 4.2] : null, stalAvoid: foots(on).filter(f => f[2] >= 1.2), shape: (MS.find(m => m.shape) || {}).shape, outdoor: (MS.find(m => m.outdoor) || {}).outdoor || 0, carve: MS.some(m => m.carve) ? BURROWCARVE25() : "" }; }
    return key; }
  // 施設の場所（ぶつからないように）
  function foots(on){ const F = []; { const S = shapeOf(on); if (S) (S.pil || []).forEach(([x, z, r]) => F.push([x * SW25[0], z * SW25[1], r * 6 + 0.3])); }
    modsOf(on).forEach(m => { if (!m.ringAt || m.id.split("@")[0] !== "dojo") return; const [dx, dz] = off(m), cx = m.ringAt[0] + dx, cz = m.ringAt[1] + dz; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; F.push([cx + Math.cos(a) * 5.1, cz + Math.sin(a) * 5.1, 0.55, 1]); } });   /* 闘技場の柵：上に立たない・すり抜けない */
    modsOf(on).forEach(m => { const [dx, dz] = off(m); m.foot.forEach(([x, z, r]) => F.push([x + dx, z + dz, r])); });
    if (on.rail) { const [dx, dz] = off(MODS.find(m => m.id === "rail")); for (let z = -6; z <= 2.2; z += 1) F.push([dx, z + dz, 0.6]); }
    if (on.ring) { const [dx, dz] = off(MODS.find(m => m.id === "ring")); }
    return F; }
  const BIP = k => ["goblin", "skeleton", "imp", "kobold", "orc", "golem", "human", "demon", "gobx", "lich", "noble"].includes(kitOf24(k));
  const footR = c => { const B = SPBOUND24[kitOf24(c.sp)]; return Math.max(0.45, B[1] * sclOf24(c) * 0.62); };
  const shapeOf = on => SHAPE25[(modsOf(on).find(m => m.shape) || {}).shape] || null;
  const floorIn = on => { const S = shapeOf(on); return S ? (x, z, r = 0.4) => shapeSd25(S, x / SW25[0], z / SW25[1]) < -(r + 0.9) / 6 : null; };
  let inCave = (x, z) => (x / 18.5) ** 2 + ((z - 0.3) / 10.2) ** 2 < 1 && z > -9.6;
  // 魔物の並べ方：list=[{sp,evo,n,act}]
  function place(on, list, seed = 1){
    let rnd = seed; const R = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    const F = foots(on), cast = [], taken = []; { const fl = floorIn(on); inCave = fl ? (x, z) => fl(x, z, 0.4) && z > -9.6 : (x, z) => (x / 18.5) ** 2 + ((z - 0.3) / 10.2) ** 2 < 1 && z > -9.6; }
    const free = (x, z, r) => inCave(x, z) && F.every(([fx, fz, fr]) => Math.hypot(x - fx, z - fz) > fr + r * 0.8) && taken.every(([tx, tz, tr]) => Math.hypot(x - tx, z - tz) > (tr + r) * 0.9);
    const MS = modsOf(on), ores = []; MS.forEach(m => { if (m.ore) { const [dx, dz] = off(m); m.ore.forEach(([x, z]) => ores.push([x + dx, z + dz])); } });
    const veins = []; MS.forEach(m => { if (m.vein) m.vein.forEach(v => veins.push(shp(m, v))); }); let vi = 0;
    let ring = null, boss = null; MS.forEach(m => { if (m.ringAt) { const [dx, dz] = off(m); ring = [m.ringAt[0] + dx, m.ringAt[1] + dz]; } }); if (!ring && on.ring) ring = [-9, -1.95];
    const spots = []; MS.forEach(m => { if (m.spots) { const ra = shp(m, m.rockAt), rk = m.rk && [...shp(m, m.rk), ...m.rk.slice(2)]; m.spots.forEach(s => spots.push([...shp(m, s), ra, rk])); } }); let si = 0;   // 鉱脈の岩の左右（横から叩く場所）
    const nests = []; MS.forEach(m => { if (/^nest/.test(m.id)) { const [dx, dz] = off(m); m.foot.forEach(([x, z, r]) => nests.push([x + dx, z + dz, r])); } }); let ni = 0; const perch = MS.some(m => m.id === "ladder") ? [[16.0, 5.0], [16.0, 4.1]] : []; let pi = 0;
    const beds = []; MS.forEach(m => { if (m.bedsF) burrowBeds25().forEach(b => beds.push(b)); if (m.beds) { const [dx, dz] = off(m); m.beds.forEach(([x, z]) => beds.push([x + dx, z + dz])); } });
    let oi = 0, bi = 0, k = 0, ti = 0;
    // 大きい子から置く
    const all = []; list.forEach(e => { for (let i = 0; i < e.n; i++) all.push({ sp: e.sp, evo: e.evo, act: e.act, id: e.id }); });   /* 名前つきで並べる（大きい順に並べかえると別の子の名前が出ていた） */
    all.sort((a, b) => footR(b) - footR(a));
    all.forEach(e => { const c = { sp: e.sp, evo: e.evo, id: e.id, mode: "idle", t: (k++) * 0.37, r: 0, lie: false }; const r = footR(c); const bip = BIP(e.sp);
      let pos = null;
      if (e.act === "mine" && bip && spots.length && si < spots.length) { const s = spots[si++]; c.mode = "mine"; c.look = [s[2][0], s[1]]; c.rk = s[3]; c.r = Math.atan2(s[2][0] - s[0], 0); pos = [s[0], s[1]]; }
      else if (e.act === "mine" && bip && veins.length && vi < veins.length * 2) { const v = veins[vi % veins.length], side = vi >= veins.length ? -1 : 1; vi++;
        const a = Math.atan2(-v[0], 0.3 - v[1]), nx = Math.sin(a), nz = Math.cos(a), d = 1.25 + r * 0.6, px = v[0] + nx * d + nz * side * 0.75, pz = v[1] + nz * d - nx * side * 0.75;
        c.mode = "mine"; c.r = Math.atan2(v[0] - px, v[1] - pz); c.look = v; pos = [px, pz]; }
      else if (e.act === "mine" && bip && ores.length && oi < ores.length * 2) { const o = ores[oi % ores.length], side = oi >= ores.length ? -1 : 1; oi++;
        const rr = Math.atan2(-(o[0]), -(o[1] - 0.0)) * 0 + (side > 0 ? 0.6 : -2.5); const ps = placeMine24([o[0], 0, o[1]], rr); c.mode = "mine"; c.r = rr; pos = [ps[0], ps[2]]; }
      else if (e.act === "train" && ring && ti < 12 && (bip || ti > 0)) { const [cx, cz] = ring;
        if (ti === 0) { const rx = cx + (cx > 0 ? 4.6 : -4.6), rz = cz - 3.6; ti++; if (free(rx, rz, r * 0.5)) { c.mode = "idle"; c.boss = true; c.look = [cx, cz]; boss = [rx, rz]; c.r = 0; pos = [rx, rz]; } }   // いちばん大きい子が師範：奥に立って皆を見る
        else { ti++; let rx = 0, rz = 0, ok = false;
          for (let s = 0; s < 24 && !ok; s++) { const ang = [0.55, 2.6, 0.95, 2.2, 0.25, 2.9, 1.25, 1.9][s % 8] + Math.floor(s / 8) * 0.18, rr = [2.2, 3.0, 3.8][Math.floor(s / 8)]; rx = cx + Math.cos(ang) * rr; rz = cz + Math.sin(ang) * rr * 0.85 - 0.5; ok = free(rx, rz, r * 0.8); }
          if (ok) { const L2 = [cx, cz]; c.mode = !bip ? "spar" : R() < 0.6 ? "slash" : "lift"; c.look = L2; c.r = Math.atan2(L2[0] - rx, L2[1] - rz); pos = [rx, rz]; } } }
      if (!pos && e.act === "watch" && pi < perch.length) { const w = perch[pi++]; c.mode = "watch"; c.y = 6.7; c.look = [0, w[1]]; pos = w; }   // 見張り：はしごの上の足場から部屋を見る
      if (!pos && e.act === "nest" && ni < nests.length) { const n = nests[ni++]; c.mode = "nest"; c.y = 0.18 * n[2]; pos = [n[0], n[1] + 0.15]; }   // 巣ごもり：巣の上に座る
      while (bi < beds.length && !inCave(beds[bi][0], beds[bi][1])) bi++;   /* 床の外の寝床（部屋の形が変わって外に出た）はとばす */
      if (!pos && e.act === "sleep" && bip && beds.length && bi < beds.length) { const b = beds[bi++]; c.mode = "sleep"; c.lie = true; c.r = 1.2; pos = [b[0] + 0.2, b[1]]; }
      if (!pos) { let bd = -1, nc = 0; for (let tries = 0; tries < 400 && nc < 14; tries++) { const x = (R() * 2 - 1) * (tries < 200 ? 14.5 : 17.5), z = (tries < 200 ? -3.5 + R() * 11.5 : -8.8 + R() * 18); if (!free(x, z, r)) continue; nc++; const d = taken.reduce((m, [tx, tz]) => Math.min(m, Math.hypot(x - tx, (z - tz) * 1.4)), 99); if (d > bd) { bd = d; pos = [x, z]; } } }   // 空いている所を何か所か試し、ほかの子からいちばん離れた所に置く（片側に寄らない）
      if (!pos) return;
      taken.push([pos[0], pos[1], r]);
      if (!c.lie && c.mode !== "mine" && c.mode !== "nest" && !c.look) { c.r = Math.atan2(-pos[0], 6 - pos[1]) + (R() - 0.5) * 0.9;
        c.mode = e.act === "train" && bip ? (R() < 0.5 ? "slash" : "lift") : e.act === "walk" ? (bip ? "walk" : "idle") : e.act === "sleep" ? "sleep" : "idle"; }
      c.o = [pos[0], 0, pos[1]]; cast.push(c); });
    return cast; }
  const bedsOf = on => { const B = []; modsOf(on).forEach(m => { if (m.bedsF) burrowBeds25().forEach(b => B.push(b)); if (m.beds) { const [dx, dz] = off(m); m.beds.forEach(([x, z]) => B.push([x + dx, z + dz])); } }); return B; };
  const nestsOf = on => { const B = []; modsOf(on).forEach(m => { if (/^nest/.test(m.id)) { const [dx, dz] = off(m); m.foot.forEach(([x, z, r]) => B.push([x + dx, z + dz, r])); } }); return B; };
  return { MODS, room, place, footR, foots, beds: bedsOf, nests: nestsOf, floorIn };
})();
