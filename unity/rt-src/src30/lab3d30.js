/* lab3d30：企画チャットの試し場（lab/index.html）の3Dの魔物・勇者を取りこんだもの。手で直さず tools/import_lab3d.py で作り直す。
   形は lab/lite/ から種族ごとに、出てきたときに読む。fp30 の「絵を描く所」で window.__labMonDraw を呼ぶ。
   本番側の手直し：__R2 の切り替えを外す・試しのゴブリンを読まない・遠くでも暗くしすぎない・見下ろす戦いで天井の飾りを描かない・体の計算を間引く・灯りの値を1コマ1回だけ読む・勇者6職は層134の形（rt/hero134/）と大きさ */
window.__R2 = 2; try { if (typeof CHR3DON24 !== "undefined" && !CHR3DON24) window.__no3d30 = true; } catch (e) {}   /* タイトルの「キャラ3D OFF」で、3Dの魔物・勇者も2Dの絵に戻す */
window.__labCove = 1; window.__labNoSign = true; window.__labFewOre = true; window.__labGobOff = true;   /* 壁の上を内側へ丸める・看板なし・水晶を3つに1つ・試しのゴブリンは出さない */

/* 試し場：洞窟の飾り（丸い大岩・小石・つらら石・天井のこぶ）。ゴブリンと同じセル塗り＋輪郭線で描く */
window.__labProps3={list:{},make(h3,fb3){const P=[],N=[],C=[],I=[],RK=[];let seed=1;
 const add=(x,y,z,n,c)=>{P.push(x,y,z);const l=Math.hypot(n[0],n[1],n[2])||1;N.push(n[0]/l,n[1]/l,n[2]/l);C.push(c[0],c[1],c[2]);return P.length/3-1;};
 const face=(a,b,c)=>{const ax=P[a*3],ay=P[a*3+1],az=P[a*3+2],ux=P[b*3]-ax,uy=P[b*3+1]-ay,uz=P[b*3+2]-az,vx=P[c*3]-ax,vy=P[c*3+1]-ay,vz=P[c*3+2]-az,fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;
  const nx=N[a*3]+N[b*3]+N[c*3],ny=N[a*3+1]+N[b*3+1]+N[c*3+1],nz=N[a*3+2]+N[b*3+2]+N[c*3+2];if(fx*nx+fy*ny+fz*nz<0)I.push(a,c,b);else I.push(a,b,c);};   /* 外向きにそろえる */
 const ell=(cx,cy,cz,rx,ry,rz,col,bot,wob)=>{const la=8,lo=12,base=P.length/3;seed+=1.7;const sd=seed;
  for(let i=0;i<=la;i++)for(let j=0;j<lo;j++){const th=i/la*Math.PI,ph=j/lo*6.2832;const ux=Math.sin(th)*Math.cos(ph),uy=Math.cos(th),uz=Math.sin(th)*Math.sin(ph);
   const k=1+fb3(ux*1.2+sd,uy*1.2,uz*1.2+sd*0.7)*wob;let x=cx+ux*rx*k,y=cy+uy*ry*k,z=cz+uz*rz*k;let n=[ux/rx,uy/ry,uz/rz];if(bot!=null&&y<bot){y=bot;n=[ux*0.3/rx,-1,uz*0.3/rz];}
   const sh=0.94+0.12*h3(i,j,sd);add(x,y,z,n,col.map(c=>c*sh));}
  for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const j2=(j+1)%lo,a0=base+i*lo+j,a1=base+i*lo+j2,b0=base+(i+1)*lo+j,b1=base+(i+1)*lo+j2;face(a0,b0,a1);face(a1,b0,b1);}};
 return{C:[[0.44,0.4,0.36],[0.37,0.34,0.32],[0.47,0.4,0.32],[0.3,0.27,0.27],[0.27,0.25,0.27]],
  rock(x,fy,z,r,col){ell(x,fy+r*0.42,z,r*1.15,r*0.8,r,col,fy-0.06,0.18);RK.push({k:'boulder',x,z,r:r*1.1});},
  lump(x,y,z,rx,ry,rz,col){ell(x,y,z,rx,ry,rz,col,null,0.22);},
  spike(x,top,z,rad,len,col){const S=10,R=6,base=P.length/3;seed+=2.3;const lean=[(h3(x,z,seed)-0.5)*0.12,(h3(z,x,seed)-0.5)*0.12];
   for(let k=0;k<=R;k++){const t=k/R,rr=rad*Math.pow(1-t,1.15)*(1+0.08*Math.sin(t*6))+0.012,yy=top-len*t;for(let j=0;j<S;j++){const ph=j/S*6.2832;add(x+lean[0]*t+Math.cos(ph)*rr,yy,z+lean[1]*t+Math.sin(ph)*rr,[Math.cos(ph),rad/len*1.2,Math.sin(ph)],col.map(c=>c*(0.62+0.38*t)));}}
   const tip=add(x+lean[0],top-len-0.03,z+lean[1],[0,-1,0],col);
   for(let k=0;k<R;k++)for(let j=0;j<S;j++){const j2=(j+1)%S,a0=base+k*S+j,a1=base+k*S+j2,b0=base+(k+1)*S+j,b1=base+(k+1)*S+j2;face(a0,a1,b0);face(a1,b1,b0);}
   for(let j=0;j<S;j++)face(base+R*S+j,base+R*S+(j+1)%S,tip);},
  done(Rm){window.__labProps3.list[Rm.i]={pos:new Float32Array(P),nrm:new Float32Array(N),col:new Float32Array(C),idx:new Uint32Array(I),rocks:RK};}};}};


/* 試し場：ゴブリン。今のモデルをポリゴンにした「立体版」（関節で動く・輪郭線＋セル塗り・大きい剣）と、前の「板の絵」版 */
(()=>{const im=new Image();im.src="";const FOOT=174/192,SZ=3.56;
 let g=null,seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 window.__lab3d=true;
 /* ---- 立体版のデータ ---- */
 const G3={ok:false};
 (async()=>{try{const r=await Promise.reject("skip30");const buf=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const dv=new DataView(buf),NV=dv.getUint32(4,true),NT=dv.getUint32(8,true);let o=12;
  G3.P0=new Float32Array(buf.slice(o,o+NV*12));o+=NV*12;const n8=new Int8Array(buf.slice(o,o+NV*3));o+=NV*3;G3.N0=Float32Array.from(n8,v=>v/127);
  G3.C=new Uint8Array(buf.slice(o,o+NV*3));o+=NV*3;G3.B=new Uint8Array(buf.slice(o,o+NV*2));o+=NV*2;G3.W=new Uint8Array(buf.slice(o,o+NV));o+=NV;G3.I=new Uint16Array(buf.slice(o,o+NT*6));
  G3.NV=NV;G3.NT=NT;G3.ok=true;}catch(e){window.__labErr="gob3d "+e;}})();
 const rows=a=>[[a[0],a[3],a[6]],[a[1],a[4],a[7]],[a[2],a[5],a[8]]];
 const mt=(A,B)=>{const r=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)r[i][j]+=A[k][i]*B[k][j];return r;};   /* Aの転置×B */
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 function rotFT(u,v){const c=dot(u,v);if(c>0.99999)return[[1,0,0],[0,1,0],[0,0,1]];let ax=crs(u,v);if(c<-0.9999){ax=Math.abs(u[0])<0.9?crs(u,[1,0,0]):crs(u,[0,1,0]);}ax=nrm(ax);const an=Math.acos(Math.max(-1,Math.min(1,c))),s=Math.sin(an),k=1-Math.cos(an),[x,y,z]=ax;
  return[[1-k*(y*y+z*z),-s*z+k*x*y,s*y+k*x*z],[s*z+k*x*y,1-k*(x*x+z*z),-s*x+k*y*z],[-s*y+k*x*z,s*x+k*y*z,1-k*(x*x+y*y)]];}
 const SEG=[null,null,[1,2],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[11,15],[12,13],[13,14],[14,16]];
 function bones(R,R0){const T=[];
  T[0]={M:mt(rows(R.TR),rows(R0.TR)),a:R0.J[0],b:R.J[0]};T[1]={M:mt(rows(R.HR),rows(R0.HR)),a:R0.J[2],b:R.J[2]};
  for(let i=2;i<SEG.length;i++){const [p,q]=SEG[i];T[i]={M:rotFT(nrm(sub(R0.J[q],R0.J[p])),nrm(sub(R.J[q],R.J[p]))),a:R0.J[p],b:R.J[p]};}return T;}
 /* 大きい剣（体に対して誇張・ゴブリンと同じ作り込み）：菱形断面の刃（面取り・樋・明るい刃先）・曲がったつば＋宝石・革巻きの握り・柄頭
    座標は a=刃の向き（握り→切っ先）、b=刃の幅の向き、c=厚みの向き。O は輪郭線用の外向き */
 const SW=(()=>{const V=[],N=[],C=[],O=[];
  const tri=(p0,p1,p2,c0,c1,c2,ctr)=>{const e1=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],e2=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]];let n=crs(e1,e2);const l=Math.hypot(n[0],n[1],n[2]);if(l<1e-9)return;n=[n[0]/l,n[1]/l,n[2]/l];
   const m=[(p0[0]+p1[0]+p2[0])/3-ctr[0],(p0[1]+p1[1]+p2[1])/3-ctr[1],(p0[2]+p1[2]+p2[2])/3-ctr[2]];if(dot(n,m)<0){[p1,p2]=[p2,p1];[c1,c2]=[c2,c1];n=[-n[0],-n[1],-n[2]];}
   [[p0,c0],[p1,c1],[p2,c2]].forEach(([p,c])=>{V.push(p);N.push(n);C.push(c);const o=nrm([p[0]-ctr[0],p[1]-ctr[1],p[2]-ctr[2]]);O.push(o);});};
  const quad=(a,b,c,d,ca,cb,cc,cd,ctr)=>{tri(a,b,c,ca,cb,cc,ctr);tri(a,c,d,ca,cc,cd,ctr);};
  /* 刃 */
  const T=0.024,secA=[0.06,0.12,0.3,0.5,0.68,0.82,0.92,0.985],Wd=a=>a<0.82?0.078-0.016*(a-0.06)/0.76:0.062*Math.max(0,(1.03-a)/0.21);
  const sec=(a)=>{const W=Wd(a),t=T*(a<0.9?1:Math.max(0.25,(1.03-a)/0.13)),fu=a>0.1&&a<0.76?0.55:1.0;
   return[[0,W,0],[0,0.62*W,0.58*t],[0,0.2*W,t],[0,0.07*W,t*fu],[0,-0.07*W,t*fu],[0,-0.2*W,t],[0,-0.62*W,0.58*t],[0,-W,0],[0,-0.62*W,-0.58*t],[0,-0.2*W,-t],[0,-0.07*W,-t*fu],[0,0.07*W,-t*fu],[0,0.2*W,-t],[0,0.62*W,-0.58*t]].map(q=>[a,q[1],q[2]]);};
  const bcol=(q,a)=>{const W=Math.max(Wd(a),1e-3),r=Math.abs(q[1])/W;if(r>0.8)return[0.86,0.9,0.95];if(r>0.45)return[0.66,0.71,0.78];if(r<0.15&&a>0.1&&a<0.76)return[0.34,0.38,0.46];return[0.52,0.57,0.65];};
  for(let k=0;k+1<secA.length;k++){const A=sec(secA[k]),B=sec(secA[k+1]),n=A.length;for(let i=0;i<n;i++){const i2=(i+1)%n;quad(A[i],A[i2],B[i2],B[i],bcol(A[i],secA[k]),bcol(A[i2],secA[k]),bcol(B[i2],secA[k+1]),bcol(B[i],secA[k+1]),[(secA[k]+secA[k+1])/2,0,0]);}}
  {const A=sec(secA[secA.length-1]),tip=[1.04,0,0];for(let i=0;i<A.length;i++){const i2=(i+1)%A.length;tri(A[i],A[i2],tip,[0.86,0.9,0.95],[0.86,0.9,0.95],[0.92,0.95,1],[0.99,0,0]);}}
  {const A=sec(0.06),c0=[0.06,0,0];for(let i=0;i<A.length;i++){const i2=(i+1)%A.length;tri(A[i],A[i2],c0,[0.5,0.52,0.56],[0.5,0.52,0.56],[0.5,0.52,0.56],[0.2,0,0]);}}
  /* 筒（曲線にそって、断面は多角形） */
  const tube=(pts,rad,sides,colF,cap)=>{const R=[];for(let k=0;k<pts.length;k++){const p=pts[k],q=pts[Math.min(pts.length-1,k+1)],o=pts[Math.max(0,k-1)];const t=nrm([q[0]-o[0],q[1]-o[1],q[2]-o[2]]);let ref=Math.abs(t[2])<0.9?[0,0,1]:[1,0,0];const x=nrm(crs(t,ref)),y=crs(t,x);
    const r=rad(k);R.push([...Array(sides)].map((_,i)=>{const an=i/sides*6.2832,ca=Math.cos(an)*r,sa=Math.sin(an)*r;return[p[0]+x[0]*ca+y[0]*sa,p[1]+x[1]*ca+y[1]*sa,p[2]+x[2]*ca+y[2]*sa];}));}
   for(let k=0;k+1<R.length;k++)for(let i=0;i<sides;i++){const i2=(i+1)%sides,c=colF(k,i),c2=colF(k+1,i);const mid=[(pts[k][0]+pts[k+1][0])/2,(pts[k][1]+pts[k+1][1])/2,(pts[k][2]+pts[k+1][2])/2];quad(R[k][i],R[k][i2],R[k+1][i2],R[k+1][i],c,c,c2,c2,mid);}
   if(cap){[0,R.length-1].forEach(k=>{for(let i=0;i<sides;i++){const i2=(i+1)%sides,c=colF(k,i);const inward=k===0?pts[1]:pts[pts.length-2];tri(R[k][i],R[k][i2],pts[k],c,c,c,inward);}});}};
  const ball=(ctr,r,col,sq)=>{const la=7,lo=10;const P=(i,j)=>{const th=i/la*Math.PI,ph=j/lo*6.2832;return[ctr[0]+r*Math.cos(th)*(sq||1),ctr[1]+r*Math.sin(th)*Math.cos(ph),ctr[2]+r*Math.sin(th)*Math.sin(ph)];};
   for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const c=col(i,j);quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),c,c,c,c,ctr);}};
  const gold=[0.86,0.66,0.24],goldD=[0.62,0.44,0.14],goldL=[1.0,0.86,0.45];
  /* つば：まん中は厚い台、両はしは刃の方へ反って玉で終わる */
  {const pts=[];for(let k=0;k<=16;k++){const b=-0.25+0.5*k/16,e=Math.abs(b)/0.25;pts.push([0.025+0.07*e*e*e,b,0]);}
   tube(pts,k=>0.024+0.012*(1-Math.abs(k-8)/8),8,(k,i)=>i%4===1?goldL:(i%4===3?goldD:gold),false);
   ball([0.095,0.25,0],0.036,(i,j)=>i<2?goldL:gold);ball([0.095,-0.25,0],0.036,(i,j)=>i<2?goldL:gold);
   tube([[-0.015,0,0],[0.065,0,0]],k=>0.055,6,(k,i)=>i%2?gold:goldD,true);
   ball([0.025,0,0.05],0.024,(i,j)=>i<3?[1.0,0.35,0.35]:[0.7,0.06,0.1],0.8);ball([0.025,0,-0.05],0.024,(i,j)=>i<3?[1.0,0.35,0.35]:[0.7,0.06,0.1],0.8);}
  /* 握り：革を斜めに巻いた段 */
  {const pts=[];for(let k=0;k<=12;k++)pts.push([-0.02-0.22*k/12,0,0]);
   tube(pts,k=>0.031+(k%2?0.004:0),8,(k,i)=>((k+i)%4<2)?[0.42,0.24,0.12]:[0.3,0.16,0.08],false);}
  tube([[-0.245,0,0],[-0.215,0,0]],k=>0.04,8,(k,i)=>gold,false);
  /* 柄頭 */
  ball([-0.29,0,0],0.052,(i,j)=>i<3?goldL:(i>5?goldD:gold),1.1);
  return{V,N,C,O,n:V.length};})();
 let GL3=null;
 const VS3=`attribute vec3 ap;attribute vec3 an;attribute vec3 ac;attribute vec3 af;varying vec3 vf;uniform mat4 VP;uniform float OW;varying vec3 vc;varying vec3 vn;varying vec3 vw;uniform mat4 MM;uniform mat3 MN;uniform float MON;
   void main(){vec3 p0=ap,n0=an;if(MON>0.5){p0=(MM*vec4(ap,1.0)).xyz;n0=MN*an;}vec3 w=p0+n0*OW;gl_Position=VP*vec4(w,1.0);if(OW>0.0)gl_Position.z+=0.0015*gl_Position.w;vc=ac;vn=n0;vw=p0;vf=af;}`,FS3=`precision mediump float;varying vec3 vc;varying vec3 vn;varying vec3 vw;varying vec3 vf;uniform sampler2D FT;uniform float FI;uniform float AL;uniform highp vec3 EYE;uniform vec3 LT[6];uniform float LF[6];uniform vec3 LC;uniform float OUT;
   void main(){float vd=distance(vw,EYE);if(OUT>0.5){gl_FragColor=vec4(mix(vec3(0.09,0.06,0.04),vec3(0.03,0.04,0.07),smoothstep(18.0,52.0,vd)),1.0);return;}
    vec3 n=normalize(vn);vec3 base=vc;if(vf.z>0.01&&FI>-0.5&&vf.x>0.0&&vf.x<2.0&&vf.y>0.0&&vf.y<1.0){vec4 tx=texture2D(FT,vec2((vf.x+FI)/16.0,vf.y));   /* 顔の表は16マス（9番目から先は試し場で足した顔） */base=mix(base,tx.rgb,tx.a*vf.z);}   /* 顔：2Dの顔の絵をそのまま貼る（形の色だけだとぼやけた） */if(base.g>base.r*0.9&&base.b<base.g*0.6)base*=vec3(0.86,1.0,0.82);   /* 肌は少し緑に寄せる（黄色く見えた） */
    float kd=dot(n,normalize(vec3(0.3,0.9,0.35)));float tb=kd>0.42?1.0:(kd>-0.05?0.74:0.52);
    vec3 hemi=mix(vec3(0.34,0.35,0.47),vec3(0.8,0.8,0.86),n.y*0.5+0.5);
    vec3 c=base*tb*hemi*(0.66+0.3*exp(-vd/16.0));
    vec3 L=vec3(0.0);for(int i=0;i<6;i++){vec3 q=LT[i]-vw;float dd=dot(q,q);float ld=dot(n,q*inversesqrt(dd+0.0001));float tl=0.15+0.85*smoothstep(-0.1,0.55,ld);L+=LC*LF[i]*tl/(1.0+0.16*dd);}   /* 灯りはなめらかに（段にすると、丸い体に白いしみができた） */
    c+=base*L*0.75;vec3 V=normalize(EYE-vw);float rim=pow(1.0-max(dot(n,V),0.0),3.0);c+=vec3(1.0,0.78,0.55)*rim*0.16;
    float sp=pow(max(dot(n,normalize(V+normalize(vec3(0.3,0.9,0.35)))),0.0),40.0);c+=step(0.5,sp)*0.28*step(0.6,base.b)*step(base.r,base.b)*step(base.b-base.r,0.18);   /* 刃のきらり（灰色の金属だけ。青い体に白いしみが出ていた） */
    c=1.0-exp(-c*1.4);c=mix(c,vec3(0.03,0.04,0.07),smoothstep(30.0,70.0,vd));gl_FragColor=vec4(c,AL>0.001?AL:1.0);}`;
 function prog3(gl){const mk=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS3));
  gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS3));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const U={};
  const o={p,U:k=>k in U?U[k]:(U[k]=gl.getUniformLocation(p,k)),ap:gl.getAttribLocation(p,"ap"),an:gl.getAttribLocation(p,"an"),ac:gl.getAttribLocation(p,"ac"),
   pb:gl.createBuffer(),nb:gl.createBuffer(),ob:gl.createBuffer(),cb:gl.createBuffer(),ib:gl.createBuffer()};
  const NV=G3.NV,ns=SW.n;o.NV=NV;o.pos=new Float32Array((NV+ns)*3);o.nor=new Float32Array((NV+ns)*3);o.onr=new Float32Array((NV+ns)*3);
  const col=new Float32Array((NV+ns)*3);for(let i=0;i<NV*3;i++)col[i]=G3.C[i]/255;for(let i=0;i<ns;i++)for(let k=0;k<3;k++)col[(NV+i)*3+k]=SW.C[i][k];
  gl.bindBuffer(gl.ARRAY_BUFFER,o.cb);gl.bufferData(gl.ARRAY_BUFFER,col,gl.STATIC_DRAW);
  const idx=new Uint16Array(G3.NT*3+ns);idx.set(G3.I);for(let i=0;i<ns;i++)idx[G3.NT*3+i]=NV+i;   /* 頂点は65535以内 */
  o.nIdx=idx.length;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);return o;}
 let R0=null;
 function draw3d(o,g,gy,t,moving){const {gl,PB,PM,EYE,VP}=o;
  if(!GL3)GL3=prog3(gl);const Q=GL3;if(!R0)R0=rigSp24("goblin","idle",0);
  const R=moving?rigSp24("goblin","walk",((g.wd||0)/1.3)%0.8):rigSp24("goblin","idle",t*0.6);const T=bones(R,R0);
  const cy=Math.cos(g.yaw),sy=Math.sin(g.yaw),S=window.__labSize&&!window.__labOldSize?0.7*1.82/1.655:1.0,P0=G3.P0,N0=G3.N0,B=G3.B,W=G3.W,pos=Q.pos,nor=Q.nor;
  const place=(x,y,z,i)=>{pos[i]=g.x+(x*cy+z*sy)*S;pos[i+1]=gy+y*S;pos[i+2]=g.z+(-x*sy+z*cy)*S;};
  for(let i=0,NV=G3.NV;i<NV;i++){const px=P0[i*3],py=P0[i*3+1],pz=P0[i*3+2],nx=N0[i*3],ny=N0[i*3+1],nz=N0[i*3+2],w0=W[i]/255;let X=0,Y=0,Z=0,NX=0,NY=0,NZ=0;
   for(let k=0;k<2;k++){const b=T[B[i*2+k]],w=k?1-w0:w0;if(w<0.004)continue;const M=b.M,dx=px-b.a[0],dy=py-b.a[1],dz=pz-b.a[2];
    X+=w*(M[0][0]*dx+M[0][1]*dy+M[0][2]*dz+b.b[0]);Y+=w*(M[1][0]*dx+M[1][1]*dy+M[1][2]*dz+b.b[1]);Z+=w*(M[2][0]*dx+M[2][1]*dy+M[2][2]*dz+b.b[2]);
    NX+=w*(M[0][0]*nx+M[0][1]*ny+M[0][2]*nz);NY+=w*(M[1][0]*nx+M[1][1]*ny+M[1][2]*nz);NZ+=w*(M[2][0]*nx+M[2][1]*ny+M[2][2]*nz);}
   place(X,Y,Z,i*3);const l=Math.hypot(NX,NY,NZ)||1;nor[i*3]=(NX*cy+NZ*sy)/l;nor[i*3+1]=NY/l;nor[i*3+2]=(-NX*sy+NZ*cy)/l;}
  /* 剣：ゲームの「道具」の関節（握り→切っ先、横向き）に合わせる */
  {const h=R.J[34];let u=nrm(sub(R.J[35],R.J[34]));
   /* 床にめりこまない：切っ先（握りから1.02）が床の6cm上より下なら、向きはそのままで刃先を持ち上げる */
   {const tx=h[0]+u[0]*1.02,tz=h[2]+u[2]*1.02,wx=g.x+(tx*cy+tz*sy),wz=g.z+(-tx*sy+tz*cy);let fl=0;try{fl=o.R.Y+o.floorY(o.R,wx,wz-o.R.Z)-gy;}catch(e){}const need=Math.min(0.98,(0.06+Math.max(0,fl)-h[1])/1.02);if(u[1]<need){const hz=Math.hypot(u[0],u[2])||1,k=Math.sqrt(Math.max(0,1-need*need));u=[u[0]/hz*k,need,u[2]/hz*k];}}
   let sd=R.J[36];sd=nrm(sub(sd,[u[0]*dot(sd,u),u[1]*dot(sd,u),u[2]*dot(sd,u)]));const w=crs(u,sd);const base=G3.NV;
   for(let i=0;i<SW.n;i++){const [a,b,c]=SW.V[i],[na,nb,nc]=SW.N[i];const x=h[0]+u[0]*a+sd[0]*b+w[0]*c,y=h[1]+u[1]*a+sd[1]*b+w[1]*c,z=h[2]+u[2]*a+sd[2]*b+w[2]*c;place(x,y,z,(base+i)*3);
    const NX=u[0]*na+sd[0]*nb+w[0]*nc,NY=u[1]*na+sd[1]*nb+w[1]*nc,NZ=u[2]*na+sd[2]*nb+w[2]*nc;nor[(base+i)*3]=NX*cy+NZ*sy;nor[(base+i)*3+1]=NY;nor[(base+i)*3+2]=-NX*sy+NZ*cy;
    const [oa,ob,oc]=SW.O[i],OX=u[0]*oa+sd[0]*ob+w[0]*oc,OY=u[1]*oa+sd[1]*ob+w[1]*oc,OZ=u[2]*oa+sd[2]*ob+w[2]*oc;Q.onr[(base+i)*3]=OX*cy+OZ*sy;Q.onr[(base+i)*3+1]=OY;Q.onr[(base+i)*3+2]=-OX*sy+OZ*cy;}}
  Q.onr.set(nor.subarray(0,G3.NV*3));
  /* 描く前の状態を覚えておく（このあとゲームが板を描く） */
  const lq=PB.A("aq"),qbuf=gl.getVertexAttrib(lq,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
  gl.useProgram(Q.p);gl.uniformMatrix4fv(Q.U("VP"),false,new Float32Array(VP));gl.uniform3fv(Q.U("EYE"),EYE);
  try{const LZ=lz30(o);for(let i=0;i<6;i++){gl.uniform3fv(Q.U("LT["+i+"]"),LZ.LT[i]);gl.uniform1f(Q.U("LF["+i+"]"),LZ.LF[i]);}gl.uniform3fv(Q.U("LC"),LZ.LC);}catch(e){}
  gl.bindBuffer(gl.ARRAY_BUFFER,Q.pb);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(Q.ap);gl.vertexAttribPointer(Q.ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,Q.nb);gl.bufferData(gl.ARRAY_BUFFER,nor,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(Q.an);gl.vertexAttribPointer(Q.an,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,Q.cb);gl.enableVertexAttribArray(Q.ac);gl.vertexAttribPointer(Q.ac,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,Q.ib);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  const nB=G3.NT*3,nS=Q.nIdx-nB;
  gl.bindBuffer(gl.ARRAY_BUFFER,Q.ob);gl.bufferData(gl.ARRAY_BUFFER,Q.onr,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(Q.an,3,gl.FLOAT,false,0,0);
  gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.uniform1f(Q.U("OUT"),1);gl.uniform1f(Q.U("OW"),0.018);gl.drawElements(gl.TRIANGLES,nB,gl.UNSIGNED_SHORT,0);   /* 輪郭線（裏返しの殻） */
  gl.bindBuffer(gl.ARRAY_BUFFER,Q.nb);gl.vertexAttribPointer(Q.an,3,gl.FLOAT,false,0,0);
  gl.cullFace(gl.BACK);gl.uniform1f(Q.U("OUT"),0);gl.uniform1f(Q.U("OW"),0);gl.drawElements(gl.TRIANGLES,Q.nIdx,gl.UNSIGNED_SHORT,0);gl.disable(gl.CULL_FACE);
  [Q.ap,Q.an,Q.ac].forEach(a=>{if(a!==lq)gl.disableVertexAttribArray(a);});
  gl.useProgram(PB.p);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.enableVertexAttribArray(lq);gl.vertexAttribPointer(lq,2,gl.FLOAT,false,0,0);}
 let PT=null;const PB3={};
 function drawProps(o){const {gl,PB,PM,EYE,VP}=o,L=window.__labProps3.list,keys=Object.keys(L).filter(k=>!(typeof LAYER_ON46!=="undefined"&&LAYER_ON46&&o.cur30!=null&&isFinite(+k)&&Math.abs(+k-o.cur30)>1));if(!keys.length||(window.__R2||0)<0.5)return;   /* LAYER_ON46：岩・つららは、層と同じく今の層と前後1層だけ描く（行った層の分が全部、毎コマ描かれていた） */
  if(!PT){const mk=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
   const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS3));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS3));gl.linkProgram(p);const U={};PT={p,U:k=>k in U?U[k]:(U[k]=gl.getUniformLocation(p,k)),ap:gl.getAttribLocation(p,"ap"),an:gl.getAttribLocation(p,"an"),ac:gl.getAttribLocation(p,"ac")};}
  const lq=PB.A("aq"),qbuf=gl.getVertexAttrib(lq,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
  gl.useProgram(PT.p);gl.uniformMatrix4fv(PT.U("VP"),false,new Float32Array(VP));gl.uniform3fv(PT.U("EYE"),EYE);
  try{const LZ=lz30(o);for(let i=0;i<6;i++){gl.uniform3fv(PT.U("LT["+i+"]"),LZ.LT[i]);gl.uniform1f(PT.U("LF["+i+"]"),LZ.LF[i]);}gl.uniform3fv(PT.U("LC"),LZ.LC);}catch(e){}
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  for(const k of keys){const M=L[k];let B=PB3[k];if(!B||B.src!==M){B=PB3[k]={src:M,pb:gl.createBuffer(),nb:gl.createBuffer(),ob:M.onrm?gl.createBuffer():null,cb:gl.createBuffer(),ib:gl.createBuffer(),n:M.idx.length};if(B.ob){gl.bindBuffer(gl.ARRAY_BUFFER,B.ob);gl.bufferData(gl.ARRAY_BUFFER,M.onrm,gl.STATIC_DRAW);}
    gl.bindBuffer(gl.ARRAY_BUFFER,B.pb);gl.bufferData(gl.ARRAY_BUFFER,M.pos,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,B.nb);gl.bufferData(gl.ARRAY_BUFFER,M.nrm,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,B.cb);gl.bufferData(gl.ARRAY_BUFFER,M.col,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,B.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M.idx,gl.STATIC_DRAW);}
   gl.bindBuffer(gl.ARRAY_BUFFER,B.pb);gl.enableVertexAttribArray(PT.ap);gl.vertexAttribPointer(PT.ap,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,B.nb);gl.enableVertexAttribArray(PT.an);gl.vertexAttribPointer(PT.an,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,B.cb);gl.enableVertexAttribArray(PT.ac);gl.vertexAttribPointer(PT.ac,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,B.ib);
   if(B.ob){gl.bindBuffer(gl.ARRAY_BUFFER,B.ob);gl.vertexAttribPointer(PT.an,3,gl.FLOAT,false,0,0);}gl.cullFace(gl.FRONT);gl.uniform1f(PT.U("OUT"),1);gl.uniform1f(PT.U("OW"),M.ow||0.024);gl.drawElements(gl.TRIANGLES,B.n,gl.UNSIGNED_INT,0);
   if(B.ob){gl.bindBuffer(gl.ARRAY_BUFFER,B.nb);gl.vertexAttribPointer(PT.an,3,gl.FLOAT,false,0,0);}gl.cullFace(gl.BACK);gl.uniform1f(PT.U("OUT"),0);gl.uniform1f(PT.U("OW"),0);gl.drawElements(gl.TRIANGLES,B.n,gl.UNSIGNED_INT,0);}
  gl.disable(gl.CULL_FACE);[PT.ap,PT.an,PT.ac].forEach(a=>{if(a!==lq)gl.disableVertexAttribArray(a);});
  gl.useProgram(PB.p);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.enableVertexAttribArray(lq);gl.vertexAttribPointer(lq,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
 /* ===== ほかの魔物も同じ作り方の3Dで描く（ガイコツ・スライム…）。ファイルがある種族だけ。ない種族は今までの絵 ===== */
 const MS={};
 const baseSp=sp=>String(sp||"").replace(/\d+$/,"");
 const SHAPE30={jackal:"kobold",eyespider:"spider",fungus:"spider",elderdragon:"dragon"},GHOST30=/^(ghostslime|ghost|wraitheye|sporewraith)$/;const rigOf=sp=>SHAPE30[sp]||sp;   /* 形を別の種族から借りた子は、動きもその種族のリグで */   /* 勇者の色ちがい（warrior2 など）は同じ形 */
 /* 顔の絵をなめらかに：32マスのドット絵を8倍にのばして、ふちを整える（四角いドットが3Dの中で浮いていた） */
 /* 顔の絵をなめらかに：ドット絵の色ごとに形をなめらかにのばして、いちばん強い色をとる（四角いドットが3Dの中で浮いていた。色はぼかさず、ふちだけ丸く） */
 /* 人の顔を描き直す（DQ8のような、白目・黒目・光・まぶた・眉のある目。ドットの点の目だと表情がなかった）。位置は元のドット絵と同じ */
 function humanFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];
  // ほお
  g.fillStyle="rgba(235,140,130,0.32)";for(const c of[7.5,24.5]){const[x,y]=P(c,18.6);g.beginPath();g.ellipse(x,y,3.0*K,1.6*K,0,0,6.283);g.fill();}
  for(const[c,fl]of[[10.9,1],[20.9,-1]]){const[x,y]=P(c,14.6),w=2.7*K,h=3.6*K;
   g.save();g.beginPath();g.ellipse(x,y,w,h,0,0,6.283);g.fillStyle="#f4f1ea";g.fill();g.clip();   // 白目
   g.fillStyle="#6a4126";g.beginPath();g.ellipse(x-fl*0.25*K,y+0.35*K,1.95*K,2.75*K,0,0,6.283);g.fill();   // 黒目（茶）
   g.fillStyle="#2a170e";g.beginPath();g.ellipse(x-fl*0.25*K,y+0.55*K,1.1*K,1.6*K,0,0,6.283);g.fill();   // ひとみ
   g.fillStyle="#fff";g.beginPath();g.ellipse(x-fl*0.25*K-0.8*K,y-0.6*K,0.62*K,0.75*K,0,0,6.283);g.fill();g.beginPath();g.ellipse(x-fl*0.25*K+0.7*K,y+1.2*K,0.3*K,0.3*K,0,0,6.283);g.fill();   // 光
   g.restore();
   g.strokeStyle="#2a1a12";g.lineCap="round";g.lineWidth=0.9*K;g.beginPath();g.ellipse(x,y,w,h,0,Math.PI*1.08,Math.PI*1.92);g.stroke();   // 上まぶた
   g.lineWidth=0.35*K;g.beginPath();g.ellipse(x,y,w*0.92,h*0.95,0,Math.PI*0.25,Math.PI*0.75);g.stroke();   // 下まぶた
   g.lineWidth=0.75*K;g.beginPath();g.moveTo(x-fl*2.6*K,y-5.0*K);g.quadraticCurveTo(x,y-6.4*K,x+fl*2.4*K,y-5.6*K);g.stroke();}   // 眉
  const[nx,ny]=P(15.6,19.2);g.strokeStyle="rgba(150,85,70,0.7)";g.lineWidth=0.5*K;g.beginPath();g.moveTo(nx,ny-1.4*K);g.quadraticCurveTo(nx+0.9*K,ny,nx-0.3*K,ny+0.5*K);g.stroke();   // 鼻
  const[mx,my]=P(16.2,21.6);g.strokeStyle="#8a3a2e";g.lineWidth=0.6*K;g.beginPath();g.moveTo(mx-1.8*K,my-0.2*K);g.quadraticCurveTo(mx,my+1.1*K,mx+1.8*K,my-0.2*K);g.stroke();}   // 口（少し笑う）
 /* スライムの顔を描き直す（11/28 本人が2D案Bを選んだ：にっこり閉じ目・ωの口・ほお。癒し系） */
 function slimeFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];
  g.fillStyle="rgba(255,120,150,0.55)";for(const c of[5.6,26.4]){const[x,y]=P(c,17.2);g.beginPath();g.ellipse(x,y,2.5*K,1.25*K,0,0,6.283);g.fill();}   // ほお
  g.strokeStyle="#16110d";g.lineCap="round";g.lineJoin="round";g.lineWidth=1.0*K;
  for(const c of[9.6,22.4]){const[x,y]=P(c,14.2);g.beginPath();g.moveTo(x-2.3*K,y+0.9*K);g.quadraticCurveTo(x,y-2.0*K,x+2.3*K,y+0.9*K);g.stroke();}   // にっこりの閉じ目
  const[mx,my]=P(16,17.6);g.lineWidth=0.75*K;g.beginPath();g.moveTo(mx-2.0*K,my-0.3*K);g.quadraticCurveTo(mx-1.0*K,my+1.4*K,mx,my+0.1*K);g.quadraticCurveTo(mx+1.0*K,my+1.4*K,mx+2.0*K,my-0.3*K);g.stroke();}   // ωの口
 /* オークの顔を描き直す（11/28 本人が2D案Aを選んだ：黄色い目・怒った太い眉・への字の口。牙は形で出す） */
 function orcFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];   /* 眉の下の暗いくぼみに、小さく鋭い目。笑って見えないように：目は細く、口は下の歯をむいたうなり */
  for(const[c,fl]of[[9.8,1],[22.2,-1]]){const[x,y]=P(c,13.4);
   g.fillStyle="rgba(15,20,8,0.55)";g.beginPath();g.ellipse(x,y-0.4*K,3.4*K,2.4*K,0,0,6.283);g.fill();   // 目のくぼみの影
   g.fillStyle="#120c06";g.beginPath();g.moveTo(x-fl*2.6*K,y-1.0*K);g.lineTo(x+fl*2.4*K,y+0.1*K);g.lineTo(x+fl*1.6*K,y+1.2*K);g.lineTo(x-fl*2.2*K,y+0.9*K);g.closePath();g.fill();   // 細くつり上がった目のふち
   g.fillStyle="#ff9a1a";g.beginPath();g.moveTo(x-fl*1.9*K,y-0.45*K);g.lineTo(x+fl*1.7*K,y+0.25*K);g.lineTo(x+fl*1.1*K,y+0.8*K);g.lineTo(x-fl*1.6*K,y+0.5*K);g.closePath();g.fill();   // 橙の目
   g.fillStyle="#120c06";g.beginPath();g.ellipse(x+fl*0.1*K,y+0.2*K,0.4*K,0.6*K,0,0,6.283);g.fill();}   // ひとみ
  g.fillStyle="rgba(25,35,12,0.75)";for(const c of[14.5,17.5]){const[x,y]=P(c,17.4);g.beginPath();g.ellipse(x,y,0.8*K,0.6*K,0,0,6.283);g.fill();}   // 鼻の穴
  const[mx,my]=P(16,21.2);g.fillStyle="#1e0c06";g.beginPath();g.moveTo(mx-4.6*K,my-0.8*K);g.lineTo(mx+4.6*K,my-0.8*K);g.lineTo(mx+3.8*K,my+1.4*K);g.lineTo(mx-3.8*K,my+1.4*K);g.closePath();g.fill();   // 歯をむいた口
  g.fillStyle="#e8dcb8";for(let k=-3;k<=3;k++){if(k===0)continue;const x=mx+k*1.15*K;g.beginPath();g.moveTo(x-0.5*K,my+1.3*K);g.lineTo(x+0.5*K,my+1.3*K);g.lineTo(x+0.3*K,my+0.1*K);g.lineTo(x-0.3*K,my+0.1*K);g.closePath();g.fill();}}   // 下の歯
 /* スライム騎兵のゴブリン：騎士きどりの得意げな顔（11/28 本人の指示）。ゴブリンの顔と同じ位置で、半分閉じた目・片方上がった眉・にやりと笑う口。顔の表の9番目のマス */
 function smugGobFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];
  g.fillStyle="#aa2e26";g.beginPath();const[sx,sy]=P(21.5,1.5);g.moveTo(sx,sy);g.lineTo(sx+1.6*K,sy);g.lineTo(sx+2.6*K,sy+7*K);g.lineTo(sx+1.2*K,sy+7*K);g.closePath();g.fill();   // ひたいの傷
  for(const[c,fl]of[[9.6,1],[21.4,-1]]){const[x,y]=P(c,13.8);
   g.fillStyle="#160e0c";g.beginPath();g.ellipse(x,y,3.6*K,2.5*K,0,0,6.283);g.fill();   // 目のふち
   g.save();g.beginPath();g.ellipse(x,y,3.0*K,1.95*K,0,0,6.283);g.clip();
   g.fillStyle="#c42218";g.fillRect(x-3*K,y-2*K,6*K,4*K);g.fillStyle="#ff7814";g.beginPath();g.ellipse(x-fl*0.6*K,y+0.4*K,1.7*K,1.5*K,0,0,6.283);g.fill();g.fillStyle="#ffe250";g.beginPath();g.ellipse(x-fl*0.6*K,y+0.5*K,0.8*K,0.8*K,0,0,6.283);g.fill();   // 赤い目・光る黒目（横目で得意げ）
   g.fillStyle="#160e0c";g.fillRect(x-3.2*K,y-2.2*K,6.4*K,(fl>0?1.9:1.5)*K);g.restore();   // 下ろしたまぶた（半分閉じる）
   g.strokeStyle="#160e0c";g.lineCap="round";g.lineWidth=1.1*K;g.beginPath();if(fl>0){g.moveTo(x-3.4*K,y-3.4*K);g.quadraticCurveTo(x,y-4.6*K,x+3.0*K,y-3.0*K);}else{g.moveTo(x-3.0*K,y-4.8*K);g.quadraticCurveTo(x,y-6.4*K,x+3.4*K,y-5.6*K);}g.stroke();}   // 眉（右の眉だけ上げる）
  g.fillStyle="#be1c1a";for(const c of[8.2,22.6]){const[x,y]=P(c,17.2);g.beginPath();g.moveTo(x-1.4*K,y);g.lineTo(x+1.4*K,y);g.lineTo(x+0.3*K,y+3.2*K);g.lineTo(x-0.3*K,y+3.2*K);g.closePath();g.fill();}   // 戦の化粧
  const[mx,my]=P(16,23.4);g.fillStyle="#160e0c";g.beginPath();g.moveTo(mx-7.6*K,my-0.6*K);g.quadraticCurveTo(mx-1*K,my+2.2*K,mx+8.2*K,my-3.0*K);g.quadraticCurveTo(mx+1*K,my+4.8*K,mx-7.6*K,my-0.6*K);g.fill();   // にやりと上がる口
  g.save();g.beginPath();g.moveTo(mx-6.6*K,my-0.2*K);g.quadraticCurveTo(mx-1*K,my+2.0*K,mx+7.2*K,my-2.4*K);g.quadraticCurveTo(mx+1*K,my+3.6*K,mx-6.6*K,my-0.2*K);g.clip();
   g.fillStyle="#f4ecd6";g.fillRect(mx-8*K,my-4*K,16*K,8*K);g.strokeStyle="#160e0c";g.lineWidth=0.45*K;for(let k=-5;k<=6;k+=1.8){g.beginPath();g.moveTo(mx+k*K,my-3*K);g.lineTo(mx+k*K,my+4*K);g.stroke();}g.restore();}   // 歯
 /* スライム騎兵の乗り物のスライム：怒って構えた顔（11/28 本人「かばう役なのにニコニコは違和感」）。顔の表の10番目のマス */
 function guardSlimeFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];
  g.fillStyle="rgba(255,120,150,0.45)";for(const c of[5.4,26.6]){const[x,y]=P(c,18.6);g.beginPath();g.ellipse(x,y,2.2*K,1.0*K,0,0,6.283);g.fill();}   // ほお（うすく）
  for(const[c,fl]of[[10.2,1],[21.8,-1]]){const[x,y]=P(c,15.8);
   g.save();g.beginPath();g.moveTo(x-fl*4*K,y-4.6*K);g.lineTo(x+fl*3.4*K,y-1.4*K);g.lineTo(x+fl*4*K,y+4*K);g.lineTo(x-fl*4*K,y+4*K);g.closePath();g.clip();   // 眉より下だけ
   g.fillStyle="#120c0a";g.beginPath();g.ellipse(x,y,1.75*K,2.25*K,0,0,6.283);g.fill();g.fillStyle="#fff";g.beginPath();g.ellipse(x-fl*0.5*K,y+0.2*K,0.55*K,0.6*K,0,0,6.283);g.fill();g.restore();   // 黒目と光
   g.strokeStyle="#120c0a";g.lineCap="round";g.lineWidth=1.15*K;g.beginPath();g.moveTo(x-fl*3.4*K,y-4.4*K);g.lineTo(x+fl*2.6*K,y-1.9*K);g.stroke();}   // 怒った眉
  /* かばってできた傷（本人の指示）：右下に爪あと3本（ふさがった明るい筋）。ばんそうこうは本人NG */
  for(let k=0;k<3;k++){const[x0,y0]=P(20.8+k*1.7,26.0-k*0.7),[x1,y1]=P(26.2+k*1.7,18.4-k*0.7);g.lineCap="round";g.strokeStyle="rgba(15,30,60,0.8)";g.lineWidth=1.25*K;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle="#bfe6ff";g.lineWidth=0.45*K;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
  {const[x0,y0]=P(3.8,11.2),[xm,ym]=P(6.6,7.8),[x1,y1]=P(10.4,4.6);g.lineCap="round";g.strokeStyle="rgba(15,30,60,0.8)";g.lineWidth=1.3*K;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xm,ym,x1,y1);g.stroke();g.strokeStyle="#c6e8ff";g.lineWidth=0.5*K;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xm,ym,x1,y1);g.stroke();}   /* 左上のふさがった古い切り傷 */
  const[mx,my]=P(16,21.0);g.strokeStyle="#120c0a";g.lineWidth=0.85*K;g.lineCap="round";g.beginPath();g.moveTo(mx-2.2*K,my+0.9*K);g.quadraticCurveTo(mx,my-1.4*K,mx+2.2*K,my+0.9*K);g.stroke();}   // への字の口
 /* コウモリの顔（11/28 本人が2D案Bを選んだ：つり上がった赤い目・けわしい眉・牙の並ぶ口）。顔の表の11番目のマス */
 function batFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];
  for(const[c,fl]of[[10.6,1],[21.4,-1]]){const[x,y]=P(c,14.0);
   g.fillStyle="#0e0a10";g.beginPath();g.moveTo(x-fl*3.6*K,y-1.6*K);g.lineTo(x+fl*3.0*K,y+0.6*K);g.lineTo(x+fl*1.6*K,y+2.4*K);g.lineTo(x-fl*3.2*K,y+1.4*K);g.closePath();g.fill();
   g.fillStyle="#ff2a3a";g.beginPath();g.moveTo(x-fl*2.6*K,y-0.8*K);g.lineTo(x+fl*2.2*K,y+0.8*K);g.lineTo(x+fl*1.2*K,y+1.7*K);g.lineTo(x-fl*2.3*K,y+0.9*K);g.closePath();g.fill();
   g.fillStyle="#ffd0d0";g.beginPath();g.ellipse(x-fl*0.6*K,y+0.3*K,0.45*K,0.45*K,0,0,6.283);g.fill();}   // つり上がった赤い目
  g.fillStyle="#0e0a10";for(const c of[14.8,17.2]){const[x,y]=P(c,18.6);g.beginPath();g.ellipse(x,y,0.55*K,0.45*K,0,0,6.283);g.fill();}   // 鼻
  const[mx,my]=P(16,22.4);g.fillStyle="#2a0a12";g.beginPath();g.moveTo(mx-4.4*K,my-1.0*K);g.quadraticCurveTo(mx,my+0.6*K,mx+4.4*K,my-1.0*K);g.quadraticCurveTo(mx,my+3.4*K,mx-4.4*K,my-1.0*K);g.fill();   // 口
  g.fillStyle="#f4ecd8";for(let k=-3;k<=3;k++){const x=mx+k*1.15*K,big=Math.abs(k)===2,h=(big?2.6:1.1)*K;g.beginPath();g.moveTo(x-0.5*K,my-0.5*K);g.lineTo(x+0.5*K,my-0.5*K);g.lineTo(x,my-0.5*K+h);g.closePath();g.fill();}}   // 上の牙の列（2本が長い）
 /* コボルトの目（11/28）：形の目玉の上に、琥珀色の目・丸い黒目（犬の目）・光・黒いふち・目の下の涙のすじを描く。顔の表の12番目のマス */
 function koboldFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];   /* 11/28 本人：目を細く鋭く（アーモンド形・上まぶたを重く・目じりを上げる） */
  for(const[c,fl0]of[[9.9,1],[22.1,-1]]){const fl=-fl0;   /* 目じり（外側）を上げる */const[x,y]=P(c,13.1);
   const eye=(rx,ry)=>{g.beginPath();g.moveTo(x-fl*rx*K,y+0.5*ry*K);g.quadraticCurveTo(x-fl*0.1*rx*K,y-1.15*ry*K,x+fl*rx*K,y-0.9*ry*K);g.quadraticCurveTo(x+fl*0.2*rx*K,y+1.25*ry*K,x-fl*rx*K,y+0.5*ry*K);g.closePath();};
   g.fillStyle="#140c08";eye(3.1,1.9);g.fill();
   g.save();eye(2.5,1.35);g.clip();g.fillStyle="#e8901a";g.fillRect(x-3*K,y-3*K,6*K,6*K);g.fillStyle="#ffd050";g.beginPath();g.ellipse(x,y+0.5*K,1.3*K,0.8*K,0,0,6.283);g.fill();
    g.fillStyle="#140c08";g.beginPath();g.ellipse(x+fl*0.2*K,y,0.75*K,0.9*K,0,0,6.283);g.fill();g.fillStyle="#fff";g.beginPath();g.ellipse(x-fl*0.5*K,y-0.35*K,0.4*K,0.4*K,0,0,6.283);g.fill();
    g.fillStyle="rgba(20,12,8,0.85)";g.beginPath();g.moveTo(x-fl*3*K,y-2*K);g.lineTo(x+fl*3*K,y-2.4*K);g.lineTo(x+fl*3*K,y-0.55*K);g.lineTo(x-fl*3*K,y-0.15*K);g.closePath();g.fill();g.restore();   // 重い上まぶた
   g.strokeStyle="rgba(30,18,10,0.75)";g.lineWidth=0.7*K;g.lineCap="round";g.beginPath();g.moveTo(x+fl*2.2*K,y+1.3*K);g.quadraticCurveTo(x+fl*0.6*K,y+3.0*K,x-fl*1.6*K,y+3.8*K);g.stroke();}}   // 目の下のすじ
 /* 吸血鬼の顔（11/28 燕尾服の紳士）：切れ長のつり目（赤い瞳・黒いふち・目の上の影）、細くつり上がった眉、口の片はしを上げた薄い笑い。顔の表の13番目のマス */
 /* 吸血鬼の顔（11/28 本人が見せた絵のイメージ：けわしく寄せた眉・深い目に赤い瞳・長い牙をのぞかせた口）。顔の表の13番目のマス */
 /* 吸血鬼の顔（11/28 本人「顔はかっこよくならんから、いい感じにぼやかして雰囲気良くしたい」）：額から鼻の下までを影に沈め、赤く光る切れ長の目だけを見せる。口は描かない。顔の表の13番目のマス */
 function vampFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);g.save();g.beginPath();g.rect(ox,0,32*K,32*K);g.clip();
  const cx=ox+16*K,gr=g.createLinearGradient(0,4*K,0,25*K);gr.addColorStop(0,"rgba(14,10,20,0.95)");gr.addColorStop(0.55,"rgba(14,10,20,0.9)");gr.addColorStop(0.8,"rgba(14,10,20,0.45)");gr.addColorStop(1,"rgba(14,10,20,0)");
  g.fillStyle=gr;g.fillRect(ox,0,32*K,26*K);   // 顔の上半分を影に（下へ向かってうすく）
  const sd=g.createRadialGradient(cx,14*K,9*K,cx,14*K,17*K);sd.addColorStop(0,"rgba(14,10,20,0)");sd.addColorStop(1,"rgba(14,10,20,0.6)");g.fillStyle=sd;g.fillRect(ox,0,32*K,32*K);   // ふちもうすく沈める
  for(const o of[-1,1]){const x=cx+o*5.6*K,y=15.2*K,ix=x-o*3.0*K,qx=x+o*3.4*K;
   const sl=()=>{g.beginPath();g.moveTo(ix,y+0.5*K);g.quadraticCurveTo(x,y-1.5*K,qx,y-1.4*K);g.quadraticCurveTo(x+o*0.4*K,y+0.7*K,ix,y+0.5*K);g.closePath();};
   g.shadowColor="rgba(255,40,40,0.9)";g.shadowBlur=4*K;g.fillStyle="#c8101c";sl();g.fill();g.fill();g.shadowBlur=0;   // 赤い光のにじみ
   g.fillStyle="#ff4a3a";sl();g.fill();g.fillStyle="#ffd0b0";g.beginPath();g.ellipse(x+o*0.2*K,y-0.35*K,0.9*K,0.32*K,o*-0.15,0,6.283);g.fill();}   // 光る芯
  g.restore();}
 /* 勇者の顔（11/28 本人「不気味の谷みたい」→ 鼻の形をやめ、アニメ寄りの大きな目に）：太い上まつげ・色のある瞳（ハイライト2つ）・目に近い眉・小さな口。顔の表の14番目のマス */
 function heroFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];g.lineCap="round";g.lineJoin="round";
  for(const o of[-1,1]){const[x,y]=P(16+o*5.0,16.0);
   g.save();g.beginPath();g.ellipse(x,y,2.1*K,2.75*K,0,0,6.283);g.clip();
    g.fillStyle="#fbf6f2";g.fillRect(x-3*K,y-3*K,6*K,6*K);
    const gr=g.createLinearGradient(0,y-2.4*K,0,y+2.6*K);gr.addColorStop(0,"#2a160c");gr.addColorStop(0.55,"#6a3a1c");gr.addColorStop(1,"#c07a3a");g.fillStyle=gr;g.beginPath();g.ellipse(x+o*0.15*K,y+0.25*K,1.6*K,2.3*K,0,0,6.283);g.fill();
    g.fillStyle="#1a0c06";g.beginPath();g.ellipse(x+o*0.15*K,y+0.1*K,0.75*K,1.1*K,0,0,6.283);g.fill();
    g.fillStyle="#fff";g.beginPath();g.ellipse(x-0.6*K,y-0.9*K,0.65*K,0.8*K,0,0,6.283);g.fill();g.beginPath();g.arc(x+0.65*K,y+1.15*K,0.32*K,0,6.283);g.fill();g.restore();
   g.strokeStyle="#1e120c";g.lineWidth=1.1*K;g.beginPath();g.moveTo(x-o*2.2*K,y-1.6*K);g.quadraticCurveTo(x,y-3.4*K,x+o*2.5*K,y-2.0*K);g.lineTo(x+o*2.9*K,y-2.4*K);g.stroke();   // 太い上まつげ（目じりではねる）
   g.lineWidth=0.35*K;g.strokeStyle="rgba(60,30,20,0.6)";g.beginPath();g.moveTo(x-o*1.2*K,y+2.6*K);g.quadraticCurveTo(x,y+2.95*K,x+o*1.4*K,y+2.4*K);g.stroke();   // 下まつげ（うすく）
   g.strokeStyle="#4a2a18";g.lineWidth=0.75*K;g.beginPath();g.moveTo(x-o*1.8*K,y-4.4*K);g.quadraticCurveTo(x+o*0.4*K,y-5.1*K,x+o*2.4*K,y-4.6*K);g.stroke();}   // 眉
  const[mx,my]=P(16,22.6);g.strokeStyle="#8a3a2a";g.lineWidth=0.55*K;g.beginPath();g.moveTo(mx-1.0*K,my);g.quadraticCurveTo(mx,my+0.6*K,mx+1.0*K,my);g.stroke();   // 小さな口
  g.fillStyle="rgba(240,120,110,0.22)";for(const o of[-1,1]){g.beginPath();g.ellipse(ox+(16+o*6.6)*K,20.6*K,1.6*K,0.8*K,0,0,6.283);g.fill();}}   // ほおのうすい赤み
 /* 冥王の顔（11/28 2D案B「血の皇帝」）：左（向かって左）は青白い肌に赤く光る切れ長の目と鋭い眉、右はガイコツの目のくぼみの影とひび。顔の表の15番目のマス */
 function underFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);g.save();g.beginPath();g.rect(ox,0,32*K,32*K);g.clip();const P=(c,r)=>[ox+c*K,r*K];g.lineCap="round";
  {const[x,y]=P(10.6,15.4);const sl=()=>{g.beginPath();g.moveTo(x+2.8*K,y+0.4*K);g.quadraticCurveTo(x,y-1.6*K,x-3.2*K,y-1.3*K);g.quadraticCurveTo(x-0.4*K,y+0.9*K,x+2.8*K,y+0.4*K);g.closePath();};
   g.fillStyle="rgba(40,20,40,0.45)";g.beginPath();g.ellipse(x,y-0.6*K,4*K,2.4*K,0,0,6.283);g.fill();
   g.shadowColor="rgba(255,30,40,0.9)";g.shadowBlur=3*K;g.fillStyle="#d0101c";sl();g.fill();g.shadowBlur=0;g.fillStyle="#ff5a40";sl();g.fill();g.fillStyle="#ffd8c0";g.beginPath();g.ellipse(x-0.2*K,y-0.4*K,0.9*K,0.3*K,0.1,0,6.283);g.fill();
   g.strokeStyle="#140a14";g.lineWidth=1.0*K;g.beginPath();g.moveTo(x+2.6*K,y-2.2*K);g.lineTo(x-3.4*K,y-3.8*K);g.stroke();}   // 左：光る目と眉
  {const[x,y]=P(22.0,15.6);const gr=g.createRadialGradient(x,y,0.5*K,x,y,4.2*K);gr.addColorStop(0,"rgba(10,4,8,0.95)");gr.addColorStop(0.6,"rgba(30,14,20,0.7)");gr.addColorStop(1,"rgba(30,14,20,0)");g.fillStyle=gr;g.beginPath();g.ellipse(x,y,4.2*K,4.4*K,0,0,6.283);g.fill();
   g.strokeStyle="rgba(60,40,30,0.7)";g.lineWidth=0.35*K;g.beginPath();g.moveTo(x-1*K,y-4*K);g.lineTo(x-0.2*K,y-6*K);g.lineTo(x+0.6*K,y-7.2*K);g.moveTo(x+2.6*K,y+2.4*K);g.lineTo(x+4*K,y+4.6*K);g.stroke();
   const gr2=g.createRadialGradient(x+1.6*K,y+5.6*K,0.2*K,x+1.6*K,y+5.6*K,3*K);gr2.addColorStop(0,"rgba(30,14,20,0.6)");gr2.addColorStop(1,"rgba(30,14,20,0)");g.fillStyle=gr2;g.beginPath();g.ellipse(x+1.6*K,y+5.6*K,3*K,2.4*K,0,0,6.283);g.fill();}   // 右：目のくぼみ・ひび・ほおの影
  {const[x,y]=P(16.0,15.0);g.strokeStyle="rgba(60,40,40,0.5)";g.lineWidth=0.3*K;g.beginPath();g.moveTo(x,y-8*K);g.lineTo(x+0.3*K,y-3*K);g.lineTo(x-0.2*K,y+2*K);g.lineTo(x+0.2*K,y+9*K);g.stroke();}   // 顔の真ん中の境目
  {const[mx,my]=P(13.4,22.6);g.strokeStyle="#3a0a14";g.lineWidth=0.5*K;g.beginPath();g.moveTo(mx-1.6*K,my+0.2*K);g.quadraticCurveTo(mx,my+0.3*K,mx+2.4*K,my-0.2*K);g.stroke();g.fillStyle="#fffaf2";g.beginPath();g.moveTo(mx-0.6*K,my+0.2*K);g.lineTo(mx+0.1*K,my+0.2*K);g.lineTo(mx-0.25*K,my+1.4*K);g.closePath();g.fill();}   // 薄い唇と牙
  g.restore();}
 /* キノコの眠り顔（11/28 2D案A「ねむりキノコ」）：とじた目（下向きの弧）・まつげ・ほおの赤み・小さな口。顔の表の16番目のマス */
 function mycoFace(g,ox,K){g.clearRect(ox,0,32*K,32*K);const P=(c,r)=>[ox+c*K,r*K];g.lineCap="round";
  for(const o of[-1,1]){const[x,y]=P(16+o*5.2,15.2);g.strokeStyle="#3a2418";g.lineWidth=1.1*K;g.beginPath();g.moveTo(x-2.4*K,y-0.4*K);g.quadraticCurveTo(x,y+1.8*K,x+2.4*K,y-0.4*K);g.stroke();
   g.lineWidth=0.6*K;g.beginPath();g.moveTo(x+o*2.2*K,y-0.2*K);g.lineTo(x+o*3.1*K,y-0.9*K);g.stroke();
   g.fillStyle="rgba(240,110,110,0.5)";g.beginPath();g.ellipse(x+o*1.0*K,y+3.4*K,2.2*K,1.1*K,0,0,6.283);g.fill();}
  const[mx,my]=P(16,20.6);g.fillStyle="#7a3a2a";g.beginPath();g.ellipse(mx,my,0.9*K,0.7*K,0,0,6.283);g.fill();}
 /* REOPEN_ON46（P2 12/1）：顔の絵（4096×256 をぼかして作る）は GL の文脈と関係ない。文脈ごとに作り直すと、朝に歩く画面を開き直すたびに
    本人のパソコンで 0.44秒止まっていた（1.07秒の止まりの4割）。できた絵（canvas）を取っておき、新しい文脈には送り直すだけにする */
 const FA46={cv:null};const faceTex46=(gl,cv)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));return t;};
 window.__faceAtlas46=()=>{if(!FA46.cv)faceAtlasSmooth(null);return FA46.cv;};
 function faceAtlasSmooth(gl){const ON46=typeof REOPEN_ON46!=="undefined"&&REOPEN_ON46;if(ON46&&FA46.cv)return gl?faceTex46(gl,FA46.cv):null;const K=8,W=512*K,H=32*K,out=new ImageData(W,H),up=(m)=>{const a=document.createElement("canvas");a.width=32;a.height=32;const g0=a.getContext("2d"),im=g0.createImageData(32,32);for(let q=0;q<1024;q++){im.data[q*4]=im.data[q*4+1]=im.data[q*4+2]=255;im.data[q*4+3]=m[q];}g0.putImageData(im,0,0);
   const b=document.createElement("canvas");b.width=32*K;b.height=32*K;const g=b.getContext("2d");g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.filter="blur("+(K*0.35)+"px)";g.drawImage(a,0,0,32*K,32*K);return g.getImageData(0,0,32*K,32*K).data;};
  ["goblin","slime","bat","ghost","imp","myconid","orc","human"].forEach((sp,fi)=>{const F=FACE24[sp],cols={};F.rows.forEach((r,y)=>[...r].forEach((ch,k)=>{if(!F.pal[ch])return;(cols[ch]=cols[ch]||new Uint8Array(1024))[y*32+k]=255;}));
   const all=new Uint8Array(1024);Object.values(cols).forEach(m=>m.forEach((v,q)=>{if(v)all[q]=255;}));const A=up(all),U=Object.keys(cols).map(ch=>[F.pal[ch],up(cols[ch])]);
   for(let y=0;y<32*K;y++)for(let x=0;x<32*K;x++){const q=(y*32*K+x)*4;let best=-1,bc=null;for(const[c,m]of U){if(m[q+3]>best){best=m[q+3];bc=c;}}const o=(y*W+fi*32*K+x)*4,a=A[q+3]/255,t=Math.max(0,Math.min(1,(a-0.4)/0.2));
    if(bc){out.data[o]=bc[0];out.data[o+1]=bc[1];out.data[o+2]=bc[2];}out.data[o+3]=t*t*(3-2*t)*255;}});
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");g.putImageData(out,0,0);humanFace(g,7*32*K,K);slimeFace(g,1*32*K,K);orcFace(g,6*32*K,K);smugGobFace(g,8*32*K,K);guardSlimeFace(g,9*32*K,K);batFace(g,10*32*K,K);koboldFace(g,11*32*K,K);vampFace(g,12*32*K,K);heroFace(g,13*32*K,K);underFace(g,14*32*K,K);mycoFace(g,15*32*K,K);
  if(ON46){FA46.cv=cv;if(!gl)return null;}   /* REOPEN_ON46：取っておく（gl なし＝先に作っておくだけ） */
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));return t;}
 /* ===== 四つ足の歩き（11/28）：ゲームのリグは足を動かさないので、脚ごとに「腰→ひざ→足」の2本の骨を入れて、足を床に止めて歩かせる ===== */
 const rotAB=(a,b)=>{a=nrm(a);b=nrm(b);const v=crs(a,b),c=dot(a,b),s=Math.hypot(v[0],v[1],v[2]);if(s<1e-6)return c>0?[1,0,0,0,1,0,0,0,1]:[-1,0,0,0,1,0,0,0,-1];const k=nrm(v),K=[0,-k[2],k[1],k[2],0,-k[0],-k[1],k[0],0],K2=[0,1,2].map(i=>[0,1,2].map(j=>K[i*3]*K[j]+K[i*3+1]*K[3+j]+K[i*3+2]*K[6+j]));
  return[0,1,2,3,4,5,6,7,8].map(q=>{const i=Math.floor(q/3),j=q%3;return(i===j?1:0)+s*K[q]+(1-c)*K2[i][j];});};
 const mv3=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
 const legMark=(sp,M)=>{try{if(!M.pt)return;const R0=rigSp24(rigOf(sp),"idle",0),F=[5,6,7,8].map(i=>R0.J[i]);if(F.some(f=>!f||f[1]>0.2||f[1]<-5)||!R0.J[0]||R0.J[0][1]<0.15)return;   /* 足の関節が4つ床にある子だけ */
   const hipY=R0.J[0][1]*0.82,LEG=new Int8Array(M.NV).fill(-1),LS=new Float32Array(M.NV),rad=Math.max(0.16,Math.min(0.42,Math.abs(F[0][0])*1.2));
   for(let i=0;i<M.NV;i++){const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(y>hipY+0.05)continue;let bi=-1,bd=1e9;F.forEach((f,k)=>{const d=Math.hypot(x-f[0],z-f[2]);if(d<bd){bd=d;bi=k;}});if(bd>rad)continue;LEG[i]=bi;LS[i]=Math.max(0,Math.min(1,(hipY-y)/(hipY-F[bi][1])));}
   const legs=F.map((f,k)=>{const H=[f[0],hipY,f[2]],L=hipY-f[1],front=f[2]>R0.J[0][2],bz=front?-1:1,K=[f[0],hipY-L*0.5,f[2]+bz*L*0.16];return{H,F:f,K,L1:Math.hypot(...sub(K,H)),L2:Math.hypot(...sub(f,K)),bz,L};});
   M.LEG=LEG;M.LS=LS;M.LEGS=legs;}catch(e){}};
 /* 歩きの1歩ぶん：g（0〜1）で対角の2本ずつ。半分は床に止めて後ろへ、半分は持ち上げて前へ。A＝足の前後のふれ（足の長さに対して） */
 const gaitLegs=(M,g,amp=1)=>{if(!M.LEGS)return null;return M.LEGS.map((l,k)=>{const ph=(g+(k===0||k===3?0:0.5))%1,A=l.L*0.32*amp,st=ph<0.5;const u=st?ph/0.5:(ph-0.5)/0.5;const dz=st?A*(1-2*u):A*(-1+2*u*u*(3-2*u)),dy=st?0:l.L*0.22*amp*Math.sin(Math.PI*u);
   const F2=[l.F[0],l.F[1]+dy,l.F[2]+dz],H2=l.H,d=Math.min(Math.hypot(...sub(F2,H2)),(l.L1+l.L2)*0.995),u2=nrm(sub(F2,H2)),a=(l.L1*l.L1-l.L2*l.L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l.L1*l.L1-a*a)),side=nrm(crs(u2,[1,0,0])),pole=dot(side,[0,0,l.bz])<0?side.map(v=>-v):side,K2=[H2[0]+u2[0]*a+pole[0]*h,H2[1]+u2[1]*a+pole[1]*h,H2[2]+u2[2]*a+pole[2]*h];
   return{R1:rotAB(sub(l.K,l.H),sub(K2,H2)),R2:rotAB(sub(l.F,l.K),sub(F2,K2)),H2,K2,l,sK:(l.H[1]-l.K[1])/(l.H[1]-l.F[1])};});};
 window.__labGaitLen=sp=>{const M=MS[baseSp(sp)];return M&&M.LEGS?M.LEGS[0].L*0.32*4:0;};   /* 1歩（1周）で体が進む長さ（形の空間） */
 const lidMark=(sp,M)=>{try{if(kitOf24(rigOf(sp))!=="mimic")return;const a=0.15,ca=Math.cos(a),sa=Math.sin(a),L=new Uint8Array(M.NV);   /* 箱のふたの頂点（ゲームの形と同じ、うしろのちょうつがい y0.48・z-0.36、角度0.15） */
   for(let i=0;i<M.NV;i++){const y=M.P0[i*3+1]-0.48,z=M.P0[i*3+2]+0.36,ly=ca*y-sa*z,lz=sa*y+ca*z;L[i]=ly>-0.04&&lz>-0.06&&M.P0[i*3+1]>0.4?1:0;}M.LID=L;}catch(e){}};
 const faceUV=(sp,M)=>{try{if(/^(ghost|sporewraith)$/.test(sp))return;   /* 目と口を形でくりぬいた子は、顔の絵を貼らない */
 if(sp==="vampire"||sp==="count"){const R=rigSp24(sp,"idle",0),J2=R.J[2],F=new Float32Array(M.NV*3);   /* 吸血鬼：顔の絵（13番目のマス）を小さな頭の前に */
   for(let i=0;i<M.NV;i++){const r=M.C[i*3],gg=M.C[i*3+1],b=M.C[i*3+2];if(r<120)continue;const x=M.P0[i*3]-J2[0],y=M.P0[i*3+1]-J2[1],z=M.P0[i*3+2]-J2[2];if(Math.hypot(x,y,z)>0.27||z<0.04)continue;{const ax=Math.abs(x);if(y>0.105-0.6*Math.max(0,0.06-ax)-0.3*Math.max(0,ax-0.11))continue;}   /* 髪には影を塗らない */const nz=M.N0[i*3+2];if(nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.3));F[i*3]=x/0.34+0.5;F[i*3+1]=0.5-(y+0.01)/0.44;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=12;return;}
  if(sp==="demon"){const R=rigSp24(sp,"idle",0),J2=R.J[2],F=new Float32Array(M.NV*3);   /* 悪魔「宵の公子」（11/28）：吸血鬼と同じ顔の絵（目もとの影と切れ長の光る目）を、青白い肌だけに貼る（白い髪は色で外す） */
   for(let i=0;i<M.NV;i++){const r=M.C[i*3],b=M.C[i*3+2];if(r<60||b-r<14)continue;const x=M.P0[i*3]-J2[0],y=M.P0[i*3+1]-J2[1],z=M.P0[i*3+2]-J2[2];if(Math.hypot(x,y,z)>0.27||z<0.04||y>0.1)continue;const nz=M.N0[i*3+2];if(nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.3));F[i*3]=x/0.34+0.5;F[i*3+1]=0.5-(y+0.01)/0.44;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=12;return;}
  if(sp==="rotlord"||sp==="fungus"||sp==="gargoyle"||sp==="ifrit"||sp==="salamander"||sp==="lord")return;   /* イフリート・火トカゲは目を形で作った（11/28） */
  if(sp==="myconid"){const F=new Float32Array(M.NV*3);   /* キノコ：柄の体の前に眠り顔（16番目のマス） */
   for(let i=0;i<M.NV;i++){const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(z<0.06||y<0.2||y>0.52||Math.abs(x)>0.2||M.C[i*3]<150)continue;const nz=M.N0[i*3+2];if(nz<0.1)continue;const t=Math.max(0,Math.min(1,(nz-0.1)/0.3));F[i*3]=x/0.34+0.5;F[i*3+1]=0.5-(y-0.36)/0.34;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=15;return;}   /* キノコは眠り顔を形で作った・菌糸の巣は蜘蛛の目を形で */
   /* 腐海の主は仮面の穴と光る目を形で作った（スライムの笑顔は貼らない） */
  if(sp==="underlord"||sp==="maou"){const R=rigSp24(sp,"idle",0),J2=R.J[2],F=new Float32Array(M.NV*3);   /* 冥王：左は赤く光る切れ長の目、右はガイコツの目のくぼみ（15番目のマス） */
   for(let i=0;i<M.NV;i++){const r=M.C[i*3];if(r<150)continue;const x=M.P0[i*3]-J2[0],y=M.P0[i*3+1]-J2[1],z=M.P0[i*3+2]-J2[2];if(Math.hypot(x,y,z)>0.27||z<0.04||y>0.12)continue;const nz=M.N0[i*3+2];if(nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.3));F[i*3]=x/0.36+0.5;F[i*3+1]=0.5-(y+0.01)/0.44;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=14;return;}
  if(sp==="knight")return;   /* 騎士はかぶとで顔をかくす（顔の絵は貼らない） */
  if(/^(warrior|thief|hunter|mage|priest)$/.test(sp)){const R=rigSp24(sp,"idle",0),J2=R.J[2],F=new Float32Array(M.NV*3);   /* 勇者（約4頭身の頭）：顔の絵（14番目のマス） */
   for(let i=0;i<M.NV;i++){const r=M.C[i*3];if(r<150)continue;const x=M.P0[i*3]-J2[0],y=M.P0[i*3+1]-J2[1],z=M.P0[i*3+2]-J2[2];if(Math.hypot(x,y,z)>0.26||z<0.05||y>0.12)continue;const nz=M.N0[i*3+2];if(nz<0.1)continue;const t=Math.max(0,Math.min(1,(nz-0.1)/0.3));F[i*3]=x/0.38+0.5;F[i*3+1]=0.5-(y+0.01)/0.44;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=13;return;}
 if(sp==="wolfrider"&&M.B){const R0=rigSp24("wolfrider","idle",0),j0=R0.J[0];for(let i=0;i<M.NV;i++){if(M.P0[i*3+1]>j0[1]+0.3&&M.P0[i*3+2]<j0[2]+0.45){M.B[i*2]=0;M.B[i*2+1]=0;M.W[i]=255;}}}   /* 乗り手の頂点は胴（0番）だけについて動く（狼の頭の骨にも引かれて、乗り手の軸がずれていた） */
 if(sp==="wolfrider"){const R=rigSp24("wolfrider","idle",0),J0=R.J[0],hc=[J0[0],J0[1]+0.96,J0[2]+0.16],F=new Float32Array(M.NV*3);   /* 狼騎兵の乗り手：ゴブリンの顔の絵（1番目のマス）を大きな頭の前に */
   for(let i=0;i<M.NV;i++){const x=M.P0[i*3]-hc[0],y=M.P0[i*3+1]-hc[1],z=M.P0[i*3+2]-hc[2];if(Math.hypot(x,y,z)>0.27||Math.abs(x)>0.24)continue;const nz=M.N0[i*3+2];if(nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.3));F[i*3]=x/0.5+0.5;F[i*3+1]=0.5-(y-0.02)/0.5;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=0;return;}
 if(/^(bat|firebat|eyebat)$/.test(sp)){const R=rigSp24(rigOf(sp),"idle",0),J0=R.J[0],hc=[J0[0],J0[1]+0.17,J0[2]+0.02],F=new Float32Array(M.NV*3),WG=new Int8Array(M.NV),EB=sp==="eyebat",TH=EB?0.29:0.15;M.WHX=EB?0.26:0.13;   /* コウモリ：頭の前に顔の絵（11番目のマス）。羽の頂点にしるし（はばたく） */
   for(let i=0;i<M.NV;i++){const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2],dx=x-J0[0];if(Math.abs(dx)>TH)WG[i]=dx>0?1:-1;if(EB)continue;const d=Math.hypot(x-hc[0],y-hc[1],z-hc[2]);if(d>0.2||WG[i])continue;const nz=M.N0[i*3+2];if(nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.3));F[i*3]=(x-hc[0])/0.34+0.5;F[i*3+1]=0.5-(y-hc[1])/0.34;F[i*3+2]=t*t*(3-2*t);}
   M.F=EB?null:F;M.FI=10;M.WING=WG;return;}
 if(kitOf24(rigOf(sp))==="kobold"){const R=rigSp24(rigOf(sp),"idle",0),J2=R.J[2],OW=new Float32Array(M.NV).fill(1);for(let i=0;i<M.NV;i++){const hx=M.P0[i*3]-J2[0],hy=M.P0[i*3+1]-J2[1],hz=M.P0[i*3+2]-J2[2];if(Math.abs(hx)<0.22&&hy>-0.28&&hy<0.14){const t=Math.max(0,Math.min(1,(hz-0.18)/0.12));OW[i]=1-0.9*t*t*(3-2*t);}if(Math.abs(hx)<0.3&&hy>0.04&&hy<0.36&&hz>0.1)OW[i]=Math.min(OW[i],0.3);if(Math.abs(hx)<0.2&&hy>=0.2&&hy<0.6&&hz>-0.15)OW[i]=Math.min(OW[i],0.3);}M.OWS=OW;}   /* 眉とひたいの線も細く */   /* コボルトの鼻づらは輪郭をほぼ消す */
 const kit=kitOf24(rigOf(sp)),fi=kit==="kobold"?-1:FACEIDX24[kit];if(fi==null||fi<0)return;   /* コボルトは目を形で作ったので絵は貼らない（絵だと顔が浮いた） */const R=rigSp24(rigOf(sp),"idle",0),A=R.HR,J2=R.J[2];if(!J2||J2[1]<-5)return;   /* 頭の空間で、顔の絵のどこに当たるか（ゲームの charCol と同じ式） */
   const F=new Float32Array(M.NV*3),hm=(v)=>[A[0]*v[0]+A[3]*v[1]+A[6]*v[2],A[1]*v[0]+A[4]*v[1]+A[7]*v[2],A[2]*v[0]+A[5]*v[1]+A[8]*v[2]];
   const GRY=/^(slimeknight|berserker)$/.test(sp);   /* かぶとをかぶる子：灰色の金属の頂点には顔を貼らない */
   for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;if(GRY){const r=M.C[i*3],g=M.C[i*3+1],b=M.C[i*3+2];if(Math.max(r,g,b)-Math.min(r,g,b)<28&&r>90)continue;}const hp=hm([M.P0[i*3]-J2[0],M.P0[i*3+1]-J2[1],M.P0[i*3+2]-J2[2]]);if(Math.hypot(hp[0],hp[1],hp[2])>=0.52)continue;const hn=hm([M.N0[i*3],M.N0[i*3+1],M.N0[i*3+2]]),t=Math.max(0,Math.min(1,(hn[2]-0.05)/0.25)),fz=t*t*(3-2*t);
    F[i*3]=hp[0]/0.84+0.5;F[i*3+1]=0.5-hp[1]/0.86;F[i*3+2]=fz;}
   if(sp==="slimeknight")for(let i=0;i<M.NV;i++){if(F[i*3+2]>0||(M.WP&&M.WP[i]))continue;const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2],nz=M.N0[i*3+2];if(y>0.98||z<0.2||nz<0.05)continue;const t=Math.max(0,Math.min(1,(nz-0.05)/0.25));   /* 乗り物のスライムの前の面：となりのマス（+1）に、怒った顔の絵を貼る */
    F[i*3]=1+x/1.3+0.5;F[i*3+1]=0.5-(y-0.42)/1.3;F[i*3+2]=t*t*(3-2*t);}
   M.F=F;M.FI=sp==="slimeknight"?8:fi;if(sp==="slimeknight"){const MO=new Uint8Array(M.NV);for(let i=0;i<M.NV;i++){const r=M.C[i*3],b=M.C[i*3+2];if(M.P0[i*3+1]<0.99&&b>r+30&&!(M.WP&&M.WP[i]))MO[i]=1;}M.MOUNT=MO;}   /* 乗り物のスライムの頂点（乗り手の骨と別に、つぶれる・のびる） */}catch(e){}};
 const loadMon=sp=>{if(MS[sp])return MS[sp];const M=MS[sp]={ok:false};(async()=>{try{const LT=window.__labLite!==false&&!/[?&]full/.test(location.search),r=await fetch((LT&&!window.__heroNew30&&/^(warrior|knight|thief|hunter|mage|priest)$/.test(sp)?"rt/hero134/":LT?"lab/lite/":"lab/")+(sp==="goblin"?"gob3d.bin.gz":"mon_"+sp+".bin.gz"));if(!r.ok)throw new Error(r.status);const buf=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
   const mg=String.fromCharCode(...new Uint8Array(buf.slice(0,4)));
   if(mg==="GB03"){const dv=new DataView(buf),NV=dv.getUint32(4,true),NT=dv.getUint32(8,true),fl=dv.getUint8(12);let o=13;M.pt=fl===1;M.hasW=fl===2;   /* 軽い版 */
    const q=[0,1,2].map(()=>{const a=new Int16Array(buf.slice(o,o+NV*2));o+=NV*2;return a;}),P0=M.P0=new Float32Array(NV*3);let ax=0,ay=0,az=0;for(let i=0;i<NV;i++){ax+=q[0][i];ay+=q[1][i];az+=q[2][i];P0[i*3]=ax*0.0005;P0[i*3+1]=ay*0.0005;P0[i*3+2]=az*0.0005;}
    const nn=[0,1,2].map(()=>{const a=new Int8Array(buf.slice(o,o+NV));o+=NV;return a;});M.N0=new Float32Array(NV*3);for(let i=0;i<NV;i++)for(let k=0;k<3;k++)M.N0[i*3+k]=nn[k][i]/127;
    const cc=[0,1,2].map(()=>{const a=new Uint8Array(buf.slice(o,o+NV));o+=NV;return a;});M.C=new Uint8Array(NV*3);for(let i=0;i<NV;i++)for(let k=0;k<3;k++)M.C[i*3+k]=cc[k][i];
    const b0=new Uint8Array(buf.slice(o,o+NV));o+=NV;const b1=new Uint8Array(buf.slice(o,o+NV));o+=NV;M.B=new Uint8Array(NV*2);for(let i=0;i<NV;i++){M.B[i*2]=b0[i];M.B[i*2+1]=b1[i];}
    M.W=new Uint8Array(buf.slice(o,o+NV));o+=NV;if(M.hasW){M.WP=new Uint8Array(buf.slice(o,o+NV));o+=NV;}
    const u8=new Uint8Array(buf,o),I=M.I=new Uint16Array(NT*3);let pos=0,prev=0;for(let i=0;i<NT*3;i++){let v=0,sh=0,b;do{b=u8[pos++];v+=(b&127)*Math.pow(2,sh);sh+=7;}while(b&128);const d=(v%2)?-(v+1)/2:v/2;prev+=d;I[i]=prev;}
    M.NV=NV;M.NT=NT;faceUV(sp,M);lidMark(sp,M);legMark(sp,M);M.ok=true;return;}
   M.pt=mg==="GB02";M.hasW=mg==="GB1W";
   const dv=new DataView(buf),NV=dv.getUint32(4,true),NT=dv.getUint32(8,true);let o=12;M.P0=new Float32Array(buf.slice(o,o+NV*12));o+=NV*12;const n8=new Int8Array(buf.slice(o,o+NV*3));o+=NV*3;M.N0=Float32Array.from(n8,v=>v/127);
   M.C=new Uint8Array(buf.slice(o,o+NV*3));o+=NV*3;M.B=new Uint8Array(buf.slice(o,o+NV*2));o+=NV*2;M.W=new Uint8Array(buf.slice(o,o+NV));o+=NV;M.I=new Uint16Array(buf.slice(o,o+NT*6));o+=NT*6;
   if(M.hasW)M.WP=new Uint8Array(buf.slice(o,o+NV));M.NV=NV;M.NT=NT;faceUV(sp,M);lidMark(sp,M);legMark(sp,M);M.ok=true;}catch(e){M.bad=1;}})();return M;};
 loadMon("goblin");
 let MP=null;
 /* 歩く画面を閉じて開き直すと（夜明けに閉じる→昼・次の夜に開く）、WebGL の文脈が新しくなる。前の文脈で作った形の網・シェーダーを使い続けると
    描く命令がみな「よその文脈の物」で失敗し、体が消えて名前の札と光だけになっていた（本人のスマホ 11/29 層134「消えたりする」。エージェントO）。
    文脈が変わったら、ここで持っている網・シェーダーを捨てて、新しい文脈で作り直す（形のデータ M.P0 などはそのまま使う） */
 let GLK30=null;const glKeep30=gl=>{if(!gl||gl===GLK30)return;const had=GLK30;GLK30=gl;if(!had)return;MP=null;PT=null;GL3=null;
  Object.keys(PB3).forEach(k=>delete PB3[k]);Object.keys(TB).forEach(k=>delete TB[k]);Object.values(MS).forEach(M=>{if(M)M.g=null;});
  BK30.m.forEach(bkFree);BK30.m.clear();BK30.q.length=0;};   /* 焼いた絵（下の BK30）も前の文脈の物なので捨てて焼き直す */
 /* 指を握る：立ち姿（R0）で、手首から先の指の頂点を、指の付け根の線のまわりに手のひらの方へ曲げた網を作る（指の骨はないので、前腕といっしょに動く）。武器の頂点は曲げない */
 function fistP0(M,R0){const P=M.P0.slice(),Nn=M.N0.slice(),J=R0.J,rot=(v,k,c,s2)=>{const kv=dot(k,v),cr=crs(k,v);return[v[0]*c+cr[0]*s2+k[0]*kv*(1-c),v[1]*c+cr[1]*s2+k[1]*kv*(1-c),v[2]*c+cr[2]*s2+k[2]*kv*(1-c)];};
  for(const h of[5,8]){const W=J[h],E=J[h-1];if(!W||W[1]<-5||!E)continue;const d=nrm(sub(W,E));let n0=J[34]&&J[34][1]>-5&&Math.hypot(...sub(J[34],W))<0.3&&h===8?sub(J[34],W):[-Math.sign(W[0])||-1,0,0.3];
   let n=sub(n0,d.map(v=>v*dot(n0,d)));if(Math.hypot(...n)<1e-4)n=[0,0,1];n=nrm(n);const ax=nrm(crs(d,n)),K=[W[0]+d[0]*0.05,W[1]+d[1]*0.05,W[2]+d[2]*0.05],fb=h===5?17:25;
   for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;const p=[M.P0[i*3],M.P0[i*3+1],M.P0[i*3+2]],q=sub(p,W);if(Math.hypot(...q)>0.32)continue;const t=dot(q,d);if(t<0.03)continue;
    let fd=9;for(let f=0;f<4;f++){const a=J[fb+f*2],b=J[fb+f*2+1];if(!a||a[1]<-5)continue;const ba=sub(b,a),hh=Math.max(0,Math.min(1,dot(sub(p,a),ba)/dot(ba,ba)));fd=Math.min(fd,Math.hypot(...sub(p,[a[0]+ba[0]*hh,a[1]+ba[1]*hh,a[2]+ba[2]*hh])));}
    if(fd>0.075&&t<0.09)continue;const k=Math.max(0,Math.min(1,(t-0.03)/0.1)),an=1.7*k*k*(3-2*k),c=Math.cos(an),s2=Math.sin(an);
    const r=rot(sub(p,K),ax,c,s2);P[i*3]=K[0]+r[0];P[i*3+1]=K[1]+r[1];P[i*3+2]=K[2]+r[2];const nn=rot([M.N0[i*3],M.N0[i*3+1],M.N0[i*3+2]],ax,c,s2);Nn[i*3]=nn[0];Nn[i*3+1]=nn[1];Nn[i*3+2]=nn[2];}}
  M.P0f=P;M.N0f=Nn;}
 const LZ30={now:-1,v:null};
 /* 11/30 V（カクカク）：灯りの値（LT・LF・LC）を gl.getUniform で読むと、そのたびに GPU を待つ（Android で重い）。昼は1コマに26回読んでいた（draw3d と drawProps）。
    1コマに1回だけ読んで使い回す（下の魔物の絵と同じ LZ30）。LZC_ON39=false で前のまま */
 function lz30(o){const {gl,PM}=o,rd=()=>({LT:[0,1,2,3,4,5].map(i=>o.LT?o.LT[i]:gl.getUniform(PM.p,PM.U("LT["+i+"]"))||[0,-999,0]),LF:[0,1,2,3,4,5].map(i=>o.LF?o.LF[i]:gl.getUniform(PM.p,PM.U("LF["+i+"]"))||0),LC:o.LC||gl.getUniform(PM.p,PM.U("LC"))||[1,0.56,0.24]});
  if(o.now==null||(typeof LZC_ON39!=="undefined"&&!LZC_ON39))return rd();if(LZ30.now===o.now&&LZ30.v)return LZ30.v;LZ30.now=o.now;
  const K=PM&&PM.lt39;if(K&&K.now===o.now&&!o.LT)return LZ30.v={LT:K.LT,LF:K.LF,LC:K.LC};   /* fp30 が今コマ決めた灯り（GPU を待たない） */
  return LZ30.v=rd();}
 const SKM46={m:new Float32Array(16),n:new Float32Array(9),a:null,f:-1};let BF46=new Float64Array(0),BK46=new Uint8Array(0);   /* SKIN_ON46：魔物ごとの「位置・向き・大きさ・root」の行列（GPU でかける） */
 /* GSKIN_ON47（P3 12/1）：人型の体の「骨で曲げる」計算も GPU で。骨13本の行列（3行×4）を uniform BN で送り、頂点ごとの骨の番号と重み（ab）・印（ax：乗り物スライム／手の武器／輪郭の太さ）は
    はじめに1回だけ固定の入れ物に入れる。式は CPU（SKIN_ON46 の書き方）と同じ：2本の骨の重み和→乗り物スライム（MOUNT）→ふくらむ（puff）→焼いた武器を手に隠す（WP）→向きを長さ1に。
    輪郭の殻（OW>0）のときだけ向きに OWS をかける（コボルトの鼻づら）。GSK=0 のときは VS3 と同じ計算（前のまま） */
 const VS47=VS3.replace("attribute vec3 af;","attribute vec3 af;attribute vec4 ab;attribute vec3 ax;uniform float GSK;uniform vec4 BN[39];uniform vec4 GQ;uniform vec3 J5;uniform vec3 J8;")
  .replace("void main(){vec3 p0=ap,n0=an;if(MON>0.5){p0=(MM*vec4(ap,1.0)).xyz;n0=MN*an;}",
   "vec3 bp47(int j,vec3 p){vec4 a=BN[j*3],b=BN[j*3+1],c=BN[j*3+2];return vec3(dot(a.xyz,p)+a.w,dot(b.xyz,p)+b.w,dot(c.xyz,p)+c.w);}vec3 bn47(int j,vec3 p){return vec3(dot(BN[j*3].xyz,p),dot(BN[j*3+1].xyz,p),dot(BN[j*3+2].xyz,p));}"+
   "void main(){vec3 p0=ap,n0=an;if(GSK>0.5){int j0=int(ab.x+0.5),j1=int(ab.y+0.5);vec3 x=vec3(0.0),N=vec3(0.0);if(ab.z>0.0){x+=ab.z*bp47(j0,ap);N+=ab.z*bn47(j0,an);}if(ab.w>0.0){x+=ab.w*bp47(j1,ap);N+=ab.w*bn47(j1,an);}"+
   "if(ax.x>0.5){float q2=GQ.x,w2=inversesqrt(q2);x=vec3(ap.x*w2,ap.y*q2,ap.z*w2+GQ.y*ap.y*q2);N=vec3(an.x*q2,an.y*w2-GQ.y*an.z,an.z*q2);}if(GQ.z>0.0){x.x*=GQ.z;x.z*=GQ.z;x.y*=1.0+(GQ.z-1.0)*0.6;}"+
   "if(ax.y>0.5&&GQ.w>-1.5&&(GQ.w<-0.5||abs(ab.x-GQ.w)<0.5))x=abs(ab.x-4.0)<0.5?J5:J8;float l=length(N);if(l>0.0)N/=l;if(OW>0.0)N*=ax.z;p0=x;n0=N;}if(MON>0.5){p0=(MM*vec4(p0,1.0)).xyz;n0=MN*n0;}");
 window.__gsk47st={gpu:0,cpu:0,hit:0,miss:0,err:null};
 /* 体ごとの固定の入れ物（休みの形・向き・骨の番号と重み・印）。M.g に入れる（文脈が失われたら M.g ごと作り直し） */
 function gsk47buf(gl,M,g,fz){if(!g.gab){const NV=M.NV,ab=new Float32Array(NV*4),ax=new Float32Array(NV*3),B=M.B,W=M.W,WP=M.WP,MO=M.MOUNT,OWS=M.OWS,nb=SEG.length;
   for(let i=0;i<NV;i++){const w0=W[i]/255,w1=1-w0,j0=B[i*2],j1=B[i*2+1];ab[i*4]=j0<nb?j0:0;ab[i*4+1]=j1<nb?j1:0;ab[i*4+2]=(w0<0.004||j0>=nb)?0:w0;ab[i*4+3]=(w1<0.004||j1>=nb)?0:w1;ax[i*3]=MO&&MO[i]?1:0;ax[i*3+1]=WP&&WP[i]?1:0;ax[i*3+2]=OWS?OWS[i]:1;}
   const mk=a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b;};g.gab=mk(ab);g.gax=mk(ax);g.gp0=mk(M.P0);g.gn0=mk(M.N0);g.gmk=mk;}
  if(fz&&M.P0f&&!g.gp0f){g.gp0f=g.gmk(M.P0f);g.gn0f=g.gmk(M.N0f||M.N0);}
  return fz&&M.P0f?[g.gp0f,g.gn0f]:[g.gp0,g.gn0];}
 /* その子の骨の数（13本×3行×4）と、乗り物スライム・ふくらむ・隠す手の数。遠い子は CPU と同じく2〜3コマに1回だけ計算し直す（SKC.f） */
 function gsk47calc(rec,R,R0,hideW,fz){const T=bones(R,R0),U=rec.B;for(let j=0;j<T.length&&j<13;j++){const b=T[j],o=j*12;if(!b){for(let k=0;k<12;k++)U[o+k]=0;continue;}const m=b.M,a=b.a;
   for(let r=0;r<3;r++){U[o+r*4]=m[r][0];U[o+r*4+1]=m[r][1];U[o+r*4+2]=m[r][2];U[o+r*4+3]=b.b[r]-(m[r][0]*a[0]+m[r][1]*a[1]+m[r][2]*a[2]);}}
  rec.q[0]=R.sq||1;rec.q[1]=R.sh||0;rec.q[2]=R.puff||0;rec.q[3]=(hideW===true||hideW===1)?-1:(hideW?+hideW:-2);
  const J5=R.J[5]||[0,0,0],J8=R.J[8]||[0,0,0];rec.j5[0]=J5[0];rec.j5[1]=J5[1];rec.j5[2]=J5[2];rec.j8[0]=J8[0];rec.j8[1]=J8[1];rec.j8[2]=J8[2];rec.fz=fz;}
 const GR47={B:new Float32Array(156),q:new Float32Array(4),j5:new Float32Array(3),j8:new Float32Array(3),fz:false};   /* 子の入れ物がないとき（焼くときなど）用 */
 let SKF30=0,SKN30=-1;const skF30=now=>{if(now!==SKN30){SKN30=now;SKF30++;}return SKF30;};
function drawSkin(o,M,X,Y,Z,yaw,S,R,R0,slime,hideW,RT){const {gl,PB,PM,EYE,VP}=o;const X0=X,Y0=Y,Z0=Z,yaw0=yaw,S0=S;X=0;Y=0;Z=0;yaw=0;S=1;   /* まず体の空間で作り、最後に root・向き・大きさ・位置をまとめてかける */
  if(!MP){const mk=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
   let p=null,gs=false;try{p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS47));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS3));gl.bindAttribLocation(p,6,"ab");gl.bindAttribLocation(p,7,"ax");gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));gs=true;}catch(e){window.__gsk47st.err=String(e&&e.message||e).slice(0,200);p=null;}   /* GSKIN_ON47：骨も GPU でできるシェーダー（GSK=0 なら VS3 と同じ）。作れなければ前の VS3 */
   if(!p){p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS3));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS3));gl.linkProgram(p);}
   const U={};MP={p,U:k=>k in U?U[k]:(U[k]=gl.getUniformLocation(p,k)),ap:gl.getAttribLocation(p,"ap"),an:gl.getAttribLocation(p,"an"),ac:gl.getAttribLocation(p,"ac"),af:gl.getAttribLocation(p,"af"),gs,ab:gs?gl.getAttribLocation(p,"ab"):-1,ax:gs?gl.getAttribLocation(p,"ax"):-1};}
  if(!M.g){const NV=M.NV,g={pb:gl.createBuffer(),nb:gl.createBuffer(),cb:gl.createBuffer(),ib:gl.createBuffer(),pos:new Float32Array(NV*3),nor:new Float32Array(NV*3)};const col=new Float32Array(NV*3);for(let i=0;i<NV*3;i++)col[i]=M.C[i]/255;
   gl.bindBuffer(gl.ARRAY_BUFFER,g.cb);gl.bufferData(gl.ARRAY_BUFFER,col,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,M.I,gl.STATIC_DRAW);M.g=g;}
  const fz=o.fist&&!FIST30.has(o.sp);if(fz&&!M.P0f&&!M.pt&&!slime)fistP0(M,R0);   /* 武器を持つ子：指を握った形の網を使う（11/29 本人「持ってない」→「手を握った形で作り直す」） */
  const g=M.g,pos=g.pos,nor=g.nor,cy=Math.cos(yaw),sy=Math.sin(yaw),P0=fz&&M.P0f?M.P0f:M.P0,N0=fz&&M.N0f?M.N0f:M.N0;
  const SKF=skF30(o.now),SKd=Math.hypot(X0-EYE[0],Z0-EYE[2]),SKk=SKd<9?1:SKd<16?2:3,SKa=o.a,SKC=SKa&&(SKa.__sk30&&SKa.__sk30.M===M?SKa.__sk30:(SKa.__sk30={M,bp:new Float32Array(M.NV*3),bn:new Float32Array(M.NV*3),f:-99}));
  const GS=typeof GSKIN_ON47!=="undefined"&&GSKIN_ON47&&typeof SKIN_ON46!=="undefined"&&SKIN_ON46&&MP.gs&&MP.ab>=0&&!slime&&!M.pt&&!o.bk30;   /* GSKIN_ON47：人型（スライム・四つ足以外）は骨も GPU で。遠くの子の絵を焼くとき（bk30）は前のまま CPU（1回きりの計算なので） */
  const GR=GS?(SKC?(SKC.g47||(SKC.g47={B:new Float32Array(156),q:new Float32Array(4),j5:new Float32Array(3),j8:new Float32Array(3),fz:false})):GR47):null;
  if(GS){window.__gsk47st.gpu++;if(SKC&&SKC.gk&&SKF-SKC.f<SKk&&SKF>=SKC.f)window.__gsk47st.hit++;else{window.__gsk47st.miss++;gsk47calc(GR,R,R0,hideW,fz);if(SKC){SKC.f=SKF;SKC.gk=1;}}}else window.__gsk47st.cpu++;   /* 前に計算した骨（同じ回 SKC.f）を使い回すのは CPU のときと同じ決まり */
  const PF=(!GS&&typeof PERF_ON45!=="undefined"&&PERF_ON45&&SKC&&!o.bk30&&window.__pf45inst)?window.__pf45inst(gl,SKa,M,g):null,SK46=typeof SKIN_ON46!=="undefined"&&SKIN_ON46,PFk=PF?(SK46?PF.key(0,0,0,0,1,null,null):PF.key(X0,Y0,Z0,yaw0,S0,RT,rootM(RT))):null,PFs=!!(PF&&SKF-SKC.f<SKk&&SKF>=SKC.f&&PF.same(SKC,PFk));   /* PERF_ON45（perf45）：子ごとの入れ物。前のコマと同じ形（同じ骨の計算・同じ位置と向き）なら計算も送り直しもしない */
  if(GS){}else if(!PFs){   /* GSKIN_ON47：CPU の計算はしない（上で骨だけ計算した） */
  if(SKC&&!SKC.gk&&SKF-SKC.f<SKk&&SKF>=SKC.f){pos.set(SKC.bp);nor.set(SKC.bn);}else{
  if(slime){const sx=R.J[1][0]/0.55,sy2=R.J[1][1]/0.44,sz=R.J[1][2]/0.5,lift=Math.max(0,R.J[0][1]-0.34);   /* スライム：つぶれて、のびて、はねる */
   for(let i=0,NV=M.NV;i<NV;i++){const x=P0[i*3]*sx,y=P0[i*3+1]*sy2+lift,z=P0[i*3+2]*sz;pos[i*3]=X+(x*cy+z*sy)*S;pos[i*3+1]=Y+y*S;pos[i*3+2]=Z+(-x*sy+z*cy)*S;let nx=N0[i*3]/sx,ny=N0[i*3+1]/sy2,nz=N0[i*3+2]/sz;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;nor[i*3]=nx*cy+nz*sy;nor[i*3+1]=ny;nor[i*3+2]=-nx*sy+nz*cy;}}
  else if(M.pt){const B=M.B,W=M.W,hj=R.J[1]&&R.J[1][1]>-5?1:0,MH=mt(rows(R.HR),rows(R0.HR)),GL=R.gait!=null?gaitLegs(M,R.gait,R.gaitAmp||1):null,bob=GL?R.J[0][1]-R0.J[0][1]:0;   /* 人の形でない子：近い関節について動く。頭は頭の回転で回す */
   for(let i=0,NV=M.NV;i<NV;i++){const px=P0[i*3],py=P0[i*3+1],pz=P0[i*3+2],w0=W[i]/255;let x=0,y=0,z=0,NX=N0[i*3],NY=N0[i*3+1],NZ=N0[i*3+2],hw=0;
    if(GL&&M.LEG[i]>=0&&SK46){const G=GL[M.LEG[i]],s=M.LS[i],l=G.l,b=Math.max(0,Math.min(1,(s-G.sK)/0.12+0.5)),R1=G.R1,R2=G.R2,H=l.H,K=l.K,H2=G.H2,K2=G.K2,bb=bob*(1-s);   /* SKIN_ON46：下と同じ式を、配列を作らずに（頂点ごとに8つ配列を作っていた） */
     const ux=px-H[0],uy=py-H[1],uz=pz-H[2],vx=px-K[0],vy=py-K[1],vz=pz-K[2];
     const q1x=H2[0]+(R1[0]*ux+R1[1]*uy+R1[2]*uz),q1y=H2[1]+(R1[3]*ux+R1[4]*uy+R1[5]*uz)+bb,q1z=H2[2]+(R1[6]*ux+R1[7]*uy+R1[8]*uz);
     const q2x=K2[0]+(R2[0]*vx+R2[1]*vy+R2[2]*vz),q2y=K2[1]+(R2[3]*vx+R2[4]*vy+R2[5]*vz)+bb,q2z=K2[2]+(R2[6]*vx+R2[7]*vy+R2[8]*vz);
     const n1x=R1[0]*NX+R1[1]*NY+R1[2]*NZ,n1y=R1[3]*NX+R1[4]*NY+R1[5]*NZ,n1z=R1[6]*NX+R1[7]*NY+R1[8]*NZ,n2x=R2[0]*NX+R2[1]*NY+R2[2]*NZ,n2y=R2[3]*NX+R2[4]*NY+R2[5]*NZ,n2z=R2[6]*NX+R2[7]*NY+R2[8]*NZ;
     x=q1x+(q2x-q1x)*b;y=q1y+(q2y-q1y)*b;z=q1z+(q2z-q1z)*b;NX=n1x+(n2x-n1x)*b;NY=n1y+(n2y-n1y)*b;NZ=n1z+(n2z-n1z)*b;}
    else if(GL&&M.LEG[i]>=0){const G=GL[M.LEG[i]],s=M.LS[i],l=G.l,b=Math.max(0,Math.min(1,(s-G.sK)/0.12+0.5)),p=[px,py,pz],n=[NX,NY,NZ];   /* 脚：腰から上の骨と、ひざから下の骨をなめらかにつなぐ */
     const a1=mv3(G.R1,sub(p,l.H)),q1=[G.H2[0]+a1[0],G.H2[1]+a1[1]+bob*(1-s),G.H2[2]+a1[2]],a2=mv3(G.R2,sub(p,l.K)),q2=[G.K2[0]+a2[0],G.K2[1]+a2[1]+bob*(1-s),G.K2[2]+a2[2]],n1=mv3(G.R1,n),n2=mv3(G.R2,n);
     x=q1[0]+(q2[0]-q1[0])*b;y=q1[1]+(q2[1]-q1[1])*b;z=q1[2]+(q2[2]-q1[2])*b;NX=n1[0]+(n2[0]-n1[0])*b;NY=n1[1]+(n2[1]-n1[1])*b;NZ=n1[2]+(n2[2]-n1[2])*b;}
    else
    for(let k=0;k<2;k++){const j=B[i*2+k],w=k?1-w0:w0;if(w<0.004)continue;const a=R0.J[j],c=R.J[j];if(!a||!c||c[1]<-5||a[1]<-5){x+=w*px;y+=w*py;z+=w*pz;continue;}
     if(j===hj){const dx=px-a[0],dy=py-a[1],dz=pz-a[2];x+=w*(MH[0][0]*dx+MH[0][1]*dy+MH[0][2]*dz+c[0]);y+=w*(MH[1][0]*dx+MH[1][1]*dy+MH[1][2]*dz+c[1]);z+=w*(MH[2][0]*dx+MH[2][1]*dy+MH[2][2]*dz+c[2]);hw+=w;}
     else{x+=w*(px+c[0]-a[0]);y+=w*(py+c[1]-a[1]);z+=w*(pz+c[2]-a[2]);}}
    if(R.lid&&M.LID&&M.LID[i]){const th=R.lid,dy=y-0.48,dz=z+0.36,c2=Math.cos(th),s3=Math.sin(th);y=0.48+dy*c2+dz*s3;z=-0.36+dz*c2-dy*s3;const ny=NY*c2+NZ*s3,nz=NZ*c2-NY*s3;NY=ny;NZ=nz;}   /* 箱のふた：うしろのちょうつがいで回す */
    if(hw>0){const nx=NX,ny=NY,nz=NZ;NX=(1-hw)*nx+hw*(MH[0][0]*nx+MH[0][1]*ny+MH[0][2]*nz);NY=(1-hw)*ny+hw*(MH[1][0]*nx+MH[1][1]*ny+MH[1][2]*nz);NZ=(1-hw)*nz+hw*(MH[2][0]*nx+MH[2][1]*ny+MH[2][2]*nz);}
    if(R.puff){const q=R.puff;x*=q;z*=q;y*=1+(q-1)*0.6;}   /* ふくらむ（胞子の攻撃） */
    if(M.WING&&M.WING[i]&&R.flap!=null){const sg=M.WING[i],a=sg*R.flap,ca=Math.cos(a),sa=Math.sin(a),hx=R.J[0][0]+sg*(M.WHX||0.13),hy=R.J[0][1]+0.05,dx=x-hx,dy=y-hy;x=hx+dx*ca-dy*sa;y=hy+dx*sa+dy*ca;const nx=NX*ca-NY*sa,ny=NX*sa+NY*ca;NX=nx;NY=ny;}   /* 羽：肩のちょうつがいで上下にはばたく */
    pos[i*3]=X+(x*cy+z*sy)*S;pos[i*3+1]=Y+y*S;pos[i*3+2]=Z+(-x*sy+z*cy)*S;const l=Math.hypot(NX,NY,NZ)||1;nor[i*3]=(NX*cy+NZ*sy)/l;nor[i*3+1]=NY/l;nor[i*3+2]=(-NX*sy+NZ*cy)/l;}}
  else if(SK46){const T=bones(R,R0),B=M.B,W=M.W,WP=hideW?M.WP:null,nb=T.length;   /* SKIN_ON46：下と同じ式。骨を平らな数の列にし（m・(p−a)+b ＝ m・p＋(b−m・a)）、長さは hypot でなく sqrt（hypot は遅い） */
   if(BF46.length<nb*12){BF46=new Float64Array(nb*12);BK46=new Uint8Array(nb);}const F=BF46,OK=BK46;
   for(let j=0;j<nb;j++){const b=T[j];OK[j]=b?1:0;if(!b)continue;const m=b.M,o=j*12;F[o]=m[0][0];F[o+1]=m[0][1];F[o+2]=m[0][2];F[o+3]=m[1][0];F[o+4]=m[1][1];F[o+5]=m[1][2];F[o+6]=m[2][0];F[o+7]=m[2][1];F[o+8]=m[2][2];
    F[o+9]=b.b[0]-(m[0][0]*b.a[0]+m[0][1]*b.a[1]+m[0][2]*b.a[2]);F[o+10]=b.b[1]-(m[1][0]*b.a[0]+m[1][1]*b.a[1]+m[1][2]*b.a[2]);F[o+11]=b.b[2]-(m[2][0]*b.a[0]+m[2][1]*b.a[1]+m[2][2]*b.a[2]);}
   const MO=M.MOUNT,pf=R.puff;
   for(let i=0,NV=M.NV;i<NV;i++){const i3=i*3,px=P0[i3],py=P0[i3+1],pz=P0[i3+2],nx=N0[i3],ny=N0[i3+1],nz=N0[i3+2],w0=W[i]/255;let x=0,y=0,z=0,NX=0,NY=0,NZ=0;
    for(let k=0;k<2;k++){const j=B[i*2+k],w=k?1-w0:w0;if(w<0.004||j>=nb||!OK[j])continue;const o=j*12;
     x+=w*(F[o]*px+F[o+1]*py+F[o+2]*pz+F[o+9]);y+=w*(F[o+3]*px+F[o+4]*py+F[o+5]*pz+F[o+10]);z+=w*(F[o+6]*px+F[o+7]*py+F[o+8]*pz+F[o+11]);NX+=w*(F[o]*nx+F[o+1]*ny+F[o+2]*nz);NY+=w*(F[o+3]*nx+F[o+4]*ny+F[o+5]*nz);NZ+=w*(F[o+6]*nx+F[o+7]*ny+F[o+8]*nz);}
    if(MO&&MO[i]){const q2=R.sq||1,w2=1/Math.sqrt(q2);x=px*w2;y=py*q2;z=pz*w2+(R.sh||0)*py*q2;NX=nx*q2;NY=ny*w2-(R.sh||0)*nz;NZ=nz*q2;}
    if(pf){x*=pf;z*=pf;y*=1+(pf-1)*0.6;}
    if(WP&&WP[i]&&(hideW===true||hideW===1||B[i*2]===hideW)){const hh=B[i*2]===4?5:8;x=R.J[hh][0];y=R.J[hh][1];z=R.J[hh][2];}
    pos[i3]=x;pos[i3+1]=y;pos[i3+2]=z;const l=Math.sqrt(NX*NX+NY*NY+NZ*NZ)||1;nor[i3]=NX/l;nor[i3+1]=NY/l;nor[i3+2]=NZ/l;}}
  else{const T=bones(R,R0),B=M.B,W=M.W,WP=hideW?M.WP:null;
   for(let i=0,NV=M.NV;i<NV;i++){const px=P0[i*3],py=P0[i*3+1],pz=P0[i*3+2],nx=N0[i*3],ny=N0[i*3+1],nz=N0[i*3+2],w0=W[i]/255;let x=0,y=0,z=0,NX=0,NY=0,NZ=0;
    for(let k=0;k<2;k++){const b=T[B[i*2+k]],w=k?1-w0:w0;if(w<0.004||!b)continue;const m=b.M,dx=px-b.a[0],dy=py-b.a[1],dz=pz-b.a[2];
     x+=w*(m[0][0]*dx+m[0][1]*dy+m[0][2]*dz+b.b[0]);y+=w*(m[1][0]*dx+m[1][1]*dy+m[1][2]*dz+b.b[1]);z+=w*(m[2][0]*dx+m[2][1]*dy+m[2][2]*dz+b.b[2]);NX+=w*(m[0][0]*nx+m[0][1]*ny+m[0][2]*nz);NY+=w*(m[1][0]*nx+m[1][1]*ny+m[1][2]*nz);NZ+=w*(m[2][0]*nx+m[2][1]*ny+m[2][2]*nz);}
    if(M.MOUNT&&M.MOUNT[i]){const q2=R.sq||1,w2=1/Math.sqrt(q2);x=px*w2;y=py*q2;z=pz*w2+(R.sh||0)*py*q2;NX=nx*q2;NY=ny*w2-(R.sh||0)*nz;NZ=nz*q2;}   /* 乗り物のスライム：乗り手の骨について行かず、はねるときにつぶれる・のびる */
    if(R.puff){const q=R.puff;x*=q;z*=q;y*=1+(q-1)*0.6;}   /* ふくらむ（胞子の攻撃） */
    if(WP&&WP[i]&&(hideW===true||hideW===1||B[i*2]===hideW)){const hh=B[i*2]===4?5:8;x=R.J[hh][0];y=R.J[hh][1];z=R.J[hh][2];}   /* 焼きこんだ武器を隠す（作りこんだ武器に持ちかえるとき）。4＝左手・6＝右手・1＝全部 */   /* 掘るときは持っている武器をしまう */
    pos[i*3]=X+(x*cy+z*sy)*S;pos[i*3+1]=Y+y*S;pos[i*3+2]=Z+(-x*sy+z*cy)*S;const l=Math.hypot(NX,NY,NZ)||1;nor[i*3]=(NX*cy+NZ*sy)/l;nor[i*3+1]=NY/l;nor[i*3+2]=(-NX*sy+NZ*cy)/l;}}
  if(SKC){SKC.bp.set(pos);SKC.bn.set(nor);SKC.f=SKF;SKC.gk=0;}}
  if(!SK46){const RM=rootM(RT),c2=Math.cos(yaw0),s2=Math.sin(yaw0);for(let i=0,NV=M.NV;i<NV;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],nx=nor[i*3],ny=nor[i*3+1],nz=nor[i*3+2];
    if(RM){const a=RM[0]*x+RM[1]*y+RM[2]*z+RT.dx,b=RM[3]*x+RM[4]*y+RM[5]*z+RT.dy,c=RM[6]*x+RM[7]*y+RM[8]*z+RT.dz;x=a;y=b;z=c;const d=RM[0]*nx+RM[1]*ny+RM[2]*nz,e=RM[3]*nx+RM[4]*ny+RM[5]*nz,f=RM[6]*nx+RM[7]*ny+RM[8]*nz;nx=d;ny=e;nz=f;}
    pos[i*3]=X0+(x*c2+z*s2)*S0;pos[i*3+1]=Y0+y*S0;pos[i*3+2]=Z0+(-x*s2+z*c2)*S0;nor[i*3]=nx*c2+nz*s2;nor[i*3+1]=ny;nor[i*3+2]=-nx*s2+nz*c2;}}
  }   /* PERF_ON45：if(!PFs) のおわり */
  const lq=PB?PB.A("aq"):-1,qbuf=PB?gl.getVertexAttrib(lq,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING):null;
  gl.useProgram(MP.p);gl.uniformMatrix4fv(MP.U("VP"),false,new Float32Array(VP));gl.uniform3fv(MP.U("EYE"),EYE);
  if(SK46){const RM=rootM(RT),c2=Math.cos(yaw0),s2=Math.sin(yaw0),Y=[c2,0,s2,0,1,0,-s2,0,c2],R3=RM||[1,0,0,0,1,0,0,0,1],D=RM?[RT.dx,RT.dy,RT.dz]:[0,0,0],A=new Float32Array(9),T=[0,0,0];   /* SKIN_ON46：上の「まとめてかける」と同じ式を、行列にして GPU でかける（体の空間の形はそのまま送る） */
   for(let r=0;r<3;r++){for(let c=0;c<3;c++)A[r*3+c]=Y[r*3]*R3[c]+Y[r*3+1]*R3[3+c]+Y[r*3+2]*R3[6+c];T[r]=Y[r*3]*D[0]+Y[r*3+1]*D[1]+Y[r*3+2]*D[2];}
   const MM=SKM46.m,MN=SKM46.n;for(let r=0;r<3;r++)for(let c=0;c<3;c++){MM[c*4+r]=A[r*3+c]*S0;MN[c*3+r]=A[r*3+c];}MM[12]=X0+T[0]*S0;MM[13]=Y0+T[1]*S0;MM[14]=Z0+T[2]*S0;MM[15]=1;MM[3]=MM[7]=MM[11]=0;
   gl.uniformMatrix4fv(MP.U("MM"),false,MM);gl.uniformMatrix3fv(MP.U("MN"),false,MN);gl.uniform1f(MP.U("MON"),1);SKM46.a=o.bk30?null:o.a;SKM46.f=SKC?SKC.f:-1;}else{gl.uniform1f(MP.U("MON"),0);SKM46.a=null;}   /* SKM46.a・f：この行列がどの子の・どの体の計算のものか（すぐあとの monTool が使う） */
  try{const LZ=(typeof LZC_ON39!=="undefined"&&!LZC_ON39)?(LZ30.now===o.now&&LZ30.v?LZ30.v:(LZ30.now=o.now,LZ30.v={LT:[0,1,2,3,4,5].map(i=>o.LT?o.LT[i]:gl.getUniform(PM.p,PM.U("LT["+i+"]"))||[0,-999,0]),LF:[0,1,2,3,4,5].map(i=>o.LF?o.LF[i]:gl.getUniform(PM.p,PM.U("LF["+i+"]"))||0),LC:o.LC||gl.getUniform(PM.p,PM.U("LC"))||[1,0.56,0.24]})):lz30(o);for(let i=0;i<6;i++){gl.uniform3fv(MP.U("LT["+i+"]"),LZ.LT[i]);gl.uniform1f(MP.U("LF["+i+"]"),LZ.LF[i]);}gl.uniform3fv(MP.U("LC"),LZ.LC);}catch(e){}
  if(MP.gs)gl.uniform1f(MP.U("GSK"),GS?1:0);
  if(GS){const BB=gsk47buf(gl,M,g,GR.fz);gl.uniform4fv(MP.U("BN"),GR.B);gl.uniform4fv(MP.U("GQ"),GR.q);gl.uniform3fv(MP.U("J5"),GR.j5);gl.uniform3fv(MP.U("J8"),GR.j8);   /* GSKIN_ON47：休みの形をそのまま送り（固定）、骨は uniform */
   gl.bindBuffer(gl.ARRAY_BUFFER,BB[0]);gl.enableVertexAttribArray(MP.ap);gl.vertexAttribPointer(MP.ap,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,BB[1]);gl.enableVertexAttribArray(MP.an);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,g.gab);gl.enableVertexAttribArray(MP.ab);gl.vertexAttribPointer(MP.ab,4,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,g.gax);gl.enableVertexAttribArray(MP.ax);gl.vertexAttribPointer(MP.ax,3,gl.FLOAT,false,0,0);}
  else if(PF){if(!PFs)PF.up(gl,pos,nor,SKC,PFk);gl.bindBuffer(gl.ARRAY_BUFFER,PF.pb);gl.enableVertexAttribArray(MP.ap);gl.vertexAttribPointer(MP.ap,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,PF.nb);gl.enableVertexAttribArray(MP.an);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);}else{   /* PERF_ON45：変わった所だけ送る（perf45 の up） */
  gl.bindBuffer(gl.ARRAY_BUFFER,g.pb);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(MP.ap);gl.vertexAttribPointer(MP.ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,g.nb);gl.bufferData(gl.ARRAY_BUFFER,nor,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(MP.an);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);}
  gl.bindBuffer(gl.ARRAY_BUFFER,g.cb);gl.enableVertexAttribArray(MP.ac);gl.vertexAttribPointer(MP.ac,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ib);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
  if(MP.af>=0){if(M.F&&window.__labFaceTex!==false&&!/[?&]noface/.test(location.search)){if(!g.fb){g.fb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.fb);gl.bufferData(gl.ARRAY_BUFFER,M.F,gl.STATIC_DRAW);}gl.bindBuffer(gl.ARRAY_BUFFER,g.fb);gl.enableVertexAttribArray(MP.af);gl.vertexAttribPointer(MP.af,3,gl.FLOAT,false,0,0);
    if(!gl.__facet3){gl.__facet3=faceAtlasSmooth(gl);}
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,gl.__facet3);gl.uniform1i(MP.U("FT"),3);gl.uniform1f(MP.U("FI"),M.FI);gl.activeTexture(gl.TEXTURE0);}
   else{gl.disableVertexAttribArray(MP.af);gl.vertexAttrib3f(MP.af,0,0,0);gl.uniform1f(MP.U("FI"),-1);}}
  const sa37=o.see37>0&&o.see37<0.99?o.see37:0;   /* SEE_ON37（fp30）：カメラと戦いの間に入った大きい子は薄く描く（11/29夜 竜の翼が勇者を隠した。エージェントS） */
  if(!o.alpha&&!sa37){if(GS){}else if(M.OWS&&PF){   /* GSKIN_ON47：輪郭の細い所はシェーダーで（ax.z） */PF.upO(gl,M.OWS);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);}else if(M.OWS){if(!g.ob)g.ob=gl.createBuffer();const ob=g.obA||(g.obA=new Float32Array(M.NV*3));for(let i=0;i<M.NV;i++){const k=M.OWS[i];ob[i*3]=nor[i*3]*k;ob[i*3+1]=nor[i*3+1]*k;ob[i*3+2]=nor[i*3+2]*k;}gl.bindBuffer(gl.ARRAY_BUFFER,g.ob);gl.bufferData(gl.ARRAY_BUFFER,ob,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);}   /* 輪郭を細くする所（コボルトの鼻づら：顔の中に黒い線が出た） */
   gl.cullFace(gl.FRONT);gl.uniform1f(MP.U("OUT"),1);gl.uniform1f(MP.U("OW"),0.018*Math.sqrt(S0));gl.drawElements(gl.TRIANGLES,M.NT*3,gl.UNSIGNED_SHORT,0);
   if(M.OWS&&!GS){gl.bindBuffer(gl.ARRAY_BUFFER,PF?PF.nb:g.nb);gl.vertexAttribPointer(MP.an,3,gl.FLOAT,false,0,0);}}   /* すける子は輪郭の殻を描かない（中から黒く見える） */
  if(sa37){gl.cullFace(gl.BACK);gl.uniform1f(MP.U("OUT"),0);gl.uniform1f(MP.U("OW"),0);gl.uniform1f(MP.U("AL"),0);
   /* 薄く描く：先に奥行きだけ描いて（色は描かない）、同じ形を LEQUAL で一番手前の面だけ色を重ねる。そのまま半透明で描くと、
      翼の裏・反対の翼・体の中が重なって透けて、ぐちゃっと見える。輪郭の殻は描かない（薄い体に黒い線だけ残る）。
      重ね方は blendColor の定数の濃さ（シェーダーは変えない） */
   gl.colorMask(false,false,false,false);gl.drawElements(gl.TRIANGLES,M.NT*3,gl.UNSIGNED_SHORT,0);gl.colorMask(true,true,true,true);
   gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,sa37*(o.alpha||1));
   gl.drawElements(gl.TRIANGLES,M.NT*3,gl.UNSIGNED_SHORT,0);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);}
  else{const al=o.alpha||0;if(al){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}gl.uniform1f(MP.U("AL"),al);   /* すけて見える子（霊） */
  gl.cullFace(gl.BACK);gl.uniform1f(MP.U("OUT"),0);gl.uniform1f(MP.U("OW"),0);gl.drawElements(gl.TRIANGLES,M.NT*3,gl.UNSIGNED_SHORT,0);gl.disable(gl.CULL_FACE);gl.uniform1f(MP.U("AL"),0);if(al)gl.disable(gl.BLEND);}
  if(MP.af>=0&&MP.af!==lq){gl.disableVertexAttribArray(MP.af);gl.vertexAttrib3f(MP.af,0,0,0);}
  if(SK46)gl.uniform1f(MP.U("MON"),0);   /* SKIN_ON46：道具（toolDraw）も同じプログラムで、世界の座標のまま送るので戻す */
  if(GS){gl.uniform1f(MP.U("GSK"),0);[MP.ab,MP.ax].forEach(a=>{if(a!==lq)gl.disableVertexAttribArray(a);});}   /* GSKIN_ON47：道具は骨なし。骨の入れ物は外す（道具の点の数と合わない） */
  [MP.ap,MP.an,MP.ac].forEach(a=>{if(a!==lq)gl.disableVertexAttribArray(a);});if(PB){gl.useProgram(PB.p);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.enableVertexAttribArray(lq);gl.vertexAttribPointer(lq,2,gl.FLOAT,false,0,0);}}
 /* 魔物の道具：剣（ゴブリンと同じ作り込みの剣）と、つるはし。リグの道具の関節に合わせる */
 const TB={};function toolDraw(q,V,N,O,C,n,mm){const {gl,PB}=q;if(!n)return;if(!TB.pb){TB.pb=gl.createBuffer();TB.nb=gl.createBuffer();TB.ob=gl.createBuffer();TB.cb=gl.createBuffer();}
  const lq=PB?PB.A("aq"):-1,qbuf=PB?gl.getVertexAttrib(lq,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING):null;gl.useProgram(MP.p);if(mm)gl.uniform1f(MP.U("MON"),1);   /* mm（TOOL_ON46）：体の空間で作った道具に、体と同じ行列（SKM46）を GPU でかける */
  const PFT=(typeof PERF_ON45!=="undefined"&&PERF_ON45&&q.a&&!q.bk30&&window.__pf45tool)?window.__pf45tool(gl,q.a):null;   /* PERF_ON45（perf45）：子ごとの道具の入れ物。前のコマと同じ所は送らない */
  const bind=PFT?(b,arr,loc)=>{PFT.use(gl,b===TB.pb?0:b===TB.cb?1:b===TB.ob?2:3,arr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);}:(b,arr,loc)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);};
  bind(TB.pb,V,MP.ap);bind(TB.cb,C,MP.ac);bind(TB.ob,O,MP.an);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  const sa37=q.see37>0&&q.see37<0.99?q.see37:0;   /* 薄く描く子（SEE_ON37）の道具も同じ濃さ。輪郭は描かない */
  if(!sa37){gl.uniform1f(MP.U("OUT"),1);gl.uniform1f(MP.U("OW"),0.016);gl.drawArrays(gl.TRIANGLES,0,n);}   /* 道具は裏表がまちまちなので、輪郭は両面で太らせる */
  else{gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,sa37);}
  bind(TB.nb,N,MP.an);gl.uniform1f(MP.U("OUT"),0);gl.uniform1f(MP.U("OW"),0);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);gl.drawArrays(gl.TRIANGLES,0,n);gl.disable(gl.POLYGON_OFFSET_FILL);
  if(sa37){gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}if(mm)gl.uniform1f(MP.U("MON"),0);
  [MP.ap,MP.an,MP.ac].forEach(a=>{if(a!==lq)gl.disableVertexAttribArray(a);});if(PB){gl.useProgram(PB.p);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.enableVertexAttribArray(lq);gl.vertexAttribPointer(lq,2,gl.FLOAT,false,0,0);}}
 /* 道具：剣（ゴブリンと同じ作り込み）・弓（役目が bow／snipe の子）・杖（魔法の子）・つるはし（掘るとき）。リグの空間で作って、体と同じ root・向き・大きさで置く */
 /* ===== 握った手（11/29 夜 本人「手を握った形で作り直す」）：武器を持つ人型は、指の関節を手のひらへ曲げたリグで網を取る（tools/rebuild.sh）。
    指の骨はないので、網の指は前腕といっしょに動く。ここに入っている子は fistP0（あとから曲げる）を使わない ===== */
 const FIST30=new Set(["goblin","berserker","emberskel","gobx","goldkobold","jackal","kobold","skeleton","webgoblin","orc","sapper","minerorc","imp","lich","ogremage","shaman","bonewarden","slimeknight","human"]);
 {const RF=rigSp24;rigSp24=function(sp0,mode,t){const R=RF(sp0,mode,t);if(!FIST30.has(sp0)||!R||!R.J||window.__noFistRig)return R;const J=R.J.map(v=>v&&v.slice()),
   rot=(v,k,an)=>{const c=Math.cos(an),s2=Math.sin(an),kv=dot(k,v),cr=crs(k,v);return[v[0]*c+cr[0]*s2+k[0]*kv*(1-c),v[1]*c+cr[1]*s2+k[1]*kv*(1-c),v[2]*c+cr[2]*s2+k[2]*kv*(1-c)];};
  for(const h of[5,8]){const W=J[h],E=J[h-1];if(!W||W[1]<-5||!E||E[1]<-5)continue;const d=nrm(sub(W,E));const n0=[-(Math.sign(W[0])||1),0,0];   /* 握りは前向き（剣は刃を前下へ）なので、指は体の内側へ曲げて前向きの柄を包む */
   let n=sub(n0,d.map(v=>v*dot(n0,d)));if(Math.hypot(...n)<1e-4)n=[0,0,1];n=nrm(n);const ax=nrm(crs(d,n)),fb=h===5?17:25;
   for(let f=0;f<4;f++){const a=J[fb+f*2],b=J[fb+f*2+1];if(!a||a[1]<-5||!b||b[1]<-5)continue;const va=rot(sub(a,W),ax,0.55),A2=[W[0]+va[0],W[1]+va[1],W[2]+va[2]],vb=rot(sub(b,a),ax,/kobold|jackal/.test(sp0)?2.6:1.9);   /* コボルト系は爪が手の外へ出ないよう深く握る */J[fb+f*2]=A2;J[fb+f*2+1]=[A2[0]+vb[0],A2[1]+vb[1],A2[2]+vb[2]];}}
  return Object.assign({},R,{J});};}
 /* ===== 武器の網（11/29 本人「持ち方とか親和性とか変」→「全部作り直す」）：体と同じ作り方（形の式→網）で作った武器を lab/lite/wpn30.bin.gz から読む（tools/gen_wpn.py）=====
    材質：0 刃 1 金具 2 握り 3 木 4 宝石 5 角 6 盾の面 7 玉 8 布 9 鉄。色は WPAL30（段と種族）で付ける */
 const WPM30={ok:false};(async()=>{try{const r=await fetch("lab/lite/wpn30.bin.gz");if(!r.ok)return;const b=await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();const dv=new DataView(b);let o=8;const n=dv.getUint32(4,true);
   for(let k=0;k<n;k++){const L=dv.getUint8(o);o+=1;const nm=new TextDecoder().decode(new Uint8Array(b,o,L));o+=L;const NV=dv.getUint32(o,true),NT=dv.getUint32(o+4,true);o+=8;
    const P=new Float32Array(NV*3);for(let i=0;i<NV*3;i++)P[i]=dv.getInt16(o+i*2,true)/4000;o+=NV*6;const N=new Float32Array(NV*3);for(let i=0;i<NV*3;i++)N[i]=dv.getInt8(o+i)/127;o+=NV*3;
    const Mt=new Uint8Array(b.slice(o,o+NV));o+=NV;const Sh=new Uint8Array(b.slice(o,o+NV));o+=NV;const I=new Uint16Array(NT*3);for(let i=0;i<NT*3;i++)I[i]=dv.getUint16(o+i*2,true);o+=NT*6;WPM30[nm]={P,N,Mt,Sh,I,NT};}
   WPM30.ok=true;}catch(e){}})();
 const wpCol30=(PL,t,orb)=>[PL.blade,PL.trim,PL.grip,PL.wood,PL.gem,[0.86,0.8,0.66],[[0.55,0.36,0.2],[0.24,0.38,0.7],[0.2,0.14,0.26]][t-1],orb||[0.55,0.85,1.0],[0.74,0.64,0.46],[0.42,0.42,0.46]];
 /* 持ち方：斧はふだん肩にかつぐ（腕の関節を動かして、体の網もいっしょに動く） */
 const holdPose30=(R,kind,st,mode,k0)=>{if(!kind&&!R.__sh)return R;if(!R.J[8]||R.J[8][1]<-5)return R;
  const J=R.J.map(v=>v&&v.slice()),blade=/^(sword|dagger|axe|spear|club)$/.test(kind||"");let hj=8;if(blade&&J[34]&&J[34][1]>-5){const d5=Math.hypot(...sub(J[34],J[5])),d8=Math.hypot(...sub(J[34],J[8]));hj=d8<d5?8:5;}
  const hands=kind==="bow"?[5]:kind==="fist"?[5,8]:kind==="staff"?[8]:blade?[hj]:[];let carry=null;
  if(kind==="axe"&&mode!=="mine"&&(!st||/^(idle|walk|run|tired)$/.test(st))){   /* 斧はふだん肩にかつぐ：腕・指・持つ所をいっしょに動かす */
   const Sh=J[hj-2],side=Math.sign(Sh[0])||1,old=J[hj].slice(),H=[Sh[0]-side*0.05,Sh[1]-0.2,Sh[2]+0.2],E=[Sh[0]+side*0.1,Sh[1]-0.32,Sh[2]+0.02];J[hj-1]=E;J[hj]=H;const dl=sub(H,old);
   for(let i=17;i<37;i++)if(J[i]&&J[i][1]>-5&&Math.hypot(...sub(J[i],old))<0.3)J[i]=[J[i][0]+dl[0],J[i][1]+dl[1],J[i][2]+dl[2]];carry={u:nrm([side*0.18,0.9,-0.3]),side};}
  if(/^(spear|dagger|fist)$/.test(kind||"")&&/^(windup|strike|recover)$/.test(st||"")){   /* 突く（槍・短剣）となぐる（こて）：手を引いて、前へまっすぐのばす。剣・斧・こん棒は今までどおり振る */
   const k=Math.max(0,Math.min(1,k0||0)),h=kind==="fist"?8:hj,Sh=J[h-2],side=Math.sign(Sh[0])||1,old=J[h].slice(),reach=kind==="spear"?0.42:kind==="dagger"?0.34:0.52,dy=kind==="dagger"?-0.24:kind==="fist"?-0.04:-0.14;   /* 11/29 なぐる手が体に隠れたので、遠く・高く */
   const back=[Sh[0]+side*0.06,Sh[1]+dy,Sh[2]-0.12],front=[Sh[0]-side*0.04,Sh[1]+dy+0.04,Sh[2]+reach],ez=e=>e*e*(3-2*e);
   const H=st==="windup"?back.map((v,i)=>old[i]+(v-old[i])*ez(k)):st==="strike"?back.map((v,i)=>v+(front[i]-v)*ez(Math.min(1,k*1.6))):front.map((v,i)=>v+(old[i]-v)*ez(k));
   const E=[(Sh[0]+H[0])/2+side*0.12,(Sh[1]+H[1])/2-0.1,(Sh[2]+H[2])/2-0.05];J[h-1]=E;J[h]=H;const dl=sub(H,old);
   for(let i=17;i<37;i++)if(J[i]&&J[i][1]>-5&&Math.hypot(...sub(J[i],old))<0.3)J[i]=[J[i][0]+dl[0],J[i][1]+dl[1],J[i][2]+dl[2]];}
  const palm={};for(const h of hands){const e=J[h-1],d=nrm(sub(J[h],e)),P=[J[h][0]+d[0]*0.035,J[h][1]+d[1]*0.035,J[h][2]+d[2]*0.035];palm[h]=P;   /* 手のひら */
}
  return Object.assign({},R,{J,carry,palm,hj});};
 function monTool(q,R,X,Y,Z,yaw,S,mode,kind,RT,st){
  /* TOOL_ON46（P2 12/1）：道具の形は毎コマ作り直していた（剣・盾の網を骨に合わせて組み、配列を作って送る）。体と同じ行列（SKM46）を GPU でかけることにして、
     道具は「体の空間」で作る。体の形を計算し直したコマ（遠い子は2〜3コマに1回）だけ作り直し、ほかのコマは前の形をそのまま描く＝体と道具の動きがそろう */
  const T46=typeof TOOL_ON46!=="undefined"&&TOOL_ON46&&typeof SKIN_ON46!=="undefined"&&SKIN_ON46&&q.a&&!q.bk30&&SKM46.a===q.a,k46=T46?mode+"|"+kind+"|"+(q.shield?1:0)+"|"+(q.fist?1:0)+"|"+(q.sp||""):null;
  if(T46){const c=q.a.__tl46;if(c&&c.k===k46&&c.f===SKM46.f&&SKM46.f>=0){if(c.n)toolDraw(q,c.V,c.N,c.O,c.C,c.n,1);return;}X=0;Y=0;Z=0;yaw=0;S=1;RT=null;}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),RM=rootM(RT),
   rt=p=>RM?[RM[0]*p[0]+RM[1]*p[1]+RM[2]*p[2]+RT.dx,RM[3]*p[0]+RM[4]*p[1]+RM[5]*p[2]+RT.dy,RM[6]*p[0]+RM[7]*p[1]+RM[8]*p[2]+RT.dz]:p,rn=n=>RM?[RM[0]*n[0]+RM[1]*n[1]+RM[2]*n[2],RM[3]*n[0]+RM[4]*n[1]+RM[5]*n[2],RM[6]*n[0]+RM[7]*n[1]+RM[8]*n[2]]:n,
   W=p0=>{const p=rt(p0);return[X+(p[0]*cy+p[2]*sy)*S,Y+p[1]*S,Z+(-p[0]*sy+p[2]*cy)*S];},WN=n0=>{const n=rn(n0);return[n[0]*cy+n[2]*sy,n[1],-n[0]*sy+n[2]*cy];};
  const V=[],N=[],O=[],C=[];const push=(p,n,o,c)=>{const w=W(p),a=WN(n),b=WN(o);V.push(...w);N.push(...a);O.push(...b);C.push(...c);};
  const tube=(p0,p1,r0,r1,col,seg=8,cap=true)=>{const d=nrm(sub(p1,p0)),t=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0],e1=nrm(crs(d,t)),e2=crs(d,e1);for(let k=0;k<seg;k++){const A0=k/seg*6.2832,A1=(k+1)/seg*6.2832,r=(A,p,rr)=>{const n=[e1[0]*Math.cos(A)+e2[0]*Math.sin(A),e1[1]*Math.cos(A)+e2[1]*Math.sin(A),e1[2]*Math.cos(A)+e2[2]*Math.sin(A)];return[[p[0]+n[0]*rr,p[1]+n[1]*rr,p[2]+n[2]*rr],n];};
    const q0=r(A0,p0,r0),q1=r(A1,p0,r1===undefined?r0:r0),q2=r(A0,p1,r1),q3=r(A1,p1,r1);[[q0,q2,q1],[q1,q2,q3]].forEach(T=>T.forEach(([p,n])=>push(p,n,n,col)));if(cap){const c0=[p1[0]+d[0]*r1*0.6,p1[1]+d[1]*r1*0.6,p1[2]+d[2]*r1*0.6];push(q2[0],q2[1],q2[1],col);push(c0,d,d,col);push(q3[0],q3[1],q3[1],col);}}};
  const ball=(c,r,col,seg=8)=>{for(let i=0;i<seg/2;i++)for(let j=0;j<seg;j++){const P=(a,b)=>{const th=a/(seg/2)*Math.PI,ph=b/seg*6.2832,n=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];return[[c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r],n];};const a=P(i,j),b=P(i+1,j),c2=P(i,j+1),d=P(i+1,j+1);[[a,b,c2],[c2,b,d]].forEach(T=>T.forEach(([p,n])=>push(p,n,n,col)));}};
  const WT=q.wt||2,PL=WPAL30(q.sp,WT),same=WT===2&&!PL.fl,lum=c=>(c[0]+c[1]+c[2])/3,mul=(c,k)=>c.map(v=>Math.min(1,v*k));   /* 段と種族の色 */
  const rc=c=>{if(same)return c;if(c[0]>0.5&&c[0]-c[2]>0.25)return mul(PL.trim,c[0]/0.86);if(c[2]>=c[0]-0.03&&c[2]>0.25)return mul(PL.blade,lum(c)/0.62);return mul(PL.grip,Math.max(0.6,lum(c)/0.25));};
  const wsc=Math.max(0.9,Math.min(1.3,((q.R0h)||1.4)/1.4));   /* 体の高さで武器の大きさ */
  const drawW=(key,o,ex,ey,ez,sc,orb)=>{const G=WPM30[key];if(!G)return false;const CL=wpCol30(PL,WT,orb),P=G.P,Nn=G.N,I=G.I;
   if(T46){for(let f=0,nf=G.NT*3;f<nf;f++){const i=I[f],i3=i*3,c=CL[G.Mt[i]]||CL[0],k=G.Sh[i]/200,a=P[i3],b=P[i3+1],d=P[i3+2],na=Nn[i3],nb=Nn[i3+1],nd=Nn[i3+2];   /* TOOL_ON46：体の空間で作るときは W・WN が何もしない（そのまま）ので、配列を作らずに直接入れる（同じ数） */
     const nx=ex[0]*na+ey[0]*nb+ez[0]*nd,ny=ex[1]*na+ey[1]*nb+ez[1]*nd,nz=ex[2]*na+ey[2]*nb+ez[2]*nd;
     V.push(o[0]+(ex[0]*a+ey[0]*b+ez[0]*d)*sc,o[1]+(ex[1]*a+ey[1]*b+ez[1]*d)*sc,o[2]+(ex[2]*a+ey[2]*b+ez[2]*d)*sc);N.push(nx,ny,nz);O.push(nx,ny,nz);C.push(Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k));}return true;}
   const tp=i=>[o[0]+(ex[0]*P[i*3]+ey[0]*P[i*3+1]+ez[0]*P[i*3+2])*sc,o[1]+(ex[1]*P[i*3]+ey[1]*P[i*3+1]+ez[1]*P[i*3+2])*sc,o[2]+(ex[2]*P[i*3]+ey[2]*P[i*3+1]+ez[2]*P[i*3+2])*sc],
    tn=i=>[ex[0]*Nn[i*3]+ey[0]*Nn[i*3+1]+ez[0]*Nn[i*3+2],ex[1]*Nn[i*3]+ey[1]*Nn[i*3+1]+ez[1]*Nn[i*3+2],ex[2]*Nn[i*3]+ey[2]*Nn[i*3+1]+ez[2]*Nn[i*3+2]];
   for(let f=0;f<G.NT*3;f++){const i=I[f],c=CL[G.Mt[i]]||CL[0],k=G.Sh[i]/200,n=tn(i);push(tp(i),n,n,[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)]);}return true;};
  const frame=(h,u,sd0)=>{const sd=nrm(sub(sd0,[u[0]*dot(sd0,u),u[1]*dot(sd0,u),u[2]*dot(sd0,u)]));return[h,sd,u,crs(sd,u)];};
  let meshed=false;
  if(WPM30.ok){
   if(/^(sword|dagger|axe|spear|club)$/.test(kind)&&R.J[35]&&R.J[35][1]>-5){let h=R.J[34],u=nrm(sub(R.J[35],R.J[34])),sd=R.J[36]||[1,0,0];
    if(kind==="axe"&&R.carry){u=R.carry.u;sd=[R.carry.side,0.2,0];}
    else if(/^(sword|dagger|club)$/.test(kind)&&(!st||/^(idle|walk|run|tired)$/.test(st))&&R.hj){const sg=Math.sign(R.J[R.hj][0])||1;u=nrm([sg*0.12,-0.5,0.85]);sd=[sg,0,0];}   /* ふだんは握りが前腕と直角：刃を前下へ向けて持つ（前腕にそって下へ垂らすと、柄が手首に埋まって持っていないように見えた） */
    else if(kind==="spear"&&(!st||/^(idle|walk|run|tired)$/.test(st))&&R.hj){const sg=Math.sign(R.J[R.hj][0])||1;u=nrm([sg*0.05,1,0.22]);sd=[0,0,1];}   /* 槍はふだん立てて持つ（腕のふりで穂先が下を向いた） */
    else if((kind==="axe"||kind==="spear")&&u[1]<-0.2){u=nrm([-u[0]*0.4,-u[1],-u[2]*0.4+0.15]);sd=[0,0,1];}   /* 下を向けて持つときは立てて持つ */
    if(kind==="spear"&&/^(windup|strike|recover)$/.test(st||"")){u=nrm([0,st==="windup"?0.35:0.08,1]);sd=[0,1,0];}   /* 槍は前へ突く */
    if(R.palm&&R.palm[R.hj]){const gc={sword:-0.14,dagger:-0.095,axe:0,spear:0,club:-0.01}[kind]*wsc,pm=R.palm[R.hj];h=[pm[0]-u[0]*gc,pm[1]-u[1]*gc,pm[2]-u[2]*gc];}   /* 握りのまん中を手のひらに */
    const F=frame(h,u,sd);meshed=drawW(kind+(kind==="club"?1:WT),F[0],F[1],F[2],F[3],wsc);}
   else if(kind==="staff"&&R.J[8]&&R.J[8][1]>-5){const o2c=/priest/.test(q.sp||"")?[1.0,0.86,0.45]:/ogremage/.test(q.sp||"")?[0.85,0.5,1.0]:/lich|shaman/.test(q.sp||"")?[0.55,1.0,0.6]:[0.55,0.85,1.0];const F=frame(R.palm&&R.palm[8]||R.J[8],nrm([0.05,1,0.18]),[1,0,0]);meshed=drawW("staff"+WT,F[0],F[1],F[2],F[3],wsc,o2c);}
   else if(kind==="bow"&&R.J[5]&&R.J[5][1]>-5){const g=R.palm&&R.palm[5]||R.J[5],U=nrm([-0.12,1,0.05]),Fw=[0,0,1],Rt=nrm(crs(U,Fw));meshed=drawW("bow"+WT,g,Rt,U,Fw,1);
    if(meshed){const lz=y=>-0.3*Math.pow(Math.abs(y)/0.62,1.8),P=(y,z)=>[g[0]+U[0]*y+Fw[0]*z,g[1]+U[1]*y+Fw[1]*z,g[2]+U[2]*y+Fw[2]*z],top=P(0.62,lz(0.62)),bot=P(-0.62,lz(-0.62));let mid=P(0,lz(0.62));if(st==="bowdraw"&&R.J[8]&&R.J[8][1]>-5)mid=R.J[8];
     tube(top,mid,0.006,0.006,[0.9,0.88,0.8],4,false);tube(mid,bot,0.006,0.006,[0.9,0.88,0.8],4,false);
     if(st==="bowdraw"){const tip=[g[0],g[1]+0.02,g[2]+0.32],dv=nrm(sub(tip,mid));tube(mid,tip,0.009,0.009,[0.62,0.46,0.28],5,false);const hd=[tip[0]+dv[0]*0.09,tip[1]+dv[1]*0.09,tip[2]+dv[2]*0.09];tube(tip,hd,0.03,0.002,[0.62,0.64,0.7],6,true);}}}
   else if(kind==="fist"){for(const j of[5,8]){const c=R.palm&&R.palm[j]||R.J[j],e=R.J[j-1];if(!c||c[1]<-5||!e)continue;const u=nrm(sub(c,e)),F=frame(c,u,[0,0,1]);meshed=drawW("fist"+WT,F[0],[F[3][0],F[3][1],F[3][2]],F[2],F[1],wsc)||meshed;}}
  }
  if(meshed){}
  else if((kind==="sword"||kind==="dagger")&&R.J[35]&&R.J[35][1]>-5){const ks=(kind==="dagger"?0.5:0.85)*[0.8,1,1.2][WT-1];const h=R.J[34];const u=nrm(sub(R.J[35],R.J[34]));let sd=R.J[36];sd=nrm(sub(sd,[u[0]*dot(sd,u),u[1]*dot(sd,u),u[2]*dot(sd,u)]));const w=crs(u,sd);const L=(a,b,c)=>[h[0]+u[0]*a+sd[0]*b+w[0]*c,h[1]+u[1]*a+sd[1]*b+w[1]*c,h[2]+u[2]*a+sd[2]*b+w[2]*c];
   for(let i=0;i<SW.n;i++){const [a,b,c]=SW.V[i],[na,nb,nc]=SW.N[i],[oa,ob,oc]=SW.O[i];push(L(a*ks,b*ks,c*ks),L(na,nb,nc).map((v,k)=>v-h[k]),L(oa,ob,oc).map((v,k)=>v-h[k]),rc(SW.C[i]));}}
  else if((kind==="axe"||kind==="spear")&&R.J[35]&&R.J[35][1]>-5){const h=R.J[34];let u=nrm(sub(R.J[35],R.J[34]));const up0=u[1]<-0.2;if(up0)u=nrm([-u[0]*0.4,-u[1],-u[2]*0.4+0.15]);   /* 下を向いて持つときは、頭を上にして立てて持つ（シャベルに見えた） */let sd=up0?[0,0,1]:R.J[36];sd=nrm(sub(sd,[u[0]*dot(sd,u),u[1]*dot(sd,u),u[2]*dot(sd,u)]));   /* 立てて持つときは刃を前へ */const w=crs(u,sd);
   const A=(t,s2=0,c2=0)=>[h[0]+u[0]*t+sd[0]*s2+w[0]*c2,h[1]+u[1]*t+sd[1]*s2+w[1]*c2,h[2]+u[2]*t+sd[2]*s2+w[2]*c2];
   const slab=(pts,th,col,edge)=>{const n=pts.length;let ct=[0,0];pts.forEach(q=>{ct[0]+=q[0]/n;ct[1]+=q[1]/n;});const F=(q,z)=>A(q[0],q[1],z);
    for(let z=-1;z<=1;z+=2){const nn=w.map(v=>v*z);for(let i=0;i<n;i++){const a2=pts[i],b2=pts[(i+1)%n];[F(ct,th*z*1.4),F(a2,th*z),F(b2,th*z)].forEach(P=>push(P,nn,nn,col));}}
    for(let i=0;i<n;i++){const a2=pts[i],b2=pts[(i+1)%n],dt=b2[0]-a2[0],ds=b2[1]-a2[1],L2=Math.hypot(dt,ds)||1,on=[(u[0]*ds-sd[0]*dt)/L2,(u[1]*ds-sd[1]*dt)/L2,(u[2]*ds-sd[2]*dt)/L2],c=edge?edge(i):col;[[F(a2,th),F(a2,-th),F(b2,th)],[F(b2,th),F(a2,-th),F(b2,-th)]].forEach(T=>T.forEach(P=>push(P,on,on,c)));}};
   const T=WT,stone=PL.fl==="stone",grip=PL.grip,wood=PL.wood,bl=PL.blade,tr=PL.trim;
   if(kind==="axe"){   /* 斧：段1 手斧・段2 戦斧・段3 ひげ斧（下へ垂れた刃・金のふち・赤い宝石・背のとげ） */
    const L0=[0.72,0.92,1.0][T-1];tube(A(-0.14),A(L0),0.028,0.03,wood,8,true);tube(A(-0.1),A(0.12),0.034,0.034,grip,8,true);
    const pts=T===1?[[L0-0.14,0.02],[L0-0.02,0.02],[L0+0.02,0.17],[L0-0.08,0.21],[L0-0.18,0.16]]:T===2?[[L0-0.2,0.02],[L0-0.02,0.02],[L0+0.06,0.2],[L0+0.02,0.3],[L0-0.12,0.34],[L0-0.28,0.27],[L0-0.3,0.18]]:[[L0-0.16,0.02],[L0,0.02],[L0+0.04,0.18],[L0+0.03,0.32],[L0-0.08,0.36],[L0-0.3,0.33],[L0-0.4,0.27],[L0-0.32,0.22],[L0-0.2,0.2],[L0-0.14,0.02]];
    slab(pts,T===3?0.02:0.016,bl,null);
    if(stone){tube(A(L0-0.16,0.0,0.03),A(L0-0.02,0.0,-0.03),0.012,0.012,[0.78,0.68,0.46],5,false);tube(A(L0-0.02,0.0,0.03),A(L0-0.16,0.0,-0.03),0.012,0.012,[0.78,0.68,0.46],5,false);}   /* 石の刃をしばるひも */
    if(T>=2){tube(A(L0-0.2),A(L0-0.14),0.04,0.04,tr,8,true);}
    if(T===3){for(let i=2;i<6;i++){const a2=pts[i],b2=pts[i+1];tube(A(a2[0],a2[1]+0.008),A(b2[0],b2[1]+0.008),0.009,0.009,tr,5,false);}   /* 刃の金のふち */
     for(let z=-1;z<=1;z+=2)ball(A(L0-0.1,0.17,0.024*z),0.026,PL.gem,8);slab([[L0-0.12,-0.02],[L0-0.02,-0.02],[L0-0.08,-0.16]],0.014,bl,null);ball(A(-0.17),0.035,tr,8);}   /* 宝石・背のとげ・柄頭 */
    if(PL.fl==="blood")for(let k=0;k<3;k++)ball(A(L0-0.04-0.07*k,0.16+0.04*(k%2),0.02),0.02,[0.42,0.04,0.04],6);}
   else{   /* 槍：段1 短い木の槍・段2 金の羽つき・段3 長い黒い柄に金の首と赤いふさ */
    const L0=[0.95,1.05,1.2][T-1],HL=[0.22,0.27,0.34][T-1];tube(A(-0.7),A(L0),0.022,0.024,wood,8,true);
    slab([[L0,0],[L0+HL*0.3,0.055+0.01*T],[L0+HL,0],[L0+HL*0.3,-0.055-0.01*T]],0.014,bl,null);
    if(PL.fl==="patch")[0.1,0.42].forEach(t=>tube(A(t-0.04),A(t+0.04),0.03,0.03,[0.62,0.5,0.32],8,true));   /* つぎはぎの布 */
    if(T>=2){tube(A(L0-0.04),A(L0+0.03),0.034,0.03,tr,8,true);tube(A(L0,0.0),A(L0-0.08,0.1),0.012,0.006,tr,5,true);tube(A(L0,0.0),A(L0-0.08,-0.1),0.012,0.006,tr,5,true);}
    if(T===3){for(let k=0;k<5;k++){const an=k*1.257;tube(A(L0-0.03,Math.cos(an)*0.02,Math.sin(an)*0.02),A(L0-0.2,Math.cos(an)*0.05,Math.sin(an)*0.05),0.012,0.006,PL.gem,4,false);}ball(A(-0.72),0.03,tr,8);}}}
  else if(kind==="fist"){   /* こて：両手に。段1 布を巻いた手・段2 鉄のこてにとげ・段3 黒鋼に金のふち */
   for(const j of[5,8]){const c=R.J[j];if(!c||c[1]<-5)continue;const col=WT===1?[0.74,0.64,0.46]:PL.blade;ball(c,0.095,col,10);
    if(WT>=2){const e=R.J[j-1],d=nrm(sub(c,e));for(let k=0;k<3;k++){const o=(k-1)*0.04;const b0=[c[0]+d[0]*0.05,c[1]+d[1]*0.05+o,c[2]+d[2]*0.05];tube(b0,[b0[0]+d[0]*0.06,b0[1]+d[1]*0.06,b0[2]+d[2]*0.06],0.016,0.003,WT===3?PL.trim:[0.85,0.88,0.92],5,true);}
     tube([c[0]-d[0]*0.07,c[1]-d[1]*0.07,c[2]-d[2]*0.07],[c[0]-d[0]*0.02,c[1]-d[1]*0.02,c[2]-d[2]*0.02],0.098,0.098,WT===3?PL.trim:[0.5,0.52,0.56],10,true);}}}
  else if(kind==="club"&&R.J[35]&&R.J[35][1]>-5){const h=R.J[34],u=nrm(sub(R.J[35],R.J[34])),A=(t)=>[h[0]+u[0]*t,h[1]+u[1]*t,h[2]+u[2]*t],wood=[0.46,0.3,0.17],dk=[0.32,0.2,0.11],iron=[0.5,0.5,0.55];   /* こん棒：太くなる木の棒に鉄のびょう、握りに革 */
   tube(A(-0.14),A(0.12),0.035,0.04,[0.38,0.2,0.1],8,true);for(let k=0;k<6;k++){const t0=0.12+k*0.11,t1=t0+0.11;tube(A(t0),A(t1),0.04+0.075*k/6,0.04+0.075*(k+1)/6,k%2?dk:wood,10,k===5);}
   const e1=nrm(crs(u,Math.abs(u[1])<0.9?[0,1,0]:[1,0,0])),e2=crs(u,e1);for(let k=0;k<10;k++){const t=0.5+0.07*(k%4),an=k*2.4,r=0.04+0.075*(t-0.12)/0.66,c=A(t),d=[e1[0]*Math.cos(an)+e2[0]*Math.sin(an),e1[1]*Math.cos(an)+e2[1]*Math.sin(an),e1[2]*Math.cos(an)+e2[2]*Math.sin(an)];ball([c[0]+d[0]*r,c[1]+d[1]*r,c[2]+d[2]*r],0.02,iron,6);}}
  else if(kind==="pickaxe"&&R.J[35]&&R.J[35][1]>-5){const h=R.J[34],u=nrm(sub(R.J[35],R.J[34]));let sd=R.J[36];sd=nrm(sub(sd,[u[0]*dot(sd,u),u[1]*dot(sd,u),u[2]*dot(sd,u)]));const A=(t,s2=0,b=0)=>[h[0]+u[0]*t+sd[0]*s2,h[1]+u[1]*t+sd[1]*s2,h[2]+u[2]*t+sd[2]*s2];   /* つるはし（ふだん持ち）：柄の先に、反った鉄の頭 */
   tube(A(-0.12),A(0.78),0.03,0.034,[0.5,0.33,0.18],8,true);tube(A(-0.1),A(0.08),0.037,0.037,[0.36,0.2,0.1],8,true);const iron=[0.52,0.54,0.6];tube(A(0.72,0),A(0.76,0.2),0.05,0.035,iron);tube(A(0.76,0.2),A(0.68,0.38),0.035,0.01,iron);tube(A(0.72,0),A(0.76,-0.18),0.048,0.032,iron);tube(A(0.76,-0.18),A(0.7,-0.3),0.032,0.008,iron);ball(A(0.74),0.06,iron,8);}
  else if(kind==="bow"){   /* 弓：左手で持つ。木の弓に、革の握り・角の弓はず・弦。引くときは右手まで弦をのばし、矢をつがえる */
   const g=R.J[5],U=nrm([-0.12,1,0.05]),F=[0,0,1],Rt=nrm(crs(U,F)),P=(y,z)=>[g[0]+U[0]*y+F[0]*z+Rt[0]*0,g[1]+U[1]*y+F[1]*z,g[2]+U[2]*y+F[2]*z],wood=WT===1?[0.56,0.4,0.22]:WT===3?[0.2,0.11,0.12]:[0.48,0.3,0.16],dark=WT===3?[0.12,0.06,0.08]:[0.3,0.18,0.1],horn=WT===3?PL.trim:WT===1?[0.5,0.34,0.18]:[0.86,0.8,0.66],lea=WT===3?PL.trim:[0.42,0.22,0.12];   /* 段1 白木・段3 黒い木に金 */
   const lz=y=>-0.34*Math.pow(Math.abs(y)/0.62,1.8)+0.05*Math.sin(Math.abs(y)/0.62*Math.PI)*0.6;   /* 先が手前に反る形 */
   const n=9;for(let s2=-1;s2<=1;s2+=2)for(let k=0;k<n;k++){const y0=s2*(0.06+k/n*0.56),y1=s2*(0.06+(k+1)/n*0.56),r0=0.03-0.016*k/n,r1=0.03-0.016*(k+1)/n;tube(P(y0,lz(y0)),P(y1,lz(y1)),r0,r1,k%3===1?dark:wood,8,false);}
   tube(P(-0.09,0.005),P(0.09,0.005),0.036,0.036,lea,10,true);for(let s2=-1;s2<=1;s2+=2){const yt=s2*0.62;ball(P(yt,lz(yt)),0.024,horn,6);}
   const top=P(0.62,lz(0.62)),bot=P(-0.62,lz(-0.62));let mid=P(0,lz(0.62));const draw=st==="bowdraw"||st==="bowshoot"&&0;if(st==="bowdraw"&&R.J[8]&&R.J[8][1]>-5)mid=R.J[8];
   tube(top,mid,0.006,0.006,[0.9,0.88,0.8],4,false);tube(mid,bot,0.006,0.006,[0.9,0.88,0.8],4,false);
   if(st==="bowdraw"){const tip=[g[0]+0.0,g[1]+0.02,g[2]+0.32],dv=nrm(sub(tip,mid));tube(mid,tip,0.009,0.009,[0.62,0.46,0.28],5,false);   /* 矢 */
    const hd=[tip[0]+dv[0]*0.09,tip[1]+dv[1]*0.09,tip[2]+dv[2]*0.09];tube(tip,hd,0.03,0.002,[0.62,0.64,0.7],6,true);
    for(let f=0;f<3;f++){const a=f/3*6.2832,o2=[Math.cos(a)*0.025,Math.sin(a)*0.025,0];tube([mid[0]+dv[0]*0.03+o2[0],mid[1]+dv[1]*0.03+o2[1],mid[2]+dv[2]*0.03],[mid[0]+dv[0]*0.13,mid[1]+dv[1]*0.13,mid[2]+dv[2]*0.13],0.012,0.004,[0.85,0.2,0.18],4,false);}}}
  else if(kind==="staff"&&R.J[8]&&R.J[8][1]>-5){const o2c=/priest/.test(q.sp||"")?[1.0,0.86,0.45]:/ogremage/.test(q.sp||"")?[0.85,0.5,1.0]:/lich|shaman/.test(q.sp||"")?[0.55,1.0,0.6]:[0.55,0.85,1.0];const w=R.J[8],up=nrm([0.05,1,0.18]),a=[w[0]-up[0]*0.6,w[1]-up[1]*0.6,w[2]-up[2]*0.6],b=[w[0]+up[0]*0.78,w[1]+up[1]*0.78,w[2]+up[2]*0.78];   /* 杖：ねじれた木、上に光る玉を爪でつかむ */
   const sw=WT===3?[0.17,0.1,0.12]:WT===1?[0.52,0.36,0.2]:[0.42,0.27,0.15],sc=WT===3?PL.trim:[0.36,0.22,0.12];tube(a,b,0.028,0.034,sw,8,true);for(let k=0;k<4;k++){const y=0.1+k*0.07;tube([w[0]-0.035,w[1]+y,w[2]],[w[0]+0.035,w[1]+y+0.03,w[2]],0.034,0.034,WT===3?PL.trim:[0.3,0.18,0.1],8,false);}   /* 杖の段：段1 白木の小さな玉・段3 黒い木に金の爪と大きな玉 */
   const top=[b[0]+up[0]*0.11,b[1]+up[1]*0.11,b[2]+up[2]*0.11];if(WT>1)for(let k=0;k<3;k++){const an=k/3*6.2832;tube(b,[top[0]+Math.cos(an)*0.07,top[1]+0.02,top[2]+Math.sin(an)*0.07],0.018,0.008,sc,5,true);}ball(top,[0.05,0.075,0.095][WT-1],o2c,10);}
  else if(kind==="pick"&&R.tool===2){const a=R.J[33],b=R.J[34],hd=nrm(R.J[36]),ax=nrm(sub(b,a));const wood=[0.5,0.33,0.18],iron=[0.5,0.52,0.58],ext=[b[0]+ax[0]*0.08,b[1]+ax[1]*0.08,b[2]+ax[2]*0.08];tube([a[0]-ax[0]*0.12,a[1]-ax[1]*0.12,a[2]-ax[2]*0.12],ext,0.032,0.036,wood);
   const P=(s,bend)=>[b[0]+hd[0]*s-ax[0]*bend,b[1]+hd[1]*s-ax[1]*bend,b[2]+hd[2]*s-ax[2]*bend];tube(P(0,0),P(0.18,0.03),0.055,0.04,iron);tube(P(0.18,0.03),P(0.34,0.1),0.04,0.012,iron);tube(P(0,0),P(-0.16,0.03),0.05,0.035,iron);tube(P(-0.16,0.03),P(-0.27,0.08),0.035,0.01,iron);}
  const spS=/knight/.test(q.sp||"")||q.sp==="bonewarden";
  if(q.shield&&R.J[5]&&R.J[5][1]>-5&&WPM30.ok&&!spS&&WPM30["shield"+WT]){const c0=[R.J[5][0]-0.1,R.J[5][1]+0.02,R.J[5][2]+0.08],ax=nrm([-1,0,0.15]),u1=nrm(crs(ax,[0,1,0])),u2=crs(u1,ax);drawW("shield"+WT,c0,u1,u2,ax,wsc);}   /* 盾（網）：段1 丸い木・段2 鋼のふち・段3 大きな黒い盾に金の十字と宝石 */
  else if(q.shield&&R.J[5]&&R.J[5][1]>-5){   /* 盾：木の板に鉄のふち・まんなかの鉄の玉。騎士は青地に白い十字 */
   const c0=[R.J[5][0]-0.1,R.J[5][1]+0.02,R.J[5][2]+0.08],nx=[-1,0,0.15],ax=nrm(nx),u1=nrm(crs(ax,[0,1,0])),u2=crs(u1,ax),knight=/knight/.test(q.sp||"")&&q.sp!=="slimeknight",worn=q.sp==="slimeknight",stone=q.sp==="bonewarden",tierS=!stone&&!knight&&!worn&&q.wt&&q.wt!==2,face=stone?[0.46,0.45,0.43]:knight?[0.22,0.4,0.82]:tierS&&q.wt===3?[0.2,0.14,0.26]:[0.55,0.36,0.2],rim=stone?[0.32,0.32,0.3]:tierS?(q.wt===3?PL.trim:[0.42,0.4,0.38]):[0.62,0.64,0.7],rr=stone?0.42:worn?0.36:tierS?(q.wt===3?0.33:0.24):0.27,seg=20;   /* 盾の段：段1 小さな木の盾に鉄のふち・段3 大きな黒い盾に金のふち */   /* 骨の番兵は大きな石の盾 */
   const P=(r,a,h)=>[c0[0]+u1[0]*Math.cos(a)*r+u2[0]*Math.sin(a)*r+ax[0]*h,c0[1]+u1[1]*Math.cos(a)*r+u2[1]*Math.sin(a)*r+ax[1]*h,c0[2]+u1[2]*Math.cos(a)*r+u2[2]*Math.sin(a)*r+ax[2]*h];
   for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832;const ring=[[0,0.05],[0.5,0.04],[0.85,0.025],[1,0.0]];
    for(let j=0;j<ring.length-1;j++){const [ra,ha]=ring[j],[rb,hb]=ring[j+1];let col=knight&&(Math.abs(Math.sin(a0))*ra<0.13||Math.abs(Math.cos(a0))*ra<0.13)?[0.92,0.92,0.9]:face;if(worn||stone){const h=Math.abs(Math.sin(k*12.9898+j*78.233)*43758.5)%1;col=col.map(v=>v*(0.78+0.3*h));}if(stone&&ra>0.3&&ra<0.6&&(k%5===0))col=[0.4,0.9,0.8];const nA=nrm([ax[0]+u1[0]*0.4*ra,ax[1],ax[2]+u1[2]*0.4*ra]);
     [[P(ra*rr,a0,ha),P(rb*rr,a0,hb),P(ra*rr,a1,ha)],[P(ra*rr,a1,ha),P(rb*rr,a0,hb),P(rb*rr,a1,hb)]].forEach(T=>T.forEach(p=>push(p,ax,ax,col)));}
    if(!(worn&&(k===3||k===4)))tube(P(rr,a0,0),P(rr,a1,0),0.022,0.022,rim,6,false);   /* ボロボロの盾：ふちが欠けている */[[P(rr*0.9,a0,-0.02),P(rr*0.9,a1,-0.02),P(0,0,-0.02)]].forEach(T=>T.forEach(p=>push(p,[-ax[0],-ax[1],-ax[2]],[-ax[0],-ax[1],-ax[2]],[0.35,0.24,0.14])));}
   ball(P(0,0,0.06),0.055,tierS&&q.wt===3?PL.gem:rim,8);
   if(worn){const dk=[0.16,0.1,0.06];[[0.75,2.3,0.35,3.3],[0.8,2.15,0.4,3.05],[0.7,5.1,0.55,0.4],[0.45,4.2,0.75,4.9]].forEach(([r0,a0,r1,a1])=>tube(P(r0*rr,a0,0.04),P(r1*rr,a1,0.042),0.011,0.007,dk,5,false));   /* かばってついた切り傷 */
    [[0.6,1.0],[0.55,3.9]].forEach(([r,a])=>ball(P(r*rr,a,0.035),0.035,[0.3,0.2,0.12],6));}}   /* へこみ */
  const n=V.length/3;if(T46){const c=q.a.__tl46||(q.a.__tl46={});c.k=k46;c.f=SKM46.f;c.n=n;c.V=new Float32Array(V);c.N=new Float32Array(N);c.O=new Float32Array(O);c.C=new Float32Array(C);if(n)toolDraw(q,c.V,c.N,c.O,c.C,n,1);return;}   /* TOOL_ON46：作った形を取っておく */
  if(n)toolDraw(q,new Float32Array(V),new Float32Array(N),new Float32Array(O),new Float32Array(C),n);}
 /* ===== 戦闘のポーズ（実装チャットの頼み 11/28）。window.__labPose(種族, 状態, 進み0〜1, {side}) → {R:リグ, root:{dx,dy,dz,pitch,roll}} =====
   状態：idle 待つ / walk 歩く / run 走る / windup 振りかぶる / strike 当てる / recover 戻す / bowdraw 弓を引く / bowshoot 放つ / dodge 横へ跳ぶ / knock 吹っ飛ぶ / stagger よろける / tired 息が上がる / down 倒れる
   root はリグの外側で体ごと動かす量（足もとを中心に、pitch＝前後に倒す・roll＝左右に倒す、dx・dz は体の向きで右・前） */
 /* 大きさ（11/29 本人「大きい奴らから全体的に小さく、でも迫力は残したい」）：1.3より大きい子は 1.3×(元/1.3)^0.8 に縮めた（大きいほど強く縮む）。竜3体は浅い層に入れない（天井6.6m）→ 深い層を広くする（HANDOFF） */
 const SIZE30={slime:0.55,rotslime:0.8,lavaslime:0.9,ghostslime:0.7,gemeater:0.9,slimeknight:1.1,goblin:0.7,webgoblin:0.7,sapper:0.75,kobold:0.75,goldkobold:0.75,imp:0.65,orc:1.25,minerorc:1.25,berserker:1.3,bogtroll:1.6,ogremage:1.6,shaman:0.75,bat:0.35,firebat:0.35,eyebat:0.4,rat:0.3,sporerat:0.35,ratking:0.9,wolf:0.9,nightwolf:1.0,jackal:0.8,wolfrider:1.4,chimera:2,flamechimera:2,spider:0.8,nightspider:0.9,eyespider:0.85,stonespider:1.0,skeleton:1.0,emberskel:1.0,bonewarden:1.3,ghoul:1.0,ghost:0.9,wraitheye:0.8,sporewraith:0.9,vampire:1.25,count:1.3,lich:1.0,underlord:1.7,bonedragon:3.2,hauntchest:1.0,myconid:0.9,fungus:0.8,rotlord:1.85,mimic:1.0,golem:2,fortgolem:2.4,gargoyle:1.3,vaultkeeper:1.85,stoneeye:1.0,eye:0.9,mindlord:1.2,ifrit:1.55,salamander:1.1,dragon:3.8,elderdragon:4.4,maou:2.1,warrior:1.0,knight:1.05,thief:0.9,hunter:1.0,mage:0.95,priest:0.95,human:1.0,lord:1.0,demon:1.7,gobx:0.7,noble:1.0};SIZE30.lord=1.5;const HBIG30=window.__heroBig30||1,HSZ30={};["warrior","knight","thief","hunter","mage","priest"].forEach(k=>{SIZE30[k]*=HBIG30;HSZ30[k]=HBIG30;});   /* 主は人間の1.5倍（実装チャット 11/28） */   /* 本番 BODY30V2・HEROBODY30 の「大」（人間＝1） */
 window.__labSize=SIZE30;
 const rigLerp=(A,B,k)=>{const l=(a,b)=>a+(b-a)*k;return{J:A.J.map((a,i)=>{const b=B.J[i];if(!a||!b)return a||b;if(a[1]<-5||b[1]<-5)return k<0.5?a:b;return[l(a[0],b[0]),l(a[1],b[1]),l(a[2],b[2])];}),HR:A.HR.map((v,i)=>l(v,B.HR[i])),TR:A.TR.map((v,i)=>l(v,B.TR[i])),tool:k<0.5?A.tool:B.tool,deb:A.deb||[]};};
 const ease=k=>k*k*(3-2*k),sn1=k=>Math.sin(Math.PI*Math.max(0,Math.min(1,k)));
 /* 素手の腕：肩から手までの長さはそのままに、手と肘の位置を決めなおす（up＝ふり上げの強さ、fw＝前へつかみかかる強さ） */
 const clawArms=(R,up,fw)=>{const J=R.J.map(v=>v&&v.slice());const fwd=[0,0,1];
  for(const [s,e,h,sx] of [[3,4,5,-1],[6,7,8,1]]){const S=J[s],E=J[e],H=J[h];if(!S||!E||!H||S[1]<-5||H[1]<-5)continue;const L1=Math.hypot(E[0]-S[0],E[1]-S[1],E[2]-S[2]),L2=Math.hypot(H[0]-E[0],H[1]-E[1],H[2]-E[2]),Lt=L1+L2,side=Math.sign(S[0]-(J[0]?J[0][0]:0))||sx;
   const raised=[S[0]+side*0.35*Lt,S[1]+0.8*Lt,S[2]+0.1*Lt],reach=[S[0]-side*0.18*Lt,S[1]+0.02*Lt,S[2]+0.92*Lt],rest=H.slice();
   const tg=[0,1,2].map(q=>{const a=rest[q]+(raised[q]-rest[q])*up;return a+(reach[q]-a)*fw;});
   const dx=tg[0]-S[0],dy=tg[1]-S[1],dz=tg[2]-S[2],dl=Math.hypot(dx,dy,dz)||1e-6,d=Math.min(dl,Lt*0.98);const u=[dx/dl,dy/dl,dz/dl];const hp=[S[0]+u[0]*d,S[1]+u[1]*d,S[2]+u[2]*d];
   const a=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a)),pole=nrm(sub([side*0.6,-1,-0.3],u.map(v=>v*dot(u,[side*0.6,-1,-0.3])))),el=[S[0]+u[0]*a+pole[0]*hh,S[1]+u[1]*a+pole[1]*hh,S[2]+u[2]*a+pole[2]*hh];
   J[e]=el;J[h]=hp;}   /* 肘は外・下へ曲げる */
  return Object.assign({},R,{J});};
 /* 人の形でない子の攻撃の形。w＝振りかぶり（後ろへため）、s＝当てる（前へ出す） */
 const pitchHR=(HR,a)=>{const H=rows(HR),c=Math.cos(a),s2=Math.sin(a),P=[[1,0,0],[0,c,-s2],[0,s2,c]],M=[0,1,2].map(i=>[0,1,2].map(j=>P[i][0]*H[0][j]+P[i][1]*H[1][j]+P[i][2]*H[2][j]));return[M[0][0],M[1][0],M[2][0],M[0][1],M[1][1],M[2][1],M[0][2],M[1][2],M[2][2]];};
 const beastAtk=(kit,R,st,k,root)=>{const e=k*k*(3-2*k),w=st==="windup"?e:st==="strike"?1-e:0,sv=st==="strike"?Math.sin(Math.PI*Math.min(1,k*1.15)):0,J=R.J.map(v=>v&&v.slice());let HR=R.HR.slice(),lid=0;
  if(kit==="slime"){const r=J[1];J[1]=[r[0]*(1+0.18*w-0.12*sv),r[1]*(1-0.28*w+0.08*sv),r[2]*(1+0.12*w+0.4*sv)];root.dz+=0.45*sv-0.08*w;}   /* つぶれてためて、前へのびて体当たり */
  else if(kit==="mimic"){lid=-0.15*w+1.0*sv+(st==="recover"?0.0:0);root.dz+=0.3*sv;root.dy+=0.12*sv;}   /* ふたを閉じてため、大きく開けてとびつく */
  else if(J[1]&&J[1][1]>-5&&J[1][1]>0.2&&!(kit==="ghost")){const h=J[1];J[1]=[h[0],h[1]+0.1*w-0.14*sv,h[2]-0.14*w+0.38*sv];if(J[10]&&J[10][1]>-5)J[10]=[J[10][0],J[10][1]+0.05*w-0.07*sv,J[10][2]-0.07*w+0.2*sv];HR=pitchHR(HR,-0.35*w+0.45*sv);root.dz+=0.18*sv;}   /* 首をのばしてかみつく（竜は首をふり下ろす） */
  else if(kit==="ghost"){for(const i of[2,3])if(J[i]&&J[i][1]>-5)J[i]=[J[i][0]*(1-0.3*sv),J[i][1]+0.12*w,J[i][2]-0.1*w+0.5*sv];root.dz+=0.3*sv;}   /* 両手をのばしてつかみかかる */
  else{HR=pitchHR(HR,-0.3*w+0.4*sv);root.dz+=0.35*sv;root.pitch+=0.15*sv;}   /* 体ごとぶつかる（目玉など） */
  if(st==="recover"){/* 戻り：ゆるやかに */}
  return Object.assign({},R,{J,HR,lid});};
 /* 胸を張る：上半身を後ろへそらし、あごを上げ、剣を持つ手を胸の前に。剣はまっすぐ上へ立てる（11/28 本人の指示） */
 const proudPose=(R0)=>{try{const J=R0.J.map(v=>v?v.slice():v),P=J[0],a=-0.16,ca=Math.cos(a),sa=Math.sin(a);
   const rot=v=>{const dy=v[1]-P[1],dz=v[2]-P[2];return[v[0],P[1]+dy*ca-dz*sa,P[2]+dz*ca+dy*sa];};
   const up=[1,2,3,4,5,6,7,8,34,35,36,37,38,39];up.forEach(i=>{if(J[i]&&J[i][1]>-5)J[i]=rot(J[i]);});
   if(J[34]&&J[34][1]>-5&&J[35]&&J[35][1]>-5){const d5=Math.hypot(...sub(J[34],J[5])),d8=Math.hypot(...sub(J[34],J[8])),R=d8<d5,si=R?6:3,ei=R?7:4,hi=R?8:5,sg=Math.sign(J[si][0])||1;
    const H2=[J[1][0]+sg*0.4,J[1][1]-0.1,J[1][2]+0.26],E2=[J[si][0]+sg*0.26,J[si][1]-0.26,J[si][2]+0.08],off=sub(J[34],J[hi]),od=nrm(sub(J[35],J[34])),M=rotAB(od,nrm([sg*0.1,1.0,0.06]));
    J[ei]=E2;const G=[H2[0]+off[0],H2[1]+off[1],H2[2]+off[2]],G0=J[34];[34,35,36,37,38,39].forEach(i=>{if(J[i]&&J[i][1]>-5){const r=mv3(M,sub(J[i],G0));J[i]=[G[0]+r[0],G[1]+r[1],G[2]+r[2]];}});J[hi]=H2;}
   const o=Object.assign({},R0,{J});if(typeof pitchHR==="function"&&R0.HR)o.HR=pitchHR(R0.HR,-0.22);return o;}catch(e){return R0;}};
 /* 片腕だけ、手を tg へ（肩から手までの長さはそのまま。pole は肘を曲げる向き） */
 const armTo=(J,s,e,h,tg,pole)=>{const S=J[s],E=J[e],H=J[h];if(!S||!E||!H||S[1]<-5||H[1]<-5)return;const L1=Math.hypot(E[0]-S[0],E[1]-S[1],E[2]-S[2]),L2=Math.hypot(H[0]-E[0],H[1]-E[1],H[2]-E[2]);
  const dx=tg[0]-S[0],dy=tg[1]-S[1],dz=tg[2]-S[2],dl=Math.hypot(dx,dy,dz)||1e-6,d=Math.min(dl,(L1+L2)*0.995),u=[dx/dl,dy/dl,dz/dl];
  const a=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a)),pl=nrm(sub(pole,u.map(v=>v*dot(u,pole))));J[e]=[S[0]+u[0]*a+pl[0]*hh,S[1]+u[1]*a+pl[1]*hh,S[2]+u[2]*a+pl[2]*hh];J[h]=[S[0]+u[0]*d,S[1]+u[1]*d,S[2]+u[2]*d];};
 /* 吸血鬼・屍の伯爵の攻撃（実装チャットの頼み 11/28「殴らず、手をかざすと何か起きる」）：ためで右手を顔の前へ持ち上げ、当てるで前へまっすぐ突き出して止める（てのひらを相手へ）。左手は体のわきのまま */
 const drainPose=(R0,st,k,root)=>{const J=R0.J.map(v=>v&&v.slice());const S=J[6],E=J[7],H=J[8];if(!S||!H||S[1]<-5)return R0;   /* 11/29 大きく：ため＝両腕を広げてマントを開き、身を引く／当てる＝のり出して片手でつかみかかる */
  const Lt=Math.hypot(...sub(E,S))+Math.hypot(...sub(H,E)),sg=Math.sign(S[0]-J[0][0])||1,rest=H.slice();
  const back=[S[0]+sg*0.85*Lt,S[1]+0.55*Lt,S[2]-0.1*Lt],out=[S[0]-sg*0.15*Lt,S[1]+0.15*Lt,S[2]+1.05*Lt];
  const L=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);let tg,pole,w;
  if(st==="windup"){const e=ease(k);tg=L(rest,back,e);pole=[sg*0.6,-1,-0.6];w=e;root.pitch=-0.18*e;root.dz=-0.14*e;root.dy=0.04*e;root.roll=0.04*sg*e;}
  else if(st==="strike"){const e=ease(Math.min(1,k*2.2));tg=L(back,out,e);pole=[sg*0.9,-1,-0.2];w=1-0.4*e;root.pitch=-0.18+0.42*e;root.dz=-0.14+0.5*e;root.dy=0.04*(1-e);root.roll=-0.04*sg*e;}
  else{const e=ease(k);tg=L(out,rest,e);pole=[sg*0.9,-1,-0.4];w=0.6*(1-e);root.pitch=0.24*(1-e);root.dz=0.36*(1-e);}
  armTo(J,6,7,8,tg,pole);
  const S2=J[3],H2=J[5];if(S2&&H2&&S2[1]>-5&&H2[1]>-5){const sg2=-sg,wide=[S2[0]+sg2*0.9*Lt,S2[1]+0.45*Lt,S2[2]-0.15*Lt];armTo(J,3,4,5,L(H2.slice(),wide,w),[sg2*0.6,-1,-0.6]);}   /* 反対の腕も広げる（マントが開く） */
  return Object.assign({},R0,{J});};
 /* 系統ごとの攻撃の形（実装チャットの頼み 11/28 14時の表）。種族名 → 系統 */
 const ATKF30={vampire:"drain",count:"drain",lich:"bone",bonewarden:"bone",bonedragon:"bone",ghost:"cold",ghostslime:"cold",salamander:"fire",ifrit:"fire",firebat:"fire",lavaslime:"fire",emberskel:"fire",flamechimera:"fire",dragon:"fire",elderdragon:"fire",
  golem:"quake",fortgolem:"quake",gargoyle:"quake",vaultkeeper:"quake",spider:"web",nightspider:"web",stonespider:"web",eyespider:"web",webgoblin:"web",myconid:"spore",fungus:"spore",sporerat:"spore",sporewraith:"spore",rotlord:"spore",
  eye:"gaze",eyebat:"gaze",wraitheye:"gaze",stoneeye:"gaze",mindlord:"gaze"};
 /* 当てるの形：前半30%で出しきって止める（効果を出すのはこの間）。0→1→1 */
 const hold30=k=>ease(Math.min(1,k/0.3));
 const famAtk=(fam,sp,R0,st,k,root,bip)=>{const W=st==="windup",S=st==="strike",e=ease(k),h=hold30(k),bk=1-e;   /* bk：戻す */
  if(fam==="drain")return drainPose(R0,st,k,{dx:0,dy:0,dz:0,pitch:0,roll:0});   /* 吸血：手をかざす（体の動きは drainPose。root は上の noble の枝で入れ済み） */
  const J=R0.J.map(v=>v&&v.slice()),arm=(s,e2,hd,tg,pole)=>armTo(J,s,e2,hd,tg,pole),L=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);
  const both=(fn)=>{[[3,4,5,-1],[6,7,8,1]].forEach(([a,b,c,sg])=>{const S0=J[a];if(!S0||S0[1]<-5||!J[c]||J[c][1]<-5)return;const Lt=Math.hypot(J[b][0]-S0[0],J[b][1]-S0[1],J[b][2]-S0[2])+Math.hypot(J[c][0]-J[b][0],J[c][1]-J[b][1],J[c][2]-J[b][2]);fn(a,b,c,sg,S0,Lt,J[c].slice());});};
  Object.assign(root,{dx:0,dy:0,dz:0,pitch:0,roll:0});
  if(fam==="bone"){   /* 骨の手：両手（杖）を上げてから、前の床へ向けて下ろす（魔法陣を描く） */
   if(bip)both((a,b,c,sg,S0,Lt,rest)=>{const up=[S0[0]+sg*0.05*Lt,S0[1]+0.75*Lt,S0[2]+0.25*Lt],dn=[S0[0]*0.55,S0[1]-0.55*Lt,S0[2]+0.85*Lt];arm(a,b,c,W?L(rest,up,e):S?L(up,dn,h):L(dn,rest,e),[sg,-0.3,-0.6]);});
   root.pitch=W?-0.1*e:S?0.26*h:0.26*bk;root.dz=S?0.08*h:W?-0.05*e:0.08*bk;}
  else if(fam==="cold"){   /* 冷気：息を吸って身を引き、両手を前へ伸ばして吹きつける */
   if(bip)both((a,b,c,sg,S0,Lt,rest)=>{const fw=[S0[0]*0.7,S0[1]+0.05*Lt,S0[2]+0.95*Lt],bk2=[S0[0]+sg*0.15*Lt,S0[1]-0.2*Lt,S0[2]-0.1*Lt];arm(a,b,c,W?L(rest,bk2,e):S?L(bk2,fw,h):L(fw,rest,e),[sg,-1,0]);});
   root.pitch=W?-0.16*e:S?0.16*h:0.16*bk;root.dy=W?0.06*e:S?0.06*(1-h):0;root.dz=W?-0.12*e:S?0.18*h:0.18*bk;if(R0.sq!==undefined||sp==="ghostslime")R0=Object.assign({},R0,{sq:W?1+0.12*e:S?1.12-0.24*h:0.88+0.12*e});}
  else if(fam==="fire"){   /* 火：首を引いて、口を開けて首を前へ（火を吐く）。口はかみつきの形のまま */
   if(bip)both((a,b,c,sg,S0,Lt,rest)=>{const bk2=[S0[0]+sg*0.2*Lt,S0[1]-0.3*Lt,S0[2]-0.35*Lt];arm(a,b,c,W?L(rest,bk2,e):S?bk2:L(bk2,rest,e),[sg,-1,-0.3]);});
   root.pitch=W?-0.2*e:S?-0.2+0.42*h:0.22*bk;root.dz=W?-0.1*e:S?-0.1+0.38*h:0.28*bk;root.dy=W?0.04*e:0;}
  else if(fam==="quake"){   /* 地鳴り：両こぶしを上げて、地面へ振り下ろす（腕のない子は体ごと跳んで落ちる） */
   if(bip&&sp!=="gargoyle")both((a,b,c,sg,S0,Lt,rest)=>{const up=[S0[0]*0.6,S0[1]+0.85*Lt,S0[2]+0.05*Lt],dn=[S0[0]*0.75,0.12,S0[2]+0.6*Lt];arm(a,b,c,W?L(rest,up,e):S?L(up,dn,h):L(dn,rest,e),[sg,0.3,-1]);});
   if(bip&&sp!=="gargoyle"){root.pitch=W?-0.12*e:S?-0.12+0.42*h:0.3*bk;root.dy=W?0.04*e:S?0.04-0.1*h:-0.06*bk;}
   else{root.dy=W?0.28*e:S?0.28*(1-h)-0.03*Math.sin(Math.PI*Math.min(1,k*3)):0;root.pitch=W?-0.1*e:S?0.12*h:0.12*bk;root.dz=S?0.12*h:W?0:0.12*bk;}}
  else if(fam==="web"){   /* 糸：腹を持ち上げて前へ向け、糸を飛ばす（頭を下げる）。11/29 前脚が床にささったので体を高く */
   root.pitch=W?0.5*e:S?0.5+0.08*Math.sin(Math.PI*Math.min(1,k*4)):0.5*bk;root.dy=W?0.3*e:S?0.3:0.3*bk;root.dz=W?-0.12*e:S?-0.12-0.06*Math.sin(Math.PI*Math.min(1,k*4)):-0.12*bk;}
  else if(fam==="spore"){   /* 胞子：体をふくらませて、ぷしゅっとしぼむ */
const pf=W?1-0.1*e:S?(k<0.3?0.9+0.32*(k/0.3):1.22-0.22*Math.min(1,(k-0.3)/0.45)):1;R0=Object.assign({},R0,{puff:pf});if(sp==="rotlord")R0.sq=W?1-0.15*e:S?(k<0.3?0.85+0.4*(k/0.3):1.25-0.25*Math.min(1,(k-0.3)/0.45)):1;
   root.dy=W?-0.04*e:S?(k<0.3?0.14*(k/0.3):0.14*(1-Math.min(1,(k-0.3)/0.4))):0;root.pitch=W?-0.08*e:S?0.06:0.06*bk;}
  else if(fam==="gaze"){   /* 視線：一度身を引いて、目を見開くように前へのり出して止める */
   root.dz=W?-0.12*e:S?-0.12+0.3*h:0.18*bk;root.pitch=W?-0.1*e:S?-0.1+0.24*h:0.14*bk;root.dy=W?0.04*e:S?0.04+0.04*h:0.08*bk;}
  return Object.assign({},R0,{J});};
 window.__labPose=(sp,st,k,o={})=>{k=Math.max(0,Math.min(1,k||0));const kit=typeof kitOf24==="function"?kitOf24(sp):sp,bip=/^(goblin|skeleton|imp|kobold|orc|golem|human|demon|gobx|lich|noble|lordk|gargoyle)$/.test(kit),rg=(m,t)=>rigSp24(sp,m,t);
  const root={dx:0,dy:0,dz:0,pitch:0,roll:0};let R;const T=o.t||0,side=o.side||1;
  if(st==="walk"){R=rg("walk",bip?(k*0.8):k);if(!bip)R=Object.assign({},R,{gait:k});}
  else if(st==="run"){R=rg("walk",bip?(k*0.8):k);if(!bip)R=Object.assign({},R,{gait:k,gaitAmp:1.35});root.pitch=0.16;root.dy=0.05*Math.abs(Math.sin(k*Math.PI*2));}   /* 歩きを前のめりに・はずむ（速さは呼ぶ側で k を速く進める） */
  else if(kit==="noble"&&/^(windup|strike|recover)$/.test(st))R=drainPose(rg("idle",T),st,k,root);   /* 吸血鬼：手をかざす */
  else if(bip&&o.unarmed&&kit!=="gargoyle"&&st==="windup"){R=clawArms(rg("idle",T),ease(k),0);root.pitch=-0.16*ease(k);root.dz=-0.15*ease(k);root.dy=-0.05*ease(k);}   /* 素手：身をかがめて、両手の爪を頭の横にふり上げる */
  else if(bip&&o.unarmed&&kit!=="gargoyle"&&st==="strike"){R=clawArms(rg("idle",T),1,ease(k));root.dz=0.55*sn1(k*0.85);root.pitch=0.32*sn1(k);root.dy=0.06*sn1(k);}   /* とびかかって、両手で前へつかみかかる（ひっかく・かみつく） */
  else if(bip&&o.unarmed&&kit!=="gargoyle"&&st==="recover"){R=clawArms(rg("idle",T),1-ease(k),1-ease(k));root.dz=0.55*(1-ease(k))*0.5;root.pitch=0.32*(1-ease(k))*0.4;}
  else if(st==="windup"){R=bip?rigLerp(rg("idle",T),rg("slash",0),ease(k)):rg("idle",T);root.pitch=-0.12*ease(k);root.dz=-0.1*ease(k);root.dy=bip?0:-0.06*ease(k);}   /* 足のない子は身をかがめて後ろへ */
  else if(st==="strike"){R=bip?rg("slash",0.6*ease(k)):rg("idle",T);root.dz=0.3*sn1(k*0.9);root.pitch=bip?0.12*sn1(k):0.3*sn1(k);root.dy=bip?0:0.12*sn1(k);}   /* 踏みこんで振り下ろす／体当たり */
  else if(st==="recover"){R=bip?rigLerp(rg("slash",0.6),rg("idle",T),ease(k)):rg("idle",T);root.dz=0.3*(1-ease(k))*0.6;}
  else if(st==="bowdraw"){R=bip?rigLerp(rg("idle",T),rg("cast",0.3),ease(k)):rg("idle",T);root.pitch=-0.05*k;}
  else if(st==="bowshoot"){R=bip?rg("cast",0.3+0.5*ease(k)):rg("idle",T);root.dz=-0.08*sn1(k);}
  else if(st==="dodge"){R=bip?rg("walk",0.2):rg("idle",T);root.dx=side*0.95*ease(k);root.dy=0.32*sn1(k);root.roll=-side*0.32*sn1(k);}   /* 横へ跳ぶ */
  else if(st==="knock"){R=bip?rg("hurt",0.3):rg("idle",T);const f=ease(Math.min(1,k*1.3));root.dz=-1.8*f;root.dy=0.7*sn1(k)*(1-k*0.5);root.pitch=(bip?-0.9:-0.35)*sn1(Math.min(1,k*1.2)*0.85);if(!bip)root.roll=0.5*sn1(k);}   /* 後ろへ吹っ飛ぶ */
  else if(st==="stagger"){R=bip?rg("hurt",0.1+0.2*sn1(k)):rg("idle",T);root.roll=0.18*Math.sin(k*Math.PI*3)*(1-k);root.pitch=-0.12*sn1(k);root.dz=-0.25*ease(k);}
  else if(st==="tired"){R=rg("idle",T*0.5);root.pitch=0.14;root.dy=-0.04+0.025*Math.sin(T*6);}   /* 前かがみで肩で息をする */
  else if(st==="down"){R=bip?rg("hurt",0.3):rg("idle",0);const f=ease(k);if(bip){root.pitch=-1.45*f;root.dz=-0.15*f;root.dy=0.06*f;}else{root.roll=1.5*f;root.dy=0.05*f;}}   /* 人の形はあおむけ、四つ足などは横だおし */   /* あおむけに倒れる */
  else R=rg("idle",T);
  if(sp==="slimeknight"&&!/^(walk|run|windup|strike|recover|knock|down|dodge|stagger|bowdraw|bowshoot)$/.test(st||""))R=proudPose(R);
  if(sp==="slimeknight"&&/^(walk|run)$/.test(st)){const t=((k%1)+1)%1,fast=st==="run";let hy=0,sq=1;   /* スライム騎兵の歩き：乗り物のスライムがはねて進む（乗り手は足を動かさず、胸を張ったまま） */
   if(t>0.2&&t<0.8){const u=(t-0.2)/0.6;hy=(fast?0.42:0.3)*Math.sin(Math.PI*u);sq=1+0.1*Math.sin(Math.PI*u);}else{const u=t<0.2?(t+0.2)/0.4:(t-0.8)/0.4;sq=1-(fast?0.26:0.2)*Math.sin(Math.PI*u);}
   R=proudPose(rg("idle",T));const rdy=-(1-sq)*0.97;R=Object.assign({},R,{sq,J:R.J.map(v=>v&&v[1]>-5?[v[0],v[1]+rdy,v[2]]:v)});root.dy=hy;root.pitch=(fast?0.12:0.07)*Math.sin(2*Math.PI*t);}
  if(sp==="slimeknight"&&/^(windup|strike|recover)$/.test(st)){let sq=1,sh=0;   /* スライム騎兵の攻撃：スライムがつぶれてため、前へのびて踏みこむ。乗り手はその上から斬る */
   if(st==="windup"){const e=ease(k);sq=1-0.2*e;sh=-0.15*e;}
   else if(st==="strike"){const a=Math.min(1,k*2.2);sq=0.84+0.3*Math.sin(Math.PI*Math.min(1,k*1.4))+0.16*a*0;sh=-0.15+0.7*Math.sin(Math.PI*Math.min(1,k*1.25))+0.15*a;if(k>0.8)sh*=1-(k-0.8)/0.2*0.5;}
   else{const e=ease(k);sh=0.2*(1-e);sq=1+0.06*(1-e);}
   const dy=-(1-sq)*0.97,dz=sh*0.97;R=Object.assign({},R,{sq,sh,J:R.J.map(v=>v&&v[1]>-5?[v[0],v[1]+dy,v[2]+dz]:v)});root.pitch*=0.4;}   /* スライム騎兵：胸を張って剣を立てる（騎士きどり） */
  if(!bip&&/^(windup|strike|recover)$/.test(st))R=beastAtk(kit,R,st,k,root);
  if(kit==="bat"&&st!=="down"){const sp2=st==="run"||st==="windup"||st==="strike"?24:15;R=Object.assign({},R,{flap:0.62*Math.sin(T*sp2)+0.08});}   /* コウモリはいつもはばたく（走る・攻撃は速く） */   /* 人の形でない子の攻撃：かみつく・体当たり・ふたを開く */
  {const fam=ATKF30[o.sp||sp];if(fam&&/^(windup|strike|recover)$/.test(st)){const base=bip?rg("idle",T):R;R=famAtk(fam,o.sp||sp,base,st,k,root,bip);}}   /* 系統ごとの攻撃（口・ふたはかみつきの形を残す） */
  return{R,root};};
 const rootM=r=>{if(!r)return null;const cp=Math.cos(r.pitch||0),sp=Math.sin(r.pitch||0),cr=Math.cos(r.roll||0),sr=Math.sin(r.roll||0);   /* 足もと中心：前後（x軸まわり、＋で前へ倒れる）→左右（z軸まわり） */
  return[cr,-sr*cp,sr*sp, sr,cr*cp,-cr*sp, 0,sp,cp];};
 const R0S={};
 const MAGIC30=/lich|eye|shaman|ogremage|wraitheye|mindlord|maou|imp|ghost/;
 /* 何を持たせるか：作りこんだ武器に持ちかえる（焼きこんだ武器はその手の分だけ隠す）。弓役は弓、魔法の子と魔法使い・僧侶は杖、盗賊は短剣、ほかは剣 */
 const NOWPN30=/golem|gargoyle|vaultkeeper|hauntchest|mimic|ghoul|^(vampire|count|noble|demon|gemeater|underlord|rotlord|slime|ghostslime|lavaslime|rotslime|elderdragon|serpent|lord|bogtroll|ifrit)$/,CLUB30=/^(orc|sapper)$/;   /* 素手で戦う子（爪・牙・こぶし。11/28 本人の指示）／こん棒の子 */   /* 素手で戦う子（石の体・爪） */
 const weaponPlan=(sp,M,role,mode,st)=>{if(st==="down")return{kind:null,hide:0};if(mode==="mine")return{kind:"pick",hide:1};if(NOWPN30.test(sp))return{kind:null,hide:M.hasW?1:0};if(CLUB30.test(sp))return{kind:"club",hide:M.hasW?6:0};if(sp==="minerorc")return{kind:"pickaxe",hide:M.hasW?6:0};if(sp==="ogremage")return{kind:"staff",hide:M.hasW?1:0};   /* 坑道オークはつるはし、鬼の術師は杖（形に焼いた武器は隠す） */
  if(role==="bow"||role==="snipe"||sp==="hunter")return{kind:"bow",hide:M.hasW?1:0};if(MAGIC30.test(sp)||sp==="mage"||sp==="priest")return{kind:"staff",hide:M.hasW?6:0};
  if(sp==="thief")return{kind:"dagger",hide:M.hasW?6:0};if(/^(warrior|knight|slimeknight|bonewarden)$/.test(sp))return{kind:"sword",hide:1,shield:1};return{kind:"sword",hide:M.hasW?6:0};};
 /* ===== 武器の型と段（11/29 本人「武器の一覧案」→「4」段の差を大きく＋種族の味つけ・光らせない・斧の段3はひげ斧）=====
    ゲームの魔物は1匹ずつ武器を持つ（WPN30：sword axe spear bow magic dagger shield fist fang、使うほど段1〜3）。3Dはそれを見て持たせる。
    呼ぶ側は a.wp（型）・a.wpT（段）か、a.ref.wp30（{k,xp}）を入れる。試し場では window.__labWp={k,t} で全員に持たせて見られる */
 const WPK30={sword:"sword",axe:"axe",spear:"spear",bow:"bow",magic:"staff",dagger:"dagger",shield:"shieldonly",fist:"fist",fang:null};
 const wpOf30=(a,sp)=>{const o=window.__labWp;if(o&&o.k)return{k:o.k,t:o.t||2};if(a&&a.wp)return{k:a.wp,t:a.wpT||1};const w=a&&a.ref&&a.ref.wp30;if(w&&w.k){const xp=w.xp||0,X=typeof WXP30!=="undefined"?WXP30:[0,40,130];return{k:w.k,t:xp>=X[2]?3:xp>=X[1]?2:1};}return null;};
 const weaponPlan2=(sp,M,role,mode,st,a)=>{const P=weaponPlan(sp,M,role,mode,st);P.t=2;if(st==="down"||mode==="mine"||NOWPN30.test(sp)||/^(warrior|knight|slimeknight|bonewarden|thief|hunter|mage|priest)$/.test(sp))return P;
  const W=wpOf30(a,sp);if(!W||!(W.k in WPK30))return P;let k=WPK30[W.k];if(k==="sword"&&CLUB30.test(sp))k="club";if(sp==="maou")k="staff";   /* 魔王は何を持っていても杖（前のセーブの剣も） */const hide=M.hasW?6:0;
  if(k==="shieldonly")return{kind:null,hide,shield:1,t:W.t};return{kind:k,hide,shield:0,t:W.t};};
 /* 段の色（11/29朝 本人「段1と段2の差を大きく」→ 段1は赤茶のさび色と白っぽい木、段2は明るい鋼。段1 さびた鉄と木・段2 鋼と金・段3 黒鋼に金のふちと赤い宝石。光らせない）と、種族の味つけ */
 const WPAL30=(sp,t)=>{const B=[{blade:[0.58,0.4,0.26],trim:[0.34,0.31,0.29],grip:[0.42,0.3,0.18],wood:[0.58,0.42,0.25]},{blade:[0.82,0.86,0.92],trim:[0.86,0.66,0.24],grip:[0.36,0.2,0.1],wood:[0.42,0.27,0.15]},{blade:[0.3,0.33,0.4],trim:[1.0,0.78,0.3],grip:[0.16,0.09,0.12],wood:[0.17,0.1,0.12]}][Math.max(1,Math.min(3,t))-1];
  const P=Object.assign({gem:[0.78,0.08,0.16],fl:""},B),s=sp||"";
  if(/^(skeleton|lich)$/.test(s)){P.blade=P.blade.map((v,i)=>v*[0.95,0.78,0.62][i]);P.fl="rust";}   /* 骸骨：さび */
  else if(s==="emberskel"){P.blade=[0.62,0.2,0.06];P.trim=[0.3,0.12,0.06];P.fl="ember";}   /* 燃える骸骨：赤黒く焼けた刃 */
  else if(s==="bonewarden"){P.blade=[0.9,0.86,0.74];P.trim=[0.78,0.74,0.62];P.fl="bone";}   /* 骨の番兵：骨の刃 */
  else if(/goblin|^gobx$|^sapper$|^shaman$/.test(s)&&t===1){P.blade=[0.56,0.56,0.52];P.wood=[0.46,0.32,0.18];P.fl="stone";}   /* ゴブリン：石の刃と手作りの柄 */
  else if(s==="berserker"){P.blade=P.blade.map((v,i)=>v*[1.0,0.72,0.72][i]);P.fl="blood";}   /* 狂戦士：血のついた刃 */
  else if(/kobold/.test(s)){P.fl="patch";}   /* コボルト：つぎはぎの柄 */
  return P;};
 window.__labMonDraw=q=>{if(window.__labMonOff)return false;glKeep30(q.gl);const a=q.a,sp=baseSp(a.sp),M=MS[sp]||loadMon(sp);if(!M||!M.ok||typeof rigSp24!=="function")return false;
  const T=q.now/1000+(a.ph||0),kit=typeof kitOf24==="function"?kitOf24(rigOf(sp)):sp,slime=kit==="slime",bip=!M.pt&&!slime;let mode="idle",t=T*0.6,R,RT=null,st=a.bst||null;
  let bk=a.bk||0;if(/^(windup|strike|recover)$/.test(st||"")&&bip&&weaponPlan2(sp,M,a.role||"","idle","windup",a).kind==="bow"){if(st==="windup")st="bowdraw";else if(st==="strike"){st="bowshoot";}else{st="bowshoot";bk=1;}}   /* 弓を持つ子の攻撃は「引く→放つ」に置きかえる */
  if(st&&window.__labPose){const P=window.__labPose(rigOf(sp),st,bk,{side:a.bside||1,t:T,unarmed:NOWPN30.test(sp),sp});R=P.R;RT=P.root;mode=st==="walk"||st==="run"?"walk":"idle";}   /* 戦闘：呼ぶ側が a.bst（状態）と a.bk（0〜1）を入れる */
  else{if(a.walking){mode="walk";t=bip?((a.dist||0)/1.3/(HSZ30[sp]||1))%0.8:((a.dist||0)/1.6)%1;}else if(a.mode==="sleep"){mode="sleep";}else if(bip&&a.mode==="mine"){mode="mine";t=(T/1.1)%1;}else if(bip&&/^(slash|lift|train|duel|spar)$/.test(a.mode)){mode="slash";t=(T/0.55)%1;}R=rigSp24(rigOf(sp),mode,t);}
  if(!R0S[sp])R0S[sp]=rigSp24(rigOf(sp),"idle",0);
  if(M.c==null){let h=0,x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(y>h)h=y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}M.c=Math.max(h,0.55*Math.max(x1-x0,z1-z0));M.hy=h;}
  const S=window.__labSize&&SIZE30[sp]!=null&&!window.__labOldSize?SIZE30[sp]*1.82/M.c:(typeof spScl24==="function"?spScl24(sp):1)*(a.mult||1);   /* 大きさ：人間＝1 の比率（本番 BODY30V2 の「大」）にそろえる */
  if(M.hy==null){let h=0;for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;if(M.P0[i*3+1]>h)h=M.P0[i*3+1];}M.hy=h;}a.h3d=M.hy*S;a.h3t=q.now;   /* 12/16 名札の高さ：3Dの体の背丈（2Dの絵の高さだと、低い子の名札が宙に浮いていた） */
  if(M.LEGS&&a.walking&&!st){const gl=window.__labGaitLen(sp)*S||1;R=Object.assign({},R,{gait:((a.dist||0)/gl)%1});}   /* 四つ足：進んだ距離で足を運ぶ */
  const WPn=weaponPlan2(sp,M,a.role||"",mode,st,a),kind=WPn.kind,hideW=WPn.hide;q.sp=sp;q.shield=WPn.shield;q.wt=WPn.t;R=holdPose30(R,kind,st,mode,bk);q.fist=!!(kind||q.shield)&&bip;q.R0h=R0S[sp]&&R0S[sp].J[2]?R0S[sp].J[2][1]:1.55;
  q.alpha=GHOST30.test(sp)?0.82:0;q.see37=q.bk30?0:(q.see||0);drawSkin(q,M,q.X,q.Y,q.Z,a.r||0,S,R,R0S[sp],slime,hideW,RT);   /* q.see：fp30 が渡す薄さ（焼くときは薄くしない） */if(bip&&(kind||q.shield))monTool(q,R,q.X,q.Y,q.Z,a.r||0,S,mode,kind,RT,st);
  if(window.__bakeCmp30&&!q.bk30&&q.PB&&q.VP){try{const V=q.VP,l=Math.hypot(V[0],V[4],V[8])||1,Rr=[V[0]/l,V[4]/l,V[8]/l],E=bkGet(a,q.EYE,q.X,q.Y,q.Z,q.gl),o=E?E.F*E.sc*0.75:1.5;   /* 調べる用：3Dのすぐ右に、同じ子の焼いた絵を並べる（大きさ・向き・足の位置のずれを見る） */
   window.__labBakeDraw({gl:q.gl,PB:q.PB,EYE:q.EYE,Rr,a,X:q.X+Rr[0]*o,Y:q.Y,Z:q.Z+Rr[2]*o,LB:1});}catch(e){}}
  return true;};
 /* ===== 焼いた絵（エージェントO 11/29。本人「魔物も3Dから焼いた絵に」）：重いとき（fp30 の LOD）に2Dで描く子を、前の2Dの絵ではなく、
    今の3D（lab/lite の形・SIZE30 の大きさ・武器の型と段）からその場で焼いた絵で描く。前もって全部は焼かない：画面に出た子の
    「種族・武器・カメラの見下ろす角度（15°きざみ）」ごとに、12方向×（立ち1＋歩き4）を1枚に焼いて覚える（多すぎたら古いものから捨てる）。
    焼くのは fp30 の1コマに1ポーズ（12方向）ずつ、時間で区切る（__labBakeStep）。焼けるまでは前の2Dの絵。
    3Dと同じ足の位置・大きさになるよう、真横からではなくカメラと同じ見下ろしで、まっすぐ（正投影）焼き、板もその角度に傾けて立てる ===== */
 const BAKE30=true;   /* スイッチ：true で焼いた絵を使う。false なら前の動き（LOD の2Dは前の2Dの絵）。11/29 層137 から true（1回の焼きは平均15ms・CPU4倍遅くで。エージェントO） */
 if(window.__labBakeOff===undefined)window.__labBakeOff=!BAKE30;   /* 試すときは ?bake か window.__labBakeOff=false */ if(/[?&]bake/.test(location.search))window.__labBakeOff=false;
 const BK30={m:new Map(),q:[],seq:0,use:0,st:{n:0,max:0,ms:0}},BKD=12,BKR=5,BKMAX=32;window.__labBakeStat=BK30.st;   /* 行：0 立ち・1〜4 歩き。戦いの一瞬の姿勢（振りかぶる・吹っ飛ぶなど）は立ちの絵で代わりにする */
 const bkNow=()=>(window.__rnow||performance.now.bind(performance))();
 const bkFree=E=>{try{const gl=E.gl;if(gl&&!gl.isContextLost()){E.tex&&gl.deleteTexture(E.tex);E.fb&&gl.deleteFramebuffer(E.fb);E.rb&&gl.deleteRenderbuffer(E.rb);}}catch(e){}E.tex=E.fb=E.rb=null;};
 const bkInfo=(a,EYE,X,Y,Z)=>{const sp=baseSp(a.sp),M=MS[sp]||loadMon(sp);if(!M||!M.ok||typeof rigSp24!=="function")return null;
  if(M.c==null){let h=0,x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(y>h)h=y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}M.c=Math.max(h,0.55*Math.max(x1-x0,z1-z0));}
  const sz=window.__labSize&&SIZE30[sp]!=null&&!window.__labOldSize,S=sz?SIZE30[sp]*1.82/M.c:(typeof spScl24==="function"?spScl24(sp):1),sc=sz?1:(a.mult||1),F=1.45*S*M.c;   /* 大きさは __labMonDraw と同じ式。SIZE30 にない子は a.mult をかけて描く */
  const W=weaponPlan2(sp,M,a.role||"","idle",null,a),e=Math.atan2(EYE[1]-(Y+0.4*F*sc),Math.hypot(EYE[0]-X,EYE[2]-Z)),eb0=Math.max(0,Math.min(4,Math.round(e/(Math.PI/12)))),eb=a.__bkeb!=null&&Math.abs(e-a.__bkeb*Math.PI/12)<Math.PI/12*0.75?a.__bkeb:eb0;a.__bkeb=eb;   /* 角度のきざみの境目で行ったり来たりしない（そのたびに別の絵を焼いて、焼けるまで前の2Dになっていた） */
  return{sp,M,S,sc,F,eb,key:[sp,W.kind||"",W.t||0,W.shield?1:0,W.hide||0,eb].join("|")};};
 const bkGet=(a,EYE,X,Y,Z,gl)=>{const I=bkInfo(a,EYE,X,Y,Z);if(!I)return null;let E=BK30.m.get(I.key);
  if(!E){if(BK30.m.size>=BKMAX){let old=null;BK30.m.forEach(x=>{if(!BK30.q.includes(x)&&(!old||x.use<old.use))old=x;});if(!old)return null;bkFree(old);BK30.m.delete(old.key);}
   const slime=(typeof kitOf24==="function"?kitOf24(rigOf(I.sp)):I.sp)==="slime",bip=!I.M.pt&&!slime;
   E=Object.assign(I,{gl,done:0,cell:I.S*I.M.c>2.4?160:96,   /* 1枚 約2MB（大きい子は約6MB）。多くて32枚（見下ろす角度ちがいで同じ種族が2〜3枚になる） */cyc:bip?1.04:I.M.LEGS?(window.__labGaitLen(I.sp)*I.S||1.6):1.6,
    a0:{sp:a.sp,ref:a.ref,role:a.role,wp:a.wp,wpT:a.wpT,m:a.m,hero:a.hero,lord:a.lord}});BK30.m.set(I.key,E);BK30.q.push(E);}
  E.use=++BK30.use;E.sc=I.sc;return E;};
 const bkRow=(o,E)=>{const gl=o.gl,c=E.cell;
  if(!E.tex){E.W=BKD*c;E.H=BKR*c;E.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,E.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,E.W,E.H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
   E.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,E.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,E.W,E.H);
   E.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,E.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,E.tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,E.rb);
   return;}   /* 絵の場所を作るだけで1回（描くのは次の回から）。全体は消さない：描く前にマスごとに消す。checkFramebufferStatus は GPU を待たせるので呼ばない
      （RGBA の絵＋DEPTH_COMPONENT16 は WebGL1 で必ず使える組み合わせ） */
  else gl.bindFramebuffer(gl.FRAMEBUFFER,E.fb);
  const r=E.done,el=E.eb*Math.PI/12,ce=Math.cos(el),se=Math.sin(el),h=E.F/2,yc=E.F*0.38,k=0.5/E.F,D=11;
  const VP=[1/h,0,0,0, 0,ce/h,-se*k,0, 0,-se/h,-ce*k,0, 0,-yc/h,0,1],EYE=[0,se*D+0.4*E.F,ce*D];   /* 正投影：右＝+X、上＝見下ろす角度に傾けた上、足もとが下から12% */
  /* 1回に焼くのは1ポーズのうち E.k 方向だけ（はじめ2。かかった時間から、1回が約15msになるよう次の数を決める・多くて4。50ms を超えないように） */
  if(!E.dm||E.dr!==r){E.dr=r;E.di=0;E.now=-(++BK30.seq)*1000;E.dm=Object.assign({},E.a0,{x:0,z:0,y:0,mult:1,ph:-E.now/1000,mode:"idle",walking:r>0,dist:r>0?(r-1)/4*E.cyc:0,bst:null});}
  const now=E.now,dm=E.dm;if(dm.__sk30)dm.__sk30.f=skF30(now);   /* 同じポーズの体の形（皮の計算）は、前の回の分を使い回す */
  const LT=[[0.9,1.9,2.2],[0,-999,0],[0,-999,0],[0,-999,0],[0,-999,0],[0,-999,0]],LF=[0.55,0,0,0,0,0],LC=[1,0.56,0.24];   /* たいまつ1本ぶんの暖かい光（夜の3Dに近い明るさ） */
  gl.enable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);const t0=bkNow(),i0=E.di,i1=Math.min(BKD,i0+(E.k||2));
  for(let i=i0;i<i1;i++){gl.viewport(i*c,r*c,c,c);gl.scissor(i*c,r*c,c,c);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);dm.r=i*2*Math.PI/BKD;
   window.__labMonDraw({gl,PB:o.PB,PM:o.PM,EYE,VP,a:dm,R:null,X:0,Y:0,Z:0,now,LT,LF,LC,bk30:1});}
  const per=(bkNow()-t0)/(i1-i0);E.k=Math.max(1,Math.min(4,Math.floor(15/Math.max(0.5,per))));E.di=i1;   /* 1回は約15ms・多くて4方向（たまたま速かった1回で12方向に増やして、次が100msをこえていた） */
  if(E.di>=BKD){E.done++;E.dm=null;if(E.done>=BKR)E.ok=1;}};
 window.__labBakeStep=o=>{const gl=o.gl;glKeep30(gl);if(!BK30.q.length||window.__labBakeOff)return;const t0=bkNow(),bud=o.budget||8;let n=0;
  /* gl.getParameter（GPU を待たせる）は使わない：戻す画面の大きさは描く面の大きさ。clearColor は fp30 が毎コマのはじめに決め直す */
  try{while(BK30.q.length&&n<(o.rows||3)){const E=BK30.q[0];   /* o.rows：1コマに焼く回の上限（LOD_ON43 の「軽い（2D）」で、まだ焼けていない子がいるときだけ多くする。lod43） */if(E.gl!==gl){BK30.q.shift();continue;}const s=bkNow(),fresh=!E.tex,nd=E.di===0?1:0,kk=E.k||2;bkRow(o,E);const d=bkNow()-s;BK30.st.n++;BK30.st.ms+=d;BK30.st.max=Math.max(BK30.st.max,d);if(d>50){BK30.st.over=(BK30.st.over||0)+1;const L=BK30.st.slow||(BK30.st.slow=[]);if(L.length<30)L.push([E.key,Math.round(d),fresh?"new":nd?"pose":"dir",kk]);}
    if(E.ok||E.bad)BK30.q.shift();n++;if(bkNow()-t0>bud)break;}}
  catch(e){window.__labErr="bake "+e;const E=BK30.q.shift();if(E)E.bad=1;}
  finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);}};
 window.__lab3dSt=s0=>{const sp=baseSp(s0),M=MS[sp]||loadMon(sp);return M.ok?"ok":M.bad?"bad":"load";};   /* LOD_ON43：その種族の3Dの形が「ok（描ける）・load（読みこみ中）・bad（ない）」か。読みこみ中は前の2Dの絵を出さずに待つ（lod43） */
 window.__labBakeWant=q=>{if(window.__labBakeOff)return;try{bkGet(q.a,q.EYE,q.X,q.Y,q.Z,q.gl);}catch(e){}};   /* 3Dで描いている間に、先に焼いておく（重くなって2Dに切りかわったとき、もう焼けているように） */
 window.__labBakeDraw=q=>{if(window.__labBakeOff)return false;const {gl,PB,EYE,Rr,a,X,Y,Z}=q;glKeep30(gl);let E=null;try{E=bkGet(a,EYE,X,Y,Z,gl);}catch(e){}
  if(E&&(!E.ok||E.bad||!E.tex)&&window.__ld43alt){const pre=E.key.slice(0,E.key.lastIndexOf("|")+1);let E2=null;BK30.m.forEach(x=>{if(x!==E&&x.ok&&!x.bad&&x.tex&&x.key.startsWith(pre)&&(!E2||Math.abs(x.eb-E.eb)<Math.abs(E2.eb-E.eb)))E2=x;});if(E2){E2.use=++BK30.use;E2.sc=E.sc;E=E2;}}   /* LOD_ON43（エージェントLD 11/30）：見下ろす角度が変わって新しい絵を焼いている間は、同じ子の別の角度の焼いた絵で描きつづける（前は焼けるまで前の2Dの絵に入れかわっていた） */
  if(!E||!E.ok||E.bad||!E.tex)return false;
  const view=Math.atan2(EYE[0]-X,EYE[2]-Z),i=((Math.round(((a.r||0)-view)/(2*Math.PI/BKD))%BKD)+BKD)%BKD,cy=E.cyc,row=a.walking&&!a.bst?1+Math.floor((((a.dist||0)%cy+cy)%cy)/cy*4)%4:0;
  const el=E.eb*Math.PI/12,fx=X-EYE[0],fz=Z-EYE[2],fl=Math.hypot(fx,fz)||1,ce=Math.cos(el),se=Math.sin(el),F=E.F*E.sc,c=E.cell;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,E.tex);gl.uniform1i(PB.U("tx"),0);gl.uniform1f(PB.U("OL"),0);gl.uniform1f(PB.U("AM"),0);gl.uniform1f(PB.U("DK"),0);gl.uniform1f(PB.U("FL"),0);
  gl.uniform4f(PB.U("UR"),i*c/E.W,(row+1)*c/E.H,c/E.W,-c/E.H);gl.uniform1f(PB.U("LB"),q.LB||1);gl.uniform3fv(PB.U("R"),Rr);gl.uniform3f(PB.U("UPV"),fx/fl*se,ce,fz/fl*se);
  const sa37=q.see>0&&q.see<0.99?q.see:0;if(sa37){gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,sa37);}   /* SEE_ON37：焼いた絵も同じ濃さで薄く（板1枚なので重なりは出ない） */
  gl.uniform3f(PB.U("C"),X,Y,Z);gl.uniform4f(PB.U("Q"),-F/2,-0.12*F,F,F);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.uniform3f(PB.U("UPV"),0,1,0);if(sa37){gl.disable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}return true;};
 /* SEE_ON37：大きい子の本当の広がり（翼をふくむ横の半分・背の高さ。m）。fp30 が「カメラと戦いの間に入ったか」を見るのに使う。種族ごとに1回だけ計算 */
 const EXT37={};window.__labExt37=s0=>{const sp=baseSp(s0);if(EXT37[sp])return EXT37[sp];const M=MS[sp];if(!M||!M.ok||M.c==null||SIZE30[sp]==null)return null;const S=SIZE30[sp]*1.82/M.c;let h=0,wx=0,wz=0;
  for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(y>h)h=y;if(Math.abs(x)>wx)wx=Math.abs(x);if(Math.abs(z)>wz)wz=Math.abs(z);}
  return EXT37[sp]={hx:Math.max(0.5,wx*S),hz:Math.max(0.5,wz*S),h:h*S};};   /* hx＝横（翼）・hz＝前後（頭としっぽ）。体の向き a.r で回して使う */
 window.__labGLReset=()=>{GLK30=null;MP=null;PT=null;GL3=null;Object.keys(PB3).forEach(k=>delete PB3[k]);Object.keys(TB).forEach(k=>delete TB[k]);Object.values(MS).forEach(M=>{if(M)M.g=null;});BK30.m.forEach(bkFree);BK30.m.clear();BK30.q.length=0;};   /* 文脈が失われたとき（fp30 が呼ぶ） */
 /* ===== 図鑑（?gallery）：全部の魔物と勇者の3Dを、ポーズを切りかえて見る。?gallery&auto で自動でめぐる（撮影用） ===== */
 const GNOW=()=>window.__galT!=null?window.__galT:performance.now();
 function startGallery(){if(document.getElementById("gal3d"))return;const auto=/auto/.test(location.search);
  /* 図鑑は1人で描く（エージェントG 11/30）：層150から、セーブのない人はタイトルなしで主の間（歩く画面 fp26）から始まるので、図鑑の裏で歩く画面も3Dを描いていた。
     3Dの網・シェーダーの置き場（MS・PB3 など）は1つしかなく、2つの文脈が取り合って「よその文脈の物」で全部失敗＝何も映らず、重さも2倍で1秒1〜2コマだった。
     図鑑を開いたら歩く画面を閉じ、図鑑の間は開き直させない（main30 の「閉じていたら開く」見張りも fpOpen26 を通るので、ここで止まる） */
  try{const x=document.querySelector('#fp26 [data-f="x"]');if(x)x.click();}catch(e){}
  if(typeof fpOpen26==="function"&&!window.__galFp30){const f0=fpOpen26;window.__galFp30=1;window.fpOpen26=function(){if(document.getElementById("gal3d"))return;return f0.apply(this,arguments);};}
  const LIST=window.__galList||["goblin",...Object.keys(SIZE30).filter(k=>k!=="goblin"&&k!=="human"&&k!=="gobx")],JA={};try{LIST.forEach(k=>{JA[k]=typeof monName5==="function"?monName5({sp:k,evos:0}):k;});}catch(e){}
  const JOB={warrior:"戦士",knight:"騎士",thief:"盗賊",hunter:"狩人",mage:"魔法使い",priest:"僧侶",lord:"主",noble:"貴族",demon:"悪魔",gobx:"ゴブリン（別）"};
  const wrap=document.createElement("div");wrap.id="gal3d";try{document.getElementById("lab27").style.display="none";}catch(e){}wrap.style.cssText="position:fixed;inset:0;z-index:99999;background:#1c1512;color:#f3e2c0;font:14px sans-serif;touch-action:none";
  wrap.innerHTML=`<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;left:0;right:0;top:0;padding:8px;display:flex;gap:6px;align-items:center;background:#0008"><button data-g="p">◀</button><b style="flex:1;text-align:center;font-size:17px"></b><button data-g="n">▶</button></div>
   <div class="gp" style="position:absolute;left:0;right:0;bottom:0;padding:6px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;background:#0008"></div>`;document.body.appendChild(wrap);
  wrap.querySelectorAll("button").forEach(b=>b.style.cssText="font-size:16px;padding:6px 12px;border-radius:8px;border:0;background:#5a3a22;color:#fff");
  const ST=[["idle","待つ"],["walk","歩く"],["run","走る"],["atk","攻撃"],["bow","弓"],["dodge","よける"],["knock","吹っ飛ぶ"],["stagger","よろける"],["tired","息切れ"],["down","倒れる"]];let cur=0,pose="walk",t0=GNOW(),turn=0;
  const gp=wrap.querySelector(".gp");ST.forEach(([k,n])=>{const b=document.createElement("button");b.textContent=n;b.dataset.s=k;b.style.cssText="font-size:14px;padding:6px 10px;border-radius:8px;border:0;background:#3a2a1e;color:#fff";b.onclick=()=>{pose=k;t0=GNOW();mark();};gp.appendChild(b);});
  const mark=()=>gp.querySelectorAll("button").forEach(b=>b.style.background=b.dataset.s===pose?"#c7832e":"#3a2a1e");mark();
  const title=wrap.querySelector("b"),setT=()=>{const k=LIST[cur];title.textContent=(JOB[k]||JA[k]||k)+"（"+k+"・大きさ "+SIZE30[k]+"）　"+(cur+1)+"/"+LIST.length;};
  const go=d=>{cur=(cur+d+LIST.length)%LIST.length;loadMon(LIST[cur]);setT();t0=GNOW();};wrap.querySelector('[data-g="p"]').onclick=()=>go(-1);wrap.querySelector('[data-g="n"]').onclick=()=>go(1);
  let dragX=null;wrap.addEventListener("pointerdown",e=>{if(e.target.tagName==="CANVAS")dragX=e.clientX;});addEventListener("pointermove",e=>{if(dragX!=null){turn+=(e.clientX-dragX)*0.01;dragX=e.clientX;}});addEventListener("pointerup",()=>dragX=null);
  const cv=wrap.querySelector("canvas"),gl=cv.getContext("webgl",{antialias:true});setT();LIST.slice(0,3).forEach(loadMon);
  const persp=(f,a,n,fr)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0];},look=(e,c,u)=>{const z=nrm(sub(e,c)),x=nrm(crs(u,z)),y=crs(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];},
   mul=(a,b)=>{const r=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r;};
  const floorV=[],floorN=[],floorC=[];for(let k=0;k<32;k++){const a0=k/32*6.2832,a1=(k+1)/32*6.2832;[[0,0,0],[Math.cos(a1)*3,0,Math.sin(a1)*3],[Math.cos(a0)*3,0,Math.sin(a0)*3]].forEach(p=>{floorV.push(...p);floorN.push(0,1,0);floorC.push(0.42,0.33,0.24);});}
  let last=GNOW(),autoT=0;
  const frame=()=>{if(!document.getElementById("gal3d"))return;glKeep30(gl);const now=GNOW(),dt=Math.min(0.1,(now-last)/1000);last=now;   /* 図鑑の文脈を名のる：先に歩く画面が作った網・シェーダーが残っていたら捨てて、図鑑の文脈で作り直す */
   const W=cv.clientWidth*devicePixelRatio,H=cv.clientHeight*devicePixelRatio;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}gl.viewport(0,0,W,H);gl.clearColor(0.11,0.08,0.07,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
   if(auto){autoT+=dt;const order=window.__galOrder||["walk","atk","run","dodge","knock"];const per=window.__galPer||2.2;const ix=Math.floor(autoT/per);if(ix>=order.length){autoT=0;go(1);}else if(pose!==order[ix]){pose=order[ix];t0=now;mark();}}
   if(window.__galLine){const GLN=window.__galLine,list=GLN.list;list.forEach(s2=>{if(!MS[s2])loadMon(s2);});const ready=list.every(s2=>MS[s2]&&(MS[s2].ok||MS[s2].bad));window.__galLineReady=false;   /* 背の順（11/29 本人「背の順で実際の3D絵使って並べて」）：本当の大きさ（SIZE30×1.82m）で横に並べ、正射影で撮る */
    if(ready){let x=0;const items=[];for(const s2 of list){const M2=MS[s2];if(!M2.ok)continue;if(M2.c==null||M2.h==null){let h=0,x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<M2.NV;i++){if(M2.WP&&M2.WP[i])continue;const xx=M2.P0[i*3],y=M2.P0[i*3+1],z=M2.P0[i*3+2];if(y>h)h=y;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(z<z0)z0=z;if(z>z1)z1=z;}M2.c=Math.max(h,0.55*Math.max(x1-x0,z1-z0));M2.h=h;M2.L=Math.max(x1-x0,z1-z0);M2.wx=x1-x0;}
      if(M2.wx==null){let x0=9,x1=-9;for(let i=0;i<M2.NV;i++){if(M2.WP&&M2.WP[i])continue;const xx=M2.P0[i*3];if(xx<x0)x0=xx;if(xx>x1)x1=xx;}M2.wx=x1-x0;}
      const S2=SIZE30[s2]*1.82/M2.c,w=Math.max(0.3,M2.wx*S2*1.05);items.push({s:s2,x:x+w/2,h:M2.h*S2,w});x+=w+(GLN.gap||0.15);}
     const Wt=x,Hm=GLN.hmax,cx=Wt/2,cy=Hm/2,hw=Wt/2+0.1,hh=Hm/2+0.08,EYE=[cx,cy+6,40],tg=[cx,cy,0],O=[1/hw,0,0,0,0,1/hh,0,0,0,0,-2/99.9,0,0,0,-100.1/99.9,1],VP=mul(O,look(EYE,tg,[0,1,0]));
     const L=[0,1,2,3,4,5].map(i=>[Wt*(i+0.5)/6+0.8,Math.max(2.6,Hm*0.8),Math.max(2.2,Hm*0.5)]),q={gl,PB:null,PM:null,EYE,VP,LT:L,LF:[1.3,1.3,1.3,1.3,1.3,1.3].map(v=>v*Math.max(1,Hm/2.2)),LC:[1,0.62,0.32]};
     for(const it of items){const s2=it.s,M2=MS[s2],S2=SIZE30[s2]*1.82/M2.c;const P=window.__labPose(rigOf(s2),"idle",0,{side:1,t:0,unarmed:NOWPN30.test(s2),sp:s2});if(!R0S[s2])R0S[s2]=rigSp24(rigOf(s2),"idle",0);const kit=kitOf24(rigOf(s2)),slime=kit==="slime",bip=!M2.pt&&!slime;
      const WPn=weaponPlan2(s2,M2,"","idle",null,null),kind=WPn.kind;q.sp=s2;q.shield=WPn.shield;q.wt=WPn.t;const PR=holdPose30(P.R,kind,null,"idle",0);q.fist=!!(kind||q.shield)&&bip;q.R0h=R0S[s2]&&R0S[s2].J[2]?R0S[s2].J[2][1]:1.55;
      q.alpha=GHOST30.test(s2)?0.82:0;drawSkin(q,M2,it.x,0,0,0,S2,PR,R0S[s2],slime,WPn.hide,P.root);if(bip&&(kind||q.shield))monTool(q,PR,it.x,0,0,0,S2,"idle",kind,P.root,null);}
     const fv=[-1,0,-1.5,Wt+1,0,1.5,Wt+1,0,-1.5,-1,0,-1.5,-1,0,1.5,Wt+1,0,1.5],fn=[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0],fc=[];for(let i=0;i<6;i++)fc.push(0.42,0.33,0.24);toolDraw(q,new Float32Array(fv),new Float32Array(fn),new Float32Array(fn),new Float32Array(fc),6);
     window.__galLineItems=items.map(it=>({s:it.s,u:(it.x-(cx-hw))/(2*hw),h:it.h,w:it.w}));window.__galLineW=Wt;window.__galLineReady=true;}
    requestAnimationFrame(frame);return;}
   const sp=LIST[cur],M=MS[sp];const T=(now-t0)/1000;turn+=dt*0.35;
   if(M&&M.bad){title.textContent+="（まだない）";go(1);requestAnimationFrame(frame);return;}
   if(M&&M.ok){if(M.c==null||M.h==null||M.L==null){let h=0,   /* 11/30 G：歩く画面（__labMonDraw）が先に M.c だけ決めると、M.h・M.L がないまま＝カメラの位置が NaN で何も映らなかった。どれか欠けていたら測り直す（同じ式なので M.c は変わらない） */x0=9,x1=-9,z0=9,z1=-9;for(let i=0;i<M.NV;i++){if(M.WP&&M.WP[i])continue;const x=M.P0[i*3],y=M.P0[i*3+1],z=M.P0[i*3+2];if(y>h)h=y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}M.c=Math.max(h,0.55*Math.max(x1-x0,z1-z0));M.h=h;M.L=Math.max(x1-x0,z1-z0);}
    if(window.__galTurn!=null)turn=window.__galTurn;const Z=window.__galZoom||0,S=1.6/M.c,ht=M.h*S,dist=Math.max(ht*1.05,M.L*S*0.75)*2.9*(Z?0.45:1)*(window.__galFar||1),EYE=[Math.sin(turn)*dist,ht*(Z?(window.__galZy||0.66)+0.06:0.75),Math.cos(turn)*dist],tg=[0,ht*(Z?(window.__galZy||0.66):0.42),0],VP=mul(persp(0.62,W/H,0.1,60),look(EYE,tg,[0,1,0]));
    const L=[[EYE[0]*0.6+1.2,2.6,EYE[2]*0.6+0.8],[-2,1.5,-2],[0,-99,0],[0,-99,0],[0,-99,0],[0,-99,0]],q={gl,PB:null,PM:null,EYE,VP,LT:L,LF:[1.3,0.5,0,0,0,0],LC:[1,0.62,0.32]};
    let st=null,k=0,side=1,dz=0;if(pose==="walk"){st="walk";k=(T*1.25/1.3/0.8)%1;}else if(pose==="run"){st="run";k=(T*2.6/1.3/0.8)%1;}else if(pose==="atk"){const c=T%1.4;if(c<0.45){st="windup";k=c/0.45;}else if(c<0.57){st="strike";k=(c-0.45)/0.12;}else if(c<1.0){st="recover";k=(c-0.57)/0.43;}else st="idle";const Mg=MS[sp];if(Mg&&Mg.ok&&!Mg.pt&&/^(windup|strike|recover)$/.test(st)&&weaponPlan2(sp,Mg,"","idle","windup",null).kind==="bow"){if(st==="windup")st="bowdraw";else if(st==="strike")st="bowshoot";else{st="bowshoot";k=1;}}}
    else if(pose==="bow"){const c=T%1.8;if(c<0.9){st="bowdraw";k=c/0.9;}else if(c<1.1){st="bowshoot";k=(c-0.9)/0.2;}else st="idle";}else if(pose==="dodge"){const c=T%1.6;st=c<0.5?"dodge":"idle";k=c/0.5;side=Math.floor(T/1.6)%2?1:-1;}
    else if(pose==="knock"){const c=T%2.2;st=c<0.9?"knock":"idle";k=c/0.9;}else if(pose==="stagger"){const c=T%1.6;st=c<1?"stagger":"idle";k=c;}else if(pose==="tired")st="tired";else if(pose==="down"){st="down";k=Math.min(1,(T%3)/0.8);}else st="idle";
    const P=window.__labPose(rigOf(sp),st,k,{side,t:T,unarmed:NOWPN30.test(sp),sp});if(window.__galNoRoot){P.root.dx=0;P.root.dz=0;}if(!R0S[sp])R0S[sp]=rigSp24(rigOf(sp),"idle",0);const kit=kitOf24(rigOf(sp)),slime=kit==="slime",bip=!M.pt&&!slime;
    if(st==="knock"||st==="dodge"){} 
    const WPn=weaponPlan2(sp,M,pose==="bow"?"bow":"","idle",st,null),kind=WPn.kind;q.sp=sp;q.shield=WPn.shield;q.wt=WPn.t;const PR=holdPose30(P.R,kind,st,"idle",k);q.fist=!!(kind||q.shield)&&bip;q.R0h=R0S[sp]&&R0S[sp].J[2]?R0S[sp].J[2][1]:1.55;
    q.alpha=GHOST30.test(sp)?0.82:0;drawSkin(q,M,0,0,0,0,S,PR,R0S[sp],slime,WPn.hide,P.root);if(bip&&(kind||q.shield))monTool(q,PR,0,0,0,0,S,"idle",kind,P.root,st);toolDraw(q,new Float32Array(floorV),new Float32Array(floorN),new Float32Array(floorN),new Float32Array(floorC),floorV.length/3);}
   else{loadMon(sp);}
   window.__galF=(window.__galF||0)+1;requestAnimationFrame(frame);};requestAnimationFrame(frame);
  addEventListener("keydown",e=>{if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1);});window.__galGo=go;window.__galPose=p=>{pose=p;t0=GNOW();mark();};}
 if(/[?&]gallery/.test(location.search))addEventListener("load",()=>setTimeout(startGallery,300));
 window.__labGob=o=>{glKeep30(o.gl);try{if(!(o.EYE&&o.R&&o.EYE[1]-(o.R.Y||0)>5))drawProps(o);}catch(e){window.__labErr="props "+e;}if(window.__labGobOff)return;const {gl,PB,texOf,SHADOW,EYE,P,R,floorY,gFree,Rr}=o;if(!R||!R.G)return;
  const t=(window.__labT!=null?window.__labT:o.now)/1000,G=R.G,free=(x,z)=>gFree(G,x,z-R.Z,0.45,1.7);
  if(!g){let x=P.x,z=P.z-3;for(let k=0;k<200&&!free(x,z);k++){x=P.x+(rnd()-0.5)*6;z=P.z-1-rnd()*6;}g={x,z,tx:x,tz:z,yaw:Math.PI,wait:0,lt:t};}
  const dt=Math.min(0.1,Math.max(0,t-g.lt));g.lt=t;
  if(window.__labTour&&!g.path){const T=window.__labTour,S=0.5,X0=-20,Z0=R.Z-56,NX=88,NZ=118,F=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)F[j*NX+i]=free(X0+i*S,Z0+j*S)?1:0;   /* 撮影用：見どころを順にめぐる道を、歩ける所だけでさがす */
   const cell=(x,z)=>{let bi=-1,bd=1e9;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if(!F[j*NX+i])continue;const d=(X0+i*S-x)**2+(Z0+j*S-z)**2;if(d<bd){bd=d;bi=j*NX+i;}}return bi;};
   const bfs=(a,b)=>{const pr=new Int32Array(NX*NZ).fill(-1),q=[a];pr[a]=a;for(let h=0;h<q.length;h++){const c=q[h];if(c===b)break;const i=c%NX,j=(c-i)/NX;for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NZ)continue;const n2=jj*NX+ii;if(!F[n2]||pr[n2]>=0)continue;pr[n2]=c;q.push(n2);}}if(pr[b]<0)return[];const out=[];for(let c=b;c!==a;c=pr[c])out.push(c);return out.reverse();};
   let cur=cell(g.x,g.z);const raw=[];for(const p2 of T){const b=cell(p2[0],R.Z+p2[1]);bfs(cur,b).forEach(c=>{const i=c%NX;raw.push([X0+i*S,Z0+(c-i)/NX*S]);});cur=b;}
   const los=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/0.2);for(let k=1;k<n;k++){if(!free(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;}return true;};
   const sm=[];let k=0;while(k<raw.length){let m=Math.min(raw.length-1,k+12);while(m>k+1&&!los(raw[k],raw[m]))m--;sm.push(raw[m]);k=m===k?k+1:m;}g.path=sm;g.pi=0;}
  if(g.path&&g.pi<g.path.length){const p2=g.path[g.pi];if(Math.hypot(p2[0]-g.x,p2[1]-g.z)<0.5)g.pi++;g.tx=p2[0];g.tz=p2[1];g.wait=0;}
  let moving=false;
  if(g.wait>0)g.wait-=dt;else{const dx=g.tx-g.x,dz=g.tz-g.z,d=Math.hypot(dx,dz);
   if(d<0.15){g.wait=0.8+rnd()*1.2;for(let k=0;k<60;k++){const a=rnd()*6.283,r=2.5+rnd()*4,x=g.x+Math.sin(a)*r,z=g.z+Math.cos(a)*r;let ok=true;for(let q=1;q<=8;q++){if(!free(g.x+(x-g.x)*q/8,g.z+(z-g.z)*q/8)){ok=false;break;}}if(ok){g.tx=x;g.tz=z;break;}}}
   else{const ty=Math.atan2(dx,dz);let dd=ty-g.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));g.yaw+=Math.sign(dd)*Math.min(Math.abs(dd),3.2*dt);   /* 体の向きを先に変えて、向いている方へ進む（横すべりしない） */
   const cf=Math.max(0,Math.cos(dd)),sp=(window.__labSpd||1.25)*cf*cf,st=Math.min(d,sp*dt),nx=g.x+Math.sin(g.yaw)*st,nz=g.z+Math.cos(g.yaw)*st;
   if(st>1e-4&&(g.path&&g.pi<g.path.length||free(nx,nz))){g.x=nx;g.z=nz;moving=true;g.wd=(g.wd||0)+st;}else if(st>1e-4){g.tx=g.x;g.tz=g.z;}else{moving=Math.abs(dd)>0.05;g.wd=(g.wd||0)+0.35*dt;}}}   /* その場で向きを変えるときも足ぶみ */
  const gy=R.Y+floorY(R,g.x,g.z-R.Z);
  if(window.__labEye)P.eye=window.__labEye;
  if(window.__labChase){const fx=Math.sin(g.yaw),fz=Math.cos(g.yaw);let rad=window.__labRad||3.4,cx=g.x,cz=g.z;for(;rad>1.0;rad-=0.1){const sd=Math.sin(t*0.25)*0.9;cx=g.x-fx*rad+fz*sd;cz=g.z-fz*rad-fx*sd;if(gFree(G,cx,cz-R.Z,0.35,1.6))break;}   /* 撮影用：うしろから追いかけるカメラ */
   g.cx=g.cx==null?cx:g.cx+(cx-g.cx)*Math.min(1,dt*1.6);g.cz=g.cz==null?cz:g.cz+(cz-g.cz)*Math.min(1,dt*1.6);P.x=g.cx;P.z=g.cz;const ly=Math.atan2(g.x-P.x,-(g.z-P.z));g.ly=g.ly==null?ly:g.ly+Math.atan2(Math.sin(ly-g.ly),Math.cos(ly-g.ly))*Math.min(1,dt*3);P.yaw=g.ly;
   const dd=Math.hypot(g.x-P.x,g.z-P.z);P.pit=Math.atan2(gy+(window.__labTY??0.7)-(P.y+P.eye),dd)-0.05;}
  else if(window.__labCam){if(g.ph==null)g.ph=Math.atan2(P.x-g.x,P.z-g.z);g.ph+=dt*0.3;let rad=window.__labRad||3.2,cx,cz;for(;rad>0.9;rad-=0.1){cx=g.x+Math.sin(g.ph)*rad;cz=g.z+Math.cos(g.ph)*rad;if(gFree(G,cx,cz-R.Z,0.35,1.6))break;}
   if(rad<=0.9){g.ph+=dt*1.2;if(g.cx==null){g.cx=P.x;g.cz=P.z;}}else{g.cx=g.cx==null?cx:g.cx+(cx-g.cx)*Math.min(1,dt*3);g.cz=g.cz==null?cz:g.cz+(cz-g.cz)*Math.min(1,dt*3);}P.x=g.cx??cx;P.z=g.cz??cz;P.yaw=Math.atan2(g.x-P.x,-(g.z-P.z));
   const dd=Math.hypot(g.x-P.x,g.z-P.z);P.pit=Math.atan2(gy+(window.__labTY??0.85)-(P.y+P.eye),dd);}
  /* 影 */
  gl.uniform1f(PB.U("AM"),1);gl.uniform1f(PB.U("FL"),0);gl.uniform4f(PB.U("UR"),0,0,1,1);gl.uniform1f(PB.U("LB"),1);gl.bindTexture(gl.TEXTURE_2D,texOf(SHADOW));
  gl.uniform3f(PB.U("UPV"),0,0,1);gl.uniform3f(PB.U("R"),1,0,0);gl.uniform3f(PB.U("C"),g.x,gy+0.05,g.z);gl.uniform4f(PB.U("Q"),-0.75,-0.42,1.5,0.84);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(window.__lab3d&&G3.ok&&typeof rigSp24==="function"){   /* 足を床に止める：着いている足が前の絵と同じ場所に残るよう、体の描く位置を少しずらす（すべって見えた） */
   if(g.ox==null){g.ox=0;g.oz=0;}const cy2=Math.cos(g.yaw),sy2=Math.sin(g.yaw);
   if(dt<=0){}else if(moving){const Rw=rigSp24("goblin","walk",((g.wd||0)/1.3)%0.8),fi=Rw.J[11][1]<=Rw.J[14][1]?11:14,j=Rw.J[fi],fx=g.x+g.ox+j[0]*cy2+j[2]*sy2,fz=g.z+g.oz-j[0]*sy2+j[2]*cy2;
    if(g.st===fi&&g.pf){g.ox+=g.pf[0]-fx;g.oz+=g.pf[1]-fz;}g.ox*=0.985;g.oz*=0.985;const L=Math.hypot(g.ox,g.oz);if(L>0.3){g.ox*=0.3/L;g.oz*=0.3/L;}g.st=fi;g.pf=[g.x+g.ox+j[0]*cy2+j[2]*sy2,g.z+g.oz-j[0]*sy2+j[2]*cy2];}
   else{g.ox*=0.85;g.oz*=0.85;g.st=null;g.pf=null;}
   draw3d(o,Object.assign({},g,{x:g.x+g.ox,z:g.z+g.oz}),gy,t,moving);}
  else if(im.complete&&im.naturalWidth){const A=Math.atan2(EYE[0]-g.x,EYE[2]-g.z)-g.yaw,k=((Math.round(A/(Math.PI/4))%8)+8)%8;const col=moving?4+Math.floor(t*7.5)%6:Math.floor(t*2.5)%4;
   gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(PB.U("AM"),0);gl.bindTexture(gl.TEXTURE_2D,texOf(im));gl.uniform4f(PB.U("UR"),col/10,k/8,1/10,1/8);
   const d=Math.hypot(g.x-EYE[0],g.z-EYE[2]);gl.uniform1f(PB.U("LB"),Math.min(1.15,0.5+0.8*Math.exp(-d/6)));gl.uniform3fv(PB.U("R"),Rr);gl.uniform3f(PB.U("UPV"),0,1,0);gl.uniform3f(PB.U("C"),g.x,gy,g.z);gl.uniform4f(PB.U("Q"),-SZ/2,-SZ*(1-FOOT),SZ,SZ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(PB.U("AM"),1);gl.uniform3f(PB.U("UPV"),0,0,1);gl.uniform3f(PB.U("R"),1,0,0);gl.activeTexture(gl.TEXTURE0);
  window.__labG=g;};})();
