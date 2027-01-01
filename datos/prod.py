# Arma prod.js con los productos de marca. uso: python3 -I datos/prod.py mx.tsv base.json
#   mx.tsv    productos de México de Open Food Facts (ODbL), con el encabezado de su exportación CSV
#   base.json alimentos de la app: [nombre, alias, kcal, p, c, g, fibra, id]
import csv,re,sys,json,os,unicodedata,collections,math,statistics as st
csv.field_size_limit(10**9);D=os.path.dirname(os.path.abspath(__file__))
nz=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
ky=lambda s:re.sub(r'[^a-z0-9]+','',nz(s))
def num(s):
    try:v=float(str(s).replace(',','.'));return v if math.isfinite(v) else None
    except:return None
STOP=set('de del la el los las con sin en al a y o para por tipo sabor the and of with in marca producto g gr kg ml lt l pz pza piezas pack oz'.split())
def tok(s):
    o=[]
    for w in re.findall(r'[a-zñ]+',nz(s)):
        if w in STOP or len(w)<3:continue
        if len(w)>4 and re.search('[^aeiou]es$',w):w=w[:-2]
        elif len(w)>3 and w[-1]=='s':w=w[:-1]
        o.append(w)
    return o
# --- marcas -------------------------------------------------------------
JOIN='''marinela:gansito|kelloggs:kellogs,kellogg,kelloggscornflakes|mccormick:mccormik,mcormick,maccormick|membersmark:membermark,membersmarks,membersmarck,samsclubmembersmark|greatvalue:greatvalues,greatvalu,greatvaluewalmart|nestle:nestlemexico,nestl|lacostena:costena,conservaslacostena,conservaslacostenasadecv|dolores:atundolores|tuny:atuntuny|kirkland:kirklandsignature|extraspecial:extraespecial|bimbo:bimbomexico,grupobimbo|lala:lalamexico,grupolala|philadelphia:filadelfia|hersheys:hershey|lays:lay|cocacola:coca,thecocacolacompany,cocacolacompany,cocacolafemsa|valleyfoods:valleyfood|sabritas:sabrita|quaker:quakeroats,quakerstate|ciel:cielagua|delmonte:delmontefoods|verdevalle:verdevallemr|sanrafael:sanrafel|fud:fudmr|tiarosa:tiarrosa|elyucateco:yucateco|lafina:sallafina|marialta:maralta|nutrioli:nutriolli|santaclara:santaclaramr|starbucks:starbuckscoffee|knorr:knorrsuiza|gamesa:gamesapepsico'''
JOIN={a:g.split(':')[0] for g in JOIN.split('|') for a in g.split(':')[1].split(',')}
SHOW={'kelloggs':"Kellogg's",'mccormick':'McCormick','membersmark':"Member's Mark",'greatvalue':'Great Value','nestle':'Nestlé','lacostena':'La Costeña','cocacola':'Coca-Cola','fud':'FUD','tiarosa':'Tía Rosa','hersheys':"Hershey's",'lays':"Lay's",'mms':"M&M's",'elyucateco':'El Yucateco','lafina':'La Fina','sanrafael':'San Rafael','verdevalle':'Verde Valle','santaclara':'Santa Clara','lamoderna':'La Moderna','jumex':'Jumex','valleyfoods':'Valley Foods','nescafe':'Nescafé','precissimo':'Precissimo','maralta':'Mar Alta','delmonte':'Del Monte','laltena':'La Alteña','laserenisima':'La Serenísima','danone':'Danone','bachoco':'Bachoco','clamato':'Clamato'}
NOB=set('sinmarca none na nd marca generico generica unknown desconocida desconocido x nobrand mexico hechoenmexico walmart soriana bodegaaurrera samsclub chedraui lacomer costco'.split())
DROPB=set('factor factor75 factor_ nuvel tier scrubdaddy ambientair loreal nivea dove colgate pantene avon'.split())
def brand(s):
    for b in s.split(','):
        b=re.sub(r'[®™©]','',re.sub(r',?\s*\bS\.? ?A\.?( ?P\.? ?I\.?)?( ?B\.?)? de C\.? ?V\b.*$|,?\s*S\.? de R\.? ?L\b.*$','',b,flags=re.I)).strip(' .-*"');k=ky(b)
        if len(k)<2 or len(b)>40 or k in NOB or k.isdigit():continue
        return JOIN.get(k,k),b
    return '',''
# --- nombres --------------------------------------------------------------
NOFOOD=re.compile(r'\b(shampoo|champu|jabon|detergente?|deterg|suavizante|cloro|blanqueador|limpiador|desinfectante|bactericid|toallas?|toallitas|panal(es)?|papel|servilletas?|crema corporal|crema facial|crema para (peinar|manos|cuerpo)|desodorante|antitranspirante|perfume|loccion|serum|labial|maquillaje|tinte|rimel|cepillo|pasta dental|enjuague|dentifric\w*|fabuloso|pinol|insecticida|raid|aromatizante|vela|veladora|pilas?|bateria|cuaderno|pluma|libreta|croquetas? (para|perro|gato)|perros?|gatos?|cachorros?|whiskas|pedigree|arena|condones?|tabletas|tab|capsulas?|caps|comprimidos|grageas|jarabe para la tos|paracetamol|ibuprofeno|aspirina|naproxeno|diclofenaco|omeprazol|amoxicilina|losartan|metformina|solucion|inyectable|ampolletas?|unguento|gel (para|antibacterial)|antibacterial|gasas?|vendas?|cubrebocas|cigarros?|encendedor|juguete|plato desechable|vasos? desechables?|bolsas? (de|para) basura|esponja|fibra scotch|cable|foco|protector solar|bloqueador|repelente|rastrillos?|navajas?|tampones|humectante|mennen|vitamin\w*|multivitamin\w*|suplemento|supplements?|sku|tratamiento|fragancia|desmaquillante|talco|algodon|biberon|chupon|sanitari\w+|skin|hair|makeup|lotion|cleaner|detergents?|soap|toothpaste|candle|dog|cat|pet|mg|fc|sol\.? iny|mascarilla|acondicionador|cosmetic\w*|pegamento|limpieza|laundry|dish)\b')
NOCAT=re.compile(r'(cosmetic|beauty|hygien|detergent|clean|pet-food|petfood|medic|non-food|bactericid|aromatizante|shampoo|soap|open-beauty|household|cigarr|tobacco|jabon|limpi)',re.I)
SIZE=re.compile(r'[\s,(\-]*\b\d+([.,]\d+)?\s*(x\s*\d+([.,]\d+)?\s*)?(kg|kgs|g|gr|grs|gramos|ml|l|lt|lts|litros?|oz|fl\.? ?oz|pz|pza|pzas|pzs|piezas|pack|sobres)\b\.?\)?',re.I)
MIN=set('de del la el los las con sin en al a y o para por e'.split())
def name(s,br):
    s=re.sub(r'&quot;|"|“|”','',s).replace('&amp;','&').replace('_',' ');s=re.sub(r'[®™©]','',s)
    s=re.sub(r'\s+',' ',SIZE.sub(' ',s)).strip(' ,.-/|*:;')
    if br and len(ky(s))>len(ky(br))+3:# la marca se muestra aparte
        t=re.sub(r'(^|[\s,\-])'+r"[\s'’\-]*".join(re.escape(w) for w in re.split(r"[\s'’\-]+",br) if w)+r"(?:['’]?s)?($|[\s,\-])",' ',s,count=1,flags=re.I).strip(' ,.-/|')
        if len(ky(t))>3:s=re.sub(r'\s+',' ',t)
    s=re.sub(r'\b(de|con|sabor|y)$','',s,flags=re.I).strip(' ,.-')
    al=[c for c in s if c.isalpha()]
    if not al:return''
    up=sum(c.isupper() for c in al)/len(al)
    w=s.split(' ')
    if up>.7 or up<.02 or sum(x[:1].isupper() for x in w)>len(w)*.6 and len(w)>1:s=s.lower()
    s=s[0].upper()+s[1:]
    s=re.sub(r'\byoghurt|yogurth|yoghourt\b','yogurt',s,flags=re.I);s=s[0].upper()+s[1:]
    return s[:70].rsplit(' ',1)[0] if len(s)>70 else s
FOREIGN=re.compile(r'[^\x00-\u024f\u2010-\u2030ñÑ]')
# --- nutrientes -----------------------------------------------------------
def macros(r):
    k=num(r['energy-kcal_100g']);kj=num(r['energy-kj_100g']) or num(r['energy_100g'])
    p,c,f,fi=(num(r[x+'_100g']) for x in('proteins','carbohydrates','fat','fiber'))
    if k is None and kj is not None:k=kj/4.184
    if k is None or None in(p,c,f):return None
    if min(k,p,c,f)<0 or p+c+f>105 or k>905:
        if not(k>905 and k/4.184<=905):return None
    fi=fi if fi is not None and 0<=fi<=min(60,c+30) else 0
    e=4*p+4*c+9*f;lo=e-4*fi;tol=max(25,.25*max(e,k))
    alc=re.search(r'alcohol|beer|cerveza|wine|vino|licor|tequila|mezcal',nz(r['categories_tags']+r['product_name']))
    if lo-tol<=k<=e+tol:pass
    elif abs(k/4.184-e)<=max(12,.2*e):k/=4.184
    elif k<e and re.search(r'sweeten|light|sin azucar|zero|0%|suger|stevia|monk|eritritol|gum|chicle|dietetic|edulcora|proteina|keto',nz(r['categories_tags']+' '+r['product_name'])):pass
    elif alc and k>e:pass
    else:return None
    return [k,p,c,f,fi]
# límites por tipo: si el nombre dice X, las kcal por 100 g deben caer aquí
RNG=[(r'^leche (entera|light|descremada|semi|deslact|ultra|uht|fresca)',25,75),(r'^(refresco|agua mineral|agua natural|agua purificada)',0,60),(r'^(coca cola|coca-cola|pepsi|sprite|fanta|sidral|jarritos|penafiel|squirt|mirinda)',0,60),(r'^(jugo|nectar|bebida (de|sabor))',0,130),(r'^(yogurt|yogur)',25,190),(r'^atun',60,300),(r'^aceite',600,905),(r'^mantequilla',400,800),(r'^(azucar)\b',330,405),(r'^(tortilla)',150,480),(r'^(arroz|pasta|spaghetti|espagueti|fideo|harina)',90,420),(r'^queso',60,480),(r'^(jamon|salchicha|pechuga)',50,420),(r'^mayonesa',60,780),(r'^(papas|sabritas|doritos|ruffles|chips)',300,620),(r'^(galletas?|chocolate)\b',300,640),(r'^(cafe) (soluble|instant)',150,450),(r'^miel',250,345),(r'^frijol',50,400),(r'^(sal)\b',0,30)]
def rng(n,k):
    n=nz(n)
    for r,a,b in RNG:
        if re.search(r,n):return a<=k<=b
    return True
PIECE=re.compile(r'(\d+(?:[.,]\d+)?)\s*(tortillas?|galletas?|rebanadas?|piezas?|pza?s?|barras?|barritas?|panes|pan|salchichas?|tostadas?|sobres?|latas?|botellas?|vasos?|envases?|paletas?|cucharadas?|cdas?|cucharaditas?|cdtas?|tazas?|paquetes?|bolsas?|dulces?|bollos?|scoops?|slices?|cookies?|bars?|tortilla)\b',re.I)
UN={'tortilla':'tortilla','galleta':'galleta','cookie':'galleta','rebanada':'rebanada','slice':'rebanada','barra':'barra','bar':'barra','barrita':'barra','pan':'pieza','pane':'pieza','bollo':'pieza','salchicha':'salchicha','tostada':'tostada','sobre':'sobre','lata':'lata','botella':'botella','vaso':'vaso','envase':'envase','paleta':'paleta','cucharada':'cucharada','cda':'cucharada','cucharadita':'cucharadita','cdta':'cucharadita','taza':'taza','paquete':'paquete','bolsa':'bolsa','dulce':'pieza','scoop':'scoop','pieza':'pieza','pz':'pieza','pza':'pieza','p':'pieza'}
def piece(s,g):
    m=PIECE.search(s or '')
    if not m or not g:return''
    n=num(m[1]);u=nz(m[2]).rstrip('s');u=UN.get(u) or UN.get(u+'e') or 'pieza'
    if not n or n>60:return''
    w=g/n
    return (u,w) if .3<w<1200 else ''
def pack(r):
    g=num(r['product_quantity']);q=r['quantity']
    if not g:
        m=re.search(r'(\d+(?:[.,]\d+)?)\s*(kg|g|gr|grs|ml|l|lt|oz)\b',nz(q or '')+' '+nz(r['product_name']))
        if m:g=num(m[1])*{'kg':1000,'l':1000,'lt':1000,'oz':28.35}.get(m[2],1)
    return round(g) if g and 1<=g<=26000 else 0
STB=[(1,r'tiendas? ?3 ?b|(^|,)\s*3b\b'),(2,r'wal-?\s?mart|walt?mart'),(4,r"sam['’´` ]?s"),(8,r'aurrer'),(16,r'soriana')]
OWN={'greatvalue':10,'aurrera':10,'extraspecial':10,'worldtable':2,'marketside':2,'membersmark':4,'precissimo':16,'valleyfoods':16}
def stores(r,k):
    s=nz(r['stores']+','+r['purchase_places']);b=OWN.get(k,0)
    for v,x in STB:
        if re.search(x,s):b|=v
    return b
# --- lectura ---------------------------------------------------------------
base=json.load(open(sys.argv[2]));raw=list(csv.DictReader(open(sys.argv[1],encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE))
spell=collections.defaultdict(collections.Counter);why=collections.Counter()
for r in raw:
    k,b=brand(r['brands'])
    if k:spell[k][b]+=1
# marcas que difieren en una letra de otra mucho más común
big=[k for k,c in spell.items() if sum(c.values())>=12 and len(k)>=6]
def d1(a,b):
    if abs(len(a)-len(b))>1:return False
    i=0
    while i<min(len(a),len(b)) and a[i]==b[i]:i+=1
    return a[i+1:]==b[i+1:] or a[i:]==b[i+1:] or a[i+1:]==b[i:]
fixb={}
huge=[k for k,c in spell.items() if sum(c.values())>=40 and len(k)>=6]
for k,c in spell.items():
    if sum(c.values())<=12:
        for g in huge:
            if k!=g and k.startswith(g):fixb[k]=g
    if k not in fixb and sum(c.values())<=4 and len(k)>=6:
        for g in big:
            if g!=k and g[0]==k[0] and d1(k,g):fixb[k]=g;break
def show(k):
    if k in SHOW:return SHOW[k]
    c=spell[k].most_common();b=max(c,key=lambda x:(x[1]+(.6 if not x[0].isupper() and not x[0].islower() else 0)))[0]
    return b.title().replace("'S","'s") if len(b)>4 and b.isupper() or b.islower() else b
known={k:show(k) for k,c in spell.items() if sum(c.values())>=5 and len(k)>=4 and k not in fixb}
rows=[]
for r in raw:
    n0=r['product_name'].strip() or r['generic_name'].strip()
    if not n0:why['sin nombre']+=1;continue
    if FOREIGN.search(n0) or len(ky(n0))<3 or re.fullmatch(r'[\d\W]+',n0):why['nombre ilegible']+=1;continue
    k,b=brand(r['brands']);k=fixb.get(k,k)
    if k in DROPB:why['marca ajena']+=1;continue
    if NOFOOD.search(nz(n0)) or NOCAT.search(r['categories_tags']) :why['no es comida']+=1;continue
    if not k:
        w=re.findall(r"[a-z0-9]+",nz(n0).replace("'",''))
        for L in(3,2,1):
            for i in range(len(w)-L+1):
                x=''.join(w[i:i+L])
                if x in known and (L>1 or len(x)>4) and x not in('chocolate','mexico','natural','organic','fresh','manzana','galletas','leche'):k=x;break
            if k:break
    bn=show(k) if k and spell.get(k) else SHOW.get(k,'')
    n=name(n0,bn)
    if len(ky(n))<3:why['nombre ilegible']+=1;continue
    m=macros(r)
    if m and not rng(n,m[0]):m=None;why['fuera de rango']+=1
    g=num(r['serving_quantity']);g=g if g and .3<=g<=1200 else 0
    pk=pack(r);pc=piece(r['serving_size'],g);g=0 if g==100 and not pc and pk!=100 else g
    rows.append(dict(code=r['code'],n=n,k=k,b=bn,m=m,g=g,pk=pk,pc=pc,st=stores(r,k),pop=int(num(r['unique_scans_n']) or 0),cat=[c for c in r['categories_tags'].split(',') if c],liq=bool(re.search(r'\d\s*(ml|l|lt|litros?)\b',nz(r['quantity']+' '+r['serving_size']))),t=tok(n),gn=tok(n+' '+r['generic_name'])))
# --- repetidos ----------------------------------------------------------------
seen={};R=[]
rows.sort(key=lambda r:(r['m'] is None,-r['pop'],-len(r['cat'])))
for r in rows:
    q=(r['k'],' '.join(sorted(set(r['t']))) or ky(r['n']))
    o=seen.get(q)
    if o and (r['m'] is None or o['m'] and abs(o['m'][0]-r['m'][0])<=.12*max(o['m'][0],20) and abs(o['m'][1]-r['m'][1])<3):
        o['st']|=r['st'];o['g']=o['g'] or r['g'];o['pc']=o['pc'] or r['pc'];why['repetido']+=1
        if not o['pk']:o['pk']=r['pk']
        elif r['pk'] and r['pk']!=o['pk'] and len(o.setdefault('pks',[]))<3 and r['pk'] not in o['pks']:o['pks'].append(r['pk'])
        continue
    if not o:seen[q]=r
    R.append(r)
# --- estimar los que no traen etiqueta ------------------------------------------
df=collections.Counter()
G=[(tok(n),tok(n+' '+a.replace(',',' ')),[k,p,c,f,fi],1) for n,a,k,p,c,f,fi,i in base]
for n,a,k,p,c,f,fi,i in base:
    for x in a.split(','):
        if x:G.append((tok(x),tok(x),[k,p,c,f,fi],1))
D0=[(r['t'],r['t'],r['m'],0) for r in R if r['m']]+G
inv=collections.defaultdict(list)
for i,(t,_,m,_g) in enumerate(D0):
    for w in set(t):df[w]+=1;inv[w].append(i)
idf=lambda w:math.log(1+len(D0)/(df[w]+.5))
nrm=[math.sqrt(sum(idf(w)**2 for w in set(t))) or 1 for t,*_ in D0]
def est(r,me=None):
    q=set(r['t']);sc=collections.Counter()
    if not q:return None
    for w in q:
        for i in inv.get(w,())if df[w]<900 else ():
            if D0[i][0][0] in q and r['t'][0] in D0[i][0]:sc[i]+=idf(w)**2
    qn=math.sqrt(sum(idf(w)**2 for w in q));L=[(s/qn/nrm[i],i) for i,s in sc.items()];L.sort(reverse=True)
    L=[x for x in L[:10] if D0[x[1]][2] is not me]
    L=[x for x in L[:9] if x[0]>=.68]
    if not L or (len(L)<2 and L[0][0]<.8):return None
    ks=sorted(D0[i][2][0] for _,i in L);md=st.median(ks)
    ok=[i for s,i in L if abs(D0[i][2][0]-md)<=max(25,.22*md)]
    if len(ok)<.7*len(L):return None
    return [st.mean(D0[i][2][j] for i in ok) for j in range(5)]
# etiquetas capturadas por porción en vez de por 100 g: se corrigen si al convertirlas quedan como sus parecidos
for r in R:
    m=r['m'];g=r['g']
    if m and 5<=g<=60 and m[0]*100/g<=905 and sum(m[1:4])*100/g<=103:
        q=est(r,m)
        if q and q[0]>=2*m[0] and abs(m[0]*100/g-q[0])<=.25*q[0]:r['m'][:]=[x*100/g for x in m];why['corregido por porción']+=1
food=set(w for t,*_ in G for w in t if len(w)>3)|set(w for r in R if r['m'] for w in r['t'] if len(w)>3 and df[w]>=4)
out=[]
for r in R:
    r['e']=0
    if not r['m']:
        m=est(r)
        if m and rng(r['n'],m[0]):r['m']=m;r['e']=1
        else:
            r['e']=2
            if not(set(r['t'])&food) or not r['b']:why['sin datos ni nombre claro']+=1;continue
    out.append(r)
# --- catálogo público de 3B ------------------------------------------------------
B={}
for n,a,k,p,c,f,fi,i in base:
    for x in[re.sub(r'\(.*?\)','',n)]+a.split(','):
        if x.strip():B.setdefault(nz(x).strip(),[k,p,c,f,fi])
b='';n3=0
own=collections.defaultdict(list)
for r in out:own[r['k']].append(r)
for l in open(D+'/tienda3b.txt',encoding='utf8'):
    l=l.strip()
    if l[:3]=='## ':b=l[3:];continue
    if not l or l[0]=='#':continue
    n,g,v=l.split(';');q=ky(b);m=[float(x) for x in v.split(',')] if re.match(r'\d',v) else B[nz(re.sub(r'\(.*?\)','',v)).strip()]
    n3+=1;t=tok(n);x=next((r for r in own[q] if set(r['t'])==set(t) and r['e']==0),None)
    if x:x['st']|=1;continue
    ex=(b,n) ==('Vaca Blanca','Queso manchego')
    out.append(dict(code='',n=n,k=q,b=b,m=m,g=0,pk=int(g),pc='',st=1,pop=3,cat=[],liq=False,t=t,e=0 if ex else 1))
B3=set(ky(l[3:]) for l in open(D+'/tienda3b.txt',encoding='utf8') if l[:3]=='## ')-{'sanfrancisco','magnifica','sparta','elden','elburst','zapata','quick','dulceria3b','buenatierra','nebraska','sisi','krusty','lancelot'}
for r in out:
    if r['k'] in B3 and r['b']:r['st']|=1
# --- proteínas: X-Gear a mano y el resumen mundial por marca -------------------------------
np=0
for r in out:
    if 'xgear' in ky(r['n'])+r['k'] or r['k'] in('similares','farmaciassimilares','drsimi') and re.search('whey|prote|creatin',nz(r['n'])):r['k'],r['b']='xgear','X-Gear'
out=[r for r in out if not(r['k']=='xgear' and ky(r['n'])in('xgear',''))]
for fn,mano in(('proteinas_mx.txt',1),('proteinas.txt',0)):
    have={(r['k'],frozenset(r['t'])) for r in out if r['e']==0}
    for l in open(D+'/'+fn,encoding='utf8'):
        l=l.strip()
        if not l or l[0]=='#':continue
        x=l.split(';');q=ky(x[0]);q=JOIN.get(q,q);b=next((r['b'] for r in out if r['k']==q and r['b']),x[0]);t=tok(x[1])
        if not mano and (q,frozenset(t)) in have:continue
        np+=1;out.append(dict(code='',n=x[1],k=q,b=b,m=[float(v) for v in x[2].split(',')],g=0,pk=int(x[5]) if mano else 0,pc=(x[4] if mano else 'medida',float(x[3])),st=0,pop=30 if mano else -1,cat=[],liq=False,t=t,e=0))
# --- salida ------------------------------------------------------------------------
out.sort(key=lambda r:(r['e'],-r['pop'],-bool(r['st']),r['n']))
bc=collections.Counter(r['b'] for r in out);BR=[x for x,_ in bc.most_common()];bi={b:i for i,b in enumerate(BR)}
U=['']+sorted({r['pc'][0] for r in out if r['pc']});c36='0123456789abcdefghijklmnopqrstuvwxyz'
def b36(n):
    s=''
    while n:n,d=divmod(n,36);s=c36[d]+s
    return s
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.').replace('-0','0') if v is not None else ''
L=[]
for r in out:
    m=r['m'] or[None]*5
    g=r['pc'][1] if r['pc'] else r['g']
    if not r['pc'] and(g>=650 or g>=350 and(m[0]or 0)>100):g=0  # es el envase, no una porción
    x=[r['n'].replace('|',' ').replace('\\',' ').replace('`',"'"),bi[r['b']] or '',b36(round(m[0])) if m[0] else ('' if r['e']==2 else '0'),f1(m[1]),f1(m[2]),f1(m[3]),f1(m[4]) if m[4] else '',f1(g) if g else '',U.index(r['pc'][0]) if r['pc'] else '',r['pk'] or '',r['st'] or '',r['e'] or '',b36(int(r['code'])) if r['code'].isdigit() else '']
    L.append('|'.join(map(str,x)).rstrip('|'))
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(D+'/../prod.js','w',encoding='utf8').write('''// Productos de marca que se venden en México. Lo genera datos/prod.py.
// Fuente: Open Food Facts (openfoodfacts.org), base de datos bajo licencia ODbL 1.0, y el catálogo público de Tiendas 3B.
// Cada renglón: nombre|marca|kcal (base 36)|proteína|carbos|grasa|fibra|gramos por pieza o porción|unidad|gramos del paquete|tiendas|1 estimado, 2 sin datos|código de barras (base 36)
Prod.load('''+js(BR)+','+js(U)+',`'+'\n'.join(L).replace('${','$ {')+'`);\n')
S=lambda b:sum(1 for r in out if r['st']&b)
print(len(raw),'leídos;',len(out),'productos;',len(BR),'marcas;',os.path.getsize(D+'/../prod.js')//1024,'KB');print('con etiqueta',sum(r['e']==0 for r in out),'estimados',sum(r['e']==1 for r in out),'sin datos',sum(r['e']==2 for r in out));print('3B',S(1),'(catálogo',n3,') Walmart',S(2),"Sam's",S(4),'Bodega',S(8),'Soriana',S(16));print('proteínas',np,why)
