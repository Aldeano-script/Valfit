// Cambiar o agregar ejercicios: catálogo por músculo, familia y movimiento, con las mejores opciones primero.
/* ---- Movimientos: dos ejercicios del mismo movimiento son variantes; de otro movimiento son alternativas ---- */
const MV_={
 sent:['Sentadillas','sq_bar sq_gob sq_air sq_smith sq_band sq_front sq_cab sq_sumo thruster wallsit'],
 pren:['Prensa y hack','press_leg hack'],
 zanc:['Desplantes y trabajo a una pierna','lunge bulg lunge_bw lunge_w lunge_b bulg_smith split_smith split step step_db'],
 exro:['Extensión de rodilla','legext'],
 bisa:['Bisagra de cadera','rdl rdl_db rdl_kb rdl1 rdl_smith gm back_ext pull_th swing'],
 muer:['Peso muerto','dead dead_hex dead_sumo'],
 puen:['Empuje de cadera y puentes','hipthr hip_m hip_smith bridge bridge1'],
 pata:['Patada de glúteo','kick kick_cab'],abdu:['Abducción de cadera','abd abd_cab'],
 curf:['Curl femoral','legcurl legcurl_s legcurl_cab nordic slide'],
 tal1:['Elevación de talones de pie','calf calf_bw calf_m calf_1 calf_smith calf_lp'],tal2:['Elevación de talones sentado','calf_s'],
 ppla:['Press plano','bench dbpress chest_m press_band bench_smith cab_press floor'],
 pinc:['Press inclinado','incdb inc_bar inc_m inc_smith'],
 laga:['Lagartijas','pushup pushknee pushinc push_decl'],
 aper:['Aperturas y cruces','fly peck fly_low fly_db'],
 fond:['Fondos','dip_ch dip_bar dips'],
 remo:['Remos','row_bar row_db row_cab row_bag row_band row_t row_m row_cs row_db2 row_cab1 row_inv row_wide'],
 jalo:['Jalones y dominadas','lat pullup lat_band assist lat_neu chin lat_sup'],
 brec:['Jalón con brazos rectos y pullover','pullover pulldown_st'],
 enco:['Encogimientos de hombros','shrug'],lumb:['Espalda baja','superman'],
 phom:['Press de hombro','ohp_db ohp pike ohp_m ohp_band ohp_kb arnold ohp_seat ohp_smith'],
 late:['Elevaciones laterales y remo al mentón','latr latr_band latr_cab upr_cab'],
 fron:['Elevaciones frontales','front'],post:['Hombro posterior','facepull rear rear_cab rear_m'],
 curl:['Curl de pie','curl curl_bar curl_bag curl_band curl_cab curl_ez'],
 cuat:['Curl con el brazo atrás','curl_inc curl_bay'],cuap:['Curl con el brazo apoyado','curl_pr curl_m'],
 mart:['Curl martillo e inverso','hammer curl_rope curl_rev'],
 tria:['Extensión de tríceps hacia abajo','pushdown tri_band push_rope tri_m'],
 trio:['Extensión de tríceps sobre la cabeza','tri_oh tri_ohc'],fran:['Press francés','skull'],
 cerr:['Press y lagartijas con agarre cerrado','cgb pushclose'],
 aben:['Encogimientos de abdomen','crunch crunch_cab'],abpi:['Elevación de piernas','legraise legr_h'],
 plan:['Planchas y control','plank deadbug'],rota:['Rotación y antirrotación','pallof chop'],carg:['Caminata con carga','farmer'],
 bici:['Bicicleta','bike spinb'],cami:['Caminata y trote','walk tread jog'],mqca:['Máquinas de cardio','ellip rower'],salt:['Saltos y circuitos','jacks climb burpee rope']};
const MOV={};for(const k in MV_)for(const i of MV_[k][1].split(' '))MOV[i]=k;
const movOf=e=>MOV[e.id]||MOV[e.base]||'x'+e.s,movN=k=>MV_[k]?MV_[k][0]:'Tus ejercicios';
/* ---- Qué músculo trabaja cada uno y a qué familia pertenece ---- */
const MU2F={quad:'cuad',ham:'isq',glute:'gluteo',calf:'pant',chest:'pecho',lat:'espalda',trap:'espalda',lowb:'espalda',abs:'core',obl:'core',delt:'hombro',bi:'biceps',tri:'triceps'};
const muF=s=>uniq((s||'').split(' ').map(x=>MU2F[x]).filter(Boolean)),mainF=e=>e.g=='cardio'?'cardio':e.id=='shrug'||e.id=='superman'?'espalda':fg(e)||'core';
const FAMS={pie:['Toda la pierna',['cuad','isq','gluteo','pant']],emp:['Pecho, hombros y tríceps',['pecho','hombro','triceps']],jal:['Espalda y bíceps',['espalda','biceps']],bra:['Brazos',['biceps','triceps']]};
const famOf=m=>({cuad:['pie'],isq:['pie'],gluteo:['pie'],pant:['pie'],pecho:['emp'],hombro:['emp'],triceps:['emp','bra'],espalda:['jal'],biceps:['jal','bra']})[m]||[];
/* ---- Qué tan buena opción es para ese músculo: ranking de Jeff Nippard ajustado con los estudios de Aprende ---- */
const RK={cuad:'hack:5 sq_bar:4 sq_smith:4 bulg:4 bulg_smith:4 sq_front:3 press_leg:3 legext:3 lunge_w:3 split_smith:3 split:2.5 lunge:2 lunge_b:2 sq_gob:2 sq_cab:2 dead_sumo:1.5 sq_sumo:1.5 step_db:1.5 sq_band:1 step:1 lunge_bw:.8 thruster:.5 wallsit:.5 sq_air:.5',
 gluteo:'lunge_w:4 abd:4 back_ext:4 split_smith:4 hip_m:3.5 hipthr:3 hip_smith:3 bulg:3 bulg_smith:3 rdl:3 rdl_db:3 rdl_smith:3 kick_cab:3 step_db:3 sq_bar:3 sq_smith:3 press_leg:2.5 hack:2.5 rdl_kb:2.5 lunge:2.5 lunge_b:2.5 split:2.5 sq_front:2 dead:2 dead_hex:2 sq_sumo:2 dead_sumo:2 pull_th:2 abd_cab:2 gm:2 rdl1:2 sq_gob:1.5 swing:1.5 bridge:1.5 bridge1:1.5 step:1 kick:.5',
 isq:'legcurl_s:5 rdl:4 rdl_db:4 legcurl:3.5 rdl_smith:3.5 legcurl_cab:3 back_ext:3 rdl_kb:3 nordic:3 gm:2.5 rdl1:2.5 dead:2 dead_hex:2 slide:2 pull_th:1.5 bridge1:1.5 swing:1 dead_sumo:1',
 pant:'calf_m:4 calf_lp:3.5 calf_smith:3.5 calf:3 calf_1:2.5 calf_s:2 calf_bw:1',
 pecho:'chest_m:5 inc_m:4 fly:3.5 bench:3 dbpress:3 incdb:3.2 inc_bar:3 inc_smith:3.2 bench_smith:3 cab_press:3 dip_ch:3 peck:3 fly_low:3 fly_db:3 floor:1 push_decl:1.5 pushup:1.2 pushinc:.6 pushknee:.5 press_band:1 dip_bar:2',
 espalda:'row_cs:5 row_m:5 lat:4 lat_neu:4 row_cab:4 row_wide:3.8 row_cab1:3.8 row_t:3.5 pullup:3.5 row_db:3 lat_sup:3 assist:3 pulldown_st:3 pullover:2.4 row_bar:2.5 row_db2:2 chin:2.5 shrug:2 row_inv:1.5 lat_band:1.5 row_band:1.5 row_bag:1 superman:.5 facepull:1.5',
 hombro:'latr_cab:4 rear_m:4 rear_cab:4 ohp_m:3.6 ohp_seat:3.2 ohp_db:3 ohp_smith:3 facepull:3 latr:3 arnold:2.5 rear:2.5 ohp:2.2 ohp_kb:2 pike:1.5 latr_band:1.5 ohp_band:1.5 upr_cab:1.2 front:.7 incdb:1.5 inc_m:1.5 inc_bar:1.5 inc_smith:1.5',
 biceps:'curl_bay:5 curl_pr:4 curl_m:4 curl_inc:3.4 curl_cab:3 curl_ez:3 curl:3 hammer:3 curl_rope:3 chin:2 lat_sup:2 curl_bar:2.2 curl_rev:1.5 curl_band:1.5 curl_bag:1',
 triceps:'tri_ohc:5 skull:4 tri_oh:3.3 pushdown:3 cgb:3 tri_m:3 push_rope:2.4 dip_bar:2.6 dip_ch:2 pushclose:1.5 tri_band:1.5 dips:1 floor:1',
 core:'crunch_cab:4 legr_h:4 legraise:2.6 pallof:2.5 crunch:2 chop:2 plank:2 deadbug:2 farmer:1.8'};
const RKM={};for(const m in RK)RKM[m]=Object.fromEntries(RK[m].split(' ').map(x=>x.split(':')).map(([a,b])=>[a,+b]));
const rk=(e,m)=>{const q=(RKM[m]||{})[e.id]??(RKM[m]||{})[e.base];return q!=null?q:e.cx?2.2:mainF(e)==m?1.4:.6};
// los que Nippard pone en sus dos niveles más altos (S+ y S), por músculo
const NIPS={cuad:['hack','sq_bar','sq_smith','bulg'],gluteo:['lunge_w','abd','back_ext','split_smith'],isq:['legcurl_s','rdl','rdl_db'],pecho:['chest_m'],espalda:['row_cs','row_m','lat','lat_neu','row_cab'],hombro:['latr_cab','rear_m','rear_cab'],biceps:['curl_bay','curl_pr','curl_m'],triceps:['tri_ohc','skull']};
/* ---- Por qué elegirlo ---- */
const RZ={hack:'Con la espalda apoyada, el cuádriceps hace casi todo el trabajo.',press_leg:'Mucha carga sin cargar la espalda.',sq_bar:'La base de fuerza para toda la pierna.',sq_smith:'Mismo patrón con el equilibrio resuelto. Adelanta un poco los pies.',sq_front:'Más cuádriceps y torso más vertical.',sq_gob:'Fácil de aprender y amable con la espalda.',sq_cab:'La polea te ayuda a mantener el equilibrio.',sq_sumo:'Más glúteo y aductores que la sentadilla normal.',thruster:'Combina pierna y hombro. Sirve más para condición que para crecer.',wallsit:'Sin moverte, útil si te molesta doblar la rodilla con carga.',
 bulg:'Cada pierna trabaja sola, con mucho recorrido.',bulg_smith:'Búlgara sin pelear con el equilibrio.',split_smith:'Zancada estable para cuádriceps y glúteo.',split:'Una pierna a la vez, sin caminar.',lunge_w:'Mucho estiramiento de glúteo en cada paso.',lunge:'Trabaja una pierna a la vez.',lunge_b:'Carga menos la rodilla que el desplante al frente.',step_db:'Buen trabajo de glúteo con poco equipo.',legext:'Aísla el cuádriceps, también el recto femoral, que en la sentadilla trabaja menos.',
 rdl:'Carga alta con el isquiotibial estirado.',rdl_db:'Mismo estiramiento, sin necesitar barra.',rdl_smith:'Bisagra estable, fácil de cargar.',rdl1:'Reta el equilibrio y corrige diferencias entre piernas.',gm:'Bisagra con la barra en la espalda. Empieza ligero.',back_ext:'Glúteo e isquiotibial con poca fatiga.',pull_th:'La polea jala hacia atrás y carga menos la espalda.',swing:'Potencia de cadera, más que tamaño.',
 dead:'Fuerza total, con mucha fatiga.',dead_hex:'Peso muerto más amable con la espalda.',dead_sumo:'Piernas abiertas y torso más vertical.',
 hipthr:'Directo a glúteo. Creció igual que con sentadilla.',hip_m:'Empuje de cadera sin acomodar la barra.',hip_smith:'Empuje de cadera más estable.',bridge:'Glúteo en casa, sin equipo.',bridge1:'Una pierna a la vez para que cueste más.',kick_cab:'Aísla el glúteo con tensión constante.',abd:'Aísla el glúteo medio, estable y fácil de llevar al límite.',abd_cab:'Glúteo medio de pie, una pierna a la vez.',
 legcurl_s:'Con la cadera doblada, el isquiotibial creció más que acostado.',legcurl:'Aísla el isquiotibial doblando la rodilla.',legcurl_cab:'Curl femoral si no hay máquina.',nordic:'Muy exigente. Fortalece al bajar lento.',slide:'Curl femoral en casa, con una toalla.',
 calf_m:'De pie creció más que sentado.',calf_lp:'Mucha carga con la rodilla casi recta.',calf_smith:'Carga alta de pie.',calf:'De pie, con mancuernas.',calf_1:'Sin equipo, una pierna a la vez.',calf_s:'Trabaja más el sóleo, el músculo profundo.',
 bench:'La base de fuerza para el pecho.',dbpress:'Más recorrido y cada brazo trabaja solo.',chest_m:'Estable: llegas cerca del límite con seguridad.',bench_smith:'Press de banca sin pelear con el equilibrio.',cab_press:'Tensión constante, de pie.',floor:'Recorrido corto, amable con el hombro.',incdb:'Más pecho superior, con recorrido amplio.',inc_bar:'Más pecho superior que el press plano.',inc_m:'Pecho superior, estable y fácil de cargar.',inc_smith:'Pecho superior con la barra guiada.',push_decl:'Lagartija más difícil, con énfasis arriba.',pushup:'Sin equipo. Ponle peso cuando ya te quede fácil.',
 fly:'Aísla el pecho y mantiene tensión al cerrar.',fly_low:'Énfasis en el pecho superior.',fly_db:'Estira el pecho abajo. Usa poco peso.',peck:'Aísla el pecho sin cansar el tríceps.',dip_ch:'Pecho inferior y tríceps con tu propio peso.',dip_bar:'Tríceps y pecho en un solo ejercicio.',
 row_cs:'El pecho apoyado quita trabajo a la espalda baja.',row_m:'Remo pesado sin cansar la espalda baja.',row_cab:'Buen recorrido y tensión constante.',row_wide:'Más espalda alta y hombro posterior.',row_cab1:'Un lado a la vez y más recorrido.',row_t:'Remo pesado para dar grosor.',row_db:'Un lado a la vez, con apoyo.',row_db2:'Remo libre, pide fuerza en la espalda baja.',row_bar:'Remo pesado para toda la espalda.',row_inv:'Con tu propio peso, fácil de ajustar.',
 lat:'El básico para dorsales.',lat_neu:'Agarre cómodo para hombros y codos.',lat_sup:'Dorsales con más ayuda del bíceps.',pullup:'El reto clásico con tu propio peso.',assist:'Dominada con la ayuda que necesites.',chin:'Dominada con más bíceps.',pulldown_st:'Aísla el dorsal sin cansar el bíceps.',pullover:'Estira el dorsal sin cansar el bíceps.',shrug:'Directo al trapecio superior.',superman:'Espalda baja sin equipo.',
 ohp_m:'Estable, para empujar fuerte sin equilibrio.',ohp_seat:'Sentado puedes concentrarte en el hombro.',ohp_db:'Recorrido natural para cada brazo.',ohp:'Fuerza de hombro con todo el cuerpo firme.',ohp_smith:'Press de hombro con barra guiada.',arnold:'Más recorrido girando las palmas.',latr_cab:'Tensión también abajo, donde la mancuerna pesa menos.',latr:'Directo al hombro lateral. Creció igual que con polea.',upr_cab:'Hombro y trapecio. Si te molesta el hombro, elige otro.',front:'El frente del hombro ya trabaja en tus presses.',facepull:'Hombro posterior y espalda alta.',rear_cab:'Aísla el hombro posterior con tensión constante.',rear_m:'Hombro posterior estable y fácil de cargar.',rear:'Hombro posterior con mancuernas.',
 curl_bay:'El brazo atrás estira más el bíceps.',curl_inc:'El banco inclinado estira más el bíceps.',curl_pr:'El apoyo evita que uses impulso.',curl_m:'Estable, fácil de llevar al límite.',curl_ez:'Agarre más cómodo para la muñeca.',curl_cab:'Tensión pareja en todo el recorrido.',curl:'Sencillo y cada brazo trabaja solo.',curl_bar:'El curl que más carga permite.',hammer:'Bíceps y antebrazo.',curl_rope:'Bíceps y antebrazo con tensión constante.',curl_rev:'Más antebrazo que bíceps.',
 tri_ohc:'Con el brazo arriba, la cabeza larga creció más.',tri_oh:'Mismo estiramiento, con mancuerna.',skull:'Estira el tríceps y admite buena carga.',pushdown:'Fácil de cargar y amable con el hombro.',push_rope:'Más libertad para la muñeca.',tri_m:'Estable, fácil de llevar al límite.',cgb:'Tríceps pesado, con ayuda del pecho.',pushclose:'Tríceps sin equipo.',dips:'Sin equipo. Si te molesta el hombro, elige otro.',
 crunch_cab:'Puedes subir el peso, como con cualquier músculo.',legr_h:'Abdomen completo, exige control.',legraise:'Abdomen bajo desde el piso.',crunch:'Básico y sin equipo.',pallof:'Tu abdomen evita que gires.',chop:'Trabaja la rotación del tronco.',plank:'Estabilidad de todo el tronco.',deadbug:'Control sin cargar la espalda.',farmer:'Agarre, trapecio y tronco a la vez.'};
/* ---- Filtros por tipo ---- */
const nd=(e,g)=>(e.need||'').split(/[ |]/).includes(g);
const TYF=[['cp','Compuestos',e=>e.cp],['iso','Un solo músculo',e=>!e.cp&&e.g!='cardio'],['cab','Polea',e=>nd(e,'cab')||nd(e,'lat')||nd(e,'rowm')],['maq','Máquina',e=>e.e=='maq'&&!nd(e,'cab')],['db','Mancuernas',e=>e.e=='db'],['bar','Barra',e=>e.e=='bar'],['no','Sin equipo',e=>!e.need&&e.e!='db']];
const kindOf=e=>`${e.cp?'Compuesto':e.g=='cardio'?'Cardio':'Un solo músculo'}, ${nd(e,'smith')?'máquina Smith':nd(e,'cab')||nd(e,'lat')?'polea':e.e=='no'?'sin equipo':e.e=='band'?'liga':e.e=='kb'?'pesa rusa':(EQN[e.e]||'aparato').toLowerCase().replace(' o polea','')}`;
/* ---- Reglas para lo que la persona elige: cualquier nivel, con su equipo y sin lo que le lastima ---- */
const missEq=(p,e)=>{const q=eqOf(p);return!e.need?[]:e.need.split(' ').filter(g=>!g.split('|').some(x=>q.includes(x)))},eqN=g=>g.split('|').map(x=>(EQN2[x]||'equipo propio').toLowerCase().replace('smith','Smith')).join(' o ');
const safeE=(p,e)=>!e.old&&!(p.lim||[]).some(x=>e.av.includes(x))&&!(e.jump&&(soft(p)||p.age>=65));
// opciones para un músculo (o varios), separadas en: directas, compuestos que ayudan, falta equipo y ocultas por molestia
function optsBy(P,ms,used,ty,q){const w=nz(q||'').trim().split(/\s+/).filter(Boolean),tf=TYF.find(x=>x[0]==ty),o={A:[],C:[],M:[],H:[]};
 for(const e of EX){if(e.old||used.includes(e.id)||tf&&!tf[2](e))continue;const mn=mainF(e),mu=e.g=='cardio'?['cardio']:uniq([mn,...muF(e.mu)]),dir=!ms||ms.some(m=>mu.includes(m)),hlp=!dir&&e.cp&&ms.some(m=>muF(e.m2).includes(m));if(!dir&&!hlp)continue;
  if(w.length){const t=nz(`${e.n} ${movN(movOf(e))} ${mu.map(m=>FOC[m]||'cardio').join(' ')} ${e.sec||''} ${(e.need||'').split(/[ |]/).map(x=>EQN2[x]||'').join(' ')} ${EQN[e.e]||''}`);if(!w.every(x=>t.includes(x)))continue}
  if(!safeE(P,e))o.H.push(e);else if(!avail(P,e))o.M.push(e);else(dir?o.A:o.C).push(e)}
 return o}
const best1=(L,m)=>[...L].sort((a,b)=>rk(b,m)-rk(a,m)||a.l-b.l);
// las mejores: una por movimiento distinto, y al final la mejor variante del mismo movimiento
function topOpts(P,e,m,A,n=5){const mv=movOf(e),no=P.no||[],sc=x=>rk(x,m)+(!!x.cp==!!e.cp?.9:0)+(mainF(x)==m?.6:0)+muF(x.mu).filter(z=>z!=m&&muF(e.mu).includes(z)).length*.3-(x.l>P.lvl+1?2:x.l>P.lvl?.5:0),L=A.filter(x=>!no.includes(x.id)&&rk(x,m)>=(A.some(z=>rk(z,m)>=2&&movOf(z)!=mv)?2:1)).sort((a,b)=>sc(b)-sc(a)),o=[],se=new Set([mv]);
 for(const x of L){if(o.length>=n-1)break;const k=movOf(x);if(!se.has(k)){se.add(k);o.push(x)}}
 const s=L.find(x=>movOf(x)==mv);if(s)o.push(s);for(const x of L){if(o.length>=n)break;if(!o.includes(x)&&movOf(x)!=mv)o.splice(s?o.length-1:o.length,0,x)}return o}
/* ---- Pantalla ---- */
const pickX=()=>cur()||{},SWM=e=>uniq([mainF(e),...muF(e.mu)]).filter(m=>m!='espalda'||mainF(e)=='espalda'||e.s=='re').slice(0,3);
function swInit(t){if(t._i)return t;t._i=1;t.ty='';t.q='';const e=t.id&&exBy[t.id];t.mu=e?mainF(e):'';return t}
const swRow=(t,e,x)=>{const m=t.mu&&FOC[t.mu]?t.mu:mainF(e),no=(S.p.no||[]).includes(e.id),k=t.k||ui.day,r=t.s=='xadd'?'addex':'doxsw';return`<div class="li sw3"><button class="row grow" data-a="open" data-s="ex" data-id="${e.id}" data-k="${k}" ${t.id?`data-x="${t.id}"`:''}>${th(e.id)}<span class="grow"><h3>${e.n}</h3><small>${x||RZ[e.id]||RZ[e.base]||kindOf(e)}${no?' <b>La marcaste como no me gusta.</b>':''}</small></span></button><button class="swp" data-a="${r}" data-id="${t.id||e.id}" data-n="${e.id}" data-k="${k}" aria-label="${t.s=='xadd'?'Agregar':'Elegir'} ${e.n}">${t.s=='xadd'?ic('plus',22):I.ok}<span>${t.s=='xadd'?'Agregar':'Elegir'}</span></button></div>`};
const swMiss=(t,L)=>L.length?`<details class="sec3"><summary><h2 class="grow">Con equipo que no tienes marcado <small>(${L.length})</small></h2></summary><p class="mut" style="font-size:15px;margin:6px 0">Si sí lo hay en ${esc(gymOf(S.p,S.d,t.k||ui.day).n)}, márcalo aquí y lo usas de una vez.</p><div>${L.map(e=>`<div class="li sw3"><button class="row grow" data-a="open" data-s="ex" data-id="${e.id}" data-k="${t.k||ui.day}">${th(e.id)}<span class="grow"><h3>${e.n}</h3><small>Te falta: ${missEq(Pk(t.k||ui.day),e).map(eqN).join(' y ')}</small></span></button><button class="swp" data-a="xhave" data-n="${e.id}" data-id="${t.id||''}" data-k="${t.k||ui.day}" aria-label="Sí tengo el equipo para ${e.n}">${ic('plus',22)}<span>Lo tengo</span></button></div>`).join('')}</div></details>`:'';
function swList(t){const k=t.k||ui.day,P=Pk(k),e=t.id&&exBy[t.id],s=sess(k),used=uniq([...(t.id?[t.id]:[]),...(s?s.ids:[])]),fam=FAMS[t.mu],all=t.mu==''||t.mu=='todo',ms=all?null:fam?fam[1]:[t.mu],o=optsBy(P,ms,used,t.ty,t.q),sec=(n,L,x='')=>L.length?`<section class="sec3"><h2>${n}</h2>${x}<div>${L.map(z=>swRow(t,z)).join('')}</div></section>`:'',fold=(n,L,op)=>L.length?`<details class="sec3" ${op?'open':''}><summary><h2 class="grow">${n} <small>(${L.length})</small></h2></summary><div>${L.map(z=>swRow(t,z)).join('')}</div></details>`:'';let h='';
 if(ms&&!fam&&ms[0]!='cardio'){const m=ms[0],mv=e?movOf(e):'',T=e&&!t.q?topOpts(P,e,m,o.A):!t.q?topOpts(P,{id:'',mu:'',s:'',cp:1},m,o.A):[],nip=T.filter(x=>(NIPS[m]||[]).includes(x.id));
  if(T.length>1&&o.A.length>5)h+=sec(`Mejores opciones para ${FOC[m].toLowerCase()}`,T)+`<div class="srcs" style="margin-top:-4px"><button data-a="open" data-s="study" data-id="niprank">${nip.length?'Ranking de Jeff Nippard':'Cómo las ordenamos'}</button>${uniq(T.map(x=>x.ev||(exBy[x.base]||{}).ev).filter(Boolean)).slice(0,2).map(i=>STUDY.find(z=>z.id==i)).filter(Boolean).map(z=>`<button data-a="open" data-s="study" data-id="${z.id}">${z.n}</button>`).join('')}</div>`;
  const top=T.length>1&&o.A.length>5?T:[],G={};for(const x of o.A)if(!top.includes(x))(G[movOf(x)]=G[movOf(x)]||[]).push(x);const mx=L=>Math.max(...L.map(x=>rk(x,m)+(mainF(x)==m?2:0)));
  for(const[g,L]of Object.entries(G).sort((a,b)=>(a[0]==mv)-(b[0]==mv)||mx(b[1])-mx(a[1])))h+=sec(g==mv?`${movN(g)}: mismo movimiento, otro equipo`:movN(g),best1(L,m));
  h+=fold(`Compuestos que también ayudan`,best1(o.C,m),!!t.q);o.M=best1(o.M,m)}
 else if(ms&&ms[0]=='cardio')h+=sec('Cardio',o.A);
 else{const M=all?[...Object.keys(FOC),'cardio']:ms,ord=e?[mainF(e),...M.filter(x=>x!=mainF(e))]:M;for(const m of uniq(ord)){if(e&&all&&(m=='cardio')!=(e.g=='cardio'))continue;h+=fold(FOC[m]||'Cardio',best1(o.A.filter(x=>mainF(x)==m),m),!!t.q||t.ty||fam)}o.M=o.M.filter(x=>!e||(x.g=='cardio')==(e.g=='cardio')).sort((a,b)=>rk(b,mainF(b))-rk(a,mainF(a)))}
 const z=uniq((P.lim||[]).filter(q=>o.H.some(x=>x.av.includes(q))));
 return(h||`<p class="card">No encontré nada con ${t.q?'esa búsqueda':'ese filtro'}${o.M.length?' y el equipo que tienes marcado. Abajo están los que piden otro equipo':''}.</p>`)+(o.H.length&&z.length?`<p class="note">Oculté ${o.H.length} que cargan ${lst(z.map(q=>ZN[q].toLowerCase()))} por tu molestia o limitación.</p>`:'')+swMiss(t,o.M)}
const swChips=t=>{const e=t.id&&exBy[t.id],c=(v,n)=>`<button class="chip" data-a="xm" data-v="${v}" aria-pressed="${t.mu==v}">${n}</button>`,L=e?(e.g=='cardio'?[['cardio','Cardio']]:[...SWM(e).map(m=>[m,FOC[m]]),...famOf(mainF(e)).map(f=>[f,FAMS[f][0]])]):[...Object.entries(FOC),['cardio','Cardio']];return`<div class="chips">${e?'':c('','Todos')}${L.map(([v,n])=>c(v,n)).join('')}${e&&e.g!='cardio'?c('todo','Todos'):''}</div>`};
const swTy=t=>`<div class="chips" style="margin-top:-8px">${TYF.map(([v,n])=>`<button class="chip ty" data-a="xty" data-v="${v}" aria-pressed="${t.ty==v}">${n}</button>`).join('')}</div>`;
Object.assign(SH2,{
 xsw(t){swInit(t);const e=exBy[t.id],k=t.k||today(),w=ui.xw||'hoy';return head('Cambiar ejercicio')+`<div class="row">${th(e.id)}<span class="grow"><small>En lugar de</small><h3>${e.n}</h3><small>${SWM(e).map(m=>FOC[m]||'Cardio').join(', ')}</small></span></div>
  <div class="seg">${[['hoy',k==today()?'Solo hoy':'Solo ese día'],['plan','En todo mi plan']].map(([v,n])=>`<button data-a="xw" data-v="${v}" aria-pressed="${w==v}">${n}</button>`).join('')}</div>
  <section class="stack"><h2>¿Qué quieres trabajar?</h2>${swChips(t)}</section>
  <input type="search" placeholder="Buscar: Smith, polea, prensa…" aria-label="Buscar ejercicio" value="${esc(t.q)}" data-in="xq">${swTy(t)}<div id="xwl" class="stack" style="gap:22px">${swList(t)}</div>${srcB('var')}`},
 xadd(t){swInit(t);return head('Agregar ejercicio')+swChips(t)+`<input type="search" placeholder="Buscar ejercicio, músculo o equipo" aria-label="Buscar ejercicio" value="${esc(t.q)}" data-in="xq">${swTy(t)}<div id="xwl" class="stack" style="gap:22px">${swList(t)}</div>${btn('cxnew','Agregar un ejercicio propio','alt')}`}});
Object.assign(A2,{
 xm:d=>{cur().mu=d.v;sheets()},xty:d=>{const t=cur();t.ty=t.ty==d.v?'':d.v;sheets()},
 // marca el equipo en el lugar de ese día y usa el ejercicio de una vez
 xhave:d=>{const p=S.p,g=gymOf(p,S.d,d.k),e=exBy[d.n],m=missEq(Pk(d.k),e).map(x=>x.split('|')[0]);g.eq=uniq([...(g.eq||[]),...m]);delete g.nq;syncGym(p);save(p);if(d.id)A.doxsw({id:d.id,n:d.n,k:d.k});else A.addex({id:d.n});Fx.play('swap');toast(`Marqué ${lst(m.map(eqN))} en ${esc(g.n)} y puse ${Mente.lw(e)}`)}});
Object.assign(IN2,{xq:e=>{const t=cur();t.q=e.value;$('#xwl').innerHTML=swList(t)}});
