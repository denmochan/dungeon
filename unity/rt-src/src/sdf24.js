// ================= 粘土フィギュア：形を「距離の式」で作り、境目をとかしてつなぐ（光で描く） =================
// 顔は今のドット絵から切り抜いて正面に貼る。影・すき間の暗さ（AO）も光の計算で出す
const SDF_VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}`;
const SDF_FS = `precision highp float;
uniform vec2 res;uniform vec3 J[40];uniform mat3 HR;uniform mat3 TR;uniform vec3 cam;uniform mat3 camM;uniform float fl;
uniform sampler2D face;uniform float hasFace;uniform vec3 skin;uniform vec3 cloth;uniform vec4 deb[6];uniform float tool;uniform float squash;uniform vec3 bgc;uniform float clr;
float hash(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vnoise(p)*0.55+vnoise(p*2.1)*0.28+vnoise(p*4.3)*0.17;}
float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
float sEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/k1;}
float sTap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-mix(ra,rb,h);}
float sRBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0)-r;}
float sOBox(vec3 p,vec3 a,vec3 b,vec3 sd,vec2 hw){vec3 u=b-a;float L=length(u);u/=L;vec3 v=normalize(sd-u*dot(sd,u));vec3 w=cross(u,v);vec3 q=p-a;
 vec3 l=vec3(dot(q,v),dot(q,u)-L*0.5,dot(q,w));vec3 d=abs(l)-vec3(hw.x,L*0.5,hw.y);return length(max(d,0.0))+min(max(d.x,max(d.y,d.z)),0.0);}
// 頭（頭の中心から見た位置）
float sHead(vec3 h){
 vec3 q=h;q.x*=1.0+q.y*0.10;                      // 下（あご）を少し広く
 float d=mix(sRBox(q,vec3(0.39,0.41,0.33),0.27),sEll(q,vec3(0.42,0.44,0.37)),0.62);
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 e=vec3(h.x*sg,h.y,h.z);
  d=smin(d,sEll(e-vec3(0.17,0.15,0.29),vec3(0.14,0.055,0.07)),0.06);
  d=smin(d,sEll(e-vec3(0.22,-0.12,0.24),vec3(0.13,0.1,0.1)),0.08);
  vec3 ep=e;ep.z=(ep.z+0.04)*2.4;float ear=sTap(ep,vec3(0.32,0.04,-0.05),vec3(0.84,0.24,-0.26),0.15,0.014)/2.0;
  vec3 ip=e-vec3(0.0,0.0,0.035);ip.z=(ip.z+0.04)*2.4;float inr=sTap(ip,vec3(0.42,0.07,-0.05),vec3(0.78,0.23,-0.26),0.085,0.008)/2.0;
  ear=max(ear,-inr);d=smin(d,ear,0.05);}
 return d;}
// 指つきの手（i=手首の番号）
float sHand(vec3 p,int side){vec3 w=side==0?J[5]:J[8];float d=sEll(p-w,vec3(0.135,0.12,0.13));
 for(int f=0;f<4;f++){vec3 a,b;if(side==0){a=J[17+f*2];b=J[18+f*2];}else{a=J[25+f*2];b=J[26+f*2];}d=smin(d,sTap(p,a,b,0.05,0.042),0.03);}return d;}
// 体だけ（材料番号つき）。m: 1肌 2つめ 3腰布 4木 5鉄 6血
vec2 body(vec3 p){
 vec3 tp=TR*(p-J[0]);                                     // 胴の向き
 float d=sEll(tp-vec3(0.0,0.28,0.02),vec3(0.32,0.24,0.24));
 d=smin(d,sEll(tp-vec3(0.0,0.10,0.04),vec3(0.30,0.2,0.25)),0.10);
 d=smin(d,sTap(p,J[1],J[2]-vec3(0.0,0.2,0.0),0.16,0.17),0.08);    // 首
 d=smin(d,sHead(HR*(p-J[2])),0.07);
 d=smin(d,sTap(p,J[3],J[4],0.12,0.10),0.08);d=smin(d,sTap(p,J[4],J[5],0.10,0.115),0.05);
 d=smin(d,sTap(p,J[6],J[7],0.12,0.10),0.08);d=smin(d,sTap(p,J[7],J[8],0.10,0.115),0.05);
 d=smin(d,sHand(p,0),0.05);d=smin(d,sHand(p,1),0.05);
 d=smin(d,sTap(p,J[9],J[10],0.15,0.11),0.09);d=smin(d,sTap(p,J[10],J[11],0.11,0.10),0.06);
 d=smin(d,sTap(p,J[12],J[13],0.15,0.11),0.09);d=smin(d,sTap(p,J[13],J[14],0.11,0.10),0.06);
 vec3 fL=J[11]+(J[15]-J[11])*0.45;fL.y=0.065;vec3 fR=J[14]+(J[16]-J[14])*0.45;fR.y=0.065;
 d=smin(d,sTap(p,vec3(J[11].x,0.07,J[11].z),fL+(J[15]-J[11])*0.25,0.10,0.085)-0.005,0.06);
 d=smin(d,sTap(p,vec3(J[14].x,0.07,J[14].z),fR+(J[16]-J[14])*0.25,0.10,0.085)-0.005,0.06);
 vec2 r=vec2(d,1.0);
 // つめ・足の指
 float c=1e3;
 for(int f=0;f<4;f++){c=min(c,sTap(p,J[18+f*2]-(J[18+f*2]-J[17+f*2])*0.15,J[18+f*2]+(J[18+f*2]-J[17+f*2])*0.35,0.03,0.012));c=min(c,sTap(p,J[26+f*2]-(J[26+f*2]-J[25+f*2])*0.15,J[26+f*2]+(J[26+f*2]-J[25+f*2])*0.35,0.03,0.012));}
 for(int s=0;s<2;s++){vec3 a=s==0?J[11]:J[14];vec3 t=s==0?J[15]:J[16];vec3 fw=normalize(vec3(t.x-a.x,0.0,t.z-a.z));vec3 sd=vec3(fw.z,0.0,-fw.x);
  for(int k=0;k<3;k++){float o=float(k)-1.0;vec3 q=vec3(t.x,0.045,t.z)+sd*o*0.07-fw*abs(o)*0.025;c=min(c,sEll(p-q,vec3(0.045,0.04,0.05)));}}
 if(c<r.x)r=vec2(c,2.0);
 // 腰布：腰まわりの筒、下のふちをギザギザに
 {vec3 q=tp;float ang=atan(q.x,q.z);float rx=0.335-q.y*0.10,rz=0.29-q.y*0.10;
  float ring=abs((length(q.xz/vec2(rx,rz))-1.0)*min(rx,rz))-0.022;
  float bot=-0.17+0.045*sin(ang*9.0)+0.025*sin(ang*23.0+1.0)+0.02*sin(ang*41.0);
  float cl=max(ring,max(q.y-0.10,bot-q.y));if(cl<r.x)r=vec2(cl,3.0);}
 // 道具
 if(tool>0.5&&tool<1.5){float h=sTap(p,J[33],J[34],0.035,0.035);if(h<r.x)r=vec2(h,4.0);
  float b=sOBox(p,J[34],J[35],J[36],vec2(0.07,0.012))-0.004;if(b<r.x)r=vec2(b,5.0);}
 if(tool>2.5){float bo=sEll(p-J[34],vec3(0.3,0.26,0.28))+(vnoise(p*8.0)-0.5)*0.05;if(bo<r.x)r=vec2(bo,7.0);}
 if(tool>1.5&&tool<2.5){float h=sTap(p,J[33],J[34],0.045,0.04);if(h<r.x)r=vec2(h,4.0);
  vec3 hd=J[34];vec3 bu=normalize(J[34]-J[33]);float b=sTap(p,hd-J[36]*0.06,hd+J[36]*0.44-bu*0.06,0.07,0.012);b=min(b,sTap(p,hd+J[36]*0.02,hd-J[36]*0.32-bu*0.05,0.065,0.014));
  b=min(b,sEll(p-hd,vec3(0.085)));if(b<r.x)r=vec2(b,5.0);}
 for(int i=0;i<6;i++){if(deb[i].w>0.0){float s=length(p-deb[i].xyz)-deb[i].w;if(s<r.x)r=vec2(s,7.0);}}
 return r;}
vec3 bump(vec3 p,vec3 n,float f,float k){float e=0.012;float b0=vnoise(p*f);vec3 g=vec3(vnoise((p+vec3(e,0,0))*f)-b0,vnoise((p+vec3(0,e,0))*f)-b0,vnoise((p+vec3(0,0,e))*f)-b0)/e;g-=n*dot(g,n);return normalize(n-k*g);}
float mapd(vec3 p){return body(p).x;}
vec3 nrm(vec3 p){vec2 e=vec2(0.0015,-0.0015);return normalize(e.xyy*mapd(p+e.xyy)+e.yyx*mapd(p+e.yyx)+e.yxy*mapd(p+e.yxy)+e.xxx*mapd(p+e.xxx));}
float ao(vec3 p,vec3 n){float o=0.0,s=1.0;for(int i=1;i<6;i++){float h=0.02+0.07*float(i);o+=(h-mapd(p+n*h))*s;s*=0.72;}return clamp(1.0-2.2*o,0.0,1.0);}
float shadow(vec3 ro,vec3 rd){float r=1.0,t=0.03;for(int i=0;i<40;i++){float h=mapd(ro+rd*t);r=min(r,10.0*h/t);t+=clamp(h,0.02,0.2);if(r<0.005||t>3.5)break;}return clamp(r,0.0,1.0);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
 vec2 uv=(gl_FragCoord.xy-0.5*res)/res.y;vec3 rd=normalize(camM*vec3(uv,fl));vec3 ro=cam;
 vec3 L=normalize(vec3(-0.62,0.75,0.55)),kc=vec3(1.0,0.9,0.78)*1.5;
 // 床
 vec3 col=lin(bgc)*(1.0-0.35*length(uv));float tf=rd.y<0.0?-ro.y/rd.y:1e9;
 // 体の当たり
 vec3 bc=J[0]+vec3(0.0,0.45,0.0);float t=0.0,hit=0.0;vec3 oc=ro-bc;float bb=dot(oc,rd),cc=dot(oc,oc)-2.2*2.2,disc=bb*bb-cc;
 if(disc>0.0){t=max(0.0,-bb-sqrt(disc));for(int i=0;i<110;i++){float h=mapd(ro+rd*t);if(h<0.0007*t){hit=1.0;break;}t+=h*0.9;if(t>40.0)break;}}
 if(clr>0.5&&(hit<0.5||t>tf)){gl_FragColor=vec4(0.0);return;}
 if(hit<0.5||t>tf){if(tf<1e8){vec3 p=ro+rd*tf;float fn=fbm(p*vec3(3.0,1.0,3.0));vec3 fc=lin(bgc*1.25)*(0.8+0.35*fn);
   float sh=shadow(p+vec3(0,0.001,0),L);float a=clamp(mapd(p+vec3(0,0.18,0))/0.18,0.0,1.0);a=0.45+0.55*a;
   vec3 l=vec3(0.30,0.27,0.25)*a+kc*0.32*sh*a;col=fc*l;float fade=exp(-0.06*tf*tf);col=mix(lin(bgc)*(1.0-0.35*length(uv)),col,clamp(fade*1.4,0.0,1.0));}
 }else{
  vec3 p=ro+rd*t;vec3 n=nrm(p);vec2 bm=body(p);float m=bm.y;if(m<1.5)n=bump(p-J[0],n,7.0,0.022);else if(m<3.5&&m>2.5)n=bump(TR*(p-J[0])*vec3(1.0,3.0,1.0),n,9.0,0.03);vec3 c;float sp=0.08,gl=8.0;
  vec3 hp=HR*(p-J[2]);
  if(m<1.5){vec3 lp=p-J[0];float f1=fbm(lp*5.0),f2=fbm(lp*13.0+7.0);c=lin(skin)*(0.82+0.32*f1)*(0.93+0.12*f2);
   c=mix(c,c*vec3(0.78,0.9,0.62),smoothstep(0.55,0.75,fbm(lp*2.4+3.0))*0.6);       // 濃いまだら
   if(hasFace>0.5&&length(hp*vec3(1.0,1.0,1.0))<0.62&&abs(hp.x)<0.45){vec3 hn=HR*n;float fz=smoothstep(0.05,0.3,hn.z);
    vec2 fu=hasFace>1.5?vec2(hp.x/0.84+0.5,0.5-(hp.y-0.0)/0.86):vec2(hp.x/0.74+0.5,0.5-(hp.y-0.06)/0.68);if(fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,fu);float a=tx.a*fz;
     c=mix(c,lin(tx.rgb),a);float glow=a*step(0.9,tx.r)*step(tx.b,0.45)*step(0.3,tx.g);if(glow>0.0){c+=lin(tx.rgb)*glow*1.6;}
     if(a>0.5){float lum=dot(tx.rgb,vec3(0.3,0.59,0.11));if(lum<0.18)sp=0.0;}}}}
  else if(m<2.5){c=lin(vec3(0.92,0.86,0.70))*(0.9+0.15*fbm(p*20.0));sp=0.15;}
  else if(m<3.5){vec3 lp=TR*(p-J[0]);c=lin(cloth)*(0.72+0.4*fbm(vec3(lp.x*9.0,lp.y*30.0,lp.z*9.0)))*(0.85+0.2*fbm(lp*20.0));sp=0.02;}
  else if(m<4.5){c=lin(vec3(0.42,0.26,0.13))*(0.8+0.3*fbm(p*vec3(25.0,4.0,25.0)));sp=0.1;}
  else if(m<5.5){c=lin(vec3(0.5,0.53,0.58))*(0.8+0.3*fbm(p*18.0));sp=0.55;gl=30.0;
   if(tool<1.5){float k=dot(p-J[34],normalize(J[35]-J[34]))/length(J[35]-J[34]);float bl=step(0.76,k)*step(0.4,fbm(p*14.0));c=mix(c,lin(vec3(0.62,0.06,0.06)),bl*0.9);}}
  else {c=lin(vec3(0.42,0.36,0.30))*(0.8+0.4*fbm(p*30.0));}
  float occ=ao(p,n);float sh=shadow(p+n*0.004,L);
  float dif=clamp(dot(n,L),0.0,1.0);float wrap=clamp((dot(n,L)+0.35)/1.35,0.0,1.0);
  vec3 sky=vec3(0.36,0.33,0.31),gnd=vec3(0.13,0.09,0.07);vec3 amb=mix(gnd,sky,n.y*0.5+0.5)*0.62;
  vec3 Fl=normalize(vec3(0.8,0.15,0.4));vec3 fill=vec3(0.32,0.36,0.45)*0.55*clamp(dot(n,Fl)*0.5+0.5,0.0,1.0);
  vec3 V=-rd;float rim=pow(1.0-clamp(dot(n,V),0.0,1.0),3.0)*clamp(dot(n,normalize(vec3(0.3,0.6,-0.8)))*0.5+0.6,0.0,1.0);
  vec3 H=normalize(L+V);float spec=pow(clamp(dot(n,H),0.0,1.0),gl)*sp;
  vec3 lig=kc*mix(wrap*0.35,dif,0.7)*sh+amb*occ+fill*occ;
  // 光が薄くもれる（粘土のやわらかさ）
  if(m<1.5)lig+=vec3(0.5,0.38,0.12)*0.18*clamp(dot(-n,L)*0.5+0.5,0.0,1.0)*occ;
  col=c*lig+vec3(0.55,0.48,0.40)*rim*0.55*occ+kc*spec*sh;
 }
 col=col/(1.0+col*0.15);col=pow(col,vec3(1.0/2.2));
 if(clr<0.5){float vg=1.0-0.25*dot(uv,uv);col*=vg;}
 gl_FragColor=vec4(col,1.0);}`;

// ---------- 骨組み（関節の位置を毎コマ計算） ----------
const V3 = { a: (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], s: (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], m: (p, k) => [p[0] * k, p[1] * k, p[2] * k],
  d: (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], x: (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
  n: p => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; }, l: p => Math.hypot(p[0], p[1], p[2]), mix: (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k] };
// 2本の骨で s から t へ届かせる（ひじ・ひざの位置）
function ik24(s, t, l1, l2, pole){ let d = V3.s(t, s), L = V3.l(d); const mx = (l1 + l2) * 0.999; if (L > mx) { t = V3.a(s, V3.m(d, mx / L)); d = V3.s(t, s); L = mx; }
  const dir = V3.n(d), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let pd = V3.s(pole, V3.m(dir, V3.d(pole, dir))); pd = V3.n(pd); return { e: V3.a(V3.a(s, V3.m(dir, a)), V3.m(pd, h)), t }; }
const rotX = a => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];   // 列優先（GLSL mat3）
const rotY = a => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const rotZ = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];
const m3mul = (A, B) => { const R = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) { let s = 0; for (let k = 0; k < 3; k++) s += A[k * 3 + r] * B[c * 3 + k]; R.push(s); } return R; };
const m3T = A => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
const m3v = (A, v) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];
const ease = { io: k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, o3: k => 1 - Math.pow(1 - k, 3), i3: k => k * k * k, ob: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); } };
// 手の指：手首・ひじ・手のひらの向きから4本
function fingers24(J, wi, ei, base, curl, sideSign){ const w = J[wi], f = V3.n(V3.s(w, J[ei])); let sd = V3.n(V3.x(f, [0, 1, 0])); if (V3.l(sd) < 0.1) sd = [1, 0, 0]; const up = V3.n(V3.x(sd, f));
  [-1.5, -0.5, 0.5, 1.5].forEach((o, i) => { const b = V3.a(V3.a(w, V3.m(f, 0.08)), V3.m(sd, o * 0.045)), dir = V3.n(V3.a(V3.a(V3.m(f, 1 - curl), V3.m(up, -curl * 0.9)), V3.m(sd, o * 0.25)));
    J[base + i * 2] = b; J[base + i * 2 + 1] = V3.a(b, V3.m(dir, i === 0 || i === 3 ? 0.075 : 0.09)); }); }
// pose: mode "idle" | "mine"、t 秒。戻り値は描画用の値
function rig24(mode, t){
  const J = Array.from({ length: 40 }, () => [0, -9, 0]); let HRm = rotX(0), TRm = rotX(0), tool = 0; const deb = [];
  const ph = t * Math.PI * 2;
  let pel = [0, 0.6, 0], lean = 0.12, twist = 0, headR = [0, 0, 0], wl, wr, sq = 0;
  if (mode === "idle") { const br = Math.sin(ph / 1.8), sw = Math.sin(ph / 3.6);
    pel = [sw * 0.025, 0.52 + br * 0.012, 0]; lean = 0.13 + br * 0.015; twist = sw * 0.06; headR = [0.04 + Math.sin(ph / 1.8 + 0.6) * 0.03, Math.sin(ph / 4.2) * 0.22, sw * -0.05];
    wl = [-0.56 + sw * 0.02, 0.6 + br * 0.025, 0.3]; wr = [0.6 + sw * 0.02, 0.58 + Math.sin(ph / 1.8 + 1) * 0.025, 0.24]; tool = 1; }
  let R_anL = null, R_anR = null;
  if (mode === "sleep") { const br = Math.sin(ph / 3.2); tool = 0;
    pel = [0, 0.5 + br * 0.008, 0]; lean = 0.05 + br * 0.02; headR = [0.25 + br * 0.03, 0.2, 0.15]; wl = [-0.36, 0.5, 0.28]; wr = [0.34, 0.62 + br * 0.01, 0.34]; R_anL = [-0.25, 0.11, 0.1]; R_anR = [0.3, 0.11, 0.25]; }
  if (mode === "walk") { const k = (t % 0.8) / 0.8 * Math.PI * 2, st = Math.sin(k), lf = Math.max(0, Math.cos(k)), rf = Math.max(0, -Math.cos(k)); tool = 1;
    pel = [0, 0.5 + Math.abs(Math.cos(k)) * 0.035, 0]; lean = 0.12; twist = st * 0.12; headR = [0.05, -st * 0.05, 0];
    R_anL = [-0.2, 0.11 + lf * 0.12, st * 0.26]; R_anR = [0.2, 0.11 + rf * 0.12, -st * 0.26]; wl = [-0.42, 0.5, -st * 0.22 + 0.08]; wr = [0.42, 0.52, st * 0.22 + 0.1]; }
  if (mode === "hurt") { const k = t % 0.6 / 0.6, j = Math.sin(k * Math.PI); tool = 1;
    pel = [0, 0.5 - j * 0.03, -j * 0.06]; lean = -0.2 * j + 0.05; headR = [-0.35 * j, 0.15, 0.1 * j]; wl = [-0.55, 0.85 + j * 0.15, 0.1]; wr = [0.55, 0.8 + j * 0.15, 0.05]; R_anL = [-0.32, 0.11, 0.12]; R_anR = [0.34, 0.11, -0.12]; }
  if (mode === "cast") { const k = t % 1.2 / 1.2, j = Math.sin(k * Math.PI * 2) * 0.5 + 0.5; tool = 1;
    pel = [0, 0.5, 0]; lean = 0.02 - j * 0.06; headR = [-0.1 - j * 0.1, 0, 0]; wr = [0.32, 0.9 + j * 0.35, 0.28]; wl = [-0.38, 0.7 + j * 0.2, 0.3]; R_anL = [-0.3, 0.11, 0.1]; R_anR = [0.32, 0.11, -0.05]; }
  if (mode === "slash") { const k = t % 1, sw = k < 0.6 ? ease.io(k / 0.6) : 1 - ease.io((k - 0.6) / 0.4); tool = 1;
    pel = [0, 0.5, 0.02]; lean = 0.12 + sw * 0.12; twist = 0.4 - sw * 0.8; headR = [0.08, -0.15 + sw * 0.2, 0];
    wr = V3.mix([0.55, 1.28, -0.28], [0.12, 0.66, 0.62], sw); wl = V3.mix([-0.45, 0.8, 0.4], [-0.55, 0.85, -0.1], sw); R_anL = [-0.36, 0.11, 0.32]; R_anR = [0.4, 0.11, -0.22]; }
  if (mode === "lift") { const bob = Math.sin(t * Math.PI * 2 / 1.3) * 0.05; tool = 3;
    pel = [0, 0.47 + bob * 0.3, 0]; lean = -0.04; headR = [-0.22, 0, 0]; wl = [-0.25, 1.42 + bob, 0.1]; wr = [0.25, 1.42 + bob, 0.1]; R_anL = [-0.44, 0.11, 0.04]; R_anR = [0.44, 0.11, 0.04]; J[34] = [0, 1.7 + bob, 0.1]; }
  let strike = null, cyc = 0;
  if (mode === "mine") { const P = 1.35; cyc = (t % P) / P;
    // 0〜0.48 ため（振りかぶる）、0.48〜0.58 振り下ろし、0.58〜0.78 当たって止まる、0.78〜1 戻る
    const n = V3.n, bz = (A, B, C, k) => V3.a(V3.a(V3.m(A, (1 - k) * (1 - k)), V3.m(B, 2 * k * (1 - k))), V3.m(C, k * k));
    const KR = { g: [0.06, 0.05, 0.33], d: n([0.6, -0.6, 0.4]) }, KU = { g: [0.3, 0.5, 0.3], d: n([0.25, 0.6, 0.8]) }, KW = { g: [0.54, 0.7, 0.22], d: n([-0.5, 0.86, 0.02]) }, KM = { g: [0.26, 0.58, 0.42], d: n([0.35, 0.45, 0.82]) };
    let g, dv, sp, up;
    if (cyc < 0.48) { const k = ease.io(cyc / 0.48); g = bz(KR.g, KU.g, KW.g, k); dv = bz(KR.d, KU.d, KW.d, k); up = k; sp = 1 - k; }
    else if (cyc < 0.58) { const k = ease.i3((cyc - 0.48) / 0.1); g = bz(KW.g, KM.g, KR.g, k); dv = bz(KW.d, KM.d, KR.d, k); up = 1 - k; sp = k; }
    else { const k = Math.min(1, (cyc - 0.58) / 0.2); g = V3.a(KR.g, [0, Math.sin(k * Math.PI) * 0.03 * (1 - k), 0]); dv = V3.a(KR.d, [0, Math.sin(k * Math.PI) * 0.05 * (1 - k), 0]); up = 0; sp = 1; }
    const dir = n(dv);
    const imp = cyc >= 0.58 && cyc < 0.78 ? 1 - (cyc - 0.58) / 0.2 : 0; sq = imp * imp;
    pel = [0, 0.52 + up * 0.06 - (cyc >= 0.56 && cyc < 0.85 ? 0.05 * Math.sin(Math.min(1, (cyc - 0.56) / 0.29) * Math.PI) : 0), 0];
    lean = 0.1 - up * 0.28 + sp * 0.34; twist = -0.35 + up * 0.15;
    headR = [-up * 0.22 + sp * 0.12, -0.15, 0];
    let N = n(V3.x(KW.d, KR.d)); if (V3.x(N, KR.d)[1] > 0) N = V3.m(N, -1); const perp = n(V3.x(N, dir));
    const G = V3.a(pel, g);
    wl = V3.a(G, V3.m(dir, -0.13)); wr = V3.a(G, V3.m(dir, 0.07));
    J[33] = V3.a(G, V3.m(dir, -0.22)); J[34] = V3.a(G, V3.m(dir, 0.74)); J[36] = perp; tool = 2;
    strike = V3.a(J[34], V3.m(J[36], 0.34));
    // 石のかけら
    if (cyc >= 0.58) { const k = (cyc - 0.58) * P; const o = [strike[0], 0, strike[2]];
      for (let i = 0; i < 6; i++) { const an = i * 1.9 + 0.4, v = [Math.cos(an) * (0.5 + 0.3 * (i % 3)), 1.6 + 0.5 * (i % 2), Math.sin(an) * 0.4 + 0.35]; const y = 0.04 + v[1] * k - 4.9 * k * k;
        deb.push([o[0] + v[0] * k, Math.max(0.025, y), o[2] + v[2] * k, y > -0.2 ? 0.022 + 0.012 * (i % 3) : 0]); } }
  }
  TRm = m3mul(rotY(-twist), rotX(-lean));   // 世界→胴（GLSL側で TR*(p-pel)）
  const TW = m3T(TRm);                        // 胴→世界
  const at = v => V3.a(pel, m3v(TW, v));
  J[0] = pel; J[1] = at([0, 0.32, 0.02]);
  const neckTop = at([0, 0.6, 0.05]); const HW = m3mul(TW, m3mul(rotY(headR[1]), m3mul(rotX(-headR[0]), rotZ(headR[2]))));
  J[2] = V3.a(neckTop, m3v(HW, [0, 0.12, 0.03])); HRm = m3T(HW);
  J[3] = at([-0.31, 0.37, 0.0]); J[6] = at([0.31, 0.37, 0.0]);
  const aL = ik24(J[3], wl, 0.3, 0.28, mode === "mine" ? [-1, -0.6, -0.2] : [-0.8, -0.2, -0.6]), aR = ik24(J[6], wr, 0.3, 0.28, mode === "mine" ? [1, -0.6, -0.2] : [0.8, -0.2, -0.6]);
  J[4] = aL.e; J[5] = aL.t; J[7] = aR.e; J[8] = aR.t;
  // 足：腰から足首へ（足首は地面に固定）
  J[9] = at([-0.16, -0.02, 0]); J[12] = at([0.16, -0.02, 0]);
  const anL = R_anL || [-0.38, 0.11, 0.02], anR = R_anR || [0.38, 0.11, 0.02];
  const lL = ik24(J[9], anL, 0.28, 0.28, [-0.7, 0, 1]), lR = ik24(J[12], anR, 0.28, 0.28, [0.7, 0, 1]);
  J[10] = lL.e; J[11] = lL.t; J[13] = lR.e; J[14] = lR.t; J[15] = V3.a(anL, [-0.07, -0.06, 0.22]); J[16] = V3.a(anR, [0.07, -0.06, 0.22]);
  fingers24(J, 5, 4, 17, mode === "mine" || mode === "lift" ? 0.85 : 0.35, -1); fingers24(J, 8, 7, 25, mode === "mine" || mode === "lift" ? 0.85 : 0.75, 1);
  if (tool === 1) { const w = J[8], f = V3.n(V3.s(w, J[7])), kd = V3.n(V3.a(f, [0.25, -0.15, 0.55])); J[33] = V3.a(w, V3.m(kd, -0.02)); J[34] = V3.a(w, V3.m(kd, 0.12)); J[35] = V3.a(w, V3.m(kd, 0.52)); J[36] = V3.n(V3.x(kd, [0, 1, 0])); }
  return { J, HR: HRm, TR: TRm, tool, deb, strike, cyc, sq };
}
// ---------- 描画 ----------
function sdfGL24(cv){ if (cv.__sdf) return cv.__sdf; const gl = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, SDF_VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, SDF_FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const U = n => gl.getUniformLocation(p, n); cv.__sdf = { gl, p, U, b, tex: null }; return cv.__sdf; }
async function sdfLook24(sp){ // 種族ごとの色と顔の絵
  const im = await spriteImg24(sp, 0); if (!im) return { skin: [0.6, 0.7, 0.3], cloth: [0.45, 0.29, 0.16], im: null };
  const bb = sprBox24(im), bw = bb[2] - bb[0], bh = bb[3] - bb[1], cx = (bb[0] + bb[2]) / 2;
  const hb = [cx - bw * 0.25, bb[1], cx + bw * 0.25, bb[1] + bh * 0.5];
  const sk0 = domColor24(im, hb), gy = (sk0[0] + sk0[1] + sk0[2]) / 3, skin = sk0.map((v, i) => Math.max(0, Math.min(1, (gy + (v - gy) * 1.05) * [0.86, 0.86, 0.72][i]))); let cloth = domColor24(im, [cx - bw * 0.15, bb[1] + bh * 0.6, cx + bw * 0.15, bb[1] + bh * 0.74]);
  const hu = c => { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn || 1e-4; return mx === c[0] ? 60 * (((c[1] - c[2]) / d) % 6) : mx === c[1] ? 60 * ((c[2] - c[0]) / d + 2) : 60 * ((c[0] - c[1]) / d + 4); };
  if (Math.abs(((hu(cloth) - hu(skin)) % 360 + 540) % 360 - 180) < 40) cloth = [0.45, 0.29, 0.16];
  return { skin, cloth, im, hb };
}
async function sdfDraw24(cv, sp, mode, t, yawDeg = 0, opt = {}){
  const S = sdfGL24(cv), gl = S.gl; if (!S.look || S.sp !== sp) { S.look = await sdfLook24(sp); S.sp = sp; S.tex = null; }
  const LK = S.look; gl.useProgram(S.p);
  if (!S.tex && LK.im) { const ft = faceDraw24(gl, sp) || sdfFace24(gl, LK.im, LK.hb); S.faceFull = ft.full ? 1 : 0; S.tex = ft.t; S.faceCv = ft.cv; }
  const R = rig24(mode, t); const w = cv.width, h = cv.height; gl.viewport(0, 0, w, h);
  gl.bindBuffer(gl.ARRAY_BUFFER, S.b); const al = gl.getAttribLocation(S.p, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const yaw = yawDeg * Math.PI / 180, dist = opt.dist || 6.2, ey = opt.ey || 1.55, tg = [0, opt.ty || 0.9, 0];
  let shake = [0, 0]; if (R.sq > 0) shake = [Math.sin(t * 90) * 0.012 * R.sq, Math.cos(t * 77) * 0.01 * R.sq];
  const cam = [Math.sin(yaw) * dist + shake[0], ey + shake[1], Math.cos(yaw) * dist], fw = V3.n(V3.s(tg, cam)), rt = V3.n(V3.x(fw, [0, 1, 0])), up = V3.x(rt, fw);
  gl.uniform2f(S.U("res"), w, h); gl.uniform3fv(S.U("J"), new Float32Array(R.J.flat())); gl.uniformMatrix3fv(S.U("HR"), false, new Float32Array(R.HR)); gl.uniformMatrix3fv(S.U("TR"), false, new Float32Array(R.TR));
  gl.uniform3fv(S.U("cam"), cam); gl.uniformMatrix3fv(S.U("camM"), false, new Float32Array([...rt, ...up, ...fw])); gl.uniform1f(S.U("fl"), opt.fl || 2.6);
  gl.uniform3fv(S.U("skin"), LK.skin); gl.uniform3fv(S.U("cloth"), LK.cloth); gl.uniform1f(S.U("tool"), R.tool); gl.uniform1f(S.U("hasFace"), S.tex ? 1 + (S.faceFull || 0) : 0); gl.uniform3fv(S.U("bgc"), opt.bg || [0.19, 0.15, 0.13]); gl.uniform1f(S.U("clr"), opt.clr ? 1 : 0);
  const D = new Float32Array(24); R.deb.forEach((d, i) => D.set(d, i * 4)); gl.uniform4fv(S.U("deb"), D);
  if (S.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(S.U("face"), 0); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); return R;
}
// 顔の絵（粘土用）：目・口・歯・傷・赤い印だけを残す。肌のハイライトや輪郭線は捨てる
function sdfFace24(gl, im, box){
  const fw = im.width / 17, fh = im.height, S2 = 128, cv = document.createElement("canvas"); cv.width = cv.height = S2; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  x.drawImage(im, box[0] * fw, box[1] * fh, (box[2] - box[0]) * fw, (box[3] - box[1]) * fh, 0, 0, S2, S2);
  const d = x.getImageData(0, 0, S2, S2), a = d.data, solid = k => a[k * 4 + 3] > 128, keep = new Uint8Array(S2 * S2);
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn; let h = 0; if (dd > 1e-4) h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; return [(h * 60 + 360) % 360, mx ? dd / mx : 0, mx]; };
  for (let y = 0; y < S2; y++) for (let x2 = 0; x2 < S2; x2++) { const k = y * S2 + x2; if (!solid(k)) continue; const [h, s, v] = hsv(a[k * 4] / 255, a[k * 4 + 1] / 255, a[k * 4 + 2] / 255);
    let ok = false; const ny = (y + .5) / S2 * 2 - 1, nx = (x2 + .5) / S2 * 2 - 1;
    if (v < 0.3 && Math.abs(nx) < 0.78 && ny > -0.3) { ok = true; for (let dy = -3; dy <= 3 && ok; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy, xx = x2 + dx; if (yy < 0 || xx < 0 || yy >= S2 || xx >= S2 || !solid(yy * S2 + xx)) { ok = false; break; } } }
    else if ((h < 28 || h > 320) && s > 0.4) ok = true;            // 赤・だいだい（目の光・傷・赤い印）
    else if (h >= 28 && h < 58 && s > 0.6 && v > 0.7) ok = true;  // 黄色い目の光
    else if (v > 0.72 && s < 0.28 && ny > 0.35) ok = true;                       // 歯
    if (ok) keep[k] = 1; }
  for (let k = 0; k < S2 * S2; k++) { const y = (k / S2) | 0, x2 = k % S2, nx = (x2 + .5) / S2 * 2 - 1, ny = (y + .5) / S2 * 2 - 1; if (nx * nx + ny * ny > 0.9) keep[k] = 0; a[k * 4 + 3] = keep[k] ? 255 : 0; }
  x.putImageData(d, 0, 0);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  return { t, cv };
}
// ゴブリンの顔（ドット絵の顔を大きく描き直したもの）。32×32、1マス＝頭の正面の1/32
const FACE24 = { goblin: { rows: [
  "................................",
  "....................sss.........",
  "....................sss.........",
  ".....................sss........",
  ".....................sss........",
  "......................sss.......",
  "......................sss.......",
  ".......................ss.......",
  ".......................ss.......",
  "................................",
  "................................",
  "......KKK..............KKK......",
  "......KKKKKKK.....KKKKKKK.......",
  "......KRROYOK.....KOYORRK.......",
  "......KRROYOK.....KOYORRK.......",
  "......KKRRORK.....KRORRKK.......",
  "......KKKKKKK.....KKKKKKK.......",
  ".......rrr...........rrr........",
  ".......rrr...........rrr........",
  "........rr...........rr.........",
  "........r.............r.........",
  "................................",
  ".......KKKKKKKKKKKKKKKKKK.......",
  ".......KWWKWWWKWWKWWWKWWK.......",
  ".......KWWKWWWKWWKWWWKWWK.......",
  ".......KDDDDDDDDDDDDDDDDK.......",
  ".......KKWWKKWWKWWKKWWKKK.......",
  "........KKKKKKKKKKKKKKKK........",
  "................................",
  "................................",
  "................................",
  "................................"],
  pal: { K: [22, 14, 12], R: [196, 34, 24], O: [255, 120, 20], Y: [255, 226, 80], r: [190, 28, 26], s: [170, 46, 38], W: [244, 236, 214], D: [110, 20, 22] } } };
function faceDraw24(gl, sp){ const F = FACE24[sp]; if (!F) return null; const cv = document.createElement("canvas"); cv.width = cv.height = 32; const x = cv.getContext("2d"), d = x.createImageData(32, 32);
  F.rows.forEach((r, y) => [...r].forEach((ch, k) => { const c = F.pal[ch]; if (!c) return; const i = (y * 32 + k) * 4; d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; d.data[i + 3] = 255; }));
  x.putImageData(d, 0, 0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  return { t, cv, full: 1 }; }

// ---------- ゲームの絵になじませる：低い解像度で描いて、元のドット絵の色だけに置きかえ、黒いふちを付ける ----------
const SPAL24 = {};
function sprPal24(im){ const k = im.src + ":" + im.width; if (SPAL24[k]) return SPAL24[k]; const c = document.createElement("canvas"); c.width = 128; c.height = 128; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 128, 128, 0, 0, 128, 128);
  const a = x.getImageData(0, 0, 128, 128).data, H = {}; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { const q = a[i] + "," + a[i + 1] + "," + a[i + 2]; H[q] = (H[q] || 0) + 1; }
  const P = Object.entries(H).filter(e => e[1] >= 2).map(e => e[0].split(",").map(Number)); return SPAL24[k] = P; }
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// cv: 出力キャンバス（res×res）。opt: { res, pal:true, outline:true, dither:0〜1, yaw }
async function sdfSprite24(out, sp, mode, t, opt = {}){
  const res = opt.res || 128; let w = sdfSprite24.cv; if (!w) { w = sdfSprite24.cv = document.createElement("canvas"); } if (w.width !== res) { w.width = w.height = res; w.__sdf = null; }
  // 正面寄り・少し上から。遠くから細く見る（ドット絵に近い、ゆがみの少ない見え方）
  await sdfDraw24(w, sp, mode, t, opt.yaw || 0, { clr: 1, dist: 15, ey: 3.2, ty: opt.ty || 1.6, fl: opt.fl || 4.1 });
  const tmp = document.createElement("canvas"); tmp.width = tmp.height = res; const x = tmp.getContext("2d"); x.drawImage(w, 0, 0);
  const d = x.getImageData(0, 0, res, res), a = d.data;
  if (opt.pal) { const im = await spriteImg24(sp, 0), P = im ? sprPal24(im) : null;
    if (P) for (let y = 0; y < res; y++) for (let k = 0; k < res; k++) { const i = (y * res + k) * 4; if (a[i + 3] < 128) { a[i + 3] = 0; continue; } a[i + 3] = 255;
      const th = opt.dither ? (BAYER4[(y & 3) * 4 + (k & 3)] / 16 - 0.47) * 22 * opt.dither : 0;
      const br = v => v * 1.08 + 34 * (v / 255) * (v / 255); let r = br(a[i]) + th, g = br(a[i + 1]) + th, b = br(a[i + 2]) + th, best = 0, bd = 1e9;
      for (let j = 0; j < P.length; j++) { const p = P[j], dr = r - p[0], dg = g - p[1], db = b - p[2], dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (dd < bd) { bd = dd; best = j; } }
      a[i] = P[best][0]; a[i + 1] = P[best][1]; a[i + 2] = P[best][2]; } }
  if (opt.outline) { const al = new Uint8Array(res * res); for (let k = 0; k < res * res; k++) al[k] = a[k * 4 + 3] > 128 ? 1 : 0;
    for (let y = 0; y < res; y++) for (let k = 0; k < res; k++) { const q = y * res + k; if (al[q]) continue;
      const n = (k > 0 && al[q - 1]) || (k < res - 1 && al[q + 1]) || (y > 0 && al[q - res]) || (y < res - 1 && al[q + res]); if (n) { a[q * 4] = 26; a[q * 4 + 1] = 18; a[q * 4 + 2] = 16; a[q * 4 + 3] = 255; } } }
  x.putImageData(d, 0, 0); out.width = res; out.height = res; const o = out.getContext("2d"); o.clearRect(0, 0, res, res); o.drawImage(tmp, 0, 0); return out;
}

// ---------- 元のドット絵を読む（色を取る・確認用） ----------
const SPRCACHE24 = {};
function spriteImg24(sp, evo = 0){ return new Promise(res => { const key = sp + evo; if (SPRCACHE24[key]) return res(SPRCACHE24[key]);
  let url = null; try { const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText).find(t => t.includes(".a-" + sp + "-" + evo + " ")); if (css) url = css.match(/url\("([^"]+)"\)/)[1]; } catch (e) {}
  if (!url) return res(null); const im = new Image(); im.onload = () => { SPRCACHE24[key] = im; res(im); }; im.src = url; }); }

function domColor24(im, box){ const fw = im.width / 17, cv = document.createElement("canvas"); cv.width = 32; cv.height = 32; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  x.drawImage(im, box[0] * fw, box[1] * im.height, (box[2] - box[0]) * fw, (box[3] - box[1]) * im.height, 0, 0, 32, 32); const a = x.getImageData(0, 0, 32, 32).data, H = {};
  for (let k = 0; k < a.length; k += 4) { if (a[k + 3] < 200) continue; const lv = (a[k] + a[k + 1] + a[k + 2]) / 765; if (lv < 0.3 || lv > 0.75) continue; const q = (a[k] >> 4) + "," + (a[k + 1] >> 4) + "," + (a[k + 2] >> 4); H[q] = (H[q] || 0) + 1; }
  const best = Object.entries(H).sort((p, q) => q[1] - p[1])[0]; if (!best) return [0.5, 0.6, 0.3]; return best[0].split(",").map(v => (+v * 16 + 8) / 255); }
// ---------- ゴブリン型（人型）の粘土の体 ----------

// 1コマ目の中で絵がある範囲（0〜1）
function sprBox24(im){ const fw = im.width / 17, cv = document.createElement("canvas"); cv.width = fw; cv.height = im.height; const x = cv.getContext("2d"); x.drawImage(im, 0, 0, fw, im.height, 0, 0, fw, im.height);
  const a = x.getImageData(0, 0, fw, im.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < im.height; y++) for (let k = 0; k < fw; k++) if (a[(y * fw + k) * 4 + 3] > 128) { x0 = Math.min(x0, k); x1 = Math.max(x1, k); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0 / fw, y0 / im.height, (x1 + 1) / fw, (y1 + 1) / im.height]; }

