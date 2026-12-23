// Maniquí 3D de Valfit. Convierte las poses (x adelante, y abajo, z lateral) en una figura con músculos resaltados,
// y la dibuja desde varios ángulos con un solo renderizador compartido.
const Fig=(()=>{
const rad=Math.PI/180,TL=62,UA=34,FA=32,TH=48,SH=46;
const mix=(a,b,u)=>a==null||b==null?(a??b):Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
const lerp=(A,B,u)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))o[k]=mix(A[k],B[k],u);return o};
function segs(ex){const n=ex.F.length,hold=ex.hold??.35,ts=ex.ts||(n==2?[1.8,1.4]:Array(n).fill(1.1)),o=[];for(let i=0;i<n;i++)o.push({a:i,b:(i+1)%n,d:ts[i],hold,ph:ex.ph[i%ex.ph.length]});return o}
const total=ex=>segs(ex).reduce((a,s)=>a+s.d+s.hold,0);
function at(ex,t){const S=segs(ex),T=total(ex);t=((t%T)+T)%T;const p=t/T;for(const s of S){if(t<s.d+s.hold){let u=Math.min(1,t/s.d);if(!ex.lin)u=.5-.5*Math.cos(Math.PI*u);return{f:lerp(ex.F[s.a],ex.F[s.b],u),ph:s.ph,p,T}}t-=s.d+s.hold}return{f:ex.F[0],ph:S[0].ph,p:0,T}}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
let R3=null,cam,scene,man,propG,cur=null,failed=false;
const COL={skin:0xdcebe0,short:0x0b7d60,shoe:0xf7fff9,sole:0x0fae78,hair:0x123c33,on:0x8df02a,sec:0xb9e58c};
const g=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s)),ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/* ---- piezas ---- */
const mat=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});
const plain=(c,r=.55,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,transparent:true});
// extremidad: tubo de sección variable; u a lo largo, a=ángulo (0 = lado frontal del hueso)
function limb(len,rf,parts,nR=22,nS=26){const pos=[],idx=[],tag=[];for(let i=0;i<=nR;i++){const u=i/nR;for(let j=0;j<=nS;j++){const a=j/nS*Math.PI*2,r=rf(u,a);pos.push(Math.cos(a)*r,u*len,Math.sin(a)*r);tag.push(parts(u,a))}}
 for(let i=0;i<nR;i++)for(let j=0;j<nS;j++){const p=i*(nS+1)+j,q=p+nS+1;idx.push(p,q,p+1,q,q+1,p+1)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(pos.length),3));G.setIndex(idx);G.computeVertexNormals();const m=new THREE.Mesh(G,mat());m.tag=tag;m.castShadow=true;return m}
const front=(a,w)=>ss(Math.cos(w+.35),Math.cos(w-.35),Math.cos(a)),back=(a,w)=>front(a+Math.PI,w);
const thigh=()=>limb(TH,(u,a)=>{const b=[9.6-3.6*ss(.25,1,u)];return b[0]+1.5*front(a,1)*g(u,.45,.25)+1.1*back(a,1)*g(u,.4,.22)},(u,a)=>({quad:front(a,1.25)*ss(.1,.24,u)*(1-ss(.86,.97,u)),ham:back(a,1.15)*ss(.16,.28,u)*(1-ss(.84,.95,u)),short:1-ss(.34,.38,u)}));
const shin=()=>limb(SH,(u,a)=>5.9-2.3*ss(.4,.95,u)-.4*g(u,.1,.08)+2.3*back(a,1.05)*g(u,.28,.15)+.5*front(a,.6)*g(u,.3,.2),(u,a)=>({calf:back(a,1.3)*ss(.06,.16,u)*(1-ss(.52,.7,u))}));
const upper=()=>limb(UA,(u,a)=>5.7-1.2*ss(.5,1,u)+1.2*front(a,.95)*g(u,.55,.2)+1.1*back(a,1.05)*g(u,.42,.22),(u,a)=>({bi:front(a,1.15)*ss(.26,.4,u)*(1-ss(.85,.96,u)),tri:back(a,1.2)*ss(.18,.32,u)*(1-ss(.8,.95,u)),delt:1-ss(.22,.38,u)}));
const fore=()=>limb(FA,(u,a)=>4.6+.7*g(u,.22,.14)-1.7*ss(.35,1,u),(u,a)=>({fore:ss(.04,.14,u)*(1-ss(.6,.85,u))}));
function ball(r,t,sx=1,sy=1,sz=1){const G=new THREE.SphereGeometry(r,24,18);G.scale(sx,sy,sz);G.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(G.attributes.position.count*3),3));const m=new THREE.Mesh(G,mat());const p=G.attributes.position;m.tag=[...Array(p.count)].map((_,i)=>typeof t=='function'?t(p.getX(i),p.getY(i),p.getZ(i)):{[t]:1});m.castShadow=true;return m}
// torso: secciones sobre una columna curva
const SEC=[[-.17,6,5,-.5],[-.13,11,8.4,-.8],[-.05,14.2,10.4,-1],[.05,14.4,10.4,-.8],[.16,13,9.2,0],[.3,11.8,8.2,.4],[.44,12.6,8.6,.5],[.58,14.6,10,.7],[.7,16,11.2,1],[.8,16.3,11.2,1],[.9,15.6,9.6,.3],[.97,13,7.6,-.4],[1.03,8.4,5.8,-.6],[1.09,5,4.8,0]],NS=36;
function torso(){const n=SEC.length*4-3,G=new THREE.BufferGeometry(),idx=[],tag=[],P=[];
 for(let i=0;i<n;i++){const k=Math.min(SEC.length-2,Math.floor(i/4)),u=i/4-k,q=[SEC[Math.max(0,k-1)],SEC[k],SEC[k+1],SEC[Math.min(SEC.length-1,k+2)]],cr=j=>{const[a,b,c,d]=q.map(x=>x[j]);return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};const s=cr(0),w=cr(1),d=cr(2),o=cr(3);
  for(let j=0;j<=NS;j++){const a=j/NS*2*Math.PI,ca=Math.cos(a),sa=Math.sin(a),e=.82;let x=Math.sign(ca)*Math.abs(ca)**e*d+o,z=Math.sign(sa)*Math.abs(sa)**e*w;const az=Math.abs(z);
   const pec=ca>0?g(s,.76,.085)*g(az,7,4.5)*ss(0,.5,ca):0;x+=1.9*pec;if(ca>0)x-=.9*g(az,0,1.6)*ss(.62,.72,s)*(1-ss(.84,.94,s));if(ca<0)x+=1.3*g(az,0,2)*ss(.1,.2,s)*(1-ss(.85,1,s));z*=1+.05*g(s,.66,.1)*(ca<.3?1:0);
   P.push([s,x,z]);const ab=ca>0?(1-ss(6,8,az))*ss(.1,.18,s)*(1-ss(.56,.64,s)):0,line=ab*(1-.5*g((s*10.5)%1,.5,.09))*(1-.5*g(az,0,.7));
   tag.push({chest:ca>0?ss(.6,.68,s)*(1-ss(.88,.95,s))*ss(0,.3,ca)*(1-.7*g(az,0,.9)):0,abs:line,obl:ss(7,8.6,az)*ss(.14,.22,s)*(1-ss(.5,.58,s))*ss(-.35,.1,ca),lat:ca<.15?ss(.32,.44,s)*(1-ss(.74,.84,s))*ss(2.2,4,az)*ss(.15,-.15,ca):0,trap:ca<0?ss(.7,.8,s)*ss(.1,-.2,ca)*(1-ss(9,13,az)):ss(.98,1.02,s)*.8,lowb:ca<0?ss(.08,.16,s)*(1-ss(.34,.44,s))*(1-ss(7,9,az)):0,short:1-ss(.06,.085,s)})}}
 for(let i=0;i<n-1;i++)for(let j=0;j<NS;j++){const p=i*(NS+1)+j,q=p+NS+1;idx.push(p,q,p+1,q,q+1,p+1)}
 G.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(P.length*3),3));G.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(P.length*3),3));G.setIndex(idx);const m=new THREE.Mesh(G,mat());m.tag=tag;m.P=P;m.castShadow=true;m.frustumCulled=false;return m}
function paint(m,on,sec){const c=m.geometry.attributes.color,b=C(COL.skin),sh=C(COL.short),A=C(COL.on),B=C(COL.sec),t=new THREE.Color();m.tag.forEach((q,i)=>{t.copy(b);if(q.short)t.lerp(sh,q.short);if(q.hair)t.lerp(C(COL.hair),q.hair);if(q.shoe)t.lerp(C(COL.shoe),q.shoe);if(q.sole)t.lerp(C(COL.sole),q.sole);for(const k of sec)if(q[k])t.lerp(B,q[k]);for(const k of on)if(q[k])t.lerp(A,q[k]);c.setXYZ(i,t.r,t.g,t.b)});c.needsUpdate=true}
function build(){const M={t:torso(),head:new THREE.Group(),L:[]},G=new THREE.Group();G.add(M.t);
 const hd=ball(1,(x,y,z)=>({hair:Math.max(ss(.38,.5,y-x*.45),ss(.5,.62,-x+y*.25)*ss(-.55,-.3,y))}),9.8,12.2,8.6),nose=ball(1.9,'none',1,1.1,.8);nose.position.set(9.8,-1.5,0);M.head.add(hd,nose);for(const s of[-1,1]){const e=ball(2.2,'none',.8,1.2,.5);e.position.set(-.5,-1,8.6*s);M.head.add(e)}
 M.neck=limb(14,()=>4.7,()=>({trap:0}),4,16);G.add(M.head,M.neck);
 for(const s of[1,-1]){const o={s,th:thigh(),sh:shin(),ua:upper(),fa:fore(),kn:ball(6,'none'),el:ball(4.5,'none'),de:ball(7,(x,y,z)=>({delt:1}),1,1.08,1),hp:ball(9.4,'short'),gl:ball(8.6,(x)=>({short:1,glute:ss(-.5,2,-x)}),1,1.05,1.02),ha:ball(4,'none',1,1.15,.8),an:ball(3.7,'none'),ft:ball(1,(x,y)=>({shoe:1,sole:y<-.62?1:0}),10,4.6,4.5)};M.L.push(o);G.add(o.th,o.sh,o.ua,o.fa,o.kn,o.el,o.de,o.hp,o.gl,o.ha,o.an,o.ft)}
 M.g=G;M.all=[];G.traverse(x=>x.isMesh&&M.all.push(x));return M}
/* ---- pose ---- */
const W=(x,y,z)=>V(x-150,230-y,z);
function ik(a,b,l1,l2,pole){const d=V().subVectors(b,a),L=Math.min(d.length()||.01,l1+l2-.25);d.normalize();const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-4)p.set(-d.y,d.x,0);p.normalize();const c=Math.max(-1,Math.min(1,(l1*l1+L*L-l2*l2)/(2*l1*L)));
 return[a.clone().addScaledVector(d,l1*c).addScaledVector(p,l1*Math.sqrt(1-c*c)),a.clone().addScaledVector(d,L),p]}
let _m;
function bone(m,a,b,len,fr){const y=V().subVectors(b,a),L=y.length();y.normalize();const x=fr.clone().addScaledVector(y,-fr.dot(y));if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=V().crossVectors(x,y);_m.makeBasis(x,y,z);m.quaternion.setFromRotationMatrix(_m);m.position.copy(a);m.scale.set(1,L/len,1)}
function solve(ex,f){const h=W(f.h[0],f.h[1],0),t=f.t*rad,up=V(Math.sin(t),Math.cos(t),0),fw=V(Math.cos(t),-Math.sin(t),0),sho=h.clone().addScaledVector(up,TL),H=(f.t+(f.hd||0))*rad,hu=V(Math.sin(H),Math.cos(H),0),hf=V(Math.cos(H),-Math.sin(H),0);
 const o={h,sho,up,fw,hu,hf,cv:f.cv||0,L:[]},hz=f.hz??ex.hz??17,fz=f.fz??ex.fz??11;
 for(const s of[1,-1]){const A=s>0?f.a:(f.a2||f.a),F=s>0?f.f:(f.f2||f.f),z1=s<0&&f.hz2!=null?f.hz2:hz,z2=s<0&&f.fz2!=null?f.fz2:fz;
  const S=sho.clone().addScaledVector(up,-3).add(V(0,0,17*s)),hp=h.clone().add(V(0,0,8*s)),hand=ex.r?W(sho.x+150+A[0],230-sho.y+A[1],z1*s):W(A[0],A[1],z1*s),foot=W(F[0],F[1],z2*s);
  const pl=(a,b,sg,fl,ov)=>{if(ov)return V(ov[0],-ov[1],ov[2]*s);const d=V().subVectors(b,a),q=V(d.y*sg*-1,d.x*sg,0);q.normalize();return q.multiplyScalar(Math.cos(fl*rad)).add(V(0,0,Math.sin(fl*rad)*s))};
  // en datos y va hacia abajo: s=+1 gira en el sentido del lienzo
  const ep=pl(S,hand,-(ex.el||1),f.ef??ex.ef??12,f.ep||ex.ep),kp=pl(hp,foot,1,f.kf??ex.kf??8,f.kp||ex.kp);
  const[e,ha,epo]=ik(S,hand,UA,FA,ep),[k,an,kpo]=ik(hp,foot,TH,SH,kp);
  let toe=f.toe&&!(s<0&&f.f2)?W(f.toe[0],f.toe[1],z2*s+3*s):null;if(!toe){if(an.y<16&&!ex.air)toe=an.clone().add(V(15,Math.max(1-an.y,-6),(ex.fo??3)*s));else{const d=V().subVectors(an,k).normalize(),q=kpo.clone().addScaledVector(d,-kpo.dot(d)).normalize();toe=an.clone().addScaledVector(q,13).addScaledVector(d,3)}}
  o.L.push({s,S,e,ha,ep:epo,hp,k,an,kp:kpo,toe})}
 return o}
function apply(M,o){const T=M.t,p=T.geometry.attributes.position,c=o.cv,mid=V().addVectors(o.h,o.sho).multiplyScalar(.5).addScaledVector(o.fw,-c),a=o.h,b=o.sho;const pt=V(),tg=V();
 const cache={};T.P.forEach(([s,x,z],i)=>{let k=cache[s];if(!k){const q=Math.max(0,Math.min(1,s));const P=V().copy(a).multiplyScalar((1-q)**2).addScaledVector(mid,2*q*(1-q)).addScaledVector(b,q*q),D=V().subVectors(mid,a).multiplyScalar(2*(1-q)).addScaledVector(V().subVectors(b,mid),2*q).normalize();P.addScaledVector(D,(s-q)*TL);k=cache[s]={P,F:V(D.y,-D.x,0)}}p.setXYZ(i,k.P.x+k.F.x*x,k.P.y+k.F.y*x,z)});p.needsUpdate=true;T.geometry.computeVertexNormals();
 const n0=o.sho.clone().addScaledVector(o.up,-1),hc=o.sho.clone().addScaledVector(o.up,3).addScaledVector(o.hu,20).addScaledVector(o.hf,1.5);bone(M.neck,n0,hc,14,o.hf);_m.makeBasis(o.hf,o.hu,V(0,0,1));M.head.quaternion.setFromRotationMatrix(_m);M.head.position.copy(hc);
 o.L.forEach((q,i)=>{const m=M.L[i];bone(m.th,q.hp,q.k,TH,q.kp);bone(m.sh,q.k,q.an,SH,q.kp);const bf=q.ep.clone().negate();bone(m.ua,q.S,q.e,UA,bf);bone(m.fa,q.e,q.ha,FA,bf);m.kn.position.copy(q.k);m.el.position.copy(q.e);m.de.position.copy(q.S).addScaledVector(o.up,.6);m.de.position.z-=.8*q.s;m.hp.position.copy(q.hp);const td=V().subVectors(q.k,q.hp).normalize();
  m.gl.position.copy(q.hp).addScaledVector(o.fw,-3.4).addScaledVector(o.up,.5).addScaledVector(td,1.5);_m.makeBasis(o.fw,o.up,V(0,0,1));m.gl.quaternion.setFromRotationMatrix(_m);
  const hd=V().subVectors(q.ha,q.e).normalize();m.ha.position.copy(q.ha).addScaledVector(hd,2);m.ha.quaternion.copy(m.fa.quaternion);m.an.position.copy(q.an);
  const fx=V().subVectors(q.toe,q.an).normalize(),fy0=V().subVectors(q.k,q.an);const fy=fy0.addScaledVector(fx,-fy0.dot(fx)).normalize();_m.makeBasis(fx,fy,V().crossVectors(fx,fy));m.ft.quaternion.setFromRotationMatrix(_m);m.ft.position.copy(q.an).addScaledVector(fx,5.5).addScaledVector(fy,-1.6)})}
/* ---- equipo y aparatos ---- */
const steel=()=>plain(0xdfe9e4,.35,.3),dark=()=>plain(0x0a2a23,.6),pad=()=>plain(0x138a6b,.75),wood=()=>plain(0x1a9c7a,.8);
const add=(G,geo,m,p,r)=>{const x=new THREE.Mesh(geo,m);if(p)x.position.set(...p);if(r)x.rotation.set(...r);x.castShadow=x.receiveShadow=true;G.add(x);return x};
const cyl=(r,l,s=20)=>new THREE.CylinderGeometry(r,r,l,s),box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
function rod(m,a,b){const d=V().subVectors(b,a),L=d.length()||.01;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(L));m.scale.set(1,L,1)}
function mkGear(k){const G=new THREE.Group();const plates=(z,r=17)=>{add(G,cyl(r,3.4,30),dark(),[0,0,z],[Math.PI/2,0,0]);add(G,new THREE.TorusGeometry(r-.8,1,8,36),steel(),[0,0,z+(z>0?1.4:-1.4)]);add(G,cyl(4.5,4.2),steel(),[0,0,z],[Math.PI/2,0,0])};
 if(k=='bar'||k=='bars'){add(G,cyl(1.3,168),steel(),null,[Math.PI/2,0,0]);for(const z of[70,-70])plates(z,k=='bars'?12:17)}
 if(k=='db'){add(G,cyl(1.4,16),steel(),null,[0,0,Math.PI/2]);for(const x of[-9,9]){add(G,cyl(6.2,7,8),dark(),[x,0,0],[0,0,Math.PI/2]);add(G,cyl(3,7.6,16),steel(),[x,0,0],[0,0,Math.PI/2])}}
 if(k=='kb'){add(G,new THREE.SphereGeometry(8.5,24,18),dark(),[0,-13,0]);add(G,new THREE.TorusGeometry(5,1.6,10,24),steel(),[0,-3,0],[0,Math.PI/2,0])}
 if(k=='bag'){add(G,box(16,26,24),pad(),[0,-15,0]);add(G,box(4,12,18),wood(),[9,-18,0]);add(G,new THREE.TorusGeometry(6,1.2,8,20,Math.PI),dark(),[0,-3,0],[0,Math.PI/2,0])}
 if(k=='roll')add(G,cyl(5,36),pad(),null,[Math.PI/2,0,0]);if(k=='plat')add(G,box(4,56,58),steel());if(k=='grip')add(G,cyl(1.8,12),dark(),null,[Math.PI/2,0,0]);
 return G}
const line=(c,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,8),plain(c,.6));m.castShadow=true;return m};
const PR={ // aparatos fijos, coordenadas del lienzo
 bench:G=>{add(G,box(106,8,26),pad(),[-15,45,0]);for(const x of[-52,20])add(G,box(6,41,22),dark(),[x,20.5,0])},
 rackb:G=>{for(const z of[46,-46]){add(G,box(5,112,5),steel(),[-60,56,z]);add(G,box(12,3,5),steel(),[-55,96,z]);add(G,box(40,4,6),dark(),[-60,2,z])}},
 incl:G=>{const b=add(G,box(78,8,26),pad(),[-37,59,0]);b.rotation.z=-40*rad;add(G,box(40,8,26),pad(),[14,35,0]);add(G,box(6,44,18),dark(),[-38,22,0]);add(G,box(6,32,18),dark(),[22,16,0])},
 rack:G=>{for(const z of[58,-58]){add(G,box(6,190,6),dark(),[-34,95,z]);add(G,box(80,5,8),dark(),[-14,2.5,z]);add(G,box(48,4,5),steel(),[-14,62,z])}add(G,box(6,6,120),dark(),[-34,188,0])},
 smith:G=>{for(const z of[56,-56]){add(G,cyl(1.8,210),steel(),[-2,105,z]);add(G,box(60,5,8),dark(),[-6,2.5,z]);add(G,box(6,210,6),dark(),[-24,105,z])}add(G,box(30,6,118),dark(),[-12,208,0])},
 legp:G=>{const b=add(G,box(76,9,34),pad(),[-71,52,0]);b.rotation.z=-48*rad;add(G,box(38,8,34),pad(),[-30,25,0],[0,0,.08]);for(const z of[30,-30]){const r=line(0xdfe9e4,2.4);rod(r,V(-10,14,z),V(78,120,z));G.add(r);add(G,box(150,5,6),dark(),[0,3,z]);add(G,cyl(1.6,16),steel(),[-32,34,z*.7])}add(G,box(8,20,30),dark(),[-40,11,0])},
 seat:G=>{add(G,box(44,8,32),pad(),[-26,57.5,0]);const b=add(G,box(8,64,30),pad(),[-50.5,97,0]);b.rotation.z=6*rad;add(G,box(8,60,20),dark(),[-28,27,0]);add(G,box(60,5,40),dark(),[-26,2.5,0])},
 seatm:G=>{add(G,box(44,8,32),pad(),[-26,35.5,0]);const b=add(G,box(8,78,28),pad(),[-48,82,0]);b.rotation.z=4*rad;add(G,box(8,32,20),dark(),[-30,16,0]);add(G,box(66,5,44),dark(),[-26,2.5,0]);add(G,box(8,150,30),dark(),[-64,75,0])},
 curlb:G=>{add(G,box(106,8,28),pad(),[12,57.5,0]);for(const x of[-32,60])add(G,box(6,54,22),dark(),[x,27,0])},
 low:G=>{add(G,box(44,8,40),pad(),[-72,35,0]);for(const x of[-86,-54])add(G,box(5,31,34),dark(),[x,15.5,0])},
 low2:G=>{add(G,box(40,8,46),pad(),[-72,39,0]);for(const x of[-86,-58])add(G,box(5,35,38),dark(),[x,17.5,0])},
 dipb:G=>{add(G,box(34,8,60),pad(),[-59,43,0]);for(const z of[24,-24])add(G,box(28,39,5),dark(),[-59,19.5,z])},
 step:G=>{add(G,box(62,38,64),wood(),[34,20,0]);add(G,box(64,3,66),steel(),[34,39.5,0])},
 box2:G=>{add(G,box(52,52,70),wood(),[76,26,0]);add(G,box(54,3,72),steel(),[76,53,0])},
 rowb:G=>{add(G,box(80,8,26),pad(),[78,53,-17]);for(const x of[50,106])add(G,box(6,49,20),dark(),[x,24.5,-17])},
 tower:G=>{add(G,box(14,196,34),dark(),[132,98,0]);add(G,box(46,5,60),dark(),[118,2.5,0]);for(let i=0;i<7;i++)add(G,box(3,8,24),steel(),[124,22+i*10,0])},
 cabseat:G=>{add(G,box(60,8,32),pad(),[-32,25.5,0]);for(const x of[-54,-12])add(G,box(6,22,24),dark(),[x,11,0]);add(G,box(5,44,44),steel(),[60,30,0]);add(G,box(120,5,14),dark(),[30,2.5,0])},
 arm:G=>{add(G,box(130,6,10),dark(),[86,240,0]);add(G,box(14,240,34),dark(),[146,120,0]);add(G,box(46,5,60),dark(),[130,2.5,0]);for(let i=0;i<8;i++)add(G,box(3,8,24),steel(),[138,22+i*10,0])},
 latm:G=>{add(G,box(46,8,30),pad(),[-6,33.5,0]);add(G,box(8,30,20),dark(),[-10,15,0]);add(G,cyl(5,44),pad(),[26,60,0],[Math.PI/2,0,0]);add(G,box(5,58,8),dark(),[36,30,0]);add(G,box(14,250,34),dark(),[72,125,0]);add(G,box(90,6,10),dark(),[32,250,0]);for(let i=0;i<8;i++)add(G,box(3,8,24),steel(),[64,60+i*10,0])},
 cross:G=>{for(const z of[128,-128]){add(G,box(20,205,14),dark(),[-14,102,z]);add(G,box(40,5,26),dark(),[-14,2.5,z]);add(G,cyl(4,8),steel(),[-14,196,z-Math.sign(z)*10],[Math.PI/2,0,0])}add(G,box(12,7,250),dark(),[-14,205,0])},
 pbar:G=>{add(G,cyl(1.7,150),steel(),[0,202,0],[Math.PI/2,0,0]);for(const z of[76,-76]){add(G,box(6,206,6),dark(),[-6,103,z]);add(G,box(60,5,8),dark(),[-6,2.5,z])}},
 pars:G=>{for(const z of[25,-25]){add(G,cyl(1.9,64),steel(),[-10,96,z],[0,0,Math.PI/2]);for(const x of[-38,18])add(G,cyl(2,96),dark(),[x,48,z])}add(G,box(70,5,70),dark(),[-10,2.5,0]);},
 wallb:G=>add(G,box(6,190,130),wood(),[-46,95,0]),wallf:G=>add(G,box(6,200,130),wood(),[70,100,0]),
 mat:G=>add(G,box(250,2.4,76),wood(),[0,-.4,0]),
 bike:G=>{add(G,cyl(24,5,34),dark(),[62,32,0],[Math.PI/2,0,0]);add(G,new THREE.TorusGeometry(24,1.6,8,40),steel(),[62,32,0]);const r=(a,b,q=3)=>{const m=line(0x0a2a23,q);rod(m,V(...a),V(...b));G.add(m)};r([10,32,0],[-28,84,0]);r([10,32,0],[52,98,0]);r([62,32,0],[52,98,0]);r([-50,3,0],[84,3,0],3.4);r([10,32,0],[10,3,0]);r([-22,76,0],[-40,3,0]);add(G,box(26,6,18),pad(),[-31,89,0]);add(G,cyl(1.7,38),steel(),[58,106,0],[Math.PI/2,0,0]);r([52,98,0],[58,106,0],2.4);add(G,cyl(8,14),steel(),[10,32,0],[Math.PI/2,0,0])},
 tread:G=>{const b=add(G,box(170,7,56),dark(),[0,-2,0]);add(G,box(170,1.2,44),pad(),[0,2,0]);for(const z of[27,-27]){const m=line(0xdfe9e4,2);rod(m,V(70,0,z),V(82,104,z));G.add(m);const n=line(0xdfe9e4,1.8);rod(n,V(30,92,z),V(80,98,z));G.add(n)}add(G,box(6,22,56),dark(),[84,110,0])},
 ellip:G=>{add(G,cyl(26,8,36),dark(),[-74,32,0],[Math.PI/2,0,0]);add(G,box(170,5,34),dark(),[-6,2.5,0]);const m=line(0x0a2a23,3.4);rod(m,V(66,3,0),V(58,134,0));G.add(m);add(G,box(8,16,24),dark(),[58,140,0])},
 rower:G=>{add(G,box(190,6,10),steel(),[4,20,0]);add(G,cyl(24,16,36),dark(),[100,28,0],[Math.PI/2,0,0]);for(const x of[-84,86])add(G,box(6,18,36),dark(),[x,9,0])},
 kneep:G=>{for(const z of[30,-30])add(G,box(6,100,6),dark(),[-44,50,z])}};
let GE=null; // objetos móviles del ejercicio
function setEx(ex){cur=ex.id;scene.remove(propG);propG=new THREE.Group();scene.add(propG);for(const k of(ex.p3||'').split(' ').filter(Boolean)){const G=new THREE.Group();PR[k](G);propG.add(G)}
 GE={g:[],k:ex.eq};const mk=(k,n=1)=>{for(let i=0;i<n;i++){const x=mkGear(k);scene.add(x);GE.g.push(x);propG.userData.mv=1}};const e=ex.eq;
 if(['bar','bars','barback','barhip'].includes(e))mk(e=='bars'?'bars':'bar');else if(e=='db'||e=='dbv')mk('db',2);else if(e=='db1'||e=='dbs')mk('db');else if(e=='kb')mk('kb');else if(e=='bag')mk('bag');else if(e=='roll')mk('roll');else if(e=='plat')mk('plat');
 GE.ln=[];const cb=(n,c=0xcfeee0,r=.7)=>{for(let i=0;i<n;i++){const m=line(c,r);scene.add(m);GE.ln.push(m)}};if(e=='cab'||e=='fbar'){cb(1);if(e=='fbar')cb(1,0xdfe9e4,1.5);else mk('grip')}if(e=='cab2')cb(2);if(e=='band')cb(2,0x8df02a,1.3);if(e=='mpress')cb(4,0xdfe9e4,2);if(e=='kneep'){const x=new THREE.Group();add(x,box(44,6,44),pad());scene.add(x);GE.g.push(x)}
 const M=(ex.mu||'').split(' ').filter(Boolean),S=(ex.m2||'').split(' ').filter(Boolean);man.all.forEach(m=>m.tag&&paint(m,M,S));
 if(!ex.bb){const b=new THREE.Box3();for(const s of segs(ex))for(const u of[0,.5]){const o=solve(ex,lerp(ex.F[s.a],ex.F[s.b],u));o.L.forEach(q=>[q.S,q.e,q.ha,q.k,q.an,q.toe,q.hp].forEach(v=>b.expandByPoint(v)));b.expandByPoint(o.sho.clone().addScaledVector(o.up,3).addScaledVector(o.hu,32))}b.expandByScalar(9);if(/bar|pbar/.test(ex.eq||'')&&ex.eq!='fbar'){b.max.z=Math.max(b.max.z,74);b.min.z=-b.max.z}b.min.y=Math.min(b.min.y,0);ex.bb=b}}
function clearEx(){if(GE){GE.g.forEach(x=>scene.remove(x));GE.ln.forEach(x=>scene.remove(x))}}
function gear(ex,o){const[A,B]=o.L,m=V().addVectors(A.ha,B.ha).multiplyScalar(.5),g=GE.g,H=q=>q.ha.clone().addScaledVector(V().subVectors(q.ha,q.e).normalize(),2.5);
 const c=ex.c&&W(ex.c[0],ex.c[1],0),mh=V().addVectors(H(A),H(B)).multiplyScalar(.5),ax={x:[0,0,0],z:[0,Math.PI/2,0],y:[0,0,Math.PI/2]}[ex.da||'x'];
 switch(ex.eq){case'bar':case'bars':g[0].position.copy(mh);break;case'barback':g[0].position.copy(mh);break;case'barhip':g[0].position.copy(o.h).addScaledVector(o.fw,13);break;
 case'db':case'dbv':[A,B].forEach((q,i)=>{g[i].position.copy(H(q));g[i].rotation.set(...(ex.eq=='dbv'?[0,0,0]:ax))});break;case'db1':g[0].position.copy(H(A));g[0].rotation.set(...ax);break;case'dbs':g[0].position.copy(mh);g[0].rotation.set(...ax);break;
 case'kb':{g[0].position.copy(mh);const d=V().subVectors(A.ha,A.e).normalize();g[0].quaternion.setFromUnitVectors(V(0,-1,0),d);break}case'bag':g[0].position.copy(mh);break;
 case'roll':{const q=A,sg=ex.id=='legcurl'?-1:1,d=V().subVectors(q.an,q.k).normalize();g[0].position.copy(q.an).addScaledVector(d,-5).addScaledVector(q.kp,sg*9);g[0].position.z=0;break}
 case'plat':{const mid=V().addVectors(A.an,B.an).multiplyScalar(.5),d=V(.78,.62,0);g[0].position.copy(mid).addScaledVector(d,9);g[0].quaternion.setFromUnitVectors(V(1,0,0),d);break}
 case'cab':g[0].position.copy(mh);rod(GE.ln[0],c,mh);break;case'fbar':rod(GE.ln[0],c,mh);rod(GE.ln[1],V(mh.x,mh.y,A.ha.z+16),V(mh.x,mh.y,B.ha.z-16));break;
 case'cab2':[A,B].forEach((q,i)=>rod(GE.ln[i],V(-14,196,118*q.s),H(q)));break;
 case'band':[A,B].forEach((q,i)=>rod(GE.ln[i],ex.c?W(ex.c[0],ex.c[1],(ex.cz||0)*q.s):q.an.clone().add(V(4,-5,0)),H(q)));break;
 case'mpress':[A,B].forEach((q,i)=>{const h=H(q);rod(GE.ln[i],V(-60,ex.mh||150,30*q.s),h);rod(GE.ln[i+2],V(h.x,h.y-6,h.z),V(h.x,h.y+6,h.z))});break;
 case'kneep':g[0].position.set((A.k.x+A.an.x)/2,A.k.y-10,0);break}}
function init(){if(R3||failed)return!failed;if(!window.THREE)return false;try{R3=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R3.setClearColor(0,0);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.shadowMap.autoUpdate=false;
 _m=new THREE.Matrix4();scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x2a6b57,1.45));const k=new THREE.DirectionalLight(0xffffff,1.75);k.position.set(120,260,190);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-190,right:190,top:200,bottom:-150,near:20,far:700});k.shadow.bias=-.0006;k.shadow.normalBias=1.2;scene.add(k);const r=new THREE.DirectionalLight(0xc8ffe2,1);r.position.set(-160,120,-180);scene.add(r);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),new THREE.ShadowMaterial({opacity:.34}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);const disc=new THREE.Mesh(new THREE.CircleGeometry(165,64),new THREE.MeshBasicMaterial({color:0x0d6a56,transparent:true,opacity:.55,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=-.8;scene.add(disc);
 cam=new THREE.PerspectiveCamera(22,1,10,3000);man=build();scene.add(man.g);propG=new THREE.Group();scene.add(propG);return true}catch(e){failed=true;R3=null;return false}}
const VW={lado:[90,9],frente:[0,12],atras:[180,14],tres:[48,14]};
function place(ex,view,w,h){let[y,p]=typeof view=='string'?VW[view]:view;const b=ex.bb,c=b.getCenter(V()),s=b.getSize(V());if(typeof view=='string'&&view!='lado'&&s.y<120)p+=14;const a=y*rad,q=p*rad,dir=V(Math.cos(a)*Math.cos(q),Math.sin(q),Math.sin(a)*Math.cos(q));
 const right=V(Math.sin(a),0,-Math.cos(a)),upv=V().crossVectors(dir,right).multiplyScalar(-1);let mx=0,my=0;for(const X of[b.min.x,b.max.x])for(const Y of[b.min.y,b.max.y])for(const Z of[b.min.z,b.max.z]){const v=V(X,Y,Z).sub(c);mx=Math.max(mx,Math.abs(v.dot(right)));my=Math.max(my,Math.abs(v.dot(upv)))}
 const t=Math.tan(11*rad),d=Math.max(my/t,mx/(t*w/h))*1.06+Math.abs(s.dot(V(Math.abs(dir.x),Math.abs(dir.y),Math.abs(dir.z))))*.35;cam.aspect=w/h;cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateProjectionMatrix();
 // aparatos altos que tapan la figura se vuelven casi transparentes
 propG.children.forEach(G=>G.children.forEach(m=>{if(!m.isMesh)return;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const bx=new THREE.Box3().setFromObject(m),mc=bx.getCenter(V()),v=mc.clone().sub(c),near=v.dot(dir),side=Math.abs(v.dot(right)),wide=bx.getSize(V());const hs=Math.abs(wide.x*right.x)+Math.abs(wide.z*right.z);const hide=near>14&&bx.max.y>58&&side-hs/2<mx*.75;m.material.opacity=hide?.1:1;m.material.depthWrite=!hide}));
 if(GE&&GE.k=='plat')GE.g[0].children.forEach(m=>{const hide=dir.x>.6;m.material.opacity=hide?.16:1;m.material.depthWrite=!hide})}
let lastW=0,lastH=0;
function draw(ex,f,list){if(!init())return false;if(cur!=ex.id){clearEx();setEx(ex)}const o=solve(ex,f);apply(man,o);gear(ex,o);R3.shadowMap.needsUpdate=true;
 for(const{cv,view}of list){const w=cv.width,h=cv.height;if(!w||!h)continue;const mw=Math.max(lastW,w),mh=Math.max(lastH,h);if(mw!=lastW||mh!=lastH){R3.setSize(mw,mh,false);lastW=mw;lastH=mh}R3.setViewport(0,0,w,h);R3.setScissor(0,0,w,h);R3.setScissorTest(true);place(ex,view,w,h);R3.clear();R3.render(scene,cam);const x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(R3.domElement,0,mh-h,w,h,0,0,w,h)}return true}
return{at,draw,total,segs,init,VW,bad:()=>failed}})();
