// rt版の見本の画面を撮る（Unity 版と並べて見比べる用）。乱数・時計は本物のまま
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT=process.argv[2]||'/tmp/shots';
import fs from 'fs'; fs.mkdirSync(OUT,{recursive:true});
const b = await chromium.launch({executablePath:'/usr/bin/google-chrome', args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p = await b.newPage({viewport:{width:1280,height:720}});
await p.goto('http://localhost:8765/rt/', {waitUntil:'load'}); await p.waitForTimeout(4000);
const shot=async n=>{ await p.screenshot({path:`${OUT}/${n}.png`}); console.log(n); };
await shot('01_start_lordroom');
// 前へ歩く
await p.keyboard.down('w'); await p.waitForTimeout(2500); await p.keyboard.up('w'); await p.waitForTimeout(500);
await shot('02_walk_forward');
// 襲撃の夜まで進めて、戦いの途中を撮る
for(let i=0;i<6;i++){
  const raid = await p.evaluate(()=>{ const ev=(0,eval); ev('modal=null'); ev('nextDay()'); return !!ev('N'); });
  await p.waitForTimeout(3500);
  const st = await p.evaluate(()=>{ const ev=(0,eval); return {N:!!ev('N'), q:!!document.getElementById('qn30')}; });
  if(st.N){ await p.waitForTimeout(6000); await shot('03_night_battle_a'); await p.waitForTimeout(6000); await shot('04_night_battle_b'); break; }
  if(st.q){ await p.evaluate(()=>window.__qnMorning30&&window.__qnMorning30()); await p.waitForTimeout(1500); }
}
await p.waitForTimeout(20000); await shot('05_after_night');
await b.close();
