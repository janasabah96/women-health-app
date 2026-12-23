// A 3D child whose joints can be placed anywhere, so it can copy the player's body.
import{T,mat,paint,ink,picture,clamp}from'./world.js';
const UP=new T.Vector3(0,1,0),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const SW=.36;                        // shoulder width in metres
export const LOOK={
  anas:{shirt:'#ee7a2c',dark:'#c65c17',shorts:'#36405f',hair:'#46322a',skin:'#efb27c',name:'أنس',glove:'#ffd45a',plain:true},
  jana:{shirt:'#d7c2f6',dark:'#a585d2',shorts:'#ebe0f5',dress:true,shoe:'#fbf8f5',hair:'#46322a',skin:'#f0b682',name:'جنى',glove:'#8fd6dc',long:true,girl:true,plain:true},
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
const CHIN=[152,151,160,164,160,161,160,163,159,160,160,161,162,162,161,160];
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
    const skin=mat(L.skin,{roughness:.55}),shirt=mat(L.shirt,{roughness:.5}),shorts=L.plain?L.shorts=='#2c2a33'||L.dress?mat(L.shorts):mat('#fff',{map:this.cloth(2,L)}):mat(L.shorts),sock=mat('#fff'),shoe=mat(L.shoe||'#f3ead8'),sole=mat('#d9cdb8');
    const tube=(a,b,m)=>add(new T.CylinderGeometry(b,a,1,18),m),ball=(r,m)=>add(new T.SphereGeometry(r,18,14),m);
    const cloth=mat(L.shirt),dark=mat(L.dark),prof=(L.dress?[[0,.02],[.14,.03],[.143,.2],[.138,.34],[.152,.55],[.168,.74],[.163,.84],[.142,.91],[.1,.965],[.06,1.01],[.048,1.03]]:[[0,-.09],[.2,-.085],[.205,-.06],[.187,.2],[.17,.45],[.176,.7],[.17,.83],[.148,.905],[.105,.965],[.062,1.01],[.05,1.03]]).map(p=>new T.Vector2(...p));
    this.body=add(new T.LatheGeometry(prof,32,Math.PI),mat('#fff',{map:this.jersey(L,back)}));
    const under=L.dress?mat('#c3a9e4'):shorts;this.hip=add(new T.SphereGeometry(.165,22,14),under);this.neck=tube(.046,.042,skin);
    this.parts={};
    {const o=new T.Mesh(new T.LatheGeometry([[.125,.938],[.117,.957],[.1,.976],[.088,.985]].map(q=>new T.Vector2(...q)),32,Math.PI),dark);this.body.add(o)}
    if(L.dress)this.gown(L);
    // sleeves and shoulders are slim, so relaxed arms hang from the shoulder instead of standing next to the neck
    const lg=L.long,dr=L.dress,sl=lg?dr?.046:.054:.066,le=dr?.86:1;
    for(const s of'lr'){this.parts[s]={
      sl:tube(lg?sl:.072,dr?.058:sl+.002,shirt),up:tube(lg?sl*.94:.037,lg?sl:.044,lg?shirt:skin),fo:tube(lg?dr?.056:.048:.028,lg?sl*.94:.037,lg?shirt:skin),cu:tube(dr?.04:.034,dr?.043:.039,dr?mat('#bca2e2'):lg?dark:skin),sh:ball(dr?.06:sl+.002,shirt),el:ball(lg?sl*.95:.037,lg?shirt:skin),hand:this.glove(L,s,hands,skin),
      sho:tube(.074*le,.088*le,under),th:tube(.062*le,.086*le,shorts),kn:ball(.061*le,shorts),ca:tube((dr?.046:.055),.061*le,shorts),so:tube(dr?.048:.064,dr?.05:.061,shorts),foot:this.shoe(shoe,sole)}}
    ink(g,line);this.head=this.face(HEAD[look][back?1:0]);if(L.adult)this.head.scale.setScalar(1.06);g.add(this.head)}
  // cloth with its painted folds: 0 orange, 1 purple, 2 navy trousers
  cloth(n,L){const t=paint(256,256,g=>{g.fillStyle=[L.shirt,L.shirt,L.shorts][n];g.fillRect(0,0,256,256)});picture('cloth.webp',p=>{const g=t.image.getContext('2d');g.drawImage(p,n*256,0,256,256,0,0,256,256);t.needsUpdate=true});return t}
  // a girl's dress: soft lilac that turns to pink, gathered at the waist, a light skirt in three tiers with a few sparkles
  bodice(L){return paint(512,512,(g,W,H)=>{g.fillStyle=L.shirt;g.fillRect(0,0,W,H);const q=g.createLinearGradient(0,0,W,0);for(const[a,c]of[[0,'rgba(140,108,192,.22)'],[.3,'rgba(255,255,255,0)'],[.44,'rgba(255,255,255,.2)'],[.6,'rgba(255,255,255,0)'],[.72,'rgba(140,108,192,.3)'],[1,'rgba(140,108,192,.22)']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,W,H);
      g.strokeStyle='rgba(98,66,138,.6)';g.lineWidth=2;g.lineCap='round';for(let i=0;i<26;i++){const x=(i+.5)*W/26;g.beginPath();g.moveTo(x,H*.71);g.lineTo(x+(i%3-1)*2,H*(.66-.02*(i*7%3)));g.stroke()}})}
  skirtCloth(L){const t=paint(2048,768,g=>{const W=2048,H=768,E=[0,.36,.68,1],C=['#cdb6ee','#dcbfe8','#f3cade','#f7cfdd'];
      for(let k=2;k>=0;k--){const y0=H*E[k],y1=H*E[k+1],n=[18,22,26][k],w=W/n,q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,C[k]);q.addColorStop(1,C[k+1]);
        g.save();g.beginPath();g.moveTo(0,y0-(k?20:0));g.lineTo(W,y0-(k?20:0));for(let x=W;x>=0;x-=8)g.lineTo(x,y1-(k<2?9:0)+(k<2?9*Math.sin(x/w*6.2832):0));g.closePath();g.fillStyle=q;g.fill();if(k<2){g.strokeStyle='#5a3c5c';g.lineWidth=7;g.stroke()}g.clip();
        for(let i=0;i<n;i++){const x=i*w,z=g.createLinearGradient(x,0,x+w,0);z.addColorStop(0,'rgba(140,100,180,.05)');z.addColorStop(.62,'rgba(140,100,180,.32)');z.addColorStop(.8,'rgba(140,100,180,.05)');z.addColorStop(1,'rgba(255,255,255,.18)');g.fillStyle=z;g.fillRect(x,y0-20,w,y1-y0+40);g.strokeStyle='rgba(98,62,122,.55)';g.lineWidth=3;if(i%2==0){g.beginPath();g.moveTo(x+w*.7,y0+(y1-y0)*.4);g.lineTo(x+w*.72,y1-24);g.stroke()}}
        const s=g.createLinearGradient(0,y0,0,y0+46);s.addColorStop(0,k?'rgba(110,72,150,.42)':'rgba(110,72,150,.2)');s.addColorStop(1,'rgba(110,72,150,0)');g.fillStyle=s;g.fillRect(0,y0,W,46);
        if(k){g.fillStyle='rgba(255,252,254,.95)';for(let i=0;i<[0,26,44][k];i++){const x=(i*397+k*91)%W,y=y0+60+(i*83)%(y1-y0-96),r=4+i%3*2;g.beginPath();for(let a=0;a<8;a++){const d=a%2?r*.38:r*1.5;g.lineTo(x+Math.cos(a*.7854)*d,y+Math.sin(a*.7854)*d)}g.fill()}}g.restore()}});t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t}
  gown(L){
    const band=mat(L.dark),o=new T.Mesh(new T.LatheGeometry([[.142,.2],[.149,.21],[.148,.262],[.139,.272]].map(q=>new T.Vector2(...q)),32,Math.PI),band);o.castShadow=true;this.body.add(o);
    const t=this.skirtCloth(L);const n=this.SG=54,m=this.SR=9,G=new T.BufferGeometry(),uv=[],ix=[];for(let i=0;i<=m;i++)for(let j=0;j<=n;j++)uv.push(j/n,1-i/m);for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1)}
    G.setAttribute('position',new T.BufferAttribute(new Float32Array((m+1)*(n+1)*3),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array((m+1)*(n+1)*3),3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix);
    const q=this.skirt=new T.Mesh(G,mat('#fff',{map:t,side:T.DoubleSide}));q.castShadow=true;q.frustumCulled=false;this.g.add(q)}
  // The skirt hangs from the waist and goes round both thighs, wherever they are.
  drape(J,h,x,y,z,k){
    const n=this.SG,m=this.SR,P=this.skirt.geometry.attributes.position,N=this.skirt.geometry.attributes.normal,top=h.clone().addScaledVector(y,.13*k),leg=(s,f)=>J[s+'h'].clone().lerp(J[s+'k'],f),a=V(),v=V(),u=V(),up={},low={};
    // cloth lies on top of a lifted thigh
    for(const s of'lr'){const e=J[s+'k'].clone().sub(J[s+'h']);low[s]=e;up[s]=.12*k*(1-Math.min(1,Math.abs(e.y)/(e.length()||1)))}
    const out=(o,e,rad)=>{const q=clamp(a.copy(v).sub(o).dot(e)/(e.lengthSq()||1),0,1);a.copy(v).sub(o).addScaledVector(e,-q);const n=a.length();if(n<rad){if(n<.01)a.copy(y);a.y=Math.abs(a.y)*.5+a.y*.5;a.normalize();v.copy(o).addScaledVector(e,q).addScaledVector(a,rad)}},none=V();
    const E=low.l.clone().add(low.r).multiplyScalar(.5);E.y=0;const el=Math.min(1,E.length()/(.24*k));if(el>.01)E.normalize();const c0=V(),H0=h.clone();
    const sway=this.sway??={p:h.clone(),v:V()};a.copy(h).sub(sway.p);sway.p.copy(h);if(a.length()>.4)a.set(0,0,0);sway.v.multiplyScalar(.82).addScaledVector(a,-.9);if(sway.v.length()>.1)sway.v.setLength(.1);
    for(let i=0;i<=m;i++){const t=i/m,f=Math.max(0,t*1.16-.16),l=leg('l',f),r=leg('r',f),c=l.clone().add(r).multiplyScalar(.5),hang=h.y+.13*k-t*.54*k,R=(.142+.105*Math.min(1,t*1.9)**.8*(1-t*.25)+t*.05)*k;if(t<.16)c.lerp(top,1-t/.16);
      for(let j=0;j<=n;j++){const o=j/n*Math.PI*2+Math.PI,sx=Math.sin(o),cz=Math.cos(o),fold=1+Math.cos(o*9)*.05*t+(i==3||i==6?.05:0)+(i==m?.045+Math.cos(o*18)*.02:0);u.copy(x).multiplyScalar(sx).addScaledVector(z,cz*.86);u.y=0;const bk=el*clamp(.45-u.dot(E)*1.3,0,1);c0.copy(c).lerp(H0,bk);
        const w=1/(1+Math.exp(-sx*4)),ly=(r.y+up.r*Math.min(1,f*4))*w+(l.y+up.l*Math.min(1,f*4))*(1-w),reach=Math.max(0,l.x*u.x+l.z*u.z-c0.x*u.x-c0.z*u.z,r.x*u.x+r.z*u.z-c0.x*u.x-c0.z*u.z);
        v.copy(c0).addScaledVector(u,(Math.max(R,reach+.095*k)*fold));if(t<.16)v.addScaledVector(y,0);v.y=t<.16?c.y+0:Math.max(ly+cz*.02,Math.min(J.la.y,J.ra.y))*.75+Math.min(ly,hang)*.25;if(t>=.16)v.y+=(Math.max(hang+.04*k,Math.min(J.la.y,J.ra.y)+.03)-v.y)*bk;if(i==0){v.copy(top).addScaledVector(x,sx*.142*k).addScaledVector(z,cz*.142*.8*k)}if(i){out(h,none,.158*k);out(J.lh,low.l,.102*k);out(J.rh,low.r,.102*k)}v.addScaledVector(sway.v,t*t);P.setXYZ(i*(n+1)+j,v.x,v.y,v.z)}}
    P.needsUpdate=true;this.skirt.geometry.computeVertexNormals();for(let i=0;i<=m;i++){const p=i*(n+1),q=p+n;a.set(N.getX(p)+N.getX(q),N.getY(p)+N.getY(q),N.getZ(p)+N.getZ(q)).normalize();N.setXYZ(p,a.x,a.y,a.z);N.setXYZ(q,a.x,a.y,a.z)}N.needsUpdate=true}
  jersey(L,back){if(L.dress)return this.bodice(L);if(L.plain&&L.shorts!='#2c2a33')return this.cloth(L.girl?1:0,L);if(L.plain)return paint(256,256,(g,w,h)=>{g.fillStyle=L.shirt;g.fillRect(0,0,w,h);g.strokeStyle=L.dark;g.lineCap='round';g.lineWidth=5;for(const x of[.3,.7]){g.beginPath();g.moveTo(w*x,h*.55);g.quadraticCurveTo(w*x+8,h*.7,w*.5,h*.86);g.stroke()}g.lineWidth=14;g.beginPath();g.moveTo(0,h*.9);g.lineTo(w,h*.9);g.stroke()});return paint(512,256,(g,w,h)=>{
    g.fillStyle=L.shirt;g.fillRect(0,0,w,h);g.strokeStyle=L.dark;g.lineCap='round';g.lineWidth=5;for(const x of[.31,.69,.08,.92]){g.beginPath();g.moveTo(w*x,h*.62);g.quadraticCurveTo(w*x+7,h*.76,w*x+(x<.5?16:-16),h*.88);g.stroke()}
    g.fillStyle='#fff6e2';g.textAlign='center';g.font='400 100px Lalezar,Tahoma';g.translate(w/2,back?176:160);g.scale(1.5,1);g.fillText(L.no||'1',0,0)})}
  glove(L,s,big,skin){
    const g=new T.Group(),m=big?mat(L.glove,{roughness:.6}):skin,k=big?1.35:.8,d=s=='l'?1:-1,put=(geo,x,y,z,rz=0,mm=m)=>{const o=new T.Mesh(geo,mm);o.position.set(x*k,y*k,z*k);o.rotation.z=rz;o.scale.multiplyScalar(k);o.castShadow=true;g.add(o);return o};
    const p=put(new T.SphereGeometry(.052,16,12),0,.045,0);p.scale.set(.95*k,1.1*k,.5*k);
    if(!big){[-.03,-.0105,.0105,.03].forEach((x,i)=>{const o=put(new T.CapsuleGeometry(.0128,[.026,.036,.034,.024][i],4,8),x,.096,.012);o.rotation.x=.42});put(new T.CapsuleGeometry(.0135,.03,4,8),d*.047,.062,.02,-d*.42);this.g.add(g);return g}
    [-.033,-.011,.011,.033].forEach((x,i)=>put(new T.CapsuleGeometry(.0125,[.036,.05,.05,.036][i],4,8),x*1.15,.115+[0,.008,.008,0][i],0,-x*5));
    put(new T.CapsuleGeometry(.014,.034,4,8),d*.058,.06,0,-d*.8);if(big)put(new T.CylinderGeometry(.036,.036,.045,16),0,-.02,0,0,mat('#1d2a3a'));
    this.g.add(g);return g}
  shoe(m,sole){const g=new T.Group(),a=new T.Mesh(new T.SphereGeometry(.06,18,12),m),b=new T.Mesh(new T.SphereGeometry(.062,18,8),sole);a.scale.set(.85,.8,1.75);b.scale.set(.88,.32,1.8);b.position.y=-.032;a.castShadow=true;g.add(a,b);this.g.add(g);return g}
  // The head is the drawing itself, on a flat card that stays upright.
  face(n){
    const t=picture(n>11?'heads3.webp':'heads.webp'),h=new T.Group();t.repeat.set(1/4,n>11?1:1/3);t.offset.set(n%4/4,n>11?0:1-(1+(n/4|0))/3);const m=this.skinned=new T.MeshBasicMaterial({map:t,alphaTest:.45,alphaToCoverage:true,side:T.DoubleSide,toneMapped:false,fog:false});
    const o=new T.Mesh(new T.PlaneGeometry(.66,.66),m);o.position.set((160-CHIN[n])/320*.66,.66*(250/320-.5),.112);o.castShadow=true;o.userData.plain=true;h.add(o);return h}
  tone(c){this.skinned.color.copy(c)}
  span(m,a,b,p=0,q=1){const A=a.clone().lerp(b,p),B=a.clone().lerp(b,q),d=B.clone().sub(A),l=d.length()||.001;m.position.copy(A).add(B).multiplyScalar(.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(UP,d.divideScalar(l))}
  // J: world positions of every joint
  set(J,dt=.016){
    const c=J.ls.clone().add(J.rs).multiplyScalar(.5),h=J.lh.clone().add(J.rh).multiplyScalar(.5),d=c.clone().sub(h),l=d.length()||.01,B=this.body;
    const top=c.clone().addScaledVector(d.normalize(),.045);B.position.copy(h);B.scale.set(1,l+.045,.8);
    const x=J.rs.clone().sub(J.ls);x.addScaledVector(d,-x.dot(d)).normalize();if(x.lengthSq()<.1)x.set(1,0,0);const z=x.clone().cross(d);
    B.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,d,z));this.hip.position.copy(h).addScaledVector(d,-.01);this.hip.quaternion.copy(B.quaternion);this.hip.scale.set(1,.62,.72);if(this.skirt)this.hip.scale.multiplyScalar(.86);
    const tilt=J.head.clone().sub(top),r=-Math.atan2(tilt.x,Math.max(.05,tilt.y))*.6,nl=(this.L.adult?.06:this.L.old?.05:.036)*clamp(l/.5,.7,1.15);this.head.rotation.z=r;tilt.normalize();
    this.head.position.copy(top).addScaledVector(d,-.012);this.head.position.x+=Math.sin(-r)*nl;this.head.position.y+=Math.max(.3,Math.cos(r)*Math.max(.3,tilt.y))*nl;this.head.position.z+=clamp(tilt.z,-.7,.7)*.09;
    this.span(this.neck,top.clone().addScaledVector(d,-.05),this.head.position,0,1);
    const ft=this.back?-1:1,k=clamp(l/.52,.6,1.1),tm=this.tm=(this.tm||Math.random()*9)+dt,br=Math.sin(tm*1.9);B.scale.x=1+br*.008;B.scale.z=.8+br*.014;this.head.position.y+=br*.003;
    if(this.skirt)this.drape(J,h,x,d,z,k);
    for(const s of'lr'){const p=this.parts[s],S=J[s+'s'].clone(),q0=J[s+'e'].clone().sub(S).normalize().dot(d),lift=clamp(q0*.8+.35,0,1);S.addScaledVector(d,-(.062-.05*lift)*k).addScaledVector(x,(s=='l'?1:-1)*(this.L.dress?.04:.026)*k);const E=J[s+'e'].clone().addScaledVector(S,.45).addScaledVector(J[s+'s'],-.45),W=J[s+'w'],H=J[s+'h'],K=J[s+'k'],A=J[s+'a'];
      p.sh.position.copy(S);p.el.position.copy(E);this.span(p.sl,E,S,.45,1);this.span(p.up,E,S);this.span(p.fo,W,E,this.L.long?.1:0);this.span(p.cu,W,E,0,.13);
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
