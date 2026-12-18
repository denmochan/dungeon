import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT=process.argv[2]||'../Export/data/';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const decls=JSON.parse(fs.readFileSync(process.argv[3]||'decls.json'));
const names=[...new Set(decls.filter(d=>!['func','ArrowFunction','FunctionExpression'].includes(d.k)).map(d=>d.n))].filter(n=>/^[A-Z][A-Z0-9_]*[0-9A-Z_]*$/.test(n)||/^[A-Z]/.test(n));
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage({viewport:{width:1280,height:720}});
await p.goto('http://localhost:8765/rt/', {waitUntil:'load'}); await p.waitForTimeout(3000);
const res = await p.evaluate((names)=>{
  const out={}, scal={}, skip=[];
  for(const n of names){
    let v; try{ v=(0,eval)(n);}catch(e){skip.push(n+': '+e);continue;}
    if(v===null||['number','string','boolean'].includes(typeof v)){scal[n]=v;continue;}
    if(typeof v!=='object'){continue;}
    if(v instanceof AudioContext||v instanceof WeakMap||v instanceof RegExp){ if(v instanceof RegExp) scal[n]={__regexp__:String(v)}; else skip.push(n+': runtime'); continue;}
    const seen=new WeakSet(); let bad=false;
    const s=JSON.stringify(v instanceof Set?{__set__:[...v]}:v instanceof Map?{__map__:[...v]}:v,(k,x)=>{
      if(typeof x==='function') return '__fn__:'+String(x);
      if(x instanceof Set) return {__set__:[...x]};
      if(x instanceof Map) return {__map__:[...x]};
      if(x&&typeof x==='object'){ if(x.isObject3D||x.isMaterial||x.isBufferGeometry||x.isTexture||x instanceof HTMLElement||x instanceof Image){bad=true;return '__runtime__';}
        if(ArrayBuffer.isView(x)) return {__typed__:x.constructor.name,data:Array.from(x)};
        if(seen.has(x)) return '__ref__'; seen.add(x);} return x;});
    if(bad) {skip.push(n+': has runtime objects'); }
    out[n]=s;
  }
  return {out,scal,skip};
}, names);
const man=[];
for(const [n,s] of Object.entries(res.out)){ fs.writeFileSync(OUT+n+'.json', s); man.push({name:n,bytes:s.length,fns:(s.match(/"__fn__:/g)||[]).length}); }
fs.writeFileSync(OUT+'_scalars.json', JSON.stringify(res.scal,null,1));
fs.writeFileSync(OUT+'_manifest.json', JSON.stringify({source:'https://denmochan.github.io/dungeon/rt/ (rt/index.html を読み込んだ直後の値)', tables:man.sort((a,b)=>a.name<b.name?-1:1), skipped:res.skip},null,1));
console.log(man.length,'tables', Object.keys(res.scal).length,'scalars'); console.log(res.skip.join('\n'));
await b.close();
