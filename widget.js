// Widget de iPhone con Scriptable (app gratuita). iOS no deja que un sitio ponga widgets, así que Valfit arma un script
// con los datos de la persona y ella lo pega en Scriptable. Los datos pasan de app a app en el mismo teléfono: no hay servidor.
/* ---- Lo que corre dentro de Scriptable ---- */
// No se ejecuta en la web: se copia como texto con toString(), así que no puede usar nada de fuera de la función.
async function widgetIOS(INI){
 const NAME='Valfit',SITE='https://aldeano-script.github.io/Valfit/',fm=FileManager.local(),file=fm.joinPath(fm.documentsDirectory(),'valfit-widget.json');
 const DL=['L','M','M','J','V','S','D'],DN=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
 const pad=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,no=k=>{const[y,m,d]=k.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
 const good=d=>!!d&&d.v===1&&typeof d.t=='number'&&/^\d{4}-\d\d-\d\d$/.test(d.k)&&/^\d{4}-\d\d-\d\d$/.test(d.m)&&Array.isArray(d.D);
 const read=()=>{let a=null;try{if(fm.fileExists(file))a=JSON.parse(fm.readString(file))}catch(e){}if(a&&a.off)return good(INI)&&INI.t>a.off?INI:null;return good(a)&&!(good(INI)&&INI.t>a.t)?a:good(INI)?INI:null};
 const write=d=>fm.writeString(file,JSON.stringify(d));
 const parse=s=>{for(const f of[x=>x,decodeURIComponent])try{const d=JSON.parse(f(String(s).trim().replace(/^VALFIT:/,'')));if(good(d))return d}catch(e){}return null};
 const say=async(t,m)=>{const a=new Alert();a.title=t;a.message=m;a.addAction('Listo');await a.present()};

 // colores y letras
 const BG=Color.dynamic(new Color('#04483b'),new Color('#063a30')),INK=new Color('#eafaf0'),MUT=new Color('#a9d3c1'),LIME=new Color('#8df02a'),DARK=new Color('#06281f'),LINE=new Color('#2f7a68'),TONE={r:['#ff6b70','Al máximo'],n:['#ffab57','Ritmo normal'],v:['#8df02a','Relajado']};
 const put=(s,t,f,c,n=1,m=.7)=>{const x=s.addText(String(t));x.font=f;x.textColor=c;x.lineLimit=n;x.minimumScaleFactor=m;return x};
 const sb=(n,w='regular')=>w=='bold'?Font.boldRoundedSystemFont(n):w=='medium'?Font.mediumRoundedSystemFont(n):Font.regularRoundedSystemFont(n);

 // qué toca hoy según la fecha real, aunque Valfit no se haya abierto
 function view(d){const now=new Date(),k=key(now),i=no(k)-no(d.m),w0=i-(now.getDay()+6)%7,live=d.k==k,at=j=>d.D[j]||null,out=i<0||i>=d.D.length,wk=[...Array(7)].map((_,j)=>at(w0+j)),same=w0==0;
  let nx=null;for(let j=i+1;j<d.D.length&&!nx;j++)if(at(j)&&at(j).n)nx={d:j-i==1?'Mañana':DN[((j%7)+7)%7],x:at(j)};
  const t=at(i),plan=wk.filter(x=>x&&(x.n||x.ok)).length,ok=wk.filter(x=>x&&x.ok).length,age=no(k)-no(d.k),T=new Date(d.t);
  return{d,i,out,live,t,nx,wk,wi:(now.getDay()+6)%7,done:live&&!!(t&&t.ok),name:t&&(t.n||t.e)||'Descanso',mus:t&&t.n?t.mu:t&&t.e?'Lo hiciste por tu cuenta':'Camina de 20 a 30 minutos',
   week:same?`${ok} de ${plan}`:`${plan}`,ok,plan,same,
   water:d.wm?live?`${d.w} de ${d.wm}`:`${d.wm}`:live?`${d.w}`:'',left:d.wm&&live?Math.max(0,d.wm-d.w):null,
   age:age==0?`Actualizado ${pad(T.getHours())}:${pad(T.getMinutes())}`:age==1?'Actualizado ayer':`Actualizado hace ${age} días`,old:age>6}}
 const strip=(s,v,z)=>{const r=s.addStack();r.centerAlignContent();v.wk.forEach((x,j)=>{if(j)r.addSpacer(z>18?5:3);const c=r.addStack();c.size=new Size(z,z);c.cornerRadius=z/2;c.centerAlignContent();const ok=x&&x.ok,p=x&&x.n,h=j==v.wi;if(ok)c.backgroundColor=LIME;else if(p||h){c.borderWidth=h?2:1;c.borderColor=h?INK:LINE}put(c,DL[j],sb(z*.55,ok||h?'bold':'medium'),ok?DARK:p||h?INK:MUT)})};
 const top=(s,v)=>{const r=s.addStack();r.centerAlignContent();put(r,v.done?'Hoy, completado':'Hoy',sb(12,'medium'),v.done?LIME:MUT);r.addSpacer();const q=v.t&&!v.done&&TONE[v.t.c];if(q){const o=r.addStack();o.size=new Size(8,8);o.cornerRadius=4;o.backgroundColor=new Color(q[0])}return q};
 const stat=(s,n,t)=>{const r=s.addStack();r.centerAlignContent();put(r,t,sb(12),MUT);r.addSpacer();put(r,n,sb(14,'bold'),INK)};
 const stats=(s,v)=>{let n=0;const a=(x,t)=>{if(n++)s.addSpacer(4);stat(s,x,t)};a(v.week,v.same?'Semana':'Sesiones');if(v.water)a(v.water,v.live||!v.d.wm?'Agua':'Meta de agua');if(v.live&&v.d.pm)a(`${v.d.p} de ${v.d.pm} g`,'Proteína')};
 const list=(s,t,n)=>{const L=t&&t.x||[];L.slice(0,n).forEach((x,j)=>{if(j)s.addSpacer(3);put(s,x,sb(12.5),INK)});if(t&&t.q>n&&L.length){s.addSpacer(3);put(s,`y ${t.q-Math.min(n,L.length)} más`,sb(12),MUT)}};

 function make(fam){const d=read(),w=new ListWidget(),lock=/^accessory/.test(fam||'');if(!lock)w.backgroundColor=BG;
  const mid=new Date();mid.setHours(24,1,0,0);w.refreshAfterDate=new Date(Math.min(mid.getTime(),Date.now()+36e5));
  const v=d&&view(d);if(d&&d.o)w.url=SITE;
  if(!v||v.out){if(fam=='accessoryCircular')put(w,'Abre Valfit',Font.boldSystemFont(11),Color.white(),2);else{put(w,'Valfit',lock?Font.boldSystemFont(14):sb(18,'bold'),lock?Color.white():INK);if(fam!='accessoryInline')put(w,v?'Abre Valfit y actualiza el widget para ver tu plan.':'Faltan tus datos. Abre Valfit, entra a Perfil y luego a Widget.',lock?Font.systemFont(11):sb(13),lock?Color.white():MUT,4)}return w}
  if(lock){const W=Color.white();
   if(fam=='accessoryInline'){put(w,v.done?`${v.name}, completado`:v.name,Font.systemFont(14),W);return w}
   if(fam=='accessoryCircular'){w.addAccessoryWidgetBackground=true;const a=(t,f)=>{const r=w.addStack();r.addSpacer();put(r,t,f,W,1,.5);r.addSpacer()};a(v.same?`${v.ok}/${v.plan}`:v.plan,Font.boldSystemFont(18));a('semana',Font.systemFont(9));return w}
   put(w,v.done?`${v.name}, completado`:v.name,Font.boldSystemFont(15),W);put(w,v.done&&v.nx?`${v.nx.d}: ${v.nx.x.n}`:v.mus,Font.systemFont(12),W);if(v.water)put(w,v.left==null?`Agua: ${v.water}`:v.left?`Faltan ${v.left} de ${v.d.wm} vasos`:'Meta de agua cumplida',Font.systemFont(12),W);return w}
  const wide=fam=='medium'||fam=='large'||fam=='extraLarge',big=wide&&fam!='medium';w.setPadding(14,14,12,14);
  if(!wide){top(w,v);w.addSpacer(2);put(w,v.name,sb(21,'bold'),INK,2,.6);put(w,v.done&&v.nx?`${v.nx.d}: ${v.nx.x.n}`:v.mus,sb(12),MUT,2);w.addSpacer();if(v.water)stat(w,v.water,v.live||!v.d.wm?'Agua':'Meta de agua');else stat(w,v.week,v.same?'Semana':'Sesiones');w.addSpacer(7);strip(w,v,15);return w}
  const q=top(w,v);w.addSpacer(2);const h=w.addStack();h.topAlignContent();
  const l=h.addStack();l.layoutVertically();put(l,v.name,sb(big?28:22,'bold'),INK,1,.6);put(l,v.mus,sb(13),MUT,v.t&&v.t.n?1:2);if(q)put(l,q[1],sb(12,'medium'),new Color(q[0]));
  h.addSpacer();if(!big){h.addSpacer(12);const r=h.addStack();r.layoutVertically();r.size=new Size(140,0);r.addSpacer(3);stats(r,v)}
  if(big){w.addSpacer(12);if(v.done||!(v.t&&v.t.x||[]).length){if(v.nx){put(w,`${v.nx.d}: ${v.nx.x.n}`,sb(16,'bold'),INK);put(w,v.nx.x.mu,sb(13),MUT);w.addSpacer(8);list(w,v.nx.x,5)}}else list(w,v.t,7);w.addSpacer();stats(w,v);w.addSpacer(10)}else{const L=!v.done&&v.t&&v.t.x||[];if(L.length){w.addSpacer(5);put(w,L.join(', '),sb(12),INK,1,1)}w.addSpacer()}
  const b=w.addStack();b.bottomAlignContent();strip(b,v,big?26:20);b.addSpacer();const c=b.addStack();c.layoutVertically();put(c,v.old?'Abre Valfit y actualiza':v.age,sb(10),v.old?new Color('#ffab57'):MUT,2);return w}

 // en la pantalla de inicio o de bloqueo solo dibuja
 if(config.runsInWidget||config.runsInAccessoryWidget){Script.setWidget(make(config.widgetFamily||'small'));return Script.complete()}
 const P=args.queryParameters||{};
 if(P.d){const d=parse(P.d);if(d){write(d);Script.setWidget(make('small'));await say('Widget actualizado','Regresa a Valfit con la flecha de arriba a la izquierda. iOS puede tardar unos minutos en mostrar el cambio.')}else await say('No pude leer los datos','Vuelve a Valfit y toca Actualizar widget otra vez.');return Script.complete()}
 // primera vez: se guarda con el nombre Valfit, que es el que la app usa para actualizarlo
 const first=Script.name()!=NAME;
 if(first){if(good(INI)&&(!read()||read().t<=INI.t))write(INI);let ok=false;try{const me=module.filename,ic=/Mobile Documents|iCloud/i.test(me),F=ic?FileManager.iCloud():fm,to=me.replace(/[^/]+$/,NAME+'.js');F.writeString(to,'// Variables used by Scriptable.\n// These must be at the very top of the file. Do not edit.\n// icon-color: green; icon-glyph: dumbbell;\n'+F.readString(me).replace(/^\/\/ (Variables used by|These must be at|icon-color:).*\n/gm,''));ok=F.fileExists(to)}catch(e){}
  await say(ok?'Tu widget está listo':'Falta un paso',ok?'Ve a tu pantalla de inicio, mantén presionado un espacio vacío, toca Editar y luego Agregar widget. Busca Scriptable y elige un tamaño. Después mantén presionado el widget, toca Editar widget y en Script elige Valfit.\n\nYa puedes borrar este script: quedó guardado otro llamado Valfit.':'Cambia el nombre de este script a Valfit: toca su título arriba. Después agrega el widget de Scriptable a tu pantalla de inicio y elige Valfit.');await make('medium').presentMedium();return Script.complete()}
 const a=new Alert();a.title='Valfit';a.message='Para actualizar el widget abre Valfit, entra a Perfil y luego a Widget.';a.addAction('Ver mi día');a.addAction('Pegar datos copiados');a.addDestructiveAction('Borrar mis datos del widget');a.addCancelAction('Cerrar');const r=await a.presentSheet();
 if(r==0)await make('large').presentLarge();
 if(r==1){const d=parse(Pasteboard.pasteString()||'');if(d){write(d);await say('Widget actualizado','iOS puede tardar unos minutos en mostrar el cambio.')}else await say('No encontré datos de Valfit','En Valfit toca Copiar datos y vuelve a intentarlo.')}
 if(r==2){write({off:Date.now()});await say('Datos borrados','El widget ya no mostrará tu plan.')}
 Script.complete()}

/* ---- Lo que corre en Valfit ---- */
const Wid=(()=>{
 const MU={fa:'Todo el cuerpo',fb:'Todo el cuerpo',fc:'Todo el cuerpo',ua:'Pecho, espalda y brazos',ub:'Espalda, pecho y brazos',la:'Cuádriceps, femoral y glúteos',lb:'Femoral, glúteos y cuádriceps',ps:'Pecho, hombros y tríceps',pl:'Espalda y bíceps',le:'Cuádriceps, femoral y glúteos'};
 // en la app instalada el widget no puede abrir Valfit: iOS mandaría a Safari, que guarda sus datos aparte
 const inst=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,here=()=>!window.claude&&/^https?:$/.test(location.protocol)&&!inst();
 // 5 semanas desde este lunes. Sin peso, molestias ni condiciones de salud
 function data(){const p=S.p,k=today(),m=monday(k),n=dayNo(k)-dayNo(m),tca=has(p,'tca'),D=[...Array(35)].map((_,i)=>{const q=addD(m,i),d=day(q),pl=planAt(p,S.d,q),x=((d.ext||{}).g||[]).length,ok=d.wo&&d.wo.done&&setsOk(d.wo)||x?1:0,w=d.wo,o={};if(pl){o.n=TPL[pl.t][0];o.mu=MU[pl.t]||''}if(w&&(w.done||!pl)){o.n=w.name;if(!pl||w.name!=TPL[pl.t][0])o.mu=`${w.ex.length} ${w.ex.length==1?'ejercicio':'ejercicios'}`}if(!o.n&&x)o.e='Actividad';if(ok)o.ok=1;if(!o.n&&!o.e)return 0;if(pl&&i>=n){const t=tone(p,S.d,q);if(t)o.c=t.c}if(o.n&&i>=n&&i<n+8){const s=sess(q);if(s){o.q=s.ids.length;o.x=s.ids.slice(0,7).map(z=>exBy[z].n)}}return o});
  return{v:1,t:Date.now(),k,m,D,w:day(k).water||0,wm:tca||has(p,'ren')?0:T().w,...(guide(p)?{}:{p:Math.round(eaten(k).p||0),pm:T().p}),...(here()?{o:1}:{})}}
 // qué se mandó la última vez, para avisar solo si hoy, esta semana o las 2 siguientes se ven distintas
 const last=()=>{try{const x=JSON.parse(LS.get('valfit-wid'));return x&&x.m?x:null}catch{return null}},slim=d=>({m:d.m,k:d.k,n:d.D.map(x=>x?x.n||x.e||'':''),ok:d.D.map(x=>x&&x.ok||0),w:d.w,p:d.p||0});
 const diff=()=>{const a=last();if(!a)return false;const b=slim(data()),o=dayNo(b.m)-dayNo(a.m),n=dayNo(b.k)-dayNo(b.m),td=a.k==b.k;return b.n.some((x,i)=>i>=n&&i<n+14&&x!==a.n[i+o])||b.ok.some((x,i)=>i<=n&&x!==(a.ok[i+o]||0))||b.w!=(td?a.w:0)||b.p!=(td?a.p:0)};
 return{data,ios:()=>!Nat.on&&!/Android/i.test(navigator.userAgent),on:()=>!!LS.get('valfit-wid'),up:()=>!!(last()||{}).u,mark:(d,u)=>LS.set('valfit-wid',JSON.stringify({...slim(d),u:u||(last()||{}).u?1:0})),old:diff,
  text:d=>`await (${widgetIOS.toString()})(${JSON.stringify(d).replace(/[\u2028\u2029]/g,' ')});\n`,url:d=>'scriptable:///run/Valfit?d='+encodeURIComponent(JSON.stringify(d))}})();
const widCopy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);toast(ok);return true}catch{const e=$('#widt');if(e){e.closest('label').hidden=false;e.value=txt;e.focus();e.select();toast('Selecciona todo y copia el texto')}return false}};
const widPv=()=>{const d=Wid.data(),n=dayNo(d.k)-dayNo(d.m),t=d.D[n]||{},W=d.D.slice(0,7);return`<div class="hero" style="margin:0 auto;width:170px;height:170px;border-radius:30px;padding:15px;display:flex;flex-direction:column" role="img" aria-label="Así se ve el widget: ${esc(t.n||t.e||'Descanso')}"><small>${t.ok?'Hoy, completado':'Hoy'}</small><b style="font-size:21px;line-height:1.15">${esc(t.n||t.e||'Descanso')}</b><small style="font-size:12.5px">${t.n?esc(t.mu):t.e?'Lo hiciste por tu cuenta':'Camina de 20 a 30 minutos'}</small><div class="row sp" style="margin-top:auto"><small>Agua</small><b style="font-size:14px">${d.wm?`${d.w} de ${d.wm}`:d.w}</b></div><div style="display:flex;justify-content:space-between;margin-top:6px">${W.map((x,i)=>`<span style="width:17px;height:17px;border-radius:50%;display:grid;place-items:center;font-size:9.5px;font-weight:600;${x.ok?'background:var(--lime);color:#06281f':i==n?'box-shadow:inset 0 0 0 2px #eafaf0':x.n?'box-shadow:inset 0 0 0 1px #2f7a68':'color:var(--mut)'}">${DL[i]}</span>`).join('')}</div></div>`};
Object.assign(SH2,{
 wid(){const on=Wid.on(),st=(n,t,x,b='')=>`<div class="card stack"><h3>${n}. ${t}</h3><p style="font-size:15px">${x}</p>${b}</div>`,setup=st(1,'Instala Scriptable','Es una app gratuita del App Store que permite mostrar widgets propios. Si ya la tienes, sigue al paso 2.','<a class="btn alt" href="https://apps.apple.com/mx/app/scriptable/id1405459188" target="_blank" rel="noopener">Ver en App Store</a>')+st(2,'Copia tu widget','Lleva tu plan de las próximas semanas, para que muestre el día correcto aunque no abras Valfit.',btn('widc','Copiar widget'))+st(3,'Pégalo en Scriptable','Abre Scriptable, toca + arriba a la derecha y pega. Luego toca el botón de reproducir, abajo a la derecha.')+st(4,'Ponlo en tu pantalla','Mantén presionado un espacio vacío de tu pantalla de inicio, toca Editar y luego Agregar widget. Busca Scriptable y elige un tamaño. Después mantén presionado el widget, toca Editar widget y en Script elige Valfit.');
  return head('Widget para iPhone')+`<p>Tu entrenamiento, tu agua y tu semana en la pantalla de inicio o de bloqueo. No necesitas Claude.</p>${widPv()}${on?`<section class="stack"><h2>Actualizar</h2><p class="mut">Un widget no puede leer Valfit por su cuenta. Toca aquí cuando quieras pasarle tu agua, tus sesiones o un cambio de plan.</p>${btn('widu','Actualizar widget')}${btn('widd','¿No se abrió Scriptable? Copiar datos','alt')}<small>Si copias los datos, abre el script Valfit en Scriptable y elige Pegar datos copiados.</small></section>`:''}<label hidden>Copia este texto<textarea id="widt" rows="4" readonly></textarea></label>${on?`<details ${Wid.up()?'':'open'}><summary style="min-height:44px;display:flex;align-items:center;font-weight:500">${Wid.up()?'Volver a instalarlo':'Pasos para instalarlo'}</summary><div class="stack">${setup}</div></details>`:`<section class="stack"><h2>Instalarlo</h2>${setup}</section>`}<small>Tus datos pasan de Valfit a Scriptable dentro de tu iPhone. No se envían a ningún servidor. No incluyen tu peso, tus molestias ni tus condiciones de salud.</small>`}});
Object.assign(A2,{
 widc:async()=>{const d=Wid.data();if(await widCopy(Wid.text(d),'Widget copiado. Ahora pégalo en Scriptable'))Wid.mark(d);else LS.set('valfit-wid','x')},
 widu:()=>{const d=Wid.data();if(window.claude)return A2.widd();Wid.mark(d,1);location.href=Wid.url(d);setTimeout(()=>{if(!document.hidden){sheets();if(!cur())render()}},1500)},
 widd:async()=>{const d=Wid.data();if(await widCopy('VALFIT:'+JSON.stringify(d),'Datos copiados. Ahora abre Scriptable'))Wid.mark(d,1)}});
