// Análisis semanal: puntuación del 1 al 10, aciertos y puntos a mejorar.
const setsOk=w=>w?w.ex.reduce((a,e)=>a+e.sets.filter(s=>s.ok).length,0):0,kgVol=w=>w?w.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.ok?(s.w||0)*s.r:0),0),0):0;
const best=(e,s)=>Math.max(0,...s.map(x=>e.k?e1(x.w||0,x.r):x.r));
const ser=n=>n+(n==1?' serie':' series');
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const cardioMin=d=>((d.wo?d.wo.ex:[]).reduce((a,e)=>a+(exBy[e.id]&&exBy[e.id].tm=='m'?e.sets.reduce((b,s)=>b+(s.ok?s.r:0),0):0),0))+(d.act||[]).reduce((a,x)=>a+x.min,0);
function week(p,days,m,now,kgAt){
 const ks=[...Array(7)].map((_,i)=>addD(m,i)).filter(k=>k<=now),D=k=>days[k]||{},done=ks.filter(k=>{const w=D(k).wo;return w&&w.done&&setsOk(w)*3>=w.ex.reduce((a,e)=>a+e.sets.length,0)});
 const plan=ks.filter(k=>k>=p.start&&tplFor(p,k)&&(k<now||(D(k).wo&&D(k).wo.done)));
 const full=[...Array(7)].map((_,i)=>addD(m,i)).filter(k=>k>=p.start&&tplFor(p,k)).length;
 const need=plan.reduce((a,k)=>{const t=tplFor(p,k);return a+build(p,t.t,t.i,k).reduce((b,i)=>b+scheme(p,exBy[i]).sets,0)},0),sets=ks.reduce((a,k)=>a+setsOk(D(k).wo),0);
 const mus={},up=[],stall=[];let hard=0,rated=0,cmp=0,good=0;
 for(const k of done)for(const e of D(k).wo.ex){const x=exBy[e.id];if(!x)continue;const s=e.sets.filter(q=>q.ok);if(!s.length)continue;mus[x.g]=(mus[x.g]||0)+s.length;if(e.rpe){rated++;if(e.rpe=='x')hard++}
  const h=hist(days,e.id,k);if(h.length&&x.tm!='m'){cmp++;const b=best(x,s),o=best(x,h[0].s);if(b>=o*.995)good++;if(b>o*1.005)up.push(x);if(h.length>1&&b<=Math.max(best(x,h[0].s),best(x,h[1].s))*1.002&&b<=best(x,h[1].s)*1.002&&!stall.includes(x))stall.push(x)}}
 const g=guide(p),fd=ks.filter(k=>k<now&&(D(k).food||[]).length),T=targets(p,kgAt||p.kg),en=fd.map(k=>sum(D(k).food)),sl=ks.filter(k=>D(k).sleep).map(k=>D(k).sleep);
 const sess=Math.min(done.length,plan.length||done.length);
 const parts=[];if(plan.length||done.length){parts.push({id:'con',n:'Constancia',w:35,v:plan.length?cl(done.length/plan.length,0,1):1,t:plan.length?`${sess} de ${plan.length} ${plan.length==1?'sesión planeada':'sesiones planeadas'}`:`${done.length} ${done.length==1?'sesión':'sesiones'}`});
  if(need)parts.push({id:'vol',n:'Volumen',w:20,v:cl(sets/need,0,1),t:`${sets} de ${need} series`})}
 if(cmp)parts.push({id:'pro',n:'Progresión',w:15,v:good/cmp,t:`${good} de ${cmp} ejercicios igualados o mejorados`});
 const comp=ks.filter(k=>k<now).length;
 const near=x=>{const d=Math.abs(x.k/T.k-1);return d<=.1?1:cl(1-(d-.1)/.3,0,1)};
 if(!g&&en.length)parts.push({id:'nut',n:'Alimentación',w:20,v:avg(en.map(x=>.55*cl(x.p/T.p,0,1)+.45*near(x)))*(.5+.5*fd.length/Math.max(1,comp)),t:`${fd.length} ${fd.length==1?'día registrado':'días registrados'}, ${nf(avg(en.map(x=>x.p)))} g de proteína al día`});
 if(sl.length)parts.push({id:'sue',n:'Sueño',w:10,v:cl((avg(sl)-4)/3,0,1),t:`${nf(avg(sl),1)} h por noche`});
 const W=parts.reduce((a,x)=>a+x.w,0),score=parts.some(x=>x.id=='con')?Math.round((1+9*parts.reduce((a,x)=>a+x.v*x.w,0)/W)*10)/10:null;
 return{m,ks,done,plan,full,need,sets,mus,up:[...new Set(up)],stall,hard,rated,parts,score,T,en,fd,sl,g,kgv:done.reduce((a,k)=>a+kgVol(D(k).wo),0),car:ks.reduce((a,k)=>a+cardioMin(D(k)),0),days:ks.length}}
const word=s=>s>=9?'Semana excelente':s>=7.5?'Muy buena semana':s>=6?'Buena base, hay margen':s>=4?'Semana irregular':'Semana para retomar';
function advice(p,days,w,prev,now){
 const out=[],ok=[],add=(pr,t,x,go,src)=>out.push({pr,t,x,go,src}),P=id=>w.parts.find(x=>x.id==id),miss=w.plan.length-w.done.length;
 if(P('con')){if(miss>0)add(100-(P('con').v*40),miss==1?'Recupera la sesión que faltó':`Faltaron ${miss} sesiones`,p.days.length>2&&P('con').v<.6?`Si ${p.days.length} días no caben en tu semana, repite la evaluación con menos. Un plan de ${p.days.length-1} días que sí cumples rinde más que uno que se queda a medias.`:'Hazla en uno de tus días de descanso o reparte sus ejercicios principales en las siguientes.','Constancia','acsm');else if(w.plan.length)ok.push('Cumpliste todas las sesiones planeadas hasta ahora.')}
 if(P('vol')&&P('vol').v<.8&&P('con').v>=.7)add(60,'Completa tus series',`Hiciste ${w.sets} de ${w.need} series. Si te falta tiempo, prioriza los primeros ejercicios de cada rutina, que son los que más aportan.`,'Volumen','vol');
 const wkDone=w.days==7||w.done.length>=w.full;
 if(wkDone&&w.done.length&&p.goal!='salud'){const lows=['pecho','espalda','pierna','gluteo','hombro'].filter(g=>(g!='gluteo'||(w.mus.pierna||0)<10)&&(w.mus[g]||0)<6).sort((a,b)=>(w.mus[a]||0)-(w.mus[b]||0)).slice(0,2);
  if(lows.length){const e=pool(p,{pecho:'pu',espalda:'ro',pierna:'sq',gluteo:'gl',hombro:'la'}[lows[0]])[0];add(55,`Trabaja más ${lows.map(g=>GROUPS[g].toLowerCase()).join(' y ')}`,`Llevas ${lows.map(g=>`${w.mus[g]||0} series de ${GROUPS[g].toLowerCase()}`).join(' y ')} esta semana; la referencia para ganar músculo es de unas 10.${e?` Agrega 2 o 3 series de ${e.n.toLowerCase()}.`:''}`,'Físico','acsm')}}
 if(w.stall.length){const e=w.stall[0];add(58,`${e.n}: llevas varias sesiones sin subir`,e.k?'Descansa 2 a 3 minutos entre series, baja el peso 5 a 10 % una semana y vuelve a subir. Si sigue igual, cámbialo por una variante.':'Prueba bajar más lento, agregar una pausa o pasar a una variante más difícil.','Rendimiento','over')}
 if(w.up.length)ok.push(`Mejoraste en ${w.up.slice(0,3).map(e=>e.n.toLowerCase()).join(', ')}.`);
 if(w.rated>3&&w.hard/w.rated>.5)add(62,'Baja un poco la intensidad','Más de la mitad de tus ejercicios fueron al límite. Deja 1 a 3 repeticiones en reserva para recuperarte y sostener la técnica.','Rendimiento','fail');
 if(!w.g){if(!w.en.length){if(w.days>1)add(50,'Registra tus comidas','Con 3 o 4 días de registro podemos decirte si tu proteína y tus calorías van con tu objetivo.','Alimentación','log')}
  else{const a=sum(w.en),n=w.en.length,pr=a.p/n,k=a.k/n,fi=a.fi/n;
   if(pr<w.T.p*.85)add(70,`Sube tu proteína unos ${nf(rnd(w.T.p-pr,5))} g al día`,`Promedias ${nf(pr)} g y tu meta es ${w.T.p} g. ${p.diet=='omni'?'100 g de pollo cocido aportan unos 31 g, y una lata de atún unos 25 g.':p.diet=='veg'?'200 g de yogur griego aportan unos 20 g, y 150 g de tofu firme unos 25 g.':'150 g de tofu firme aportan unos 25 g, y 200 g de lentejas cocidas unos 18 g.'}`,'Físico',p.diet=='omni'?'prot':'veg');else ok.push('Tu proteína va en línea con tu meta.');
   if(k>w.T.k*1.12)add(57,'Estás comiendo por encima de tu meta',`Promedias ${nf(rnd(k,10))} kcal frente a ${nf(w.T.k)}. Empieza por bebidas azucaradas, aceite y botanas.`,'Alimentación','mif');
   if(k<w.T.k*.8)add(66,'Come un poco más',`Tus registros promedian ${nf(rnd(k,10))} kcal frente a ${nf(w.T.k)}. Si registraste todo, comer tan poco frena tu recuperación. Si no, completa el registro.`,'Rendimiento','def');
   if(fi<18)add(35,'Agrega fibra','Suma una porción de frijoles o lentejas y una fruta entera al día.','Alimentación','diet')}}
 if(w.sl.length){if(avg(w.sl)<7)add(64,'Duerme más',`Promedias ${nf(avg(w.sl),1)} h. La recomendación para adultos es de 7 h o más. Adelanta tu hora de dormir 30 minutos esta semana.`,'Rendimiento','sleep');else ok.push('Estás durmiendo lo suficiente.')}else if(w.days>1)add(20,'Registra tu sueño','Anota tus horas en la pantalla Hoy para incluir la recuperación en tu puntuación.','Rendimiento','sleep');
 if(w.days==7&&w.car<75&&!soft(p))add(['salud','grasa','recomp'].includes(p.goal)?52:30,'Suma actividad aeróbica',`Registraste ${w.car} minutos. La OMS recomienda al menos 150 a la semana; dos caminatas rápidas de 30 minutos son un buen comienzo.`,'Rendimiento','who');else if(w.car>=150)ok.push(`Llegaste a ${w.car} minutos de actividad aeróbica.`);
 if(!w.g){const end=w.ks.at(-1),kp=Object.keys(days).filter(k=>days[k].weight&&k<=end&&k>=addD(end,-27)).sort();if(kp.length>1){const a=days[kp[0]].weight,z=days[kp.at(-1)].weight,wk=(dayNo(kp.at(-1))-dayNo(kp[0]))/7;if(wk>=2){const r=(z-a)/a*100/wk;
  if(r<-1)add(75,'Estás bajando demasiado rápido',`Pierdes cerca de ${nf(-r,1)} % de tu peso por semana. Agrega 150 a 250 kcal al día para cuidar tu músculo.`,'Físico','cut');else if(p.goal=='recomp'&&r>.25)add(56,'Tu peso está subiendo','En recomposición buscamos que se mantenga o baje muy lento. Quita unas 150 kcal al día y conserva la proteína.','Físico','recomp');else if(p.goal=='recomp')ok.push('Tu peso va estable, justo lo que se busca en recomposición. La cintura y tus cargas dirán más que la báscula.');else if(p.goal=='grasa'&&r>-.15)add(56,'Tu peso no ha cambiado','Llevas más de 2 semanas estable. Revisa que registres aceite, bebidas y botanas antes de recortar más.','Físico','log');else if(p.goal=='grasa')ok.push(`Bajas ${nf(-r,1)} % por semana, un ritmo adecuado.`);else if(p.goal=='musculo'&&r<.05)add(56,'Come un poco más para crecer','Tu peso no sube desde hace más de 2 semanas. Agrega 100 a 200 kcal al día, por ejemplo con avena, arroz o frutos secos si los comes.','Físico','sur')}}}
 if(!w.g&&p.goal=='recomp'){const c=Object.keys(days).filter(k=>days[k].waist).sort();if(!c.length||dayNo(now)-dayNo(c.at(-1))>14)add(54,'Mide tu cintura','En recomposición la báscula casi no se mueve. Registra tu cintura cada 2 semanas: si baja mientras tus cargas suben, vas bien.','Físico','recomp');else if(c.length>1){const d=days[c.at(-1)].waist-days[c[0]].waist;if(d<-.4)ok.push(`Tu cintura bajó ${nf(-d,1)} cm desde que empezaste a medirla.`)}}
 if(prev&&prev.score!=null&&w.score!=null&&w.days==7&&w.score>prev.score)ok.push(`Subiste de ${nf(prev.score,1)} a ${nf(w.score,1)} frente a la semana anterior.`);
 return{fix:out.sort((a,b)=>b.pr-a.pr).slice(0,4),ok}}
