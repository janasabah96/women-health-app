// A 3D child whose joints can be placed anywhere, so it can copy the player's body.
import{T,mat,paint,rnd}from'./world.js';
const UP=new T.Vector3(0,1,0),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const SW=.36;                        // shoulder width in metres
export const LOOK={
  anas:{shirt:'#ff7a1a',dark:'#d95a00',shorts:'#1d2f6f',hair:'#3a2415',skin:'#d99b6c',name:'أنس',glove:'#ffd02e'},
  jana:{shirt:'#7a35d8',dark:'#5a1fb0',shorts:'#1d2f6f',hair:'#3a2113',skin:'#dda077',name:'جنى',glove:'#4fd8e8',long:true,girl:true},
  rival:{shirt:'#1f7aff',dark:'#0f55c4',shorts:'#ffffff',hair:'#1d1410',skin:'#c98a5c',name:'',glove:'#c98a5c',no:'10'},
  keeper:{shirt:'#15b26b',dark:'#0b7a47',shorts:'#13203a',hair:'#17110d',skin:'#c98a5c',name:'',glove:'#ff5a4e',no:'1',long:true},
  coach:{shirt:'#19b5b0',dark:'#0d7f83',shorts:'#13203a',hair:'#17110d',skin:'#c98f63',name:'',glove:'#c98f63',no:'★',long:true}};
// The same two friends for ages 8 to 12: taller, long trousers, smaller head.
LOOK.anas2={...LOOK.anas,shorts:'#1a2338',pants:true,no:'7'};LOOK.jana2={...LOOK.jana,shorts:'#1a2338',pants:true,no:'7'};LOOK.keeper.pants=LOOK.coach.pants=true;
export const SHY=1.18,BIG=1.34;             // shoulder height, small and older
// b: tracked body. Z: where the person stands. ahead: -1 when the back faces us (hands go away from us), 1 when facing us.
export function person(b,X,Z,shy=BIG,ahead=-1){
  const y=shy+Math.max(-1.1,Math.min(1.4,b.lift))*SW,o={},f=ahead,z={le:.07,re:.07,lw:.17,rw:.17,li:.2,ri:.2,head:.02,lk:.05,rk:.05},hip=shy*.425,jump=Math.max(0,y-shy-.05);
  for(const k in b.j)o[k]=V(X+b.j[k][0]*SW,Math.max(.05,y-b.j[k][1]*SW),Z+(z[k]||0)*f);
  o.head.y=Math.min(Math.max(o.head.y,y+.2)+.04,y+.31);
  if(!b.vis.lh||!b.vis.rh){o.lh=V(X-.105,y-hip,Z);o.rh=V(X+.105,y-hip,Z)}
  for(const s of'lr')if(!b.vis[s+'k']||!b.vis[s+'a']){const d=s=='l'?-1:1;o[s+'k']=V(o[s+'h'].x+d*.05,(shy-hip)*.53+jump,Z+.08*f);o[s+'a']=V(o[s+'h'].x+d*.07,.085+jump,Z-.02*f)}
  o.c=V(X,y,Z);return o}
export class Kid{
  // back: the child's back is towards the viewer
  constructor(scene,look,back=true,hands=look!='rival'&&look!='coach'){
    const L=LOOK[look],g=this.g=new T.Group();scene.add(g);this.back=back;this.L=L;this.sway=0;
    const add=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o);return o};
    const skin=mat(L.skin,{roughness:.55}),shirt=mat(L.shirt,{roughness:.5}),shorts=mat(L.shorts),sock=mat('#fff'),shoe=mat('#f4f6fa',{roughness:.35}),sole=mat(L.shirt),hair=mat(L.hair,{roughness:.42});
    const tube=(a,b,m)=>add(new T.CylinderGeometry(b,a,1,18),m),ball=(r,m)=>add(new T.SphereGeometry(r,18,14),m);
    const prof=[[0,-.04],[.15,-.03],[.163,.04],[.158,.3],[.172,.62],[.19,.82],[.182,.92],[.13,.99],[.06,1.03],[.05,1.05]].map(p=>new T.Vector2(...p));
    this.body=add(new T.LatheGeometry(prof,32,Math.PI),new T.MeshStandardMaterial({roughness:.5,map:this.jersey(L,back)}));
    this.hip=add(new T.SphereGeometry(.165,22,14),shorts);this.neck=tube(.05,.045,skin);
    this.parts={};
    for(const s of'lr'){this.parts[s]={
      sl:tube(.062,.075,shirt),up:tube(.042,.048,L.long?shirt:skin),fo:tube(.032,.042,L.long?shirt:skin),sh:ball(.078,shirt),el:ball(.044,L.long?shirt:skin),hand:this.glove(L,s,hands,skin),
      sho:tube(.1,.088,shorts),th:tube(.058,.075,L.long||L.pants?shorts:skin),kn:ball(.058,L.long||L.pants?shorts:skin),ca:tube(.042,.058,L.long||L.pants?shorts:skin),so:L.pants?tube(.052,.062,shorts):tube(.045,.052,sock),foot:this.shoe(shoe,sole)}}
    this.head=this.skull(L,skin,hair,back);if(L.pants)this.head.scale.setScalar(.92);g.add(this.head)}
  jersey(L,back){return paint(1024,512,(g,w,h)=>{
    g.fillStyle=L.shirt;g.fillRect(0,0,w,h);const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#ffffff22');s.addColorStop(1,'#00000022');g.fillStyle=s;g.fillRect(0,0,w,h);
    g.strokeStyle='#0000000f';for(let y=0;y<h;y+=5){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    g.fillStyle='#fff';g.fillRect(0,h-26,w,8);g.fillStyle=L.dark;for(const x of[.25,.75])g.fillRect(w*x-26,0,52,h);
    g.fillStyle='#fff';g.textAlign='center';g.font='700 62px "Baloo Bhaijaan 2",Tahoma';if(back)g.fillText(L.name,w/2,165);g.font='400 235px Lalezar,Tahoma';g.fillText(L.no||'1',w/2,back?395:340)})}
  glove(L,s,big,skin){
    const g=new T.Group(),m=big?mat(L.glove,{roughness:.6}):skin,k=big?1.35:.8,d=s=='l'?1:-1,put=(geo,x,y,z,rz=0,mm=m)=>{const o=new T.Mesh(geo,mm);o.position.set(x*k,y*k,z*k);o.rotation.z=rz;o.scale.multiplyScalar(k);o.castShadow=true;g.add(o);return o};
    const p=put(new T.SphereGeometry(.052,16,12),0,.045,0);p.scale.set(.95*k,1.1*k,.5*k);
    [-.033,-.011,.011,.033].forEach((x,i)=>put(new T.CapsuleGeometry(.0125,[.036,.05,.05,.036][i],4,8),x*1.15,.115+[0,.008,.008,0][i],0,-x*5));
    put(new T.CapsuleGeometry(.014,.034,4,8),d*.058,.06,0,-d*.8);if(big)put(new T.CylinderGeometry(.036,.036,.045,16),0,-.02,0,0,mat('#1d2a3a'));
    this.g.add(g);return g}
  shoe(m,sole){const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.06,18,12),m),b=new T.Mesh(new T.SphereGeometry(.062,18,8),sole);a.scale.set(.85,.8,1.75);b.scale.set(.88,.32,1.8);b.position.y=-.032;a.castShadow=true;g.add(a,b);this.g.add(g);return g}
  skull(L,skin,hair,back){
    const h=new T.Group(),f=back?1:-1,put=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;h.add(o);return o};
    put(new T.SphereGeometry(.125,28,22),skin,0,0,0).scale.set(.92,1.1,.98);
    for(const d of[-1,1])put(new T.SphereGeometry(.027,12,10),skin,d*.116,-.01,0).scale.set(.5,1,.8);
    // hair covers the crown and the back of the head (+z when the back faces us)
    const cap=put(new T.SphereGeometry(.134,28,20,0,Math.PI*2,0,1.75),hair,0,.012,f*.012);cap.scale.set(.95,1.08,1);cap.rotation.x=f*.62;
    const n=L.girl?0:150,lock=new T.InstancedMesh(new T.SphereGeometry(.03,8,6),hair,n||1),o=new T.Object3D;let k=0;
    for(let i=0;i<n*2.4&&k<n;i++){const y=1-i/(n*1.2),r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r*f;if(y<-.35||(z*f<.05&&y<.5))continue;
      o.position.set(x*.128,y*.146+.012,z*.136);o.scale.set(rnd(.7,1.2),rnd(.5,.8),rnd(.7,1.2));o.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));o.updateMatrix();lock.setMatrixAt(k++,o.matrix)}
    lock.count=k;if(k)h.add(lock);
    if(L.girl){this.tail=[];put(new T.TorusGeometry(.03,.012,8,18),mat(L.shirt),back?0:.115,.105,back?f*.118:-.05);for(let i=0;i<9;i++){const q=put(new T.SphereGeometry(.05-Math.abs(i-3)*.0042,14,10),hair,back?0:.142+Math.min(i,3)*.004,.1-i*.036,back?f*.15:-.035+i*.007);q.userData.x=q.position.x;this.tail.push(q)}}
    if(!back){for(const d of[-1,1]){put(new T.SphereGeometry(.02,12,10),mat('#fff'),d*.043,.012,.108).scale.z=.5;put(new T.SphereGeometry(.0125,10,8),mat('#2a1a10',{roughness:.2}),d*.043,.012,.118).scale.z=.5;const b=put(new T.CapsuleGeometry(.005,.03,3,6),hair,d*.043,.05,.115);b.rotation.z=Math.PI/2+d*.15}
      put(new T.SphereGeometry(.016,10,8),skin,0,-.02,.125);const m=put(new T.TorusGeometry(.032,.006,6,16,Math.PI),mat('#8c2f2a'),0,-.045,.108);m.rotation.z=Math.PI}
    return h}
  span(m,a,b,p=0,q=1){const A=a.clone().lerp(b,p),B=a.clone().lerp(b,q),d=B.clone().sub(A),l=d.length()||.001;m.position.copy(A).add(B).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UP,d.divideScalar(l))}
  // J: world positions of every joint
  set(J,dt=.016){
    const c=J.ls.clone().add(J.rs).multiplyScalar(.5),h=J.lh.clone().add(J.rh).multiplyScalar(.5),d=c.clone().sub(h),l=d.length()||.01,B=this.body;
    const top=c.clone().addScaledVector(d.normalize(),.045);B.position.copy(h);B.scale.set(1,l+.045,.66);
    const x=J.rs.clone().sub(J.ls);x.addScaledVector(d,-x.dot(d)).normalize();if(x.lengthSq()<.1)x.set(1,0,0);const z=x.clone().cross(d);
    B.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,d,z));this.hip.position.copy(h).addScaledVector(d,-.01);this.hip.quaternion.copy(B.quaternion);this.hip.scale.set(1,.62,.72);
    this.span(this.neck,top,J.head,-.05,.7);
    this.head.position.copy(J.head);const tilt=J.head.clone().sub(top);this.head.rotation.z=-Math.atan2(tilt.x,Math.max(.05,tilt.y))*.6;
    if(this.tail){const v=(J.head.x-(this.px??J.head.x))/Math.max(dt,.008);this.px=J.head.x;this.sway+=(T.MathUtils.clamp(-v*.09,-.5,.5)-this.sway)*Math.min(1,dt*7);this.tail.forEach((q,i)=>{q.position.x=q.userData.x+Math.sin(this.sway)*i*.04})}
    const ft=this.back?-1:1;
    for(const s of'lr'){const p=this.parts[s],S=J[s+'s'],E=J[s+'e'],W=J[s+'w'],H=J[s+'h'],K=J[s+'k'],A=J[s+'a'];
      p.sh.position.copy(S);p.el.position.copy(E);this.span(p.sl,E,S,.45,1);this.span(p.up,E,S);this.span(p.fo,W,E);
      p.hand.position.copy(W);const u=J[s+'i'].clone().sub(W);if(u.lengthSq()<1e-5)u.set(0,1,0);p.hand.quaternion.setFromUnitVectors(UP,u.normalize());
      this.span(p.sho,K,H,.42,1.04);this.span(p.th,K,H);p.kn.position.copy(K);this.span(p.ca,A,K);this.span(p.so,A,K,0,this.L.pants?.3:.55);
      p.foot.position.set(A.x,A.y-.035,A.z+ft*.045);p.foot.rotation.y=(s=='l'?-1:1)*ft*.18}}
}
export{V};
