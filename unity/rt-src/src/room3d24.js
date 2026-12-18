// ================= ためし：部屋ごと3D（床・壁・松明・施設・子2体）を光で描く =================
// キャラの式（sdf24.js）をそのまま使い、2体目は名前を置きかえて作る
var ROOM_PARTS24 = null;
const ROOM_FS24 = (() => {
  const head = SDF_FS.slice(0, SDF_FS.indexOf("// 指つきの手"));
  const handTxt = SDF_FS.slice(SDF_FS.indexOf("// 指つきの手"), SDF_FS.indexOf("// 体だけ"));
  const bodyTxt = SDF_FS.slice(SDF_FS.indexOf("// 体だけ"), SDF_FS.indexOf("vec3 bump("));
  // キャラの色（1体目）
  const matTxt = `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.08;
 vec3 hp=HR*(p-J[2]);
 if(m<1.5){vec3 lp=p-J[0];float f1=fbm(lp*5.0),f2=fbm(lp*13.0+7.0);c=lin(skin)*(0.82+0.32*f1)*(0.93+0.12*f2);
  c=mix(c,c*vec3(0.78,0.9,0.62),smoothstep(0.55,0.75,fbm(lp*2.4+3.0))*0.6);
  if(hasFace>0.5&&length(hp)<0.62&&abs(hp.x)<0.45){vec3 hn=HR*n;float fz=smoothstep(0.05,0.3,hn.z);
   vec2 fu=vec2(hp.x/0.84+0.5,0.5-hp.y/0.86);if(fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,fu);float a=tx.a*fz;
    c=mix(c,lin(tx.rgb),a);float glow=a*step(0.9,tx.r)*step(tx.b,0.45)*step(0.3,tx.g);c+=lin(tx.rgb)*glow*1.6;}}}
 else if(m<2.5){c=lin(vec3(0.92,0.86,0.70));sp=0.15;}
 else if(m<3.5){vec3 lp=TR*(p-J[0]);c=lin(cloth)*(0.72+0.4*fbm(vec3(lp.x*9.0,lp.y*30.0,lp.z*9.0)));sp=0.02;}
 else if(m<4.5){c=lin(vec3(0.42,0.26,0.13))*(0.8+0.3*fbm(p*vec3(25.0,4.0,25.0)));sp=0.1;}
 else if(m<5.5){c=lin(vec3(0.5,0.53,0.58))*(0.8+0.3*fbm(p*18.0));sp=0.55;
  if(tool<1.5){float k=dot(p-J[34],normalize(J[35]-J[34]))/length(J[35]-J[34]);c=mix(c,lin(vec3(0.62,0.06,0.06)),step(0.76,k)*0.9);}}
 else c=lin(vec3(0.42,0.36,0.30))*(0.8+0.4*fbm(p*30.0));
 return vec4(c,sp);}
`;
  const two = s => s.replace(/J\[/g, "K[").replace(/\bHR\b/g, "HR2").replace(/\bTR\b/g, "TR2").replace(/\btool\b/g, "tool2").replace(/deb\[/g, "deb2[")
    .replace(/vec2 body\(/g, "vec2 body2(").replace(/sHand\(/g, "sHand2(").replace(/vec4 charCol\(/g, "vec4 charCol2(");
  const uni = `uniform vec3 K[40];uniform mat3 HR2;uniform mat3 TR2;uniform vec4 deb2[6];uniform float tool2;uniform vec3 o1;uniform vec3 o2;uniform float r1;uniform float r2;uniform float tm;uniform float idm;\n`;
  const scene = `
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 toC(vec3 p,vec3 o,float r){vec3 q=p-o;float c=cos(r),s=sin(r);return vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);}
vec3 frC(vec3 n,float r){float c=cos(r),s=sin(r);return vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);}
float sBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0);}
// 洞窟：岩をくりぬいた広間。奥に坑道の入口（木の支え）、左に訓練台、右に寝わら、手前に鉱石の岩
float caveIn(vec2 q){vec2 d=abs(q)-vec2(3.05,2.05)+1.0;float r=length(max(d,0.0))+min(max(d.x,d.y),0.0)-1.0;
 r+=(vnoise(vec3(q*1.1,0.0))-0.5)*0.75+(vnoise(vec3(q*2.7,3.0))-0.5)*0.25;
 return r;}
vec2 room(vec3 p){
 float f=p.y-0.07*vnoise(vec3(p.xz*1.8,1.0))-0.025*vnoise(vec3(p.xz*6.0,2.0));
 float w=-caveIn(p.xz)-p.y*0.16;
 if(w>-0.6){w+=(vnoise(p*3.2)-0.5)*0.32+(vnoise(p*8.0)-0.5)*0.09;}
 w=max(w,-(sRBox(p-vec3(0.0,0.62,-3.9),vec3(0.6,0.66,2.3),0.25)));
 float topH=mix(2.1,0.18,smoothstep(-0.6,1.6,p.z))+(vnoise(p*1.7)-0.5)*mix(0.55,0.12,smoothstep(-0.6,1.6,p.z));w=max(w,p.y-topH);
 vec2 r=vec2(smin(f,w,0.35)*0.8,10.0);
 // 石筍・がれき
 for(int i=0;i<5;i++){vec3 c=i==0?vec3(-2.75,0.0,-1.2):i==1?vec3(-2.85,0.0,1.5):i==2?vec3(2.95,0.0,1.75):i==3?vec3(1.0,0.0,-1.95):vec3(-0.9,0.0,-2.0);
  float h=i==3?0.55:0.85-float(i)*0.08;float s=sTap(p,c,c+vec3(0.0,h,0.0),0.2,0.02)+(vnoise(p*7.0)-0.5)*0.04;if(s<r.x)r=vec2(s*0.9,10.0);}
 for(int i=0;i<7;i++){float fi=float(i);vec3 c=vec3(-1.8+fi*0.67,0.04,2.0-mod(fi*1.7,1.2));c.x+=sin(fi*3.1)*0.4;float s=sEll(p-c,vec3(0.11+0.04*mod(fi,2.0),0.07,0.1));if(s<r.x)r=vec2(s,10.0);}
 // 坑道の木の支え
 {vec3 q=p-vec3(0.0,0.0,-1.72);float b=min(sBox(q-vec3(-0.66,0.68,0.0),vec3(0.08,0.68,0.08)),sBox(q-vec3(0.66,0.68,0.0),vec3(0.08,0.68,0.08)));
  b=min(b,sBox(q-vec3(0.0,1.38,0.0),vec3(0.86,0.08,0.1)));b-=0.01;if(b<r.x)r=vec2(b,12.0);
  vec3 tq=q-vec3(-0.66,1.02,0.14);float st=sTap(tq,vec3(0,-0.12,-0.04),vec3(0,0.06,0.03),0.03,0.026);if(st<r.x)r=vec2(st,12.0);
  float fla=sTap(tq,vec3(0,0.08,0.04),vec3(0.01*sin(tm*13.0),0.26+0.03*sin(tm*17.0),0.04),0.055,0.0);if(fla<r.x)r=vec2(fla,17.0);}
 // 訓練台（わら人形）
 {vec3 q=p-vec3(-2.05,0.0,-1.1);float a=sTap(q,vec3(0,0,0),vec3(0,1.25,0),0.05,0.045);float bx=sTap(q,vec3(-0.38,0.95,0),vec3(0.38,0.95,0),0.04,0.04);
  float bs=sTap(q,vec3(-0.25,0.0,0),vec3(0.25,0.0,0),0.07,0.07);float wd=min(a,min(bx,bs));if(wd<r.x)r=vec2(wd,12.0);
  float st=smin(sEll(q-vec3(0,0.78,0.02),vec3(0.22,0.3,0.18)),sEll(q-vec3(0,1.22,0.02),vec3(0.14,0.14,0.13)),0.05);if(st<r.x)r=vec2(st,13.0);}
 // 武器立て
 {vec3 q=p-vec3(-1.35,0.0,-1.65);float f2=sBox(q-vec3(0,0.55,0),vec3(0.32,0.55,0.08))-0.02;f2=max(f2,-sBox(q-vec3(0,0.62,0.0),vec3(0.26,0.4,0.2)));if(f2<r.x)r=vec2(f2,12.0);
  for(int i=0;i<3;i++){float x=-0.16+0.16*float(i);float s=sTap(q,vec3(x,0.15,0.02),vec3(x,1.15,0.02),0.022,0.012);if(s<r.x)r=vec2(s,18.0);}}
 // 寝わら（わらの山＋毛皮）
 {vec3 q=p-vec3(2.15,0.0,-1.15);float b=sEll(q-vec3(0,0.05,0),vec3(0.85,0.22,0.6))+(vnoise(q*14.0)-0.5)*0.05;if(b<r.x)r=vec2(b,13.0);
  float m=sEll(q-vec3(0.1,0.2,0.05),vec3(0.55,0.1,0.42))+(vnoise(q*9.0)-0.5)*0.03;if(m<r.x)r=vec2(m,14.0);}
 // 掘る岩（鉱石入り）
 {vec3 q=p-vec3(1.55,0.0,1.45);float k=smin(sEll(q-vec3(0,0.18,0),vec3(0.45,0.35,0.38)),sEll(q-vec3(0.32,0.12,-0.2),vec3(0.3,0.25,0.28)),0.1);
  k=smin(k,sEll(q-vec3(-0.28,0.1,0.18),vec3(0.24,0.18,0.22)),0.08);k+=(vnoise(q*9.0)-0.5)*0.035;if(k<r.x)r=vec2(k,16.0);}
 // かがり火（2つ）
 for(int i=0;i<2;i++){vec3 c=i==0?vec3(-2.45,0.0,0.85):vec3(2.55,0.0,-0.05);vec3 q=p-c;
  float lg=1e3;for(int k=0;k<3;k++){float a=float(k)*2.094;vec3 e=vec3(cos(a)*0.2,0.0,sin(a)*0.2);lg=min(lg,sTap(q,e,vec3(0,0.62,0),0.022,0.02));}
  float bw=max(abs(length(q-vec3(0,0.82,0))-0.2)-0.025,q.y-0.8);bw=min(bw,lg);if(bw<r.x)r=vec2(bw,18.0);
  float co=sEll(q-vec3(0,0.74,0),vec3(0.17,0.06,0.17));if(co<r.x)r=vec2(co,19.0);
  float fh=0.34+0.06*sin(tm*15.0+float(i)*2.0);float fla=sTap(q,vec3(0.0,0.84,0.0),vec3(0.03*sin(tm*11.0+float(i)),0.84+fh,0.0),0.12,0.0);if(fla<r.x)r=vec2(fla,17.0);}
 // 火の粉
 for(int i=0;i<8;i++){float fi=float(i);vec3 c=i<4?vec3(-2.45,1.0,0.85):vec3(2.55,1.0,-0.05);float k=fract(tm*0.35+fi*0.27);vec3 e=c+vec3(sin(fi*2.3+tm*1.3)*0.18*k,k*1.3,cos(fi*1.7+tm)*0.18*k);float s=length(p-e)-0.022*(1.0-k*0.6);if(s<r.x)r=vec2(s,17.0);}
 // 青い結晶（光る）
 {vec3 q=p-vec3(2.8,0.0,0.95);float cr=sTap(q,vec3(0,0,0),vec3(-0.25,0.7,0.05),0.13,0.01);cr=min(cr,sTap(q,vec3(0.05,0,0.15),vec3(-0.35,0.45,0.35),0.09,0.01));
  cr=min(cr,sTap(q,vec3(0,0,-0.15),vec3(-0.3,0.5,-0.4),0.08,0.01));if(cr<r.x)r=vec2(cr,21.0);}
 // ほね・ずがい骨
 {vec3 q=p-vec3(-1.95,0.0,1.75);float sk=smin(length(q-vec3(0,0.12,0))-0.12,sEll(q-vec3(0,0.05,0.07),vec3(0.08,0.05,0.07)),0.03);
  float bn=min(sTap(q,vec3(0.2,0.03,-0.1),vec3(0.55,0.03,0.05),0.025,0.025),sTap(q,vec3(-0.15,0.03,0.2),vec3(-0.45,0.03,-0.05),0.022,0.022));
  bn=min(bn,min(length(q-vec3(0.2,0.04,-0.1))-0.04,length(q-vec3(0.55,0.04,0.05))-0.04));float bb2=min(sk,bn);if(bb2<r.x)r=vec2(bb2,20.0);}
 return r;}
vec3 scene(vec3 p){ // x:距離 y:材料 z:どれ（0部屋 1子1 2子2）
 vec2 r=room(p);vec3 o=vec3(r,0.0);
 vec3 q=toC(p,o1,r1);float bb=length(q-vec3(0,0.85,0))-1.5;if(bb<0.3){vec2 b=body(q);if(b.x<o.x)o=vec3(b,1.0);}else if(bb<o.x)o=vec3(bb,0.0,-1.0);
 q=toC(p,o2,r2);bb=length(q-vec3(0,0.85,0))-1.5;if(bb<0.3){vec2 b=body2(q);if(b.x<o.x)o=vec3(b,2.0);}else if(bb<o.x)o=vec3(bb,0.0,-1.0);
 return o;}
float mapd(vec3 p){return scene(p).x;}
vec3 nrm(vec3 p){vec2 e=vec2(0.0015,-0.0015);return normalize(e.xyy*mapd(p+e.xyy)+e.yyx*mapd(p+e.yyx)+e.yxy*mapd(p+e.yxy)+e.xxx*mapd(p+e.xxx));}
float ao(vec3 p,vec3 n){float o=0.0,s=1.0;for(int i=1;i<6;i++){float h=0.02+0.08*float(i);o+=(h-mapd(p+n*h))*s;s*=0.72;}return clamp(1.0-2.0*o,0.0,1.0);}
float shadow(vec3 ro,vec3 rd){float r=1.0,t=0.03;for(int i=0;i<36;i++){float h=mapd(ro+rd*t);r=min(r,8.0*h/t);t+=clamp(h,0.03,0.3);if(r<0.005||t>6.0)break;}return clamp(r,0.0,1.0);}
void main(){
 vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;vec3 rd=normalize(camM*vec3(uv,fl));vec3 ro=cam;
 float t=0.0,hit=0.0;vec3 sc;
 for(int i=0;i<180;i++){sc=scene(ro+rd*t);if(sc.x<0.0008*t&&sc.z>-0.5){hit=1.0;break;}t+=sc.x*0.8;if(t>110.0)break;}
 if(idm>0.5){float id=hit<0.5?0.0:(sc.z>0.5?sc.z+2.0:(sc.y<10.5?1.0:((sc.y>16.5&&sc.y<17.5)||sc.y>20.5?6.0:5.0)));gl_FragColor=vec4(id/10.0,0.0,0.0,1.0);return;}
 vec3 col=vec3(0.0);
 if(hit>0.5){vec3 p=ro+rd*t;vec3 n=nrm(p);float m=sc.y,ob=sc.z;vec3 c;float sp=0.05;float emi=0.0;
  if(ob>0.5){float rr=ob<1.5?r1:r2;vec3 q=toC(p,ob<1.5?o1:o2,rr);vec3 nl=frC(n,rr);vec4 cc=ob<1.5?charCol(q,nl,m):charCol2(q,nl,m);c=cc.rgb;sp=cc.a;}
  else if(m<10.5){ // 岩（床と壁）
   float fl2=smoothstep(0.55,0.85,n.y)*(1.0-smoothstep(0.25,0.45,p.y));
   vec3 rk=lin(vec3(0.31,0.29,0.29))*(0.55+0.65*fbm(p*vec3(3.0,9.0,3.0)));rk*=0.75+0.35*smoothstep(0.3,0.7,vnoise(vec3(p.x*0.7,p.y*7.0,p.z*0.7)));rk*=0.8+0.3*hash(floor(p*vec3(2.0,5.0,2.0))+4.0);
   float cr=smoothstep(0.47,0.5,vnoise(p*4.5))*(1.0-smoothstep(0.5,0.53,vnoise(p*4.5)));rk*=1.0-cr*0.75;
   vec3 gd=lin(vec3(0.38,0.30,0.22))*(0.7+0.4*fbm(p*5.0));float pb=smoothstep(0.7,0.76,fbm(p*12.0));gd=mix(gd,lin(vec3(0.22,0.19,0.17)),pb*0.8);
   gd*=1.0-0.5*smoothstep(0.5,0.53,vnoise(vec3(p.xz*3.0,7.0)))*(1.0-smoothstep(0.53,0.56,vnoise(vec3(p.xz*3.0,7.0))));
   c=mix(rk,gd,fl2);
   float ms=smoothstep(0.55,0.7,fbm(p*2.2+11.0))*smoothstep(0.2,0.6,n.y+0.3)*(1.0-fl2*0.5);c=mix(c,lin(vec3(0.24,0.36,0.14))*(0.7+0.5*fbm(p*9.0)),ms*0.75);
   float wt=smoothstep(0.62,0.66,fbm(vec3(p.xz*0.9,4.0)))*fl2*step(length(p.xz-vec2(-0.3,1.1)),0.8);if(wt>0.5){c=lin(vec3(0.16,0.2,0.26))*(0.8+0.4*fbm(p*6.0+tm*0.5));sp=1.2;}
   if(n.y>0.55&&p.y>0.12&&caveIn(p.xz)>0.05)c*=0.18;}
  else if(m<12.5){c=lin(vec3(0.40,0.27,0.15))*(0.7+0.4*fbm(p*vec3(4.0,22.0,4.0)));sp=0.06;}
  else if(m<13.5){c=lin(vec3(0.80,0.66,0.34))*(0.65+0.5*fbm(p*vec3(30.0,6.0,30.0)));}
  else if(m<14.5){c=lin(vec3(0.42,0.33,0.26))*(0.7+0.4*fbm(p*vec3(25.0,25.0,25.0)));}
  else if(m<15.5){c=lin(vec3(0.9,0.86,0.76));}
  else if(m<16.5){c=lin(vec3(0.45,0.42,0.40))*(0.7+0.5*fbm(p*7.0));float v=smoothstep(0.68,0.72,fbm(p*5.0+9.0));c=mix(c,lin(vec3(0.35,0.75,0.95)),v*0.8);emi=v*0.4;sp=0.3;}
  else if(m<17.5){emi=1.0;float hh=clamp(fract(p.y*2.6+0.15)*1.2,0.0,1.0);c=mix(lin(vec3(1.0,0.82,0.35)),lin(vec3(0.95,0.32,0.06)),hh);}
  else if(m<18.5){c=lin(vec3(0.3,0.3,0.33));sp=0.5;}
  else if(m<19.5){emi=0.6;c=mix(lin(vec3(0.15,0.05,0.03)),lin(vec3(1.0,0.4,0.1)),smoothstep(0.45,0.7,vnoise(p*25.0+tm*2.0)));}
  else if(m<20.5){c=lin(vec3(0.86,0.82,0.70))*(0.85+0.2*fbm(p*20.0));vec3 q=p-vec3(-1.95,0.12,1.75);if(length(q)<0.13&&q.z>0.06&&abs(abs(q.x)-0.045)<0.03&&abs(q.y-0.02)<0.03)c*=0.1;}
  else {emi=1.0;c=lin(vec3(0.25,0.6,0.95))*(0.5+0.5*fbm(p*10.0));}
  if(emi>0.99){col=c*1.7;}
  else{
   vec3 L=normalize(vec3(-0.25,0.95,0.3));float occ=ao(p,n);float sh=shadow(p+n*0.005,L);
   vec3 lig=vec3(0.45,0.5,0.7)*0.22*clamp(dot(n,L),0.0,1.0)*sh+mix(vec3(0.03,0.025,0.03),vec3(0.08,0.07,0.09),n.y*0.5+0.5)*occ;
   for(int i=0;i<5;i++){vec3 lp=i==0?vec3(-2.45,1.1,0.85):i==1?vec3(2.55,1.1,-0.05):i==2?vec3(-0.66,1.25,-1.5):i==3?vec3(2.55,0.45,0.95):vec3(0.0,0.9,-3.6);
    vec3 lc=i==3?vec3(0.3,0.65,1.0):vec3(1.0,0.58,0.24);float pw=i<2?3.4:(i==2?2.0:(i==3?1.4:0.9));
    vec3 dl=lp-p;float dd=length(dl);float fk=i<3?0.82+0.18*sin(tm*13.0+float(i)*2.0)*sin(tm*7.3+float(i)):0.9+0.1*sin(tm*2.0);
    lig+=lc*pw*fk*clamp(dot(n,dl/dd)*0.85+0.15,0.0,1.0)/(1.0+dd*dd*1.1)*mix(0.5,1.0,occ);}
   vec3 V=-rd;float rim=pow(1.0-clamp(dot(n,V),0.0,1.0),3.0);vec3 H=normalize(normalize(vec3(-2.45,1.05,0.85)-p)+V);
   if(ob>0.5)lig+=vec3(0.5,0.45,0.4)*0.3*clamp(dot(n,-rd)*0.6+0.4,0.0,1.0)*occ;
   col=c*lig+vec3(0.6,0.4,0.25)*rim*0.3*occ*step(0.5,ob)+sp*pow(clamp(dot(n,H),0.0,1.0),30.0)*vec3(1.0,0.6,0.3)*0.8+c*emi;}
  float fog=clamp((length(p.xz*vec2(0.8,1.1))-2.6)/2.0,0.0,1.0);col*=1.0-fog*0.75;col*=1.0-0.85*smoothstep(-1.9,-3.4,p.z)*step(p.y,1.2);
 }
 col=col/(1.0+col*0.2);col=pow(col,vec3(1.0/2.2));gl_FragColor=vec4(col,1.0);}`;
  ROOM_PARTS24 = { head, handTxt, bodyTxt, matTxt, scene };
  return head.replace("uniform float clr;", "uniform float clr;" + uni) + handTxt + two(handTxt) + bodyTxt + two(bodyTxt) + scene.replace("vec3 lin(vec3 c){return pow(c,vec3(2.2));}", "vec3 lin(vec3 c){return pow(c,vec3(2.2));}" + matTxt + two(matTxt));
})();
// 1コマ描く。A,B は子2体の {mode,t,o:[x,0,z],r}
async function roomDraw24(cv, A, B, tm, cam, idm = 0){
  let S = cv.__room; const gl = S ? S.gl : cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
  if (!S) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, SDF_VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, ROOM_FS24)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    S = cv.__room = { gl, p, b, U: n => gl.getUniformLocation(p, n) }; S.look = await sdfLook24("goblin"); const ft = faceDraw24(gl, "goblin"); S.tex = ft.t; }
  const U = S.U; gl.useProgram(S.p); gl.viewport(0, 0, cv.width, cv.height); gl.bindBuffer(gl.ARRAY_BUFFER, S.b); const al = gl.getAttribLocation(S.p, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const RA = rig24(A.mode, A.t), RB = rig24(B.mode, B.t);
  const fw = V3.n(V3.s(cam.tg, cam.e)), rt = V3.n(V3.x(fw, [0, 1, 0])), up = V3.x(rt, fw);
  gl.uniform2f(U("res"), cv.width, cv.height); gl.uniform3fv(U("cam"), cam.e); gl.uniformMatrix3fv(U("camM"), false, new Float32Array([...rt, ...up, ...fw])); gl.uniform1f(U("fl"), cam.fl);
  gl.uniform3fv(U("J"), new Float32Array(RA.J.flat())); gl.uniformMatrix3fv(U("HR"), false, new Float32Array(RA.HR)); gl.uniformMatrix3fv(U("TR"), false, new Float32Array(RA.TR)); gl.uniform1f(U("tool"), RA.tool);
  gl.uniform3fv(U("K"), new Float32Array(RB.J.flat())); gl.uniformMatrix3fv(U("HR2"), false, new Float32Array(RB.HR)); gl.uniformMatrix3fv(U("TR2"), false, new Float32Array(RB.TR)); gl.uniform1f(U("tool2"), RB.tool);
  const D = (R) => { const f = new Float32Array(24); R.deb.forEach((d, i) => f.set(d, i * 4)); return f; }; gl.uniform4fv(U("deb"), D(RA)); gl.uniform4fv(U("deb2"), D(RB));
  gl.uniform3fv(U("o1"), A.o); gl.uniform3fv(U("o2"), B.o); gl.uniform1f(U("r1"), A.r); gl.uniform1f(U("r2"), B.r); gl.uniform1f(U("tm"), tm); gl.uniform1f(U("idm"), idm);
  gl.uniform3fv(U("skin"), S.look.skin); gl.uniform3fv(U("cloth"), S.look.cloth); gl.uniform1f(U("hasFace"), 2);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(U("face"), 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
