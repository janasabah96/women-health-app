// Street fight: three opponents attack one after the other. Punch, kick, guard, duck and step aside.
import{T,renderer,fitView,mat,ink,paint,picture,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V}from'./kid.js';
import{sfx}from'./sound.js';
import{rig,real,tall,text,mixSpec}from'./rig.js';
import{Hands}from'./court.js';
const two=a=>({l:a,r:a}),FOES=[['foe1','سامر',120,1.9,.95],['foe2','زيد',150,1.6,.85],['foe3','رعد',180,1.35,.75]],ROUND=75;
const GUARD={h:.87,lean:.1,feet:{l:[.17,0,.14],r:[.17,0,-.12]},arms:{l:[-.02,-.05,.27],r:[-.04,-.08,.2]}},
 HIT={h:.86,hz:-.12,lean:-.28,feet:GUARD.feet,arms:two([.22,-.18,.12])},DOWN={h:.2,hz:-.25,lean:.35,feet:two([.24,0,.55]),kn:two([.5,1,.4]),arms:two([.22,-.4,-.1])},SHUT={h:.86,lean:.16,feet:GUARD.feet,arms:two([-.12,.13,.24]),el:two([.3,-1,.3])},
 ATT={punch:[{...GUARD,twist:.5,lean:0,arms:{l:[-.02,.0,.26],r:[.16,-.02,-.12]},el:{l:[.4,-1,0],r:[1,-.2,-.6]}},{...GUARD,twist:-.55,lean:.3,hz:.22,arms:{l:[-.02,-.05,.2],r:[-.16,.06,.5]}}],
  swing:[{...GUARD,twist:.75,arms:{l:[-.02,-.02,.26],r:[.44,.12,-.1]},el:{l:[.4,-1,0],r:[1,.2,-.4]}},{...GUARD,twist:-.8,lean:.2,hz:.2,arms:{l:[.1,-.1,.1],r:[-.34,.12,.38]},el:{l:[.4,-1,0],r:[1,.2,0]}}],
  kick:[{...GUARD,lean:-.05,feet:{l:[.12,0,.05],r:[.2,.12,-.3]}},{...GUARD,h:.9,lean:-.35,hz:.05,feet:{l:[.1,0,.0],r:[.0,.95,.78]},kn:{l:[.2,0,1],r:[.1,.6,1]}}]};
const SAY={punch:['غطّي وجهك!','غطّي وجهج!','صد'],swing:['انزل!','انزلي!','جوه'],kick:['تحرّك للجنب!','تحرّكي للجنب!','جنب']};
export class FightGame{
  constructor(o){
    this.o=o;this.girl=/^jana/.test(o.who);this.k=tall(o.who);this.soft=o.child?.55:o.opt.power=='high'?1.25:1;this.score=0;this.n=0;this.hp=this.show=100;this.ko=0;this.hits=0;this.clock=0;this.combo=0;this.h=new Hands;this.wordAt=[.275,.42];this.arm={l:1,r:1};this.kick=1;this.dx=0;this.dy=0;this.bl=0;this.shake=0;this.flash=0;
    const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(42,1.6,.1,80);s.background=new T.Color('#e9d6bb');s.fog=new T.Fog('#ecdcc2',14,40);s.add(new T.HemisphereLight('#fff4e2','#a88f74',2.1));const l=new T.DirectionalLight('#ffe9c4',2.5);l.position.set(-4,7,5);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:22});s.add(l);
    // a quiet old street: two painted houses, a wall and a palm
    const flat=o=>new T.MeshBasicMaterial({toneMapped:false,...o}),fl=new T.Mesh(new T.PlaneGeometry(40,30),flat({map:paint(1024,1024,(g,w,h)=>{g.fillStyle='#d9c09a';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.globalAlpha=rnd(.06,.2);g.fillStyle=i%2?'#ecd8b4':'#c0a279';g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(12,60),rnd(3,12),0,0,7);g.fill()}})}));fl.rotation.x=-Math.PI/2;fl.position.set(0,-.01,-6);s.add(fl);const sh=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({color:'#5a3c2c',opacity:.34}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;sh.receiveShadow=true;s.add(sh);
    const art=picture('road.webp'),card=flat({map:art,alphaTest:.45,alphaToCoverage:true,side:T.DoubleSide,color:'#fff4e4'}),A={house1:[568,0,496,608,5.6],house2:[1072,0,512,448,4.3],palm:[0,632,496,720,6],stone:[504,632,608,192,1.05],bush:[1120,632,336,240,1.2]};
    const put=(n,x,z,k=1,d=1)=>{const[a,b,w,h,H]=A[n],g=new T.PlaneGeometry(H*w/h,H),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(a+u.getX(i)*w)/2048,1-(b+(1-u.getY(i))*h)/1360);g.translate(0,H/2-.03,0);const o=new T.Mesh(g,card);o.position.set(x,0,z);o.scale.set(k*d,k,1);s.add(o)};
    put('house1',-4.6,-7,1.1);put('house2',.3,-8,1.25);put('house1',5.4,-7.4,1.05,-1);put('palm',-7.8,-6,1.1);put('palm',8.6,-6.6,1);put('stone',-3,-5.4);put('stone',3.6,-5.6,1,-1);put('bush',-5.7,-5);put('bush',6,-5.1);
    const sky=new T.Mesh(new T.PlaneGeometry(70,26),flat({fog:false,map:paint(16,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#a9cfe0');q.addColorStop(1,'#f6e6cb');g.fillStyle=q;g.fillRect(0,0,w,h)})}));sky.position.set(0,11,-20);s.add(sky);
    this.kids=FOES.map(f=>{const k=new Kid(s,f[0],false,false);k.g.visible=false;return k});this.me=new Kid(s,o.who,true,false);this.sparks=new Sparks(s,160);this.next()}
  get foe(){return FOES[this.n]}
  next(){this.kids.forEach((k,i)=>k.g.visible=i==this.n);this.full=this.foe[2]*(this.o.child?.65:1);this.fh=this.fs=this.full;this.left=ROUND;this.st='come';this.t=0;this.cur=GUARD;this.fx=1.6;this.say=this.foe[1]}
  chips(){return[['الجولة',`${this.n+1}/3`],['الضربات',this.hits],['الوقت',Math.ceil(this.left)]]}
  hurt(d,at,big){
    if(this.st=='ko'||this.st=='come')return;const open=this.st=='rest'||this.st=='wind',shut=this.st=='idle'&&this.guard>0;if(shut){d*=.35;this.guard-=.25}else if(this.st=='rest')d*=1.5;
    this.fh=Math.max(0,this.fh-d);this.hits++;this.combo=this.clock-(this.lastHit||-9)<1.3?this.combo+1:1;this.lastHit=this.clock;this.score+=Math.round(d*2);this.sparks.burst(at,['#ffd02e','#fff',big?'#e8604f':'#fff'],big?26:14,big?3:2.1,.022);this.shake=big?.8:.35;sfx.punch();if(this.combo%5==0)this.word={text:`${this.combo} ضربات ورا بعض!`,c:'#ffd02e',life:.9};else if(shut)this.word={text:'صدّها!',c:'#fff',life:.5};else if(big)this.word={text:'رفسة قوية!',c:'#ffd02e',life:.7};
    if(!shut&&this.st!='hitme'){this.jolt=.26}if(big&&this.st=='wind'){this.st='rest';this.t=0}
    if(this.fh<=0){this.st='ko';this.t=0;this.ko++;this.score+=100+Math.round(this.hp);this.word={text:`غلبت ${this.foe[1]}!`,girl:`غلبتي ${this.foe[1]}!`,c:'#ffd02e',life:1.6};sfx.goal()}}
  update(dt,{body,ptr,tap,mouse,keys,swipe}){
    if(!fitView(this.cam)||this.done)return;const c=this.cam;this.clock+=dt;const on=dt&&(mouse||body);let punch=null,kick=false,side=0,low=0,block=false;
    // what the player does
    if(mouse){side=keys.ArrowLeft?-1:keys.ArrowRight?1:0;low=keys.ArrowDown?1:0;block=!!keys.ArrowUp;if(!ptr.finger||ptr.down){if(ptr.y>.84)low=1;else if(ptr.x<.13)side=-1;else if(ptr.x>.87)side=1;else if(ptr.y<.3&&ptr.y>.02)block=true}
      const free=!low&&!side&&!block;if(on&&tap&&free&&Math.min(this.arm.l,this.arm.r)>.55&&this.kick>.8){this.tn=(this.tn||0)+1;if(this.tn%4==0)kick=true;else punch=this.tn%2?'r':'l'}}
    else if(body){const h=this.h.step(body);this.home??=body.x;this.home+=(body.x-this.home)*Math.min(1,dt*.3);side=clamp((body.x-this.home)/body.w*1.5,-1.2,1.2);low=clamp(-body.lift*1.25,0,1.2);const near=s=>Math.hypot(body.j[s+'w'][0]-body.j.head[0],body.j[s+'w'][1]-body.j.head[1])<.85;block=near('l')&&near('r');
      if(on){for(const s of'lr'){const o=h[s];this.set??={};if(o.ext<.98)this.set[s]=true;if(this.set[s]&&o.ext>1.1&&o.q?.[1]>-.7&&(o.sp>2.2||o.de>2)&&this.arm[s]>.4){this.set[s]=false;punch=s}}
        if(body.vis.la&&body.vis.ra){const d=body.j.la[1]-body.j.ra[1];if(Math.abs(d)<.35)this.kset=true;if(this.kset&&Math.abs(d)>.75&&this.kick>.9){this.kset=false;kick=true;this.ks=d>0?'r':'l'}}}}
    for(const s of'lr')this.arm[s]=Math.min(1,this.arm[s]+dt*3.6);this.kick=Math.min(1,this.kick+dt*2);const q=Math.min(1,dt*11);this.dx+=(side-this.dx)*q;this.dy+=(low-this.dy)*q;this.bl+=((block?1:0)-this.bl)*q;
    const alive=this.st!='ko'&&this.st!='come';if(punch){this.arm[punch]=0;this.land={t:mouse?.09:.02,k:'p',s:punch};sfx.whoosh()}if(kick){this.kick=0;this.ks??='r';this.land={t:mouse?.2:.04,k:'k',s:this.ks};sfx.whoosh()}
    const X=-.62+this.dx*.42,fz=-.62;if(this.land&&(this.land.t-=dt)<0){const L=this.land;this.land=null;const d=L.s=='l'?-1:1;if(L.k=='p')this.hurt(5,V(this.fx+d*.06,1.5,fz+.2));else this.hurt(11,V(this.fx,1.15,fz+.2),true)}
    // what the opponent does
    const[,name,,gap,wind]=this.foe,K=this.o.child?1.45:this.o.opt.power=='high'?.85:1;let to=GUARD,sp=7;if(on)this.t+=dt;this.jolt=Math.max(0,(this.jolt||0)-dt);
    if(this.st=='come'){this.fx+=(.36-this.fx)*Math.min(1,dt*3);if(this.t>1.5){this.st='idle';this.t=0;this.guard=0;sfx.whistle();this.gapT=gap}}
    else if(this.st=='idle'){if(on)this.left-=dt;if(this.t>.4&&Math.random()<dt*.5&&this.guard<=0&&this.t<this.gapT*.5)this.guard=.8;this.guard=Math.max(0,this.guard-dt);if(this.guard>0)to=SHUT;if(this.t>this.gapT*K){this.st='wind';this.t=0;const a=['punch','swing','punch','kick','swing'];this.att=a[Math.random()*(this.n?5:3)|0];this.ok=false;this.gapT=gap*rnd(.75,1.25)}}
    else if(this.st=='wind'){if(on)this.left-=dt;to=ATT[this.att][0];if(this.t>wind*K){this.st='hitme';this.t=0;sfx.whoosh()}}
    else if(this.st=='hitme'){to=ATT[this.att][1];sp=20;const safe={punch:this.bl>.5||this.dy>.5||Math.abs(this.dx)>.55,swing:this.dy>.42||this.bl>.75,kick:Math.abs(this.dx)>.45||this.bl>.8}[this.att];if(safe)this.ok=true;
      if(this.t>.2){if(this.ok){this.score+=10;this.word={text:'صد ممتاز!',c:'#7dffb0',life:.7};sfx.star();this.st='rest'}else{const d=(this.att=='kick'?14:9)*this.soft*(1-this.bl*.4);this.hp=Math.max(0,this.hp-d);this.combo=0;this.flash=1;this.shake=1.1;sfx.bump();this.st='after';this.word={text:'آخ!',c:'#ff8a7d',life:.6}}this.t=0}}
    else if(this.st=='after'){if(this.t>.5){this.st='idle';this.t=0}}
    else if(this.st=='rest'){to={...GUARD,lean:.35,arms:two([.1,-.42,.12])};if(this.t>1.05){this.st='idle';this.t=0}}
    else if(this.st=='ko'){to=DOWN;sp=5;if(this.t>2.4){if(this.n>=2){this.done=true;return}this.n++;this.hp=Math.min(100,this.hp+30);this.next();return}}
    if(alive&&(this.hp<=0||this.left<=0)){this.left=Math.max(0,this.left);if(this.hp>0&&this.hp/100>this.fh/this.full){this.fh=.01;this.hurt(1,V(this.fx,1.4,fz))}else{this.done=true;return}}
    if(this.jolt>0){to=HIT;sp=24}this.cur=mixSpec(this.cur,to,Math.min(1,dt*sp));const b=Math.sin(this.clock*5)*.012,f={...this.cur,h:this.cur.h+(this.st=='ko'?0:b)};if(this.st=='come'){const w=Math.sin(this.clock*9);f.feet={l:[.12,Math.max(0,w)*.1,w*.15],r:[.12,Math.max(0,-w)*.1,-w*.15]}}
    this.kids[this.n].set(rig(f,this.fx,fz),dt);
    // the player, seen from behind
    const mz=.62;let J;if(body&&!mouse)J=real(body,X,mz,this.k,true);else{let s=mixSpec(GUARD,SHUT,this.bl);s={...s,h:s.h-this.dy*.3+b,lean:s.lean+this.dy*.35,side:this.dx*.18};for(const a of'lr'){const t=this.arm[a],r=t<1?Math.sin(Math.min(1,t*1.15)*Math.PI):0;if(r>0){s.arms={...s.arms,[a]:s.arms[a].map((v,i)=>mix(v,[-.1,.08,.52][i],r))};s.twist=(a=='l'?1:-1)*.4*r}}if(this.kick<1){const r=Math.sin(this.kick*Math.PI),a=this.ks;s.feet={...s.feet,[a]:[.02,.85*r,.75*r-.1]};s.lean-=.3*r;s.kn={...s.kn,[a]:[.1,.6,1]}}s.k=this.k;J=rig(s,X,mz,true)}
    this.me.g.visible=true;this.me.set(J,dt);this.sparks.step(dt);this.show+=(this.hp-this.show)*Math.min(1,dt*4);this.fs+=(this.fh-this.fs)*Math.min(1,dt*4);this.shake=Math.max(0,this.shake-dt*3);this.flash=Math.max(0,this.flash-dt*2.4);
    const n=c.aspect<1,z=this.shake*.035;c.fov=n?50:42;c.updateProjectionMatrix();c.position.set(.3+this.dx*.1+Math.sin(this.clock*80)*z,1.75+Math.cos(this.clock*71)*z,n?4.5:3.9);c.lookAt(-.03+this.dx*.05,n?1.12:1.16,-.4)}
  render(){renderer().render(this.scene,this.cam)}
  over2d(g,W,H,top){
    // health bars, like a street fighting game
    const s=clamp(Math.min(W*.045,H*.042),15,36),m=W*.025,w=(W-m*2-s*2.6)/2,h=s*.95,y=top+s*.5,bar=(x,v,tr,d,nm,col)=>{g.fillStyle='#3a2a22';g.beginPath();g.roundRect(x-3,y-3,w+6,h+6,h*.4);g.fill();g.fillStyle='#fffaf0';g.beginPath();g.roundRect(x,y,w,h,h*.3);g.fill();const fill=(k,c)=>{if(k<=.004)return;g.save();g.beginPath();g.roundRect(x,y,w,h,h*.3);g.clip();g.fillStyle=c;g.fillRect(d>0?x:x+w*(1-k),y,w*k,h);g.restore()};fill(tr,'#f0b84a');fill(v,v<.3?'#d8452f':col);text(g,nm,d>0?x+w-s*.2:x+s*.2,y+h+s*1.12,s*1.02,'#fff','#3a2a22',d>0?'right':'left')};
    bar(m,this.hp/100,this.show/100,-1,this.girl?'جنى':'أنس','#4f8a3c');bar(W-m-w,this.fh/this.full,this.fs/this.full,1,this.foe[1],'#4f8a3c');text(g,'ضد',W/2,y+h*.95,s*1.1,'#ffd02e');
    if(this.st=='wind'||this.st=='hitme'){const a=SAY[this.att],u=Math.min(W*.055,H*.06),x=W/2,Y=H*.9,k=this.st=='wind'?1-this.t/(this.foe[4]*(this.o.child?1.45:1)):0,ok={punch:this.bl>.5||Math.abs(this.dx)>.55,swing:this.dy>.42,kick:Math.abs(this.dx)>.45}[this.att];text(g,a[this.girl?1:0],x,Y,u*1.15,ok?'#7dff8a':'#ffd02e');g.fillStyle='#3a2a2299';g.fillRect(x-u*2.4,Y+u*.45,u*4.8,u*.24);g.fillStyle=ok?'#7dff8a':'#ffd02e';g.fillRect(x-u*2.4,Y+u*.45,u*4.8*clamp(k,0,1),u*.24)}
    else if(this.st=='rest')text(g,this.girl?'هسه اضربي!':'هسه اضرب!',W/2,H*.9,Math.min(W*.055,H*.06)*1.15,'#fff');
    if(this.flash){g.fillStyle=`rgba(232,96,79,${this.flash*.28})`;g.fillRect(0,0,W,H)}}
  result(w){return{n:Math.max(1,this.ko),h:this.ko==3?w('غلبتهم كلهم!','غلبتيهم كلهم!'):`${w('غلبت','غلبتي')} ${this.ko} من 3`,p:`${this.hits} ضربة، و${w('نقاطك','نقاطج')} ${this.score}.`}}
  end(){drop(this.scene)}
}
