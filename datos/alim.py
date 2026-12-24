# Arma alim.js (alimentos básicos) a partir de alimentos.txt y la tabla USDA de tempo-food-db (CC BY 4.0).
# uso: python3 -I datos/alim.py tempolife-foods.json
import json,sys,re,unicodedata,os
D=os.path.dirname(os.path.abspath(__file__))
U=json.load(open(sys.argv[1]));bad=[]
nz=lambda s:re.sub(r'[^a-z0-9ñ]+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))).strip()
def look(q):
    q=q.lower();L=[x for x in U if x['name'].lower().startswith(q)]
    if not L:
        t=q.replace(',',' ').split();L=[x for x in U if all(w in x['name'].lower() for w in t)]
        if L:print('aprox:',q,'->',min(L,key=lambda x:len(x['name']))['name'])
    return min(L,key=lambda x:len(x['name'])) if L else None
out=[];al={};g=r=t0='';seen=set()
for l in open(D+'/alimentos.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if l.startswith('## '):
        p=l[3:].split();g,r=p[0],p[1];t0=p[2] if len(p)>2 else '';continue
    if not l or l[0]=='#':continue
    f=l.split(';')+['']*3;n,u,s,a,t=f[0],f[1],f[2],f[3],f[4]
    if '; ' in l:print('punto y coma raro',l)
    if s.startswith('@'):
        x=look(s[1:])
        if not x:bad.append(l);continue
        v=[x['kcal_per_100g'],x['protein_g'],x['carbs_g'],x['fat_g'],x['fiber_g']]
        v=[float(z or 0) for z in v]
    else:v=[float(z) for z in s.split(',')]
    assert len(v)==5,l
    un,_,ug=u.rpartition(' ')
    tg=''.join(sorted(set(c for c in t0+t if c in 'mpslhgnya')))
    if g=='cereal' and 'g' not in tg:tg='g'+tg
    if 'x' in t:tg=tg.replace('g','')
    if g=='huevo':tg='h'
    if t=='h':tg='h'
    i='z'+nz(n).replace(' ','')[:22]
    if i in seen:print('repetido',n);continue
    seen.add(i)
    kc=4*v[1]+4*v[2]+9*v[3]
    if v[0]>30 and abs(kc-v[0])>.3*v[0]+15 and g!='bebida':print('energía?',n,v,round(kc))
    out.append([i,n,un,float(ug or 0)]+[round(z,1) for z in v]+[tg,{'fruta':'E'}.get(g,r)])
    if a:al[i]=a
fmt=lambda o:json.dumps([int(x) if isinstance(x,float) and x==int(x) else x for x in o],ensure_ascii=False,separators=(',',':'))
js='// Alimentos básicos: frutas, verduras, carnes, lácteos, cereales, salsas, dulces y bebidas. Lo genera datos/alim.py; edita datos/alimentos.txt.\n// x:1 los distingue de los que usa el menú sugerido.\n// Valores por 100 g: USDA SR Legacy (vía tempo-food-db, CC BY 4.0) y, donde no hay dato, valores aproximados de tablas de composición.\n'
js+='const ALIAS={};{const L=[\n'+',\n'.join(fmt(o) for o in out)+'\n];for(const a of L)FOOD.push({id:a[0],n:a[1],u:a[2],ug:a[3],k:a[4],p:a[5],c:a[6],f:a[7],fi:a[8],t:a[9],r:a[10],x:1})}\n'
js+='Object.assign(ALIAS,'+json.dumps(al,ensure_ascii=False,separators=(',',':'))+');\n'
open(D+'/../alim.js','w',encoding='utf8').write(js)
print(len(out),'alimentos',len(js),'bytes');print('SIN FUENTE:',*bad,sep='\n')
