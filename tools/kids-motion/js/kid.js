// A 3D child whose joints can be placed anywhere, so it can copy the player's body.
import{T,mat,paint,ink}from'./world.js';
const UP=new T.Vector3(0,1,0),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const SW=.36;                        // shoulder width in metres
export const LOOK={
  anas:{shirt:'#ee7a2c',dark:'#c65c17',shorts:'#36405f',hair:'#46322a',skin:'#efb27c',name:'أنس',glove:'#ffd45a',plain:true},
  jana:{shirt:'#9a72b8',dark:'#7a549a',shorts:'#36405f',hair:'#46322a',skin:'#f0b682',name:'جنى',glove:'#8fd6dc',long:true,girl:true,plain:true},
  rival:{shirt:'#4a86cf',dark:'#2f66ab',shorts:'#f3ead8',hair:'#33241f',skin:'#dc9c68',name:'',glove:'#dc9c68',no:'10'},
  keeper:{shirt:'#4f9f6b',dark:'#357a4e',shorts:'#36405f',hair:'#33241f',skin:'#dc9c68',name:'',glove:'#e8604f',no:'1',long:true},
  coach:{shirt:'#4aa7a3',dark:'#2f807e',shorts:'#36405f',hair:'#33241f',skin:'#e0a572',name:'',glove:'#e0a572',no:'★',long:true}};
for(const L of Object.values(LOOK)){L.pants=true;L.head=1.52}
// The same two friends for ages 8 to 12: taller, and the head is smaller next to the body.
LOOK.anas2={...LOOK.anas,no:'7',head:1.34};LOOK.jana2={...LOOK.jana,no:'7',head:1.34};LOOK.rival.head=LOOK.keeper.head=LOOK.coach.head=1.34;
export const SHY=1.18,BIG=1.34;             // shoulder height, small and older
// b: tracked body. Z: where the person stands. ahead: -1 when the back faces us (hands go away from us), 1 when facing us.
export function person(b,X,Z,shy=BIG,ahead=-1){
  const y=shy+Math.max(-1.1,Math.min(1.4,b.lift))*SW,o={},f=ahead,z={le:.07,re:.07,lw:.17,rw:.17,li:.2,ri:.2,head:.02,lk:.05,rk:.05},hip=shy*.425,jump=Math.max(0,y-shy-.05);
  for(const k in b.j)o[k]=V(X+b.j[k][0]*SW,Math.max(.05,y-b.j[k][1]*SW),Z+(z[k]||0)*f);
  o.head.y=Math.min(Math.max(o.head.y,y+.2)+.04,y+.31);
  if(!b.vis.lh||!b.vis.rh){o.lh=V(X-.105,y-hip,Z);o.rh=V(X+.105,y-hip,Z)}
  for(const s of'lr')if(!b.vis[s+'k']||!b.vis[s+'a']){const d=s=='l'?-1:1;o[s+'k']=V(o[s+'h'].x+d*.05,(shy-hip)*.53+jump,Z+.08*f);o[s+'a']=V(o[s+'h'].x+d*.07,.085+jump,Z-.02*f)}
  o.c=V(X,y,Z);return o}
// Big gentle eyes, small nose, rosy cheeks and an open smile, painted once and wrapped on the front of the head.
const face=L=>paint(512,512,(g,w)=>{
  g.translate(256,300);g.scale(1.28,1.28);g.translate(-256,-300);g.lineCap=g.lineJoin='round';const eye=d=>{const x=w/2+d*98,y=262;
    g.fillStyle='#fffaf0';g.beginPath();g.ellipse(x,y,43,53,0,0,7);g.fill();g.save();g.clip();
    const X=x-d*5;g.fillStyle='#4a2c1d';g.beginPath();g.ellipse(X,y+3,33,44,0,0,7);g.fill();g.fillStyle='#8a5636';g.beginPath();g.ellipse(X,y+22,22,20,0,0,7);g.fill();g.fillStyle='#22130d';g.beginPath();g.ellipse(X,y,16,23,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X-11,y-17,11,0,7);g.arc(X+13,y+19,5,0,7);g.fill();g.restore();
    g.strokeStyle='#33201a';g.lineWidth=11;g.beginPath();g.ellipse(x,y,44,54,0,Math.PI*1.1,Math.PI*1.9);g.stroke();g.lineWidth=3.5;g.beginPath();g.ellipse(x,y,43,53,0,.5,Math.PI-.5);g.stroke();
    if(L.girl){g.lineWidth=6;for(const k of[0,1]){g.beginPath();g.moveTo(x+d*(38+k*5),y-26+k*13);g.lineTo(x+d*(53+k*5),y-37+k*14);g.stroke()}}
    g.strokeStyle=L.hair;g.lineWidth=L.girl?8:13;g.beginPath();g.moveTo(x-d*32,y-84);g.quadraticCurveTo(x+d*4,y-100,x+d*40,y-80);g.stroke();
    const q=g.createRadialGradient(x+d*22,y+82,4,x+d*22,y+82,46);q.addColorStop(0,'#ec6f4e99');q.addColorStop(1,'#ec6f4e00');g.fillStyle=q;g.fillRect(x+d*22-50,y+32,100,100)};
  eye(-1);eye(1);g.fillStyle='#9a5a38';for(const d of[-1,1]){g.beginPath();g.arc(w/2+d*8,335,3.6,0,7);g.fill()}
  g.fillStyle='#7a2f26';g.strokeStyle='#4a2119';g.lineWidth=5;g.beginPath();g.moveTo(w/2-46,372);g.quadraticCurveTo(w/2,384,w/2+46,372);g.quadraticCurveTo(w/2+34,424,w/2,426);g.quadraticCurveTo(w/2-34,424,w/2-46,372);g.fill();g.save();g.clip();g.fillStyle='#fffaf0';g.fillRect(w/2-50,366,100,20);g.fillStyle='#e8705c';g.beginPath();g.ellipse(w/2,424,28,18,0,0,7);g.fill();g.restore();g.stroke()});
export class Kid{
  // back: the child's back is towards the viewer
  constructor(scene,look,back=true,hands=look!='rival'&&look!='coach'){
    const L=LOOK[look],g=this.g=new T.Group();scene.add(g);this.back=back;this.L=L;this.sway=0;
    const add=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o);return o};
    const skin=mat(L.skin,{roughness:.55}),shirt=mat(L.shirt,{roughness:.5}),shorts=mat(L.shorts),sock=mat('#fff'),shoe=mat('#f3ead8'),sole=mat('#d9cdb8'),hair=mat(L.hair,{roughness:.42});
    const tube=(a,b,m)=>add(new T.CylinderGeometry(b,a,1,18),m),ball=(r,m)=>add(new T.SphereGeometry(r,18,14),m);
    const cloth=mat(L.shirt),dark=mat(L.dark),prof=[[0,-.17],[.2,-.165],[.207,-.14],[.19,.2],[.176,.5],[.182,.8],[.176,.91],[.125,.99],[.06,1.03],[.05,1.04]].map(p=>new T.Vector2(...p));
    this.body=add(new T.LatheGeometry(prof,32,Math.PI),mat('#fff',{map:this.jersey(L,back)}));
    this.hip=add(new T.SphereGeometry(.165,22,14),shorts);this.neck=tube(.046,.042,skin);
    this.parts={};
    for(const s of'lr'){this.parts[s]={
      sl:tube(L.long?.056:.078,.078,shirt),up:tube(L.long?.056:.04,L.long?.062:.045,L.long?shirt:skin),fo:tube(L.long?.054:.031,L.long?.06:.04,L.long?shirt:skin),cu:tube(.036,.042,L.long?dark:skin),sh:ball(.078,shirt),el:ball(L.long?.06:.041,L.long?shirt:skin),hand:this.glove(L,s,hands,skin),
      sho:tube(.074,.09,shorts),th:tube(.068,.086,L.long||L.pants?shorts:skin),kn:ball(.066,L.long||L.pants?shorts:skin),ca:tube(.06,.066,L.long||L.pants?shorts:skin),so:L.pants?tube(.07,.068,shorts):tube(.045,.052,sock),foot:this.shoe(shoe,sole)}}
    this.head=this.skull(L,skin,hair,back);this.head.scale.setScalar(L.head);g.add(this.head);ink(g)}
  jersey(L,back){return paint(512,256,(g,w,h)=>{
    g.fillStyle=L.shirt;g.fillRect(0,0,w,h);g.strokeStyle=L.dark;g.lineCap='round';g.lineWidth=5;for(const x of[.31,.69,.08,.92]){g.beginPath();g.moveTo(w*x,h*.62);g.quadraticCurveTo(w*x+7,h*.76,w*x+(x<.5?16:-16),h*.88);g.stroke()}
    if(!back&&L.plain)return;g.fillStyle='#fff6e2';g.textAlign='center';g.font='700 32px "Baloo Bhaijaan 2",Tahoma';if(back)g.fillText(L.name,w/2,76);g.font='400 100px Lalezar,Tahoma';g.translate(w/2,back?176:160);g.scale(1.5,1);g.fillText(L.no||'1',0,0)})}
  glove(L,s,big,skin){
    const g=new T.Group(),m=big?mat(L.glove,{roughness:.6}):skin,k=big?1.35:.8,d=s=='l'?1:-1,put=(geo,x,y,z,rz=0,mm=m)=>{const o=new T.Mesh(geo,mm);o.position.set(x*k,y*k,z*k);o.rotation.z=rz;o.scale.multiplyScalar(k);o.castShadow=true;g.add(o);return o};
    const p=put(new T.SphereGeometry(.052,16,12),0,.045,0);p.scale.set(.95*k,1.1*k,.5*k);
    [-.033,-.011,.011,.033].forEach((x,i)=>put(new T.CapsuleGeometry(.0125,[.036,.05,.05,.036][i],4,8),x*1.15,.115+[0,.008,.008,0][i],0,-x*5));
    put(new T.CapsuleGeometry(.014,.034,4,8),d*.058,.06,0,-d*.8);if(big)put(new T.CylinderGeometry(.036,.036,.045,16),0,-.02,0,0,mat('#1d2a3a'));
    this.g.add(g);return g}
  shoe(m,sole){const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.06,18,12),m),b=new T.Mesh(new T.SphereGeometry(.062,18,8),sole);a.scale.set(.85,.8,1.75);b.scale.set(.88,.32,1.8);b.position.y=-.032;a.castShadow=true;g.add(a,b);this.g.add(g);return g}
  skull(L,skin,hair,back){
    const h=new T.Group(),f=back?1:-1,put=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;h.add(o);return o},B=new T.SphereGeometry(1,18,14);
    put(new T.SphereGeometry(.125,30,24),skin,0,0,0,1,1.04,.98);
    for(const d of[-1,1])put(B,skin,d*.124,-.022,0,.017,.03,.022);
    // hair covers the crown and the back of the head (+z when the back faces us)
    const cap=put(new T.SphereGeometry(.134,28,20,0,Math.PI*2,0,1.72),hair,0,.012,f*.012,1,1.06,1);cap.rotation.x=f*.6;
    if(!L.girl){                                         // loose curls
      for(let i=0;i<46;i++){const y=1-(i+.5)/33,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4+.4,x=Math.cos(a)*r,z=Math.sin(a)*r*f;if(y<-.4||(z*f<.1&&y<.5))continue;const k=.036+(i*7%5)*.004;const o=put(B,hair,x*.126,y*.138+.016,z*.13,k*1.15,k*.85,k);o.rotation.z=a}
      if(!back)for(const[x,y,q]of[[-.075,.083,.5],[-.03,.092,.2],[.02,.094,-.25],[.07,.084,-.55]])put(B,hair,x,y,.098,.034,.026,.026).rotation.z=q}
    else{
      this.tail=[];const purple=mat(L.shirt),X=back?0:.1,Y=.13,Z=back?f*.075:-.045;
      for(const d of[-1,1]){const b=put(new T.ConeGeometry(.034,.07,10),purple,X+d*.036,Y+.012,Z+(back?.03:.02));b.rotation.z=d*Math.PI/2;b.scale.z=.55}put(B,purple,X,Y+.012,Z+(back?.034:.024),.016,.018,.014);
      [[.055,.03],[.066,0],[.07,-.045],[.064,-.095],[.052,-.145],[.036,-.188],[.02,-.222]].forEach(([r,y],i)=>{const q=put(B,hair,X+(back?0:.045+Math.min(i,2)*.014),Y+y,back?f*(.115+Math.min(i,2)*.018):Z-.012,r*.92,r,r*.82);q.userData.x=q.position.x;this.tail.push(q)});
      if(!back){for(const[x,y,q,l]of[[-.085,.066,.75,.052],[-.047,.086,.45,.05],[.0,.096,-.1,.04],[.045,.088,-.45,.05],[.083,.068,-.75,.052]])put(B,hair,x,y,.088,.021,l,.021).rotation.z=-q;for(const d of[-1,1])put(B,hair,d*.118,-.05,.045,.013,.075,.016).rotation.z=d*.08}}
    if(!back){const m=new T.Mesh(new T.SphereGeometry(.1268,30,22,Math.PI/2-1,2,Math.PI/2-.85,1.75),new T.MeshBasicMaterial({map:face(L),transparent:true,depthWrite:false}));m.scale.set(1,1.04,.98);m.userData.plain=true;m.renderOrder=1;h.add(m)}
    return h}
  span(m,a,b,p=0,q=1){const A=a.clone().lerp(b,p),B=a.clone().lerp(b,q),d=B.clone().sub(A),l=d.length()||.001;m.position.copy(A).add(B).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UP,d.divideScalar(l))}
  // J: world positions of every joint
  set(J,dt=.016){
    const c=J.ls.clone().add(J.rs).multiplyScalar(.5),h=J.lh.clone().add(J.rh).multiplyScalar(.5),d=c.clone().sub(h),l=d.length()||.01,B=this.body;
    const top=c.clone().addScaledVector(d.normalize(),.045);B.position.copy(h);B.scale.set(1,l+.045,.8);
    const x=J.rs.clone().sub(J.ls);x.addScaledVector(d,-x.dot(d)).normalize();if(x.lengthSq()<.1)x.set(1,0,0);const z=x.clone().cross(d);
    B.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,d,z));this.hip.position.copy(h).addScaledVector(d,-.01);this.hip.quaternion.copy(B.quaternion);this.hip.scale.set(1,.62,.72);
    this.span(this.neck,top,J.head,-.05,.7);
    this.head.position.copy(J.head);this.head.position.y+=(this.L.head-1)*.12-.035;const tilt=J.head.clone().sub(top);this.head.rotation.z=-Math.atan2(tilt.x,Math.max(.05,tilt.y))*.6;
    if(this.tail){const v=(J.head.x-(this.px??J.head.x))/Math.max(dt,.008);this.px=J.head.x;this.sway+=(T.MathUtils.clamp(-v*.09,-.5,.5)-this.sway)*Math.min(1,dt*7);this.tail.forEach((q,i)=>{q.position.x=q.userData.x+Math.sin(this.sway)*i*.04})}
    const ft=this.back?-1:1;
    for(const s of'lr'){const p=this.parts[s],S=J[s+'s'],E=J[s+'e'],W=J[s+'w'],H=J[s+'h'],K=J[s+'k'],A=J[s+'a'];
      p.sh.position.copy(S);p.el.position.copy(E);this.span(p.sl,E,S,.45,1);this.span(p.up,E,S);this.span(p.fo,W,E,this.L.long?.12:0);this.span(p.cu,W,E,0,.16);
      p.hand.position.copy(W);const u=J[s+'i'].clone().sub(W);if(u.lengthSq()<1e-5)u.set(0,1,0);p.hand.quaternion.setFromUnitVectors(UP,u.normalize());
      this.span(p.sho,K,H,.42,1.04);this.span(p.th,K,H);p.kn.position.copy(K);this.span(p.ca,A,K);this.span(p.so,A,K,0,this.L.pants?.3:.55);
      p.foot.position.set(A.x,A.y-.035,A.z+ft*.045);p.foot.rotation.y=(s=='l'?-1:1)*ft*.18}}
}
export{V};
