# Arma menus.js (recetas que la app propone en el menú) a partir de menus.txt. uso: python3 -I datos/menus.py
import json,os,re
D=os.path.dirname(os.path.abspath(__file__));out=[];t='';n={};seen=set()
for l in open(D+'/menus.txt',encoding='utf8'):
    l=l.strip()
    if l[:3]=='## ':t=l[3];continue
    if not l or l[0]=='#':continue
    a,i,h=l.split(';',2);n[t]=n.get(t,0)+1
    assert a.lower() not in seen,a
    seen.add(a.lower())
    out.append(['m'+t+str(n[t]),a,t,','.join(x for x in i.split(',') if float(x.split()[1])>0),h])
js='// Recetas mexicanas del menú: [id, nombre, tiempo, "alimento gramos", preparación]. Lo genera datos/menus.py; edita datos/menus.txt.\n// El id depende del orden: agrega recetas nuevas al final de su sección.\nMEAL.push(...[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+"\n].map(a=>({id:a[0],n:a[1],t:a[2],i:a[3].split(',').map(x=>{const[b,g]=x.split(' ');return{f:b,g:+g}}),how:a[4]})));\n"
open(D+'/../menus.js','w',encoding='utf8').write(js);print(n,len(out))
