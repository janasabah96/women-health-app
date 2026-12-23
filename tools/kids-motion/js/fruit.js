import{T,ink,renderer,fitView,sun,paint,mat,Sparks,drop,rnd,clamp,mix}from'./world.js';
import{Friend,LOOK}from'./kid.js';
import{sfx}from'./sound.js';
const LEVEL={easy:{fall:2.1,every:1.35,bad:.16,r:1.15,near:.42},hard:{fall:3.1,every:.95,bad:.25,r:1,near:.2}},ROUND=60,HIGH=10;
const dots=(g,w,h,n,c,a,b)=>{g.fillStyle=c;for(let i=0;i<n;i++){g.beginPath();g.arc(rnd(0,w),rnd(0,h),rnd(a,b),0,7);g.fill()}};
const round=(sx=1,sy=1)=>t=>{const a=t*Math.PI;return[Math.sin(a)*sx,-Math.cos(a)*sy]};
// profile(t): outline from bottom to top. skin: peel texture. flesh(g,R): the cut face, drawn around 0,0 with radius R.
const rays=(g,R,n,c,c2)=>{for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2);const q=g.createLinearGradient(0,0,R*.84,0);q.addColorStop(0,c2);q.addColorStop(1,c);g.fillStyle=q;g.beginPath();g.moveTo(R*.08,0);g.quadraticCurveTo(R*.55,-R*Math.PI/n*.98,R*.82,-R*Math.PI/n*.6);g.quadraticCurveTo(R*.88,0,R*.82,R*Math.PI/n*.6);g.quadraticCurveTo(R*.55,R*Math.PI/n*.98,R*.08,0);g.fill();g.restore()}};
const disk=(g,R,...s)=>{for(const[r,c]of s){g.fillStyle=c;g.beginPath();g.arc(0,0,R*r,0,7);g.fill()}};
const seeds=(g,R,n,r,c,k)=>{g.fillStyle=c;for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2+.2);g.translate(R*r*(i%2?1:.82),0);g.beginPath();g.ellipse(0,0,R*k,R*k*.5,0,0,7);g.fill();g.restore()}};
export const FRUIT={
  watermelon:{size:1.15,juice:['#ff3b4e','#ff7d86','#2b9348'],profile:round(1,1.08),skin:(g,w,h)=>{g.fillStyle='#5fb548';g.fillRect(0,0,w,h);g.fillStyle='#1d6b2c';for(let i=0;i<8;i++){const x=(i+.5)*w/8;g.beginPath();g.moveTo(x-9,0);for(let y=0;y<=h;y+=10)g.lineTo(x-13+rnd(-7,3),y);for(let y=h;y>=0;y-=10)g.lineTo(x+13+rnd(-3,7),y);g.fill()}},flesh:(g,R)=>{disk(g,R,[1,'#2b8a3a'],[.94,'#e9f7c9'],[.87,'#ff8d92'],[.83,'#f7293f'],[.5,'#ff4a5a']);seeds(g,R,16,.6,'#24130f',.055)}},
  orange:{size:.85,juice:['#ff9a1f','#ffc25e'],profile:round(1,.95),skin:(g,w,h)=>{g.fillStyle='#ff8f12';g.fillRect(0,0,w,h);dots(g,w,h,900,'#e06c0055',.8,2);dots(g,w,h,500,'#ffd08055',.6,1.4)},flesh:(g,R)=>{disk(g,R,[1,'#ff8a10'],[.94,'#fff1d2']);rays(g,R,10,'#ff9312','#ffbe4d')}},
  apple:{size:.85,stem:1,juice:['#fff3c9','#e92d3a'],profile:t=>{const a=t*Math.PI;return[Math.sin(a)*(1-.12*Math.cos(a)*-1),-Math.cos(a)*.92-(t>.8?(t-.8)*1.3:0)]},skin:(g,w,h)=>{g.fillStyle='#d81f30';g.fillRect(0,0,w,h);for(let i=0;i<170;i++){g.fillStyle=`rgba(255,${rnd(120,215)|0},60,.13)`;g.fillRect(rnd(0,w),rnd(0,h*.6),rnd(2,5),rnd(40,130))}dots(g,w,h,160,'#ffe9b077',.8,1.6)},flesh:(g,R)=>{disk(g,R,[1,'#c9202f'],[.95,'#fff6d6'],[.4,'#f3e4ae']);g.fillStyle='#5a3216';for(const d of[-1,1]){g.beginPath();g.ellipse(d*R*.1,0,R*.055,R*.12,d*.3,0,7);g.fill()}}},
  pear:{size:.85,stem:1,juice:['#fdf6cf','#b9d435'],profile:t=>{const a=t*Math.PI;return[Math.sin(a)*(1-.4*(u=>u*u*(3-2*u))(clamp((t-.35)/.45,0,1))),-Math.cos(a)*.98]},skin:(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c9dc3a');q.addColorStop(1,'#a3c92c');g.fillStyle=q;g.fillRect(0,0,w,h);dots(g,w,h,500,'#7d951f66',.7,1.7);g.fillStyle='#ffb04a33';g.fillRect(w*.1,0,w*.3,h)},flesh:(g,R)=>{disk(g,R,[1,'#a3c92c'],[.95,'#fffbe2'],[.36,'#f4ebbb']);g.fillStyle='#4a2b14';for(const d of[-1,1]){g.beginPath();g.ellipse(d*R*.1,0,R*.055,R*.12,d*.3,0,7);g.fill()}}},
  lemon:{size:.75,juice:['#ffe034','#fff6a0'],profile:t=>{const a=t*Math.PI,e=Math.pow(Math.abs(Math.cos(a)),7);return[Math.sin(a)*.86,-Math.cos(a)*(1+.28*e)]},skin:(g,w,h)=>{g.fillStyle='#ffd81f';g.fillRect(0,0,w,h);dots(g,w,h,800,'#d9a80055',.8,2)},flesh:(g,R)=>{disk(g,R,[1,'#ffd51c'],[.94,'#fffbe0']);rays(g,R,9,'#ffe04a','#fff29a')}},
  strawberry:{size:.78,leaf:1,juice:['#ff2d46','#ff8f9b'],profile:t=>{const a=t*Math.PI;return[Math.sin(Math.pow(t,.72)*Math.PI)*.86,-Math.cos(a)*1.02]},skin:(g,w,h)=>{g.fillStyle='#e8162f';g.fillRect(0,0,w,h);for(let y=14;y<h;y+=22)for(let x=(y/22%2)*12;x<w;x+=25){g.fillStyle='#9c0d1f';g.beginPath();g.ellipse(x,y,4,5.5,0,0,7);g.fill();g.fillStyle='#ffd873';g.beginPath();g.ellipse(x,y,2.4,3.8,0,0,7);g.fill()}},flesh:(g,R)=>{disk(g,R,[1,'#e8162f'],[.9,'#ff5c6c'],[.66,'#ff9ea6'],[.34,'#fff0ee']);g.strokeStyle='#fff6';g.lineWidth=3;for(let i=0;i<18;i++){g.beginPath();g.moveTo(0,0);g.lineTo(R*.8*Math.cos(i*.35),R*.8*Math.sin(i*.35));g.stroke()}}},
  rotten:{size:.88,stem:1,bad:1,juice:['#5d6b1e','#3d2c14','#8a9a35'],profile:t=>{const a=t*Math.PI;return[Math.sin(a)*(1+.05*Math.sin(t*21)),-Math.cos(a)*.86-(t>.78?(t-.78)*1.7:0)]},skin:(g,w,h)=>{g.fillStyle='#4a3518';g.fillRect(0,0,w,h);dots(g,w,h,60,'#2a1b0acc',6,24);dots(g,w,h,34,'#6f7d2c',8,26);dots(g,w,h,70,'#b7c98a',2,7);dots(g,w,h,260,'#e3ecc855',1,2.4)},flesh:(g,R)=>{disk(g,R,[1,'#33230e'],[.93,'#8a7a3a'],[.6,'#5a4a1c'],[.3,'#2b1d0c']);g.fillStyle='#7f9a3a';for(let i=0;i<9;i++){g.beginPath();g.arc(rnd(-.6,.6)*R,rnd(-.6,.6)*R,R*rnd(.04,.12),0,7);g.fill()}}}};
export const GOOD=Object.keys(FRUIT).filter(k=>!FRUIT[k].bad&&!FRUIT[k].only);

export class FruitGame{
  constructor(level,who){
    this.L=LEVEL[level];this.score=0;this.cuts=0;this.lives=3;this.left=ROUND;this.clock=0;this.next=.5;this.items=[];this.blades=[];this.need=2.5;this.flash=0;this.marks=[];this.lib={};
    const s=this.scene=new T.Scene(),c=this.cam=new T.PerspectiveCamera(34,1.6,.1,80);c.position.set(0,0,16.4);
    sun(s,-5,8,12,11);const wood=paint(1024,1024,(g,w,h)=>{const n=6,H=h/n;for(let i=0;i<n;i++){const y=i*H;g.fillStyle=i%2?'#5f9a94':'#669f98';g.fillRect(0,y,w,H);g.lineCap='round';for(let j=0;j<9;j++){g.strokeStyle=j%2?'#4f867f66':'#86b8b066';g.lineWidth=rnd(2,5);const Y=y+rnd(18,H-18),x=rnd(-100,w*.7),l=rnd(120,420);g.beginPath();g.moveTo(x,Y);g.quadraticCurveTo(x+l/2,Y+rnd(-9,9),x+l,Y);g.stroke()}g.fillStyle='#365f5b';g.fillRect(0,y,w,5)}});
    wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(2.4,1.3);const wall=this.wall=new T.Mesh(new T.PlaneGeometry(44,24),mat('#fff',{map:wood,roughness:.75}));wall.position.z=-2.6;wall.receiveShadow=true;s.add(wall);
    this.scenery?.(s);const lamp=new T.PointLight('#fff0cf',12,26,1.7);lamp.position.set(0,3,5);s.add(lamp);
    this.blot=paint(256,256,(g)=>{g.translate(128,128);g.fillStyle='#fff';g.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=52+18*Math.sin(a*5)+13*Math.sin(a*9+1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();for(let i=0;i<16;i++){const a=rnd(0,7),r=rnd(70,118);g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,rnd(3,10),0,7);g.fill()}});
    this.me=new Friend(s,who,who.endsWith('2')?2.75:3.05,-4.9,1.5);this.skin=LOOK[who].skin;this.sparks=new Sparks(s,260);for(const k in FRUIT)this.make(k)}
  // Every fruit is two halves from the start; the sword only lets them go.
  make(k){
    const f=FRUIT[k],pts=[...Array(33)].map((_,i)=>{const[x,y]=f.profile(i/32);return new T.Vector2(Math.max(0,i==0||i==32?0:x),y)}),peel=mat('#fff',{map:paint(512,256,f.skin),roughness:f.bad?.95:k=='kiwi'?.95:.32});
    const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(p.x,p.y):sh.moveTo(p.x,p.y));for(let i=pts.length-1;i>=0;i--)sh.lineTo(-pts[i].x,pts[i].y);
    const cap=new T.ShapeGeometry(sh),P=cap.attributes.position,U=cap.attributes.uv,mx=Math.max(...pts.map(p=>p.x)),my=Math.max(...pts.map(p=>Math.abs(p.y)));for(let i=0;i<P.count;i++)U.setXY(i,.5+P.getX(i)/mx/2*.985,.5+P.getY(i)/my/2*.985);
    const flesh=mat('#fff',{roughness:.28,side:T.DoubleSide,map:paint(512,512,(g,w)=>{const Q=w/2;g.translate(Q,Q);f.flesh(g,Q);dots(g,1,1,0,'#000',1,1)})});
    const half=d=>{const g=new T.Group(),m=new T.Mesh(new T.LatheGeometry(pts,24,d>0?0:Math.PI,Math.PI),peel),c=new T.Mesh(cap,flesh);m.castShadow=true;c.rotation.y=Math.PI/2;c.position.x=d*.004;c.userData.plain=true;g.add(m,c);
      if(f.stem&&d>0){const q=new T.Mesh(new T.CylinderGeometry(.035,.05,.42,8),mat('#5a3a1c'));q.position.set(.05,.88,0);q.rotation.z=-.2;g.add(q);if(!f.bad){const l=new T.Mesh(new T.SphereGeometry(.24,12,8),mat('#3f9f3a'));l.scale.set(1,.22,.5);l.position.set(.3,.98,0);l.rotation.z=.35;g.add(l)}}
      if(f.leaf)for(let i=0;i<4;i++){const a=(i+.5)/4*Math.PI+(d>0?0:Math.PI),l=new T.Mesh(new T.ConeGeometry(.15,.55,6),mat('#3a9a3a'));l.position.set(Math.sin(a)*.27,.98,Math.cos(a)*.27);l.rotation.set(Math.cos(a)*1.25,0,-Math.sin(a)*1.25);l.scale.z=.5;g.add(l)}
      return ink(g,.035)};
    this.lib[k]=[half(1),half(-1)]}
  spawn(){
    const W=HIGH*this.cam.aspect/2,k=this.want=='lantern'?'lantern':Math.random()<this.L.bad?'rotten':GOOD[Math.random()*GOOD.length|0],f=FRUIT[k],g=new T.Group(),h=this.lib[k].map(q=>q.clone());g.add(...h);const r=f.size*this.L.r*Math.min(1,.62+W*.055);g.scale.setScalar(r);g.position.set(rnd(-1,1)*(W-r-.2),HIGH/2+r+.3,0);g.rotation.set(rnd(-.4,.4),rnd(0,6),rnd(-.6,.6));this.scene.add(g);
    const fast=1+(ROUND-this.left)/ROUND*1.1;this.items.push({k,f,g,h,r,v:-this.L.fall*fast*rnd(.85,1.15),x:rnd(-.35,.35),s:[rnd(-1,1),rnd(-1.6,1.6),rnd(-1,1)],t:0})}
  may(){return true}
  update(dt,tips){
    if(!fitView(this.cam))return;this.clock+=dt;this.flash=Math.max(0,this.flash-dt*2);const W=HIGH*this.cam.aspect/2;
    // tips: one sword point, or a list with one per hand
    (Array.isArray(tips)?tips:[tips]).forEach((tip,i)=>{const B=this.blades[i]??={trail:[]};
      for(const q of B.trail)q.t+=dt;B.trail=B.trail.filter(q=>q.t<.2);
      if(!tip){B.tip=null;return}
      const p={x:(tip.x-.5)*2*W,y:(.5-tip.y)*HIGH,t:0},l=B.tip;B.speed=l?Math.hypot(p.x-l.x,p.y-l.y)/Math.max(dt,.008):0;const a=l?Math.atan2(p.y-l.y,p.x-l.x):0;
      if(l&&dt&&B.speed>this.need)for(const o of this.items)if(!o.cut&&this.hits(o,l,p)&&this.may(o,a))this.slice(o,a);
      if(l&&B.speed>.6)B.dir=a;B.tip=p;B.trail.push(p);this.on=true});
    this.hold(dt,W);
    if(dt&&this.on){this.left-=dt;if(this.left<=0||this.lives<=0){this.left=Math.max(0,this.left);this.over=(this.over||0)+dt;if(this.over>.7)this.done=true}
      else if((this.next-=dt)<0){this.next=this.L.every/(1+(ROUND-this.left)/ROUND)*rnd(.8,1.2);this.spawn()}}
    for(const o of this.items){o.t+=dt;
      if(!o.cut&&this.fly)this.fly(o,dt);else if(!o.cut){o.v-=dt*.7;o.g.position.y+=o.v*dt;o.g.position.x+=o.x*dt;o.g.rotation.x+=o.s[0]*dt;o.g.rotation.y+=o.s[1]*dt;o.g.rotation.z+=o.s[2]*dt;if(o.g.position.y<-HIGH/2-2)o.dead=true}
      else if(!this.pieces?.(o,dt)){o.v-=13*dt;o.g.position.y+=o.v*dt;o.h.forEach((q,i)=>{const d=i?-1:1;q.position.x+=d*dt*2.1/o.r;q.rotation.y=d*Math.min(1.35,Math.abs(q.rotation.y)+dt*.9);q.rotation.z+=d*dt*.9});if(o.g.position.y<-HIGH/2-3)o.dead=true}}
    this.items=this.items.filter(o=>!o.dead||(this.scene.remove(o.g),false));
    for(const m of this.marks){m.t+=dt;m.o.material.opacity=Math.max(0,.6-m.t*.16)}this.marks=this.marks.filter(m=>m.t<3.7||(this.scene.remove(m.o),m.o.material.dispose(),false));this.sparks.step(dt,12)}
  // The friend walks and jumps after the swords. Each arm points at its sword's tip, so the hand is always on the handle.
  hold(dt,W){
    const m=this.me,S=m.S,sh=m.floor+m.shy*S,reach=.56*S,B=this.blades.map((b,i)=>({b,i,t:b.tip})).filter(q=>q.t),two=B.length>1;let x=m.x,up=0;const at=[null,null];
    if(B.length){
      if(!two)this.side=(this.side??1)>0?B[0].t.x<-1?-1:1:B[0].t.x>1?1:-1;
      const lim=Math.max(.1,W-.55*S);x=clamp(two?(B[0].t.x+B[1].t.x)/2:B[0].t.x-this.side*(.2*S+1.3),-lim,lim);up=clamp(Math.max(...B.map(q=>q.t.y))-sh-reach-2.4,0,2.6)}
    x=m.x+(x-m.x)*Math.min(1,dt*9);up=m.up+(up-m.up)*Math.min(1,dt*13);
    for(const q of B){
      const d=two?(q.i?1:-1):this.side,X=x+d*.17*S,Y=sh+up,a=q.t.x-X,b=q.t.y-Y,D=Math.hypot(a,b)||1,k=Math.min(reach,Math.max(D-3.05,.22*S),D-1.9)/D,hx=X+a*k,hy=Math.max(m.floor+.35*S,Y+b*k),l=Math.hypot(q.t.x-hx,q.t.y-hy);
      q.b.lean=Math.atan2(q.t.x-hx,q.t.y-hy);q.b.len=Math.max(.8,l-.55);at[d>0?1:0]=m.at(hx,hy,.3)}
    m.pose(dt,x,up,...at)}
  hits(o,a,b){const p=o.g.position,x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t)<o.r*.95+this.L.near*(o.f.bad?0:1)}
  slice(o,a){
    o.cut=true;o.v=2.6;o.g.rotation.set(.18,0,a-Math.PI/2);o.h.forEach((q,i)=>q.position.x=(i?-1:1)*.08);const p=o.g.position;
    // turn each half so that its cut face looks at the player
    o.h[0].rotation.y=.8;o.h[1].rotation.y=-.8;
    this.sparks.burst(new T.Vector3(p.x,p.y,.8),o.f.juice,30,5.2,.1);
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:this.blot,color:o.f.juice[0],transparent:true,opacity:.6,depthWrite:false}));m.scale.setScalar(o.r*rnd(3,4));m.rotation.z=rnd(0,6);m.position.set(p.x*1.14,p.y*1.14,-2.55+this.marks.length*.004);this.scene.add(m);this.marks.push({o:m,t:0});
    if(o.f.bad){this.lives--;this.flash=1;this.word={text:'ييع! تالفة',c:'#b9d14a',life:1.2};sfx.splat()}
    else{this.cuts++;this.score++;sfx.slice();if(this.clock-(this.lastCut||-9)<.45){this.combo=(this.combo||1)+1;this.score+=this.combo-1;this.word={text:`ضربة ${this.combo}!`,c:'#ffd02e',life:1};if(this.combo>2)sfx.star()}else this.combo=1;this.lastCut=this.clock}}
  render(){renderer().render(this.scene,this.cam)}
  // sword, trail, flies: drawn on the flat layer above the 3D one
  over2d(g,W,H){
    this.sign?.(g,W,H);
    const X=x=>W/2+x*H/HIGH,Y=y=>H/2-y*H/HIGH,u=H/HIGH;
    for(const o of this.items)if(o.f.bad&&!o.cut){const p=o.g.position;g.lineCap='round';g.strokeStyle='#b9d14acc';g.lineWidth=u*.07;for(const d of[-.55,0,.55]){g.beginPath();for(let i=0;i<=8;i++)g.lineTo(X(p.x+d*o.r+Math.sin(i*.9+this.clock*6+d*4)*.1),Y(p.y+o.r*1.12+i*.09));g.stroke()}
      for(let i=0;i<3;i++){const a=this.clock*(3+i)+i*2.1,x=X(p.x+Math.cos(a)*o.r*1.35),y=Y(p.y+Math.sin(a*1.3)*o.r*.8);g.fillStyle='#fff9';g.beginPath();g.ellipse(x-u*.05,y-u*.05,u*.07,u*.035,.6,0,7);g.ellipse(x+u*.05,y-u*.05,u*.07,u*.035,-.6,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(x,y,u*.06,0,7);g.fill()}}
    for(const S of this.blades){
    const t=S.trail;if(t.length>2){const A=[],B=[];t.forEach((p,i)=>{const q=t[Math.min(i+1,t.length-1)],r=t[Math.max(i-1,0)],a=Math.atan2(q.y-r.y,q.x-r.x)+Math.PI/2,w=.15*i/t.length;A.push([X(p.x+Math.cos(a)*w),Y(p.y+Math.sin(a)*w)]);B.unshift([X(p.x-Math.cos(a)*w),Y(p.y-Math.sin(a)*w)])});g.save();g.shadowColor='#7fe9ff';g.shadowBlur=u*.45;g.fillStyle='#f3fdff';g.beginPath();[...A,...B].forEach(q=>g.lineTo(...q));g.fill();g.restore()}
    if(S.tip){g.save();g.translate(X(S.tip.x),Y(S.tip.y));g.rotate(S.lean??.5);const l=u*(S.len??2.5),w=u*.17;
      let q=g.createLinearGradient(-w,0,w,0);q.addColorStop(0,'#8fa3b5');q.addColorStop(.48,'#f7fbff');q.addColorStop(.52,'#b4c4d2');q.addColorStop(1,'#e9f1f7');g.fillStyle=q;g.strokeStyle='#40566a';g.lineWidth=u*.03;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*1.2,l*.12,w,l*.3);g.lineTo(w*.85,l);g.lineTo(-w*.85,l);g.lineTo(-w,l*.3);g.quadraticCurveTo(-w*1.2,l*.12,0,0);g.fill();g.stroke();
      q=g.createLinearGradient(0,l,0,l+u*.24);q.addColorStop(0,'#ffe58a');q.addColorStop(1,'#c98a14');g.fillStyle=q;g.strokeStyle='#6b4708';g.beginPath();g.roundRect(-u*.46,l,u*.92,u*.22,u*.1);g.fill();g.stroke();g.fillStyle='#a3262b';g.beginPath();g.roundRect(-u*.11,l+u*.22,u*.22,u*.7,u*.08);g.fill();g.strokeStyle='#ffd98a';g.lineWidth=u*.035;for(let i=1;i<5;i++){g.beginPath();g.moveTo(-u*.11,l+u*(.22+i*.14));g.lineTo(u*.11,l+u*(.15+i*.14));g.stroke()}g.fillStyle='#e2ab2d';g.beginPath();g.arc(0,l+u*.98,u*.15,0,7);g.fill();if(!S.bare)this.fist(g,l+u*.55,u);g.restore()}
    }
    if(this.flash){g.fillStyle=`rgba(110,125,30,${this.flash*.35})`;g.fillRect(0,0,W,H)}}
  fist(g,y,u){g.fillStyle=this.skin;g.strokeStyle='#3a251c';g.lineWidth=u*.035;g.beginPath();g.roundRect(-u*.24,y-u*.24,u*.48,u*.5,u*.17);g.fill();g.stroke();g.lineWidth=u*.025;for(const q of[-.1,.03,.15]){g.beginPath();g.moveTo(-u*.2,y+u*q);g.lineTo(u*.07,y+u*q);g.stroke()}}
  end(){for(const k in this.lib)for(const h of this.lib[k])drop(h);drop(this.scene)}
}
