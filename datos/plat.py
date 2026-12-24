# Arma platos.js a partir de platillos.txt. uso: python3 -I datos/plat.py
import re,json,os,unicodedata
D=os.path.dirname(os.path.abspath(__file__))
nz=lambda s:re.sub(r'[^a-z0-9ñ]+','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c)))
out=[];al={}
for l in open(D+'/platillos.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if not l or l[0]=='#':continue
    f=l.split(';');n,u,i=f[:3];a=f[3] if len(f)>3 else ''
    un,_,g=u.rpartition(' ');i=','.join(x for x in i.split(',') if float(x.rsplit(' ',1)[1])>0)
    s=sum(float(x.rsplit(' ',1)[1]) for x in i.split(','))
    d='y'+nz(n)[:26]
    if abs(s-float(g))>.12*float(g) and not re.match('Agua|Atole|Champ|Ponche|Mangon|Zaca',n):print('peso',n,g,s)
    out.append([d,n,un,int(g),i])
    if a:al[d]=a
assert len({o[0] for o in out})==len(out),[o[0] for o in out if sum(x[0]==o[0] for x in out)>1]
j=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(D+'/../platos.js','w',encoding='utf8').write('// Platillos: [id, nombre, unidad, gramos servidos, ingredientes]. Sus nutrientes se calculan con la receta. Lo genera datos/plat.py; edita datos/platillos.txt.\naddDish([\n'+',\n'.join(j(o) for o in out)+'\n],1);\nObject.assign(ALIAS,'+j(al)+');\n')
print(len(out),'platillos')
