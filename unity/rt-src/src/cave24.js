// ================= 3Dの洞窟：部屋の種類（訓練所・採掘場・寝床）×いろんな種族の子 =================
// 1つのシェーダーに「部屋」と「子5体」を入れる。子ごとに種族の式（KIT24）を名前を変えて並べる
const SLOTS24 = ["", "B", "C", "D", "E"];
const FACEIDX24 = { goblin: 0, slime: 1, bat: 2, ghost: 3, imp: 4, myconid: 5, orc: 6, human: 7 };   // 顔の絵（横に4つ並べた1枚）の何番目か
const SPCOL24 = { human: [[0.95, 0.74, 0.58], [0.5, 0.4, 0.3]], dragon: [[0.78, 0.2, 0.15], [0.55, 0.12, 0.12]], salamander: [[0.55, 0.32, 0.15], [0.9, 0.45, 0.1]], chimera: [[0.78, 0.58, 0.3], [0.55, 0.32, 0.12]], wolfrider: [[0.5, 0.52, 0.56], [0.3, 0.3, 0.33]], mindlord: [[0.9, 0.62, 0.72], [0.45, 0.2, 0.55]], mimic: [[0.55, 0.36, 0.18], [0.85, 0.3, 0.35]], eye: [[0.92, 0.9, 0.86], [0.75, 0.2, 0.15]], golem: [[0.55, 0.52, 0.47], [0.35, 0.75, 1.0]], orc: [[0.30, 0.42, 0.21], [0.42, 0.27, 0.15]], myconid: [[0.93, 0.87, 0.72], [0.78, 0.2, 0.15]], wolf: [[0.5, 0.52, 0.56], [0.3, 0.3, 0.33]], spider: [[0.32, 0.22, 0.28], [0.75, 0.12, 0.12]], imp: [[0.76, 0.27, 0.2], [0.42, 0.1, 0.14]], kobold: [[0.62, 0.47, 0.3], [0.42, 0.35, 0.52]], ghost: [[0.88, 0.91, 0.96], [0.7, 0.75, 0.82]], goblin: [[0.570, 0.627, 0.240], [0.45, 0.29, 0.16]], skeleton: [[0.86, 0.82, 0.70], [0.50, 0.15, 0.12]], slime: [[0.20, 0.47, 0.23], [0.3, 0.6, 0.3]],
  bat: [[0.47, 0.34, 0.64], [0.66, 0.38, 0.55]], rat: [[0.62, 0.58, 0.50], [0.88, 0.58, 0.58]] };
// 似た種族は同じ式を使い、色だけ変える
const KITOF24 = { hunter: "human", lord: "human", warrior: "human", thief: "human", priest: "human", mage: "human", knight: "human", vampire: "human", count: "human", slimeknight: "human", bonedragon: "dragon", elderdragon: "dragon", flamechimera: "chimera", maou: "imp", rotlord: "slime", gargoyle: "imp", ifrit: "imp", underlord: "imp", lich: "skeleton", vaultkeeper: "mimic", hauntchest: "mimic", stoneeye: "eye", fortgolem: "golem", webgoblin: "goblin", sapper: "goblin", shaman: "goblin", ghoul: "goblin", goldkobold: "kobold", emberskel: "skeleton", bonewarden: "skeleton",
  rotslime: "slime", lavaslime: "slime", ghostslime: "slime", gemeater: "slime", eyebat: "bat", firebat: "bat", nightspider: "spider", eyespider: "spider", stonespider: "spider",
  nightwolf: "wolf", jackal: "wolf", sporerat: "rat", ratking: "rat", minerorc: "orc", berserker: "orc", ogremage: "orc", bogtroll: "orc", wraitheye: "ghost", sporewraith: "ghost", fungus: "myconid" };
const kitOf24 = sp => KITOF24[sp] || sp;
const SPCOLX24 = { hunter: [[0.95, 0.74, 0.58], [0.4, 0.55, 0.28]], lord: [[0.6, 0.6, 0.66], [0.28, 0.22, 0.33]], warrior: [[0.95, 0.74, 0.58], [0.6, 0.4, 0.22]], thief: [[0.95, 0.74, 0.58], [0.33, 0.58, 0.3]], priest: [[0.95, 0.76, 0.6], [0.92, 0.9, 0.85]], mage: [[0.95, 0.74, 0.58], [0.3, 0.45, 0.82]],
  knight: [[0.95, 0.74, 0.58], [0.7, 0.72, 0.8]], vampire: [[0.9, 0.88, 0.86], [0.14, 0.12, 0.17]], count: [[0.9, 0.88, 0.86], [0.14, 0.12, 0.17]], slimeknight: [[0.45, 0.62, 0.42], [0.5, 0.58, 0.52]],
  bonedragon: [[0.85, 0.82, 0.72], [0.3, 0.28, 0.32]], elderdragon: [[0.25, 0.4, 0.3], [0.5, 0.42, 0.2]], flamechimera: [[0.85, 0.5, 0.2], [0.9, 0.35, 0.1]], maou: [[0.45, 0.32, 0.55], [0.6, 0.1, 0.12]], rotlord: [[0.5, 0.36, 0.55], [0.5, 0.4, 0.6]], gargoyle: [[0.5, 0.5, 0.52], [0.36, 0.36, 0.4]], ifrit: [[0.95, 0.5, 0.15], [0.9, 0.3, 0.08]], underlord: [[0.42, 0.2, 0.42], [0.2, 0.1, 0.25]], lich: [[0.78, 0.78, 0.72], [0.38, 0.2, 0.5]],
  vaultkeeper: [[0.7, 0.6, 0.3], [0.85, 0.3, 0.35]], hauntchest: [[0.4, 0.42, 0.5], [0.4, 0.8, 0.7]], stoneeye: [[0.6, 0.6, 0.58], [0.85, 0.3, 0.2]], fortgolem: [[0.5, 0.48, 0.45], [0.3, 0.7, 1.0]], webgoblin: [[0.57, 0.627, 0.24], [0.47, 0.35, 0.41]], sapper: [[0.5, 0.58, 0.26], [0.3, 0.3, 0.3]], shaman: [[0.6, 0.66, 0.28], [0.6, 0.45, 0.15]], ghoul: [[0.4, 0.45, 0.3], [0.35, 0.28, 0.35]],
  goldkobold: [[0.78, 0.58, 0.22], [0.45, 0.29, 0.16]], emberskel: [[0.9, 0.72, 0.52], [0.85, 0.4, 0.1]], bonewarden: [[0.8, 0.82, 0.75], [0.35, 0.45, 0.42]],
  rotslime: [[0.52, 0.55, 0.24], [0.4, 0.4, 0.2]], lavaslime: [[0.86, 0.38, 0.08], [0.9, 0.6, 0.1]], ghostslime: [[0.45, 0.72, 0.66], [0.5, 0.8, 0.7]], gemeater: [[0.35, 0.6, 0.62], [0.4, 0.7, 0.7]],
  eyebat: [[0.7, 0.2, 0.28], [0.5, 0.15, 0.2]], firebat: [[0.85, 0.6, 0.15], [0.85, 0.35, 0.1]], nightspider: [[0.33, 0.22, 0.44], [0.6, 0.4, 0.9]], eyespider: [[0.45, 0.08, 0.12], [1.0, 0.35, 0.2]], stonespider: [[0.42, 0.42, 0.4], [0.95, 0.3, 0.2]],
  nightwolf: [[0.3, 0.3, 0.36], [0.2, 0.2, 0.22]], jackal: [[0.7, 0.52, 0.26], [0.3, 0.22, 0.15]], sporerat: [[0.7, 0.4, 0.38], [0.9, 0.6, 0.6]], ratking: [[0.6, 0.55, 0.38], [0.9, 0.62, 0.6]],
  minerorc: [[0.4, 0.46, 0.25], [0.47, 0.28, 0.16]], berserker: [[0.42, 0.45, 0.24], [0.55, 0.15, 0.12]], ogremage: [[0.5, 0.56, 0.34], [0.47, 0.22, 0.6]], bogtroll: [[0.5, 0.58, 0.3], [0.35, 0.3, 0.2]],
  wraitheye: [[0.55, 0.78, 0.72], [0.4, 0.6, 0.55]], sporewraith: [[0.66, 0.52, 0.7], [0.6, 0.66, 0.6]], fungus: [[0.93, 0.87, 0.72], [0.75, 0.38, 0.12]] };
const spCol24 = sp => SPCOLX24[sp] || SPCOL24[kitOf24(sp)];
// 見た目の切りかえ（VAR）と、3つ目の色（ACC）
const SPVAR24 = { hunter: [[0, 0, 3, 0], [0.35, 0.5, 0.25]], lord: [[3, 3, 2, 0], [0.7, 0.1, 0.14]], warrior: [[4, 0, 0, 1], [0.52, 0.34, 0.18]], thief: [[0, 0, 1, 0], [0.28, 0.5, 0.25]], priest: [[4, 1, 2, 0], [0.95, 0.8, 0.35]], mage: [[1, 1, 2, 0], [0.25, 0.38, 0.78]],
  knight: [[2, 2, 0, 2], [0.2, 0.45, 0.9]], vampire: [[4, 3, 1, 0], [0.6, 0.08, 0.12]], count: [[5, 3, 1, 0], [0.6, 0.08, 0.12]], slimeknight: [[2, 2, 0, 1], [0.3, 0.6, 0.35]],
  wolfrider: [[0, 0, 0, 0], [0.45, 0.62, 0.25]], chimera: [[0, 0, 0, 0], [0.5, 0.5, 0.52]], flamechimera: [[0, 0, 0, 0], [0.4, 0.15, 0.1]], dragon: [[0, 0, 0, 0], [0.95, 0.75, 0.4]], bonedragon: [[0, 0, 0, 0], [0.6, 0.6, 0.55]],
  elderdragon: [[0, 0, 0, 0], [0.85, 0.75, 0.4]], rotlord: [[1, 0, 0, 0], [0.5, 0.4, 0.6]], mindlord: [[0, 0, 0, 0], [0.75, 0.45, 0.6]] };
const spVar24 = sp => SPVAR24[sp] || [[0, 0, 0, 0], spCol24(sp)[1]];
// 種族ごとの大きさ
const SPSCL24 = { lord: 1.55, elderdragon: 1.25, bonedragon: 1.15, maou: 1.7, rotlord: 1.6, chimera: 1.1, flamechimera: 1.15, golem: 1.3, fortgolem: 1.45, orc: 1.25, myconid: 0.95, ogremage: 1.35, bogtroll: 1.35, berserker: 1.3, ratking: 1.2 };
const spScl24 = sp => SPSCL24[sp] || SPSCL24[kitOf24(sp)] || 1;
// 体の当たりの球（中心y・半径）
const SPBOUND24 = { human: [0.9, 1.75], dragon: [0.9, 1.95], salamander: [0.3, 1.45], chimera: [0.6, 1.65], wolfrider: [0.8, 1.65], mindlord: [0.9, 1.25], mimic: [0.4, 0.9], eye: [1.0, 1.1], golem: [0.95, 1.7], orc: [0.9, 1.6], myconid: [0.6, 0.9], wolf: [0.6, 1.25], spider: [0.45, 1.3], imp: [0.9, 1.6], kobold: [0.9, 1.6], ghost: [0.9, 1.25], goblin: [0.9, 1.55], skeleton: [0.9, 1.55], slime: [0.4, 0.95], bat: [1.0, 1.35], rat: [0.3, 1.15] };

// ---------- 種族ごとの式 ----------
const KIT24 = {};
KIT24.goblin = () => ({ body: ROOM_PARTS24.handTxt + ROOM_PARTS24.bodyTxt,
  col: ROOM_PARTS24.matTxt.replace("texture2D(face,fu)", "texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y))") });
const GOBCOL24 = () => ROOM_PARTS24.matTxt.replace("texture2D(face,fu)", "texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y))").replace(" else c=lin(vec3(0.42,0.36,0.30))", " else if(m>5.5&&m<6.5)c=lin(vec3(1.0,0.25,0.15))*2.2;\n else c=lin(vec3(0.42,0.36,0.30))");
const COMMON24 = `
float sHeadNE(vec3 h){vec3 q=h;q.x*=1.0+q.y*0.10;float d=mix(sRBox(q,vec3(0.39,0.41,0.33),0.27),sEll(q,vec3(0.42,0.44,0.37)),0.62);
 for(int s=0;s<2;s++){float sg=s==0?-1.0:1.0;vec3 e=vec3(h.x*sg,h.y,h.z);d=smin(d,sEll(e-vec3(0.17,0.15,0.29),vec3(0.14,0.055,0.07)),0.06);d=smin(d,sEll(e-vec3(0.22,-0.12,0.24),vec3(0.13,0.1,0.1)),0.08);}return d;}
`;
const addBody24 = (txt, add) => { const i = txt.lastIndexOf(" return r;}"); return txt.slice(0, i) + add + txt.slice(i); };
KIT24.imp = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE("), `
 {vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);float hn=sTap(e,vec3(0.17,0.27,0.02),vec3(0.27,0.66,-0.06),0.08,0.012);if(hn<r.x)r=vec2(hn,2.0);
  float er=sTap(e,vec3(0.36,0.05,-0.02),vec3(0.55,0.12,-0.1),0.07,0.01);if(er<r.x)r=vec2(er,1.0);}
 {float fl=0.35+0.25*sin(tm*5.0);for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3(tp.x*sg,tp.y,tp.z)-vec3(0.12,0.42,-0.2);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x-sa*w.z,w.y,sa*w.x+ca*w.z);
  float wg=sEll(w-vec3(0.3,0.08,0.0),vec3(0.32,0.22,0.03));for(int k=0;k<2;k++){wg=max(wg,-(length(w.xy-vec2(0.18+0.24*float(k),-0.22))-0.12));}if(wg<r.x)r=vec2(wg,3.0);}}
 {float tl=sTap(tp,vec3(0.0,0.06,-0.2),vec3(0.1,-0.05,-0.52),0.05,0.03);tl=min(tl,sTap(tp,vec3(0.1,-0.05,-0.52),vec3(0.22,0.12,-0.72),0.03,0.02));if(tl<r.x)r=vec2(tl,1.0);
  vec3 a=tp-vec3(0.22,0.12,-0.72);float ar=max(sEll(a,vec3(0.09,0.09,0.03)),-a.y+0.0);if(ar<r.x)r=vec2(ar,1.0);}
`), col: GOBCOL24() });
KIT24.kobold = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE("), `
 {vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);float sn=sTap(h,vec3(0.0,-0.04,0.18),vec3(0.0,-0.02,0.66),0.17,0.065);sn=min(sn,sTap(h,vec3(0.0,-0.14,0.2),vec3(0.0,-0.13,0.55),0.1,0.05));if(sn<r.x)r=vec2(smin(sn,r.x,0.06),1.0);
  float ns=length(h-vec3(0.0,-0.01,0.72))-0.05;if(ns<r.x)r=vec2(ns,4.0);
  vec3 ep=e;ep.z=(ep.z+0.1)*2.0;float er=sTap(ep,vec3(0.2,0.22,-0.1),vec3(0.36,0.62,-0.5),0.13,0.015)/1.6;if(er<r.x)r=vec2(er,1.0);
  float ey=length(e-vec3(0.16,0.08,0.31))-0.05;if(ey<r.x)r=vec2(ey,6.0);
  float th=sTap(e,vec3(0.05,-0.11,0.55),vec3(0.05,-0.19,0.55),0.022,0.005);if(th<r.x)r=vec2(th,2.0);}
 {float tl=sTap(tp,vec3(0.0,0.05,-0.2),vec3(0.15,-0.2,-0.6),0.07,0.03);tl=min(tl,sTap(tp,vec3(0.15,-0.2,-0.6),vec3(0.35,-0.15,-0.85),0.03,0.012));if(tl<r.x)r=vec2(tl,1.0);}
`), col: GOBCOL24() });
KIT24.ghost = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float d=sEll(b,vec3(0.42,0.45,0.38));
 d=smin(d,sTap(p,J[0]-vec3(0.0,0.25,0.0),J[1],0.3,0.04),0.18);
 d=smin(d,sTap(p,J[0]+vec3(-0.36,-0.08,0.02),J[2],0.09,0.07),0.06);d=smin(d,sTap(p,J[0]+vec3(0.36,-0.08,0.02),J[3],0.09,0.07),0.06);
 return vec2(d,1.0);}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);vec3 c=lin(skin)*(0.85+0.2*fbm(b*6.0+tm*0.3));
 vec3 hn=HR*n;float fz=smoothstep(0.1,0.35,hn.z);vec2 fu=vec2(b.x/0.8+0.5,0.5-(b.y-0.02)/0.85);
 if(fz>0.0&&fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y));c=mix(c,lin(tx.rgb),tx.a*fz);}
 c+=lin(vec3(0.5,0.6,0.75))*0.25;return vec4(c,0.3);}
` });

KIT24.orc = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE("), `
 {vec3 h=HR*(p-J[2]);vec3 e=vec3(abs(h.x),h.y,h.z);float tk=sTap(e,vec3(0.14,-0.22,0.28),vec3(0.17,-0.06,0.36),0.045,0.012);if(tk<r.x)r=vec2(tk,2.0);
  float er=sTap(e,vec3(0.36,0.06,-0.02),vec3(0.5,0.14,-0.08),0.07,0.015);if(er<r.x)r=vec2(er,1.0);
  float kn=sEll(h-vec3(0.0,0.44,-0.05),vec3(0.09,0.08,0.09));if(kn<r.x)r=vec2(kn,4.0);}
`), col: GOBCOL24() });
KIT24.myconid = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float st=sEll(b-vec3(0.0,0.36,0.0),vec3(0.26,0.34,0.24));
 st=smin(st,sTap(b,vec3(-0.12,0.1,0.0),vec3(-0.15,0.0,0.06),0.08,0.07),0.05);st=smin(st,sTap(b,vec3(0.12,0.1,0.0),vec3(0.15,0.0,0.06),0.08,0.07),0.05);
 st=smin(st,sTap(b,vec3(-0.22,0.38,0.0),J[2]-J[0],0.06,0.05),0.05);st=smin(st,sTap(b,vec3(0.22,0.38,0.0),J[3]-J[0],0.06,0.05),0.05);
 vec2 r=vec2(st,1.0);
 vec3 c=b-vec3(0.0,0.78,0.0);float cap=sEll(c,vec3(0.55,0.36,0.52));cap=max(cap,-(c.y+0.06));cap=smin(cap,sEll(c-vec3(0,-0.04,0),vec3(0.56,0.06,0.53)),0.04);
 if(cap<r.x)r=vec2(cap,3.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);vec3 c;float sp=0.08;
 if(m<1.5){c=lin(skin)*(0.82+0.25*fbm(b*10.0));vec3 hn=HR*n;float fz=smoothstep(0.1,0.35,hn.z);vec2 fu=vec2(b.x/0.5+0.5,0.5-(b.y-0.38)/0.5);
  if(fz>0.0&&fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y));c=mix(c,lin(tx.rgb),tx.a*fz);}}
 else {vec3 cc=b-vec3(0.0,0.78,0.0);c=lin(cloth)*(0.8+0.3*fbm(b*7.0));float sp2=step(0.62,vnoise(cc*7.0+3.0))*step(-0.0,cc.y);c=mix(c,lin(vec3(0.95,0.9,0.82)),sp2*0.9);
  if(cc.y<-0.03)c=lin(skin)*0.75*(0.8+0.3*step(0.5,fract(atan(cc.x,cc.z)*5.0)));sp=0.15;}
 return vec4(c,sp);}
` });
KIT24.wolf = () => ({ body: `
vec2 body(vec3 p){
 float d=sEll(p-J[0],vec3(0.27,0.27,0.55));d=smin(d,sEll(p-J[0]-vec3(0.0,0.05,0.3),vec3(0.29,0.31,0.3)),0.12);
 vec3 h=HR*(p-J[1]);
 float hd=smin(sEll(h,vec3(0.2,0.19,0.22)),sTap(h,vec3(0,-0.04,0.08),vec3(0,-0.08,0.42),0.13,0.06),0.06);
 d=smin(d,sTap(p,J[0]+vec3(0.0,0.08,0.38),J[1],0.17,0.14),0.08);d=smin(d,hd,0.08);
 for(int i=0;i<4;i++){vec3 f=J[5+i];vec3 top=vec3(f.x*0.85,J[0].y-0.05,J[0].z+(i<2?0.38:-0.35));vec3 kn=mix(top,f,0.5)+vec3(0.0,0.0,i<2?0.04:-0.08);
  d=smin(d,min(sTap(p,top,kn,0.09,0.06),sTap(p,kn,f+vec3(0,0.04,0),0.06,0.045)),0.05);}
 vec2 r=vec2(d,1.0);
 vec3 e=vec3(abs(h.x),h.y,h.z);
 float ea=sTap(e,vec3(0.11,0.15,-0.04),vec3(0.16,0.38,-0.1),0.075,0.01);if(ea<r.x)r=vec2(ea,1.0);
 float tl=min(sTap(p,J[2],J[3],0.09,0.1),sTap(p,J[3],J[4],0.1,0.04));if(tl<r.x)r=vec2(tl,1.0);
 float ns=length(h-vec3(0,-0.07,0.46))-0.045;if(ns<r.x)r=vec2(ns,3.0);
 float ey=length(e-vec3(0.1,0.04,0.16))-0.035;if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.05;
 if(m<1.5){vec3 lp=p-J[0];c=lin(skin)*(0.7+0.4*fbm(vec3(lp.x*16.0,lp.y*16.0,lp.z*5.0)));c=mix(c,lin(skin*1.25),smoothstep(-0.05,-0.2,lp.y)*0.6);float st=step(0.6,fract(lp.z*4.5))*smoothstep(0.12,0.24,lp.y)*step(abs(lp.x),0.18);c*=1.0-0.35*st;}
 else if(m<3.5){c=lin(vec3(0.1,0.08,0.08));}
 else if(m<4.5){c=lin(vec3(0.45,0.29,0.15))*(0.8+0.3*fbm(p*20.0));}
 else if(m<5.5){c=lin(vec3(0.7,0.72,0.78))*(0.8+0.3*fbm(p*14.0));sp=0.7;}
 else if(m<6.5){c=lin(vec3(1.0,0.85,0.2))*2.0;sp=0.6;}
 else if(m<8.5){c=lin(vec3(0.42,0.36,0.30));}
 else if(m<9.5){c=lin(ACC)*(0.75+0.35*fbm(p*10.0));}
 else c=lin(cloth)*(0.7+0.4*fbm(p*14.0));
 return vec4(c,sp);}
` });
KIT24.spider = () => ({ body: `
vec2 body(vec3 p){
 float d=sEll(p-J[0],vec3(0.42,0.36,0.46));
 d=smin(d,sEll(p-J[1],vec3(0.25,0.2,0.24)),0.08);
 vec2 r=vec2(d,1.0);
 for(int i=0;i<8;i++){float sx=i<4?-1.0:1.0;float k=float(i<4?i:i-4);float ph=J[2].x+k*1.57+(sx>0.0?0.8:0.0);
  vec3 base=J[1]+vec3(sx*0.17,0.02,0.15-k*0.1);vec3 foot=vec3(sx*(0.75+0.08*sin(k*1.3)),0.02+max(0.0,sin(ph))*0.12,0.55-k*0.4+cos(ph)*0.08);
  vec3 knee=mix(base,foot,0.45)+vec3(sx*0.05,0.42,0.0);float lg=min(sTap(p,base,knee,0.055,0.04),sTap(p,knee,foot,0.04,0.018));if(lg<r.x)r=vec2(lg,1.0);}
 vec3 e=p-J[1];e.x=abs(e.x);float ey=min(length(e-vec3(0.07,0.06,0.21))-0.04,length(e-vec3(0.13,0.1,0.17))-0.03);if(ey<r.x)r=vec2(ey,6.0);
 float fg=sTap(e,vec3(0.06,-0.08,0.2),vec3(0.05,-0.2,0.24),0.03,0.008);if(fg<r.x)r=vec2(fg,2.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.25;
 if(m<1.5){vec3 lp=p-J[0];c=lin(skin)*(0.75+0.35*fbm(p*9.0));if(length(lp-vec3(0.0,0.35,0.0))<0.2){vec2 q=lp.xz;float hg=step(abs(q.x),0.03+abs(q.y)*0.6)*step(abs(q.y),0.13);c=mix(c,lin(cloth),hg);}}
 else if(m<2.5){c=lin(vec3(0.9,0.85,0.8));}
 else c=lin(vec3(1.0,0.15,0.1))*2.2;
 return vec4(c,sp);}
` });

KIT24.mimic = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float bx=sRBox(b-vec3(0.0,0.24,0.0),vec3(0.5,0.24,0.36),0.04);bx=max(bx,-sRBox(b-vec3(0.0,0.42,0.0),vec3(0.44,0.2,0.3),0.03));
 vec2 r=vec2(bx,4.0);
 float a=J[1].x;vec3 l=b-vec3(0.0,0.48,-0.36);float ca=cos(a),sa=-sin(a);l=vec3(l.x,ca*l.y+sa*l.z,-sa*l.y+ca*l.z);
 float ld=sRBox(l-vec3(0.0,0.1,0.36),vec3(0.5,0.1,0.36),0.05);ld=max(ld,-sRBox(l-vec3(0.0,0.0,0.36),vec3(0.44,0.07,0.3),0.03));if(ld<r.x)r=vec2(ld,4.0);
 float bd=min(sRBox(b-vec3(0.0,0.24,0.0),vec3(0.52,0.26,0.05),0.0),sRBox(l-vec3(0.0,0.1,0.36),vec3(0.52,0.12,0.05),0.0));bd=max(bd,-sRBox(b-vec3(0.0,0.45,0.0),vec3(0.45,0.25,0.3),0.0));if(bd<r.x)r=vec2(bd,5.0);
 for(int i=0;i<6;i++){float x=-0.38+float(i)*0.152;float t1=sTap(b,vec3(x,0.46,0.3),vec3(x,0.36,0.3),0.04,0.005);float t2=sTap(l,vec3(x,0.02,0.66),vec3(x,0.12,0.66),0.04,0.005);float t=min(t1,t2);if(t<r.x)r=vec2(t,2.0);}
 float tg=sTap(b,vec3(0.0,0.4,-0.1),vec3(0.05*sin(tm*3.0),0.52+0.1*sin(tm*2.0),0.42),0.1,0.06);if(tg<r.x)r=vec2(tg,3.0);
 vec3 e=vec3(abs(b.x),b.y,b.z);float ey=length(e-vec3(0.16,0.43,-0.12))-0.06;if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.1;
 if(m<2.5){c=lin(vec3(0.95,0.93,0.86));sp=0.3;}
 else if(m<3.5){c=lin(cloth)*(0.8+0.3*fbm(p*12.0));sp=0.5;}
 else if(m<4.5){c=lin(skin)*(0.7+0.35*fbm(p*vec3(20.0,4.0,20.0)));float pl=step(0.45,abs(fract(p.y*5.0)-0.5));c*=1.0-0.35*pl;}
 else if(m<5.5){c=lin(vec3(0.75,0.6,0.25))*(0.8+0.3*fbm(p*20.0));sp=0.6;}
 else c=lin(vec3(1.0,0.85,0.2))*2.5;
 return vec4(c,sp);}
` });
KIT24.eye = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float d=length(b)-0.42;vec2 r=vec2(d,1.0);
 for(int i=0;i<5;i++){float a=float(i)*1.2566;vec3 o=J[0]+vec3(cos(a)*0.2,-0.3,sin(a)*0.2);vec3 tip=o+vec3(cos(a)*0.25+0.1*sin(tm*2.0+float(i)),-0.55,sin(a)*0.25+0.1*cos(tm*1.7+float(i)));
  float t=sTap(p,o,tip,0.07,0.015);if(t<r.x)r=vec2(smin(t,r.x,0.06),3.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);vec3 c;float sp=0.6;
 if(m<1.5){c=lin(skin)*(0.85+0.15*fbm(b*8.0));float rr=length(b.xy);if(b.z>0.0){if(rr<0.2)c=lin(cloth)*(0.7+0.5*fbm(b*20.0));if(rr<0.09)c=lin(vec3(0.02));if(length(b.xy-vec2(-0.05,0.06))<0.035)c=vec3(1.5);
   else if(rr>0.2&&step(0.75,fbm(vec3(b.xy*12.0,1.0)))>0.5)c=mix(c,lin(vec3(0.8,0.2,0.2)),0.6);}}
 else {c=lin(skin*vec3(0.75,0.6,0.62))*(0.8+0.3*fbm(p*10.0));sp=0.3;}
 return vec4(c,sp);}
` });
KIT24.golem = () => ({ body: `
vec2 body(vec3 p){
 vec3 tp=TR*(p-J[0]);vec3 h=HR*(p-J[2]);
 float d=sRBox(tp-vec3(0.0,0.32,0.02),vec3(0.36,0.3,0.24),0.08);
 d=min(d,sRBox(h-vec3(0.0,-0.02,0.02),vec3(0.2,0.18,0.18),0.06));
 d=min(d,min(sRBox(tp-vec3(-0.42,0.52,0.0),vec3(0.16,0.14,0.15),0.05),sRBox(tp-vec3(0.42,0.52,0.0),vec3(0.16,0.14,0.15),0.05)));
 d=min(d,min(sTap(p,J[3],J[4],0.13,0.11),sTap(p,J[4],J[5],0.11,0.12)));d=min(d,min(sTap(p,J[6],J[7],0.13,0.11),sTap(p,J[7],J[8],0.11,0.12)));
 d=min(d,min(length(p-J[5])-0.17,length(p-J[8])-0.17));
 d=min(d,min(sTap(p,J[9],J[10],0.14,0.12),sTap(p,J[10],J[11],0.12,0.13)));d=min(d,min(sTap(p,J[12],J[13],0.14,0.12),sTap(p,J[13],J[14],0.12,0.13)));
 d=min(d,min(sRBox(p-vec3(J[11].x,0.07,J[11].z+0.05),vec3(0.14,0.07,0.18),0.03),sRBox(p-vec3(J[14].x,0.07,J[14].z+0.05),vec3(0.14,0.07,0.18),0.03)));
 d+=(vnoise(p*9.0)-0.5)*0.025;
 vec2 r=vec2(d,1.0);
 vec3 e=vec3(abs(h.x),h.y,h.z);float ey=length(e-vec3(0.08,0.02,0.19))-0.04;if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.05;
 if(m<1.5){vec3 tp=TR*(p-J[0]);c=lin(skin)*(0.6+0.55*fbm(p*5.0));float cr=smoothstep(0.47,0.5,vnoise(p*6.0))*(1.0-smoothstep(0.5,0.53,vnoise(p*6.0)));c*=1.0-cr*0.7;
  c=mix(c,lin(vec3(0.25,0.4,0.15)),smoothstep(0.6,0.75,fbm(p*3.0+5.0))*step(0.3,n.y)*0.7);
  float rn=step(abs(tp.x),0.05)*step(abs(tp.y-0.35),0.15)*step(0.2,tp.z)+step(abs(tp.y-0.35),0.04)*step(abs(tp.x),0.14)*step(0.2,tp.z);if(rn>0.0)c=lin(cloth)*2.0;}
 else c=lin(cloth)*2.5;
 return vec4(c,sp);}
` });

// 人間（勇者・吸血鬼など）：頭・服・かぶり物・武器・盾を VAR で切りかえ
// VAR.x かぶり物 0フード 1とんがり帽 2かぶと 3角かぶと 4髪 5シルクハット / VAR.y 服 0上着 1ローブ 2よろい 3マント / VAR.z 武器 0剣 1短剣 2杖 / VAR.w 盾 0なし 1丸 2十字
KIT24.human = () => ({ common: COMMON24, body: ROOM_PARTS24.handTxt + addBody24(ROOM_PARTS24.bodyTxt.replace("sHead(", "sHeadNE("), `
 {vec3 h=HR*(p-J[2]);float hg=1e3;float hm=3.0;
  if(VAR.x<0.5){hg=max(abs(sEll(h-vec3(0.0,0.06,-0.03),vec3(0.47,0.5,0.45)))-0.035,-sEll(h-vec3(0.0,-0.06,0.3),vec3(0.31,0.33,0.3)));hg=min(hg,sTap(h,vec3(0.0,0.3,-0.3),vec3(0.0,0.05,-0.55),0.12,0.02));}
  else if(VAR.x<1.5){hg=min(sEll(h-vec3(0.0,0.3,0.0),vec3(0.62,0.05,0.62)),sTap(h,vec3(0.0,0.3,0.0),vec3(0.12,1.05,-0.25),0.38,0.02));hm=9.0;}
  else if(VAR.x<3.5){hg=max(sEll(h-vec3(0.0,0.1,0.0),vec3(0.46,0.42,0.43)),-sRBox(h-vec3(0.0,-0.08,0.35),vec3(0.24,0.16,0.2),0.05));hg=max(hg,-h.y-0.12);hm=5.0;
   if(VAR.x>2.5){vec3 e=vec3(abs(h.x),h.y,h.z);float hn=min(sTap(e,vec3(0.38,0.22,0.0),vec3(0.62,0.42,0.0),0.08,0.04),sTap(e,vec3(0.62,0.42,0.0),vec3(0.66,0.72,0.0),0.04,0.01));if(hn<r.x)r=vec2(hn,2.0);}
   else{float cr=sRBox(h-vec3(0.0,0.42,-0.02),vec3(0.03,0.12,0.25),0.02);if(cr<r.x)r=vec2(cr,9.0);}}
  else if(VAR.x<4.5){hg=max(sEll(h-vec3(0.0,0.12,-0.06),vec3(0.46,0.43,0.43)),-(sEll(h-vec3(0.0,-0.12,0.3),vec3(0.34,0.3,0.25))));hm=9.0;}
  else{hg=min(sRBox(h-vec3(0.0,0.55,0.0),vec3(0.27,0.25,0.27),0.02),sEll(h-vec3(0.0,0.31,0.0),vec3(0.5,0.035,0.5)));hg=min(hg,max(sEll(h-vec3(0.0,0.1,-0.06),vec3(0.45,0.36,0.42)),-(sEll(h-vec3(0.0,-0.12,0.3),vec3(0.34,0.3,0.25)))));hm=9.0;}
  if(hg<r.x)r=vec2(hg,hm);}
 if(VAR.y>0.5&&VAR.y<1.5){float yy=clamp((0.12-tp.y)/0.62,0.0,1.0);float rb=length(tp.xz*vec2(1.0,1.15))-mix(0.33,0.47,yy);rb=max(rb,max(tp.y-0.15,-0.5-tp.y));if(rb<r.x)r=vec2(rb,3.0);}
 if(VAR.y>1.5&&VAR.y<2.5){float ar=sEll(tp-vec3(0.0,0.28,0.03),vec3(0.36,0.29,0.28));ar=min(ar,min(sEll(tp-vec3(-0.34,0.43,0.0),vec3(0.16,0.12,0.16)),sEll(tp-vec3(0.34,0.43,0.0),vec3(0.16,0.12,0.16))));if(ar<r.x)r=vec2(ar,5.0);
  float gv=min(sTap(p,mix(J[10],J[11],0.3),J[11]+vec3(0,0.03,0),0.085,0.08),sTap(p,mix(J[13],J[14],0.3),J[14]+vec3(0,0.03,0),0.085,0.08));if(gv<r.x)r=vec2(gv,5.0);}
 if(VAR.y>2.5){float cp=sRBox(tp-vec3(0.0,0.05,-0.27),vec3(0.36+max(0.0,-tp.y)*0.15,0.55,0.025),0.02);cp=max(cp,-0.5-tp.y);if(cp<r.x)r=vec2(cp,9.0);
  float cl=max(abs(length(tp.xz-vec2(0.0,-0.02))-0.3)-0.03,abs(tp.y-0.6)-0.12);if(cl<r.x)r=vec2(cl,9.0);}
 if(tool<-0.5){vec3 a=J[34],d=J[35]-J[34];
  if(VAR.z<0.5){float hd=sTap(p,J[33],a,0.03,0.03);if(hd<r.x)r=vec2(hd,4.0);float b=sOBox(p,a,a+d*1.45,J[36],vec2(0.06,0.012))-0.004;if(b<r.x)r=vec2(b,5.0);float gd=sOBox(p,a-d*0.04,a+d*0.04,J[36],vec2(0.15,0.03));if(gd<r.x)r=vec2(gd,5.0);}
  else if(VAR.z<1.5){float hd=sTap(p,J[33],a,0.025,0.025);if(hd<r.x)r=vec2(hd,4.0);float b=sOBox(p,a,a+d*0.8,J[36],vec2(0.045,0.01))-0.003;if(b<r.x)r=vec2(b,5.0);}
  else if(VAR.z<2.5){vec3 w=J[8],up=normalize(vec3(0.0,1.0,0.15));float st=sTap(p,w-up*0.55,w+up*0.75,0.035,0.03);if(st<r.x)r=vec2(st,4.0);float ob=length(p-(w+up*0.85))-0.1;if(ob<r.x)r=vec2(ob,6.0);}
  else{vec3 w=J[5];vec3 a0=w+vec3(-0.02,0.5,-0.04),a1=w+vec3(0.0,0.25,0.12),a2=w+vec3(0.0,0.0,0.16),a3=w+vec3(0.0,-0.25,0.12),a4=w+vec3(-0.02,-0.5,-0.04);
   float bw=min(min(sTap(p,a0,a1,0.022,0.028),sTap(p,a1,a2,0.028,0.03)),min(sTap(p,a2,a3,0.03,0.028),sTap(p,a3,a4,0.028,0.022)));if(bw<r.x)r=vec2(bw,4.0);float sg=sTap(p,a0,a4,0.007,0.007);if(sg<r.x)r=vec2(sg,2.0);}}
 if(VAR.w>0.5){vec3 sc=J[5]+vec3(-0.12,0.04,0.06);float sd=sEll(p-sc,vec3(0.05,0.24,0.24));if(sd<r.x)r=vec2(sd,VAR.w>1.5?5.0:4.0);float rm=max(abs(sEll(p-sc,vec3(0.07,0.25,0.25)))-0.012,-(p.x-sc.x)-0.01);if(rm<r.x)r=vec2(rm,5.0);}
`), col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.08;vec3 hp=HR*(p-J[2]);
 if(m<1.5){bool hd=length(hp)<0.52;bool hn=length(p-J[5])<0.17||length(p-J[8])<0.17;
  if(hd||hn){c=lin(skin)*(0.88+0.15*fbm(p*10.0));
   if(hd&&hasFace>0.5&&FIDX>-0.5){vec3 hn2=HR*n;float fz=smoothstep(0.05,0.3,hn2.z);vec2 fu=vec2(hp.x/0.84+0.5,0.5-hp.y/0.86);
    if(fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y));c=mix(c,lin(tx.rgb),tx.a*fz);}}}
  else if(p.y<J[0].y-0.1){c=lin(cloth*0.55)*(0.8+0.3*fbm(p*12.0));if(p.y<0.16)c=lin(vec3(0.35,0.22,0.12))*(0.8+0.3*fbm(p*15.0));}
  else c=lin(cloth)*(0.78+0.3*fbm(p*10.0));}
 else if(m<2.5){if(length(hp)<0.9)c=lin(vec3(0.92,0.88,0.75));else if(p.y<0.2)c=lin(vec3(0.35,0.22,0.12))*(0.8+0.3*fbm(p*15.0));else c=lin(skin)*0.9;sp=0.2;}
 else if(m<3.5){c=lin(cloth)*(0.75+0.3*fbm(p*9.0));sp=0.04;}
 else if(m<4.5){c=lin(vec3(0.45,0.29,0.15))*(0.8+0.3*fbm(p*vec3(25.0,4.0,25.0)));sp=0.1;}
 else if(m<5.5){c=lin(vec3(0.72,0.74,0.8))*(0.8+0.3*fbm(p*14.0));sp=0.8;if(VAR.w>1.5){vec3 sc=J[5]+vec3(-0.12,0.04,0.06);vec3 q=p-sc;if(q.x<-0.03&&(abs(q.y)<0.045||abs(q.z-0.0)<0.045)&&length(q.yz)<0.2)c=lin(ACC)*1.2;}}
 else if(m<6.5){c=lin(ACC)*2.5;}
 else if(m<7.5){c=lin(vec3(0.42,0.36,0.30))*(0.8+0.4*fbm(p*30.0));}
 else {c=lin(ACC)*(0.75+0.3*fbm(p*9.0));sp=0.12;if(VAR.y>2.5&&length(hp)<0.62)c=lin(vec3(0.07,0.06,0.09))*(0.8+0.4*fbm(p*20.0));}
 return vec4(c,sp);}
` });

KIT24.chimera = () => { const W = KIT24.wolf(); return { body: addBody24(W.body, `
 {vec3 h=HR*(p-J[1]);float mn=sEll(h-vec3(0.0,0.0,-0.08),vec3(0.36,0.36,0.3))+(vnoise(p*12.0)-0.5)*0.06;if(mn<r.x)r=vec2(mn,10.0);}
 {float fl=0.45+0.3*sin(tm*3.0);for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3((p.x-J[0].x)*sg,p.y,p.z)-vec3(0.18,J[0].y+0.22,J[0].z+0.15);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);
  float wg=sEll(w-vec3(0.42,0.0,-0.1),vec3(0.45,0.06,0.32));for(int k=0;k<3;k++){wg=max(wg,-(length(w.xz-vec2(0.15+0.27*float(k),-0.45))-0.14));}if(wg<r.x)r=vec2(wg,9.0);}}
 {float sn=length(p-J[4])-0.09;if(sn<r.x)r=vec2(sn,10.0);}
`), col: W.col }; };
KIT24.wolfrider = () => { const W = KIT24.wolf(); return { body: addBody24(W.body, `
 {vec3 b=p-J[0]-vec3(0.0,0.42,0.02);float t=sEll(b,vec3(0.16,0.2,0.14));vec3 hh=b-vec3(0.0,0.32,0.03);float hd=sEll(hh,vec3(0.2,0.19,0.18));vec3 e=vec3(abs(hh.x),hh.y,hh.z);
  hd=smin(hd,sTap(e,vec3(0.16,0.03,-0.02),vec3(0.38,0.12,-0.06),0.06,0.01),0.03);float rd=min(t,hd);
  rd=min(rd,min(sTap(b,vec3(-0.14,0.1,0.0),vec3(-0.2,-0.08,0.15),0.05,0.045),sTap(b,vec3(0.14,0.1,0.0),vec3(0.22,0.02,0.2),0.05,0.045)));
  rd=min(rd,min(sTap(b,vec3(-0.1,-0.12,0.0),vec3(-0.24,-0.28,0.08),0.055,0.05),sTap(b,vec3(0.1,-0.12,0.0),vec3(0.24,-0.28,0.08),0.055,0.05)));if(rd<r.x)r=vec2(rd,9.0);
  float ey=length(e-vec3(0.08,0.03,0.17))-0.03;if(ey<r.x)r=vec2(ey,6.0);
  float sp=sTap(b,vec3(0.24,-0.15,-0.25),vec3(0.2,0.25,0.85),0.025,0.02);if(sp<r.x)r=vec2(sp,4.0);float tp2=sTap(b,vec3(0.2,0.25,0.85),vec3(0.2,0.28,1.0),0.05,0.005);if(tp2<r.x)r=vec2(tp2,5.0);}
`), col: W.col }; };
KIT24.dragon = () => ({ body: `
vec2 body(vec3 p){
 float d=sEll(p-J[0],vec3(0.34,0.33,0.55));d=smin(d,sEll(p-J[0]-vec3(0.0,0.08,0.32),vec3(0.33,0.34,0.3)),0.1);
 vec3 h=HR*(p-J[1]);
 d=smin(d,sTap(p,J[0]+vec3(0.0,0.2,0.42),J[1]-vec3(0.0,0.08,0.05),0.2,0.13),0.08);
 float hd=smin(sEll(h,vec3(0.21,0.2,0.26)),sTap(h,vec3(0.0,-0.04,0.1),vec3(0.0,-0.08,0.48),0.15,0.08),0.06);d=smin(d,hd,0.06);
 for(int i=0;i<4;i++){vec3 f=J[5+i];vec3 top=vec3(f.x*0.8,J[0].y-0.05,J[0].z+(i<2?0.35:-0.3));vec3 kn=mix(top,f,0.5)+vec3(0.0,0.0,i<2?0.06:-0.1);d=smin(d,min(sTap(p,top,kn,0.13,0.1),sTap(p,kn,f+vec3(0,0.05,0),0.1,0.08)),0.06);}
 d=smin(d,min(sTap(p,J[2],J[3],0.17,0.1),sTap(p,J[3],J[4],0.1,0.02)),0.08);
 vec2 r=vec2(d,1.0);
 vec3 e=vec3(abs(h.x),h.y,h.z);float hn=sTap(e,vec3(0.1,0.12,-0.12),vec3(0.18,0.3,-0.42),0.06,0.01);if(hn<r.x)r=vec2(hn,2.0);
 float ey=length(e-vec3(0.12,0.05,0.15))-0.04;if(ey<r.x)r=vec2(ey,6.0);
 for(int i=0;i<5;i++){float k=float(i)/4.0;vec3 c=mix(J[1]-vec3(0.0,0.0,0.15),J[3],k)+vec3(0.0,0.18-k*0.05,0.0);if(i>1)c=mix(J[0]+vec3(0.0,0.3,0.2),J[3],k);float sp=sTap(p,c,c+vec3(0.0,0.14,-0.06),0.06,0.005);if(sp<r.x)r=vec2(sp,2.0);}
 float fl=J[9].x;for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3((p.x-J[0].x)*sg,p.y,p.z)-vec3(0.22,J[0].y+0.25,J[0].z+0.2);float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);
  float wg=sEll(w-vec3(0.55,0.05,-0.15),vec3(0.58,0.05,0.45));for(int k=0;k<3;k++){wg=max(wg,-(length(w.xz-vec2(0.22+0.3*float(k),-0.62))-0.17));}
  wg=min(wg,sTap(w,vec3(0.0,0.0,0.0),vec3(1.05,0.12,0.0),0.05,0.015));if(wg<r.x)r=vec2(wg,3.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.25;
 if(m<1.5){vec3 lp=p-J[0];c=lin(skin)*(0.75+0.35*fbm(p*9.0));float sc=step(0.5,fract((lp.x+lp.z)*8.0))*0.12;c*=1.0-sc;c=mix(c,lin(ACC),smoothstep(-0.05,-0.25,n.y)*0.8);}
 else if(m<2.5){c=lin(vec3(0.9,0.85,0.72));}
 else if(m<3.5){c=lin(cloth)*(0.7+0.35*fbm(p*8.0));sp=0.05;}
 else c=lin(vec3(1.0,0.75,0.15))*2.5;
 return vec4(c,sp);}
` });
KIT24.salamander = () => ({ body: `
vec2 body(vec3 p){
 float d=sEll(p-J[0],vec3(0.27,0.18,0.55));
 vec3 h=HR*(p-J[1]);float hd=smin(sEll(h,vec3(0.18,0.13,0.2)),sTap(h,vec3(0.0,-0.02,0.08),vec3(0.0,-0.04,0.36),0.13,0.07),0.05);d=smin(d,hd,0.1);
 for(int i=0;i<4;i++){vec3 f=J[5+i];vec3 top=vec3(f.x*0.55,J[0].y,f.z);vec3 kn=vec3(f.x*0.95,J[0].y+0.05,f.z);d=smin(d,min(sTap(p,top,kn,0.08,0.06),sTap(p,kn,f+vec3(0,0.03,0),0.06,0.05)),0.04);}
 d=smin(d,min(sTap(p,J[2],J[3],0.14,0.08),sTap(p,J[3],J[4],0.08,0.015)),0.06);
 vec2 r=vec2(d,1.0);
 vec3 e=vec3(abs(h.x),h.y,h.z);float ey=length(e-vec3(0.11,0.07,0.1))-0.045;if(ey<r.x)r=vec2(ey,2.0);
 for(int i=0;i<4;i++){vec3 c=J[0]+vec3(0.0,0.16,0.35-float(i)*0.25);float fh=0.2+0.06*sin(tm*12.0+float(i)*1.7);float f=sTap(p,c,c+vec3(0.02*sin(tm*9.0+float(i)),fh,0.0),0.07,0.0);if(f<r.x)r=vec2(f,6.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.3;
 if(m<1.5){c=lin(skin)*(0.7+0.4*fbm(p*10.0));c=mix(c,lin(cloth),step(0.62,vnoise(p*9.0))*0.7);}
 else if(m<2.5){c=lin(vec3(1.0,0.8,0.2))*2.0;}
 else {float hh=fract(p.y*3.0);c=mix(lin(vec3(1.0,0.85,0.35)),lin(vec3(1.0,0.35,0.05)),hh)*2.2;}
 return vec4(c,sp);}
` });
KIT24.mindlord = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float hd=sEll(b-vec3(0.0,0.25,0.0),vec3(0.42,0.38,0.4));hd+=0.025*sin(b.x*30.0+sin(b.y*20.0)*2.0)*sin(b.z*25.0);
 float rb=max(length(b.xz)-mix(0.32,0.45,clamp(-b.y/0.6,0.0,1.0)),max(b.y-0.0,-0.75-b.y));
 vec2 r=vec2(hd,1.0);if(rb<r.x)r=vec2(rb,3.0);
 for(int i=0;i<4;i++){float a=float(i)*0.6-0.9;vec3 o=vec3(sin(a)*0.18,-0.02,0.3);vec3 tip=o+vec3(sin(a)*0.15+0.06*sin(tm*2.0+float(i)),-0.45,0.12+0.05*cos(tm*1.7+float(i)));float t=sTap(b,o,tip,0.05,0.012);if(t<r.x)r=vec2(t,9.0);}
 float ey=sEll(b-vec3(0.0,0.2,0.36),vec3(0.16,0.13,0.06));if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 b=HR*(p-J[0]);vec3 c;float sp=0.4;
 if(m<1.5){c=lin(skin)*(0.75+0.35*fbm(b*9.0));}
 else if(m<3.5){c=lin(cloth)*(0.7+0.35*fbm(b*vec3(8.0,2.0,8.0)));sp=0.1;}
 else if(m<6.5){vec2 q=(b-vec3(0.0,0.2,0.4)).xy;c=lin(vec3(0.95,0.9,0.9));if(length(q)<0.09)c=lin(vec3(0.9,0.15,0.3))*1.6;if(length(q)<0.04)c=vec3(0.01);}
 else c=lin(ACC)*(0.75+0.3*fbm(p*12.0));
 return vec4(c,sp);}
` });
KIT24.skeleton = () => ({ body: `
vec2 body(vec3 p){
 vec3 tp=TR*(p-J[0]);vec3 h=HR*(p-J[2]);
 float sk=mix(sRBox(h-vec3(0,0.04,0),vec3(0.3,0.3,0.27),0.22),sEll(h-vec3(0,0.04,0),vec3(0.36,0.37,0.33)),0.6);
 sk=smin(sk,sRBox(h-vec3(0,-0.24,0.07),vec3(0.21,0.08,0.18),0.06),0.05);
 sk=max(sk,-sEll(vec3(abs(h.x),h.y,h.z)-vec3(0.14,0.0,0.31),vec3(0.095,0.09,0.09)));
 sk=max(sk,-sEll(h-vec3(0.0,-0.12,0.33),vec3(0.035,0.05,0.06)));
 vec2 r=vec2(sk,1.0);
 float d=sTap(p,J[0],J[1]+vec3(0.0,0.18,0.0),0.05,0.045);
 float e=sEll(tp-vec3(0.0,0.3,0.02),vec3(0.24,0.2,0.18));float sh=abs(e)-0.022;float g=abs(fract((tp.y-0.14)*11.0)-0.5);sh=max(sh,(g-0.27)/11.0);sh=max(sh,-tp.z-0.02);
 d=min(d,sh);d=min(d,sTap(tp,vec3(0.0,0.12,0.2),vec3(0.0,0.44,0.2),0.03,0.03));
 d=min(d,sEll(tp-vec3(0.0,0.0,0.0),vec3(0.2,0.08,0.13)));
 d=min(d,sTap(p,J[3],J[6],0.035,0.035));
 d=min(d,min(sTap(p,J[3],J[4],0.045,0.038),sTap(p,J[4],J[5],0.038,0.034)));d=min(d,min(sTap(p,J[6],J[7],0.045,0.038),sTap(p,J[7],J[8],0.038,0.034)));
 d=min(d,min(length(p-J[4])-0.06,length(p-J[7])-0.06));
 d=min(d,min(length(p-J[5])-0.065,length(p-J[8])-0.065));
 for(int f=0;f<4;f++){d=min(d,sTap(p,J[17+f*2],J[18+f*2],0.022,0.016));d=min(d,sTap(p,J[25+f*2],J[26+f*2],0.022,0.016));}
 d=min(d,min(sTap(p,J[9],J[10],0.052,0.045),sTap(p,J[10],J[11],0.045,0.04)));d=min(d,min(sTap(p,J[12],J[13],0.052,0.045),sTap(p,J[13],J[14],0.045,0.04)));
 d=min(d,min(length(p-J[10])-0.07,length(p-J[13])-0.07));
 d=min(d,min(sTap(p,vec3(J[11].x,0.05,J[11].z),vec3(J[15].x,0.03,J[15].z),0.06,0.04),sTap(p,vec3(J[14].x,0.05,J[14].z),vec3(J[16].x,0.03,J[16].z),0.06,0.04)));
 if(d<r.x)r=vec2(d,1.0);
 float rag=max(abs(sEll(tp-vec3(0.05,0.05,0.0),vec3(0.24,0.12,0.18)))-0.015,tp.y-0.1);rag=max(rag,-0.12-tp.y+0.04*sin(atan(tp.x,tp.z)*7.0));if(rag<r.x)r=vec2(rag,3.0);
 if(tool>0.5&&tool<1.5){float hd=sTap(p,J[33],J[34],0.03,0.03);if(hd<r.x)r=vec2(hd,4.0);vec3 tip=J[34]+(J[35]-J[34])*1.35;float b=sOBox(p,J[34],tip,J[36],vec2(0.06,0.012))-0.004;if(b<r.x)r=vec2(b,5.0);
  float gd=sOBox(p,J[34]-(J[35]-J[34])*0.03,J[34]+(J[35]-J[34])*0.03,J[36],vec2(0.14,0.03));if(gd<r.x)r=vec2(gd,5.0);}
 if(tool>1.5&&tool<2.5){float hh=sTap(p,J[33],J[34],0.04,0.035);if(hh<r.x)r=vec2(hh,4.0);
  vec3 hd=J[34];vec3 bu=normalize(J[34]-J[33]);float b=sTap(p,hd-J[36]*0.06,hd+J[36]*0.44-bu*0.06,0.07,0.012);b=min(b,sTap(p,hd+J[36]*0.02,hd-J[36]*0.32-bu*0.05,0.065,0.014));b=min(b,sEll(p-hd,vec3(0.085)));if(b<r.x)r=vec2(b,5.0);}
 for(int i=0;i<6;i++){if(deb[i].w>0.0){float s=length(p-deb[i].xyz)-deb[i].w;if(s<r.x)r=vec2(s,7.0);}}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.1;vec3 hp=HR*(p-J[2]);
 if(m<1.5){c=lin(skin)*(0.75+0.35*fbm(p*9.0))*(0.9+0.15*fbm(p*25.0));
  if(length(hp)<0.5){float so=length(vec3(abs(hp.x),hp.y,hp.z)-vec3(0.14,0.0,0.27));if(so<0.1)c*=0.15;
   if(length(hp-vec3(0.14,0.0,0.26))<0.05)c=lin(vec3(1.0,0.45,0.1))*3.0;
   if(hp.y<-0.17&&hp.y>-0.31&&hp.z>0.12&&abs(hp.x)<0.18)c*=0.45+0.55*step(0.28,fract(hp.x*16.0));}}
 else if(m<3.5){c=lin(cloth)*(0.7+0.4*fbm(p*12.0));sp=0.02;}
 else if(m<4.5){c=lin(vec3(0.3,0.2,0.12))*(0.8+0.3*fbm(p*20.0));}
 else if(m<5.5){c=mix(lin(vec3(0.5,0.5,0.52)),lin(vec3(0.55,0.28,0.12)),smoothstep(0.4,0.7,fbm(p*14.0)))*(0.8+0.3*fbm(p*30.0));sp=0.4;}
 else c=lin(vec3(0.42,0.36,0.30))*(0.8+0.4*fbm(p*30.0));
 return vec4(c,sp);}
` });
KIT24.slime = () => ({ body: `
vec2 body(vec3 p){
 vec3 q=p-J[0];vec3 R=J[1];
 float d=sEll(q,R);
 for(int i=0;i<7;i++){float a=float(i)*0.8976+0.3;float lf=max(0.0,J[0].y-R.y*0.78);vec3 c=vec3(J[0].x+cos(a)*R.x*0.88,0.07+lf,J[0].z+sin(a)*R.z*0.88);d=smin(d,sEll(p-c,vec3(0.14,0.1,0.14)*(0.8+0.3*sin(float(i)*2.3))*(1.0-min(lf,0.3))),0.09);}
 d=smin(d,sEll(p-J[0]-vec3(0.12*R.x,R.y*0.82,-0.1),vec3(0.18,0.1,0.16)),0.1);
 d=max(d,-p.y);
 vec2 r=vec2(d,1.0);
 if(VAR.x>0.5){for(int i=0;i<3;i++){float a=float(i)*0.9-0.9;vec3 o=J[0]+vec3(sin(a)*R.x*0.5,R.y*0.8,cos(a)*R.z*0.2);vec3 tp2=o+vec3(sin(a)*0.15+0.05*sin(tm*2.0+float(i)),0.35,0.05);float st=sTap(p,o,tp2,0.05,0.035);if(st<r.x)r=vec2(smin(st,r.x,0.05),1.0);float eb=length(p-tp2)-0.08;if(eb<r.x)r=vec2(eb,8.0);}}
 vec3 sq=HR*(p-J[3]);float sk=smin(sEll(sq,vec3(0.12,0.11,0.11)),sEll(sq-vec3(0,-0.07,0.03),vec3(0.07,0.05,0.06)),0.03);if(sk<r.x)r=vec2(sk,8.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.9;
 if(m<1.5){vec3 lp=p-J[0];c=lin(skin)*(0.7+0.45*fbm(lp*4.0+tm*0.2));c=mix(c,lin(skin*1.5),smoothstep(0.55,0.75,fbm(lp*7.0+3.0))*0.5*step(0.0,n.y));
  vec3 hp=HR*(p-J[2]);vec3 hn=HR*n;float fz=smoothstep(0.1,0.35,hn.z);vec2 fu=vec2(hp.x/(1.7*J[1].x)+0.5,0.5-hp.y/(1.8*J[1].y));
  if(fz>0.0&&fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y));float a=tx.a*fz;c=mix(c,lin(tx.rgb),a);float glow=a*step(0.75,tx.r)*step(tx.b,0.45);c+=lin(tx.rgb)*glow*1.2;}}
 else {c=lin(vec3(0.8,0.78,0.66))*(0.75+0.3*fbm(p*20.0));sp=0.2;}
 return vec4(c,sp);}
` });
KIT24.bat = () => ({ body: `
vec2 body(vec3 p){
 vec3 b=HR*(p-J[0]);
 float d=sEll(b-vec3(0,-0.04,0),vec3(0.27,0.3,0.25));
 vec3 e=vec3(abs(b.x),b.y,b.z);
 d=smin(d,sTap(e,vec3(0.13,0.18,0.0),vec3(0.25,0.5,-0.03),0.1,0.012),0.04);
 d=smin(d,sTap(e,vec3(0.08,-0.26,0.0),vec3(0.09,-0.38,0.03),0.04,0.025),0.03);
 vec2 r=vec2(d,1.0);
 float fang=sTap(e,vec3(0.05,-0.07,0.22),vec3(0.05,-0.15,0.22),0.025,0.004);if(fang<r.x)r=vec2(fang,2.0);
 float fl=J[1].x,fo=J[1].y;
 for(int s=0;s<2;s++){float sg=s==0?1.0:-1.0;vec3 w=vec3(b.x*sg,b.y,b.z)-vec3(0.2,0.06,-0.03);
  float ca=cos(fl),sa=sin(fl);w=vec3(ca*w.x+sa*w.y,-sa*w.x+ca*w.y,w.z);w.x/=mix(1.0,0.4,fo);
  float wg=sEll(w-vec3(0.44,0.0,0.0),vec3(0.46,0.3,0.035));
  for(int k=0;k<3;k++){float cx=0.17+0.27*float(k);wg=max(wg,-(length(w.xy-vec2(cx,-0.36))-0.15));}
  float fb=min(sTap(w,vec3(0,0,0),vec3(0.86,0.14,0.0),0.03,0.012),sTap(w,vec3(0.3,0.05,0.0),vec3(0.5,-0.22,0.0),0.022,0.01));
  wg=min(wg,fb);if(wg<r.x)r=vec2(wg,3.0);}
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.08;
 if(m<1.5){vec3 b=HR*(p-J[0]);c=lin(skin)*(0.75+0.35*fbm(b*8.0));vec3 hn=HR*n;float fz=smoothstep(0.1,0.35,hn.z);vec2 fu=vec2(b.x/0.56+0.5,0.5-(b.y-0.02)/0.6);
  if(fz>0.0&&fu.x>0.0&&fu.x<1.0&&fu.y>0.0&&fu.y<1.0){vec4 tx=texture2D(face,vec2((fu.x+FIDX)/8.0,fu.y));float a=tx.a*fz;c=mix(c,lin(tx.rgb),a);c+=lin(tx.rgb)*a*step(0.75,tx.r)*step(tx.b,0.45)*1.4;}}
 else if(m<2.5){c=lin(vec3(0.95,0.92,0.85));sp=0.2;}
 else {c=lin(cloth)*(0.7+0.4*fbm(p*10.0));sp=0.05;}
 return vec4(c,sp);}
` });
KIT24.rat = () => ({ body: `
vec2 body(vec3 p){
 float d=sEll(p-J[0],vec3(0.31,0.26,0.5));
 d=smin(d,sEll(p-J[0]-vec3(0.0,0.06,-0.22),vec3(0.3,0.24,0.32)),0.1);
 vec3 h=HR*(p-J[1]);
 float hd=smin(sEll(h,vec3(0.19,0.17,0.21)),sTap(h,vec3(0,-0.02,0.05),vec3(0,-0.06,0.34),0.14,0.045),0.06);
 d=smin(d,hd,0.12);
 for(int i=0;i<4;i++){vec3 f=J[5+i];vec3 tp2=vec3(f.x*0.8,0.24,f.z*0.85);d=smin(d,sTap(p,tp2,f+vec3(0,0.03,0),0.075,0.04),0.05);}
 vec2 r=vec2(d,1.0);
 vec3 e=vec3(abs(h.x),h.y,h.z);
 float ea=sEll(e-vec3(0.13,0.17,-0.06),vec3(0.09,0.09,0.03));if(ea<r.x)r=vec2(ea,3.0);
 float tl=min(sTap(p,J[2],J[3],0.05,0.035),sTap(p,J[3],J[4],0.035,0.014));if(tl<r.x)r=vec2(tl,3.0);
 float ns=length(h-vec3(0,-0.055,0.36))-0.045;if(ns<r.x)r=vec2(ns,3.0);
 for(int i=0;i<4;i++){float fs=sEll(p-J[5+i]-vec3(0,0.02,0.04),vec3(0.06,0.03,0.08));if(fs<r.x)r=vec2(fs,3.0);}
 float ey=length(e-vec3(0.1,0.04,0.15))-0.04;if(ey<r.x)r=vec2(ey,6.0);
 return r;}
`, col: `
vec4 charCol(vec3 p,vec3 n,float m){vec3 c;float sp=0.06;
 if(m<1.5){vec3 lp=p-J[0];c=lin(skin)*(0.72+0.38*fbm(vec3(lp.x*14.0,lp.y*14.0,lp.z*5.0)));float st=step(0.55,fract(lp.z*4.0+0.2))*smoothstep(0.12,0.24,lp.y)*step(abs(lp.x),0.2);c*=1.0-0.38*st;}
 else if(m<3.5){c=lin(cloth)*(0.85+0.2*fbm(p*15.0));}
 else if(m<6.5){c=lin(vec3(0.9,0.15,0.1))*2.0;sp=0.6;}
 else c=lin(vec3(0.42,0.36,0.30));
 return vec4(c,sp);}
` });

// ---------- 種族ごとの動き（関節の置き方） ----------
function rigSp24(sp0, mode, t){
  const sp = kitOf24(sp0);
  if (sp === "goblin" || sp === "skeleton" || sp === "imp" || sp === "kobold" || sp === "orc" || sp === "golem") return rig24(mode, t);
  if (sp === "human") { const R = rig24(mode, t); if (R.tool === 1) R.tool = -1; return R; }
  if (sp === "chimera" || sp === "wolfrider") return rigSp24("wolf", mode, t);
  const J = Array.from({ length: 40 }, () => [0, -9, 0]), ph = t * Math.PI * 2; let HR = rotX(0);
  if (sp === "dragon") { const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3.2 : 1.6)), sw = Math.sin(ph / 2.4);
    J[0] = [0, (sl ? 0.4 : 0.75) + s * 0.015, 0]; J[1] = sl ? [0.35, 0.35, 0.75] : [sw * 0.08, 1.5 + s * 0.03, 0.62]; HR = sl ? m3mul(rotY(-0.5), rotX(0.3)) : m3mul(rotY(sw * 0.3), rotX(-0.1 + s * 0.05));
    J[2] = [0, J[0][1], -0.5]; J[3] = [sw * 0.3, sl ? 0.2 : 0.5, -1.0]; J[4] = sl ? [-0.6, 0.1, -0.6] : [sw * 0.6, 0.3, -1.45];
    J[5] = [-0.27, 0.0, sl ? 0.45 : 0.38]; J[6] = [0.27, 0.0, sl ? 0.45 : 0.38]; J[7] = [-0.3, 0.0, -0.32]; J[8] = [0.3, 0.0, -0.32]; J[9] = [sl ? -0.7 : 0.4 + 0.3 * Math.sin(ph / 1.1), 0, 0];
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "salamander") { const sl = mode === "sleep", sw = Math.sin(ph / (sl ? 3 : 1.4));
    J[0] = [0, 0.24, 0]; J[1] = [sw * 0.05, 0.27, 0.62]; HR = rotY(sw * 0.3); J[2] = [0, 0.24, -0.5]; J[3] = [sw * 0.3, 0.14, -0.95]; J[4] = [sw * 0.6, 0.07, -1.4];
    J[5] = [-0.42, 0.03, 0.32]; J[6] = [0.42, 0.03, 0.32]; J[7] = [-0.45, 0.03, -0.3]; J[8] = [0.45, 0.03, -0.3]; return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "mindlord") { const sl = mode === "sleep", bob = Math.sin(ph / 1.8) * 0.06; J[0] = [0, (sl ? 0.75 : 1.05) + bob, 0]; HR = m3mul(rotY(Math.sin(ph / 3) * 0.25), rotX(sl ? 0.25 : 0)); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "mimic") { const sl = mode === "sleep", ch = Math.max(0, Math.sin(ph / 0.8)); J[0] = [0, 0, 0]; J[1] = [sl ? 0 : 0.15 + ch * 0.75, 0, 0]; HR = rotY(Math.sin(ph / 3) * 0.1); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "eye") { const sl = mode === "sleep", bob = Math.sin(ph / 1.7) * 0.08; J[0] = [0, sl ? 0.5 : 1.05 + bob, 0]; HR = m3mul(rotY(Math.sin(ph / 2.6) * 0.5), rotX(Math.sin(ph / 3.3) * 0.2 - 0.15)); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "myconid") { const sl = mode === "sleep", sw = Math.sin(ph / 1.9);
    J[0] = [0, sl ? -0.08 : Math.abs(Math.sin(ph / 0.95)) * 0.04, 0]; J[2] = [-0.34, 0.25 + sw * 0.06, 0.08]; J[3] = [0.34, 0.25 - sw * 0.06, 0.08]; HR = m3mul(rotZ(sw * (sl ? 0.03 : 0.08)), rotX(sl ? 0.2 : 0)); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "wolf") { const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3.2 : 1.1)), wag = Math.sin(ph * 1.6);
    if (sl) { J[0] = [0, 0.3 + s * 0.01, 0]; J[1] = [0.15, 0.22, 0.6]; HR = m3mul(rotY(-0.4), rotX(0.3)); J[2] = [0, 0.3, -0.5]; J[3] = [-0.35, 0.15, -0.75]; J[4] = [-0.55, 0.1, -0.35];
      J[5] = [-0.18, 0.06, 0.62]; J[6] = [0.12, 0.06, 0.66]; J[7] = [-0.25, 0.06, -0.15]; J[8] = [0.25, 0.06, -0.2]; }
    else { J[0] = [0, 0.66 + s * 0.012, 0]; J[1] = [Math.sin(ph / 2.3) * 0.05, 0.86 + s * 0.02, 0.66]; HR = m3mul(rotY(Math.sin(ph / 2.3) * 0.35), rotX(-0.1)); J[2] = [0, 0.74, -0.52]; J[3] = [wag * 0.12, 0.62, -0.9]; J[4] = [wag * 0.28, 0.42, -1.2];
      J[5] = [-0.17, 0.04, 0.42]; J[6] = [0.17, 0.04, 0.42]; J[7] = [-0.18, 0.04, -0.38]; J[8] = [0.18, 0.04, -0.38]; }
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "spider") { const sl = mode === "sleep", s = Math.sin(ph / 1.4);
    J[0] = [0, (sl ? 0.32 : 0.55) + s * 0.02, -0.35]; J[1] = [0, (sl ? 0.25 : 0.45) + s * 0.015, 0.2]; J[2] = [sl ? 0 : t * 1.5, 0, 0]; return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "ghost") { const sl = mode === "sleep", bob = Math.sin(ph / 1.6) * 0.08, sw = Math.sin(ph / 2.3);
    J[0] = sl ? [0, 0.5, 0] : [0, 0.95 + bob, 0]; J[1] = [sw * 0.25, sl ? 0.15 : 0.35 + bob * 0.5, -0.3]; J[2] = [-0.55, (sl ? 0.35 : 0.85) + Math.sin(ph / 0.9) * 0.08, 0.1]; J[3] = [0.55, (sl ? 0.35 : 0.85) - Math.sin(ph / 0.9) * 0.08, 0.1];
    HR = m3mul(rotY(sw * 0.2), rotZ(sw * 0.08)); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "slime") { const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3 : 1.3)), hop = mode === "hop" ? Math.max(0, Math.sin(ph / 0.9)) : 0;
    const rx = (sl ? 0.62 : 0.55) * (1 + 0.06 * s), ry = (sl ? 0.3 : 0.44) * (1 - 0.08 * s) * (1 + hop * 0.15), rz = (sl ? 0.56 : 0.5) * (1 + 0.06 * s);
    J[0] = [0, ry * 0.78 + hop * 0.3, 0]; J[1] = [rx, ry, rz]; J[2] = [0, ry * 0.78 + hop * 0.3, rz * 0.6]; J[3] = [-0.26 * rx, 0.2, rz * 0.82];
    HR = rotY(Math.sin(ph / 4) * 0.15); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "bat") { const sl = mode === "sleep", bob = Math.sin(ph / 1.1) * 0.08;
    J[0] = sl ? [0, 0.4, 0] : [0, 1.05 + bob, 0]; J[1] = sl ? [-0.95, 1, 0] : [0.15 + 0.75 * Math.sin(ph * 2.4), 0, 0];
    HR = sl ? m3mul(rotX(0.25), rotZ(0.1)) : m3mul(rotY(Math.sin(ph / 3) * 0.3), rotX(-0.1 + bob)); return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
  if (sp === "rat") { const sl = mode === "sleep", s = Math.sin(ph / (sl ? 3.2 : 0.7));
    if (sl) { J[0] = [0, 0.22 + s * 0.008, 0]; J[1] = [0.32, 0.2, 0.38]; HR = m3mul(rotY(-0.9), rotX(0.35)); J[2] = [0.05, 0.12, -0.45]; J[3] = [-0.45, 0.06, -0.15]; J[4] = [-0.35, 0.05, 0.4]; }
    else { J[0] = [0, 0.3 + s * 0.01, 0]; J[1] = [Math.sin(ph / 1.7) * 0.06, 0.34 + Math.max(0, s) * 0.04, 0.55]; HR = m3mul(rotY(Math.sin(ph / 1.7) * 0.4), rotX(-0.1 + s * 0.08));
      J[2] = [0, 0.26, -0.48]; J[3] = [0.25 * Math.sin(ph / 2.2), 0.1, -0.95]; J[4] = [0.5 * Math.sin(ph / 2.2 - 0.8), 0.04, -1.35]; }
    const fy = sl ? 0.05 : 0.04; J[5] = [-0.2, fy, 0.3]; J[6] = [0.2, fy, 0.3]; J[7] = [-0.22, fy, -0.28]; J[8] = [0.22, fy, -0.28];
    return { J, HR, TR: rotX(0), tool: 0, deb: [] }; }
}
// ---------- 顔の絵（スライム・コウモリ） ----------
FACE24.slime = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  ".......gggg.........gggg........", "......gHRRRg.......gRRHRg.......", "......gRRrrg.......grrRRg.......", "......gRrKKg.......gKKrRg.......",
  ".......gggg.........gggg........", "................................", "................................", "......KKKKKKKKKKKKKKKKKKK.......",
  "......KWKWKWKWKWKWKWKWKWK.......", "......KDDDDDDDDDDDDDDDDDK.......", "......KDDDDDDDDDDDDDDDDDK.......", "......KWKWKWKWKWKWKWKWKWK.......",
  ".......KKKKKKKKKKKKKKKKK........", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { g: [120, 190, 110], H: [255, 210, 140], R: [215, 45, 35], r: [150, 25, 25], K: [12, 28, 16], W: [236, 240, 220], D: [24, 50, 30] } };
FACE24.bat = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "........KK..........KK..........", "........KRRK......KRRK..........", "........KRRRK....KRRRK..........", "..........KK......KK............",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [30, 10, 30], R: [235, 50, 50] } };
function faceAtlas24(gl){ const cv = document.createElement("canvas"); cv.width = 256; cv.height = 32; const x = cv.getContext("2d"), d = x.createImageData(256, 32);
  ["goblin", "slime", "bat", "ghost", "imp", "myconid", "orc", "human"].forEach((sp, i) => { const F = FACE24[sp]; F.rows.forEach((r, y) => [...r].forEach((ch, k) => { const c = F.pal[ch]; if (!c) return; const j = (y * 256 + i * 32 + k) * 4; d.data[j] = c[0]; d.data[j + 1] = c[1]; d.data[j + 2] = c[2]; d.data[j + 3] = 255; })); });
  x.putImageData(d, 0, 0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); return t; }

// ---------- 部屋ごとの物 ----------
const W24 = [6.6, 6.0];
const ROOMS24 = {
 train: { props: `
 {vec3 q=p-vec3(2.54,0.0,-4.43);float a=sTap(q,vec3(0,0,0),vec3(0,1.25,0),0.05,0.045);float bx=sTap(q,vec3(-0.38,0.95,0),vec3(0.38,0.95,0),0.04,0.04);
  float bs=sTap(q,vec3(-0.25,0.0,0),vec3(0.25,0.0,0),0.07,0.07);float wd=min(a,min(bx,bs));if(wd<r.x)r=vec2(wd,12.0);
  float st=smin(sEll(q-vec3(0,0.78,0.02),vec3(0.22,0.3,0.18)),sEll(q-vec3(0,1.22,0.02),vec3(0.14,0.14,0.13)),0.05);if(st<r.x)r=vec2(st,13.0);}
 for(int i=0;i<3;i++){vec3 c=i==0?vec3(7.07,0.2,-3.42):i==1?vec3(6.0,0.15,-4.43):vec3(7.34,0.5,-3.92);float b=sEll(p-c,vec3(0.28,0.22,0.25)-float(i)*0.03)+(vnoise(p*8.0)-0.5)*0.05;if(b<r.x)r=vec2(b,16.0);}
 for(int i=0;i<12;i++){float a=float(i)*0.5236;vec3 c=vec3(cos(a)*1.75,0.03,0.05+sin(a)*1.2);float b=sEll(p-c,vec3(0.09,0.06,0.08));if(b<r.x)r=vec2(b,16.0);}
 FIREPIT(0.0,-2.45)
 CRATES`, lights: `LIGHT(0.0,0.75,-2.45,1.0,0.55,0.22,4.2) LANTERNL`, keepDummy: true },
 mine: { props: `
 for(int i=0;i<3;i++){vec3 c=i==0?vec3(-4.7,0.0,-3.2):i==1?vec3(4.2,0.0,-3.9):vec3(6.3,0.0,0.6);vec3 q=p-c;
  float k=smin(sEll(q-vec3(0,0.35,0),vec3(0.75,0.6,0.6)),sEll(q-vec3(0.45,0.2,0.2),vec3(0.45,0.38,0.45)),0.15);k=smin(k,sEll(q-vec3(-0.4,0.15,0.25),vec3(0.38,0.3,0.36)),0.12);
  k+=(vnoise(q*7.0)-0.5)*0.06;if(k<r.x)r=vec2(k*0.9,24.0);}
 {float rl=min(sBox(p-vec3(-0.34,0.05,-2.0),vec3(0.035,0.04,4.2)),sBox(p-vec3(0.34,0.05,-2.0),vec3(0.035,0.04,4.2)));if(rl<r.x)r=vec2(rl,18.0);
  float zz=p.z+2.0;float sl=max(sBox(vec3(p.x,p.y-0.025,mod(zz+0.3,0.6)-0.3),vec3(0.5,0.025,0.09)),abs(zz)-4.2);if(sl<r.x)r=vec2(sl,12.0);}
 {vec3 q=p-vec3(0.0,0.0,-0.4);float cb=sBox(q-vec3(0,0.5,0),vec3(0.42,0.27,0.6))-0.03;cb=max(cb,-sBox(q-vec3(0,0.62,0),vec3(0.36,0.27,0.54)));if(cb<r.x)r=vec2(cb,18.0);
  float wh=1e3;for(int i=0;i<4;i++){vec3 c=vec3(i<2?-0.44:0.44,0.17,i==0||i==2?-0.38:0.38);vec3 w=q-c;wh=min(wh,max(length(w.yz)-0.15,abs(w.x)-0.04));}if(wh<r.x)r=vec2(wh,18.0);
  float ore=sEll(q-vec3(0,0.72,0),vec3(0.36,0.14,0.52))+(vnoise(q*11.0)-0.5)*0.08;if(ore<r.x)r=vec2(ore,24.0);}
 for(int i=0;i<6;i++){float fi=float(i);vec3 c=vec3(1.3+sin(fi*2.1)*0.35,0.08,0.7+cos(fi*1.7)*0.3);float s=sEll(p-c,vec3(0.15,0.11,0.13))+(vnoise(p*12.0)-0.5)*0.03;if(s<r.x)r=vec2(s,24.0);}
 for(int i=0;i<2;i++){vec3 q=p-vec3(-2.4+float(i)*0.3,0.0,-4.9);float h=sTap(q,vec3(0,0.05,0),vec3(0.1,1.0,0.12),0.03,0.028);if(h<r.x)r=vec2(h,12.0);float hd=sTap(q,vec3(-0.15,0.98,0.12),vec3(0.38,1.0,0.12),0.05,0.012);if(hd<r.x)r=vec2(hd,18.0);}
 {vec3 q=p-vec3(-1.2,0.0,0.9);float po=sTap(q,vec3(0,0,0),vec3(0,1.5,0),0.06,0.05);po=min(po,sTap(q,vec3(0,1.45,0),vec3(0.35,1.45,0),0.035,0.03));if(po<r.x)r=vec2(po,12.0);
  float ln=sEll(q-vec3(0.35,1.22,0),vec3(0.085,0.11,0.085));if(ln<r.x)r=vec2(ln,17.0);float fr=max(max(abs(length((q-vec3(0.35,1.22,0)).xz)-0.095)-0.012,abs(q.y-1.22)-0.13),0.095-abs(q.y-1.22));if(fr<r.x)r=vec2(fr,18.0);}
 CRATES`, lights: `LIGHT(-0.85,1.22,0.9,1.0,0.66,0.32,3.0) LANTERNL`, keepDummy: false },
 sleep: { props: `
 for(int i=0;i<5;i++){vec3 c=i==0?vec3(-4.6,0.0,-2.3):i==1?vec3(-1.9,0.0,-3.5):i==2?vec3(2.4,0.0,-3.4):i==3?vec3(4.9,0.0,-1.3):vec3(-5.0,0.0,1.6);vec3 q=p-c;float an=(float(i)-2.0)*0.22;q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz;
  float fr=min(sTap(q,vec3(-1.05,0.13,-0.68),vec3(1.05,0.13,-0.68),0.09,0.09),sTap(q,vec3(-1.05,0.13,0.68),vec3(1.05,0.13,0.68),0.09,0.09));fr=min(fr,sTap(q,vec3(-1.08,0.0,-0.72),vec3(-1.08,0.62,-0.72),0.08,0.07));fr=min(fr,sTap(q,vec3(-1.08,0.0,0.72),vec3(-1.08,0.62,0.72),0.08,0.07));fr=min(fr,sTap(q,vec3(-1.08,0.5,-0.72),vec3(-1.08,0.5,0.72),0.07,0.07));fr=min(fr,sTap(q,vec3(1.05,0.0,-0.68),vec3(1.05,0.24,-0.68),0.07,0.06));fr=min(fr,sTap(q,vec3(1.05,0.0,0.68),vec3(1.05,0.24,0.68),0.07,0.06));fr+=(vnoise(q*vec3(14.0,4.0,4.0))-0.5)*0.02;if(fr<r.x)r=vec2(fr,12.0);float b=sRBox(q-vec3(0,0.26,0),vec3(0.98,0.12,0.6),0.12)+(vnoise(q*11.0)-0.5)*0.06+(vnoise(q*vec3(30.0,8.0,30.0))-0.5)*0.035;if(b<r.x)r=vec2(b,13.0);
  float bl=sRBox(q-vec3(0.3,0.31,0.0),vec3(0.66,0.11,0.66),0.07)+0.03*sin(q.x*7.0+q.z*2.0)*smoothstep(0.3,0.65,abs(q.z))+(vnoise(q*6.0)-0.5)*0.025;bl=max(bl,0.16-q.y);if(i!=4&&bl<r.x)r=vec2(bl,27.0);float fo=sRBox(q-vec3(-0.34,0.43,0.0),vec3(0.08,0.035,0.62),0.03);if(i!=4&&fo<r.x)r=vec2(fo,27.0);float pl=sEll(q-vec3(-0.72,0.44,0.0),vec3(0.22,0.1,0.38))+0.025*smoothstep(0.0,0.2,0.2-length(q.yz-vec2(0.52,0.0)));if(pl<r.x)r=vec2(pl,15.0);}
 FIREPIT(0.0,-0.9)
 {vec3 q=p-vec3(0.0,0.0,-0.9);float cl=abs(length(q-vec3(0,0.75,0))-0.34)-0.03;cl=max(cl,q.y-0.82);if(cl<r.x)r=vec2(cl,12.0);
  float sp=sEll(q-vec3(0,0.78,0),vec3(0.3,0.02,0.3));if(sp<r.x)r=vec2(sp,22.0);
  for(int i=0;i<3;i++){float a=float(i)*2.094+0.5;vec3 e=vec3(cos(a)*0.62,0.0,sin(a)*0.62);float lg=sTap(q,e,vec3(0,1.45,0),0.03,0.025);if(lg<r.x)r=vec2(lg,12.0);}
  float ch=sTap(q,vec3(0,1.45,0),vec3(0,1.1,0),0.012,0.012);if(ch<r.x)r=vec2(ch,18.0);}
 CRATES`, lights: `LIGHT(0.0,0.6,-0.9,1.0,0.55,0.22,3.6) LANTERNL`, keepDummy: false }
};
const FIREPIT24 = (x, z) => ` {vec3 q=p-vec3(${x},0.0,${z});for(int i=0;i<9;i++){float a=float(i)*0.698;float b=sEll(q-vec3(cos(a)*0.5,0.07,sin(a)*0.42),vec3(0.13,0.09,0.11))+(vnoise(q*10.0)-0.5)*0.03;if(b<r.x)r=vec2(b,10.0);}
  for(int i=0;i<3;i++){float a=float(i)*1.05+0.3;vec3 d=vec3(cos(a),0.0,sin(a))*0.3;float l=sTap(q,vec3(0,0.07,0)-d,vec3(0,0.13,0)+d,0.05,0.045);if(l<r.x)r=vec2(l,12.0);}
  float co=sEll(q-vec3(0,0.06,0),vec3(0.3,0.05,0.26));if(co<r.x)r=vec2(co,19.0);
  for(int i=0;i<3;i++){float fi=float(i);vec3 o=vec3(sin(fi*2.1)*0.1,0.08,cos(fi*2.1)*0.08);float fh=0.42+0.1*sin(tm*13.0+fi*2.0)-fi*0.07;
   float fla=sTap(q,o,o+vec3(0.05*sin(tm*9.0+fi),fh,0.0),0.15-fi*0.025,0.0);if(fla<r.x)r=vec2(fla,17.0);}
  for(int i=0;i<6;i++){float fi=float(i);float k=fract(tm*0.4+fi*0.19);vec3 e=vec3(sin(fi*2.7+tm)*0.25*k,0.4+k*1.6,cos(fi*1.9+tm*0.7)*0.2*k);float s2=length(q-e)-0.025*(1.0-k*0.6);if(s2<r.x)r=vec2(s2,17.0);}}`;
const CRATES24 = ` for(int i=0;i<4;i++){vec3 c=i==0?vec3(-2.15,0.26,-4.1):i==1?vec3(-1.36,0.22,-4.3):i==2?vec3(-1.8,0.72,-4.17):vec3(-3.2,0.24,3.55);vec3 h=i==1?vec3(0.22):i==2?vec3(0.2):vec3(0.26,0.24,0.24);
  float b=sBox(p-c,h)-0.015;if(b<r.x)r=vec2(b,22.0);}
 for(int i=0;i<3;i++){vec3 c=i==0?vec3(4.3,0.0,-4.17):i==1?vec3(5.03,0.0,-3.82):vec3(3.6,0.0,-4.45);vec3 q=p-c;float rr=0.24+0.035*sin(clamp(q.y/0.62,0.0,1.0)*3.1416);
  float b=max(length(q.xz)-rr,abs(q.y-0.31)-0.31)-0.01;if(b<r.x)r=vec2(b,23.0);}
 {vec3 q=p-vec3(-3.2,0.5,3.55);float l=sEll(q-vec3(0,0.13,0),vec3(0.085,0.11,0.085));if(l<r.x)r=vec2(l,17.0);float fr=max(max(abs(length(q.xz)-0.085)-0.012,abs(q.y-0.13)-0.13),0.095-abs(q.y-0.13));if(fr<r.x)r=vec2(fr,18.0);}`;
const LIGHT24 = (x, y, z, r, g, b, pw) => `{vec3 dl=vec3(${x},${y},${z})-p;float dd=length(dl);float fk=0.82+0.18*sin(tm*11.0+${x})*sin(tm*6.1);lig+=vec3(${r},${g},${b})*${pw}*fk*clamp(dot(n,dl/dd)*0.85+0.15,0.0,1.0)/(1.0+dd*dd*0.5)*mix(0.5,1.0,occ);}`;

// ---------- 組み立て ----------
function caveFS24(room, sps){
  const P = ROOM_PARTS24, R = ROOMS24[room], N = sps.length;
  const sfx = (s, k) => { const S = SLOTS24[k]; let o = s.replace(/\bEVO\b/g, `EV[${k}]`).replace(/\bskin\b/g, `SKIN[${k}]`).replace(/\bcloth\b/g, `CLOTH[${k}]`).replace(/\bFIDX\b/g, `FI[${k}]`).replace(/\bVAR\b/g, `VAR[${k}]`).replace(/\bACC\b/g, `ACC[${k}]`);
    if (!k) return o; return o.replace(/\bJ\[/g, "J" + S + "[").replace(/\bHR\b/g, "HR" + S).replace(/\bTR\b/g, "TR" + S).replace(/\btool\b/g, "tool" + S).replace(/\bdeb\[/g, "deb" + S + "[")
      .replace(/vec2 body\(/g, "vec2 body" + S + "(").replace(/\bbodyR\(/g, "bodyR" + S + "(").replace(/\bsHand\(/g, "sHand" + S + "(").replace(/vec4 charCol\(/g, "vec4 charCol" + S + "("); };
  let uni = `uniform float CS;uniform float SCL[${N}];uniform vec4 VAR[${N}];uniform vec3 ACC[${N}];uniform vec3 OC[${N}];uniform float RC[${N}];uniform float LIE[${N}];uniform vec3 SKIN[${N}];uniform vec3 CLOTH[${N}];uniform float FI[${N}];uniform float EV[${N}];uniform float tm;uniform float idm;\n`;
  for (let k = 1; k < N; k++) { const S = SLOTS24[k]; uni += `uniform vec3 J${S}[40];uniform mat3 HR${S};uniform mat3 TR${S};uniform vec4 deb${S}[6];uniform float tool${S};\n`; }
  let bodies = "", mats = ""; const commons = new Set();
  for (let k = 0; k < N; k++) { const kit = kitOf24(sps[k]), K = KIT24[kit](); if (K.common) commons.add(K.common); const ea = typeof EVOADD25 === "function" ? EVOADD25(kit, sps[k]) : ""; bodies += sfx(ea ? addBody24(K.body, ea) : K.body, k); mats += sfx(ea ? EVOMATADD25(K.col) : K.col, k); }
  bodies = [...commons].join("") + bodies;
  let sc = P.scene;
  const cut = (a, b) => { const i = sc.indexOf(a), j = sc.indexOf(b, i); if (i < 0 || j < 0) throw new Error("cave24 cut " + a); sc = sc.slice(0, i) + sc.slice(j); };
  const rep = (a, b) => { if (!sc.includes(a)) throw new Error("cave24 rep: " + a); sc = sc.split(a).join(b); };
  cut(" // 寝わら", " // 掘る岩"); cut(" // 掘る岩", " // かがり火");
  if (R.noBeam) cut(" // 坑道の木の支え", " // 訓練台（わら人形）");
  // 壁を走る鉱石の層（R.seam=[中心x, 壁のz, 半分の幅]）：壁の色だけを変えるので、壁に埋まって見える
  if (R.seam) { const [sx0, sz0, sw0] = R.seam.map(v => (+v).toFixed(2));
    rep("   c=mix(rk,gd,fl2);\n", `   c=mix(rk,gd,fl2);
   {float sx=(p.x-(${sx0}))/${sw0};float wall=(1.0-fl2)*step(p.z,${sz0}+2.6)*step(0.12,p.y);
    float band=abs(p.y-1.7-0.55*sin(p.x*0.75+0.6)-0.35*sx)-(1.25+0.45*vnoise(p*1.3))*(1.0-sx*sx*sx*sx);
    if(wall>0.5&&abs(sx)<1.0&&band<0.0){vec3 oc=lin(vec3(0.25,0.21,0.2))*(0.55+0.6*fbm(p*6.0));float gold=smoothstep(0.56,0.64,fbm(p*6.0+3.0));oc=mix(oc,lin(vec3(1.0,0.72,0.3)),gold);
     float bl=smoothstep(0.58,0.66,fbm(p*3.2+9.0));float fc=step(0.5,hash(floor(p*7.0)));oc=mix(oc,lin(vec3(0.3,0.75,1.0))*(0.7+0.6*fc),bl);emi=max(emi,bl*(0.55+0.5*fc));sp=0.5+gold;c=oc;}
    else if(wall>0.5&&abs(sx)<1.15){c=mix(c,lin(vec3(0.15,0.12,0.11)),(1.0-smoothstep(0.0,0.3,band))*0.7);}}
`); }
  if (!R.keepDummy) cut(" // 訓練台（わら人形）", " // 武器立て");
  if (room === "sleep" || R.noRack) cut(" // 武器立て", " // かがり火");
  const props = R.props.replace(/FIREPIT\(([-\d.]+),([-\d.]+)\)/g, (m, x, z) => FIREPIT24(x, z)).replace("CRATES", CRATES24);
  rep(" // かがり火", " //PROPS\n" + props + "\n // かがり火");
  rep("float v=smoothstep(0.68,0.72,fbm(p*5.0+9.0));c=mix(c,lin(vec3(0.35,0.75,0.95)),v*0.8);emi=v*0.4;sp=0.3;", "sp=0.1;");
  // 子
  let scene = "vec3 scene(vec3 p){\n vec2 r=room(p);vec3 o=vec3(r,0.0);vec3 q;float bb;\n";
  for (let k = 0; k < N; k++) { const B = SPBOUND24[kitOf24(sps[k])]; scene += ` q=toC(p,OC[${k}],RC[${k}])/(CS*SCL[${k}]);if(LIE[${k}]>0.5)q=vec3(0.45-q.y,q.x,q.z);bb=(length(q-vec3(0,${B[0].toFixed(2)},0))-${B[1].toFixed(2)})*CS*SCL[${k}];if(bb<0.3){vec2 b=body${SLOTS24[k]}(q);b.x*=CS*SCL[${k}];if(b.x<o.x)o=vec3(b,${k + 1}.0);}else if(bb<o.x)o=vec3(bb,0.0,-1.0);\n`; }
  scene += " return o;}\n";
  sc = sc.slice(0, sc.indexOf("vec3 scene(vec3 p){")) + scene + sc.slice(sc.indexOf("float mapd(vec3 p)"));
  let shade = "  if(ob>0.5){vec4 cc;vec3 q;vec3 nl;\n";
  for (let k = 0; k < N; k++) shade += `   ${k ? "else " : ""}if(ob<${k + 1}.5){q=toC(p,OC[${k}],RC[${k}])/(CS*SCL[${k}]);nl=frC(n,RC[${k}]);if(LIE[${k}]>0.5){q=vec3(0.45-q.y,q.x,q.z);nl=vec3(-nl.y,nl.x,nl.z);}cc=charCol${SLOTS24[k]}(q,nl,m);}\n`;
  shade += "   c=cc.rgb;sp=cc.a;}\n";
  const a0 = sc.indexOf("  if(ob>0.5){float rr="), a1 = sc.indexOf("\n", a0) + 1; sc = sc.slice(0, a0) + shade + sc.slice(a1);
  sc = sc.replace("vec3 lin(vec3 c){return pow(c,vec3(2.2));}", "vec3 lin(vec3 c){return pow(c,vec3(2.2));}" + mats);
  // 鉱石（24）とスープ（25）の色
  rep("  else if(m<12.5){", `  else if(m>23.5&&m<24.5){c=lin(vec3(0.42,0.39,0.37))*(0.7+0.5*fbm(p*7.0));float v=smoothstep(0.66,0.7,fbm(p*4.0+9.0));float gv=smoothstep(0.7,0.74,fbm(p*5.0+2.0));c=mix(c,lin(vec3(0.35,0.75,0.95)),v*0.85);c=mix(c,lin(vec3(1.0,0.8,0.3)),gv*0.85);emi=(v+gv)*0.35;sp=0.3;}
  else if(m>25.5&&m<26.5){c=lin(vec3(0.02,0.018,0.025));sp=0.0;}
  else if(m>26.5&&m<27.5){c=lin(vec3(0.52,0.06,0.08))*(0.65+0.4*fbm(p*vec3(14.0,3.0,14.0)));sp=0.12;}
  else if(m>27.5&&m<28.5){c=lin(vec3(0.95,0.7,0.25))*(0.75+0.3*fbm(p*20.0));sp=0.9;}
  else if(m>28.5&&m<29.5){emi=1.0;float hh=clamp(fract(p.y*2.2+0.1)*1.2,0.0,1.0);c=mix(lin(vec3(0.85,0.5,1.0)),lin(vec3(0.42,0.08,0.8)),hh)*0.62;}
  else if(m>30.5&&m<33.5){vec3 cc=m<31.5?vec3(0.8,0.48,0.98):m<32.5?vec3(0.42,0.92,0.58):vec3(0.45,0.85,1.0);float fa=dot(n,normalize(vec3(-0.45,0.75,0.5)));c=lin(cc)*(0.55+0.6*smoothstep(-0.3,0.7,fa))+lin(vec3(1.0))*smoothstep(0.82,0.95,fa)*0.6;emi=0.32;sp=1.4;}
  else if(m>29.5&&m<30.5){c=lin(vec3(0.2,0.19,0.22))*(0.7+0.45*fbm(p*6.0));float v=smoothstep(0.4,0.43,abs(fract(p.x*0.9+0.5*floor(p.z*0.9))-0.5));c*=0.75+0.25*v;sp=0.35;}
  else if(m>24.5&&m<25.5){c=lin(vec3(0.45,0.7,0.25))*(0.7+0.5*vnoise(p*12.0+tm));emi=0.3;sp=0.6;}
  else if(m>21.5&&m<22.5){float pl=smoothstep(0.0,0.05,abs(fract(p.y*4.0)-0.5)-0.42);c=lin(vec3(0.5,0.34,0.18))*(0.7+0.35*fbm(p*vec3(20.0,3.0,20.0)))*(1.0-0.5*pl);sp=0.04;}
  else if(m>22.5&&m<23.5){float bd=step(0.42,abs(fract(p.y*3.2+0.15)-0.5));c=mix(lin(vec3(0.44,0.28,0.14))*(0.7+0.35*fbm(p*vec3(30.0,3.0,30.0))),lin(vec3(0.25,0.24,0.26)),bd);sp=0.1+bd*0.4;}
  else if(m<12.5){`);
  rep("   vec3 V=-rd;float rim", R.lights.replace(/LIGHT\(([^)]*)\)/g, (m, a) => LIGHT24(...a.split(","))).replace("LANTERNL", LIGHT24(-3.2, 0.75, 3.55, 1.0, 0.7, 0.35, 1.6)) + "\n   vec3 V=-rd;float rim");
  // 広げる（train24と同じ）
  const WX = W24[0], WZ = W24[1], f = v => (+v).toFixed(3), PX = x => f(x * WX * 0.96), PZ = z => f(z * WZ * 0.96), V = (x, y, z) => `vec3(${PX(x)},${f(y)},${PZ(z)})`;
  rep("vec2 room(vec3 p){\n", `vec2 room(vec3 p){\n vec3 P0=p;p=vec3(p.x/${f(WX)},p.y,p.z/${f(WZ)});\n`);
  { const marks = [" // 訓練台（わら人形）", " // 武器立て", " //PROPS"]; const i = Math.min(...marks.map(m => sc.indexOf(m)).filter(i => i >= 0)); sc = sc.slice(0, i) + " p=P0;\n" + sc.slice(i); }
  rep("caveIn(p.xz)>0.05", `caveIn(p.xz/vec2(${f(WX)},${f(WZ)}))>0.05`);
  rep("length(p.xz*vec2(0.8,1.1))-2.6", `length(p.xz/vec2(${f(WX)},${f(WZ)})*vec2(0.8,1.1))-2.6`);
  rep("smoothstep(-1.9,-3.4,p.z)", `smoothstep(${f(-1.9 * WZ)},${f(-3.4 * WZ)},p.z)`);
  rep("vec3(-2.45,1.1,0.85)", V(-2.45, 1.1, 0.85)); rep("vec3(2.55,1.1,-0.05)", V(2.55, 1.1, -0.05)); rep("vec3(-0.66,1.25,-1.5)", `vec3(${f(-0.66 * WX)},1.25,${f(-1.5 * WZ)})`);
  rep("vec3(2.55,0.45,0.95)", V(2.55, 0.45, 0.95)); rep("vec3(0.0,0.9,-3.6)", `vec3(0.0,0.9,${f(-3.6 * WZ)})`); rep("vec3(-2.45,1.05,0.85)", V(-2.45, 1.05, 0.85));
  rep("i==0?vec3(-2.45,0.0,0.85):vec3(2.55,0.0,-0.05)", `i==0?${V(-2.45, 0, 0.85)}:${V(2.55, 0, -0.05)}`);
  rep("i<4?vec3(-2.45,1.0,0.85):vec3(2.55,1.0,-0.05)", `i<4?${V(-2.45, 1, 0.85)}:${V(2.55, 1, -0.05)}`);
  rep("vec3(2.8,0.0,0.95)", V(2.8, 0, 0.95)); rep("vec3(-1.95,0.0,1.75)", V(-1.95, 0, 1.75)); rep("vec3(-1.95,0.12,1.75)", V(-1.95, 0.12, 1.75));
  if (room !== "sleep" && !R.noRack) rep("vec3(-1.35,0.0,-1.65)", V(-1.35, 0, -1.65));
  if (R.keepDummy) rep("vec3(-2.05,0.0,-1.1)", V(-2.05, 0, 0.55));
  rep("mix(2.1,0.18,", "mix(2.9,0.25,"); rep("/(1.0+dd*dd*1.1)", "/(1.0+dd*dd*0.12)"); rep("vec3(0.08,0.07,0.09),n.y", "vec3(0.15,0.13,0.15),n.y");
  return P.head.replace("uniform float clr;", "uniform float clr;" + uni) + bodies + sc;
}
// 掘る位置に合わせて立たせる：岩の点 ore に、向き r で振り下ろしが当たる立ち位置
function placeMine24(ore, r){ const R = rig24("mine", 0.84), s = R.strike, c = Math.cos(r), sn = Math.sin(r); return [ore[0] - (c * s[0] + sn * s[2]), 0, ore[2] - (-sn * s[0] + c * s[2])]; }
// 静止画・確認用の描画（CH: [{sp,mode,t,o,r,lie}]）
async function caveDraw24(cv, room, CH, tm, cam, idm = 0){
  const key = room + ":" + CH.map(c => kitOf24(c.sp)).join(","); let S = cv.__cave && cv.__cave[key]; const gl = cv.__gl || (cv.__gl = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false }));
  if (!S) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, SDF_VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, caveFS24(room, CH.map(c => c.sp)))); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    S = { p, b, U: n => gl.getUniformLocation(p, n), tex: faceAtlas24(gl) }; (cv.__cave = cv.__cave || {})[key] = S; }
  const U = S.U; gl.useProgram(S.p); gl.viewport(0, 0, cv.width, cv.height); gl.bindBuffer(gl.ARRAY_BUFFER, S.b); const al = gl.getAttribLocation(S.p, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const fw = V3.n(V3.s(cam.tg, cam.e)), rt = V3.n(V3.x(fw, [0, 1, 0])), up = V3.x(rt, fw);
  gl.uniform2f(U("res"), cv.width, cv.height); gl.uniform3fv(U("cam"), cam.e); gl.uniformMatrix3fv(U("camM"), false, new Float32Array([...rt, ...up, ...fw])); gl.uniform1f(U("fl"), cam.fl);
  CH.forEach((c, k) => { const R = rigSp24(c.sp, c.mode, c.t), s2 = SLOTS24[k]; gl.uniform3fv(U("J" + s2), new Float32Array(R.J.flat())); gl.uniformMatrix3fv(U("HR" + s2), false, new Float32Array(R.HR)); gl.uniformMatrix3fv(U("TR" + s2), false, new Float32Array(R.TR)); gl.uniform1f(U("tool" + s2), R.tool);
    const f = new Float32Array(24); (R.deb || []).forEach((d, i) => f.set(d, i * 4)); gl.uniform4fv(U("deb" + s2), f); });
  gl.uniform3fv(U("OC"), new Float32Array(CH.flatMap(c => c.o))); gl.uniform1fv(U("RC"), new Float32Array(CH.map(c => c.r))); gl.uniform1fv(U("LIE"), new Float32Array(CH.map(c => c.lie ? 1 : 0)));
  gl.uniform3fv(U("SKIN"), new Float32Array(CH.flatMap(c => spCol24(c.sp)[0]))); gl.uniform3fv(U("CLOTH"), new Float32Array(CH.flatMap(c => spCol24(c.sp)[1]))); gl.uniform1fv(U("FI"), new Float32Array(CH.map(c => FACEIDX24[kitOf24(c.sp)] ?? -1)));
  gl.uniform1f(U("tm"), tm); gl.uniform1f(U("idm"), idm); gl.uniform1f(U("CS"), 1.0); gl.uniform1fv(U("EV"), new Float32Array(CH.map(c => c.evo || 0))); gl.uniform1fv(U("SCL"), new Float32Array(CH.map(c => spScl24(c.sp)))); gl.uniform4fv(U("VAR"), new Float32Array(CH.flatMap(c => spVar24(c.sp)[0]))); gl.uniform3fv(U("ACC"), new Float32Array(CH.flatMap(c => spVar24(c.sp)[1]))); gl.uniform1f(U("hasFace"), 2);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(U("face"), 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
// 部屋ごとの子の並び（確認用の決め打ち）
function caveCast24(room){
  if (room === "train") return [{ sp: "goblin", mode: "slash", t: 0.62, o: [-5.4, 0, -0.1], r: 0.15 }, { sp: "goblin", mode: "slash", t: 0.3, o: [-1.15, 0, 0.0], r: 0.8 }, { sp: "skeleton", mode: "slash", t: 0.66, o: [1.05, 0, 0.12], r: -0.8 },
    { sp: "goblin", mode: "lift", t: 0.2, o: [5.9, 0, -2.6], r: -0.3 }, { sp: "bat", mode: "idle", t: 0.4, o: [3.4, 0, 2.6], r: -0.5 }];
  if (room === "mine") { const o1 = [-4.7 + 0.55, 0.35, -3.2 + 0.45], o2 = [4.2 - 0.5, 0.35, -3.9 + 0.5], o3 = [6.3 - 0.6, 0.35, 0.6 + 0.3];
    return [{ sp: "goblin", mode: "mine", t: 0.3, o: placeMine24(o1, 2.6), r: 2.6 }, { sp: "goblin", mode: "mine", t: 0.9, o: placeMine24(o2, -2.3), r: -2.3 }, { sp: "skeleton", mode: "mine", t: 0.6, o: placeMine24(o3, -1.9), r: -1.9 },
      { sp: "rat", mode: "idle", t: 0.2, o: [1.9, 0, 1.8], r: -2.4 }, { sp: "slime", mode: "idle", t: 0.5, o: [-2.0, 0, 1.4], r: 0.4 }]; }
  return [{ sp: "goblin", mode: "sleep", t: 0.2, o: [-4.7, 0.15, -2.4], r: 0.3, lie: 1 }, { sp: "goblin", mode: "sleep", t: 0.8, o: [2.3, 0.15, -3.5], r: -0.2, lie: 1 }, { sp: "slime", mode: "sleep", t: 0.4, o: [4.9, 0.12, -1.25], r: -0.4 },
    { sp: "rat", mode: "sleep", t: 0.4, o: [-1.9, 0.14, -3.45], r: 0.6 }, { sp: "bat", mode: "sleep", t: 0.4, o: [-5.0, 0.1, 1.6], r: 0.5 }];
}
FACE24.ghost = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", ".........KKK.........KKK........", "........KKKKK.......KKKKK.......", "........KKKKK.......KKKKK.......",
  "........KKKKK.......KKKKK.......", ".........KKK.........KKK........", "................................", "................................",
  "..............KKKK..............", ".............KKKKKK.............", ".............KKKKKK.............", ".............KKKKKK.............",
  ".............KKKKKK.............", "..............KKKK..............", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [20, 22, 34] } };
FACE24.imp = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "......KK..............KK........",
  ".......KKKK........KKKK.........", ".......KYYOK......KOYYK.........", "........KKK........KKK..........", "................................",
  "................................", "................................", "..........KKKKKKKKKKK...........", "..........KWKKKKKKKWK...........",
  "...........W.......W............", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [40, 8, 10], Y: [255, 230, 90], O: [255, 140, 30], W: [245, 240, 225] } };
FACE24.myconid = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", ".........K..........K...........",
  "........K.K........K.K..........", ".......K...K......K...K.........", "................................", "................................",
  "..............KKK...............", "...............K................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [60, 40, 30] } };
FACE24.orc = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "......KKKK..........KKKK........",
  ".......KKKK........KKKK.........", ".......KRRK........KRRK.........", "........KK..........KK..........", "................................",
  "................................", "................................", "................................", ".......KKKKKKKKKKKKKKKKKK.......",
  ".......KWKWKKWKWKKWKWKWK........", ".......KDDDDDDDDDDDDDDDDK.......", ".......KKWKWKKWKKWKWKKWKK.......", "........KKKKKKKKKKKKKKKK........",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [20, 25, 12], R: [230, 40, 30], W: [235, 230, 205], D: [70, 20, 18] } };
FACE24.human = { rows: [
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "..........KK........KK..........", "..........KK........KK..........", "..........KK........KK..........",
  "................................", "................................", "..............PP................", "................................",
  "...............KKK..............", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................",
  "................................", "................................", "................................", "................................"],
  pal: { K: [40, 25, 20], P: [225, 150, 130] } };
// たくさん並べる確認用（5体の制限がないことを見る）
function caveCastMany24(room){ const base = caveCast24(room), extra = [["warrior", "walk", -3.2, 2.2, 0.4], ["mage", "cast", -1.9, 2.9, 0.2], ["knight", "idle", 3.6, 1.0, -0.6], ["priest", "idle", 4.6, 2.4, -0.5], ["thief", "walk", -4.4, 3.2, 0.8],
  ["dragon", "idle", 1.5, -2.2, -0.4], ["slime", "idle", -2.6, -1.6, 0.3], ["wolf", "idle", 0.4, 2.7, -1.2], ["spider", "idle", 2.0, 3.2, -0.3], ["ghost", "idle", -0.8, -1.2, 0.2], ["mimic", "idle", 5.8, 0.6, -0.8], ["vampire", "idle", -5.6, 2.6, 0.6]];
  return base.concat(extra.map(([sp, mode, x, z, r], i) => ({ sp, mode, t: i * 0.31, o: [x, 0, z], r }))); }
