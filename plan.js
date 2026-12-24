// Gimnasios, color e intensidad de cada día, método de entrenamiento, ajuste con los comentarios y actualización de datos guardados.
const VER=2,cln=o=>JSON.parse(JSON.stringify(o)),nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const uniq=a=>[...new Set(a)],lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(/^\W*h?i(?!e)/i.test(a.at(-1))?' e ':' y ')+a.at(-1);
/* ---- Datos de versiones anteriores: solo se agrega, nunca se borra ---- */
function migrate(p){if(!p||p.v>=VER&&p.gyms&&p.gyms.length)return false;
 if(!p.gyms||!p.gyms.length){const g=p.place=='g';p.gyms=[{id:'g1',n:g?'Mi gimnasio':'Mi casa',place:g?'g':'c',eq:[...(p.eq||PRESET[p.place]||[])],sw:{...(p.sw||{})},w:{},rt:[],...(p.eq?{}:{nq:1})}];p.gym='g1'}
 if(!p.gym)p.gym=p.gyms[0].id;if(p.cur==null&&p.nu==null)p.nu=1;p.v=VER;return true}
/* ---- Equipo y ejercicios propios ---- */
const G2={pecho:'pecho',espalda:'espalda',hombro:'hombro',biceps:'biceps',triceps:'triceps',core:'core',gluteo:'gluteo',cuad:'pierna',isq:'pierna',pant:'pierna',cardio:'cardio'};
const SF={f:[0,13],hm:'o',ar:[-1,-61,30],th:FW,ep:[-1,0,.1],fy:12};
function regCustom(p){const cl_=t=>String(t||'').replace(/[<>&"]/g,'');for(const q of(p&&p.cq)||[])EQN2[q.id]=cl_(q.n);
 const L=(p&&p.cx)||[];for(let i=EX.length-1;i>=0;i--)if(EX[i].cx&&!L.some(x=>x.id==EX[i].id)&&!EX[i].old){EX[i].old=1}
 for(const x of L){const b=exBy[x.b],c=x.g=='cardio';let e;const o={id:x.id,n:cl_(x.n),need:(x.eq||[]).join(' '),cx:1,xt:1,old:x.old?1:0,l:0},tx=cl_(x.st);
  if(b)e={...b,...o,base:b.id,k:x.w?b.k||.3:0,...(x.w&&!b.k?{nk:1}:{})};
  else e={...o,base:'',s:c?'cd':FSL[x.g][0],g:G2[x.g],sec:'',mu:c?'quad':FMU[x.g],m2:'',p3:'',e:'no',k:x.w?.3:0,nk:x.w?1:0,inc:2,av:'',cp:x.cp?1:0,ph:[''],hold:0,ts:[2,2],d:SF,F:[{h:[-1,102.3],t:0},{h:[-1,102],t:.6}],st:tx?[tx]:['Muévete con control y en un rango cómodo.','Termina cada serie con técnica limpia.'],er:['Usar impulso','Cortar el recorrido']};
  if(x.w&&e.e=='no')e.e=(x.eq||[]).includes('bar')||(x.eq||[]).includes('ez')?'bar':(x.eq||[]).includes('kb')?'kb':(x.eq||[]).includes('db')?'db':'maq';if(x.u=='s')e.tm='s';else if(x.u=='m')e.tm='m';else delete e.tm;if(tx&&b)e.st=[tx,...b.st];
  const j=EX.findIndex(q=>q.id==x.id);if(j<0)EX.push(e);else EX[j]=e;exBy[x.id]=e}}
/* ---- Gimnasios ---- */
const gymOf=(p,days,k)=>{const L=p.gyms||[],d=days&&days[k]||{},id=k&&((d.wo||{}).g||d.gym||(p.gd||{})[wd(k)])||p.gym;return L.find(g=>g.id==id)||L.find(g=>g.id==p.gym)||L[0]||{id:'',n:'',place:p.place,eq:eqOf(p),sw:p.sw||{},w:{}}};
// el perfil conserva eq y sw del lugar principal para que todo lo anterior siga funcionando
const syncGym=p=>{const g=(p.gyms||[]).find(x=>x.id==p.gym);if(g){p.eq=[...g.eq];p.sw={...(g.sw||{})};p.place=g.place}};
const painOn=(p,k)=>(p.pain||[]).filter(x=>x.from<=k&&x.to>=k);
// perfil visto desde un día: con el equipo del lugar, las molestias activas y el color de ese día
function pAt(p,days,k){const g=gymOf(p,days,k),z=painOn(p,k).filter(x=>x.k!='doms'),t=tone(p,days,k);return{...p,eq:g.eq||[],sw:g.sw||{},lim:uniq([...(p.lim||[]),...z.filter(x=>x.lv>=6).map(x=>x.z)]),_g:g,_z:z.filter(x=>x.lv>=4&&x.lv<6).map(x=>x.z),_dm:painOn(p,k).filter(x=>x.k=='doms').map(x=>x.z),_t:t?t.c:'n',...((days[k]||{}).tl?{_tl:days[k].tl}:{})}}
const near=(L,w)=>{const a=[...L].sort((x,y)=>x-y),o=a.filter(x=>x<=w*1.03);return o.length?o.at(-1):a[0]};
const wList=(p,e)=>{const q=(p._g||{}).w||{};return e.e=='db'&&q.db&&q.db.length?q.db:e.e=='kb'&&q.kb&&q.kb.length?q.kb:null};
// ajusta el peso a lo que hay en el lugar donde entrena
function fit(p,e,w){const L=wList(p,e),q=(p._g||{}).w||{};if(L)return near(L,w);if(e.e=='bar'){if(q.bar)w=Math.max(q.bar,w);if(q.barm)w=Math.min(q.barm,w)}return w}
const nextW=(p,e,w)=>{const L=wList(p,e),q=(p._g||{}).w||{};if(L)return[...L].sort((a,b)=>a-b).find(x=>x>w+.01)||0;if(e.e=='bar'&&q.barm&&w>=q.barm)return 0;return null};
const lightKit=p=>{const g=(p.gyms||[]).find(x=>x.id==p.gym)||{eq:eqOf(p),w:{}},q=g.eq||[],big=['bar','smith','cab','lat','legp','chestm','rowm'].some(x=>q.includes(x)),mx=Math.max(0,...((g.w||{}).db||[]));return!big&&(!q.includes('db')||mx>0&&mx<=(p.sex=='h'?12.5:8))};
/* ---- Qué toca cada día ---- */
const tplG=t=>uniq(TPL[t][1].split(' ').slice(0,6).map(s=>SG[s])).filter(g=>g&&g!='core');
const PRE={emp:['pecho','hombro','triceps'],jal:['espalda','biceps'],pie:['cuad','isq','gluteo','pant'],sup:['pecho','espalda','hombro','biceps','triceps'],cue:['pecho','espalda','hombro','cuad','isq','gluteo']},PREN={emp:'Empuje',jal:'Jalón',pie:'Pierna',sup:'Tren superior',cue:'Cuerpo completo'};
function planAt(p,days,k){const d=days[k]||{};if(d.tp=='rest')return null;if(d.tp&&TPL[d.tp]){const j=WEEK[p.days.length].indexOf(d.tp);return{t:d.tp,i:Math.max(0,j),ov:1}}return tplFor(p,k)}
const ovl=(t,gs)=>{const a=tplG(t);return a.filter(g=>gs.includes(g)).length/a.length};
// músculos trabajados en un día, registrados o contados por la persona
const trainedOn=(p,days,k)=>{const d=days[k]||{},o=[...((d.ext||{}).g||[])];if(d.wo)for(const e of d.wo.ex)if(exBy[e.id]&&e.sets.filter(s=>s.ok).length>1){const g=fg(exBy[e.id]);if(g)o.push(g)}return uniq(o)};
// elige en qué sesión empezar para no repetir músculos entrenados hace menos de 48 horas
function pickRot(p,days,k0){const n=p.days.length,W=WEEK[n],q={...p,rots:[]};let bst=null;for(let r=0;r<n;r++){const done={};for(let i=0;i<4;i++){const k=addD(k0,-i);done[k]=(((days[k]||{}).ext||{}).g||[]).concat(trainedOn(p,days,k))}let s=0,c=0;for(let i=0;i<8&&c<3;i++){const k=addD(k0,i);if(((days[k]||{}).ext||{}).g&&i==0)continue;const t=tplFor(q,k);if(!t)continue;const u=W[(t.o+r)%n],g=tplG(u);for(const[gap,w]of[[1,2],[2,.6]])s+=w*g.filter(x=>(done[addD(k,-gap)]||[]).includes(x)).length/(c+1);done[k]=(done[k]||[]).concat(g);c++}if(!bst||s<bst.s-.01)bst={n:r,s}}return bst.n}
/* Si ya entrenó un grupo que tocaba hoy, cambia la sesión con otra de la semana. Devuelve lo que hizo. */
function rearrange(p,days,k,gs,put){const t=planAt(p,days,k);if(!t||ovl(t.t,gs)<.34)return null;const end=addD(monday(k),6),fut=[];for(let x=addD(k,1);x<=end;x=addD(x,1)){const q=planAt(p,days,x);if(q&&!(days[x]||{}).wo)fut.push({k:x,t:q.t})}
 const c=fut.filter(x=>ovl(x.t,gs)<ovl(t.t,gs)-.2).sort((a,b)=>ovl(a.t,gs)-ovl(b.t,gs)||(a.k<b.k?-1:1))[0];
 if(c){put(k,{tp:c.t});put(c.k,{tp:t.t});return{a:c.t,b:t.t,k:c.k}}
 const alt=uniq(WEEK[p.days.length].concat(['ps','pl','le'])).filter(x=>ovl(x,gs)<.2)[0];if(alt){put(k,{tp:alt});return{a:alt}}put(k,{tp:'rest'});return{rest:1}}
/* ---- Colores: rojo al máximo, naranja normal, verde relajado ---- */
const PAT={2:'nr',3:'rvn',4:'rnvr',5:'rnvnr',6:'rnrvnv'},DWN={r:'n',n:'v',v:'v'};
const TN={r:{n:'Al máximo',c:'#e5383b',x:'Busca tu mejor marca. Deja 1 repetición en reserva y lleva la última serie de cada ejercicio hasta 0 o 1.'},n:{n:'Ritmo normal',c:'#f08a24',x:'Termina cada serie con unas 2 repeticiones en reserva.'},v:{n:'Relajado',c:'#7ed957',x:'Una serie menos por ejercicio, cerca de 10 % menos peso y 3 o 4 repeticiones en reserva.'}};
function tone(p,days,k){const t=planAt(p,days,k),d=days[k]||{};if(d.wo&&d.wo.c)return{c:d.wo.c,why:d.wo.cy||[]};if(!t)return null;if(d.ez)return{c:d.ez,why:['Lo ajustaste tú o tu coach.'],own:1};
 const D=[...p.days].sort((a,b)=>a-b),i=D.indexOf(wd(k)),why=[];let c=i<0?'n':PAT[D.length][i];const base=c,dn=(m,y)=>{for(let j=0;j<m;j++)c=DWN[c];why.push(y)};
 why.push(c=='r'?'Es de las sesiones en las que llegas más descansado.':c=='v'?'Te deja recuperarte entre sesiones exigentes.':'Suma trabajo sin agotarte.');
 if(c=='r'&&(soft(p)||p.age>=65))dn(1,'Por tu perfil de salud no marcamos días al máximo.');
 const st=p.st0&&p.st0>p.start?p.st0:p.start,n0=dayNo(k)-dayNo(st);if(c=='r'&&(p.lvl==0||p.cur=='no'||p.met=='base')&&n0>=0&&n0<14)dn(1,p.cur=='no'?'Estás retomando: las primeras 2 semanas van sin días al máximo.':'Las primeras 2 semanas son para aprender la técnica.');
 const now=key(new Date());if(k<=addD(now,1)&&k>=now){const ks=[1,2].map(x=>addD(k,-x)),fb=ks.map(x=>(days[x]||{}).fb).find(Boolean);
  if(d.sleep&&d.sleep<6)dn(1,`Dormiste ${nf(d.sleep,1)} horas.`);
  if(fb&&(fb.e>=5&&fb.en===0))dn(2,'La sesión pasada fue al límite y llegaste con poca energía.');else if(fb&&(fb.e>=5||fb.en===0)&&c!='v')dn(1,fb.e>=5?'La sesión pasada te exigió al límite.':'La sesión pasada llegaste con poca energía.');
  const gs=trainedOn(p,days,ks[0]);if(c=='r'&&ovl(t.t,gs)>=.5)dn(1,'Trabajaste estos músculos hace menos de 48 horas.')}
 if(c=='r'&&painOn(p,k).some(x=>x.lv>=4))dn(1,'Tienes una molestia activa.');
 return{c,why:c==base?why:why.slice(1),base}}
/* ---- Descanso: en compuestos llevados cerca del límite, 2 minutos no alcanzan para repetir las mismas repeticiones ---- */
const bigE=e=>e.cp&&e.k>0&&(e.s=='sq'||e.s=='hi'||e.e=='bar'&&['pu','pi','ro','sh','gl'].includes(e.s));
function restOf(p,e,o){const m=p.met||'',t=p._t||'n',mn=p._tl?p._tl.m:p.min;if(!o.rest||e.tm||soft(p)||p.age>=65||m=='ss'||m=='lig')return o.rest;
 if(e.cp&&e.g!='cardio'){const hard=t=='r'||m=='hit'&&t!='v';if(hard)return Math.max(o.rest,mn<=45?(bigE(e)?180:150):bigE(e)&&mn>60?210:180);if(t=='n'&&bigE(e))return Math.max(o.rest,mn<=45?120:150)}else if(t=='r')return Math.max(o.rest,90);return o.rest}
// si la última vez se cayeron las repeticiones con el mismo peso, esta vez descansa más
function restHist(p,e,s,h){if(!h||!s.rest||e.tm||restPref(p,e)||s.rir>3||soft(p)||p.met=='ss'||p.met=='lig')return;const a=h.s[0],L=h.s.filter(x=>(x.w||0)==(a.w||0)),d=a.r-Math.min(...L.map(x=>x.r)),t=e.cp?180:120;if(L.length>1&&d>=3&&d/a.r>=.2&&s.rest<t)return{rest:t,rn:`La última vez bajaste de ${a.r} a ${a.r-d} repeticiones con el mismo peso. Hoy descansas más para que no pase.`}}
// preferencia guardada: por ejercicio, para compuestos (cp) o para los demás (is)
const restPref=(p,e)=>((p.ov||{})[e.id]||{}).rest||(e.tm=='m'?0:(p.rst||{})[e.cp?'cp':'is'])||0;
/* ---- Series, repeticiones y esfuerzo según método, color, molestias y lo aprendido ---- */
function adj(p,e,o){const m=p.met||'',t=p._t||'n',g=fg(e),S0=soft(p)||p.age>=65;o.rir=2;
 if(o.u=='min'){if(t=='v')o.hi=Math.max(o.lo,15);return o}
 if(!S0&&!e.tm){if(m=='hit'){o.sets=e.cp?2:1;if(e.k){o.lo=6;o.hi=10}o.rest=e.cp?180:150}
  else if(m=='dup'&&e.k&&e.s!='ca'&&e.s!='co'){if(t=='r'&&e.cp){o.lo=4;o.hi=8;o.rest=180}else if(t=='v'){o.lo=12;o.hi=15;o.rest=75}else{o.lo=8;o.hi=12}}
  else if(m=='lig'){o.lo=12;o.hi=25;o.rest=Math.min(o.rest,75)}else if(m=='ss')o.rest=Math.min(o.rest,60)}
 const a=(p.ad||{})[g]||0;if(a&&!S0){const n=(a>1||a==1&&e.cp)?1:(a<-1||a==-1&&!e.cp)?-1:0;if(n){const s=cl(o.sets+n,1,6);if(s!=o.sets){o.sets=s;o.foc=n>0?`Una serie extra de ${FOC[g].toLowerCase()} por tus comentarios.`:`Una serie menos de ${FOC[g].toLowerCase()} por tus comentarios.`}}}
 o.rest=restOf(p,e,o);o.ra=o.rest;const rp=restPref(p,e);if(rp)o.rest=rp;const ov=(p.ov||{})[e.id];if(ov&&(ov.sets||ov.lo)){if(ov.sets)o.sets=ov.sets;if(ov.lo){o.lo=ov.lo;o.hi=Math.max(ov.lo,ov.hi||ov.lo+4)}o.foc='Ajuste que hiciste con tu coach.'}
 if(t=='r')o.rir=p.lvl&&!S0?1:2;else if(t=='v'){o.sets=Math.max(o.sets>2?2:1,o.sets-1);o.rir=4;o.lt=m=='dup'?1:.9;if(e.tm=='s')o.hi=Math.round(o.hi*.8)}
 if(p._tl&&p._tl.c&&!e.tm)o.sets=Math.min(o.sets,p._tl.c);
 if(m=='hit'&&t!='v')o.rir=t=='r'?0:1;if(m=='lig'&&t!='v')o.rir=1;if(m=='base')o.rir=Math.max(2,o.rir);
 const z=(p._z||[]).filter(x=>e.av.includes(x));if(z.length){o.sets=Math.max(1,o.sets-1);o.lt=Math.min(o.lt||1,.8);o.rir=4;o.foc=`Bajamos carga por tu molestia de ${ZN[z[0]].toLowerCase()}.`}
 if((p._dm||[]).includes(g)){o.lt=Math.min(o.lt||1,.9);o.rir=Math.max(3,o.rir);o.foc=`Un poco más ligero por tus agujetas de ${FOC[g].toLowerCase()}.`}
 return o}
// minutos que toma la rutina con sus descansos: series, descansos, cambios de aparato y calentamiento
const secT=s=>s>=60?`${Math.floor(s/60)}:${pad(s%60)}`:`${s} s`,minT=s=>s<60?`${s} segundos`:s%60?`${Math.floor(s/60)}:${pad(s%60)} minutos`:s==60?'1 minuto':`${s/60} minutos`;
function estMin(p,ids){let t=300,pr=p.met=='ss'?pairs(ids):{};for(const i of ids){const e=exBy[i];if(!e)continue;const r=scheme(p,e);if(r.u=='min'){t+=r.lo*60;continue}const w=(r.u=='s'?r.hi:Math.round((r.lo+r.hi)/2)*3.5+8)*(e.side?2:1);t+=r.sets*w+(r.sets-(pr[i]?.5:1))*(pr[i]?r.rest/2:r.rest)+75}return Math.round(t/300)*5}
/* ---- Método según la encuesta ---- */
function pickMethod(p){const R={},add=(id,s,y)=>{const r=R[id]=R[id]||{id,s:0,y:[]};r.s+=s;if(y&&s>0)r.y.push(y)},S0=soft(p)||p.age>=65,L=p.lvl,mn=p.min;
 add('mod',3);add('base',0);add('fza',-1);add('dup',0);add('hit',-1);add('ss',0);add('lig',-1);
 if(S0){add('base',12,has(p,'preg')||soft(p)?'Por tu salud conviene un esfuerzo cómodo y pocas series.':'Desde los 65 años priorizamos técnica y constancia sin llegar al límite.')}
 if(L==0){add('base',8.5,'Estás empezando: la técnica y la constancia van primero.');add('hit',-6);add('dup',-3);add('fza',-3)}
 if(p.cur=='no'&&L==0)add('base',1);
 if(p.goal=='fuerza'){add('fza',5,'Tu objetivo es fuerza y ahí rinden más las cargas altas.');if(L)add('dup',L>1?6:4.5,'Buscas fuerza y ya tienes experiencia: ondular la carga rindió más en personas entrenadas.');add('ss',-3);add('lig',-1.5)}
 if(['musculo','recomp','grasa'].includes(p.goal)){add('mod',2,'Para ganar o conservar músculo lo que más pesa es el volumen semanal.');if(p.goal!='musculo')add('ss',.8)}
 if(mn>=60){add('mod',1.2,`Con ${mn} minutos te alcanza el tiempo para el volumen que más hace crecer.`)}
 if(mn<=45){add('ss',mn<=30?3.8:2.6,`Con ${mn} minutos por sesión, alternar ejercicios da resultados parecidos en menos tiempo.`);add('hit',mn<=30?2.5:1,'Pocas series caben en sesiones cortas.')}
 if(p.days.length>=4)add('mod',.8);
 if(p.pref=='int'){add('hit',7,'Prefieres pocas series muy intensas.')}if(p.pref=='mod')add('mod',3,'Prefieres un volumen moderado y constante.');if(p.pref=='var')add('dup',3.6,'Te gusta que las sesiones cambien.');
 const ob=p.obst||[];if(ob.includes('tiempo')){add('ss',2,'Lo que más te frena es el tiempo.');add('hit',.8)}if(ob.includes('estanc')&&L){add('dup',2.4,'Te sientes estancado: variar la carga da un estímulo distinto.')}
 if(p.slp!=null&&p.slp<2&&p.slp==0||p.strs==2){add('hit',-2.5);add('mod',.5)}
 if((p.lim||[]).length>1||painOn(p,key(new Date())).some(x=>x.lv>=5)){add('hit',-2.5);add('fza',-1)}
 if(lightKit(p)&&p.goal!='fuerza')add('lig',L?6.2:3,'En tu lugar de entrenamiento el peso disponible es ligero, así que conviene acercarse más al límite con más repeticiones.');
 return Object.values(R).sort((a,b)=>b.s-a.s)}
/* ---- Superseries: empareja ejercicios vecinos que no compiten ---- */
function pairs(ids){const o={},free=i=>i!=null&&o[ids[i]]==null&&exBy[ids[i]]&&exBy[ids[i]].tm!='m';for(let i=0;i<ids.length;i++){if(!free(i))continue;const a=exBy[ids[i]],A=uniq((a.mu+' '+a.m2).split(' '));for(let j=i+1;j<Math.min(ids.length,i+4);j++){if(!free(j))continue;const b=exBy[ids[j]];if(b.mu.split(' ').some(m=>A.includes(m))||a.mu.split(' ').some(m=>(b.m2||'').split(' ').includes(m))||a.e=='bar'&&b.e=='bar')continue;o[ids[i]]=ids[j];o[ids[j]]=ids[i];break}}return o}
/* ---- Lo que cambia con el panel del final ---- */
const FBT={bien:'Todo bien',lig:'El peso se sintió ligero',pes:'El peso se sintió pesado',tie:'Me faltó tiempo',con:'Me costó concentrarme',tec:'Dudé de la técnica',dor:'Dormí mal',com:'Llegué con hambre',lle:'El gimnasio estaba lleno',nog:'Un ejercicio no me gustó'};
const readPain=t=>{const q=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(!/duel|dolor|dolio|molest|punza|lastim|calambr|tiron/.test(q)||/(sin|no (me |hubo |tuve |senti )?(dolio|duele|dolor|molest\w*))/.test(q))return null;for(const[z,r]of[['r',/rodilla/],['e',/lumbar|espalda baja|cintura|espalda/],['h',/hombro/],['c',/codo/],['m',/muneca|mano/],['n',/cuello|cervical/],['d',/cadera|ingle/],['t',/tobillo/]])if(r.test(q))return z;return null};
function addPain(p,k,z,lv,kd='artic'){p.pain=(p.pain||[]).filter(x=>!(x.z==z&&x.to>=k));p.pain.push({z,lv,k:kd,from:k,to:addD(k,kd=='doms'?3:lv>=6?10:7)});p.pain=p.pain.slice(-30)}
function learn(p,days,k){const d=days[k],f=d.fb,w=d.wo,ch=[],say=(t,s)=>ch.push([t,s||'autorrep']);p.ad=p.ad||{};const dw_=[],up_=[],nx_=[],wt_=[],old=Object.keys(days).filter(x=>x<k&&days[x].fb).sort().reverse();
 for(const g in f.v||{}){const v=f.v[g],n=FOC[g].toLowerCase(),a=p.ad[g]||0;if(!v)continue;
  if(v>0){if(a>-2){p.ad[g]=a-1;dw_.push(n)}else say(`${FOC[g]} ya está en su volumen mínimo. Si sigue siendo demasiado, revisa tu sueño o cambia de método.`,'minimo')}
  else{const pr=old.map(x=>(days[x].fb.v||{})[g]).find(x=>x!=null);if(f.e>=5||f.en===0)wt_.push(n);else if(a<2&&(pr<0||f.e<=2)){p.ad[g]=a+1;up_.push(n)}else if(a>=2)say(`${FOC[g]} ya tiene el volumen extra máximo. Acércate más al límite en la última serie.`,'pelland');else nx_.push(n)}}
 if(dw_.length)say(`Bajamos una serie en ejercicios de ${lst(dw_)}: sentiste que fue demasiado.`);if(up_.length)say(`Sumamos una serie en ejercicios de ${lst(up_)}.`,'pelland');if(nx_.length)say(`Anotado: si la próxima vez también te falta trabajo de ${lst(nx_)}, sumamos una serie.`);if(wt_.length)say(`Pediste más ${lst(wt_)}, pero hoy terminaste muy exigido. Esperamos a la próxima para subir.`);
 const T=f.tags||[];if(w&&T.includes('lig')){let n=0;for(const e of w.ex)if(!e.rpe&&e.sets.some(s=>s.ok)&&exBy[e.id]&&exBy[e.id].k){e.rpe='f';n++}if(n)say('Subimos el peso la próxima vez en los ejercicios que no calificaste.','rir')}
 if(w&&T.includes('pes')){let n=0;for(const e of w.ex)if(!e.rpe&&e.sets.some(s=>s.ok)&&exBy[e.id]&&exBy[e.id].k){e.rpe='x';n++}if(n)say('Mantenemos o bajamos el peso la próxima vez en lo que se sintió pesado.','autoreg')}
 if(T.includes('tie')){p.tie=(p.tie||0)+1;if(p.tie>=2&&(p.met||'mod')!='ss'&&!soft(p)){p.sug='ss';say('Van varias sesiones sin tiempo suficiente. Te sugerimos superseries: resultados parecidos en menos tiempo.','super')}else say('La próxima vez empieza por los 3 primeros ejercicios: son los que más aportan.','minimo')}
 if(T.includes('nog')&&f.no&&exBy[f.no]){p.no=uniq([...(p.no||[]),f.no]);say(`Sacamos ${exBy[f.no].n.toLowerCase()} de tu plan y ponemos otro que trabaje lo mismo.`,'var')}
 const z=(f.pain||[]);for(const x of z)addPain(p,k,x.z,x.lv);const rz=!z.length&&f.x?readPain(f.x):null;if(rz){const lv=typeof Mente=='object'&&Mente.painLv(f.x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))||4;addPain(p,k,rz,lv);z.push({z:rz,lv})}
 for(const x of z)say(x.lv>=6?`Evitamos ejercicios que cargan ${ZN[x.z].toLowerCase()} por 10 días.`:x.lv>=4?`Bajamos la carga en ejercicios que cargan ${ZN[x.z].toLowerCase()} por 7 días.`:`Vigilamos tu ${ZN[x.z].toLowerCase()}. Con molestia leve sigues entrenando.`,PAINR[x.z].s[0]);
 if(f.e>=5||f.en===0)say('Tu próxima sesión baja un nivel de intensidad para que te recuperes.','fallo48');
 if(!ch.length)say('Tu plan va bien así. Seguimos subiendo repeticiones y peso con tus registros.','over');
 f.ch=ch;p.lg=[...(p.lg||[]),...ch.map(c=>({k,x:c[0]}))].slice(-40);return ch}
/* ---- Resumen de la semana ---- */
function report(p,days,m,now){const kg=(()=>{for(const k of Object.keys(days).sort().reverse())if(days[k].weight&&k<=addD(m,6))return days[k].weight;return p.kg})(),w=week(p,days,m,now,kg),pv=week(p,days,addD(m,-7),now,kg),a=advice(p,days,w,pv,now),ok=[...a.ok],fix=a.fix.map(f=>({t:f.t,x:f.x,s:f.src})),ks=[...Array(7)].map((_,i)=>addD(m,i)),fb=ks.map(k=>(days[k]||{}).fb).filter(Boolean),tca=has(p,'tca');
 const rd=ks.filter(k=>((days[k]||{}).wo||{}).done&&days[k].wo.c=='r');if(rd.length)ok.push(rd.length==1?'Cumpliste tu día al máximo.':`Cumpliste ${rd.length} días al máximo.`);
 if(w.kgv&&pv.kgv&&w.kgv>pv.kgv*1.03)ok.push(`Moviste ${Math.round((w.kgv/pv.kgv-1)*100)} % más kilos que la semana anterior.`);
 if(fb.length>1&&fb.length>=w.done.length)ok.push('Dejaste comentarios en todas tus sesiones: con eso ajustamos mejor.');
 const ef=avg(fb.map(f=>f.e));if(fb.length>1&&ef>=4.5)fix.unshift({t:'Llegaste al límite casi siempre',x:'Tu esfuerzo promedio fue muy alto. Respeta los días verdes y duerme 7 horas o más: el fallo repetido alarga la recuperación.',s:'fallo48'});
 const lw=fb.filter(f=>f.en===0).length;if(lw>1)fix.push({t:'Varias sesiones con poca energía',x:'Come algo con carbohidrato 1 o 2 horas antes y revisa tu hora de dormir. Mientras, tus colores bajan un nivel.',s:'sleep'});
 const pz=uniq((p.pain||[]).filter(x=>x.to>=m&&x.from<=addD(m,6)&&x.k!='doms').map(x=>x.z));if(pz.length)fix.push({t:`Cuida ${lst(pz.map(z=>'tu '+ZN[z].toLowerCase()))}`,x:PAINR[pz[0]].t[1],s:PAINR[pz[0]].s[0]});
 return{w,pv,ok:tca?ok.filter(x=>!/prote|peso|cintura/i.test(x)):ok,fix:tca?fix.filter(f=>!/prote|com|peso|cintura/i.test(f.t)):fix,ef,fb}}
/* ---- Base de datos personal: qué responde mejor en cada persona ---- */
function insight(p,days){const D=Object.keys(days).filter(k=>days[k].wo&&days[k].wo.done&&setsOk(days[k].wo)).sort(),o=[],sl=[[],[]],hr={},md=[];
 for(const k of D){const w=days[k].wo,min=(w.done-w.start)/6e4;if(key(new Date(w.start))!=k)continue;if(min>8&&min<200)md.push(min);let g=0,n=0;for(const e of w.ex){const x=exBy[e.id],s=e.sets.filter(q=>q.ok);if(!x||!s.length||x.tm=='m')continue;const h=hist(days,e.id,k)[0];if(!h)continue;n++;if(best(x,s)>best(x,h.s)*1.003)g++}if(n>1){const r=g/n;if(days[k].sleep)sl[days[k].sleep>=7?1:0].push(r);const q=new Date(w.start).getHours(),b=q<12?'mañana':q<18?'tarde':'noche';(hr[b]=hr[b]||[]).push(r)}}
 if(sl[0].length>2&&sl[1].length>2)o.push(`Mejoras en ${Math.round(avg(sl[1])*100)} % de tus ejercicios cuando duermes 7 horas o más, y en ${Math.round(avg(sl[0])*100)} % cuando duermes menos.`);
 const H=Object.entries(hr).filter(([,a])=>a.length>2).sort((a,b)=>avg(b[1])-avg(a[1]));if(H.length>1)o.push(`Rindes mejor por la ${H[0][0]}.`);if(md.length>2)o.push(`Tus sesiones duran ${Math.round(avg(md))} minutos en promedio.`);
 const gr={};for(const id of uniq(D.flatMap(k=>days[k].wo.ex.map(e=>e.id)))){const e=exBy[id];if(!e||e.tm)continue;const h=hist(days,id);if(h.length<3)continue;const a=best(e,h.at(-1).s),b=best(e,h[0].s);if(a>0)(gr[fg(e)]=gr[fg(e)]||[]).push(b/a-1)}
 const Q=Object.entries(gr).map(([g,a])=>[g,avg(a)]).sort((a,b)=>b[1]-a[1]);if(Q.length)o.push(`Tu grupo que más avanza es ${FOC[Q[0][0]].toLowerCase()}: ${Math.round(Q[0][1]*100)} % desde tu primer registro.`);if(Q.length>2&&Q.at(-1)[1]<.02)o.push(`${FOC[Q.at(-1)[0]]} casi no ha cambiado. Es buen candidato para darle prioridad.`);
 return{n:D.length,o,gr:Q,fb:Object.keys(days).filter(k=>days[k].fb).length}}
