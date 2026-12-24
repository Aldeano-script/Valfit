// Escribe base.json, la lista de alimentos de la app que usa prod.py para estimar valores.
// uso: node datos/base.js base.json   (después de generar alim.js y platos.js)
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../',c=vm.createContext({console});
vm.runInContext(['data.js','ex3d.js','data2.js','alim.js','platos.js'].map(f=>fs.readFileSync(R+f,'utf8')).join('\n;\n')+';globalThis.X={FOOD,ALIAS}',c);
fs.writeFileSync(process.argv[2],JSON.stringify(c.X.FOOD.map(f=>[f.n,c.X.ALIAS[f.id]||'',f.k,f.p,f.c,f.f,f.fi||0,f.id])));
