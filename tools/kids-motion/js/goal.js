import{T,renderer,fitView,sun,paint,mat,skyTexture,grassTexture,footballTexture,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V,SW,SHY as LOW,BIG}from'./kid.js';
import{sfx}from'./sound.js';
const LEVEL={easy:{fly:1.75,reach:.27,wide:.74,gap:.8,away:.78},hard:{fly:1.05,reach:.17,wide:.86,gap:.5,away:.9}};
const SPOT=-7,R=.12;let SHY=LOW;
const PRAISE=['صدّة قوية!','بطل!','عاشت إيدك!','ما تعبر منك!'],GIRL=['صدّة قوية!','بطلة!','عاشت إيدج!','ما تعبر منج!'];

// Posts and a net that gives way where the ball hits. back: 1 when the net is on our side, -1 when it is on the far side.
export class Net{
  constructor(scene,g,h,z,back){this.g=g;this.h=h;this.back=back;this.hits=[];const G=this.o=new T.Group();G.position.z=z;scene.add(G);
    const post=(a,b)=>{const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(.06,.06,d.length(),16),mat('#fff',{roughness:.3}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;G.add(m)};
    post(V(-g,0,0),V(-g,h+.05,0));post(V(g,0,0),V(g,h+.05,0));post(V(-g-.05,h,0),V(g+.05,h,0));
    const X=this.X=Math.round(g*2/.15),Y=this.Y=Math.round(h/.15),idx=[];for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const k=j*(X+1)+i;if(i<X)idx.push(k,k+1);if(j<Y)idx.push(k,k+X+1)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array((X+1)*(Y+1)*3),3));geo.setIndex(idx);const m=new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.5});this.n=new T.LineSegments(geo,m);this.n.frustumCulled=false;G.add(this.n);
    const e=[];for(const x of[-g,g])for(let i=0;i<=14;i++){const y=h*i/14;e.push(x,y,0,x,y,back*(1.2-.4*y/h))}for(let i=0;i<=X;i++){const x=mix(-g,g,i/X);e.push(x,h,0,x,h,back*.8)}
    const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(e,3));G.add(new T.LineSegments(s,m));this.step(0)}
  depth(y){return 1.2-.4*y/this.h}
  hit(x,y){this.hits.push({x,y,t:0})}
  step(dt){const p=this.n.geometry.attributes.position;let k=0;for(const r of this.hits)r.t+=dt;this.hits=this.hits.filter(r=>r.t<2);
    for(let j=0;j<=this.Y;j++)for(let i=0;i<=this.X;i++,k++){const x=mix(-this.g,this.g,i/this.X),y=this.h*j/this.Y;let z=this.depth(y);for(const r of this.hits){const d=Math.hypot(x-r.x,y-r.y);z+=Math.exp(-d*d*2.6)*.6*Math.exp(-r.t*3)*(r.t<.09?r.t/.09:Math.cos((r.t-.09)*13))}p.setXYZ(k,x,y,z*this.back)}p.needsUpdate=true}
}
export class GoalGame{
  constructor(level,who){
    SHY=level=='hard'?BIG:LOW;
    this.L=LEVEL[level];this.girl=who=='jana';this.total=12;this.shot=0;this.score=0;this.saves=0;this.state='wait';this.t=0;this.clock=0;this.shake=0;this.ripple=[];
    const s=this.scene=new T.Scene();s.background=skyTexture();s.fog=new T.Fog('#cfeafa',22,60);this.cam=new T.PerspectiveCamera(46,1.6,.1,90);
    sun(s,-6,11,5,7).target.position.set(0,0,-3);
    const grass=grassTexture(true);grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(14,14);
    const f=new T.Mesh(new T.PlaneGeometry(70,70),mat('#fff',{map:grass,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.z=-20;f.receiveShadow=true;s.add(f);
    const line=(w,d,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.position.set(x,.006,z);s.add(m)};
    line(30,.09,0,0);line(12,.09,0,-10);line(.09,10,-6,-5);line(.09,10,6,-5);line(7,.09,0,-3.2);line(.09,3.2,-3.5,-1.6);line(.09,3.2,3.5,-1.6);
    const spot=new T.Mesh(new T.CircleGeometry(.11,20),new T.MeshBasicMaterial({color:'#fff'}));spot.rotation.x=-Math.PI/2;spot.position.set(0,.007,SPOT);s.add(spot);
    this.stands(s);
    this.ball=new T.Mesh(new T.SphereGeometry(R,28,20),mat('#fff',{map:footballTexture(),roughness:.35}));this.ball.castShadow=true;s.add(this.ball);this.v=V();
    this.gold=mat('#ffc414',{metalness:.75,roughness:.25,map:this.ball.material.map});this.plain=this.ball.material;
    this.ring=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,depthTest:false,side:T.DoubleSide}));this.dot=new T.Mesh(new T.CircleGeometry(.17,32),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.28,depthTest:false}));s.add(this.ring,this.dot);
    this.keeper=new Kid(s,who+(level=='hard'?'2':''));this.rival=new Kid(s,'rival',false);this.sparks=new Sparks(s);this.reset()}
  stands(s){
    const tex=paint(2048,512,(g,w,h)=>{g.fillStyle='#24456e';g.fillRect(0,0,w,h);const C=['#e8433f','#ffd02e','#fff','#3da5ff','#ff9f43','#5fd08a','#7a35d8'],K=['#e0aa82','#c98a5c','#f0c4a0','#8d5a3a'];
      for(let r=0;r<17;r++){const y=26+r*28;g.fillStyle=r%2?'#1d3a5f':'#2b5180';g.fillRect(0,y+8,w,22);for(let x=(r%2)*9;x<w;x+=19){if(Math.random()<.06)continue;const X=x+rnd(-2,2),Y=y+rnd(-3,2);g.fillStyle=C[Math.random()*7|0];g.beginPath();g.roundRect(X-7,Y+3,14,18,6);g.fill();if(Math.random()<.22){g.lineWidth=3.5;g.strokeStyle=g.fillStyle;g.beginPath();g.moveTo(X-5,Y+6);g.lineTo(X-9,Y-8);g.moveTo(X+5,Y+6);g.lineTo(X+9,Y-8);g.stroke()}g.fillStyle=K[Math.random()*4|0];g.beginPath();g.arc(X,Y,5.4,0,7);g.fill();g.fillStyle='#2a1a12';g.beginPath();g.arc(X,Y-1.6,5.4,3.3,6.1);g.fill()}}});
    tex.wrapS=T.RepeatWrapping;tex.repeat.set(3,1);
    this.crowd=new T.Mesh(new T.CylinderGeometry(33,24,8.5,48,1,true,Math.PI*.62,Math.PI*.76),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.9}));this.crowd.position.set(0,5.2,0);s.add(this.crowd);
    const ad=paint(2048,64,(g,w,h)=>{const C=['#ffd02e','#ff5a4e','#1f7aff','#18a957'];for(let i=0;i<8;i++){g.fillStyle=C[i%4];g.fillRect(i*w/8,0,w/8,h);g.fillStyle=i%4?'#fff':'#1d2a3a';g.font='400 42px Lalezar,Tahoma';g.textAlign='center';g.fillText('يلا نتحرك',(i+.5)*w/8,46)}});ad.wrapS=T.RepeatWrapping;ad.repeat.x=-2;ad.offset.x=1;
    const b=new T.Mesh(new T.CylinderGeometry(23.5,23.5,1,48,1,true,Math.PI*.62,Math.PI*.76),new T.MeshBasicMaterial({map:ad,side:T.BackSide}));b.position.y=.5;s.add(b);
    const roof=new T.Mesh(new T.CylinderGeometry(34,30,.5,48,1,true,Math.PI*.62,Math.PI*.76),mat('#eef3f8',{side:T.DoubleSide}));roof.position.y=9.8;s.add(roof);
    for(const x of[-17,17]){const p=new T.Mesh(new T.CylinderGeometry(.22,.3,17,10),mat('#c9d3de'));p.position.set(x,8.5,-26);const q=new T.Mesh(new T.BoxGeometry(5,2.6,.4),new T.MeshBasicMaterial({color:'#fffbe8'}));q.position.set(x,17,-26);s.add(p,q)}}
  frame(a){                                  // goal size follows the screen shape
    const g=this.half=clamp(a*1.42,1.25,2.4),h=this.high=2.12;if(this.goal){this.scene.remove(this.goal);drop(this.goal)}
    const G=this.goal=new T.Group();this.scene.add(G);const post=(a,b,r=.055)=>{const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),16),mat('#fff',{roughness:.3}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;G.add(m)};
    post(V(-g,0,0),V(-g,h+.05,0));post(V(g,0,0),V(g,h+.05,0));post(V(-g-.05,h,0),V(g+.05,h,0));
    const NX=this.nx=Math.round(g*2/.13),NY=this.ny=Math.round(h/.13),idx=[],P=new Float32Array((NX+1)*(NY+1)*3);
    for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const k=j*(NX+1)+i;if(i<NX)idx.push(k,k+1);if(j<NY)idx.push(k,k+NX+1)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setIndex(idx);this.net=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.33}));this.net.frustumCulled=false;G.add(this.net);
    const side=[];for(const x of[-g,g])for(let i=0;i<=16;i++){const y=h*i/16;side.push(x,y,0,x,y,.75+(1-y/h)*.35)}for(let i=0;i<=NX;i+=1){const x=mix(-g,g,i/NX);side.push(x,h,0,x,h,.75)}
    const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(side,3));G.add(new T.LineSegments(sg,this.net.material));
    const fov=a<1?52:46,tan=Math.tan(fov*Math.PI/360);this.cam.fov=fov;this.dist=Math.max(4.1,(g+.22)/(tan*a),1.45/tan);this.cam.updateProjectionMatrix();this.weave()}
  weave(){
    const p=this.net.geometry.attributes.position,NX=this.nx,NY=this.ny;let k=0;
    for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++,k++){const x=mix(-this.half,this.half,i/NX),y=this.high*j/NY;let z=.75+(1-y/this.high)*.35,dy=0;
      for(const r of this.ripple){const d=Math.hypot(x-r.x,y-r.y);z+=Math.exp(-d*d*3.2)*.55*Math.exp(-r.t*3)*(r.t<.09?r.t/.09:Math.cos((r.t-.09)*13))+Math.sin(d*9-r.t*20)*.035*Math.exp(-r.t*3.2);dy=0}
      p.setXYZ(k,x,y+dy,z)}
    p.needsUpdate=true}
  reset(){this.state='wait';this.t=0;this.ball.position.set(0,R,SPOT);this.v.set(0,0,0);this.ring.visible=this.dot.visible=false}
  joints(b){
    const X=clamp((b.x-.5)*this.half*2.5,-this.half+.25,this.half-.25),y=SHY+clamp(b.lift,-.9,1.3)*SW,o={},z={le:-.07,re:-.07,lw:-.17,rw:-.17,li:-.2,ri:-.2,head:-.02,lk:-.05,rk:-.05};
    for(const k in b.j)o[k]=V(X+b.j[k][0]*SW,Math.max(.05,y-b.j[k][1]*SW),-.28+(z[k]||0));
    o.head.y=Math.max(o.head.y,y+.2);o.head.y=Math.min(o.head.y+.04,y+.31);
    if(!b.vis.lh||!b.vis.rh){o.lh=V(X-.105,y-SHY*.425,-.28);o.rh=V(X+.105,y-SHY*.425,-.28)}
    const jump=Math.max(0,y-SHY-.05);
    for(const s of'lr')if(!b.vis[s+'k']||!b.vis[s+'a']){const d=s=='l'?-1:1;o[s+'k']=V(o[s+'h'].x+d*.05,SHY*.31+jump,-.36);o[s+'a']=V(o[s+'h'].x+d*.08,.085+jump,-.26)}
    o.c=V(X,y,-.28);return o}
  rivalPose(t){                              // stand, run up, kick, react
    const S=this.state,run=S=='run'?t:S=='wait'?0:1,x0=-.75*(1-run),z0=mix(SPOT-2.3,SPOT-.42,run),ph=S=='run'?t*17:0,sw=S=='run'?Math.sin(ph)*.26:0,bob=S=='run'?Math.abs(Math.cos(ph))*.05:Math.sin(this.clock*3)*.008,y=LOW+bob;
    const k=S=='fly'?Math.max(0,1-this.t*2.6):0,cheer=S=='goal',sad=S=='saved',hop=cheer?Math.abs(Math.sin(this.clock*8))*.18:0,P=(x,Y,z=0)=>V(x0+x,Y+hop,z0+z);
    const arm=d=>cheer?[P(d*.33,y+.2),P(d*.38,y+.45),P(d*.4,y+.55)]:sad?[P(d*.36,y+.06,.08),P(d*.13,y+.27,.1),P(d*.05,y+.3,.1)]:[P(d*.27,y-.22,-d*sw*.6),P(d*.3,y-.36,.14-d*sw),P(d*.3,y-.44,.2-d*sw)];
    const leg=(d,f)=>[P(d*.11,.36+(f>0?f*.12:0),.05+f*.55),P(d*.12,.085+Math.max(0,f)*.35+(S=='run'?Math.max(0,-f)*.5:0),f)],A=arm(-1),B=arm(1),l=leg(-1,-sw*1.2),r=leg(1,sw*1.2+k*.55);
    return{head:P(0,y+.235,.02),ls:P(-.17,y),rs:P(.17,y),le:A[0],lw:A[1],li:A[2],re:B[0],rw:B[1],ri:B[2],lh:P(-.1,y-.5),rh:P(.1,y-.5),lk:l[0],la:l[1],rk:r[0],ra:r[1]}}
  update(dt,body){
    this.clock+=dt;const v=fitView(this.cam);if(!v)return;if(v=='new'||!this.goal)this.frame(this.cam.aspect);
    this.shake=Math.max(0,this.shake-dt*2.2);const J=this.J=body?this.joints(body):null;this.keeper.g.visible=!!J;if(J)this.keeper.set(J,dt);
    for(const r of this.ripple)r.t+=dt;if(this.ripple.length){this.ripple=this.ripple.filter(r=>r.t<2);this.weave()}
    this.sparks.step(dt);this.crowd.position.y=5.2+(this.state=='goal'||this.state=='saved'?Math.abs(Math.sin(this.clock*9))*.13:0);
    const b=this.ball.position,S=this.state;this.t+=dt;
    if(S=='wait'){if(!body)this.t=0;else if(this.shot>=this.total)this.done=true;else if(this.t>this.L.gap){this.shot++;this.state='run';this.t=0;this.isGold=this.shot%4==0;this.ball.material=this.isGold?this.gold:this.plain;b.set(0,R,SPOT)}}
    else if(S=='run'){if(this.t>.95){this.state='fly';this.t=0;sfx.kick();const w=this.half*this.L.wide;// Aim away from where the child stands, so every ball needs a move.
      const X=J?J.c.x:0,far=this.L.away,l=Math.max(0,X-far+w),r=Math.max(0,w-X-far),k=rnd(0,l+r);this.to=V(l+r?(k<l?-w+k:w-(k-l)):X>0?-w:w,rnd(.35,1.72),0);this.fly=this.L.fly*(1-.25*this.shot/this.total);this.ring.visible=this.dot.visible=true;for(const m of[this.ring,this.dot]){m.position.set(this.to.x,this.to.y,-.3);m.material.color.set(this.isGold?'#ffd02e':'#fff')}}}
    else if(S=='fly'){
      const p=this.t/this.fly,to=this.to;b.set(to.x*p,mix(R,to.y,p)+Math.sin(Math.min(1,p)*Math.PI)*.45,mix(SPOT,-.3,p));this.ball.rotation.x+=dt*11;this.ball.rotation.y+=dt*4;this.ring.scale.setScalar(.17+Math.max(0,1-p)*.38);
      if(J&&b.z>-.95&&b.z<.12&&this.touch(J,b))this.saved(J,b);
      else if(b.z>=.12){this.state='goal';this.t=0;this.shake=1;this.ring.visible=this.dot.visible=false;this.v.set(to.x*.4,.3,5.2);this.word={text:'كوووول!',c:'#ff5a4e',life:1.4};sfx.goal()}}
    else{
      this.v.y-=9*dt;b.addScaledVector(this.v,dt);this.ball.rotation.x+=this.v.z*dt*3;if(b.y<R){b.y=R;this.v.y*=-.5;this.v.x*=.8;this.v.z*=.8}
      const back=.75+(1-clamp(b.y,0,2)/this.high)*.35;
      if(S=='goal'&&b.z>back-.02&&!this.hit){this.hit=true;sfx.net();this.ripple.push({x:b.x,y:b.y,t:0});this.v.set(this.v.x*.2,.2,-.7)}
      if(this.t>(S=='goal'?2.1:1.5)){this.hit=false;this.reset()}}
    this.rival.set(this.rivalPose(Math.min(1,this.t/.95)),dt);
    const c=this.cam,q=this.shake*this.shake*.06;c.position.set((J?J.c.x*.12:0)+Math.sin(this.clock*70)*q,2.55+Math.cos(this.clock*63)*q,this.dist);c.lookAt((J?J.c.x*.08:0),1.12,-1)}
  touch(J,p){
    const seg=(a,b)=>{const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t)},r=this.L.reach;
    return Math.min(seg(J.lw,J.li),seg(J.rw,J.ri))<r+R*.6||Math.min(seg(J.le,J.lw),seg(J.re,J.rw))<.06+R||Math.min(seg(J.lh,J.lk),seg(J.lk,J.la),seg(J.rh,J.rk),seg(J.rk,J.ra))<.08+R||seg(J.c,J.lh.clone().add(J.rh).multiplyScalar(.5))<.19+R||seg(J.head,J.head)<.14+R}
  saved(J,b){
    this.state='saved';this.t=0;this.saves++;this.score+=this.isGold?3:1;this.ring.visible=this.dot.visible=false;const d=Math.sign(b.x-J.c.x)||1;this.v.set(d*rnd(1.6,3),rnd(2.2,3.6),-rnd(3,5));
    const w=this.girl?GIRL:PRAISE;this.word={text:this.isGold?'ذهبية! +3':w[Math.random()*w.length|0],c:'#ffd02e',life:1.2};this.sparks.burst(b,['#ffd02e','#fff','#ff5a4e','#3da5ff'],34,2.6,.028);sfx.save();if(this.isGold)sfx.star()}
  render(){renderer().render(this.scene,this.cam)}
  end(){drop(this.scene)}
}
