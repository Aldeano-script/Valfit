# Resume las proteínas en polvo de Open Food Facts (ODbL) en un renglón por marca y tipo o línea: proteinas.txt
# uso: python3 -I datos/prote.py whey.tsv     whey.tsv: renglones de la exportación CSV cuyo nombre, categoría o marca habla de proteína en polvo
import csv,re,sys,os,collections,statistics as st,unicodedata
csv.field_size_limit(10**9);D=os.path.dirname(os.path.abspath(__file__))
nz=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
ky=lambda s:re.sub(r'[^a-z0-9]+','',nz(s))
JOIN={'myproteincom':'myprotein','biotech':'biotechusa','leesport':'leesport','bulkpowders':'bulk','theproteinworks':'proteinworks','optimumnutritionon':'optimumnutrition','on':'optimumnutrition','optimum':'optimumnutrition','gncpro':'gnc','kirklandsignature':'kirkland','gnclive':'gnc','gncamp':'gnc','gncproperformance':'gnc','bodyandfit':'bodyfit','dymatizenutrition':'dymatize','birdmanfoods':'birdman'}
NOB=set('whey protein wheyprotein wheyproteinisolate isolate proteine proteina bio organic none na unknown sinmarca marca vegan'.split())
TY=[('Caseína',r'casein|micellar|kasein'),('Proteína whey hidrolizada',r'hydro|hidroli|hydroly'),('Proteína clear whey',r'\bclear\b'),('Proteína vegetal',r'vegan|plant|pea\b|soy|soja|rice|hemp|vegeta|pois|chanvre|erbsen|legume'),('Proteína de res',r'\bbeef\b'),('Proteína de huevo',r'\begg\b|albumin'),('Proteína whey isolate',r'isolat|isolad|aislad|\biso|zero carb'),('Proteína whey',r'whey|lactoserum|molke|suero|siero|wei')]
BAD=re.compile(r'\b(bar|barre|riegel|bars|cookie|pancake|oat|porridge|creatin|bcaa|eaa|gainer|mass|collagen|kollagen|colageno|gelatin|sampler?|probe)\w*\b')
FL=set('chocolate choco chocolat vanilla vanille vainilla vanila strawberry fraise fresa cookies cookie cream creme banana unflavoured unflavored neutral natural nature caramel salted coffee mocha cappuccino hazelnut peanut butter double milk white dark flavour flavor powder polvo poudre pulver sabor gout gusto geschmack and with mit au a la de the y con fudge brownie rich delicious french birthday cake cinnamon coconut raspberry berry blueberry cherry mango'.split())
fl=lambda s:float(s) if s else 0
G=collections.defaultdict(list);show=collections.defaultdict(collections.Counter);seen=set()
for r in csv.DictReader(open(sys.argv[1],encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
    try:k,p,c,f=(float(r[x]) for x in('energy-kcal_100g','proteins_100g','carbohydrates_100g','fat_100g'))
    except ValueError:continue
    n=nz(r['product_name']);t=n+' '+nz(r['generic_name'])+' '+nz(r['categories_tags'])
    if not(300<=k<=440 and 45<=p<=97 and c>=0 and f>=0 and p+c+f<=103 and abs(4*p+4*c+9*f-k)<45) or BAD.search(n):continue
    b=re.sub(r'[®™©]','',r['brands'].split(',')[0]).strip(' .-"');q=ky(b);q=JOIN.get(q,q)
    if len(q)<2 or len(b)>32 or q in NOB or q.isdigit() or not re.search('[a-z]',q) or re.search(r'[^\x00-\u024f’]',b):continue
    ty=next((a for a,x in TY if re.search(x,n)),None) or next((a for a,x in TY if re.search(x,t)),None)
    if not ty:continue
    if (q,n,round(k),round(p)) in seen:continue
    seen.add((q,n,round(k),round(p)));show[q][b]+=1
    w=[x for x in re.findall(r'[a-z0-9%+]+',n.replace(nz(b),' ')) if x!='%']
    g=fl(r['serving_quantity']) if re.fullmatch(r'[\d.]+',r['serving_quantity'] or '') else 0
    G[q].append((ty,w,[k,p,c,f,min(fl(r['fiber_100g']),c+15)],g,'mexico' in r['countries_tags'],fl(r['unique_scans_n'])))
out=[]
for q,L in G.items():
    b={'myprotein':'MyProtein'}.get(q) or show[q].most_common(1)[0][0]
    if len(L)<2 and not any(x[4] for x in L):continue
    pre=collections.Counter()
    for x in L:
        for n in range(2,6):
            if len(x[1])>=n:pre[tuple(x[1][:n])]+=1
    gr=collections.defaultdict(list)
    for x in L:
        gr[x[0]].append(x)
        o=[pr for n in range(5,1,-1) for pr in [tuple(x[1][:n])] if len(x[1])>=n and pre[pr]>=4 and not set(pr)&FL and not pr[-1].isdigit() and len(pr)-sum(y in('whey','protein','isolate','100%','100','proteine','proteina','iso') for y in pr)>0]
        if o:gr[('',' '.join(o[0]))].append(x)
    for t,A in gr.items():
        md=[st.median(y[2][j] for y in A) for j in range(5)];s=[y[3] for y in A if 15<=y[3]<=60];g=round(st.median(s)) if s else 30
        nm=t if isinstance(t,str) else t[1].capitalize()+('' if re.search('whey|prote|isol|casein',t[1]) else ' protein')
        out.append((b,nm,md,g,len(A),sum(y[5] for y in A)))
out.sort(key=lambda o:(-o[4],o[0],o[1]))
f1=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
with open(D+'/proteinas.txt','w',encoding='utf8') as h:
    h.write('# Mediana por marca de las proteínas en polvo de Open Food Facts (ODbL). Lo genera datos/prote.py. Marca;nombre;kcal,proteína,carbohidratos,grasa,fibra por 100 g;gramos por porción;productos resumidos\n')
    for b,n,m,g,c,_ in out:h.write(f"{b.replace(';',' ')};{n};{','.join(map(f1,m))};{g};{c}\n")
print(len(out),'renglones',len({ky(o[0]) for o in out}),'marcas',sum(len(v) for v in G.values()),'productos')
