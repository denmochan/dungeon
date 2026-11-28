// 古竜（11/28 本人「方向性はドラゴンでいい、色をこの色に」→ ドラゴンの形と骨を借りる（SHAPE30 で elderdragon:"dragon")）：青みの白銀のうろこ・古いひび・白い腹の板・青く光る水晶の角ととげとつめ・大きな水晶の角を足す・背中に水晶のかたまり・白銀の翼の膜（青いすじ）・青く光る目
const float XK=0.01;
#define XSKIN 1
vec2 xmod(vec2 b,vec3 p){return b;}
float seam(float x,float w){return 1.0-smoothstep(0.0,w,abs(x));}
vec2 xbody(vec3 p){float d=1e3;
 for(int k=0;k<3;k++){vec3 o=J[0]+vec3(0.0,0.36,0.3-0.3*float(k));for(int j=0;j<3;j++){float fj=float(j)-1.0;vec3 dir=normalize(vec3(fj*0.55,1.0,-0.2+0.1*fj));d=min(d,sTap(p,o+vec3(fj*0.07,-0.05,0.0),o+vec3(fj*0.07,-0.05,0.0)+dir*(0.36-0.12*abs(fj)-0.04*float(k)),0.085-0.02*abs(fj),0.008));}}   // 背中の水晶のかたまり
 {vec3 h=HR*(p-J[1]);vec3 e=vec3(abs(h.x),h.y,h.z);float hn=smin(sTap(e,vec3(0.1,0.14,-0.08),vec3(0.22,0.34,-0.3),0.06,0.045),sTap(e,vec3(0.22,0.34,-0.3),vec3(0.3,0.58,-0.48),0.045,0.006),0.02);hn=min(hn,sTap(e,vec3(0.2,0.3,-0.26),vec3(0.38,0.38,-0.2),0.03,0.005));d=min(d,hn);}   // 大きな水晶の角
 return vec2(d,9.0);}
vec4 xskin(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 c=mix(vec3(0.55,0.65,0.85),vec3(0.9,0.95,1.0),sh)*(0.95+0.06*fbm(p*9.0))+vec3(0.35,0.4,0.45)*pow(max(0.0,n.y*0.5+n.z*0.6),5.0);
 vec2 sg=fract(vec2(p.x*9.0+p.z*5.0,p.y*10.0+p.z*6.0));c*=1.0-0.18*smoothstep(0.1,0.0,min(sg.x,sg.y));   // うろこの段
 c*=1.0-0.3*seam(fbm(p*4.0)-0.5,0.008)*step(0.62,fbm(p*2.0+3.0));   // 古いひび
 float bel=smoothstep(-0.05,-0.45,n.y)*step(p.y,J[0].y+0.15);float nk=smoothstep(0.15,0.55,n.z-0.4*n.y)*step(J[0].y+0.25,p.y)*step(p.y,J[1].y-0.12)*step(abs(p.x),0.22);
 vec3 cb=vec3(0.96,0.97,1.0)*(0.8+0.22*sh);cb*=1.0-0.3*seam(fract(p.y*9.0+p.z*6.0)-0.5,0.06);c=mix(c,cb,max(bel,nk*0.9)*0.8);   // 白い腹の板
 return vec4(pow(c,vec3(2.2)),0.75);}
vec4 xcol(vec3 p,vec3 n,float m){float sh=smoothstep(-0.4,0.9,n.y);
 vec3 cry=mix(vec3(0.35,0.75,1.0),vec3(0.85,0.98,1.0),smoothstep(-0.2,0.9,n.y))*(0.8+0.3*fbm(p*12.0))+vec3(0.5)*pow(max(0.0,n.y*0.6+n.z*0.5),8.0);
 if(m>8.5)return vec4(pow(cry,vec3(2.2))*1.7,0.9);   // 水晶のかたまり・大きな角
 if(m>6.5){vec3 c=vec3(0.3,0.12,0.2)*(0.6+0.4*sh);return vec4(pow(c,vec3(2.2)),0.4);}   // 口の中
 if(m>5.5)return vec4(pow(vec3(0.4,0.95,1.0),vec3(2.2))*2.4,0.6);   // 青く光る目
 if(m>2.5){vec3 c=mix(vec3(0.62,0.7,0.86),vec3(0.85,0.9,0.98),sh)*(0.88+0.15*fbm(p*6.0));float ang=atan(p.z-J[0].z-0.25,abs(p.x)-0.24);c=mix(c,vec3(0.4,0.8,1.0),0.6*seam(fract(ang*2.6)-0.5,0.05));return vec4(pow(c,vec3(2.2)),0.5);}   // 白銀の翼の膜（青いすじ）
 return vec4(pow(cry,vec3(2.2))*1.5,0.9);}   // 水晶の角・とげ・つめ
