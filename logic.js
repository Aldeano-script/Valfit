// Lógica sin interfaz: metas, rutina, peso sugerido y menú.
const exBy=Object.fromEntries(EX.map(e=>[e.id,e])),fdBy=Object.fromEntries(FOOD.map(f=>[f.id,f])),mlBy=Object.fromEntries(MEAL.map(m=>[m.id,m]));
const pad=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,toD=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)},addD=(k,n)=>{const d=toD(k);d.setDate(d.getDate()+n);return key(d)},dayNo=k=>Math.round(Date.UTC(...k.split('-').map((v,i)=>i==1?v-1:+v))/864e5),wd=k=>(toD(k).getDay()+6)%7,monday=k=>addD(k,-wd(k));
const rnd=(v,s)=>Math.round(v/s)*s,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),nf=(v,d=0)=>Number(v).toLocaleString('es-MX',{maximumFractionDigits:d});
const has=(p,k)=>(p.health||[]).includes(k);
// Modo guía: sin calorías ni metas numéricas de comida
const guide=p=>has(p,'tca')||has(p,'preg')||has(p,'ren')||p.age<18;
const soft=p=>has(p,'heart')||has(p,'dizzy')||has(p,'preg');
function targets(p,kg){
 const bmi=kg/(p.cm/100)**2,bmr=10*kg+6.25*p.cm-5*p.age+(p.sex=='h'?5:p.sex=='m'?-161:-78);
 const af=[1.2,1.35,1.5,1.65][p.act]+.025*p.days.length,tdee=bmr*af;
 let goal=p.goal,note='',k=tdee;if((goal=='grasa'||goal=='recomp')&&bmi<20){goal='salud';note='Tu peso ya está en la parte baja del rango saludable, así que no aplicamos déficit.'}
 if(goal=='grasa'){const def=Math.min(tdee*.18,kg*.007*7700/7,500);k=Math.max(tdee-def,bmr,p.sex=='h'?1500:1200)}if(goal=='recomp')k=Math.max(tdee-Math.min(tdee*.1,300),bmr,p.sex=='h'?1500:1200);if(goal=='musculo')k=tdee*1.05;if(goal=='fuerza')k=tdee*1.05;
 k=rnd(k,10);const ref=Math.min(kg,27*(p.cm/100)**2),pr=Math.round(ref*(p.age>=65?1.4:goal=='recomp'?2:goal=='grasa'?1.8:goal=='salud'?1.4:1.6)),f=Math.round(k*.28/9),c=Math.round((k-pr*4-f*9)/4);
 return{k,p:pr,f,c,fi:Math.max(25,Math.round(k*.014)),w:p.sex=='h'?8:7,bmr:rnd(bmr,10),tdee:rnd(tdee,10),bmi,note,goal}}
/* ---- Rutina ---- */
const eqOf=p=>p.eq||PRESET[p.place]||[],avail=(p,e)=>{const q=eqOf(p);return!e.need||e.need.split(' ').every(g=>g.split('|').some(x=>q.includes(x)))};
const perHand=e=>(e.eq=='db'||e.eq=='dbv')&&(e.e=='db'||e.e=='kb');
const can=(p,e)=>!e.old&&avail(p,e)&&e.l<=p.lvl&&!(p.lim||[]).some(x=>e.av.includes(x))&&!(e.jump&&(soft(p)||p.age>=65));
// nivel 0: con carga o aparato, 1: ligas, 2: peso corporal o mochila; se usa el mejor nivel disponible
const tier=e=>e.g=='core'||e.id=='pullup'||e.id=='dip_bar'?0:e.e=='band'?1:(e.k&&e.e!='bag')||e.need?0:2;
// tipo de equipo de un ejercicio, para respetar lo que la persona prefiere o no quiere usar
const eqKs=e=>{const n=(e.need||'').split(/[ |]/),c=['cab','lat','rowm'].some(x=>n.includes(x)),s=n.includes('smith')&&e.e=='maq';return c?['cab']:s?['smith','maq']:[e.e=='bag'?'no':e.e]};
const peS=(p,e)=>{const m=p.pe;if(!m||e.g=='cardio')return 0;const v=eqKs(e).map(x=>m[x]||0);return v.includes(-1)?-1:v.includes(1)?1:0};
// los ejercicios agregados en diciembre de 2026 entran a la rotación automática en la siguiente etapa de 4 semanas, para no cambiar la que ya va a la mitad
const XPD='2026-12-24',xpOf=p=>p.start>=XPD?p.start:addD(monday(p.start),(block(p,XPD)+1)*28);
// los de abdomen agregados el 24 de diciembre (v4) también esperan a la siguiente etapa, tengas o no equipo preferido
const XP4='2026-12-25',x4Of=p=>p.start>=XP4?p.start:addD(monday(p.start),(block(p,XP4)+1)*28);
function pool(p,s,k){const nw=e=>!e.xt||e.po&&(e.v4?!!k&&k>=x4Of(p)&&(!p.pe||peS(p,e)>=0):p.pe?peS(p,e)>=0:!!k&&k>=xpOf(p));let a=EX.filter(e=>e.s==s&&nw(e)&&can(p,e)&&!(p.no||[]).includes(e.id));if(!a.length)a=EX.filter(e=>e.s==s&&!e.old&&can(p,e)&&!(p.no||[]).includes(e.id));if(p.pe){const g=a.filter(e=>peS(p,e)>0),b=a.filter(e=>peS(p,e)>=0);a=g.length?g:b.length?b:a}
 // rota solo entre los mejor calificados: compuestos en jalones y con carga cuando la persona ya tiene experiencia
 if(k&&k>=xpOf(p)&&a.length>2){const m=SG[s];if(m){a=[...a].sort((x,y)=>tier(x)-tier(y)||rk(y,m)-rk(x,m));if(s=='ve'&&a.filter(e=>e.cp).length>1)a=a.filter(e=>e.cp);if(p.lvl>0&&!['ve','co'].includes(s)&&a.filter(e=>e.e!='no').length>1)a=a.filter(e=>e.e!='no');if(s=='co'&&k>=x4Of(p)){const v=new Set,x=[],y=[];for(const e of a)(v.has(movOf(e))?y:(v.add(movOf(e)),x)).push(e);a=x.length>2?x:[...x,...y]}const t=rk(a[0],m);a=a.filter((e,i)=>i<3||rk(e,m)>=t-1.6).slice(0,5)}}
 for(const t of[0,1]){const q=a.filter(e=>tier(e)<=t);if(q.length)return q}return a.sort((x,y)=>tier(x)-tier(y))}
/* ---- Enfoque muscular: lo que la persona quiere desarrollar, lo rezagado y lo que ya destaca ---- */
const FOC={pecho:'Pecho',espalda:'Espalda',hombro:'Hombros',biceps:'Bíceps',triceps:'Tríceps',core:'Abdomen',gluteo:'Glúteos',cuad:'Cuádriceps',isq:'Isquiotibiales',pant:'Pantorrillas'};
const FMU={pecho:'chest',espalda:'lat trap',hombro:'delt',biceps:'bi',triceps:'tri',core:'abs obl',gluteo:'glute',cuad:'quad',isq:'ham',pant:'calf'};
const FSL={pecho:['pu','pi'],espalda:['ro','ve'],hombro:['la','sh','re'],biceps:['bi'],triceps:['tr'],core:['co'],gluteo:['gl','hi'],cuad:['sq','lu','qu'],isq:['hm','hi'],pant:['ca']};
const SG={pu:'pecho',pi:'pecho',ro:'espalda',ve:'espalda',sh:'hombro',la:'hombro',re:'hombro',bi:'biceps',tr:'triceps',co:'core',gl:'gluteo',sq:'cuad',lu:'cuad',qu:'cuad',hi:'isq',hm:'isq',ca:'pant'};
const UPR=['pecho','espalda','hombro','biceps','triceps','core'],LWR=['gluteo','cuad','isq','pant','core'],REG={ua:UPR,ub:UPR,la:LWR,lb:LWR,le:LWR,ps:['pecho','hombro','triceps','core'],pl:['espalda','biceps','hombro','core']};
const fg=e=>e.s=='hi'&&e.mu.split(' ')[0]=='glute'?'gluteo':SG[e.s];
const emph=p=>{const w=p.want||[],k=(p.weak||[]).filter(g=>!w.includes(g));return{want:w,weak:k,strong:(p.strong||[]).filter(g=>!w.includes(g)&&!k.includes(g))}};
const CPS=['pu','ro','ve','sh','sq','lu','hi','gl'];
// reparte la semana completa: sube el volumen de las prioridades hacia una meta y con tope de 20 series por músculo
const PLC={};function wplan(p){const kk=JSON.stringify([p.days.length,p.min,p.goal,p.lvl,p.want,p.weak,p.strong,p.age,p.health]);if(PLC[kk])return PLC[kk];const E=emph(p),n={30:4,45:5,60:7,75:8}[p.min],L=p.lvl,ds=WEEK[p.days.length].map(t=>{const s=TPL[t][1].split(' ').slice(0,n);if((['grasa','salud'].includes(p.goal)&&n>4)||(p.goal=='recomp'&&n>5))s[n-1]='cd';return{t,s,ch:0}});
 const st=x=>soft(p)?2:[2,3,4][L]+(CPS.includes(x)&&L<2?1:0),num=g=>ds.reduce((a,d)=>a+d.s.filter(x=>SG[x]==g).length,0),wk=g=>ds.reduce((a,d)=>a+d.s.reduce((b,x)=>b+(SG[x]==g?st(x):0),0),0),boost={},pr=[...E.want,...E.weak],max=n<5?1:2;
 for(const g of pr){const w=E.want.includes(g),b0=wk(g),T=Math.min(w?18:13,Math.max(w?12:8,b0*(w?1.5:1.25)));for(let r=0;r<max&&wk(g)<T;r++)for(const d of[...ds].sort((a,b)=>a.s.filter(x=>SG[x]==g).length-b.s.filter(x=>SG[x]==g).length)){if(wk(g)>=T)break;if(d.ch>=max||REG[d.t]&&!REG[d.t].includes(g)||d.s.filter(x=>SG[x]==g).length>1)continue;
   const free=i=>i>0&&d.s[i]!='cd'&&!pr.includes(SG[d.s[i]]);let v=-1;for(let i=n-1;i>0&&v<0;i--)if(free(i)&&E.strong.includes(SG[d.s[i]]))v=i;for(let i=n-1;i>1&&v<0;i--)if(free(i)&&num(SG[d.s[i]])>1)v=i;for(let i=n-1;i>1&&v<0;i--)if(free(i))v=i;if(v<0)continue;d.s[v]=[...FSL[g]].filter(x=>SG[x]==g).sort((a,b)=>d.s.filter(x=>x==a).length-d.s.filter(x=>x==b).length||ds.reduce((q,z)=>q+z.s.filter(x=>x==a).length-z.s.filter(x=>x==b).length,0))[0];d.ch++}
  if(!soft(p)&&p.age<65&&(w||L>0)&&wk(g)+num(g)<=20)boost[g]=1}
 // el músculo que más quiere desarrollar abre la sesión cuando es un ejercicio grande
 for(const d of ds){const f=d.s.findIndex(x=>CPS.includes(x)&&E.want.includes(SG[x]));if(f>0)d.s.unshift(...d.s.splice(f,1))}
 return PLC[kk]={ds,boost}}
const canA=(p,e)=>can({...p,lvl:Math.max(p.lvl,1)},e);
// lo que la persona elige a mano: cualquier nivel, mientras tenga el equipo y no cargue una zona lastimada
const canP=(p,e)=>can({...p,lvl:2},e);
const block=(p,k)=>Math.max(0,Math.floor((dayNo(k)-dayNo(monday(p.start)))/28));
// rots: desde qué fecha y cuántos lugares se recorre la semana según lo último que entrenó la persona
function tplFor(p,k){const o=[...p.days].sort((a,b)=>a-b).indexOf(wd(k));if(o<0)return null;const n=p.days.length,r=(p.rots||[]).filter(x=>x.k<=k).at(-1),i=(o+(r?r.n:0))%n;return{t:WEEK[n][i],i,o}}
function build(p,t,i,k){const n={30:4,45:5,60:7,75:8}[p.min],pd=wplan(p).ds[i];let slots=pd&&pd.t==t?pd.s:(wplan(p).ds.find(d=>d.t==t)||{s:TPL[t][1].split(' ').slice(0,n)}).s;const used=new Set(),out=[],b=block(p,k);
 for(const s of slots){const pn=(p.pin||[]).map(x=>exBy[x]).find(e=>e&&e.s==s&&!used.has(e.id)&&canP(p,e));if(pn){used.add(pn.id);out.push(pn.id);continue}let q=pool(p,s,k).filter(e=>!used.has(e.id));if(!q.length){const g=(EX.find(e=>e.s==s)||{}).g;q=EX.filter(e=>e.g==g&&!e.xt&&can(p,e)&&!used.has(e.id)&&!(p.no||[]).includes(e.id))}if(!q.length)continue;const e=q[(b+i)%q.length];used.add(e.id);out.push(e.id)}
 for(const s of['gl','co','hm','ca','bi','ro','pi','la','tr','cd']){if(out.length>=n)break;const e=pool(p,s,k).find(e=>!used.has(e.id));if(e){used.add(e.id);out.push(e.id)}}
 const sw=p.sw||{};for(let j=0;j<out.length;j++){const r=exBy[sw[out[j]]];if(r&&canP(p,r)&&!out.includes(r.id))out[j]=r.id}
 // cambios que la persona pidió para esta rutina en la etapa actual: sustituidos, quitados y agregados
 const rs=(p.rsw||{})[t];if(rs&&(!k||k<=rs.to)){const ok=r=>r&&canP(p,r)&&!(p.no||[]).includes(r.id);for(let j=0;j<out.length;j++){const r=exBy[(rs.m||{})[out[j]]];if(ok(r)&&!out.includes(r.id))out[j]=r.id}const q=out.filter(i=>!(rs.r||[]).includes(i));if(q.length)out.splice(0,out.length,...q);for(const i of rs.a||[])if(ok(exBy[i])&&!out.includes(i)){const c=out.findIndex(x=>exBy[x].g=='cardio');c<0?out.push(i):out.splice(c,0,i)}}
 return out}
// ejercicios equivalentes: primero el mismo patrón, luego los que comparten el músculo principal
const alts=(p,id,used)=>{const e=exBy[id],m=e.mu.split(' ');const sc=x=>{const q=x.mu.split(' ');return(x.s==e.s?6:0)+(q[0]==m[0]?3:0)+q.filter(a=>m.includes(a)).length*1.5+(x.g==e.g?1:0)+(!!x.cp==!!e.cp?1:0)-tier(x)*.8};
 return EX.filter(x=>x.id!=id&&!used.includes(x.id)&&canA(p,x)&&(e.g=='cardio')==(x.g=='cardio')&&(x.s==e.s||x.mu.split(' ')[0]==m[0]||e.g=='cardio'||e.s=='re'&&x.g=='hombro')).sort((a,b)=>sc(b)-sc(a)||a.l-b.l).slice(0,12)};
/* ---- Historial y peso sugerido ---- */
const e1=(w,r)=>w*(1+Math.min(r,15)/30);
function hist(days,id,before){const o=[];for(const k of Object.keys(days).sort().reverse()){if(before&&k>=before)continue;const x=days[k].wo&&(days[k].wo.ex||[]).find(e=>e.id==id);if(x){const s=x.sets.filter(q=>q.ok&&q.r>0);if(s.length)o.push({k,s,rpe:x.rpe,c:days[k].wo.c||''})}}return o}
const stepW=e=>e.e=='db'?(w=>w<10?1:2):e.e=='bar'||e.e=='maq'?()=>2.5:()=>1;
const roundW=(e,w)=>{const m=e.e=='bar'?10:e.e=='maq'?5:e.e=='kb'?4:1,s=e.e=='kb'?2:stepW(e)(w);return Math.max(m,rnd(w,s))};
function scheme(p,e){const L=p.lvl,g=p.goal;let sets=[2,3,4][L]+(e.cp&&L<2?1:0),lo=8,hi=12,rest=90;
 if(e.tm=='m')return adj(p,e,{sets:1,lo:10,hi:20,rest:0,u:'min'});
 if(e.tm=='s'){lo=20;hi=45;rest=60}else if(g=='fuerza'&&e.cp&&e.k){lo=L?4:6;hi=L?6:8;rest=180}else if(g=='fuerza'){lo=8;hi=10;rest=90}else if(g=='musculo'||g=='recomp'){lo=e.cp?8:10;hi=e.cp?12:15;rest=e.cp?120:75}else if(g=='grasa'){lo=8;hi=12;rest=e.cp?90:75}else{lo=10;hi=15;rest=75}
 if(!e.k&&!e.tm){lo=8;hi=20}
 if(e.s=='ca'||e.s=='co'&&!e.tm){lo=10;hi=e.k?15:20}
 if(soft(p)||p.age>=65){sets=Math.min(sets,3);if(!e.tm&&lo<8){lo=8;hi=12;rest=120}}if(soft(p))sets=2;
 let foc='';const E=emph(p),g_=fg(e);if(!soft(p)&&p.age<65){const bo=wplan(p).boost[g_];if(E.want.includes(g_)&&bo){sets=Math.min(5,sets+1);foc='Una serie extra porque quieres desarrollar más '+FOC[g_].toLowerCase()+'.'}else if(E.weak.includes(g_)&&bo){sets=Math.min(5,sets+1);foc='Una serie extra porque '+FOC[g_].toLowerCase()+' es de tus puntos menos desarrollados.'}else if(E.strong.includes(g_)&&sets>2&&(E.want.length||E.weak.length)){sets--;foc='Volumen de mantenimiento: ya lo tienes desarrollado.'}}
 return adj(p,e,{sets,lo,hi,rest,foc,u:e.tm=='s'?'s':'reps'})}
function rec(p,days,id,kg,before){const e=exBy[id],s=scheme(p,e),H=hist(days,id,before),h=(p.met=='dup'&&H.find(x=>x.c==p._t))||H.find(x=>x.c!='v')||H[0],fw=(p.fw||{})[id],o={...s,...restHist(p,e,s,h),w:0,r:s.lo,why:''};
 // al final ajusta por día relajado, pausa larga y pesos que hay en el lugar
 const end=()=>{if(!e.k||!o.w)return o;const f0=o.w;if(s.lt)o.w=roundW(e,o.w*s.lt);if(h&&before){const g=dayNo(before)-dayNo(h.k);if(g>21&&!s.lt){o.w=roundW(e,o.w*.9);o.r=s.lo;o.why=`Llevas ${g} días sin hacerlo. Retoma con ${nf(o.w,1)} kg y sube pronto.`}}const w=fit(p,e,o.w);if(w!=o.w){if(w>o.w*1.12&&!h)o.why='Es el peso más bajo que tienes aquí. Si no llegas al rango, haz menos repeticiones con buena técnica.';o.w=w}if(s.lt&&o.w<f0)o.why=(s.foc&&/molestia|agujetas/.test(s.foc)?'Hoy va más ligero.':'Hoy toca relajado: menos peso y sin acercarte al límite.')+` Tu peso normal es ${nf(f0,1)} kg.`;return o};
 // peso que fijó con su coach: manda hasta que registre una sesión con él
 if(fw&&e.k&&(!H[0]||H[0].k<fw.k)){o.w=s.lt?roundW(e,fw.w*s.lt):fw.w;o.r=s.lo;o.why=s.lt?`Tu peso fijado es ${nf(fw.w,1)} kg. Hoy va más ligero.`:`Es el peso que fijaste con tu coach. Desde aquí seguimos con lo que registres.`;return o}
 if(h){const ws=Math.max(...h.s.map(x=>x.w||0)),top=h.s.filter(x=>(x.w||0)==ws),mn=Math.min(...top.map(x=>x.r)),n=h.s.length;
  if(!e.k){const best=Math.max(...h.s.map(x=>x.r));o.r=e.tm=='m'?Math.min(60,h.rpe=='f'?best+2:best):Math.min(s.hi,h.rpe=='x'?best:best+(e.tm=='s'?5:1));if(s.rir>3&&!e.tm)o.r=Math.max(s.lo,Math.min(o.r,best-2));o.w=ws;o.why=`La última vez hiciste ${best} ${s.u=='reps'?'repeticiones':s.u=='s'?'segundos':'minutos'}. ${best>=s.hi&&e.tm!='m'?(e.e=='band'?'Ya dominas el rango: usa una liga más fuerte.':'Ya dominas el rango: prueba una versión más difícil.'):h.rpe=='x'?'Fue muy exigente, repite la marca.':'Busca un poco más.'}`;return o}
  if(!ws){o.why='Escribe el peso que usas para calcular el siguiente.';return o}
  // otro rango de repeticiones que la última vez: se convierte con el máximo estimado
  if(p.met=='dup'&&h.c!=p._t&&(mn>s.hi+1||mn<s.lo-1)){o.w=roundW(e,e1(ws,mn)/(1+(s.hi+2)/30));o.r=s.lo;o.why=`Hoy cambia el rango: ${s.lo} a ${s.hi} repeticiones. El peso sale de tu última marca, ${nf(ws,1)} kg × ${mn}.`;return end()}
  const easy=h.rpe=='f'&&mn>=s.lo;
  if((mn>=s.hi||easy)&&h.rpe!='x'&&n>=Math.min(2,s.sets)){let nw=roundW(e,ws+(e.inc||1));if(nw<=ws)nw=ws+(e.inc||1);const av=nextW(p,e,ws);
   if(av===0||av>nw&&mn<30*(av/ws*(1+s.lo/30)-1)){o.w=ws;o.r=Math.min(30,mn+1);o.hi=Math.max(s.hi,Math.min(30,mn+3));o.why=av?`Hiciste ${mn} con ${nf(ws,1)} kg y tu siguiente peso aquí es ${nf(av,1)} kg. Sube repeticiones antes de dar el salto.`:`${nf(ws,1)} kg es tu peso más alto aquí. Busca ${o.r} repeticiones, bajando lento y cerca del límite.`;o.sc='ligero'}
   else{o.w=av||nw;o.r=s.lo;o.why=easy&&mn<s.hi?`Marcaste ${nf(ws,1)} kg como fácil. Hoy sube a ${nf(o.w,1)} kg.`:`Completaste ${mn} repeticiones con ${nf(ws,1)} kg. Hoy sube a ${nf(o.w,1)} kg.`}}
  else if(mn<s.lo&&h.rpe=='x'){o.w=Math.min(ws,roundW(e,ws*.93));o.why=`La última vez quedaste en ${mn} repeticiones y fue al límite. Baja un poco y cuida la técnica.`}
  else{o.w=ws;o.r=cl(mn+1,s.lo,s.hi);o.why=`La última vez: ${nf(ws,1)} kg × ${mn}. Mantén el peso y busca ${o.r} repeticiones.`}
  return end()}
 if(!e.k){o.why=e.tm?'Primera vez: empieza cómodo y registra lo que logres.':'Primera vez: haz las que puedas dejando 2 o 3 en reserva.';return o}
 if(e.nk){o.why='Primera vez: escribe el peso que uses y desde ahí calculamos el siguiente.';return o}
 const lower=['pierna','gluteo'].includes(e.g)||e.id=='dead',sx=p.sex=='h'?1:lower?.75:.58,lv=[.55,.85,1.1][p.lvl],ag=p.age>=65?.7:p.age>=55?.85:1;let sc=sx*lv*ag;const rf=p.ref||{},base=Math.min(kg,28*(p.cm/100)**2);
 const q=(lower?[['squat','sq_bar'],['dead','dead']]:[['bench','bench']]).filter(([a])=>rf[a]&&rf[a].w>0&&rf[a].r>0).map(([a,b])=>e1(rf[a].w,rf[a].r)/(exBy[b].k*base));
 const known=q.length>0;if(known)sc=cl(q.reduce((a,b)=>a+b,0)/q.length,.25,2.2)*.95;if(p.cur=='no')sc*=.88;
 o.w=roundW(e,e.k*base*sc*(soft(p)?.7:1)/(1+(s.hi+3)/30));o.r=s.lo;o.why=known?'Calculado con las marcas de tu evaluación. Ajusta si no te quedan 2 repeticiones en reserva.':'Punto de partida prudente según tu evaluación. Ajusta para terminar con 2 o 3 repeticiones en reserva.';return end()}
/* ---- Menú ---- */
const NOT={omni:'',veg:'mps',vegan:'mpslha'};
const okTags=(p,t)=>{const x=(NOT[p.diet]||'')+(p.exc||[]).join('');return![...t].some(c=>x.includes(c))};
const mealOk=(p,m)=>m.i.every(x=>okTags(p,fdBy[x.f].t)&&!(p.nf||[]).includes(x.f)),mPool=(p,t)=>MEAL.filter(m=>m.t==t&&mealOk(p,m));
const MT={d:'Desayuno',c:'Comida',n:'Cena',s:'Colación'},PLAN={3:[['d',.3],['c',.4],['n',.3]],4:[['d',.27],['c',.36],['s',.12],['n',.25]],5:[['d',.24],['s',.1],['c',.34],['s',.1],['n',.22]]};
const nut=(f,g)=>({k:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100,fi:(f.fi||0)*g/100}),sum=a=>a.reduce((s,x)=>({k:s.k+x.k,p:s.p+x.p,c:s.c+x.c,f:s.f+x.f,fi:s.fi+(x.fi||0)}),{k:0,p:0,c:0,f:0,fi:0});
const TOL=['aceite','miel'];
function portion(m,K,PR){const it=m.i.map(x=>({f:fdBy[x.f],g:x.g})),S=r=>sum(it.filter(x=>x.f.r==r).map(x=>nut(x.f,x.g))),A=S('P'),B=S('E'),V=S('V');
 let a=1,b=1;if(A.k&&B.k){const det=A.k*B.p-A.p*B.k;const x=K-V.k,y=PR-V.p;a=Math.abs(det)>1?cl((x*B.p-y*B.k)/det,.55,1.9):1;b=cl((x-a*A.k)/B.k,.4,2.1);a=cl((x-b*B.k)/A.k,.55,1.9)}else if(A.k)a=cl((K-V.k)/A.k,.5,2);else if(B.k)b=cl((K-V.k)/B.k,.4,2.1);
 const r=it.map(x=>{let g=x.g*(x.f.r=='P'?a:x.f.r=='E'?b:1);if(x.f.ug&&!['balm'].includes(x.f.id)){const s=['tortilla','tostada','huevo','fresa'].includes(x.f.id)?1:.5;g=Math.max(s,rnd(g/x.f.ug,s))*x.f.ug}else g=Math.max(5,rnd(g,TOL.includes(x.f.id)?1:x.g>50?10:5));return{f:x.f,g}});
 return{m,items:r,tot:sum(r.map(x=>nut(x.f,x.g)))}}
// las recetas de menus.js entran desde esta fecha, para no cambiar los menús de días anteriores
const MNEW='2027-01-01';
function menu(p,k,T,sw={}){const n=dayNo(k),seen={};return PLAN[p.meals].map(([t,sh],i)=>{const q=mPool(p,t).filter(m=>k>=MNEW||m.id[0]!='m');if(!q.length)return{t,i,none:1};const c=seen[t]=(seen[t]||0)+1;const st=[5,7,3,1].find(z=>z==1||q.length%z);let m=q[(n*st+(c-1)*2+(p.seed||0)+i)%q.length];if(sw[i]&&mlBy[sw[i]]&&mealOk(p,mlBy[sw[i]]))m=mlBy[sw[i]];return{t,i,...portion(m,T.k*sh,T.p*(t=='s'?sh*.9:sh*1.03))}})}
const pl=(n,u)=>`${nf(n,1)} ${u}${n>1?u.endsWith('ón')?'':'s':''}`.replace(/ porción$/,n>1?' porciones':' porción');
const qty=(f,g)=>f.ug?pl(g/f.ug,f.u):`${nf(g)} g`;
if(typeof module!='undefined')module.exports={};
