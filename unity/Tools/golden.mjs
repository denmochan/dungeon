// rt版を種つきの乱数で動かし、毎日の状態 S を書き出す（Unity 側の正解データ）
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const SEED=+(process.argv[2]||12345), DAYS=+(process.argv[3]||30), OUT=process.argv[4]||'/tmp/golden.json';
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx = await b.newContext({viewport:{width:1280,height:720}});
await ctx.addInitScript(seed=>{ let a=seed; window.__reseed=k=>{a=(seed*2654435761+k*40503)|0;}; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const T0=Date.UTC(2026,11,18,3,0,0); let dt=0; const RD=Date; const nowf=()=>{ dt+=0.05; return Math.floor(T0+dt); };
  window.Date=class extends RD{constructor(...a){ if(a.length) super(...a); else super(nowf());} static now(){return nowf();}};
  performance.now=()=>{ dt+=0.05; return dt; };
  window.__tick=ms=>dt+=ms; if(!/shots/.test(location.hash)){ window.requestAnimationFrame=()=>0; } }, SEED);
const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
const reqs=new Set(); p.on('request',r=>{const u=r.url(); if(u.startsWith('http://localhost')) reqs.add(u.replace('http://localhost:8765/',''));});
await p.goto('http://localhost:8765/rt/', {waitUntil:'load'}); await p.waitForTimeout(2500);
const info = await p.evaluate(()=>{ const ev=(0,eval); return {hasS: typeof ev('S'), day: ev('S&&S.day'), view: ev('view'), modal: !!ev('modal'), title: ev('typeof title!=="undefined"?title:null')}; });
console.log('start', JSON.stringify(info));
const days=[];
for(let d=0; d<DAYS; d++){
  let r;
  for(let k=0;k<40;k++){
    r = await p.evaluate(()=>{ const ev=(0,eval);
      try{
        window.__tick(5000);
        if(!!document.getElementById('qn30') && window.__qnMorning30){ window.__qnMorning30(); return {wait:'morning'}; }
        if(ev('view')==='night' && ev('N')){ ev('try{N.rt30t=null;window.__eng30=false;N.heroes.forEach(h=>{h.rtBusy30=0;})}catch(e){}; while(!N.done) stepNight5(S,N); endRaid();'); return {wait:'night', night: ev('dayRep&&dayRep.raid?JSON.stringify(dayRep.raid):null')}; }
        if(!!document.getElementById('qn30')) return {wait:'busy'};
        return {idle:1, day: ev('S.day')};
      }catch(e){ return {err:String(e)+(e.stack||'').slice(0,400)}; }
    });
    if(r.err||r.idle) break;
    if(r.night) days.night=r.night;
    await p.waitForTimeout(250);
  }
  if(r.err){ console.log('ERR',r.err); break; }
  const res = await p.evaluate(()=>{ const ev=(0,eval); try{ ev('modal=null'); const before=ev('S.day'); window.__reseed(before*2+1); ev('nextDay()'); return {before, view: ev('view'), N: !!ev('N')}; }catch(e){return {err:String(e)}} });
  if(res.err){ console.log('ERR next',res.err); break; }
  // 夜・朝の幕が終わるまで進める
  let night=null;
  for(let k=0;k<60;k++){
    await p.waitForTimeout(200);
    const q = await p.evaluate(()=>{ const ev=(0,eval); try{ window.__tick(5000);
      if(ev('view')==='night' && ev('N')){ ev('try{N.rt30t=null;window.__eng30=false;N.heroes.forEach(h=>{h.rtBusy30=0;})}catch(e){}; while(!N.done) stepNight5(S,N); endRaid();'); return {night: ev('dayRep&&dayRep.raid?JSON.stringify(dayRep.raid):"?"')}; }
      if(!!document.getElementById('qn30')){ if(window.__qnMorning30){ window.__reseed(ev('S.day')*2+2); window.__qnMorning30(); } return {busy:1}; }
      return {idle:1}; }catch(e){return {err:String(e)}} });
    if(q.night) night=q.night;
    if(q.idle||q.err) break;
  }
  const snap = await p.evaluate(()=>{ const ev=(0,eval); ev('modal=null'); return {day: ev('S.day'), S: ev('JSON.stringify(S)'), ended: ev('!!(S.ended||S.contractDone)')}; });
  days.push({before:res.before, after:snap.day, night, S:snap.S, ended:snap.ended});
  console.log(d, res.before,'→',snap.day, night?('night '+night.slice(0,140)):'', snap.ended?'ENDED':'');
  if(snap.ended) break;
}
fs.writeFileSync(OUT, JSON.stringify({seed:SEED, days, assets:[...reqs].sort(), errors:errs}));
console.log('errors', errs.slice(0,5));
await b.close();
