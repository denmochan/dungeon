// ================= 3Dの洞窟を画面に出す（軽い方式）：洞窟は最初に一度だけ描いて取っておき、毎コマは子だけ描く =================
const PAL24 = [14, 5, 5, 14, 15, 6, 20, 17, 6, 21, 21, 9, 23, 16, 28, 26, 18, 30, 27, 13, 11, 28, 22, 11, 28, 24, 30, 28, 34, 14, 29, 12, 11, 30, 27, 15, 33, 16, 13, 33, 28, 33, 34, 32, 15, 40, 20, 18, 41, 21, 17, 41, 35, 51, 41, 36, 22, 42, 37, 21, 46, 10, 19, 47, 22, 15, 47, 39, 57, 47, 44, 21, 48, 66, 19, 49, 43, 29, 51, 11, 12, 51, 44, 31, 52, 14, 12, 52, 40, 27, 53, 26, 13, 54, 25, 28, 54, 28, 24, 55, 43, 38, 55, 46, 41, 57, 13, 23, 57, 42, 54, 58, 34, 20, 58, 48, 69, 60, 47, 48, 61, 50, 72, 62, 38, 21, 62, 42, 42, 63, 48, 39, 64, 50, 48, 66, 52, 56, 68, 53, 63, 68, 71, 20, 69, 19, 13, 69, 27, 27, 69, 54, 67, 72, 88, 28, 73, 37, 25, 76, 46, 32, 79, 70, 85, 87, 78, 89, 90, 56, 34, 90, 57, 32, 94, 94, 35, 94, 103, 89, 97, 54, 35, 102, 116, 45, 111, 67, 39, 111, 118, 99, 115, 137, 45, 120, 80, 46, 122, 29, 25, 136, 87, 53, 137, 90, 50, 137, 153, 66, 138, 146, 152, 140, 157, 63, 154, 43, 57, 154, 80, 64, 158, 166, 169, 159, 186, 63, 161, 109, 63, 166, 181, 87, 171, 48, 38, 172, 187, 93, 174, 169, 81, 178, 109, 39, 182, 105, 85, 182, 120, 72, 185, 195, 122, 186, 182, 112, 190, 176, 159, 193, 57, 68, 196, 202, 204, 200, 196, 142, 206, 211, 212, 208, 160, 64, 209, 178, 124, 210, 201, 117, 214, 176, 97, 216, 209, 142, 223, 217, 166, 229, 221, 188, 232, 80, 41, 233, 115, 80, 233, 227, 199, 255, 192, 96, 18, 13, 16, 27, 23, 17, 38, 26, 20, 45, 33, 24, 50, 44, 40, 62, 48, 38, 68, 51, 37, 71, 54, 39, 72, 58, 43, 77, 57, 40, 77, 60, 44, 81, 60, 41, 82, 62, 44, 84, 64, 45, 85, 65, 47, 85, 67, 51, 89, 63, 44, 90, 68, 48, 91, 69, 48, 91, 70, 50, 92, 72, 53, 93, 76, 61, 94, 70, 50, 96, 73, 52, 96, 76, 58, 99, 72, 52, 99, 75, 52, 99, 76, 54, 99, 80, 63, 100, 77, 53, 100, 78, 56, 101, 77, 54, 101, 96, 75, 102, 78, 55, 103, 79, 55, 103, 84, 68, 104, 77, 55, 104, 80, 55, 104, 80, 56, 104, 81, 58, 106, 81, 58, 107, 83, 60, 108, 80, 56, 108, 81, 58, 108, 84, 60, 108, 84, 70, 110, 84, 58, 111, 83, 59, 112, 82, 58, 112, 84, 60, 116, 73, 59, 121, 95, 72, 125, 84, 35, 143, 102, 74, 169, 151, 105, 206, 201, 173, 0, 0, 0, 0, 0, 1, 6, 5, 6, 7, 7, 7, 8, 7, 8, 8, 9, 8, 9, 8, 9, 11, 10, 10, 11, 11, 11, 12, 12, 13, 12, 14, 11, 15, 12, 10, 15, 13, 13, 15, 14, 14, 15, 16, 14, 17, 13, 11, 17, 16, 14, 18, 14, 12, 19, 14, 12, 19, 15, 12, 20, 17, 14, 21, 16, 13, 24, 18, 14, 25, 23, 23, 31, 24, 19, 31, 28, 28, 32, 33, 31, 41, 31, 23, 43, 36, 29, 48, 37, 28, 49, 44, 35, 52, 38, 28, 57, 38, 27, 57, 44, 33, 62, 46, 33, 67, 59, 47, 72, 49, 33, 87, 61, 39, 89, 77, 62, 119, 117, 92, 255, 236, 140, 255, 190, 70, 240, 120, 30, 180, 40, 40, 140, 28, 32, 220, 70, 70, 90, 200, 240, 50, 130, 190, 250, 248, 235, 150, 165, 190, 115, 130, 155, 185, 198, 215, 85, 96, 118, 210, 215, 225, 130, 140, 150];
const CAMP24 = (() => { const yaw = 0.1, pitch = 0.62, d = 68, tg = [0, 0.4, -1.6];
  const e = [tg[0] + Math.sin(yaw) * d * Math.cos(pitch), tg[1] + d * Math.sin(pitch), tg[2] + Math.cos(yaw) * d * Math.cos(pitch)];
  const fw = V3.n(V3.s(tg, e)), rt = V3.n(V3.x(fw, [0, 1, 0])), up = V3.x(rt, fw); return { e, M: [...rt, ...up, ...fw], fl: 2.05 }; })();
const sclOf24 = c => spScl24(c.sp) * ((typeof EVOSCL25 !== "undefined" ? EVOSCL25 : [1])[c.evo || 0] || 1);
const SPEED24 = { slash: 0.85, mine: 1, lift: 1, idle: 1, sleep: 1 };
// PASS 0=全部 1=背景の色 2=背景の奥行き 3=子だけ（背景の絵に重ねる）
function makeFS24(ROOM, CH, bakeOnly){
  let s = caveFS24(ROOM, CH.map(c => c.sp));
  if (bakeOnly) { const i = s.indexOf("vec2 room(vec3 p){"), j = s.indexOf("vec3 scene(vec3 p){"); s = s.slice(0, i) + "vec2 room(vec3 p){return vec2(1e3,0.0);}\n" + s.slice(j); }
  s = s.replace("uniform float clr;", "uniform float clr;uniform float PASS;uniform vec2 vres;uniform vec2 crop;uniform float zoom;uniform sampler2D bgC;uniform sampler2D bgD;uniform float tA;uniform float tR;");
  s = s.replace("vec2 r=room(p);vec3 o=vec3(r,0.0);vec3 q;float bb;", "vec2 r=PASS>2.5?vec2(1e3,0.0):room(p);vec3 o=vec3(r,0.0);vec3 q;float bb;");
  s = s.replace(/\n q=toC\(p,OC\[(\d)\][^\n]*/g, m => "\n if(PASS<0.5||PASS>2.5){" + m.slice(1) + "}");
  const a = s.indexOf("void main(){"), sh0 = s.indexOf(" vec3 col=vec3(0.0);", a), sh1 = s.indexOf(" col=col/(1.0+col*0.2);", sh0);
  const shade = s.slice(sh0, sh1);
  const main = `void main(){
 vec2 vp=crop+gl_FragCoord.xy/zoom;vec2 uv=(vp-0.5*vres)/vres.y;vec3 rd=normalize(camM*vec3(uv,fl));vec3 ro=cam;
 float t=0.0,hit=0.0;vec3 sc;float tmax=110.0;vec2 bt=vp/vres;float bgT=110.0;vec4 bgc=vec4(0.0);
 if(PASS>2.5&&PASS<3.5){bgc=texture2D(bgC,bt);vec4 dd=texture2D(bgD,bt);bgT=(dd.r+dd.g/255.0)*120.0;tmax=min(bgT,110.0);}
 for(int i=0;i<300;i++){sc=scene(ro+rd*t);if(sc.x<0.0008*t&&sc.z>-0.5){hit=1.0;break;}t+=sc.x*0.8;if(t>tmax)break;}
 if(PASS>4.5&&hit<0.5){gl_FragColor=vec4(0.0);return;}
 if(PASS>1.5&&PASS<2.5){float T=hit>0.5?min(t,119.9):119.9;float v=T/120.0;float hi=floor(v*255.0)/255.0;gl_FragColor=vec4(hi,(v-hi)*255.0,0.0,1.0);return;}
 float id=hit<0.5?0.0:(sc.z>0.5?sc.z+9.0:(sc.y<10.5?1.0:((sc.y>16.5&&sc.y<17.5)||sc.y>20.5?6.0:5.0)));
 if(PASS>2.5&&PASS<3.5&&hit<0.5){vec3 cb=bgc.rgb;if(bgT<109.0){vec3 p=ro+rd*bgT;float d0=mapd(p);if(d0<1.2){vec3 L=normalize(vec3(-0.25,0.95,0.3));float s=shadow(p+vec3(0.0,0.02,0.0),L);float a=clamp(d0/0.4,0.0,1.0);cb*=mix(0.5,1.0,s)*mix(0.65,1.0,a);}}
  gl_FragColor=vec4(cb,bgc.a);return;}
${shade}
 col=col/(1.0+col*0.2);col=pow(col,vec3(1.0/2.2));gl_FragColor=vec4(col,PASS>4.5?(1.0+clamp((t-tA+tR)/(2.0*tR),0.0,1.0)*254.0)/255.0:id/20.0);}`;
  return s.slice(0, a) + main;
}

// パレットの置きかえ表（32×32×32）：1画素ごとに200色を探すのをやめ、表を1回引くだけにする（スマホで重いので）
let PALLUT25 = null;
function palLut25(){ if (PALLUT25) return PALLUT25; const n = PAL24.length / 3, d = new Uint8Array(1024 * 32 * 4);
  for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) for (let r = 0; r < 32; r++) { const R = r * 255 / 31, G = g * 255 / 31, B = b * 255 / 31; let bi = 0, bd = 1e18;
    for (let i = 0; i < n; i++) { const dr = R - PAL24[i * 3], dg = G - PAL24[i * 3 + 1], db = B - PAL24[i * 3 + 2], dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (dd < bd) { bd = dd; bi = i; } }
    const o = (g * 1024 + b * 32 + r) * 4; d[o] = PAL24[bi * 3]; d[o + 1] = PAL24[bi * 3 + 1]; d[o + 2] = PAL24[bi * 3 + 2]; d[o + 3] = 255; }
  return PALLUT25 = d; }
const POST_FS24 = `precision highp float;uniform sampler2D src;uniform sampler2D pal;uniform float npal;uniform vec2 sz;uniform float tm;
float idAt(vec2 p){return floor(texture2D(src,p/sz).a*20.0+0.5);}
bool fg(float i){return i>4.5&&i<5.5||i>9.5;}
void main(){vec2 p=gl_FragCoord.xy;vec4 s=texture2D(src,p/sz);float id=floor(s.a*20.0+0.5);vec3 c=s.rgb;
 if(id>5.5&&id<6.5)c*=0.9+0.12*sin(tm*13.0+p.x*0.3)*sin(tm*7.0+p.y*0.2);
 c=c*1.08+0.1333*c*c;
 bool ol=false;if(id>0.5&&id<2.5){ol=fg(idAt(p+vec2(1,0)))||fg(idAt(p-vec2(1,0)))||fg(idAt(p+vec2(0,1)))||fg(idAt(p-vec2(0,1)));}
 if(id>4.5&&id<5.5){float a=idAt(p+vec2(1,0)),b=idAt(p-vec2(1,0)),e=idAt(p+vec2(0,1)),f=idAt(p-vec2(0,1));ol=a>9.5||b>9.5||e>9.5||f>9.5;}
 if(ol){gl_FragColor=vec4(26.0/255.0,18.0/255.0,16.0/255.0,1.0);return;}
 vec3 q=floor(clamp(c,0.0,1.0)*31.0+0.5);vec3 best=texture2D(pal,vec2((q.b*32.0+q.r+0.5)/1024.0,(q.g+0.5)/32.0)).rgb;   // 色の置きかえ表（前もって計算）を1回引くだけ
 gl_FragColor=vec4(best,1.0);}`;


// 合成：洞窟の絵（取っておいたもの）＋足もとの影
const BGCOPY_FS24 = `precision highp float;uniform sampler2D bgC;uniform vec2 vres;uniform vec2 crop;uniform float zoom;uniform vec4 SH[32];uniform float nsh;
void main(){vec2 vp=crop+gl_FragCoord.xy/zoom;vec4 c=texture2D(bgC,vp/vres);float dk=1.0;
 for(int i=0;i<32;i++){if(float(i)>=nsh)break;vec2 d=(vp-SH[i].xy)/vec2(SH[i].z,SH[i].z*0.42);float q=length(d);dk*=mix(0.5,1.0,smoothstep(0.55,1.0,q));}
 gl_FragColor=vec4(c.rgb*dk,c.a);}`;
// 25：仮の絵（地図用の3D絵の帯）を、足もとの奥行き1つで重ねる
const STR_FS25 = `precision highp float;uniform sampler2D stx;uniform sampler2D bgD;uniform vec2 vres;uniform vec2 crop;uniform float zoom;uniform vec4 rect;uniform vec2 tsz;uniform float fr;uniform float d0;uniform float sid;
uniform float sk;uniform float mir;uniform float al;uniform float fl;uniform vec3 tint;uniform sampler2D bgC;uniform vec2 fuv;
void main(){vec2 vp=crop+gl_FragCoord.xy/zoom;vec2 l=floor((vp-rect.xy)/sk);if(l.x<0.0||l.y<0.0||l.x>=rect.z||l.y>=rect.w)discard;if(mir>0.5)l.x=rect.z-1.0-l.x;
 vec4 s=texture2D(stx,vec2((fr*rect.z+l.x+0.5)/tsz.x,1.0-(l.y+0.5)/tsz.y));if(s.a<0.5)discard;
 vec4 dd=texture2D(bgD,vp/vres);float bgT=(dd.r+dd.g/255.0)*120.0;if(d0>bgT+0.4)discard;
 vec2 q=mod(floor(vp),4.0);float th=(mod(q.x*2.0+q.y*3.0,4.0)*4.0+mod(q.x+q.y*2.0,4.0)+0.5)/16.0;if(al<th)discard;
 vec3 fc=vec3(0.0);for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.0):i==1?vec2(-6.0,0.0):i==2?vec2(6.0,0.0):i==3?vec2(0.0,5.0):vec2(0.0,-3.0);fc+=texture2D(bgC,(fuv+o)/vres).rgb;}
 float lum=dot(fc/5.0,vec3(0.3,0.59,0.11));float br=clamp(0.3+lum*2.2,0.58,1.05);vec3 sc=s.rgb*tint*0.78;sc=br<1.0?mix(vec3(0.063,0.035,0.02),sc,br):mix(sc,vec3(1.0,0.75,0.43),(br-1.0)*2.0);
 gl_FragColor=vec4(mix(sc,vec3(1.0,0.97,0.9),fl),sid/20.0);}`;
// 子の絵（先に焼いた1コマ）を、奥行きを比べながら重ねる
const SPR_VS24 = `attribute vec2 a;uniform vec4 R;varying vec2 vq;void main(){vec2 q=a*0.5+0.5;vq=q;gl_Position=vec4(R.xy+q*R.zw,0.0,1.0);}`;
const SPR_FS24 = `precision highp float;uniform sampler2D atl;uniform sampler2D bgD;uniform vec2 vres;uniform vec2 crop;uniform float zoom;uniform vec4 rect;uniform vec2 slot;uniform vec2 asz;uniform float tA;uniform float tR;uniform float sid;
uniform float sk;uniform float mir;uniform float al;uniform float fl;uniform vec3 tint;
void main(){vec2 vp=crop+gl_FragCoord.xy/zoom;vec2 l=floor((vp-rect.xy)/sk);if(l.x<0.0||l.y<0.0||l.x>=rect.z||l.y>=rect.w)discard;if(mir>0.5)l.x=rect.z-1.0-l.x;
 vec4 s=texture2D(atl,(slot+l+0.5)/asz);if(s.a<0.5/255.0)discard;float d=tA-tR+(s.a*255.0-1.0)/254.0*2.0*tR;
 vec4 dd=texture2D(bgD,vp/vres);float bgT=(dd.r+dd.g/255.0)*120.0;if(d>bgT+0.08)discard;
 vec2 q=mod(floor(vp),4.0);float th=(mod(q.x*2.0+q.y*3.0,4.0)*4.0+mod(q.x+q.y*2.0,4.0)+0.5)/16.0;if(al<th)discard;
 gl_FragColor=vec4(mix(s.rgb*tint,vec3(1.0,0.97,0.9),fl),sid/20.0);}`;
const LOOP24 = { idle: 3.6, sleep: 3.2, mine: 1.35, slash: 1, lift: 1.3, walk: 0.8, cast: 1.2, hurt: 0.6 };
const LOOPK24 = { slime: 2.6, bat: 2.2, rat: 3.4, ghost: 2.3, wolf: 2.2, chimera: 2.2, wolfrider: 2.2, spider: 2.8, dragon: 3.2, salamander: 2.8, mindlord: 3.6, mimic: 1.6, eye: 3.4, myconid: 1.9 };

// 25：描いた絵をスマホに取っておく（次からは描かずに読み込む）
const CACHE25 = (() => { let dbp = null;
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open("dm3d25", 1); r.onupgradeneeded = () => r.result.createObjectStore("px"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
  const get = k => open().then(db => db ? new Promise(res => { try { const q = db.transaction("px").objectStore("px").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }) : null);
  const put = (k, v) => open().then(db => { if (!db) return; try { db.transaction("px", "readwrite").objectStore("px").put(v, k); } catch (e) {} });
  const hash = s => { let h = 5381, g = 7; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = (h * 33 + c) | 0; g = (g * 31 + c) | 0; } return (h >>> 0).toString(36) + (g >>> 0).toString(36); };
  return { get, put, hash }; })();
function Cave3D24(cv, info, opt = {}){
  const VK = opt.vk || 1, VRES = [Math.round(1080 * VK), Math.round(708 * VK)], FPS = 12;
  const gl = cv.getContext("webgl", { antialias: false, preserveDrawingBuffer: false });
  const say = t => { if (info) info.textContent = t; };
  if (!gl) { say("この端末ではWebGLが使えない"); return null; }
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = {}; return { p, U: n => U[n] !== undefined ? U[n] : (U[n] = gl.getUniformLocation(p, n)) }; };
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const quad4 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad4); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const useQ = (P, b = quad) => { gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); const a = gl.getAttribLocation(P.p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); };
  const tex = (w, h, data) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return t; };
  const fbo = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; };
  const ASZ = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  let S = null, ROOM = "train", CH = [], vT, vF, vW = 0, vH = 0, jobs = [], inst = [];
  const st = { scale: 1, zoom: 1, cx: 540 * VK, cy: 354 * VK, bake: 0, bakeN: 16, t0: performance.now(), frames: [], alive: true, compileMs: 0, bakeMs: 0, ready: false };
  const PROGS = {}, P = prog(SDF_VS, POST_FS24), PB = prog(SDF_VS, BGCOPY_FS24), PS = prog(SPR_VS24, SPR_FS24), PT = prog(SPR_VS24, STR_FS25), faceT = faceAtlas24(gl);
  const palT = tex(1024, 32, palLut25());
  const bgCT = tex(VRES[0], VRES[1]), bgDT = tex(VRES[0], VRES[1]), bgCF = fbo(bgCT), bgDF = fbo(bgDT), atT = tex(ASZ, ASZ), atF = fbo(atT);
  const camv = CAMP24, rt = camv.M.slice(0, 3), up = camv.M.slice(3, 6), fw = camv.M.slice(6, 9);
  const proj = p => { const v = V3.s(p, camv.e), z = V3.d(v, fw); return [V3.d(v, rt) / z * camv.fl * VRES[1] + VRES[0] / 2, V3.d(v, up) / z * camv.fl * VRES[1] + VRES[1] / 2, z]; };
  const progFor = (room, sps, bk) => { const key = room + ":" + sps.map(kitOf24).join(",") + (bk ? ":b" : ""); if (!PROGS[key]) { const t0 = performance.now(); PROGS[key] = prog(SDF_VS, makeFS24(room, sps.map(sp => ({ sp })), bk)); st.compileMs += Math.round(performance.now() - t0); } return PROGS[key]; };
  // 子1体ずつ：見えている四角・奥行き・何コマ分か を決めて、絵の置き場（アトラス）を割りあてる
  function plan(){ inst = []; let sx = 0, sy = 0, rowH = 0;
    // 絵の置き場に入りきらないときは、大きい子からコマ数を減らす
    let need = 0; CH.forEach(c => { const B = SPBOUND24[kitOf24(c.sp)], sc = sclOf24(c), pc = proj([c.o[0], c.o[1] + B[0] * sc, c.o[2]]), rad = B[1] * sc * camv.fl / pc[2] * VRES[1] + 3; need += 4 * rad * rad * 40; });
    const fk = Math.min(1, ASZ * ASZ * 0.8 / Math.max(1, need));
    CH.forEach((c, k) => { const kit = kitOf24(c.sp), B = SPBOUND24[kit], sc = sclOf24(c);
      const ctr = [c.o[0], c.o[1] + B[0] * sc, c.o[2]], pc = proj(ctr), rad = B[1] * sc * camv.fl / pc[2] * VRES[1] + 3;
      const w = Math.ceil(rad * 2), h = Math.ceil(rad * 2), x0 = Math.floor(pc[0] - rad), y0 = Math.floor(pc[1] - rad);
      const L = c.mode === "idle" || c.mode === "sleep" ? (LOOPK24[kit] || LOOP24[c.mode]) : (LOOP24[c.mode] || 2), F = Math.max(4, Math.round(L * FPS * fk));
      const foot = proj([c.o[0], c.o[1], c.o[2]]), tA = V3.l(V3.s(ctr, camv.e));
      const slots = []; for (let f = 0; f < F; f++) { if (sx + w > ASZ) { sx = 0; sy += rowH; rowH = 0; } if (sy + h > ASZ) break; slots.push([sx, sy]); sx += w; rowH = Math.max(rowH, h); }
      inst.push({ c, k, kit, rect: [x0, y0, w, h], L, F: slots.length, slots, tA, tR: Math.max(2, B[1] * sc * 1.1), foot, shr: Math.max(10, rad * (kit === "bat" || kit === "eye" || kit === "ghost" || kit === "mindlord" ? 0.35 : 0.55)) }); });
    jobs = []; inst.forEach(I => I.slots.forEach((s, f) => jobs.push([I, f]))); st.jobsN = jobs.length; }
  function setCast(room, cast){ ROOM = room; CH = cast; st.compileMs = 0; st.bake = 0; st.bakeMs = 0; st.frames = []; st.ready = false;
    S = progFor(room, CH.length ? [CH[0].sp] : ["goblin"]); plan(); st.jobsDone = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, atF); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  function resize(){ const r = cv.getBoundingClientRect(); if (!r.width) return; const w = Math.round(360 * VK * st.scale), h = Math.round(w * r.height / r.width);
    if (w === vW && h === vH) return; vW = w; vH = h; cv.width = w; cv.height = h; vT = tex(w, h); vF = fbo(vT); clampView(); }
  function clampView(){ const vw = vW / st.zoom, vh = vH / st.zoom; st.cx = Math.max(vw / 2, Math.min(VRES[0] - vw / 2, st.cx)); st.cy = Math.max(vh / 2, Math.min(VRES[1] - vh / 2, st.cy));
    if (vw > VRES[0]) st.cx = VRES[0] / 2; if (vh > VRES[1]) st.cy = VRES[1] / 2; }
  const minZoom = () => Math.min(vW / VRES[0], vH / VRES[1]) * 0.98;
  // 洞窟の式に値を入れる。one=1体だけ（焼くとき）
  function setScene(Sx, tm, pass, cropX, cropY, w, h, list){
    const U = Sx.U; useQ(Sx);
    gl.uniform2f(U("res"), w, h); gl.uniform3fv(U("cam"), camv.e); gl.uniformMatrix3fv(U("camM"), false, new Float32Array(camv.M)); gl.uniform1f(U("fl"), camv.fl);
    gl.uniform1f(U("PASS"), pass); gl.uniform2f(U("vres"), VRES[0], VRES[1]); gl.uniform2f(U("crop"), cropX, cropY); gl.uniform1f(U("zoom"), 1);
    list.forEach((c, k) => { const R = rigSp24(c.sp, c.mode, c.tt), s2 = SLOTS24[k]; gl.uniform3fv(U("J" + s2), new Float32Array(R.J.flat())); gl.uniformMatrix3fv(U("HR" + s2), false, new Float32Array(R.HR)); gl.uniformMatrix3fv(U("TR" + s2), false, new Float32Array(R.TR)); gl.uniform1f(U("tool" + s2), R.tool);
      const f = new Float32Array(24); (R.deb || []).forEach((d, i) => f.set(d, i * 4)); gl.uniform4fv(U("deb" + s2), f); });
    gl.uniform3fv(U("OC"), new Float32Array(list.flatMap(c => c.o))); gl.uniform1fv(U("RC"), new Float32Array(list.map(c => c.r))); gl.uniform1fv(U("LIE"), new Float32Array(list.map(c => c.lie ? 1 : 0)));
    gl.uniform3fv(U("SKIN"), new Float32Array(list.flatMap(c => spCol24(c.sp)[0]))); gl.uniform3fv(U("CLOTH"), new Float32Array(list.flatMap(c => spCol24(c.sp)[1]))); gl.uniform1fv(U("FI"), new Float32Array(list.map(c => FACEIDX24[kitOf24(c.sp)] ?? -1)));
    gl.uniform1fv(U("EV"), new Float32Array(list.map(c => c.evo || 0))); gl.uniform1fv(U("SCL"), new Float32Array(list.map(c => sclOf24(c)))); gl.uniform4fv(U("VAR"), new Float32Array(list.flatMap(c => (typeof varOf24 !== 'undefined' ? varOf24(c.sp, c.evo) : spVar24(c.sp))[0]))); gl.uniform3fv(U("ACC"), new Float32Array(list.flatMap(c => spVar24(c.sp)[1])));
    gl.uniform1f(U("tm"), tm); gl.uniform1f(U("CS"), 1.0); gl.uniform1f(U("idm"), 0); gl.uniform1f(U("hasFace"), 2);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, faceT); gl.uniform1i(U("face"), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.uniform1i(U("bgC"), 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.uniform1i(U("bgD"), 2); }
  // 洞窟（子なし）を帯に分けて焼く
  function bakeBg(){ if (S.lazy) S = progFor(S.lazy, ["goblin"]); const n = st.bakeN, k = st.bake, i = k % n, y0 = Math.floor(VRES[1] * i / n), y1 = Math.floor(VRES[1] * (i + 1) / n), pass = k < n ? 1 : 2;
    gl.bindFramebuffer(gl.FRAMEBUFFER, pass === 1 ? bgCF : bgDF); gl.viewport(0, 0, VRES[0], VRES[1]);
    setScene(S, 1.0, pass, 0, 0, VRES[0], VRES[1], (CH.length ? CH.slice(0, 1) : [{ sp: "goblin", mode: "idle", t: 0, o: [0, -50, 0], r: 0 }]).map(c => Object.assign({}, c, { tt: c.t })));
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y0, VRES[0], y1 - y0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); st.bake++; }
  // 子の1コマを焼く（その場所・その部屋の明かりで）
  function bakeSprite(I, f){ const c = I.c, Sx = progFor(I.room || ROOM, [c.sp], 1), s = I.slots[f], tt = c.t + I.L * f / I.F;
    gl.bindFramebuffer(gl.FRAMEBUFFER, atF); gl.viewport(0, 0, ASZ, ASZ);
    setScene(Sx, tt, 5, I.rect[0] - s[0], I.rect[1] - s[1], ASZ, ASZ, [Object.assign({}, c, { tt })]); gl.uniform1f(Sx.U("tA"), I.tA); gl.uniform1f(Sx.U("tR"), I.tR);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(s[0], s[1], I.rect[2], I.rect[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

  // ---- 動く子（戦闘用）：種類ごとに、基準の場所で「待機・歩き・攻撃・被弾」のコマを焼いておき、どこへでも縮めて描く ----
  let ACT = [], ajobs = [], AK = {}; st.ajDone = 0;
  const ANCH = [0, 0, 0];
  // kinds: [{key, sp, evo}]  返り値なし。絵の置き場は戦闘用に作り直す
  function setKinds(kinds, bakeRoom){ st.kgen = (st.kgen || 0) + 1; AK = {}; ajobs = []; st.ajDone = 0; inst = []; jobs = []; st.jobsDone = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, atF); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const BIP = k => ["goblin", "skeleton", "imp", "kobold", "orc", "golem", "human", "demon", "gobx", "lich", "noble"].includes(k);
    const plans = kinds.map(K => { const kit = kitOf24(K.sp), B = SPBOUND24[kit], c0 = { sp: K.sp, evo: K.evo || 0 }, sc = sclOf24(c0), bip = BIP(kit);
      const ctr = [ANCH[0], ANCH[1] + B[0] * sc, ANCH[2]], pc = proj(ctr), rad = B[1] * sc * camv.fl / pc[2] * VRES[1] + 3;
      const mage = /mage|priest|lich|lord|mindlord|ogremage|shaman/.test(K.sp);
      const an = { idle: ["idle", LOOPK24[kit] || 3.6, 4], walk: [bip ? "walk" : "idle", bip ? 0.8 : 1.2, 4], atk: [bip ? (mage ? "cast" : "slash") : "idle", bip ? (mage ? 1.2 : 1) : 1, 4], hurt: [bip ? "hurt" : "idle", 0.6, 2] };
      return { K, kit, B, sc, ctr, pc, rad, an }; });
    let need = 0; plans.forEach(P2 => need += 4 * P2.rad * P2.rad * 14); const fk = Math.min(1, ASZ * ASZ * 0.85 / Math.max(1, need));
    let sx = 0, sy = 0, rowH = 0;
    plans.forEach(P2 => { const w = Math.ceil(P2.rad * 2), h = w, x0 = Math.floor(P2.pc[0] - P2.rad), y0 = Math.floor(P2.pc[1] - P2.rad), foot = proj(ANCH);
      const tA = V3.l(V3.s(P2.ctr, camv.e)), A = AK[P2.K.key] = { kit: P2.kit, rect: [x0, y0, w, h], foot, tA, tR: Math.max(2, P2.B[1] * P2.sc * 1.1), an: {}, shr: Math.max(10, P2.rad * 0.55) };
      for (const nm in P2.an) { const [mode, L, F0] = P2.an[nm], F = Math.max(nm === "hurt" ? 1 : 2, Math.round(F0 * Math.sqrt(fk)));
        const I = { c: { sp: P2.K.sp, evo: P2.K.evo || 0, mode, t: nm === "atk" && mode === "slash" ? 0.25 : 0, o: ANCH.slice(), r: -0.55, lie: false }, rect: A.rect, L: nm === "atk" && mode === "slash" ? 0.6 : L, F, slots: [], tA, tR: A.tR, room: bakeRoom || ROOM };
        for (let f = 0; f < F; f++) { if (sx + w > ASZ) { sx = 0; sy += rowH; rowH = 0; } if (sy + h > ASZ) break; I.slots.push([sx, sy]); sx += w; rowH = Math.max(rowH, h); }
        I.F = I.slots.length; A.an[nm] = I; I.slots.forEach((s2, f) => ajobs.push([I, f])); }
      const G = { key: null, rect: A.rect, list: Object.values(A.an), left: 0, gen: st.kgen };
      G.list.forEach(I => { I.G = G; G.left += I.slots.length; }); P2.room = bakeRoom || ROOM; G.key = kindKey(P2, G.list.map(I => [I.c.mode, I.L, I.F, I.slots.length, A.rect[2], A.rect[3]])); loadKind(G); });
    st.ready = false; }
  function setRoom(room){ ROOM = room; CH = []; st.bake = 0; st.ready = false; S = { lazy: room }; st.bgSaved = false; st.pend = (st.pend || 0) + 1; st.pendT = performance.now();
    const key = st.bgKey = "bg:" + VRES.join("x") + ":" + CACHE25.hash(makeFS24(room, [{ sp: "goblin" }]) + JSON.stringify(CAMP24));
    CACHE25.get(key).then(v => { st.pend--; if (!v || st.bgKey !== key || !st.alive) return; const n = VRES[0] * VRES[1] * 4; if (v.byteLength !== n * 2) return;
      const c = new Uint8Array(v, 0, n), d = new Uint8Array(v, n, n);
      gl.bindTexture(gl.TEXTURE_2D, bgCT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, VRES[0], VRES[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, c); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      gl.bindTexture(gl.TEXTURE_2D, bgDT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, VRES[0], VRES[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, d); st.bake = st.bakeN * 2; st.bgSaved = true; st.bgHit = (st.bgHit || 0) + 1; }); }
  // 配った洞窟の絵（色・奥行き）を読み込む。c=色のPNG、d=[色のα,奥行き2バイト]のPNG
  function putBgImages(urlC, urlD, key, filt){ st.pend = (st.pend || 0) + 1; st.pendT = performance.now(); const L = u => new Promise(res => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = u; });
    Promise.all([L(urlC), L(urlD)]).then(([a, b]) => { st.pend--; if (!a || !b || !st.alive || (key && st.bgKey !== key)) return; if (a.width !== VRES[0] || a.height !== VRES[1]) return;
      const g = document.createElement("canvas"); g.width = VRES[0]; g.height = VRES[1]; const x = g.getContext("2d"); if (filt) x.filter = filt; x.drawImage(a, 0, 0); x.filter = "none"; const A = x.getImageData(0, 0, VRES[0], VRES[1]).data; x.clearRect(0, 0, VRES[0], VRES[1]); x.drawImage(b, 0, 0); const B = x.getImageData(0, 0, VRES[0], VRES[1]).data;
      const n = VRES[0] * VRES[1], c = new Uint8Array(n * 4), d = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) { c[i * 4] = A[i * 4]; c[i * 4 + 1] = A[i * 4 + 1]; c[i * 4 + 2] = A[i * 4 + 2]; c[i * 4 + 3] = B[i * 4]; d[i * 4] = B[i * 4 + 1]; d[i * 4 + 1] = B[i * 4 + 2]; d[i * 4 + 2] = 0; d[i * 4 + 3] = 255; }
      gl.bindTexture(gl.TEXTURE_2D, bgCT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, VRES[0], VRES[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, c); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      gl.bindTexture(gl.TEXTURE_2D, bgDT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, VRES[0], VRES[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, d); st.bake = st.bakeN * 2; st.bgSaved = false; st.bgHit = (st.bgHit || 0) + 1; }); }
  // 焼いた洞窟の絵をそのまま取り出す（配る絵を作るとき用）
  function dumpBg(){ const n = VRES[0] * VRES[1] * 4, c = new Uint8Array(n), d = new Uint8Array(n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bgCF); gl.readPixels(0, 0, VRES[0], VRES[1], gl.RGBA, gl.UNSIGNED_BYTE, c); gl.bindFramebuffer(gl.FRAMEBUFFER, bgDF); gl.readPixels(0, 0, VRES[0], VRES[1], gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { c, d }; }
  function saveBg(){ if (st.bgSaved || !st.bgKey) return; st.bgSaved = true; const n = VRES[0] * VRES[1] * 4, buf = new Uint8Array(n * 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bgCF); gl.readPixels(0, 0, VRES[0], VRES[1], gl.RGBA, gl.UNSIGNED_BYTE, buf.subarray(0, n));
    gl.bindFramebuffer(gl.FRAMEBUFFER, bgDF); gl.readPixels(0, 0, VRES[0], VRES[1], gl.RGBA, gl.UNSIGNED_BYTE, buf.subarray(n)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); CACHE25.put(st.bgKey, buf.buffer); }
  // 種類ごとのコマを取っておく・読み込む
  function kindKey(P2, rows){ return "k:" + VRES.join("x") + ":" + CACHE25.hash(makeFS24(P2.room, [{ sp: P2.K.sp }], 1) + JSON.stringify([P2.K.sp, P2.K.evo, spCol24(P2.K.sp), (typeof varOf24 !== "undefined" ? varOf24(P2.K.sp, P2.K.evo) : spVar24(P2.K.sp)), sclOf24({ sp: P2.K.sp, evo: P2.K.evo }), CAMP24, rows])); }
  function saveKind(G){ if (G.saved) return; G.saved = true; const w = G.rect[2], h = G.rect[3], n = G.list.reduce((a, I) => a + I.slots.length, 0), buf = new Uint8Array(w * h * 4 * n); let o = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, atF); G.list.forEach(I => I.slots.forEach(s2 => { gl.readPixels(s2[0], s2[1], w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf.subarray(o, o + w * h * 4)); o += w * h * 4; })); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    CACHE25.put(G.key, buf.buffer); }
  function loadKind(G){ st.pend = (st.pend || 0) + 1; st.pendT = performance.now(); CACHE25.get(G.key).then(v => { st.pend--; if (!v || !st.alive || G.done || G.gen !== st.kgen) return; const w = G.rect[2], h = G.rect[3], n = G.list.reduce((a, I) => a + I.slots.length, 0); if (v.byteLength !== w * h * 4 * n) return;
    const u = new Uint8Array(v); let o = 0; gl.bindTexture(gl.TEXTURE_2D, atT);
    G.list.forEach(I => I.slots.forEach(s2 => { gl.texSubImage2D(gl.TEXTURE_2D, 0, s2[0], s2[1], w, h, gl.RGBA, gl.UNSIGNED_BYTE, u.subarray(o, o + w * h * 4)); o += w * h * 4; }));
    G.list.forEach(I => I.skip = true); G.done = true; G.saved = true; st.kHit = (st.kHit || 0) + 1; }); }
  // 1体の描き方 a={key,x,z,face,anim,ft,al,fl,y}
  function actGeo(a){ const A = AK[a.key]; if (!A) return null; const P0 = [a.x, a.y || 0, a.z], fp = proj(P0), k = proj(ANCH)[2] / fp[2];
    const dx = A.rect[0] - A.foot[0], dy = A.rect[1] - A.foot[1], w = A.rect[2], h = A.rect[3];
    const x = a.face < 0 ? fp[0] - (dx + w) * k : fp[0] + dx * k, y = fp[1] + dy * k;
    return { A, x, y, w, h, k, fp, tA: A.tA + (fp[2] - A.foot[2]) }; }
  function actShadows(tm){ if (!ACT.length) return []; return ACT.filter(a => (a.al ?? 1) > 0.3 && !(a.y > 0.5)).map(a => { const g = actGeo(a); return g ? [g.fp[0], g.fp[1], g.A.shr * g.k] : null; }).filter(Boolean); }
  function drawActors(tm, cropX, cropY, z){
    ACT.map(a => [a, actGeo(a)]).filter(v => v[1]).sort((p, q) => q[1].tA - p[1].tA).forEach(([a, g], n) => {
      const I = g.A.an[a.anim] || g.A.an.idle; if (!I || !I.F) return; if (!(I.G && I.G.done)) { drawStrip(a, n, cropX, cropY, z); return; } const f = Math.min(I.F - 1, Math.floor(a.ft * I.F) % I.F), s2 = I.slots[(f + I.F) % I.F];
      const x = (g.x - cropX) * z / vW * 2 - 1, y = (g.y - cropY) * z / vH * 2 - 1;
      gl.uniform4f(PS.U("R"), x, y, g.w * g.k * z / vW * 2, g.h * g.k * z / vH * 2); gl.uniform4f(PS.U("rect"), g.x, g.y, g.w, g.h); gl.uniform2f(PS.U("slot"), s2[0], s2[1]);
      gl.uniform1f(PS.U("sk"), g.k); gl.uniform1f(PS.U("mir"), a.face < 0 ? 1 : 0); gl.uniform1f(PS.U("al"), a.al ?? 1); gl.uniform1f(PS.U("fl"), a.fl || 0); const tn = a.tint || [1, 1, 1]; gl.uniform3f(PS.U("tint"), tn[0], tn[1], tn[2]);
      gl.uniform1f(PS.U("tA"), g.tA); gl.uniform1f(PS.U("tR"), g.A.tR); gl.uniform1f(PS.U("sid"), 10 + Math.min(9, n)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    gl.uniform1f(PS.U("sk"), 1); gl.uniform1f(PS.U("mir"), 0); gl.uniform1f(PS.U("al"), 1); gl.uniform1f(PS.U("fl"), 0); gl.uniform3f(PS.U("tint"), 1, 1, 1); }
  // 仮の絵：地図用の帯（17コマ×128）。ppu=1ワールド単位あたりの点の数
  const STX = {};
  function useStrip(key, url, ppu, hop){ if (STX[key] || !url) return; const o = STX[key] = { ready: false, hop }; const im = new Image();
    im.onload = () => { if (!st.alive) return; o.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      o.W = im.width; o.H = im.height; o.fw = im.height; o.ppu = ppu;
      try { const c = document.createElement("canvas"); c.width = o.fw; c.height = o.fw; const g = c.getContext("2d"); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, o.fw, o.fw).data; let bot = 0;
        for (let y = 0; y < o.fw; y++) for (let x = 0; x < o.fw; x++) if (d[(y * o.fw + x) * 4 + 3] > 128) bot = y; o.footRow = o.fw - 1 - bot; } catch (e) { o.footRow = 6; }
      o.ready = true; }; im.src = url; }
  const FRM = { idle: [0, 4], walk: [15, 2], walkH: [11, 4], atk: [5, 4], hurt: [9, 2] };
  function drawStrip(a, n, cropX, cropY, z){ const ob = a.back && STX[a.key + "~b"], o = ob && ob.ready ? ob : STX[a.key]; if (!o || !o.ready) return; const fp = proj([a.x, a.y || 0, a.z]); const k = camv.fl * VRES[1] / fp[2] / o.ppu;
    const R0 = a.anim === "walk" && o.hop ? FRM.walkH : FRM[a.anim] || FRM.idle, fr = R0[0] + Math.min(R0[1] - 1, Math.floor(a.ft * R0[1]));
    const w = o.fw, h = o.fw, x0 = fp[0] - (a.face < 0 ? (w - w / 2) : w / 2) * k, y0 = fp[1] - o.footRow * k;
    useQ(PT, quad4); gl.uniform2f(PT.U("vres"), VRES[0], VRES[1]); gl.uniform2f(PT.U("crop"), cropX, cropY); gl.uniform1f(PT.U("zoom"), z);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.uniform1i(PT.U("stx"), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bgDT); gl.uniform1i(PT.U("bgD"), 1);
    gl.uniform4f(PT.U("R"), (x0 - cropX) * z / vW * 2 - 1, (y0 - cropY) * z / vH * 2 - 1, w * k * z / vW * 2, h * k * z / vH * 2); gl.uniform4f(PT.U("rect"), x0, y0, w, h); gl.uniform2f(PT.U("tsz"), o.W, o.H);
    gl.uniform1f(PT.U("fr"), fr); gl.uniform1f(PT.U("d0"), fp[2]); gl.uniform1f(PT.U("sid"), 10 + Math.min(9, n)); gl.uniform1f(PT.U("sk"), k); gl.uniform1f(PT.U("mir"), a.face < 0 ? 1 : 0);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, bgCT); gl.uniform1i(PT.U("bgC"), 2); gl.uniform2f(PT.U("fuv"), fp[0], fp[1] - 6); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(PT.U("al"), a.al ?? 1); gl.uniform1f(PT.U("fl"), a.fl || 0); const tn = a.tint || [1, 1, 1]; gl.uniform3f(PT.U("tint"), tn[0], tn[1], tn[2]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    useQ(PS, quad4); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bgDT); }
  // 画面上の位置（canvasのCSS座標）
  function toScreen(p){ const q = proj(p), z = st.zoom, cropX = st.cx - vW / z / 2, cropY = st.cy - vH / z / 2, r = cv.getBoundingClientRect();
    return [(q[0] - cropX) * z / vW * r.width, r.height - (q[1] - cropY) * z / vH * r.height, q[2]]; }
  function drawAt(tm){ const z = st.zoom, cropX = st.cx - vW / z / 2, cropY = st.cy - vH / z / 2;
    gl.bindFramebuffer(gl.FRAMEBUFFER, vF); gl.viewport(0, 0, vW, vH);
    useQ(PB); gl.uniform2f(PB.U("vres"), VRES[0], VRES[1]); gl.uniform2f(PB.U("crop"), cropX, cropY); gl.uniform1f(PB.U("zoom"), z);
    const SH = new Float32Array(128); const shs = actShadows(tm).concat(inst.map(I => [I.foot[0], I.foot[1], I.shr])).slice(0, 32); shs.forEach((v, i) => SH.set([v[0], v[1], v[2], 0], i * 4)); gl.uniform4fv(PB.U("SH"), SH); gl.uniform1f(PB.U("nsh"), shs.length);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bgCT); gl.uniform1i(PB.U("bgC"), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    useQ(PS, quad4); gl.uniform2f(PS.U("vres"), VRES[0], VRES[1]); gl.uniform2f(PS.U("crop"), cropX, cropY); gl.uniform1f(PS.U("zoom"), z); gl.uniform2f(PS.U("asz"), ASZ, ASZ);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atT); gl.uniform1i(PS.U("atl"), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bgDT); gl.uniform1i(PS.U("bgD"), 1);
    gl.uniform1f(PS.U("sk"), 1); gl.uniform1f(PS.U("mir"), 0); gl.uniform1f(PS.U("al"), 1); gl.uniform1f(PS.U("fl"), 0); gl.uniform3f(PS.U("tint"), 1, 1, 1);
    if (ACT.length) drawActors(tm, cropX, cropY, z);
    inst.slice().sort((a, b) => b.tA - a.tA).forEach(I => { if (!I.F) return; const sp = SPEED24[I.c.mode] || 1, f = Math.floor((((tm * sp) % I.L) + I.L) % I.L / I.L * I.F) % I.F, s = I.slots[f];
      const x = (I.rect[0] - cropX) * z / vW * 2 - 1, y = (I.rect[1] - cropY) * z / vH * 2 - 1;
      gl.uniform4f(PS.U("R"), x, y, I.rect[2] * z / vW * 2, I.rect[3] * z / vH * 2); gl.uniform4f(PS.U("rect"), I.rect[0], I.rect[1], I.rect[2], I.rect[3]); gl.uniform2f(PS.U("slot"), s[0], s[1]);
      gl.uniform1f(PS.U("tA"), I.tA); gl.uniform1f(PS.U("tR"), I.tR); gl.uniform1f(PS.U("sid"), 10 + Math.min(9, I.k)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, vW, vH); useQ(P);
    gl.uniform2f(P.U("sz"), vW, vH); gl.uniform1f(P.U("npal"), PAL24.length / 3); gl.uniform1f(P.U("tm"), tm);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vT); gl.uniform1i(P.U("src"), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, palT); gl.uniform1i(P.U("pal"), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function prep(budgetMs){ const t0 = performance.now(); if (st.pend > 0 && t0 - st.pendT < 2500) return;
    while (performance.now() - t0 < budgetMs) {
      if (st.bake < st.bakeN * 2) { bakeBg(); continue; }
      if (st.jobsDone < jobs.length) { const [I, f] = jobs[st.jobsDone++]; bakeSprite(I, f); continue; }
      if (st.ajDone < ajobs.length) { if (opt.noActorBake) { st.ajDone = ajobs.length; continue; } const [I, f] = ajobs[st.ajDone++]; if (I.skip) continue; bakeSprite(I, f); if (I.G && --I.G.left <= 0 && !I.G.done) { I.G.done = true; saveKind(I.G); } continue; }
      if (st.bake >= st.bakeN * 2 && !st.bgSaved && st.bgKey) { saveBg(); continue; }
      st.ready = true; break; }
    st.bakeMs += performance.now() - t0; }
  function frame(now){
    if (!st.alive) return; requestAnimationFrame(frame);
    if (opt.bgOnly) { if (!S) return; if (!st.ready) { prep(opt.budget || 8); if (st.ready && opt.onDone) opt.onDone(); } return; }
    if (!S || !cv.isConnected) { if (!cv.isConnected) destroy(); return; } resize(); if (!vW) return;
    if (!st.ready) { prep(opt.budget || 30); if (!st.ready && !(opt.actors && st.bake >= st.bakeN * 2 && st.pend <= 0)) { if (st.pend > 0 && performance.now() - st.pendT < 2500) return; say(`${window.__INVADE25 ? "戦場を用意しています…" : "洞窟を描いています…"} ${Math.round((st.bake + st.jobsDone + (st.ajDone || 0)) / (st.bakeN * 2 + jobs.length + ajobs.length) * 100)}%`); return; } say(""); }
    if (st.hold) return; if (now - (st.lastDraw || 0) < 31) return; st.lastDraw = now;   // 1秒に30回まで描く（120Hzのスマホで無駄に重くしない）
    if (opt.actors) ACT = opt.actors((now - st.t0) / 1000) || []; drawAt((now - st.t0) / 1000);
    st.frames.push(now); while (st.frames.length && now - st.frames[0] > 2000) st.frames.shift();
    if (!st.lastInfo || now - st.lastInfo > 500) { st.lastInfo = now; st.fps = st.frames.length > 1 ? (st.frames.length - 1) / ((st.frames[st.frames.length - 1] - st.frames[0]) / 1000) : 0;
      if (opt.onInfo) opt.onInfo(st, vW, vH, st.zoom / minZoom()); } }
  const pts = new Map(); let g0 = null;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); g0 = null; e.preventDefault(); });
  cv.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const r = cv.getBoundingClientRect(), k = vW / r.width, P2 = [...pts.values()];
    const mid = P2.reduce((a, b) => [a[0] + b[0] / P2.length, a[1] + b[1] / P2.length], [0, 0]), dist = P2.length > 1 ? Math.hypot(P2[0][0] - P2[1][0], P2[0][1] - P2[1][1]) : 0;
    if (g0 && g0.n === P2.length) { st.cx -= (mid[0] - g0.mid[0]) * k / st.zoom; st.cy += (mid[1] - g0.mid[1]) * k / st.zoom; if (dist && g0.dist) st.zoom = Math.max(minZoom(), Math.min(1.6, st.zoom * dist / g0.dist)); clampView(); }
    g0 = { mid, dist, n: P2.length }; });
  const upE = e => { pts.delete(e.pointerId); g0 = null; }; cv.addEventListener("pointerup", upE); cv.addEventListener("pointercancel", upE);
  cv.addEventListener("wheel", e => { e.preventDefault(); st.zoom = Math.max(minZoom(), Math.min(1.6, st.zoom * (e.deltaY < 0 ? 1.1 : 0.9))); clampView(); }, { passive: false });
  function destroy(){ if (!st.alive) return; st.alive = false; try { const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); } catch (e) {} }
  requestAnimationFrame(frame);
  return { st, setCast, destroy, prepAll: () => { while (!st.ready) prep(1000); }, renderAt: tm => { resize(); drawAt(tm); return cv.toDataURL(); }, zoomBy: k => { st.zoom = Math.max(minZoom(), Math.min(1.6, st.zoom * k)); clampView(); }, look: (x, y) => { st.cx = x; st.cy = y; clampView(); }, useStrip, dumpBg, bgReady: () => st.bake >= st.bakeN * 2 && !(st.pend > 0), putBgImages, setKinds, setRoom, toScreen, proj, VRES, minZoom: () => minZoom(), setActors: a => { ACT = a; } };
}
// ---------- ゲームの部屋 → 3Dの配役 ----------
// 3Dにできる種族（それ以外はまだ）
const SP3D24 = { goblin: 1, skeleton: 1, slime: 1, bat: 1, rat: 1, imp: 1, kobold: 1, ghost: 1, orc: 1, myconid: 1, wolf: 1, spider: 1, mimic: 1, eye: 1, golem: 1, human: 1, dragon: 1, salamander: 1, chimera: 1, wolfrider: 1, mindlord: 1 };
// list: [{sp, job, rest, nick}]。部屋の種類と立ち位置を決める
function castGame24(facs, list){
  const room = facs.includes("train") ? "train" : facs.includes("mine") ? "mine" : facs.includes("bed") ? "sleep" : "train";
  const biped = sp0 => { const sp = kitOf24(sp0); return sp === "goblin" || sp === "skeleton" || sp === "imp" || sp === "kobold" || sp === "orc" || sp === "golem" || sp === "human" || sp === "demon"; };
  const spots = {
    train: { train: [[-5.4, -0.1, 0.15, "slash"], [-1.15, 0.0, 0.8, "slash"], [1.05, 0.12, -0.8, "slash"], [5.9, -2.6, -0.3, "lift"]],
      mine: [], bed: [] },
    mine: { mine: (() => { const o1 = [-4.15, 0.35, -2.75], o2 = [3.7, 0.35, -3.4], o3 = [5.7, 0.35, 0.9]; return [[...placeMine24(o1, 2.6)].filter((v, i) => i !== 1).concat([2.6, "mine"]), [...placeMine24(o2, -2.3)].filter((v, i) => i !== 1).concat([-2.3, "mine"]), [...placeMine24(o3, -1.9)].filter((v, i) => i !== 1).concat([-1.9, "mine"])]; })(), train: [], bed: [] },
    sleep: { bed: [[-4.7, -2.4, 0.3, "sleep"], [2.3, -3.5, -0.2, "sleep"], [4.9, -1.25, -0.4, "sleep"], [-1.9, -3.45, 0.6, "sleep"], [-5.0, 1.6, 0.5, "sleep"]], train: [], mine: [] } }[room];
  const free = [[-2.0, 1.4, 0.4], [1.9, 1.8, -0.6], [3.4, 2.6, -0.5], [-0.4, 2.4, 0.1], [0.9, 1.0, -0.3], [-3.6, 2.4, 0.6], [4.6, 1.2, -0.7], [-1.2, 3.2, 0.3], [2.6, 3.3, -0.4], [-4.8, 0.2, 0.9], [5.4, -0.6, -1.0], [0.2, 3.6, 0.0], [-2.8, -0.6, 0.5], [3.0, -0.4, -0.5], [-5.2, 2.9, 0.5], [5.0, 3.0, -0.6]], used = {};
  const cast = [], skipped = [];
  list.forEach((m, k) => { if (!SP3D24[kitOf24(m.sp)]) { skipped.push(m); return; } if (cast.length >= 16) { skipped.push(m); return; }
    const job = m.rest ? "bed" : m.job; let s = null;
    if (spots[job] && spots[job].length && (biped(m.sp) || job === "bed")) { const arr = spots[job], u = used[job] = (used[job] || 0); if (u < arr.length) { s = arr[u]; used[job]++; } }
    let mode, x, z, r, y = 0, lie = 0;
    if (s) { [x, z, r, mode] = s; } else { const fi = used._f = (used._f || 0) + 1; [x, z, r] = free[(fi - 1) % free.length]; x *= 2.3; z *= 2.0; mode = m.rest ? "sleep" : "idle"; }
    if (!biped(m.sp) && mode !== "sleep") mode = "idle";
    if (room === "sleep" && mode === "sleep") { y = biped(m.sp) ? 0.15 : 0.12; lie = biped(m.sp) ? 1 : 0; }
    else if (mode === "sleep" && biped(m.sp)) { lie = 1; y = 0.0; }
    cast.push({ sp: m.sp, evo: m.evo || 0, mode, t: k * 0.37, o: [x, y, z], r, lie, nick: m.nick }); });
  return { room, cast, skipped };
}
