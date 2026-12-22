// Endless street run: change lane, jump, duck, collect coins.
import{T,renderer,fitView,mat,paint,ink,horizon,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V,BIG}from'./kid.js';
import{sfx}from'./sound.js';
const ROUND=75,LANE=1.25,FAR=-62,AIR=.78;
const SKY=[['#ffffff','#fff1d2',2.7,'#eef6ff'],['#ffb98a','#ffc48a',2.6,'#ffdcc2'],['#4a5a9c','#a9baff',1.7,'#7f8cc8']].map(([a,b,c,d])=>[new T.Color(a),new T.Color(b),c,new T.Color(d)]);
export class RunGame{
  constructor(level,who){
    this.wordAt=[.24,.8];this.left=ROUND;this.clock=0;this.dist=0;this.coins=0;this.lives=5;this.lane=0;this.x=0;this.air=0;this.low=0;this.things=[];this.gap=16;this.stage=0;this.safe=0;this.turbo=0;this.ph=0;this.shake=0;
    const s=this.scene=new T.Scene();s.background=new T.Color('#cfe3ea');s.fog=new T.Fog('#cfe3ea',30,64);this.sky=horizon(s,-63,150);this.sky.position.y-=16;this.haze=new T.Color('#cfe3ea');this.cam=new T.PerspectiveCamera(56,1.6,.1,90);
    this.hemi=new T.HemisphereLight('#dff1ff','#8a7050',2.3);const l=this.sun=new T.DirectionalLight('#fff3d6',2.6);l.position.set(-6,10,5);l.target.position.set(0,0,-4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;Object.assign(l.shadow.camera,{left:-8,right:8,top:10,bottom:-14,near:1,far:40});s.add(this.hemi,l,l.target);
    const st=this.road=paint(512,1024,(g,w,h)=>{g.fillStyle='#b9a88c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=-(y/64%2)*42;x<w;x+=85){const b=rnd(-14,14);g.fillStyle=`rgb(${196+b},${178+b},${148+b})`;g.beginPath();g.roundRect(x+3,y+3,79,58,9);g.fill()}g.fillStyle='#fff9';for(const x of[w/3,w*2/3])for(let y=0;y<h;y+=128)g.fillRect(x-4,y,8,70)});st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(1,9);
    const M=(g,m,p=s)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
    const r=M(new T.PlaneGeometry(LANE*3+.3,72),mat('#fff',{map:st,roughness:.9}));r.rotation.x=-Math.PI/2;r.position.z=-30;const side=M(new T.PlaneGeometry(60,80),mat('#dcc79c',{roughness:1}));side.rotation.x=-Math.PI/2;side.position.set(0,-.03,-30);for(const d of[-1,1]){const k=M(new T.BoxGeometry(.25,.16,72),mat('#efe6d4'));k.position.set(d*(LANE*1.5+.27),.08,-30)}
    // old-town houses with lit windows, and palms
    const wall=[['#e7c793','#c79c5e'],['#dba878','#a8703f'],['#efe0c2','#c2a679'],['#c98f6c','#8c553a']].map(([a,b])=>paint(256,384,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*16;x<w;x+=32){g.fillStyle=`rgba(90,50,20,${rnd(0,.1)})`;g.fillRect(x+1,y+1,30,14)}
      for(const y of[50,190])for(const x of[64,192]){g.fillStyle=b;g.beginPath();g.arc(x,y+18,34,Math.PI,0);g.lineTo(x+34,y+90);g.lineTo(x-34,y+90);g.fill();g.fillStyle='#ffd98a';g.beginPath();g.arc(x,y+20,25,Math.PI,0);g.lineTo(x+25,y+84);g.lineTo(x-25,y+84);g.fill();g.strokeStyle=b;g.lineWidth=4;for(let i=-16;i<=16;i+=16){g.beginPath();g.moveTo(x+i,y-4);g.lineTo(x+i,y+84);g.stroke()}for(let q=y+14;q<y+84;q+=18){g.beginPath();g.moveTo(x-25,q);g.lineTo(x+25,q);g.stroke()}}g.fillStyle='#6b3d1f';g.beginPath();g.arc(w/2,330,30,Math.PI,0);g.lineTo(w/2+30,h);g.lineTo(w/2-30,h);g.fill()}));
    this.homes=wall.map(t=>mat('#fff',{map:t,roughness:.9}));const roof=mat('#a9774a'),trunk=mat('#8d6239'),leaf=mat('#6f9f4a',{roughness:.8,side:T.DoubleSide}),dome=mat('#4fa8a4',{roughness:.35}),aw=['#d9705c','#5b93c7','#79ab6a','#e3b154'].map(c=>mat(c));
    const frond=new T.ConeGeometry(.2,1.7,5);frond.translate(0,.85,0);frond.scale(1,1,.25);
    this.blocks=[];for(let i=0;i<11;i++)for(const d of[-1,1]){const g=new T.Group(),h=rnd(3.4,6.4),b=M(new T.BoxGeometry(3.6,h,5),this.homes[(i*2+(d>0))%4],g);b.position.set(d*5.2,h/2,0);const t=M(new T.BoxGeometry(3.9,.25,5.2),roof,g);t.position.set(d*5.2,h+.1,0);
      if(i%4==(d>0?1:3)){const o=M(new T.SphereGeometry(1.35,22,14,0,7,0,1.6),dome,g);o.position.set(d*5.2,h+.2,0)}
      const a=M(new T.BoxGeometry(1,.09,2.2),aw[(i+(d>0?2:0))%4],g);a.position.set(d*3.05,2,rnd(-1,1));a.rotation.z=-d*.35;
      if(i%2==(d>0?0:1)){const k=M(new T.CylinderGeometry(.11,.18,4,9),trunk,g);k.position.set(d*2.95,2,2.9);for(let j=0;j<8;j++){const f=M(frond,leaf,g);f.position.set(d*2.95,4,2.9);f.rotation.set(0,j*.785,0);f.rotateX(1.25+j%2*.4)}}
      g.position.z=8-i*6.4;s.add(g);this.blocks.push(g)}
    this.stuff={wood:mat('#b5793f'),red:mat('#e0584a'),white:mat('#fff'),coin:mat('#ffcf3f',{emissive:'#6b4a00'}),cloth:mat('#fff',{side:T.DoubleSide,map:paint(1024,192,(g,w,h)=>{g.fillStyle='#9a72b8';g.fillRect(0,0,w,h);g.fillStyle='#ffd02e';for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,h);g.lineTo(x+32,h-34);g.lineTo(x+64,h);g.fill()}g.fillStyle='#fff';g.font='400 116px Lalezar,Tahoma';g.textAlign='center';g.fillText('انزل',w/2,122)})}),
      crate:mat('#fff',{roughness:.8,map:paint(256,256,(g,w,h)=>{g.fillStyle='#c98a4b';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=i%2?'#bd7e40':'#d39655';g.fillRect(0,i*51,w,49)}g.strokeStyle='#7d4c20';g.lineWidth=22;g.strokeRect(11,11,w-22,h-22);g.beginPath();g.moveTo(16,16);g.lineTo(w-16,h-16);g.stroke()})})};
    this.geo={coin:new T.CylinderGeometry(.24,.24,.06,26),box:new T.BoxGeometry(1.05,1.05,1.05),post:new T.CylinderGeometry(.06,.06,1,10),bar:new T.BoxGeometry(LANE*3,.2,.12),cloth:new T.PlaneGeometry(LANE*3+.2,.72)};
    for(const b of this.blocks)ink(b,.018);this.me=new Kid(s,who,true,false);this.sparks=new Sparks(s)}
  get score(){return(this.dist|0)+this.coins*5}
  put(kind,z,lane=0){
    const g=new T.Group(),S=this.stuff,add=(geo,m,x,y,sy=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,0);o.scale.y=sy;o.castShadow=true;g.add(o);return o};
    if(kind=='jump'){for(const x of[-1.7,1.7])add(this.geo.post,S.white,x,.35,.7);for(const y of[.62,.32]){add(this.geo.bar,y>.5?S.red:S.white,0,y)}for(let x=-1.5;x<=1.6;x+=.75)add(this.geo.box,S.white,x,.62).scale.set(.26,.2,.13)}
    if(kind=='duck'){for(const x of[-1.95,1.95])add(this.geo.post,S.wood,x,1.15,2.3);add(this.geo.cloth,S.cloth,0,1.62)}
    if(kind=='crate')add(this.geo.box,S.crate,lane*LANE,.525);
    if(kind=='coin'){const c=add(this.geo.coin,S.coin,lane*LANE,.95);c.rotation.x=Math.PI/2}
    g.position.z=z;ink(g,.012);this.scene.add(g);this.things.push({kind,lane,g})}
  row(z){
    const r=Math.random(),lane=()=>(Math.random()*3|0)-1;let free=lane();
    if(r<.3){this.put('jump',z);for(let i=-1;i<=1;i++){this.put('coin',z+i*1.3,free);this.things.at(-1).g.position.y=i?.55:1}}
    else if(r<.52)this.put('duck',z);
    else{for(let l=-1;l<=1;l++)if(l!=free&&(r<.8||Math.random()<.5))this.put('crate',z,l);for(let i=0;i<4;i++)this.put('coin',z-2+i*1.3,free)}
    if(Math.random()<.6){free=lane();for(let i=0;i<4;i++)this.put('coin',z-7-i*1.3,free)}}
  update(dt,{body,ptr,tap,mouse,keys,swipe}){
    const v=fitView(this.cam);if(!v)return;const c=this.cam;if(v=='new'){c.fov=c.aspect<1?70:56;c.updateProjectionMatrix()}this.clock+=dt;this.shake=Math.max(0,this.shake-dt*2.5);this.safe=Math.max(0,this.safe-dt);const on=dt&&(mouse||body);let jump=false,duck=false;
    if(mouse){
      for(const k of['ArrowLeft','ArrowRight'])if(keys[k]&&!this['w'+k]){this.lane=clamp(this.lane+(k=='ArrowLeft'?-1:1),-1,1);}for(const k of['ArrowLeft','ArrowRight'])this['w'+k]=keys[k];
      if(swipe=='left'||swipe=='right')this.lane=clamp(this.lane+(swipe=='left'?-1:1),-1,1);if(!ptr.finger&&ptr.x!=this.px){this.px=ptr.x;this.lane=ptr.x<.38?-1:ptr.x>.62?1:0}
      jump=keys.ArrowUp||tap||swipe=='up';duck=keys.ArrowDown||swipe=='down'||!ptr.finger&&ptr.y>.86}
    else if(body){this.home??=.5;const p=(body.x-this.home)/Math.max(.07,body.w);if(this.lane==0?Math.abs(p)>.75:p*this.lane<.4)this.lane=Math.abs(p)>.75?Math.sign(p):0;jump=body.lift>.34;duck=body.lift<-.36;
      if(body.vis.lk&&body.vis.rk){const d=body.j.lk[1]-body.j.rk[1],s=d>.13?1:d<-.13?-1:0;if(s&&s!=this.foot){this.foot=s;this.turbo=Math.min(1.6,this.turbo+.42)}}}
    this.turbo=Math.max(0,this.turbo-dt*.8);const fast=this.turbo>.9;
    if(jump&&!this.air&&!this.held){this.air=.001;sfx.jump()}this.held=jump;if(this.air){this.air+=dt;if(this.air>AIR)this.air=0}this.low=duck&&!this.air?.55:Math.max(0,this.low-dt);
    const u=this.air/AIR,hop=this.air?4*u*(1-u)*1.05:0,k=(ROUND-this.left)/ROUND,sp=on?mix(7,13,k)*(fast?1.14:1)*(this.safe>.9?.55:1):0,go=sp*dt;
    if(on){this.left-=dt;if(this.left<=0||this.lives<=0){this.left=Math.max(0,this.left);this.done=true;return}this.dist+=go;const n=Math.min(2,(ROUND-this.left)/25|0);if(n>this.stage){this.stage=n;this.word={text:['','الغروب! أسرع','الليل! آخر مرحلة'][n],c:'#ffd02e',life:1.4};sfx.faster()}
      this.gap-=go;if(this.gap<0){this.gap=sp*mix(1.75,1.25,k)+2;this.row(FAR)}}
    this.road.offset.y+=go/8;for(const b of this.blocks){b.position.z+=go;if(b.position.z>11)b.position.z-=70.4}
    const L=SKY[this.stage],q=Math.min(1,dt*.9),s=this.scene;this.sky.material.color.lerp(L[0],q);s.fog.color.copy(this.haze).multiply(this.sky.material.color);s.background.copy(s.fog.color);this.sun.color.lerp(L[1],q);this.sun.intensity+=(L[2]-this.sun.intensity)*q;this.hemi.color.lerp(L[3],q);for(const m of this.homes){m.emissive.set('#ffb14a');m.emissiveMap=m.map;m.emissiveIntensity=(m.emissiveIntensity==1&&!this.lit?0:m.emissiveIntensity)+((this.stage==2?.55:0)-m.emissiveIntensity)*q}this.lit=true;
    this.x+=(this.lane*LANE-this.x)*Math.min(1,dt*11);
    for(const o of this.things){const z0=o.g.position.z;o.g.position.z+=go;const z=o.g.position.z;if(o.kind=='coin'&&o.g.children[0]){o.g.children[0].rotation.z+=dt*5;if(!o.got&&Math.abs(z)<.75&&Math.abs(o.lane*LANE-this.x)<.62&&hop>o.g.position.y-1.25){o.got=o.dead=true;this.coins+=fast?2:1;sfx.coin();this.sparks.burst(V(o.lane*LANE,1.1+o.g.position.y*.5,z),['#ffd02e','#fff3b0'],8,2,.035)}}
      else if(!o.got&&z0<.1&&z>=.1){o.got=true;const bad=o.kind=='jump'?hop<.42:o.kind=='duck'?!this.low:Math.abs(o.lane*LANE-this.x)<.85&&hop<.95;
        if(bad&&!this.safe){this.lives--;this.safe=1.5;this.shake=1;sfx.bump();this.word={text:{jump:'طفر فوكها!',duck:'انزل جواها!',crate:'غيّر مكانك!'}[o.kind],girl:{jump:'طفري فوكها!',duck:'انزلي جواها!',crate:'غيّري مكانج!'}[o.kind],c:'#fff',life:1.1}}}
      if(z>6)o.dead=true}
    this.things=this.things.filter(o=>!o.dead||(this.scene.remove(o.g),false));
    this.ph+=dt*(on?mix(11,15,k):0);this.crouch=(this.crouch||0)+((this.low?1:0)-(this.crouch||0))*Math.min(1,dt*13);this.me.g.visible=!(this.safe&&Math.sin(this.clock*34)>.3);this.me.set(this.pose(hop,this.crouch,!!this.air),dt);this.sparks.step(dt);
    const z=this.shake**2*.07;c.position.set(this.x*.55+Math.sin(this.clock*70)*z,2.75+hop*.2+Math.cos(this.clock*61)*z,c.aspect<1?4.8:4);c.lookAt(this.x*.6,1.15,-5)}
  pose(hop,cr,air){
    const s=Math.sin(this.ph),y=mix(BIG,.78,cr)+hop+(air?0:Math.abs(Math.cos(this.ph))*.06),f=-.1-cr*.22,P=(a,b,c=0)=>V(this.x+a,Math.max(.06,b),c),arm=d=>[P(d*.27,y-.24,f+d*s*.2+.06),P(d*.2,y-.2-d*s*.12,f-.2+d*s*.26),P(d*.17,y-.1-d*s*.14,f-.27+d*s*.28)],h=mix(BIG-.57,.42,cr)+hop,
      leg=(d,q)=>air?[P(d*.13,h-.18,d>0?-.34:-.1),P(d*.13,h-.42,d>0?-.2:.32)]:[P(d*.11,h-.33+Math.max(0,-q)*.12,-.08-q*.3-cr*.15),P(d*.11,.085+hop+Math.max(0,q)*.42,q*.42)],l=leg(-1,s),r=leg(1,-s),a=arm(-1),b=arm(1);
    return{head:P(0,y+.25,f-.05),ls:P(-.18,y,f),rs:P(.18,y,f),le:a[0],lw:a[1],li:a[2],re:b[0],rw:b[1],ri:b[2],lh:P(-.1,h),rh:P(.1,h),lk:l[0],la:l[1],rk:r[0],ra:r[1]}}
  render(){renderer().render(this.scene,this.cam)}
  end(){for(const o of Object.values(this.stuff)){o.map?.dispose();o.dispose()}for(const o of Object.values(this.geo))o.dispose();drop(this.scene)}
}
