// ================= ためし：洞窟の訓練所に子5体（静止画用） =================
var TRAIN_W24 = (typeof window !== 'undefined' && window.__TW) || [2.78, 2.64];
const TRAIN_N24 = 5, SFX24 = ["", "B", "C", "D", "E"];
const TRAIN_FS24 = (() => {
  const P = ROOM_PARTS24;
  const sfx = (s, k) => !k ? s : s.replace(/\bJ\[/g, "J" + SFX24[k] + "[").replace(/\bHR\b/g, "HR" + SFX24[k]).replace(/\bTR\b/g, "TR" + SFX24[k]).replace(/\btool\b/g, "tool" + SFX24[k]).replace(/\bdeb\[/g, "deb" + SFX24[k] + "[")
    .replace(/vec2 body\(/g, "vec2 body" + SFX24[k] + "(").replace(/\bsHand\(/g, "sHand" + SFX24[k] + "(").replace(/vec4 charCol\(/g, "vec4 charCol" + SFX24[k] + "(");
  let uni = "uniform float CS;uniform vec3 OC[5];uniform float RC[5];uniform float tm;uniform float idm;\n";
  for (let k = 1; k < TRAIN_N24; k++) { const S = SFX24[k]; uni += `uniform vec3 J${S}[40];uniform mat3 HR${S};uniform mat3 TR${S};uniform vec4 deb${S}[6];uniform float tool${S};\n`; }
  let hands = "", bodies = "", mats = "";
  for (let k = 0; k < TRAIN_N24; k++) { hands += sfx(P.handTxt, k); bodies += sfx(P.bodyTxt, k); mats += sfx(P.matTxt, k); }
  let sc = P.scene;
  // 部屋の中身：寝わら・鉱石の岩をやめて、訓練所の道具に
  const cut = (a, b) => { const i = sc.indexOf(a), j = sc.indexOf(b, i); sc = sc.slice(0, i) + sc.slice(j); };
  cut(" // 寝わら", " // 掘る岩"); cut(" // 掘る岩", " // かがり火");
  sc = sc.replace("vec3 q=p-vec3(-2.05,0.0,-1.1);float a=sTap", "vec3 q=p-vec3(-2.05,0.0,0.55);float a=sTap");
  sc = sc.replace(" // かがり火", ` // 2体目の人形
 {vec3 q=p-vec3(0.95,0.0,-1.75);float a=sTap(q,vec3(0,0,0),vec3(0,1.25,0),0.05,0.045);float bx=sTap(q,vec3(-0.38,0.95,0),vec3(0.38,0.95,0),0.04,0.04);
  float bs=sTap(q,vec3(-0.25,0.0,0),vec3(0.25,0.0,0),0.07,0.07);float wd=min(a,min(bx,bs));if(wd<r.x)r=vec2(wd,12.0);
  float st=smin(sEll(q-vec3(0,0.78,0.02),vec3(0.22,0.3,0.18)),sEll(q-vec3(0,1.22,0.02),vec3(0.14,0.14,0.13)),0.05);if(st<r.x)r=vec2(st,13.0);}
 // 持ち上げ用の岩
 for(int i=0;i<3;i++){vec3 c=i==0?vec3(2.65,0.2,-1.35):i==1?vec3(2.25,0.15,-1.75):vec3(2.75,0.5,-1.55);float b=sEll(p-c,vec3(0.28,0.22,0.25)-float(i)*0.03)+(vnoise(p*8.0)-0.5)*0.05;if(b<r.x)r=vec2(b,16.0);}
 // 手合わせの輪（小石）
 for(int i=0;i<12;i++){float a=float(i)*0.5236;vec3 c=vec3(cos(a)*1.75,0.03,0.05+sin(a)*1.2);float b=sEll(p-c,vec3(0.09,0.06,0.08));if(b<r.x)r=vec2(b,16.0);}
 // たき火（輪の奥）：石の輪・まき・炎・火の粉
 {vec3 q=p-vec3(0.0,0.0,-2.45);for(int i=0;i<9;i++){float a=float(i)*0.698;float b=sEll(q-vec3(cos(a)*0.5,0.07,sin(a)*0.42),vec3(0.13,0.09,0.11))+(vnoise(q*10.0)-0.5)*0.03;if(b<r.x)r=vec2(b,10.0);}
  for(int i=0;i<3;i++){float a=float(i)*1.05+0.3;vec3 d=vec3(cos(a),0.0,sin(a))*0.3;float l=sTap(q,vec3(0,0.07,0)-d,vec3(0,0.13,0)+d,0.05,0.045);if(l<r.x)r=vec2(l,12.0);}
  float co=sEll(q-vec3(0,0.06,0),vec3(0.3,0.05,0.26));if(co<r.x)r=vec2(co,19.0);
  for(int i=0;i<3;i++){float fi=float(i);vec3 o=vec3(sin(fi*2.1)*0.1,0.08,cos(fi*2.1)*0.08);float fh=0.42+0.1*sin(tm*13.0+fi*2.0)-fi*0.07;
   float fla=sTap(q,o,o+vec3(0.05*sin(tm*9.0+fi),fh,0.0),0.15-fi*0.025,0.0);if(fla<r.x)r=vec2(fla,17.0);}
  for(int i=0;i<6;i++){float fi=float(i);float k=fract(tm*0.4+fi*0.19);vec3 e=vec3(sin(fi*2.7+tm)*0.25*k,0.4+k*1.6,cos(fi*1.9+tm*0.7)*0.2*k);float s2=length(q-e)-0.025*(1.0-k*0.6);if(s2<r.x)r=vec2(s2,17.0);}}
 // かがり火`);
  sc = sc.replace("float v=smoothstep(0.68,0.72,fbm(p*5.0+9.0));c=mix(c,lin(vec3(0.35,0.75,0.95)),v*0.8);emi=v*0.4;sp=0.3;", "sp=0.1;");
  // 子5体
  let scene = "vec3 scene(vec3 p){\n vec2 r=room(p);vec3 o=vec3(r,0.0);vec3 q;float bb;\n";
  for (let k = 0; k < TRAIN_N24; k++) scene += ` q=toC(p,OC[${k}],RC[${k}])/CS;bb=(length(q-vec3(0,0.9,0))-1.55)*CS;if(bb<0.3){vec2 b=body${SFX24[k]}(q);b.x*=CS;if(b.x<o.x)o=vec3(b,${k + 1}.0);}else if(bb<o.x)o=vec3(bb,0.0,-1.0);\n`;
  scene += " return o;}\n";
  sc = sc.slice(0, sc.indexOf("vec3 scene(vec3 p){")) + scene + sc.slice(sc.indexOf("float mapd(vec3 p)"));
  let shade = "  if(ob>0.5){vec4 cc;vec3 q;vec3 nl;\n";
  for (let k = 0; k < TRAIN_N24; k++) shade += `   ${k ? "else " : ""}if(ob<${k + 1}.5){q=toC(p,OC[${k}],RC[${k}])/CS;nl=frC(n,RC[${k}]);cc=charCol${SFX24[k]}(q,nl,m);}\n`;
  shade += "   c=cc.rgb;sp=cc.a;}\n";
  const a0 = sc.indexOf("  if(ob>0.5){float rr="), a1 = sc.indexOf("\n", a0) + 1; sc = sc.slice(0, a0) + shade + sc.slice(a1);
  sc = sc.replace("float id=hit<0.5?0.0:(sc.z>0.5?sc.z+2.0:(sc.y<10.5?1.0:((sc.y>16.5&&sc.y<17.5)||sc.y>20.5?6.0:5.0)));gl_FragColor=vec4(id/10.0,0.0,0.0,1.0);",
    "float id=hit<0.5?0.0:(sc.z>0.5?sc.z+9.0:(sc.y<10.5?1.0:((sc.y>16.5&&sc.y<17.5)||sc.y>20.5?6.0:5.0)));gl_FragColor=vec4(id/20.0,0.0,0.0,1.0);");
  sc = sc.replace("vec3 lin(vec3 c){return pow(c,vec3(2.2));}", "vec3 lin(vec3 c){return pow(c,vec3(2.2));}" + mats);
  // 広くする：洞窟の外枠だけ引きのばし（WX,WZ倍）、道具は同じ割合で置き直す
  const WX = TRAIN_W24[0], WZ = TRAIN_W24[1], f = v => v.toFixed(3), PX = x => f(x * WX * 0.96), PZ = z => f(z * WZ * 0.96);
  const V = (x, y, z) => `vec3(${PX(x)},${f(y)},${PZ(z)})`;
  const rep = (a, b) => { if (!sc.includes(a)) throw new Error("train24 rep: " + a); sc = sc.split(a).join(b); };
  rep("vec2 room(vec3 p){\n", `vec2 room(vec3 p){\n vec3 P0=p;p=vec3(p.x/${f(WX)},p.y,p.z/${f(WZ)});\n`);
  rep(" // 訓練台（わら人形）", " p=P0;\n // 訓練台（わら人形）");
  rep("caveIn(p.xz)>0.05", `caveIn(p.xz/vec2(${f(WX)},${f(WZ)}))>0.05`);
  rep("length(p.xz*vec2(0.8,1.1))-2.6", `length(p.xz/vec2(${f(WX)},${f(WZ)})*vec2(0.8,1.1))-2.6`);
  rep("smoothstep(-1.9,-3.4,p.z)", `smoothstep(${f(-1.9 * WZ)},${f(-3.4 * WZ)},p.z)`);
  rep("vec3(-2.45,1.1,0.85)", V(-2.45, 1.1, 0.85)); rep("vec3(2.55,1.1,-0.05)", V(2.55, 1.1, -0.05)); rep("vec3(-0.66,1.25,-1.5)", `vec3(${f(-0.66 * WX)},1.25,${f(-1.5 * WZ)})`);
  rep("vec3(2.55,0.45,0.95)", V(2.55, 0.45, 0.95)); rep("vec3(0.0,0.9,-3.6)", `vec3(0.0,0.9,${f(-3.6 * WZ)})`); rep("vec3(-2.45,1.05,0.85)", V(-2.45, 1.05, 0.85));
  rep("i==0?vec3(-2.45,0.0,0.85):vec3(2.55,0.0,-0.05)", `i==0?${V(-2.45, 0, 0.85)}:${V(2.55, 0, -0.05)}`);
  rep("i<4?vec3(-2.45,1.0,0.85):vec3(2.55,1.0,-0.05)", `i<4?${V(-2.45, 1, 0.85)}:${V(2.55, 1, -0.05)}`);
  rep("vec3(2.8,0.0,0.95)", V(2.8, 0, 0.95)); rep("vec3(-1.95,0.0,1.75)", V(-1.95, 0, 1.75)); rep("vec3(-1.95,0.12,1.75)", V(-1.95, 0.12, 1.75));
  rep("vec3(-1.35,0.0,-1.65)", V(-1.35, 0, -1.65)); rep("vec3(-2.05,0.0,0.55)", V(-2.05, 0, 0.55)); rep("vec3(0.95,0.0,-1.75)", V(0.95, 0, -1.75));
  rep("vec3(2.65,0.2,-1.35)", V(2.65, 0.2, -1.35)); rep("vec3(2.25,0.15,-1.75)", V(2.25, 0.15, -1.75)); rep("vec3(2.75,0.5,-1.55)", V(2.75, 0.5, -1.55));
  // 真ん中が暗くてがらんとしないように：天井の穴から差す光・木箱・樽・ランタン
  rep(" // かがり火", ` // 木箱（積んである）・樽・ランタン
 for(int i=0;i<4;i++){vec3 c=i==0?vec3(-2.15,0.26,-4.1):i==1?vec3(-1.36,0.22,-4.3):i==2?vec3(-1.8,0.72,-4.17):vec3(-3.2,0.24,3.55);vec3 h=i==1?vec3(0.22):i==2?vec3(0.2):vec3(0.26,0.24,0.24);
  float b=sBox(p-c,h)-0.015;if(b<r.x)r=vec2(b,22.0);}
 for(int i=0;i<3;i++){vec3 c=i==0?vec3(4.3,0.0,-4.17):i==1?vec3(5.03,0.0,-3.82):vec3(3.6,0.0,-4.45);vec3 q=p-c;float rr=0.24+0.035*sin(clamp(q.y/0.62,0.0,1.0)*3.1416);
  float b=max(length(q.xz)-rr,abs(q.y-0.31)-0.31)-0.01;if(b<r.x)r=vec2(b,23.0);}
 {vec3 q=p-vec3(-3.2,0.5,3.55);float l=sEll(q-vec3(0,0.13,0),vec3(0.085,0.11,0.085));if(l<r.x)r=vec2(l,17.0);float fr=max(max(abs(length(q.xz)-0.085)-0.012,abs(q.y-0.13)-0.13),0.095-abs(q.y-0.13));if(fr<r.x)r=vec2(fr,18.0);}
 // たき火（輪の奥）：石の輪・まき・炎・火の粉
 {vec3 q=p-vec3(0.0,0.0,-2.45);for(int i=0;i<9;i++){float a=float(i)*0.698;float b=sEll(q-vec3(cos(a)*0.5,0.07,sin(a)*0.42),vec3(0.13,0.09,0.11))+(vnoise(q*10.0)-0.5)*0.03;if(b<r.x)r=vec2(b,10.0);}
  for(int i=0;i<3;i++){float a=float(i)*1.05+0.3;vec3 d=vec3(cos(a),0.0,sin(a))*0.3;float l=sTap(q,vec3(0,0.07,0)-d,vec3(0,0.13,0)+d,0.05,0.045);if(l<r.x)r=vec2(l,12.0);}
  float co=sEll(q-vec3(0,0.06,0),vec3(0.3,0.05,0.26));if(co<r.x)r=vec2(co,19.0);
  for(int i=0;i<3;i++){float fi=float(i);vec3 o=vec3(sin(fi*2.1)*0.1,0.08,cos(fi*2.1)*0.08);float fh=0.42+0.1*sin(tm*13.0+fi*2.0)-fi*0.07;
   float fla=sTap(q,o,o+vec3(0.05*sin(tm*9.0+fi),fh,0.0),0.15-fi*0.025,0.0);if(fla<r.x)r=vec2(fla,17.0);}
  for(int i=0;i<6;i++){float fi=float(i);float k=fract(tm*0.4+fi*0.19);vec3 e=vec3(sin(fi*2.7+tm)*0.25*k,0.4+k*1.6,cos(fi*1.9+tm*0.7)*0.2*k);float s2=length(q-e)-0.025*(1.0-k*0.6);if(s2<r.x)r=vec2(s2,17.0);}}
 // かがり火`);
  rep("  else if(m<12.5){", `  else if(m>21.5&&m<22.5){vec3 q=p*vec3(1.0,1.0,1.0);float pl=smoothstep(0.0,0.05,abs(fract(p.y*4.0)-0.5)-0.42);c=lin(vec3(0.5,0.34,0.18))*(0.7+0.35*fbm(p*vec3(20.0,3.0,20.0)))*(1.0-0.5*pl);sp=0.04;}
  else if(m>22.5&&m<23.5){float bd=step(0.42,abs(fract(p.y*3.2+0.15)-0.5));c=mix(lin(vec3(0.44,0.28,0.14))*(0.7+0.35*fbm(p*vec3(30.0,3.0,30.0))),lin(vec3(0.25,0.24,0.26)),bd);sp=0.1+bd*0.4;}
  else if(m<12.5){`);
  rep("   vec3 V=-rd;float rim", `   {vec3 dl=vec3(-3.2,0.75,3.55)-p;float dd=length(dl);lig+=vec3(1.0,0.7,0.35)*1.6*(0.9+0.1*sin(tm*9.0))*clamp(dot(n,dl/dd)*0.85+0.15,0.0,1.0)/(1.0+dd*dd*0.75)*mix(0.5,1.0,occ);}
   {vec3 dl=vec3(0.0,0.75,-2.45)-p;float dd=length(dl);float fk=0.8+0.2*sin(tm*11.0)*sin(tm*6.1);lig+=vec3(1.0,0.55,0.22)*4.2*fk*clamp(dot(n,dl/dd)*0.85+0.15,0.0,1.0)/(1.0+dd*dd*0.5)*mix(0.5,1.0,occ);}
   vec3 V=-rd;float rim`);
  rep(" col=col/(1.0+col*0.2);", ` col=col/(1.0+col*0.2);`);
  rep("mix(2.1,0.18,", "mix(2.9,0.25,"); rep("/(1.0+dd*dd*1.1)", "/(1.0+dd*dd*0.58)");
  return P.head.replace("uniform float clr;", "uniform float clr;" + uni) + hands + bodies + sc;
})();
// CH: [{mode,t,o,r}×5]
async function trainDraw24(cv, CH, tm, cam, idm = 0){
  let S = cv.__tr; const gl = S ? S.gl : cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
  if (!S) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, SDF_VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, TRAIN_FS24)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    S = cv.__tr = { gl, p, b, U: n => gl.getUniformLocation(p, n) }; S.look = await sdfLook24("goblin"); S.tex = faceDraw24(gl, "goblin").t; }
  const U = S.U; gl.useProgram(S.p); gl.viewport(0, 0, cv.width, cv.height); gl.bindBuffer(gl.ARRAY_BUFFER, S.b); const al = gl.getAttribLocation(S.p, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const fw = V3.n(V3.s(cam.tg, cam.e)), rt = V3.n(V3.x(fw, [0, 1, 0])), up = V3.x(rt, fw);
  gl.uniform2f(U("res"), cv.width, cv.height); gl.uniform3fv(U("cam"), cam.e); gl.uniformMatrix3fv(U("camM"), false, new Float32Array([...rt, ...up, ...fw])); gl.uniform1f(U("fl"), cam.fl);
  CH.forEach((c, k) => { const R = rig24(c.mode, c.t), S2 = SFX24[k]; gl.uniform3fv(U("J" + S2), new Float32Array(R.J.flat())); gl.uniformMatrix3fv(U("HR" + S2), false, new Float32Array(R.HR)); gl.uniformMatrix3fv(U("TR" + S2), false, new Float32Array(R.TR)); gl.uniform1f(U("tool" + S2), R.tool);
    const f = new Float32Array(24); R.deb.forEach((d, i) => f.set(d, i * 4)); gl.uniform4fv(U("deb" + S2), f); });
  gl.uniform3fv(U("OC"), new Float32Array(CH.flatMap(c => c.o))); gl.uniform1fv(U("RC"), new Float32Array(CH.map(c => c.r))); gl.uniform1f(U("tm"), tm); gl.uniform1f(U("CS"), cam.cs || 1.0); gl.uniform1f(U("idm"), idm);
  gl.uniform3fv(U("skin"), S.look.skin); gl.uniform3fv(U("cloth"), S.look.cloth); gl.uniform1f(U("hasFace"), 2);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(U("face"), 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
