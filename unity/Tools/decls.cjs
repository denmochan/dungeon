const ts=require('/opt/npm-tools/node_modules/typescript');
const fs=require('fs');
const html=fs.readFileSync(process.argv[2]||'../../rt/index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const out=[];
scripts.forEach((s,si)=>{
 const sf=ts.createSourceFile('a.js',s,ts.ScriptTarget.Latest,false,ts.ScriptKind.JS);
 for(const st of sf.statements){
  if(ts.isVariableStatement(st)){
    for(const d of st.declarationList.declarations){ if(ts.isIdentifier(d.name)){
      const init=d.initializer; let k=init?ts.SyntaxKind[init.kind]:'none';
      out.push({n:d.name.text,k,si,line:sf.getLineAndCharacterOfPosition(st.pos).line});}}
  } else if(ts.isFunctionDeclaration(st)&&st.name) out.push({n:st.name.text,k:'func',si});
 }
});
fs.writeFileSync('decls.json',JSON.stringify(out));
const c={};out.forEach(o=>c[o.k]=(c[o.k]||0)+1);console.log(scripts.map(s=>s.length),c);
