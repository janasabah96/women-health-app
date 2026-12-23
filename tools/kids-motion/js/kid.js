// A 3D child whose joints can be placed anywhere, so it can copy the player's body.
import{T,mat,paint,ink,picture}from'./world.js';
const UP=new T.Vector3(0,1,0),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const SW=.36;                        // shoulder width in metres
export const LOOK={
  anas:{shirt:'#ee7a2c',dark:'#c65c17',shorts:'#36405f',hair:'#46322a',skin:'#efb27c',name:'أنس',glove:'#ffd45a',plain:true},
  jana:{shirt:'#9a72b8',dark:'#7a549a',shorts:'#36405f',hair:'#46322a',skin:'#f0b682',name:'جنى',glove:'#8fd6dc',long:true,girl:true,plain:true},
  rival:{shirt:'#4a86cf',dark:'#2f66ab',shorts:'#f3ead8',hair:'#33241f',skin:'#dc9c68',name:'',glove:'#dc9c68',no:'10'},
  keeper:{shirt:'#4f9f6b',dark:'#357a4e',shorts:'#36405f',hair:'#33241f',skin:'#dc9c68',name:'',glove:'#e8604f',no:'1',long:true},
  coach:{shirt:'#4aa7a3',dark:'#2f807e',shorts:'#36405f',hair:'#33241f',skin:'#e0a572',name:'',glove:'#e0a572',no:'★',long:true}};
for(const L of Object.values(LOOK))L.pants=true;
// The same two friends for ages 8 to 12: taller, and the head is smaller next to the body.
LOOK.anas2={...LOOK.anas,old:true};LOOK.jana2={...LOOK.jana,old:true};
// Over 12: the same two in their twenties. The head is the same card, smaller next to a longer body.
for(const n of['anas','jana'])LOOK[n+'3']={...LOOK[n],old:true,adult:true};
LOOK.foe1={shirt:'#4f8f86',dark:'#33695f',shorts:'#2c2a33',skin:'#e0a572',hair:'#33241f',glove:'#e0a572',long:true,girl:true,plain:true,pants:true,adult:true};
LOOK.foe2={...LOOK.foe1,shirt:'#5d7a45',dark:'#42592f'};LOOK.foe3={...LOOK.foe1,shirt:'#9c3f3a',dark:'#742b28'};
// Painted heads on heads.webp, 4 in a row: [seen from the front, seen from behind]
const HEAD={anas:[0,4],jana:[1,5],anas2:[2,6],jana2:[3,7],coach:[8,11],keeper:[9,11],rival:[10,11],anas3:[12,6],jana3:[13,7],foe1:[8,11],foe2:[15,11],foe3:[14,11]};
export const SHY=1.18,BIG=1.34,TALL=1.45;             // shoulder height, small and older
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
  constructor(scene,look,back=true,hands=look!='rival'&&look!='coach',line=.007){
    const L=LOOK[look],g=this.g=new T.Group();scene.add(g);this.back=back;this.L=L;
    const add=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o);return o};
    const skin=mat(L.skin,{roughness:.55}),shirt=mat(L.shirt,{roughness:.5}),shorts=L.plain?L.shorts=='#2c2a33'?mat(L.shorts):mat('#fff',{map:this.cloth(2,L)}):mat(L.shorts),sock=mat('#fff'),shoe=mat('#f3ead8'),sole=mat('#d9cdb8');
    const tube=(a,b,m)=>add(new T.CylinderGeometry(b,a,1,18),m),ball=(r,m)=>add(new T.SphereGeometry(r,18,14),m);
    const cloth=mat(L.shirt),dark=mat(L.dark),prof=[[0,-.09],[.2,-.085],[.207,-.06],[.192,.2],[.176,.5],[.182,.8],[.176,.91],[.125,.99],[.06,1.03],[.05,1.04]].map(p=>new T.Vector2(...p));
    this.body=add(new T.LatheGeometry(prof,32,Math.PI),mat('#fff',{map:this.jersey(L,back)}));
    this.hip=add(new T.SphereGeometry(.165,22,14),shorts);this.neck=tube(.046,.042,skin);
    this.parts={};
    for(const s of'lr'){this.parts[s]={
      sl:tube(L.long?.056:.078,.078,shirt),up:tube(L.long?.056:.04,L.long?.062:.045,L.long?shirt:skin),fo:tube(L.long?.054:.031,L.long?.06:.04,L.long?shirt:skin),cu:tube(.036,.042,L.long?dark:skin),sh:ball(.078,shirt),el:ball(L.long?.06:.041,L.long?shirt:skin),hand:this.glove(L,s,hands,skin),
      sho:tube(.074,.09,shorts),th:tube(.068,.086,L.long||L.pants?shorts:skin),kn:ball(.066,L.long||L.pants?shorts:skin),ca:tube(.06,.066,L.long||L.pants?shorts:skin),so:L.pants?tube(.07,.068,shorts):tube(.045,.052,sock),foot:this.shoe(shoe,sole)}}
    ink(g,line);this.head=this.face(HEAD[look][back?1:0]);if(L.adult)this.head.scale.setScalar(.88);g.add(this.head)}
  // cloth with its painted folds: 0 orange, 1 purple, 2 navy trousers
  cloth(n,L){const t=paint(256,256,g=>{g.fillStyle=[L.shirt,L.shirt,L.shorts][n];g.fillRect(0,0,256,256)});picture('cloth.webp',p=>{const g=t.image.getContext('2d');g.drawImage(p,n*256,0,256,256,0,0,256,256);t.needsUpdate=true});return t}
  jersey(L,back){if(L.plain&&L.shorts!='#2c2a33')return this.cloth(L.girl?1:0,L);if(L.plain)return paint(256,256,(g,w,h)=>{g.fillStyle=L.shirt;g.fillRect(0,0,w,h);g.strokeStyle=L.dark;g.lineCap='round';g.lineWidth=5;for(const x of[.3,.7]){g.beginPath();g.moveTo(w*x,h*.55);g.quadraticCurveTo(w*x+8,h*.7,w*.5,h*.86);g.stroke()}g.lineWidth=14;g.beginPath();g.moveTo(0,h*.9);g.lineTo(w,h*.9);g.stroke()});return paint(512,256,(g,w,h)=>{
    g.fillStyle=L.shirt;g.fillRect(0,0,w,h);g.strokeStyle=L.dark;g.lineCap='round';g.lineWidth=5;for(const x of[.31,.69,.08,.92]){g.beginPath();g.moveTo(w*x,h*.62);g.quadraticCurveTo(w*x+7,h*.76,w*x+(x<.5?16:-16),h*.88);g.stroke()}
    g.fillStyle='#fff6e2';g.textAlign='center';g.font='400 100px Lalezar,Tahoma';g.translate(w/2,back?176:160);g.scale(1.5,1);g.fillText(L.no||'1',0,0)})}
  glove(L,s,big,skin){
    const g=new T.Group(),m=big?mat(L.glove,{roughness:.6}):skin,k=big?1.35:.8,d=s=='l'?1:-1,put=(geo,x,y,z,rz=0,mm=m)=>{const o=new T.Mesh(geo,mm);o.position.set(x*k,y*k,z*k);o.rotation.z=rz;o.scale.multiplyScalar(k);o.castShadow=true;g.add(o);return o};
    const p=put(new T.SphereGeometry(.052,16,12),0,.045,0);p.scale.set(.95*k,1.1*k,.5*k);
    [-.033,-.011,.011,.033].forEach((x,i)=>put(new T.CapsuleGeometry(.0125,[.036,.05,.05,.036][i],4,8),x*1.15,.115+[0,.008,.008,0][i],0,-x*5));
    put(new T.CapsuleGeometry(.014,.034,4,8),d*.058,.06,0,-d*.8);if(big)put(new T.CylinderGeometry(.036,.036,.045,16),0,-.02,0,0,mat('#1d2a3a'));
    this.g.add(g);return g}
  shoe(m,sole){const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.06,18,12),m),b=new T.Mesh(new T.SphereGeometry(.062,18,8),sole);a.scale.set(.85,.8,1.75);b.scale.set(.88,.32,1.8);b.position.y=-.032;a.castShadow=true;g.add(a,b);this.g.add(g);return g}
  // The head is the drawing itself, on a flat card that stays upright.
  face(n){
    const t=picture(n>11?'heads3.webp':'heads.webp'),h=new T.Group();t.repeat.set(1/4,n>11?1:1/3);t.offset.set(n%4/4,n>11?0:1-(1+(n/4|0))/3);const m=this.skinned=new T.MeshBasicMaterial({map:t,alphaTest:.45,alphaToCoverage:true,side:T.DoubleSide,toneMapped:false,fog:false});
    const o=new T.Mesh(new T.PlaneGeometry(.66,.66),m);o.position.set(0,.66*(250/320-.5),.075);o.castShadow=true;o.userData.plain=true;h.add(o);return h}
  tone(c){this.skinned.color.copy(c)}
  span(m,a,b,p=0,q=1){const A=a.clone().lerp(b,p),B=a.clone().lerp(b,q),d=B.clone().sub(A),l=d.length()||.001;m.position.copy(A).add(B).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UP,d.divideScalar(l))}
  // J: world positions of every joint
  set(J,dt=.016){
    const c=J.ls.clone().add(J.rs).multiplyScalar(.5),h=J.lh.clone().add(J.rh).multiplyScalar(.5),d=c.clone().sub(h),l=d.length()||.01,B=this.body;
    const top=c.clone().addScaledVector(d.normalize(),.045);B.position.copy(h);B.scale.set(1,l+.045,.8);
    const x=J.rs.clone().sub(J.ls);x.addScaledVector(d,-x.dot(d)).normalize();if(x.lengthSq()<.1)x.set(1,0,0);const z=x.clone().cross(d);
    B.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,d,z));this.hip.position.copy(h).addScaledVector(d,-.01);this.hip.quaternion.copy(B.quaternion);this.hip.scale.set(1,.62,.72);
    this.span(this.neck,top,J.head,-.05,.7);
    const tilt=J.head.clone().sub(top),r=-Math.atan2(tilt.x,Math.max(.05,tilt.y))*.6;this.head.rotation.z=r;this.head.position.copy(J.head);this.head.position.x+=Math.sin(-r)*-.18;this.head.position.y-=.175;
    const ft=this.back?-1:1;
    for(const s of'lr'){const p=this.parts[s],S=J[s+'s'],E=J[s+'e'],W=J[s+'w'],H=J[s+'h'],K=J[s+'k'],A=J[s+'a'];
      p.sh.position.copy(S);p.el.position.copy(E);this.span(p.sl,E,S,.45,1);this.span(p.up,E,S);this.span(p.fo,W,E,this.L.long?.12:0);this.span(p.cu,W,E,0,.16);
      p.hand.position.copy(W);const u=J[s+'i'].clone().sub(W);if(u.lengthSq()<1e-5)u.set(0,1,0);p.hand.quaternion.setFromUnitVectors(UP,u.normalize());
      this.span(p.sho,K,H,.42,1.04);this.span(p.th,K,H);p.kn.position.copy(K);this.span(p.ca,A,K);this.span(p.so,A,K,0,this.L.pants?.3:.55);
      p.foot.position.set(A.x,A.y-.035,A.z+ft*.045);p.foot.rotation.y=(s=='l'?-1:1)*ft*.18}}
}
// The friend on the flat stage of the basket and sword games. S: units per metre. floor: where the feet are. back: how far behind the play.
export class Friend{
  constructor(scene,who,S,floor=-4.75,far=1.6){this.old=/[23]$/.test(who);this.shy=this.old?BIG:SHY;this.k=(16.4+far)/16.4;this.S=S;this.floor=floor;this.kid=new Kid(scene,who,false,false,.032);const g=this.kid.g;g.scale.setScalar(S*this.k);g.position.z=-far;this.x=0;this.up=0;this.ph=0;this.go=0}
  // stage units to the friend's own metres
  at(x,y,z=.12){const q=1-z*this.S/16.4;return V(x/this.S*q,y/this.S*q,z)}
  // x: where to stand, up: jump height (both stage units), l and r: where the hands are, or null
  pose(dt,x,up,l,r){
    const o=this.x;this.x=x;this.up=Math.max(0,up);const sp=dt?Math.min(1,Math.abs(x-o)/dt/5):0;this.go+=(sp-this.go)*Math.min(1,dt*9);this.ph+=dt*(3+this.go*11);
    const F=this.floor/this.S,j=this.up/this.S,X=x/this.S,w=Math.sin(this.ph)*this.go,b=Math.sin(this.ph*(this.go>.2?2:1))*.012,sq=this.go*.03,y=F+this.shy+j+b-sq,P=(a,q,c=0)=>V(X+a,q,c),h=y-this.shy*.425;
    const arm=(d,H)=>{const s=P(d*.17,y);if(!H){const e=P(d*.3,y-.2,.02),q=P(d*.19,h+.06,.12);return[s,e,q,P(d*.12,h+.02,.14)]}const e=s.clone().lerp(H,.5),n=H.clone().sub(s),len=n.length(),bend=Math.sqrt(Math.max(0,.30*.30-len*len/4));e.x+=d*bend*.75;e.y-=bend*.65;const q=H.clone().add(n.divideScalar(len||1).multiplyScalar(.1));if(this.grip)q.copy(H).add(V(-d*.08,-.05,-.03));return[s,e,H,q]};
    const L=arm(-1,l),R=arm(1,r),leg=d=>{const q=Math.max(0,d*w),t=Math.min(1,j*3);return[P(d*.1,h),P(d*(.13+t*.05),mix2(F+.085+j,h,.5)+q*.05,.05+q*.12+t*.08),P(d*(.13+t*.03),F+.085+j*(1-.12)+q*.13+t*.05,-t*.1)]},A=leg(-1),B=leg(1);
    this.kid.set({head:P(b*.8+(this.x-o)*.0,y+.25,.02),ls:L[0],le:L[1],lw:L[2],li:L[3],rs:R[0],re:R[1],rw:R[2],ri:R[3],lh:A[0],lk:A[1],la:A[2],rh:B[0],rk:B[1],ra:B[2]},dt)}
}
const mix2=(a,b,t)=>a+(b-a)*t;
export{V};
