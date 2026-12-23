// Cuerpo y movimiento. Mundo: x adelante, y arriba, z derecha de la persona. 1 unidad = 0.93 cm aprox.
// Cada pose describe el cuerpo; las articulaciones se resuelven con cinemática inversa y se interpolan por ángulos,
// de modo que manos y pies recorren arcos naturales y lo que está apoyado no se desliza.
const Body=(()=>{
const D=Math.PI/180;let T,v,q,R={},EX_={},N=[],ID={},mesh,skel,B=[],G0={},ready=false;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function decode(){const b=atob(HUMAN.bin),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);HUMAN.bin=null;const n=HUMAN.n,t=HUMAN.nt[0]+HUMAN.nt[1]+HUMAN.nt[2];let o=0;const take=(C,c)=>{const a=new C(u.buffer.slice(o,o+c*C.BYTES_PER_ELEMENT));o+=c*C.BYTES_PER_ELEMENT;return a};
 const p=take(Int16Array,n*3);if(n%2)o+=2;return{p,uv:take(Uint16Array,n*2),f:take(Uint16Array,t*3),nr:take(Int8Array,n*4),si:take(Uint8Array,n*4),sw:take(Uint8Array,n*4),m:take(Uint8Array,n*14),k:take(Uint8Array,n),ao:take(Uint8Array,n)}}
let HUMAN;const cache={};
// base ortonormal (d principal, s secundario) → cuaternión que lleva la base de reposo a la actual
const M4=()=>new T.Matrix4();
function basis(d,s){const a=d.clone().normalize(),b=s.clone().addScaledVector(a,-s.dot(a));if(b.lengthSq()<1e-6)b.set(-a.y,a.x,.01);b.normalize();return new T.Quaternion().setFromRotationMatrix(M4().makeBasis(a,b,v().crossVectors(a,b)))}
const from=(b0i,d,s)=>basis(d,s).multiply(b0i);
function init(sex='m',base=''){if(cache[sex]){({R,EX_,N,ID,mesh,skel,B,G0,HUMAN}=cache[sex]);return}HUMAN=window.HUMANS[sex];R={};EX_={};ID={};G0={};T=THREE;v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);q=(ax,deg)=>new T.Quaternion().setFromAxisAngle(ax,deg*D);
 for(const k in HUMAN.rest)R[k]=v(...HUMAN.rest[k]);for(const k in HUMAN.ext)EX_[k]=v(...HUMAN.ext[k]);N=HUMAN.names;N.forEach((n,i)=>ID[n]=i);
 const d=decode(),g=new T.BufferGeometry(),n=HUMAN.n,pos=new Float32Array(n*3);for(let i=0;i<pos.length;i++)pos[i]=d.p[i]/HUMAN.scl;
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(d.uv,2,true));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>d.nr[Math.floor(i/3)*4+i%3]/127),3));g.setIndex(new T.BufferAttribute(d.f,1));g.setAttribute('skinIndex',new T.BufferAttribute(d.si,4));g.setAttribute('skinWeight',new T.BufferAttribute(d.sw,4,true));
 g.setAttribute('ao',new T.BufferAttribute(d.ao,1,true));g.setAttribute('hl',new T.BufferAttribute(new Uint8Array(n*4),4,true));const col=new Float32Array(n*3),K=(sex=='m'?[0x1f2427,0x2a3034,0x1f2427,0x1f2427]:[0x1f2427,0x2a3034,0x0d8a66,0x11a078]).map(h=>new T.Color(h)),wh=new T.Color(1,1,1);for(let i=0;i<n;i++){const c=Math.floor(d.k[i]/10)==1?K[d.k[i]%10]:wh;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(col,3));
 let o=0;HUMAN.nt.forEach((t,i)=>{g.addGroup(o,t*3,i);o+=t*3});
 const ld=new T.TextureLoader(),tl={n:0},tx=(f)=>{const t=ld.load(base+f,()=>{tl.n++;if(tl.n==2&&Body.onload)Body.onload()});t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const sh=(m,warm)=>{m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 hl;attribute float ao;varying vec4 vHl;varying float vAo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHl=hl;vAo=ao;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vHl;varying float vAo;').replace('#include <color_fragment>',`#include <color_fragment>
  float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 hc=vHl.rgb*vHl.rgb;diffuseColor.rgb=mix(diffuseColor.rgb,hc*(.72+lum*.9),vHl.a);diffuseColor.rgb*=${warm?'pow(vec3(max(vAo,.08)),vec3(.75,1.15,1.35))':'mix(.45,1.,vAo)'};`).replace('#include <opaque_fragment>',`float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*fr*${warm?'vec3(.34,.22,.17)':'.12'};\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>warm?'w':'c';return m};
 const mat=[sh(new T.MeshStandardMaterial({map:tx('skin_'+sex+'.jpg'),roughness:.55}),1),sh(new T.MeshStandardMaterial({vertexColors:true,roughness:.82})),sh(new T.MeshStandardMaterial({map:tx('parts_'+sex+'.webp'),alphaTest:.35,side:T.DoubleSide,roughness:.7}))];
 mesh=new T.SkinnedMesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.data=d;
 B=N.map(()=>new T.Bone());B.forEach(b=>{b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false});skel=new T.Skeleton(B,N.map(n=>M4().makeTranslation(-R[n].x,-R[n].y,-R[n].z)));mesh.bindMode='detached';mesh.bind(skel,M4());
 for(const s of'RL'){const S=R['ua1'+s],E=R['fa1'+s],W=R['hand'+s],ax=v().subVectors(W,S).normalize(),bend=v().subVectors(E,S);bend.addScaledVector(ax,-bend.dot(ax)).normalize();
  const hd=v().subVectors(R['f31'+s],W).normalize(),th=v().subVectors(R['f21'+s],R['f51'+s]);th.addScaledVector(hd,-th.dot(hd)).normalize();const palm=v().crossVectors(th,hd);if(s=='L')palm.negate();
  const kn=R['shin'+s],hp=R['th1'+s],an=R['foot'+s];
  G0[s]={ua:basis(v().subVectors(E,S),bend).invert(),fa:basis(v().subVectors(W,E),bend).invert(),fd:v().subVectors(W,E).normalize(),ud:v().subVectors(E,S).normalize(),hand:basis(hd,th).invert(),hd,th,palm,grip:v().subVectors(R['f31'+s],W).multiplyScalar(.86).addScaledVector(palm,3.1),flat:v().subVectors(R['f31'+s],W).multiplyScalar(.75).addScaledVector(palm,1.6),
   UA:S.distanceTo(E),FA:E.distanceTo(W),TH:hp.distanceTo(kn),SH:kn.distanceTo(an),th1:basis(v().subVectors(kn,hp),v(1,0,0)).invert(),sh1:basis(v().subVectors(an,kn),v(1,0,0)).invert(),fax:v().crossVectors(hd,palm).normalize(),an,ball:v().subVectors(R['toe'+s],an)}}
 cache[sex]={tl,R,EX_,N,ID,mesh,skel,B,G0,HUMAN};ready=true}
// resalta músculos: principales y de apoyo
function paint(on,sec){const h=mesh.geometry.attributes.hl,d=mesh.data,M=HUMAN.mu,A=on.map(k=>M.indexOf(k)),S=sec.map(k=>M.indexOf(k));for(let i=0;i<HUMAN.n;i++){let a=0,b=0;for(const k of A)a=Math.max(a,d.m[i*14+k]);for(const k of S)b=Math.max(b,d.m[i*14+k]);const p=a>=b*.6;h.array[i*4]=p?124:188;h.array[i*4+1]=p?244:226;h.array[i*4+2]=p?30:120;h.array[i*4+3]=p?a*.72:b*.42}h.needsUpdate=true}
function ik(a,b,l1,l2,pole){const d=v().subVectors(b,a),L=cl(d.length(),Math.abs(l1-l2)+.5,l1+l2-.12);d.normalize();const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-5)p.set(-d.y,d.x,.01).addScaledVector(d,-(-d.y*d.x+d.x*d.y));p.normalize();const c=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),k=a.clone().addScaledVector(d,l1*c).addScaledVector(p,l1*Math.sqrt(1-c*c)),e=a.clone().addScaledVector(d,L);return{k,e,p}}
const twist=(Q,ax)=>{const d=Q.x*ax.x+Q.y*ax.y+Q.z*ax.z,t=new T.Quaternion(ax.x*d,ax.y*d,ax.z*d,Q.w);if(t.lengthSq()<1e-8)return new T.Quaternion();t.normalize();if(t.w<0){t.x*=-1;t.y*=-1;t.z*=-1;t.w*=-1}return t};
const frac=(Q,f)=>new T.Quaternion().slerp(Q,f);
const X=()=>v(1,0,0),Y=()=>v(0,1,0),Z=()=>v(0,0,1);
/* tronco: h cadera [x,y], t inclinación del pecho, p de la pelvis, hd cabeza respecto al pecho, tw giro, sd inclinación lateral */
function trunk(m){const o={Q:{},P:{}},t=m.t||0,p=m.p??t,tw=m.tw||0,sd=m.sd||0,hd=m.hd||0,rot=(a,w,s)=>q(Z(),-a).multiply(q(X(),s||0)).multiply(q(Y(),w||0));
 const hip=v(m.h[0],m.h[1],m.hz||0),hr=v().addVectors(R.th1R,R.th1L).multiplyScalar(.5);o.Q.pelvis=rot(p,m.pw||0,m.ps||0);o.P.pelvis=hip.clone().add(v().subVectors(R.pelvis,hr).applyQuaternion(o.Q.pelvis));o.hip=hip;
 let pr='pelvis';const add=(n,Q)=>{o.P[n]=o.P[pr].clone().add(v().subVectors(R[n],R[pr]).applyQuaternion(o.Q[pr]));o.Q[n]=Q;pr=n};const L=(a,b,f)=>a+(b-a)*f;
 for(const[n,f]of[['sp1',.18],['sp2',.42],['sp3',.72],['chest',1]])add(n,rot(L(p,t,f),L(m.pw||0,tw,f),L(m.ps||0,sd,f)));
 for(const[n,f]of[['neck',.35],['neck2',.65],['head',1]])add(n,rot(t+hd*f,tw*(1-f*.8),sd*(1-f)));
 o.up=Y().applyQuaternion(o.Q.chest);o.fw=X().applyQuaternion(o.Q.chest);o.pf=X().applyQuaternion(o.Q.pelvis);o.pu=Y().applyQuaternion(o.Q.pelvis);o.mid=o.P.chest.clone().add(v().subVectors(v().addVectors(R.shR,R.shL).multiplyScalar(.5),R.chest).applyQuaternion(o.Q.chest));return o}
function clav(o,s,ud,sc,el){const g=s=='R'?1:-1,down=-ud.dot(o.up),fwd=ud.dot(o.fw),a=Math.acos(cl(down,-1,1))/D,e=cl((a-35)/145,0,1)*30+(el||0),pr=cl(fwd,0,1)*10+(sc||0)*15;
 const Q=o.Q.chest.clone().multiply(q(Y(),g*pr)).multiply(q(X(),-g*e));const P=o.P.chest.clone().add(v().subVectors(R['clav'+s],R.chest).applyQuaternion(o.Q.chest));return{Q,P,S:P.clone().add(v().subVectors(R['sh'+s],R['clav'+s]).applyQuaternion(Q))}}
const V3=(a,g)=>v(a[0],a[1],a[2]*g);
function handQ(s,fd,m,k){const g=s=='R'?1:-1,G=G0[s],hm=m['hm'+k]??m.hm??'g';const th=V3(m['th'+k]||m.th||[1,0,0],g).normalize();
 if(hm=='f'){const d=V3(m.hd3||[1,0,-.1],g).normalize();return basis(d,th).multiply(G.hand.clone())}
 let d=fd.clone().addScaledVector(th,-fd.dot(th));if(d.length()<.35)d.copy(fd);const wf=m.wf||0;d.normalize();if(wf){const pn=v().crossVectors(th,d).multiplyScalar(g);d.addScaledVector(pn,Math.tan(wf*D)).normalize()}return basis(d,th).multiply(G.hand.clone())}
function arm(o,s,m,k){ // k: sufijo de la extremidad ('' derecha, '2' izquierda si es distinta)
 const g=s=='R'?1:-1,G=G0[s],flat=(m['hm'+k]??m.hm)=='f',ar=m['ar'+k]||(!m['a'+k]&&k?m.ar:null),aw=m['a'+k]||(k?m.a:null);const at=m['at'+k]||(k&&!m['a'+k]&&!m['ar'+k]?m.at:null);const A=at&&!m['a'+k]&&!m['ar'+k]?o.mid.clone().addScaledVector(o.fw,at[0]).addScaledVector(o.up,at[1]).addScaledVector(Z().applyQuaternion(o.Q.chest),at[2]*g):ar&&!m['a'+k]?o.mid.clone().add(V3(ar,g)):V3(aw||[0,0,30],g);
 const pole=V3(m['ep'+k]||m.ep||[-1,-.2,.3],g);if(m.epc||ar){/* codo relativo al mundo */}
 let ud=v(0,-1,0).applyQuaternion(o.Q.chest),fd=null,c,w,r,H;const sc=m['sc'+k]??m.sc,el=m['el'+k]??m.el;c=clav(o,s,ud,sc,el);fd=v().subVectors(A,c.S).normalize();
 for(let i=0;i<7;i++){H=handQ(s,fd,m,k);w=A.clone().sub((flat?G.flat:G.grip).clone().applyQuaternion(H));r=ik(c.S,w,G.UA,G.FA,pole);fd=v().subVectors(r.e,r.k).normalize();ud=v().subVectors(r.k,c.S).normalize();c=clav(o,s,ud,sc,el)}
 r=ik(c.S,w,G.UA,G.FA,pole);return{ud:v().subVectors(r.k,c.S).normalize(),fd:v().subVectors(r.e,r.k).normalize(),p:r.p,H,sc,el}}
function footQ(s,m,k,yaw,pitch){const g=s=='R'?1:-1;return q(Y(),-g*yaw).multiply(q(Z(),pitch))}
function leg(o,s,m,k){const g=s=='R'?1:-1,G=G0[s],hp=o.P.pelvis.clone().add(v().subVectors(R['th1'+s],R.pelvis).applyQuaternion(o.Q.pelvis));const f=m['f'+k]||(m['F'+k]?null:m.f),F=f?null:(m['F'+k]||m.F),yaw=m['fy'+k]??m.fy??9;let an,FQ=null,tq=null;
 if(f){const lift=m['fl'+k]??(k&&m['f'+k]?0:m.fl)??0,y=q(Y(),-g*yaw);FQ=y.clone().multiply(q(Z(),-lift));tq=y.clone().multiply(q(Z(),-Math.min(lift,0)));const ball=v(f[0],G.an.y+(m['gy'+k]??(k&&m['f'+k]?0:m.gy)??0),f[1]*g).add(G.ball.clone().applyQuaternion(y));an=ball.sub(G.ball.clone().applyQuaternion(FQ))}else{an=V3(F,g);const fp=m['fp'+k]??m.fp;if(fp!=null)FQ=footQ(s,m,k,yaw,fp)}
 const kn=m['kn'+k]??m.kn??(f?yaw:4),kp=m['kp'+k]||m.kp,pole=kp?V3(kp,g):o.pf.clone().addScaledVector(o.pu,.35).add(v(0,0,0)).normalize().addScaledVector(Z().applyQuaternion(o.Q.pelvis),g*Math.tan(kn*D));
 const r=ik(hp,an,G.TH,G.SH,pole);return{hp,ud:v().subVectors(r.k,hp).normalize(),fd:v().subVectors(r.e,r.k).normalize(),p:r.p,FQ,tq,pf:m['pf'+k]??m.pf??8,fix:!!(f||FQ)}}
const mixN=(a,b,u)=>a==null||b==null?(a??b):typeof a=='number'?a+(b-a)*u:Array.isArray(a)?a.map((x,i)=>mixN(x,b[i],u)):a;
const mix=(A,B,u)=>{const o={};for(const k in A)o[k]=mixN(A[k],B[k],u);for(const k in B)if(!(k in A))o[k]=B[k];return o};
const sl=(a,b,u)=>{const d=cl(a.dot(b),-1,1);if(d>.9999)return a.clone().lerp(b,u).normalize();const Q=new T.Quaternion().setFromUnitVectors(a,b);return a.clone().applyQuaternion(frac(Q,u)).normalize()};
// si una clave aparece solo en algunos cuadros, los demás toman su valor neutro
const full=(ex,i)=>{const m={...(ex.d||{}),...ex.F[i]},on=k=>ex.F.some(f=>k in f);if(m.p==null&&on('p'))m.p=m.t||0;for(const k of['hd','sc','el','gy','tw','sd','pw','ps'])if(m[k]==null&&on(k))m[k]=0;if(m.kn==null&&on('kn'))m.kn=m.f?m.fy??9:4;return m};
const same=(a,b)=>a&&b&&a.every((x,i)=>Math.abs(x-b[i])<.01);
function keys(ex){return (ex._k??={})[mesh.uuid]??=ex.F.map((_,i)=>{const m=full(ex,i),o=trunk(m);return{m,aR:arm(o,'R',m,''),aL:arm(o,'L',m,(m.a2||m.ar2)?'2':''),lR:leg(o,'R',m,''),lL:leg(o,'L',m,(m.f2||m.F2)?'2':'')}})}
/* pose entre dos claves */
function between(ex,i,j,u,ue){const K=keys(ex),A=K[i],C=K[j],m=mix(A.m,C.m,u);const arc=ex.arc&&(ex.arc[i]||null);if(arc){const w=Math.sin(Math.PI*u);if(arc[0]){m.gy=(m.gy||0)+arc[0]*w;if(m.F)m.F=[m.F[0],m.F[1]+arc[0]*w,m.F[2]]}if(arc[1]){m.gy2=(m.gy2??0)+arc[1]*w;if(m.F2)m.F2=[m.F2[0],m.F2[1]+arc[1]*w,m.F2[2]]}if(arc[2])m.h=[m.h[0],m.h[1]+arc[2]*w]}if(m.arc)for(const k of['','2']){const w=m.arc[k?1:0];if(w&&m['F'+k])m['F'+k]=[m['F'+k][0],m['F'+k][1]+w*Math.sin(Math.PI*u),m['F'+k][2]]}if(ex.bal){const bx=ex.bal[i]+(ex.bal[j]-ex.bal[i])*u;for(let n=0;n<6;n++){const o=trunk(m),p=o.mid.clone().addScaledVector(o.fw,m.at[0]).addScaledVector(o.up,m.at[1]),e=bx-p.x,dt=e/56/D;m.t+=dt;m.p=(m.p??m.t)+dt*.9}}
 const o=trunk(m),pin=ex.pin||'';const out={o,m,arms:{},legs:{}};
 for(const s of'RL'){const k=s=='L'&&(m.a2||m.ar2)?'2':'',a=A['a'+s],c=C['a'+s];const Aw=A.m['a'+k]||(k?null:A.m.a),Cw=C.m['a'+k]||(k?null:C.m.a);
  if(pin.includes('a')||A.m['at'+k]||(k==''&&A.m.at)||(!k&&A.m.at)||same(Aw,Cw)&&!A.m['ar'+k])out.arms[s]=arm(o,s,m,k);else out.arms[s]={ud:sl(a.ud,c.ud,u),fd:sl(a.fd,c.fd,u),p:sl(a.p,c.p,u),H:a.H.clone().slerp(c.H,u),sc:mixN(a.sc,c.sc,u),el:mixN(a.el,c.el,u)};
  const kk=s=='L'&&(m.f2||m.F2)?'2':'',l=A['l'+s],n=C['l'+s];
  if(l.fix&&n.fix||pin.includes('l')||same(A.m['F'+kk]||A.m.F,C.m['F'+kk]||C.m.F))out.legs[s]=leg(o,s,m,kk);else out.legs[s]={ud:sl(l.ud,n.ud,u),fd:sl(l.fd,n.fd,u),p:sl(l.p,n.p,u),pf:mixN(l.pf,n.pf,u),FQ:l.FQ&&n.FQ?l.FQ.clone().slerp(n.FQ,u):null,tq:l.tq&&n.tq?l.tq:null}}
 return finish(out)}
function direct(m){const o=trunk(m);return finish({o,m,arms:{R:arm(o,'R',m,''),L:arm(o,'L',m,(m.a2||m.ar2)?'2':'')},legs:{R:leg(o,'R',m,''),L:leg(o,'L',m,(m.f2||m.F2)?'2':'')}})}
const THUMB={g:[[.55,.8,.12],[.55,.55,-.75],[.25,-.1,-.95]],k:[[.6,.75,.1],[.5,.6,-.7],[.2,0,-.95]],o:1,f:1,r:[[.7,.35,.6],[.8,.35,.35],[.85,.4,.1]]};
const CURL={g:[62,88,48],o:[14,18,10],f:[-22,-6,-6],r:[28,34,20],k:[78,92,60]};
function finish(z){const{o,m}=z,P=o.P,Q=o.Q;z.J={};
 for(const s of'RL'){const G=G0[s],a=z.arms[s],c=clav(o,s,a.ud,a.sc,a.el);P['clav'+s]=c.P;Q['clav'+s]=c.Q;const S=c.S,E=S.clone().addScaledVector(a.ud,G.UA),W=E.clone().addScaledVector(a.fd,G.FA),U=from(G.ua,a.ud,a.p),F=from(G.fa,a.fd,a.p);
  // el giro del hombro se reparte entre deltoides y brazo para no torcer la piel
  const rel=c.Q.clone().invert().multiply(U),tw=twist(rel,G.ud),sw=rel.clone().multiply(tw.clone().invert()),u1=c.Q.clone().multiply(sw).multiply(frac(tw,.45));
  P['sh'+s]=P['ua1'+s]=P['ua2'+s]=S;Q['sh'+s]=c.Q.clone().slerp(u1,.4);Q['ua1'+s]=u1;Q['ua2'+s]=U;
  const ht=twist(F.clone().invert().multiply(a.H),G.fd);P['fa1'+s]=P['fa2'+s]=E;Q['fa1'+s]=F.clone().multiply(frac(ht,.25));Q['fa2'+s]=F.clone().multiply(frac(ht,.72));P['hand'+s]=W;Q['hand'+s]=a.H;
  const k=s=='L'&&(m.a2||m.ar2)?'2':'',hm=m['hm'+k]??m.hm??'g',cu=CURL[hm]||CURL.g;
  for(let i=1;i<=5;i++){let pq=a.H,pn='hand'+s;for(let j=1;j<=3;j++){const n='f'+i+j+s;P[n]=P[pn].clone().add(v().subVectors(R[n],R[pn]).applyQuaternion(pq));if(i==1){const to=j==3?EX_['f1t'+s]:R['f1'+(j+1)+s],d0=v().subVectors(to,R[n]).normalize(),w=THUMB[hm]||THUMB.g;if(w!==1){const c=w[j-1],d1=G.hd.clone().multiplyScalar(c[0]).addScaledVector(G.palm,c[1]).addScaledVector(G.th,c[2]).normalize();Q[n]=a.H.clone().multiply(new T.Quaternion().setFromUnitVectors(d0,d1))}else Q[n]=a.H.clone();pq=Q[n];pn=n;continue}
   const r=q(G.fax,cu[j-1]*(1+.05*(i-3)));pq=pq.clone().multiply(r);Q[n]=pq;pn=n}}
  z.J['S'+s]=S;z.J['E'+s]=E;z.J['W'+s]=W;z.J['G'+s]=W.clone().add((hm=='f'?G.flat:G.grip).clone().applyQuaternion(a.H));z.J['th'+s]=G.th.clone().applyQuaternion(a.H);z.J['fd'+s]=a.fd;
  const l=z.legs[s],hp=P.pelvis.clone().add(v().subVectors(R['th1'+s],R.pelvis).applyQuaternion(Q.pelvis)),K=hp.clone().addScaledVector(l.ud,G.TH),An=K.clone().addScaledVector(l.fd,G.SH),TQ=from(G.th1,l.ud,l.p),SQ=from(G.sh1,l.fd,l.p);P['th1'+s]=P['th2'+s]=hp;Q['th1'+s]=Q.pelvis.clone().slerp(TQ,.55);Q['th2'+s]=TQ;P['shin'+s]=K;Q['shin'+s]=SQ;
  const FQ=l.FQ||SQ.clone().multiply(q(Z(),-(l.pf??8)));P['foot'+s]=An;Q['foot'+s]=FQ;P['toe'+s]=An.clone().add(G.ball.clone().applyQuaternion(FQ));Q['toe'+s]=l.tq||FQ;z.J['H'+s]=hp;z.J['K'+s]=K;z.J['A'+s]=An;z.J['T'+s]=P['toe'+s];z.J['sq'+s]=SQ}
 z.J.hip=o.hip;z.J.mid=o.mid;z.J.up=o.up;z.J.fw=o.fw;z.J.pf=o.pf;z.J.pu=o.pu;z.J.head=P.head.clone().add(v(2,12,0).applyQuaternion(Q.head));return z}
function apply(z,breath=0){const M=M4(),one=v(1,1,1);N.forEach((n,i)=>{const s=n=='chest'?v(1+breath*.03,1+breath*.004,1+breath*.018):one;B[i].matrixWorld.compose(z.o.P[n],z.o.Q[n],s)})}
return{ok:s=>!!cache[s]&&cache[s].tl.n>1,init,paint,between,direct,apply,keys,full,get mesh(){return mesh},get R(){return R},v:(...a)=>v(...a),D}})();
