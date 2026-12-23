// Endless run along a painted village lane: change lane, jump, duck, collect coins.
import{T,renderer,fitView,mat,paint,ink,horizon,picture,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V,BIG}from'./kid.js';
import{sfx}from'./sound.js';
const ROUND=75,LANE=1.25,FAR=-62,AIR=.78;
// Painted pieces on road.webp: x, y, width, height in pixels, then height in metres.
const ART={"tree": [0, 0, 560, 624, 6.6], "house1": [568, 0, 496, 608, 5.6], "house2": [1072, 0, 512, 448, 4.3], "palm": [0, 632, 496, 720, 6.4], "stone": [504, 632, 608, 192, 1.05], "bush": [1120, 632, 336, 240, 1.35], "daisies": [1464, 632, 304, 176, 0.72], "lamp": [1776, 632, 160, 416, 2.7]},GLOW={"house1": [[120.0, 237.6, 56.0, 89.6], [280.0, 237.6, 56.0, 89.6], [288.0, 517.6, 60.8, 96.0]], "house2": [[120.0, 333.6, 62.4, 96.0], [336.0, 333.6, 62.4, 96.0]], "lamp": [[43.2, 145.6, 32.0, 43.2]]};
const TINT=['#ffffff','#ffd2ae','#7482bd'].map(c=>new T.Color(c));
const SKY=[['#ffffff','#fff1d2',2.7,'#eef6ff'],['#ffcfae','#ffc48a',2.6,'#ffdcc2'],['#4a5a9c','#a9baff',1.7,'#7f8cc8']].map(([a,b,c,d])=>[new T.Color(a),new T.Color(b),c,new T.Color(d)]);
export class RunGame{
  constructor(level,who,opt=null){
    // opt: the forest run for grown-ups, {power:'mid'|'high', child, k}
    const F=this.F=opt;this.R=F?180:ROUND;
    this.wordAt=[.24,.8];this.left=this.R;this.clock=0;this.dist=0;this.coins=0;this.lives=F?Infinity:5;this.steps=0;this.lane=0;this.x=0;this.air=0;this.low=0;this.things=[];this.gap=16;this.stage=0;this.safe=0;this.turbo=0;this.ph=0;this.shake=0;
    const s=this.scene=new T.Scene();s.background=new T.Color('#cfe3ea');s.fog=new T.Fog('#cfe3ea',30,64);this.sky=horizon(s,-63,150);this.sky.position.y-=7.5;this.haze=new T.Color('#cfe3ea');this.cam=new T.PerspectiveCamera(56,1.6,.1,90);if(F){this.haze.set('#c3d9b0');s.fog.near=14;s.fog.far=56}
    this.hemi=new T.HemisphereLight('#dff1ff','#8a7050',2.3);const l=this.sun=new T.DirectionalLight('#fff3d6',2.6);l.position.set(-6,10,5);l.target.position.set(0,0,-4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;Object.assign(l.shadow.camera,{left:-8,right:8,top:10,bottom:-14,near:1,far:40});s.add(this.hemi,l,l.target);
    this.paintOn=new T.Color('#fff');const flat=(o={})=>{const m=new T.MeshBasicMaterial({toneMapped:false,...o});m.color=this.paintOn;return m};
    const wrap=(t,x,y)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);return t},lay=(w,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(w,72),m);o.rotation.x=-Math.PI/2;o.position.set(0,y,-30);s.add(o);return o};
    this.grass=wrap(picture('grass.webp'),12,12);lay(72,flat({map:this.grass}),-.02);
    // a sandy lane of flat stones; the grass grows over its edges
    this.road=wrap(paint(768,1024,(g,w,h)=>{
      const R=[],edge=d=>{const p=[];for(let y=0;y<=h;y+=16)p.push([(d<0?0:w)-d*(62+16*Math.sin(y/h*Math.PI*6)+9*Math.sin(y/h*Math.PI*14+d)),y]);return p};
      g.beginPath();for(const q of[...edge(-1),...edge(1).reverse()])g.lineTo(...q);g.save();g.clip();g.fillStyle='#dcc190';g.fillRect(0,0,w,h);
      for(let i=0;i<520;i++){g.globalAlpha=rnd(.1,.3);g.fillStyle=['#efdcae','#c6a570','#e6cd9b','#b9966a'][i%4];const y=rnd(0,h),x=rnd(40,w-40),a=rnd(14,46);for(const o of[-h,0,h]){g.beginPath();g.ellipse(x,y+o,a,a*.32,rnd(-.2,.2),0,7);g.fill()}}
      if(F){g.globalAlpha=.55;g.fillStyle='#a97f55';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.globalAlpha=rnd(.35,.8);g.fillStyle=['#8fae5a','#c98a4b','#7d9a45','#d9b27c'][i%4];const x=rnd(70,w-70),y=rnd(20,h-20);g.beginPath();g.ellipse(x,y,rnd(5,11),rnd(3,5),rnd(0,3),0,7);g.fill()}}
      g.globalAlpha=1;for(let j=0;j<(F?0:11);j++)for(let i=0;i<6;i++){if(Math.random()<.2)continue;const x=110+i*108+(j%2)*34+rnd(-12,12),y=(j+.5)*h/11+rnd(-7,7),a=rnd(38,50),b=rnd(27,35);if(x>w-92)continue;const e=[...Array(9)].map((_,k)=>rnd(.88,1.06)),P=(k,f=1,o=0)=>[x+Math.cos(k*.698)*a*e[k%9]*f,y+Math.sin(k*.698)*b*e[k%9]*f+o],blob=(f,o)=>{g.beginPath();for(let k=0;k<9;k++){const q=P(k,f,o),n=P(k+1,f,o),m=[(q[0]+n[0])/2,(q[1]+n[1])/2];k?g.quadraticCurveTo(...q,...m):g.moveTo(...[(P(8,f,o)[0]+q[0])/2,(P(8,f,o)[1]+q[1])/2]);if(!k)g.quadraticCurveTo(...q,...m)}g.closePath()};
        g.fillStyle='#a98a62';blob(1.03,5);g.fill();g.fillStyle=['#cfc3ac','#c3b599','#d9cdb4','#bdb3a2'][(i*3+j)%4];blob(1,0);g.fill();g.fillStyle='#f3ead255';blob(.62,-6);g.fill();if((i+j)%4==0){g.fillStyle='#8fae5a66';g.beginPath();g.ellipse(x+a*.4,y+b*.4,a*.4,b*.3,0,0,7);g.fill()}}
      g.restore();g.lineCap='round';for(const d of[-1,1])for(let y=0;y<h;y+=3){const x=(d<0?0:w)-d*(66+16*Math.sin(y/h*Math.PI*6)+9*Math.sin(y/h*Math.PI*14+d))+rnd(-14,14);g.strokeStyle=['#6f9c40','#86b14c','#a3c65c','#5d8a38'][Math.random()*4|0];g.lineWidth=rnd(3,6);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-9,9)+d*-4,y-rnd(12,30));g.stroke()}}),1,9);
    lay(LANE*3+2.1,flat({map:this.road,transparent:true,depthWrite:false}),0);const sh=lay(30,new T.ShadowMaterial({color:'#33406b',opacity:.34}),.012);sh.receiveShadow=true;
    // painted cards on both sides; the left side is the mirror picture
    const art=picture('road.webp'),card=flat({map:art,alphaTest:.45,alphaToCoverage:true,side:T.DoubleSide});this.lights=new T.MeshBasicMaterial({color:'#ffc765',transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide});
    const geo={};for(const n in ART){const[x,y,w,h,H]=ART[n],W=H*w/h,g=geo[n]=new T.PlaneGeometry(W,H),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(x+u.getX(i)*w)/2048,1-(y+(1-u.getY(i))*h)/1360);g.translate(0,H/2-.03,0)}
    const put=(g,n,x,z,d,k=1)=>{const o=new T.Mesh(geo[n],card);o.position.set(x*d,0,z);o.scale.set(d*k,k,1);o.castShadow=n=='tree'||n=='palm'||n=='lamp';g.add(o);const[,,w,h,H]=ART[n];for(const[a,b,c,e]of GLOW[n]||[]){const l=new T.Mesh(new T.PlaneGeometry(c*H/h,e*H/h),this.lights);l.position.set((a-w/2)*H/h,H-.03-(b-e/2)*H/h,.02);o.add(l)}return o};
    this.blocks=[];for(let i=0;i<11;i++)for(const d of[-1,1]){const g=new T.Group(),q=(i*2+(d>0?3:0))%8;
      if(F){put(g,'tree',rnd(4.5,5.2),0,d,rnd(.95,1.25));put(g,'tree',rnd(7.6,8.6),-2.8,-d,rnd(1.1,1.4)).position.x*=-1;put(g,'tree',rnd(11.5,13),1.2,d,rnd(1.2,1.5));if(q%2)put(g,'bush',rnd(3.4,3.8),2.4,d,rnd(.7,1.05));put(g,'daisies',rnd(2.8,3.2),rnd(-2,-1),d,rnd(.6,.85));if(q%3==0)put(g,'bush',5.9,3,-d,1.1).position.x*=-1;g.position.z=8-i*6.4;s.add(g);this.blocks.push(g);continue}
      if(q==0||q==5)put(g,'house1',5.4,0,-d);else if(q==2||q==7)put(g,'house2',5.6,0,-d);else if(q==4||q==1)put(g,'tree',5.3,0,d,rnd(.88,1.05));else{put(g,'palm',4.7,0,d,rnd(.9,1.08));put(g,'house2',9.2,-1.5,-d,.9)}
      if(q%3==1)put(g,'stone',4.4,2.1,d);else put(g,'bush',rnd(3.5,3.9),2.3,d,rnd(.75,1));put(g,'daisies',rnd(2.75,3.1),rnd(-2,-1),d,rnd(.7,.95));put(g,'daisies',rnd(3,3.6),3.1,-d,.8).position.x=d*rnd(2.9,3.4);
      if(i%3==(d>0?0:1))put(g,'lamp',2.75,1,d);
      g.position.z=8-i*6.4;s.add(g);this.blocks.push(g)}
    // a few leaves on the wind
    const lf=new T.PlaneGeometry(.13,.07);this.leaves=[...Array(16)].map((_,i)=>{const o=new T.Mesh(lf,new T.MeshBasicMaterial({color:['#fff3d6','#a9cb63','#f2b45c'][i%3],side:T.DoubleSide,toneMapped:false}));o.position.set(rnd(-5,5),rnd(.4,4),rnd(-16,2));o.userData.p=rnd(0,7);s.add(o);return o});
    this.stuff={wood:mat('#a9744a'),red:mat('#a9744a'),white:mat('#d9b27c'),coin:mat('#ffcf3f',{emissive:'#6b4a00'}),cloth:mat('#fff',{side:T.DoubleSide,map:paint(1024,192,(g,w,h)=>{g.fillStyle='#9a72b8';g.fillRect(0,0,w,h);g.fillStyle='#ffd02e';for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x,h);g.lineTo(x+32,h-34);g.lineTo(x+64,h);g.fill()}g.fillStyle='#fff';g.font='400 116px Lalezar,Tahoma';g.textAlign='center';g.fillText('انزل',w/2,122)})}),
      crate:mat('#fff',{roughness:.8,map:paint(256,256,(g,w,h)=>{g.fillStyle='#c98a4b';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=i%2?'#bd7e40':'#d39655';g.fillRect(0,i*51,w,49)}g.strokeStyle='#7d4c20';g.lineWidth=22;g.strokeRect(11,11,w-22,h-22);g.beginPath();g.moveTo(16,16);g.lineTo(w-16,h-16);g.stroke()})})};
    this.geo={coin:new T.CylinderGeometry(.24,.24,.06,26),box:new T.BoxGeometry(1.05,1.05,1.05),post:new T.CylinderGeometry(.06,.06,1,10),bar:new T.BoxGeometry(LANE*3,.2,.12),cloth:new T.PlaneGeometry(LANE*3+.2,.72)};
    if(F){this.stuff.log=mat('#fff',{map:paint(512,128,(g,w,h)=>{g.fillStyle='#8a5f3c';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=i%2?'#6d4829':'#a87a50';g.lineWidth=rnd(2,5);const y=rnd(0,h),x=rnd(0,w);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(40,130),y+rnd(-4,4));g.stroke()}g.fillStyle='#86b14c';for(let i=0;i<9;i++){g.beginPath();g.ellipse(rnd(0,w),rnd(0,h*.4),rnd(18,46),rnd(6,13),0,0,7);g.fill()}})});this.stuff.rock=mat('#b9b2a4');this.stuff.leaf=mat('#7fa648');this.geo.log=new T.CylinderGeometry(.24,.27,LANE*3+.7,16);this.geo.rock=new T.DodecahedronGeometry(.6,1);this.geo.leaf=new T.SphereGeometry(.34,10,8)}
    this.me=new Kid(s,who,true,false);this.sparks=new Sparks(s)}
  get score(){return(this.dist|0)+this.coins*5}
  put(kind,z,lane=0){
    const g=new T.Group(),S=this.stuff,add=(geo,m,x,y,sy=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,0);o.scale.y=sy;o.castShadow=true;g.add(o);return o};
    if(this.F&&kind!='coin'){if(kind=='jump')add(this.geo.log,S.log,0,.25).rotation.z=Math.PI/2;if(kind=='crate')add(this.geo.rock,S.rock,lane*LANE,.42).scale.set(1,.95,.8);if(kind=='duck'){add(this.geo.log,S.log,0,1.72).rotation.z=Math.PI/2;for(const x of[-2.1,2.1])add(this.geo.post,S.wood,x,.95,1.9).scale.set(2.4,1.9,2.4);for(let i=0;i<7;i++)add(this.geo.leaf,S.leaf,-1.8+i*.6,1.62-i%2*.16).scale.set(1.1,.55,.7)}}
    else if(kind=='jump'){for(const x of[-1.7,1.7])add(this.geo.post,S.white,x,.35,.7);for(const y of[.62,.32]){add(this.geo.bar,y>.5?S.red:S.white,0,y)}for(let x=-1.5;x<=1.6;x+=.75)add(this.geo.box,S.white,x,.62).scale.set(.26,.2,.13)}
    else if(kind=='duck'){for(const x of[-1.95,1.95])add(this.geo.post,S.wood,x,1.15,2.3);add(this.geo.cloth,S.cloth,0,1.62)}
    else if(kind=='crate')add(this.geo.box,S.crate,lane*LANE,.525);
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
      if(body.vis.lk&&body.vis.rk){const d=body.j.lk[1]-body.j.rk[1],s=d>.13?1:d<-.13?-1:0;if(s&&s!=this.foot){this.foot=s;this.steps++;this.turbo=Math.min(1.6,this.turbo+.42)}}}
    this.turbo=Math.max(0,this.turbo-dt*.8);const fast=this.turbo>.9;
    if(jump&&!this.air&&!this.held){this.air=.001;sfx.jump()}this.held=jump;if(this.air){this.air+=dt;if(this.air>AIR)this.air=0}this.low=duck&&!this.air?.55:Math.max(0,this.low-dt);
    const u=this.air/AIR,hop=this.air?4*u*(1-u)*1.05:0,k=(this.R-this.left)/this.R,F=this.F,sp=on?(F?(F.power=='high'?mix(8,11.5,k):mix(5.6,7.4,k))*(F.child?.8:1)*(mouse?1:mix(.2,1.12,Math.min(1,this.turbo))):mix(6.3,10.5,k))*(fast?1.14:1)*(this.safe>.9?.55:1):0,go=sp*dt;
    if(on){this.left-=dt;if(this.left<=0||this.lives<=0){this.left=Math.max(0,this.left);this.done=true;return}this.dist+=go;const n=F?+(k>.5):Math.min(2,(this.R-this.left)/25|0);if(n>this.stage){this.stage=n;this.word={text:F?'نص الطريق!':['','الغروب! أسرع','الليل! آخر مرحلة'][n],c:'#ffd02e',life:1.4};sfx.faster()}
      this.gap-=go;if(this.gap<0){this.gap=sp*mix(2.6,2.1,k)+2;this.row(FAR);if(F&&F.power!='high')this.gap*=1.35}}
    this.road.offset.y+=go/8;this.grass.offset.y+=go/6;for(const o of this.leaves){const p=o.position,t=this.clock+o.userData.p;p.z+=go*.8+dt*.5;p.x+=Math.sin(t*1.3)*dt*.7+dt*.25;p.y+=Math.cos(t*1.9)*dt*.4-dt*.12;o.rotation.set(t*1.7,t,t*.8);if(p.z>.8||p.y<.1||p.x>6)p.set(rnd(-6,4),rnd(1.2,4.4),rnd(-18,-8))}for(const b of this.blocks){b.position.z+=go;if(b.position.z>11)b.position.z-=70.4}
    const L=SKY[this.stage],q=Math.min(1,dt*.9),s=this.scene;this.sky.material.color.lerp(L[0],q);s.fog.color.copy(this.haze).multiply(this.sky.material.color);s.background.copy(s.fog.color);this.sun.color.lerp(L[1],q);this.sun.intensity+=(L[2]-this.sun.intensity)*q;this.hemi.color.lerp(L[3],q);this.paintOn.lerp(TINT[this.stage],q);this.lights.opacity+=((this.stage==2?.9:0)-this.lights.opacity)*q;this.me.tone(this.paintOn);
    this.x+=(this.lane*LANE-this.x)*Math.min(1,dt*11);
    for(const o of this.things){const z0=o.g.position.z;o.g.position.z+=go;const z=o.g.position.z;if(o.kind=='coin'&&o.g.children[0]){o.g.children[0].rotation.z+=dt*5;if(!o.got&&Math.abs(z)<.75&&Math.abs(o.lane*LANE-this.x)<.62&&hop>o.g.position.y-1.25){o.got=o.dead=true;this.coins+=fast?2:1;sfx.coin();this.sparks.burst(V(o.lane*LANE,1.1+o.g.position.y*.5,z),['#ffd02e','#fff3b0'],8,2,.035)}}
      else if(!o.got&&z0<.1&&z>=.1){o.got=true;const bad=o.kind=='jump'?hop<.42:o.kind=='duck'?!this.low:Math.abs(o.lane*LANE-this.x)<.85&&hop<.95;
        if(bad&&!this.safe){this.lives--;this.safe=1.5;this.shake=1;sfx.bump();this.word={text:{jump:'طفر فوكها!',duck:'انزل جواها!',crate:'غيّر مكانك!'}[o.kind],girl:{jump:'طفري فوكها!',duck:'انزلي جواها!',crate:'غيّري مكانج!'}[o.kind],c:'#fff',life:1.1}}}
      if(z>6)o.dead=true}
    this.things=this.things.filter(o=>!o.dead||(this.scene.remove(o.g),false));
    this.ph+=dt*(on?mix(11,15,k):0);this.crouch=(this.crouch||0)+((this.low?1:0)-(this.crouch||0))*Math.min(1,dt*13);this.me.g.visible=!(this.safe&&Math.sin(this.clock*34)>.3);this.me.set(this.pose(hop,this.crouch,!!this.air),dt);this.sparks.step(dt);
    const z=this.shake**2*.07;c.position.set(this.x*.55+Math.sin(this.clock*70)*z,2.75+hop*.2+Math.cos(this.clock*61)*z,c.aspect<1?4.8:4);c.lookAt(this.x*.6,1.15,-5)}
  chips(){return[['المسافة',(this.dist|0)+' م'],['النقود',this.coins],['الوقت',`${Math.ceil(this.left)/60|0}:${(''+Math.ceil(this.left)%60).padStart(2,'0')}`]]}
  result(w){return{n:this.dist>=(this.F.power=='high'?1300:900)?3:this.dist>=500?2:1,h:`${w('ركضت','ركضتي')} ${this.dist|0} متر`,p:`${w('جمعت','جمعتي')} ${this.coins} من النقود${this.steps?`، و${this.steps} خطوة`:''}.`}}
  pose(hop,cr,air){
    const s=Math.sin(this.ph),y=mix(BIG,.78,cr)+hop+(air?0:Math.abs(Math.cos(this.ph))*.06),f=-.1-cr*.22,P=(a,b,c=0)=>V(this.x+a,Math.max(.06,b),c),arm=d=>[P(d*.27,y-.24,f+d*s*.2+.06),P(d*.2,y-.2-d*s*.12,f-.2+d*s*.26),P(d*.17,y-.1-d*s*.14,f-.27+d*s*.28)],h=mix(BIG-.57,.42,cr)+hop,
      leg=(d,q)=>air?[P(d*.13,h-.18,d>0?-.34:-.1),P(d*.13,h-.42,d>0?-.2:.32)]:[P(d*.11,h-.33+Math.max(0,-q)*.12,-.08-q*.3-cr*.15),P(d*.11,.085+hop+Math.max(0,q)*.42,q*.42)],l=leg(-1,s),r=leg(1,-s),a=arm(-1),b=arm(1);
    return{head:P(0,y+.25,f-.05),ls:P(-.18,y,f),rs:P(.18,y,f),le:a[0],lw:a[1],li:a[2],re:b[0],rw:b[1],ri:b[2],lh:P(-.1,h),rh:P(.1,h),lk:l[0],la:l[1],rk:r[0],ra:r[1]}}
  render(){renderer().render(this.scene,this.cam)}
  end(){for(const o of Object.values(this.stuff)){o.map?.dispose();o.dispose()}for(const o of Object.values(this.geo))o.dispose();drop(this.scene)}
}
