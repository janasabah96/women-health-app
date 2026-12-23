// Grown-up bodies: places every joint from a few numbers, copies a real person, and estimates the energy used.
import{T,mat,ink,clamp,mix}from'./world.js';
import{V,TALL,SHY,BIG}from'./kid.js';
export const M=.36,rad=Math.PI/180;            // one "shoulder width" of the tracker, in metres
const UP=new T.Vector3(0,1,0);
// middle joint of an arm or a leg; pole: the side it bends to
export function bend(a,b,l1,l2,pole){
  const d=b.clone().sub(a),n=Math.max(.02,d.length()),D=Math.min(n,(l1+l2)*.999);d.divideScalar(n);const k=clamp((l1*l1-l2*l2+D*D)/(2*D),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-k*k)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  return a.clone().addScaledVector(d,k*(n>D?n/D:1)).addScaledVector(p,h)}
/* o.h hip height, hx hz hip shift, lean forward, side to the right, twist, hop.
   arms.l / arms.r: wrist from its shoulder as [out, up, forward]; feet.l / feet.r: [out, up, forward]; el: where the elbows point.
   The person looks towards the viewer (+z). turn: 1 looks away from the viewer. */
export const TOR=.52,HIP=.925;
export function rig(o,X=0,Z=0,away=false){
  const f=away?-1:1,hop=o.hop||0,H=V(o.hx||0,(o.h??HIP)+hop,o.hz||0),L=o.lean||0,S=o.side||0,w=o.twist||0,u=V(Math.sin(S)*Math.cos(L),Math.cos(S)*Math.cos(L),Math.sin(L)),C=H.clone().addScaledVector(u,TOR),r=V(Math.cos(w)*Math.cos(S),-Math.sin(S)*Math.cos(L),-Math.sin(w)),J={};
  J.head=C.clone().addScaledVector(u,.25).add(V(0,L*.03,.03));if(o.nod)J.head.y-=o.nod*.08;
  const hw=(o.htwist||0),hr=V(Math.cos(hw),0,-Math.sin(hw));
  for(const s of'lr'){const d=s=='l'?-1:1,a=o.arms?.[s]||[.075,-.49,.09],q=o.feet?.[s]||[.11,0,0],s0=J[s+'s']=C.clone().addScaledVector(r,d*.185);
    const e=V(d*Math.cos(w)*a[0]+Math.sin(w)*a[2],a[1],a[2]*Math.cos(w)-d*a[0]*Math.sin(w)),l=e.length();if(l>.535)e.multiplyScalar(.535/l);const W=J[s+'w']=s0.clone().add(e),pe=o.el?.[s]||o.el?.b||[.45,-1,-.35];
    J[s+'e']=bend(s0,W,.285,.262,V(d*pe[0],pe[1],pe[2]));const di=W.clone().sub(J[s+'e']).normalize();J[s+'i']=W.clone().addScaledVector(di,.1);
    const h=J[s+'h']=H.clone().addScaledVector(hr,d*.1),A=J[s+'a']=V(d*q[0],.085+q[1]+hop,q[2]),pk=o.kn?.[s]||[.22,0,1];J[s+'k']=bend(h,A,.43,.42,V(d*pk[0],pk[1],pk[2]))}
  for(const k in J){const v=J[k];v.x=v.x*(o.k||1)+X;v.y*=o.k||1;v.z=v.z*f*(o.k||1)+Z}
  return J}
export const mixSpec=(a,b,t)=>{const o={},n=k=>k=='h'?HIP:0,A={l:[.075,-.49,.09],r:[.075,-.49,.09]},F={l:[.11,0,0],r:[.11,0,0]},E={l:[.45,-1,-.35],r:[.45,-1,-.35]},K={l:[.22,0,1],r:[.22,0,1]},g=(x,k,d,s)=>x[k]?.[s]||x[k]?.b||d[s];for(const k of['h','hx','hz','lean','side','twist','htwist','hop','nod'])o[k]=mix(a[k]??n(k),b[k]??n(k),t);for(const[k,d]of[['arms',A],['feet',F],['el',E],['kn',K]]){o[k]={};for(const s of'lr'){const x=g(a,k,d,s),y=g(b,k,d,s);o[k][s]=x.map((v,i)=>mix(v,y[i],t))}}return o};
// The size of a friend: 4 to 7, 8 to 12, or grown up. Grown-up poses are scaled down for children.
export const tall=who=>/3$/.test(who)||/^foe/.test(who)?1:/2$/.test(who)?BIG/TALL:SHY/TALL;
/* A real person in metres. Uses the 3D joints when the tracker gives them, else the flat ones. */
export function real(b,X=0,Z=0,k=1,away=false){
  const f=away?-1:1,P=b.p?.ls?b.p:null,q=n=>P?V(P[n][0],P[n][1],P[n][2]*.8):V(b.j[n][0],-b.j[n][1],0),J={},mid=(a,c)=>q(a).add(q(c)).multiplyScalar(.5),c=mid('ls','rs'),h=mid('lh','rh'),legs=b.vis.lh&&b.vis.rh&&b.vis.la&&b.vis.ra&&b.vis.lk&&b.vis.rk;
  const hip=b.vis.lh&&b.vis.rh||P,z=hip?TOR/clamp(c.distanceTo(h),.8,2.6):M,o=legs?h:c.clone().add(V(0,-TOR/z,0)),g=n=>q(n).sub(o).multiplyScalar(z);
  let lift=0;if(legs){const low=Math.min(g('la').y,g('ra').y);lift=.085-low}else lift=HIP+Math.min(0,b.lift*M);if(b.lift>.12)lift+=Math.min(.35,(b.lift-.12)*M);
  for(const n of['ls','rs','le','re','lw','rw','li','ri'])J[n]=g(n);
  if(legs)for(const n of['lh','rh','lk','rk','la','ra'])J[n]=g(n);else for(const s of'lr'){const d=s=='l'?-1:1;J[s+'h']=V(d*.1,0,0);const A=V(d*.13,.085-lift,0);J[s+'a']=A;J[s+'k']=bend(J[s+'h'],A,.43,.42,V(d*.2,0,1))}
  const C=J.ls.clone().add(J.rs).multiplyScalar(.5),hd=b.j.head[0]*M*.55;J.head=C.clone().add(V(clamp(hd,-.12,.12),.25,.04));
  // the drawn body is a little wider or narrower than the person: shoulders keep their drawn width
  for(const s of'lr'){const m=J[s+'s'].clone().sub(C);const n=m.length()||1;const nw=C.clone().addScaledVector(m,.185/n),dv=nw.clone().sub(J[s+'s']);for(const t of['s','e','w','i'])J[s+t].add(dv);if(legs){const hc=J[s+'h'];const hm=hc.clone().multiplyScalar(.1/(hc.length()||1));J[s+'h'].copy(hm)}const di=J[s+'i'].clone().sub(J[s+'w']);if(di.lengthSq()<1e-5)di.set(0,1,0);J[s+'i']=J[s+'w'].clone().addScaledVector(di.normalize(),.1)}
  for(const n in J){const v=J[n];v.y+=lift;if(n[1]=='a')v.y=Math.max(.085,v.y);v.x=v.x*k+X;v.y*=k;v.z=v.z*f*k+Z}
  return J}
// The other way round, for tests and for mouse play: a tracked body made from joints.
export function track(J,x=.5,w=.2,t=0){
  const c=J.ls.clone().add(J.rs).multiplyScalar(.5),h=J.lh.clone().add(J.rh).multiplyScalar(.5),j={},p={},vis={},M=J.ls.distanceTo(J.rs)/1.028;for(const n of['head','ls','rs','le','re','lw','rw','li','ri','lh','rh','lk','rk','la','ra']){const v=J[n];j[n]=[(v.x-c.x)/M,(c.y-v.y)/M];p[n]=[(v.x-h.x)/M,(v.y-h.y)/M,(v.z-h.z)/M];vis[n]=true}
  return{w,x:x+c.x/M*w,lift:(c.y-1.445*M/.36)/M,y:c.y/M,j,p,vis,t}}
/* ---------- measuring ---------- */
const P3=(b,n)=>b.p?.[n]||[b.j[n][0],-b.j[n][1],0];
export function angle(b,A,B,C){const a=P3(b,A),o=P3(b,B),c=P3(b,C),u=a.map((v,i)=>v-o[i]),v=c.map((q,i)=>q-o[i]),d=u.reduce((s,q,i)=>s+q*v[i],0);return Math.acos(clamp(d/(Math.hypot(...u)*Math.hypot(...v)||1),-1,1))/rad}
export const centre=(b,a,c)=>{const u=P3(b,a),v=P3(b,c);return u.map((q,i)=>(q+v[i])/2)};
// Energy from the movement the camera sees: how fast the arms, the legs and the whole body move.
export class Energy{
  constructor(kg=70){this.kg=kg;this.kcal=0;this.e=0;this.met=1.3}
  update(b,dt){
    if(!b||!dt){this.last=null;return}
    // compared over a sixth of a second, so the small shaking of the tracker is not counted as movement
    this.wait=(this.wait||0)+dt;if(this.last&&(this.wait<.16||b.t&&b.t===this.last.t))return;const gone=this.wait;this.wait=0;
    const cx=b.x/b.w,cy=b.y??b.lift,q=n=>[cx+b.j[n][0],cy-b.j[n][1]],now={t:b.t,c:[cx,cy]};for(const n of['lw','rw','le','re','lk','rk','la','ra'])now[n]=b.vis[n]===false?null:q(n);
    const o=this.last;this.last=now;if(!o)return;const step=now.t&&o.t?clamp(now.t-o.t,.05,.5):gone,v=n=>now[n]&&o[n]?Math.max(0,Math.min(14,Math.hypot(now[n][0]-o[n][0],now[n][1]-o[n][1])/step)-.35):0;
    const arms=(v('lw')+v('rw')+v('le')+v('re'))/4,legs=(v('lk')+v('rk')+v('la')+v('ra'))/4,body=v('c'),e=arms*.75+legs*.9+body*1.3;
    this.e+=(e-this.e)*Math.min(1,step/1.6);this.met=clamp(1.3+2.9*Math.max(0,this.e-.12)**.8,1.3,12.5);this.kcal+=this.met*3.5*this.kg/200/60*step}
}
/* ---------- things to hold ---------- */
export function dumbbell(scene,s=1){const g=new T.Group(),m=mat('#4a4f63'),b=new T.Mesh(new T.CylinderGeometry(.018,.018,.2,12),mat('#c9ced8'));b.rotation.z=Math.PI/2;g.add(b);for(const x of[-.1,.1])for(const[r,o]of[[.062,0],[.048,.035]]){const d=new T.Mesh(new T.CylinderGeometry(r,r,.036,18),m);d.rotation.z=Math.PI/2;d.position.x=x+Math.sign(x)*o;d.castShadow=true;g.add(d)}ink(g,.006);g.scale.setScalar(s);scene.add(g);return g}
export function inHand(o,J,s){const w=J[s+'w'],i=J[s+'i'];o.position.copy(w).lerp(i,.75);const d=i.clone().sub(w).normalize(),x=J.rs.clone().sub(J.ls).normalize();x.addScaledVector(d,-x.dot(d)).normalize();if(x.lengthSq()<.2)x.set(1,0,0);o.quaternion.setFromUnitVectors(V(1,0,0),x)}
// A skipping rope between two hands; a: how far round it is, in turns (0: under the feet, .5: over the head)
export class Rope{
  constructor(scene,color='#e8604f'){this.n=44;this.m=new T.InstancedMesh(new T.CylinderGeometry(.013,.013,1,8),mat(color),this.n);this.m.frustumCulled=false;this.m.castShadow=true;scene.add(this.m);this.o=new T.Object3D}
  set(J,a,low,high){
    const A=J.li,B=J.ri,c=A.clone().add(B).multiplyScalar(.5),t=a*Math.PI*2,R=mix(high-c.y,c.y-low,(1+Math.cos(t))/2),pt=u=>{const w=Math.sin(u*Math.PI)**.62,p=A.clone().lerp(B,u);p.x+=(p.x-c.x)*w*.12;p.y-=Math.cos(t)*R*w;p.z+=Math.sin(t)*R*w*.8;return p};let p=pt(0);
    for(let i=0;i<this.n;i++){const q=pt((i+1)/this.n),d=q.clone().sub(p),l=d.length()||.001;this.o.position.copy(p).add(q).multiplyScalar(.5);this.o.scale.set(1,l*1.08,1);this.o.quaternion.setFromUnitVectors(UP,d.divideScalar(l));this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix);p=q}this.m.instanceMatrix.needsUpdate=true}
}
/* ---------- drawing on top ---------- */
export function text(g,s,x,y,size,fill='#fff',edge='#2b2230',align='center'){g.font=`400 ${size}px Lalezar,Tahoma`;g.textAlign=align;g.direction='rtl';g.lineJoin='round';if(edge){g.lineWidth=size*.2;g.strokeStyle=edge;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y)}
export function pill(g,s,x,y,size,back,fill='#fff',max=1e9){g.font=`400 ${size}px Lalezar,Tahoma`;let w=g.measureText(s).width;if(w>max){size*=max/w;g.font=`400 ${size}px Lalezar,Tahoma`;w=max}g.fillStyle=back;g.beginPath();g.roundRect(x-w/2-size*.7,y-size*.95,w+size*1.4,size*1.5,size*.6);g.fill();g.textAlign='center';g.direction='rtl';g.fillStyle=fill;g.fillText(s,x,y+size*.12)}
// how far back a camera has to stand to see w by h metres
export const back=(cam,w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t,w/2/(t*cam.aspect))};
