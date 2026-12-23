// Escena 3D: aparatos, cámaras y dibujo. El cuerpo y su movimiento están en body.js.
const Fig=(()=>{
const D=Math.PI/180,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let R3=null,cam,scene,propG,cur=null,failed=false,GE=null,sex='m',curSex=null;
/* ---- tiempo ---- */
function segs(ex){if(ex.fn)return[{a:0,b:0,d:ex.T,hold:0,ph:ex.ph[0]}];const n=ex.F.length,hold=ex.hold??.3,ts=ex.ts||(n==2?[1.9,1.4]:Array(n).fill(1.1)),o=[];for(let i=0;i<n;i++)o.push({a:i,b:(i+1)%n,d:ts[i]*1.12,hold:Array.isArray(hold)?hold[i]:hold,ph:ex.ph[i%ex.ph.length]});return o}
const total=ex=>segs(ex).reduce((a,s)=>a+s.d+s.hold,0);
const ease=u=>{const a=u*u*u*(u*(u*6-15)+10);return a*.55+(.5-.5*Math.cos(Math.PI*u))*.45};
function at(ex,t){const S=segs(ex),T=total(ex);t=((t%T)+T)%T;const p=t/T;if(ex.fn)return{fn:p,ph:S[0].ph,p,T,br:Math.sin(t*2)};for(const s of S){if(t<s.d+s.hold){const r=Math.min(1,t/s.d);return{a:s.a,b:s.b,u:ex.lin?r:ease(r),ph:s.ph,p,T,br:/toma aire/i.test(s.ph)?Math.sin(r*Math.PI/2):1-Math.sin(r*Math.PI/2)}}t-=s.d+s.hold}return{a:0,b:0,u:0,ph:S[0].ph,p:0,T,br:0}}
const pose=(ex,a)=>a.fn!=null?Body.direct(ex.fn(a.fn)):Body.between(ex,a.a,a.b,a.u);
/* ---- materiales y piezas ---- */
const M={};const mt=(k,o)=>M[k]??=new THREE.MeshStandardMaterial({transparent:true,...o});
const steel=()=>mt('st',{color:0xc9d3d0,roughness:.28,metalness:.75}),dark=()=>mt('dk',{color:0x1b2326,roughness:.55,metalness:.35}),rub=()=>mt('rb',{color:0x15191b,roughness:.85}),pad=()=>mt('pd',{color:0x0f6a50,roughness:.6}),frame=()=>mt('fr',{color:0x3a4a4c,roughness:.42,metalness:.5}),wood=()=>mt('wd',{color:0x9c7a55,roughness:.8}),matt=()=>mt('mt',{color:0x178264,roughness:.95}),wall=()=>mt('wl',{color:0x2f7f69,roughness:.95}),grip=()=>mt('gr',{color:0x26302f,roughness:.95}),accent=()=>mt('ac',{color:0x8df02a,roughness:.5});
const own=m=>{const c=m.clone();c.transparent=true;return c};
const add=(G,g,m,p,r)=>{const x=new THREE.Mesh(g,own(m));if(p)x.position.set(...p);if(r)x.rotation.set(...r);x.castShadow=x.receiveShadow=true;G.add(x);return x};
const cyl=(r,l,s=24)=>new THREE.CylinderGeometry(r,r,l,s);
// caja con cantos redondeados para acolchados y perfiles
function box(a,b,c,r=.9){const q=Math.min(r,a/2.1,b/2.1,c/2.1),s=new THREE.Shape(),w=a/2-q,h=b/2-q;s.absarc(w,h,q,0,Math.PI/2);s.absarc(-w,h,q,Math.PI/2,Math.PI);s.absarc(-w,-h,q,Math.PI,1.5*Math.PI);s.absarc(w,-h,q,1.5*Math.PI,2*Math.PI);const g=new THREE.ExtrudeGeometry(s,{depth:c-2*q,bevelEnabled:true,bevelSize:q*.6,bevelThickness:q,bevelSegments:3,curveSegments:5});g.translate(0,0,-(c-2*q)/2);return g}
const PADB=(a,b,c)=>box(a,b,c,2.4);
function rod(m,a,b){const d=V().subVectors(b,a),L=d.length()||.01;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(L));m.scale.set(1,L,1)}
const tube=(G,a,b,r=2.2,m=frame())=>{const x=new THREE.Mesh(cyl(r,1,14),own(m));rod(x,V(...a),V(...b));x.castShadow=x.receiveShadow=true;G.add(x);return x};
function plates(G,z,r){const s=Math.sign(z);add(G,new THREE.LatheGeometry([[2.6,-1.9],[r*.62,-1.9],[r*.66,-1.2],[r*.86,-1.2],[r*.9,-2.1],[r,-1.7],[r,1.7],[r*.9,2.1],[r*.86,1.2],[r*.66,1.2],[r*.62,1.9],[2.6,1.9]].map(p=>new THREE.Vector2(...p)),44),rub(),[0,0,z],[Math.PI/2,0,0]);add(G,cyl(5.2,4.6),steel(),[0,0,z],[Math.PI/2,0,0]);add(G,new THREE.TorusGeometry(r*.76,.45,8,44),accent(),[0,0,z+s*1.35]);add(G,cyl(3.4,3),steel(),[0,0,z+s*3.4],[Math.PI/2,0,0])}
function mkGear(k){const G=new THREE.Group();
 if(k=='bar'||k=='bars'){const r=k=='bars'?15:23.5,L=k=='bars'?150:212,z=k=='bars'?54:72;add(G,cyl(1.35,L-34),steel(),null,[Math.PI/2,0,0]);for(const s of[1,-1]){add(G,cyl(2.5,22),steel(),[0,0,s*(L/2-12)],[Math.PI/2,0,0]);add(G,cyl(3.2,1.6),steel(),[0,0,s*(z-3.2)],[Math.PI/2,0,0]);plates(G,s*z,r)}}
 if(k=='db'){add(G,cyl(1.5,15),steel(),null,[0,0,Math.PI/2]);for(const s of[1,-1]){add(G,new THREE.CylinderGeometry(6.6,6.6,8.4,6),rub(),[s*11.4,0,0],[0,0,Math.PI/2]);add(G,cyl(4.4,.5),steel(),[s*15.7,0,0],[0,0,Math.PI/2])}}
 if(k=='kb'){add(G,new THREE.SphereGeometry(10,30,22),rub(),[0,-16.5,0]);add(G,cyl(6,1.4),rub(),[0,-26,0]);const c=new THREE.CatmullRomCurve3([V(0,-10,6),V(0,-3,7.6),V(0,0,5),V(0,.2,0),V(0,0,-5),V(0,-3,-7.6),V(0,-10,-6)]);add(G,new THREE.TubeGeometry(c,30,1.75,10),steel())}
 if(k=='bag'){add(G,PADB(18,30,28),pad(),[0,-20,0]);add(G,PADB(5,14,20),frame(),[10.5,-24,0]);const c=new THREE.CatmullRomCurve3([V(0,-6,11),V(0,-1,11),V(0,0,6),V(0,0,-6),V(0,-1,-11),V(0,-6,-11)]);add(G,new THREE.TubeGeometry(c,24,1.2,8),rub())}
 if(k=='roll')add(G,cyl(5.4,40),pad(),null,[Math.PI/2,0,0]);if(k=='plat')add(G,box(4,58,62,1.2),frame());if(k=='grip')add(G,cyl(1.5,30),steel(),null,[Math.PI/2,0,0]);
 if(k=='hnd'){add(G,cyl(1.7,13),grip(),null,[0,0,Math.PI/2])}
 return G}
const PR={
 bench:G=>{add(G,PADB(118,7,28),pad(),[-44,42.4,0]);add(G,box(96,4,6),frame(),[-44,36.6,0]);for(const x of[-84,-6]){add(G,box(5,35,6),frame(),[x,18,0]);add(G,box(6,4,40),frame(),[x,2,0])}},
 rackb:G=>{for(const s of[1,-1]){add(G,box(6,116,6),frame(),[-98,58,s*50]);add(G,box(14,3,6),steel(),[-92,104,s*50]);add(G,box(3,8,6),steel(),[-86,107,s*50]);add(G,box(52,4,7),frame(),[-84,2,s*50])}},
 incl:G=>{const b=add(G,PADB(84,7,28),pad(),[-49,65.5,0]);b.rotation.z=-41*D;add(G,PADB(36,7,28),pad(),[-1,32.6,0]);add(G,box(110,4,7),frame(),[-24,3,0]);add(G,box(5,30,6),frame(),[6,17,0]);tube(G,[-60,4,0],[-56,66,0],2.6);tube(G,[-20,4,0],[-18,34,0],2.6);for(const x of[-78,30])add(G,box(6,4,42),frame(),[x,2,0])},
 rack:G=>{for(const s of[1,-1]){add(G,box(7,216,7),frame(),[-52,108,s*62]);add(G,box(100,5,9),frame(),[-26,2.5,s*62]);add(G,box(60,4,5),steel(),[-20,40,s*62]);add(G,box(12,4,6),steel(),[-43,142,s*62])}add(G,box(7,7,124),frame(),[-52,213,0])},
 smith:G=>{for(const s of[1,-1]){add(G,cyl(2,218),steel(),[0,109,s*64]);add(G,box(84,5,9),frame(),[-12,2.5,s*64]);add(G,box(7,218,7),frame(),[-36,109,s*64]);add(G,box(44,6,6),frame(),[-16,216,s*64])}add(G,box(7,7,128),frame(),[-36,214,0])},
 legp:G=>{const b=add(G,PADB(80,8,40),pad(),[-66,54.5,0]);b.rotation.z=-47*D;const h=add(G,PADB(22,7,26),pad(),[-88,86,0]);h.rotation.z=-47*D;add(G,PADB(34,8,40),pad(),[-31,21.5,0]);for(const s of[1,-1]){tube(G,[-26,12,s*33],[68,112,s*33],2.6,steel());add(G,box(170,5,7),frame(),[-10,2.5,s*33]);tube(G,[66,110,s*33],[60,4,s*33],2.6);tube(G,[-34,8,s*25],[-34,33,s*25],1.6,steel())}add(G,box(6,18,30),frame(),[-38,9,0]);tube(G,[-70,4,0],[-74,48,0],3)},
 seat:G=>{add(G,PADB(50,8,38),pad(),[-24,42,0]);const b=add(G,PADB(8,72,36),pad(),[-55,84,0]);b.rotation.z=12*D;add(G,box(9,38,14),frame(),[-26,20,0]);add(G,box(76,5,46),frame(),[-24,2.5,0]);tube(G,[-52,8,0],[-66,108,0],3);for(const s of[1,-1])tube(G,[-36,44,s*23],[-24,46,s*23],1.7,grip());tube(G,[2,44,22],[2,30,22],2)},
 seatm:G=>{add(G,PADB(46,8,36),pad(),[-24,37.4,0]);const b=add(G,PADB(8,86,32),pad(),[-49.5,86,0]);b.rotation.z=4*D;add(G,box(9,34,14),frame(),[-28,17,0]);add(G,box(84,5,54),frame(),[-32,2.5,0]);add(G,box(10,176,36),frame(),[-66,88,0]);for(let i=0;i<9;i++)add(G,box(3,5.4,24,.6),dark(),[-72.5,24+i*6.4,0])},
 padk:G=>{for(const s of[1,-1])tube(G,[-20,42,s*23],[-30,47,s*29],1.7,grip())},
 curlb:G=>{const a=add(G,PADB(118,7,34),pad(),[8,50.6,0]);add(G,box(100,4,7),frame(),[8,44.8,0]);for(const x of[-36,54]){add(G,box(6,43,7),frame(),[x,22,0]);add(G,box(7,4,44),frame(),[x,2,0])}for(const s of[1,-1])tube(G,[50,42,s*19],[62,40,s*19],1.7,grip())},
 low:G=>{add(G,PADB(64,7,30),pad(),[-70,36.5,0]);for(const x of[-92,-48]){add(G,box(5,31,6),frame(),[x,17,0]);add(G,box(6,4,38),frame(),[x,2,0])}},
 low2:G=>{add(G,PADB(34,7,100),pad(),[-73,35.4,0]);for(const z of[-36,36]){add(G,box(6,30,5),frame(),[-73,17,z]);add(G,box(38,4,6),frame(),[-73,2,z])}},
 dipb:G=>{add(G,PADB(28,7,96),pad(),[-27,40.6,0]);for(const z of[-36,36]){add(G,box(6,35,5),frame(),[-27,19,z]);add(G,box(34,4,6),frame(),[-27,2,z])}},
 step:G=>{add(G,box(58,39,70,1.5),wood(),[46,19.8,0]);},
 box2:G=>{add(G,box(56,53,80,1.5),wood(),[22,26.8,0])},
 rowb:G=>{add(G,PADB(124,7,28),pad(),[-18,43,-13]);add(G,box(100,4,6),frame(),[-18,37.2,-13]);for(const x of[-62,28]){add(G,box(5,36,6),frame(),[x,18.5,-13]);add(G,box(6,4,38),frame(),[x,2,-13])}},
 tower:G=>{add(G,box(14,214,40),frame(),[138,107,0]);add(G,box(56,5,66),frame(),[122,2.5,0]);for(let i=0;i<11;i++)add(G,box(3,5.6,26,.6),dark(),[130.5,18+i*6.6,0])},
 cabseat:G=>{add(G,PADB(74,7,32),pad(),[-36,23.4,0]);add(G,box(6,18,24),frame(),[-60,11,0]);add(G,box(6,18,24),frame(),[-14,11,0]);const p=add(G,box(4,34,46,1),steel(),[56.5,36,0]);p.rotation.z=-14*D;add(G,box(150,5,10),frame(),[36,3,0])},
 arm:G=>{add(G,box(118,6,10),frame(),[86,240,0]);add(G,box(14,240,38),frame(),[138,120,0]);add(G,box(56,5,64),frame(),[122,2.5,0]);for(let i=0;i<11;i++)add(G,box(3,5.6,26,.6),dark(),[130.5,18+i*6.6,0])},
 latm:G=>{add(G,PADB(44,8,34),pad(),[-4,43,0]);add(G,box(8,39,14),frame(),[-6,20,0]);add(G,cyl(5.4,50),pad(),[27,73,0],[Math.PI/2,0,0]);tube(G,[27,73,0],[66,60,0],2.6);add(G,box(14,262,38),frame(),[74,131,0]);add(G,box(120,5,60),frame(),[26,2.5,0]);add(G,box(82,6,10),frame(),[34,258,0]);for(let i=0;i<11;i++)add(G,box(3,5.6,26,.6),dark(),[66,24+i*6.6,0])},
 cross:G=>{for(const s of[1,-1]){add(G,box(20,222,16),frame(),[-16,111,s*140]);add(G,box(50,5,30),frame(),[-16,2.5,s*140]);add(G,cyl(5,3),steel(),[-16,206,s*130],[Math.PI/2,0,0])}add(G,box(12,7,270),frame(),[-16,220,0])},
 pbar:G=>{add(G,cyl(1.7,152),steel(),[0,215,0],[Math.PI/2,0,0]);for(const s of[1,-1]){add(G,box(7,222,7),frame(),[-10,111,s*78]);add(G,box(70,5,9),frame(),[-4,2.5,s*78]);add(G,box(14,5,5),frame(),[-4,215,s*77])}},
 pars:G=>{for(const s of[1,-1]){add(G,cyl(1.9,70),steel(),[-8,112,s*28],[0,0,Math.PI/2]);tube(G,[-42,112,s*28],[-48,3,s*36],2.6);tube(G,[26,112,s*28],[32,3,s*36],2.6);add(G,box(92,4,7),frame(),[-8,2,s*36])}},
 wallb:G=>add(G,box(6,200,150),wall(),[-48.6,100,0]),wallf:G=>add(G,box(6,210,150),wall(),[51.8,105,0]),
 mat:G=>add(G,box(250,1.6,84,.7),matt(),[-20,-.7,0]),
 bike:G=>{add(G,cyl(25,5,44),dark(),[70,33,0],[Math.PI/2,0,0]);add(G,new THREE.TorusGeometry(25,1.7,10,48),steel(),[70,33,0]);const r=(a,b,q=3)=>tube(G,a,b,q);r([14,31,0],[-24,82,0],3.4);r([14,31,0],[44,96,0],3.4);r([70,33,0],[46,86,0],2.6);r([-46,3,0],[92,3,0],3.6);r([14,31,0],[14,3,0],3.4);r([-14,68,0],[-34,3,0],3);for(const x of[-46,92])add(G,cyl(3,46),frame(),[x,3,0],[Math.PI/2,0,0]);r([-24,82,0],[-30,90,0],2.2);const s=new THREE.SphereGeometry(1,24,16);s.scale(17,4,10);add(G,s,rub(),[-31,90.5,0]);r([44,96,0],[47,110,0],2.4);add(G,cyl(1.7,44),grip(),[47,112,0],[Math.PI/2,0,0]);add(G,cyl(9,7),steel(),[14,31,0],[Math.PI/2,0,0])},
 tread:G=>{const T=new THREE.Group();G.add(T);const t=7*D;const bx=(a,b,c,m,p)=>{const x=add(G,box(a,b,c),m,p);x.rotation.z=t;return x};bx(196,9,66,frame(),[0,8.8,0]);bx(180,1.4,50,rub(),[0,14.2,0]);for(const s of[1,-1]){tube(G,[78,22,s*34],[88,128,s*34],3);tube(G,[86,118,s*34],[34,112,s*34],2.2,grip())}add(G,box(8,30,68,2),dark(),[92,134,0],[0,0,-.3]);add(G,box(1,18,40,.4),accent(),[86.5,137,0],[0,0,-.3])},
 ellip:G=>{add(G,cyl(27,9,44),dark(),[-84,34,0],[Math.PI/2,0,0]);add(G,box(210,6,40),frame(),[-8,3,0]);tube(G,[78,5,0],[66,150,0],4);add(G,box(8,22,30,2),dark(),[67,158,0],[0,0,-.3])},
 rower:G=>{add(G,box(190,5,9),steel(),[0,27.5,0]);add(G,cyl(27,17,44),dark(),[104,32,0],[Math.PI/2,0,0]);add(G,box(6,26,42),frame(),[-92,13,0]);add(G,box(8,18,44),frame(),[84,9,0]);const p=add(G,box(4,28,36,1),frame(),[70.5,26,0]);p.rotation.z=-46*D;tube(G,[96,56,0],[84,96,0],2);add(G,box(4,16,22,1.5),dark(),[83,99,0],[0,0,-.2])},
 kneep:G=>{for(const s of[1,-1])add(G,box(7,150,7),frame(),[-62,75,s*34])}};
function setEx(ex){cur=ex.id;scene.remove(propG);propG=new THREE.Group();scene.add(propG);for(const k of(ex.p3||'').split(' ').filter(Boolean)){const G=new THREE.Group();PR[k](G);propG.add(G)}
 GE={g:[],ln:[],k:ex.eq};const e=ex.eq,mk=(k,n=1)=>{for(let i=0;i<n;i++){const x=mkGear(k);scene.add(x);GE.g.push(x)}},cb=(n,m,r=.55)=>{for(let i=0;i<n;i++){const x=new THREE.Mesh(cyl(r,1,10),own(m));x.castShadow=true;scene.add(x);GE.ln.push(x)}};
 if(e=='bar'||e=='barhip')mk('bar');else if(e=='bars')mk('bars');else if(e=='db')mk('db',2);else if(e=='db1'||e=='dbc')mk('db');else if(['kb','bag','roll','plat'].includes(e))mk(e);
 if(e=='cab'){cb(1,dark());mk('grip')}if(e=='rope')cb(3,dark(),.8);if(e=='fbar'){cb(1,dark());cb(3,steel(),1.45)}if(e=='cab2'){cb(2,dark());mk('hnd',2)}if(e=='band'){cb(2,accent(),1);mk('hnd',2)}if(e=='mpress')cb(4,steel(),2.1);if(e=='kneep'){const x=new THREE.Group();add(x,PADB(48,7,46),pad());add(x,box(30,4,8),frame(),[-24,-5,0]);scene.add(x);GE.g.push(x)}
 if(ex.id=='ellip'){cb(4,frame(),2.2);mk('hnd',2);GE.ell=1}if(ex.id=='bike'){cb(2,steel(),1.8);for(let i=0;i<2;i++){const x=new THREE.Group();add(x,box(11,2.4,10),dark());scene.add(x);GE.g.push(x)}GE.bike=1}if(ex.id=='rower'){const x=new THREE.Group();add(x,PADB(26,5,28),pad());scene.add(x);GE.g.push(x);GE.seat=x}
 Body.paint((ex.mu||'').split(' ').filter(Boolean),(ex.m2||'').split(' ').filter(Boolean));
 const kb='_b'+sex;if(!ex[kb]){const b=new THREE.Box3(),S=segs(ex),A=ex.fn?[0,.12,.25,.37,.5,.62,.75,.87].map(p=>({fn:p})):S.flatMap(s=>[{a:s.a,b:s.b,u:0},{a:s.a,b:s.b,u:.5}]);for(const a of A){const J=pose(ex,a).J;for(const k of['SR','SL','ER','EL','GR','GL','WR','WL','KR','KL','AR','AL','TR','TL','HR','HL','head'])b.expandByPoint(J[k])}b.expandByScalar(9);if(['bar','bars'].includes(ex.eq)){b.max.z=Math.max(b.max.z,82);b.min.z=-b.max.z}if(ex.eq=='barhip'){b.max.z=80;b.min.z=-80}b.min.y=Math.min(b.min.y,0);ex[kb]=b}ex.bb=ex[kb]}
function clearEx(){if(GE)[...GE.g,...GE.ln].forEach(x=>{scene.remove(x)})}
const X1=()=>V(1,0,0);
function gear(ex,J){const g=GE.g,L=GE.ln,m=V().addVectors(J.GR,J.GL).multiplyScalar(.5),c=ex.c&&V(ex.c[0],ex.c[1],0),dir=(o,t)=>o.quaternion.setFromUnitVectors(X1(),t.clone().normalize()),S={R:1,L:-1};
 switch(ex.eq){case'bar':case'bars':{g[0].position.copy(m);const d=V().subVectors(J.GR,J.GL).normalize();g[0].quaternion.setFromUnitVectors(V(0,0,1),d);break}
 case'barhip':g[0].position.copy(J.hip).addScaledVector(J.pf,14.5).addScaledVector(J.pu,3);break;
 case'db':['R','L'].forEach((s,i)=>{g[i].position.copy(J['G'+s]);dir(g[i],J['th'+s])});break;case'db1':g[0].position.copy(J.GR);dir(g[0],J.thR);break;
 case'dbc':g[0].position.copy(m).add(V(0,-6.2,0));g[0].rotation.set(0,0,Math.PI/2);break;
 case'kb':{g[0].position.copy(m);const d=V().addVectors(J.fdR,J.fdL).normalize();g[0].quaternion.setFromUnitVectors(V(0,-1,0),d);break}
 case'bag':g[0].position.copy(m);break;
 case'roll':{const f=X1().applyQuaternion(J.sqR),d=V().subVectors(J.AR,J.KR).normalize(),b=ex.id=='legcurl'?-1:1;g[0].position.copy(J.AR).addScaledVector(d,-7).addScaledVector(f,b*10.5);g[0].position.z=0;break}
 case'plat':{const d=V(.707,.707,0);g[0].position.copy(V().addVectors(J.AR,J.AL).multiplyScalar(.5)).addScaledVector(d,12.4).add(V(-6,6,0));g[0].quaternion.setFromUnitVectors(X1(),d);break}
 case'cab':g[0].position.copy(m);if(ex.id=='row_cab')g[0].scale.set(1,1,.5);rod(L[0],c,m);break;
 case'rope':{const k=c.clone().lerp(m,.0),j=m.clone().add(V(16,2,0));rod(L[0],k,j);rod(L[1],j,J.GR);rod(L[2],j,J.GL);break}
 case'fbar':{const a=V(m.x,m.y+5,0),z=J.GR.z;rod(L[0],c,a);rod(L[1],V(m.x,m.y+5,z*.62),V(m.x,m.y+5,-z*.62));rod(L[2],V(m.x,m.y+5,z*.62),V(m.x,m.y-2,z+16));rod(L[3],V(m.x,m.y+5,-z*.62),V(m.x,m.y-2,-z-16));break}
 case'cab2':['R','L'].forEach((s,i)=>{const G=J['G'+s];rod(L[i],V(-16,206,130*S[s]),G);g[i].position.copy(G);dir(g[i],J['th'+s])});break;
 case'band':['R','L'].forEach((s,i)=>{const G=J['G'+s];rod(L[i],c?V(c.x,c.y,(ex.cz||0)*S[s]):V(J['A'+s].x+6,2,J['A'+s].z*.82),G);g[i].position.copy(G);dir(g[i],J['th'+s])});break;
 case'mpress':['R','L'].forEach((s,i)=>{const G=J['G'+s],t=J['th'+s];if(ex.mo){const k=V(G.x,ex.mo,G.z);rod(L[i],V(-50,ex.mo,24*S[s]),k);rod(L[i+2],k,G.clone().add(V(0,-9,0)));return}rod(L[i],ex.mp?V(ex.mp[0],ex.mp[1],ex.mp[2]*S[s]):V(-64,ex.mh||150,30*S[s]),G.clone().addScaledVector(t,-8));rod(L[i+2],G.clone().addScaledVector(t,8),G.clone().addScaledVector(t,-8))});break;
 case'kneep':g[0].position.set((J.KR.x+J.AR.x)/2-3,J.KR.y-12,0);break}
 if(GE.ell)['R','L'].forEach((s,i)=>{const G=J['G'+s],A=J['A'+s],z=A.z;rod(L[i],V(58,60,26*S[s]),G.clone().addScaledVector(V(0,1,0),6));rod(L[i+2],V(-84,34+0*z,z*1.7),V(A.x+16,A.y-11.5,z*1.3));g[i].position.copy(V(A.x+4,A.y-11.5,z));g[i].scale.set(2.6,1.2,3.4)});
 if(GE.bike){const c0=V(14,31,0);['R','L'].forEach((s,i)=>{const P=V(J['T'+s].x-3,J['T'+s].y-6.5,J['A'+s].z);rod(L[i],V(14,31,6*S[s]),V(P.x,P.y,6*S[s]));g[i].position.copy(P)})}if(GE.seat)GE.seat.position.set(J.hip.x-3,J.hip.y-12.6,0)}
// piso: luz suave que se desvanece hacia la orilla
function glow(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,'rgba(24,138,112,.62)');g.addColorStop(.45,'rgba(18,116,94,.42)');g.addColorStop(1,'rgba(12,96,78,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function init(){if(R3||failed)return!failed;if(!window.THREE||!window.HUMANS||!HUMANS[sex])return false;try{R3=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R3.setClearColor(0,0);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.shadowMap.autoUpdate=false;
 scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xffffff,0x4f6a5f,1.2));const k=new THREE.DirectionalLight(0xfff0de,2.25);k.position.set(150,270,190);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-190,right:190,top:200,bottom:-150,near:20,far:760});k.shadow.bias=-.0004;k.shadow.normalBias=1.1;scene.add(k);const r=new THREE.DirectionalLight(0xd4ffe8,1.25);r.position.set(-170,150,-200);scene.add(r);const f=new THREE.DirectionalLight(0xffffff,.45);f.position.set(-60,60,260);scene.add(f);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),new THREE.ShadowMaterial({opacity:.4}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);const disc=new THREE.Mesh(new THREE.CircleGeometry(230,72),new THREE.MeshBasicMaterial({map:glow(),transparent:true,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=-1.8;scene.add(disc);
 cam=new THREE.PerspectiveCamera(22,1,10,4000);propG=new THREE.Group();scene.add(propG);return true}catch(e){console.warn(e);failed=true;R3=null;return false}}
const VW={lado:[90,7],frente:[0,9],atras:[180,11],tres:[48,12]};
function place(ex,view,w,h){let[y,p]=typeof view=='string'?VW[view]:view;const b=ex.bb,c=b.getCenter(V()),s=b.getSize(V());if(typeof view=='string'&&view!='lado'&&s.y<130)p+=13;const a=y*D,q=p*D,dir=V(Math.cos(a)*Math.cos(q),Math.sin(q),Math.sin(a)*Math.cos(q));
 const right=V(Math.sin(a),0,-Math.cos(a)),upv=V().crossVectors(dir,right).multiplyScalar(-1);let mx=0,my=0;for(const X of[b.min.x,b.max.x])for(const Yy of[b.min.y,b.max.y])for(const Z of[b.min.z,b.max.z]){const v=V(X,Yy,Z).sub(c);mx=Math.max(mx,Math.abs(v.dot(right)));my=Math.max(my,Math.abs(v.dot(upv)))}
 const t=Math.tan(11*D),d=Math.max(my/t,mx/(t*w/h))*1.03+Math.abs(s.dot(V(Math.abs(dir.x),Math.abs(dir.y),Math.abs(dir.z))))*.3;cam.aspect=w/h;cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateProjectionMatrix();
 propG.children.forEach(G=>G.children.forEach(m=>{if(!m.isMesh)return;const bx=m.userData.bx??=new THREE.Box3().setFromObject(m),mc=bx.getCenter(V()),v=mc.sub(c),near=v.dot(dir),side=Math.abs(v.dot(right)),wd=bx.getSize(V()),hs=Math.abs(wd.x*right.x)+Math.abs(wd.z*right.z),hide=near>12&&bx.max.y>50&&side-hs/2<mx*.8;m.material.opacity=hide?.07:1;m.material.depthWrite=!hide;m.castShadow=!hide||m.castShadow}));
 if(GE&&GE.k=='plat')GE.g[0].children.forEach(m=>{const hide=dir.x>.55;m.material.opacity=hide?.12:1;m.material.depthWrite=!hide})}
let lW=0,lH=0;
function draw(ex,a,list){if(!init())return false;Body.init(sex);if(curSex!=sex){if(curSex!=null&&draw.mesh)scene.remove(draw.mesh);draw.mesh=Body.mesh;scene.add(draw.mesh);curSex=sex;cur=null}if(cur!=ex.id){clearEx();setEx(ex)}const z=pose(ex,a);Body.apply(z,a.br||0);gear(ex,z.J);R3.shadowMap.needsUpdate=true;
 for(const{cv,view}of list){const w=cv.width,h=cv.height;if(!w||!h)continue;const mw=Math.max(lW,w),mh=Math.max(lH,h);if(mw!=lW||mh!=lH){R3.setSize(mw,mh,false);lW=mw;lH=mh}R3.setViewport(0,0,w,h);R3.setScissor(0,0,w,h);R3.setScissorTest(true);place(ex,view,w,h);R3.clear();R3.render(scene,cam);const x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(R3.domElement,0,mh-h,w,h,0,0,w,h)}return true}
return{at,draw,total,segs,init,VW,bad:()=>failed,setSex:s=>{sex=s},get sex(){return sex}}})();
