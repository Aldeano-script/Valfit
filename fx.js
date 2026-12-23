// Sonidos y movimiento de la interfaz: cortos, suaves y siempre opcionales.
const Fx=(()=>{
let c=null,on=true;try{on=localStorage.getItem('valfit-snd')!='0'}catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function ctx(){try{if(!c){c=new(window.AudioContext||window.webkitAudioContext)();try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}}if(c.state!='running')c.resume();return c}catch{return null}}
// tono con ataque suave y caída exponencial
function tone(f,t=0,d=.12,g=.05,f2=0,type='sine'){const a=c.currentTime+t,o=c.createOscillator(),q=c.createGain();o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);q.gain.setValueAtTime(.0001,a);q.gain.exponentialRampToValueAtTime(g,a+.008);q.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(q).connect(c.destination);o.start(a);o.stop(a+d+.02)}
const S={tap:()=>tone(620,0,.045,.022,480),sel:()=>tone(700,0,.06,.03,880),open:()=>tone(420,0,.11,.022,600),back:()=>tone(560,0,.1,.02,400),
 ok:()=>{tone(784,0,.11,.045);tone(1175,.07,.18,.04)},off:()=>tone(520,0,.09,.03,390),drop:()=>{tone(520,0,.07,.05,1050);tone(900,.07,.08,.02,1300)},
 swap:()=>{tone(494,0,.09,.035,587);tone(740,.08,.12,.032,659)},msg:()=>{tone(880,0,.09,.024);tone(1318,.06,.13,.02)},
 ex:()=>[659,880,1319].forEach((f,i)=>tone(f,i*.08,.22,.045)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.1,.42,.05)),
 bell:()=>[0,.24,.48].forEach(t=>tone(988,t,.2,.12)),tick:()=>tone(740,0,.08,.05),go:()=>tone(1175,0,.32,.1),
 // alarma de cardio y plancha: tres tandas claras que se oyen aunque los sonidos de la interfaz estén apagados
 alarm:()=>[0,1.05,2.1].forEach(q=>[0,.17,.34].forEach((t,i)=>{tone([880,1109,1319][i],q+t,.24,.2,0,'triangle')}))};
const play=k=>{if(!on&&!['bell','alarm','go','tick'].includes(k)||!ctx())return;try{S[k]()}catch{}};
const anim=(e,k,o)=>{if(!e||calm.matches||!e.animate)return null;return e.animate(k,o)};
const ez='cubic-bezier(.2,.8,.2,1)';
// entrada escalonada al cambiar de pantalla
function enter(r){if(!r||calm.matches)return;[...r.children].flatMap(e=>e.matches('.ob,.stack:only-child')?[...e.children]:[e]).filter(e=>!e.matches('.btn')||1).slice(0,9).forEach((e,i)=>anim(e,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340,delay:i*32,easing:ez,fill:'backwards'}));grow(r)}
function grow(r){if(calm.matches)return;r.querySelectorAll('.bar i').forEach(e=>anim(e,[{width:'0%'},{width:e.style.width}],{duration:700,easing:ez}));r.querySelectorAll('.cols i').forEach(e=>anim(e,[{height:'0px'},{height:e.style.height}],{duration:620,easing:ez}));r.querySelectorAll('[data-arc]').forEach(e=>{const n=e.getAttribute('stroke-dasharray').split(' ')[1];anim(e,[{strokeDasharray:'0 '+n},{strokeDasharray:e.getAttribute('stroke-dasharray')}],{duration:850,easing:ez})})}
const pop=e=>anim(e,[{transform:'scale(.82)'},{transform:'scale(1.13)',offset:.45},{transform:'none'}],{duration:320,easing:'ease-out'});
// hoja que se va hacia abajo al cerrar
function leave(s){if(!s||calm.matches)return;const y=s.scrollTop,g=s;g.classList.add('gone');document.body.append(g);g.scrollTop=y;const a=anim(g,[{transform:'none',opacity:1},{transform:'translateY(46px)',opacity:0}],{duration:190,easing:'ease-in'});a?a.onfinish=()=>g.remove():g.remove();setTimeout(()=>g.remove(),400)}
// destello breve al completar la rutina
function burst(e){if(!e||calm.matches)return;const w=document.createElement('div');w.className='burst';w.setAttribute('aria-hidden','true');for(let i=0;i<14;i++){const p=document.createElement('i');w.append(p);const a=i/14*Math.PI*2,r=70+(i%3)*26;p.style.background=i%2?'#8df02a':'#2fd88a';anim(p,[{transform:'translate(0,0) scale(.3)',opacity:0},{opacity:1,offset:.2},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1)`,opacity:0}],{duration:900+i%4*90,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'})}e.append(w);setTimeout(()=>w.remove(),1500)}
return{play,enter,grow,pop,leave,burst,arm:ctx,get on(){return on},toggle(){on=!on;try{localStorage.setItem('valfit-snd',on?'1':'0')}catch{}if(on)play('ok');return on}}})();
