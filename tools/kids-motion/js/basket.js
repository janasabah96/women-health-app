import{T,renderer,fitView,sun,paint,mat,skyTexture,grassTexture,footballTexture,Sparks,drop,rnd,clamp}from'./world.js';
import{sfx}from'./sound.js';
const LEVEL={easy:{size:1.25,fall:2.6,every:1.5},hard:{size:.95,fall:3.7,every:1.05}},ROUND=60,HIGH=10;
const COL=['#ff4b4b','#ffb01f','#26b862','#2b8cff','#b04dff','#ff5fae'];
const beach=c=>paint(256,128,(g,w,h)=>{for(let i=0;i<6;i++){g.fillStyle=i%2?'#fff':c;g.fillRect(i*w/6,0,w/6+1,h)}g.fillStyle='#fff';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9)});
const hoop=()=>paint(256,128,(g,w,h)=>{g.fillStyle='#e8762c';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle='#7a330822';g.fillRect(rnd(0,w),rnd(0,h),2,2)}g.strokeStyle='#33180a';g.lineWidth=3;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,.25,.5,.75,1]){g.moveTo(x*w,0);g.lineTo(x*w,h)}g.stroke()});
const tennis=()=>paint(256,128,(g,w,h)=>{g.fillStyle='#cfe83a';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle='#ffffff22';g.fillRect(rnd(0,w),rnd(0,h),1,3)}g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,h/2+Math.sin(x/w*Math.PI*4)*h*.27);g.stroke()});
export class BasketGame{
  constructor(level){
    this.L=LEVEL[level];this.score=0;this.left=ROUND;this.clock=0;this.next=.6;this.balls=[];this.speed=1;this.x=0;this.y=0;this.streak=0;this.bump=0;
    const s=this.scene=new T.Scene();s.background=skyTexture();s.fog=new T.Fog('#d7effb',30,75);const c=this.cam=new T.PerspectiveCamera(34,1.6,.1,120);c.position.set(0,.6,16.4);c.lookAt(0,.1,0);
    sun(s,-7,13,9,12);const gr=grassTexture();gr.wrapS=gr.wrapT=T.RepeatWrapping;gr.repeat.set(12,12);
    const f=new T.Mesh(new T.PlaneGeometry(120,90),mat('#fff',{map:gr,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.set(0,-4.7,-30);f.receiveShadow=true;s.add(f);
    const leaf=['#4fae4a','#3f9a45','#6cc155'].map(c=>mat(c,{roughness:.9})),bark=mat('#8a5a34'),M=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;s.add(o);return o};
    for(const x of[-26,-8,13,31])M(new T.SphereGeometry(13,28,16),mat(x%2?'#7cc46a':'#8fd07a',{roughness:1}),x,-12,-42).scale.y=.95;
    for(const[x,z,k]of[[-11,-9,1.2],[-15,-15,1.5],[11.5,-10,1.25],[16,-17,1.6],[-6.5,-22,1.1],[7,-24,1.2]]){M(new T.CylinderGeometry(.22*k,.34*k,3.4*k,10),bark,x,-3.2,z);for(let i=0;i<8;i++)M(new T.IcosahedronGeometry(rnd(1,1.5)*k,2),leaf[i%3],x+rnd(-1.2,1.2)*k,-1+rnd(0,2.3)*k,z+rnd(-1,1)*k)}
    // a small playground far behind
    const rod=(x,y,z,h,col,rz=0)=>{const o=M(new T.CylinderGeometry(.11,.11,h,10),mat(col),x,y,z);o.rotation.z=rz};
    rod(-3.6,-2.9,-15,3.6,'#ff5a4e',.22);rod(-2.6,-2.9,-15,3.6,'#ff5a4e',-.22);rod(1.4,-2.9,-15,3.6,'#ff5a4e',.22);rod(2.4,-2.9,-15,3.6,'#ff5a4e',-.22);rod(-.6,-1.15,-15,5,'#ffd02e',Math.PI/2);
    for(const x of[-1.8,.6]){rod(x-.35,-2.4,-15,2.5,'#e8eef4');rod(x+.35,-2.4,-15,2.5,'#e8eef4');M(new T.BoxGeometry(.95,.1,.4),mat('#1f7aff'),x,-3.6,-15)}
    this.b=this.basket();s.add(this.b);
    this.skins=[...COL.map(c=>mat('#fff',{map:beach(c),roughness:.35})),mat('#fff',{map:footballTexture(),roughness:.4}),mat('#fff',{map:hoop(),roughness:.7}),mat('#fff',{map:tennis(),roughness:.9})];
    this.geo=new T.SphereGeometry(1,28,20);this.star=mat('#ffc414',{metalness:.8,roughness:.22,emissive:'#7a4a00'});const p=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.5:1.1;p.lineTo(Math.cos(a)*r,Math.sin(a)*r)}this.sgeo=new T.ExtrudeGeometry(p,{depth:.3,bevelSize:.12,bevelThickness:.12,bevelSegments:3});this.sgeo.center();
    this.sparks=new Sparks(s)}
  basket(){
    const g=new T.Group(),k=this.L.size,weave=paint(512,256,(c,w,h)=>{c.fillStyle='#8a5526';c.fillRect(0,0,w,h);const n=32,m=11;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const x=i*w/n,y=j*h/m,o=(i+j)%2,q=c.createLinearGradient(0,y,0,y+h/m);q.addColorStop(0,o?'#e9b569':'#c98d43');q.addColorStop(.5,o?'#f6cf8c':'#dda458');q.addColorStop(1,o?'#b97a35':'#925d27');c.fillStyle=q;c.beginPath();c.roundRect(x-(o?3:-2),y+1.5,w/n+(o?6:-4),h/m-3,5);c.fill()}});
    const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
    const w=mat('#fff',{map:weave,roughness:.8,side:T.DoubleSide}),rope=mat('#d49a50',{roughness:.7});
    add(new T.CylinderGeometry(1.5*k,1.08*k,1.35*k,40,1,true),w);add(new T.CircleGeometry(1.08*k,30),w,0,-.67*k).rotation.x=-Math.PI/2;
    for(const[r,y,t]of[[1.5,.68,.12],[1.08,-.66,.1]])add(new T.TorusGeometry(r*k,t*k,12,44),rope,0,y*k).rotation.x=Math.PI/2;
    for(const d of[-1,1]){const h=add(new T.TorusGeometry(.33*k,.085*k,10,22),rope,d*1.62*k,.42*k,0);h.scale.x=.7}
    this.pile=[];return g}
  view(){return{w:HIGH*this.cam.aspect,h:HIGH}}
  update(dt,body,pts){
    const v=fitView(this.cam);if(!v)return;this.clock+=dt;const W=HIGH*this.cam.aspect/2,k=this.L.size;
    if(body||pts){
      let tx,ty=-2.9;
      if(pts){tx=(pts.x-.5)*2*W;ty=clamp((.5-pts.y)*HIGH,-3.3,-1.6)}
      else{const a=body.vis.lw,b=body.vis.rw,h=a&&b?(body.j.lw[0]+body.j.rw[0])/2:0,y=a&&b?(body.j.lw[1]+body.j.rw[1])/2:1;tx=((body.x-.5)*1.7+h*.16)*2*W;ty=clamp(-2.2-y*.8,-3.3,-1.6)}
      const lim=Math.max(.2,W-1.5*k);tx=clamp(tx,-lim,lim);const q=Math.min(1,dt*18),old=this.x;this.x+=(tx-this.x)*q;this.y+=(ty-this.y)*q;this.b.rotation.z+=(clamp((old-this.x)/Math.max(dt,.008)*.016,-.28,.28)-this.b.rotation.z)*Math.min(1,dt*10);this.seen=true}
    this.bump=Math.max(0,this.bump-dt*5);this.b.position.set(this.x,this.y-Math.sin(this.bump*Math.PI)*.16,0);this.b.scale.set(1+this.bump*.05,1-this.bump*.07,1+this.bump*.05);this.b.rotation.x=.32;
    if(dt&&(body||pts)){
      this.left-=dt;const sp=1+Math.floor((ROUND-this.left)/10);if(sp>this.speed&&this.left>1){this.speed=sp;this.word={text:'أسرع!',c:'#ffd02e',life:1};sfx.faster()}
      if(this.left<=0){this.left=0;this.done=true;return}
      const f=1+(ROUND-this.left)/ROUND*1.15;this.next-=dt;
      if(this.next<0){this.next=this.L.every/f*rnd(.8,1.2);const st=Math.random()<.12,r=st?.5:rnd(.4,.52),m=new T.Mesh(st?this.sgeo:this.geo,st?this.star:this.skins[Math.random()*this.skins.length|0]);m.scale.setScalar(st?.5:r);m.castShadow=true;m.position.set(rnd(-1,1)*(W-.8),HIGH/2+1,0);this.scene.add(m);this.balls.push({m,r,st,v:-this.L.fall*f*rnd(.9,1.12),w:rnd(-3,3)})}}
    for(const o of this.balls){
      const p=o.m.position,py=p.y;if(o.on){o.on+=dt;p.x=this.x+o.dx;p.y+=(this.y+.15*k-p.y)*Math.min(1,dt*14);p.z=o.dz;if(o.on>1.5||this.pile.length>7&&this.pile[0]==o){this.pile.splice(this.pile.indexOf(o),1);o.dead=true}continue}
      if(o.low){o.vy-=14*dt;p.y+=o.vy*dt;p.x+=o.w*.5*dt;p.z-=dt*2;if(p.y<-4.7+o.r){p.y=-4.7+o.r;o.vy*=-.55}o.low+=dt;if(o.low>1.3)o.dead=true;o.m.rotation.z-=dt*4;continue}
      p.y+=o.v*dt;o.v-=dt*.9;o.m.rotation.y+=o.w*dt;o.m.rotation.x+=o.st?0:o.w*dt;const rim=this.y+.7*k;
      if(py>=rim&&p.y<rim+.1&&Math.abs(p.x-this.x)<1.5*k+.12){o.on=.01;o.dx=clamp(p.x-this.x,-.8*k,.8*k);o.dz=rnd(-.3,.4);this.pile.push(o);this.bump=1;this.streak++;this.score+=o.st?5:1;this.sparks.burst(new T.Vector3(p.x,rim,1),o.st?['#ffd02e','#fff3b0']:COL,o.st?26:10,3.4,.07);sfx.catch();if(o.st){sfx.star();this.word={text:'نجمة! +5',c:'#ffd02e',life:1}}else if(this.streak%8==0){this.word={text:`${this.streak} ورا بعض!`,c:'#fff',life:1}}}
      else if(p.y<-4.7+o.r){p.y=-4.7+o.r;o.low=.01;o.vy=4.5;this.streak=0}}
    this.balls=this.balls.filter(o=>!o.dead||(this.scene.remove(o.m),false));this.sparks.step(dt,9)}
  render(){renderer().render(this.scene,this.cam)}
  end(){drop(this.scene)}
}
