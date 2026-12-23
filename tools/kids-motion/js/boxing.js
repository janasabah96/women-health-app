// Pad work with a coach: hit the red pad with the right hand and the blue one with the left, and dodge his swings.
import{T,renderer,fitView,mat,paint,ink,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V}from'./kid.js';
import{sfx}from'./sound.js';
const ROUND=70,MZ=-.42,CZ=-2,PZ=-1.3,EYE=1.5,COL={l:'#4a86cf',r:'#e8604f'};
export class BoxingGame{
  constructor(level,who){
    this.score=0;this.wordAt=[.93,.55];this.hits=0;this.lives=5;this.left=ROUND;this.combo=0;this.clock=0;this.next=.8;this.count=0;this.target=null;this.swing=null;this.dx=0;this.dy=0;this.shake=0;this.flash=0;
    const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(58,1.6,.05,60);s.background=new T.Color('#2b2748');s.fog=new T.Fog('#2b2748',9,24);
    s.add(new T.HemisphereLight('#eef0ff','#a08a9c',2.3));const key=new T.SpotLight('#fff1d6',60,16,.75,.5,1.6);key.position.set(1.5,6,1.2);key.target.position.set(0,1,CZ);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.001;s.add(key,key.target);
    const M=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;s.add(o);return o};
    const mt=paint(1024,1024,(g,w,h)=>{g.fillStyle='#4f7fb8';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'#0002':'#fff1';g.fillRect(rnd(0,w),rnd(0,h),3,3)}g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(w/2,h/2,300,0,7);g.stroke();});
    M(new T.PlaneGeometry(8,8),mat('#fff',{map:mt,roughness:.85}),0,0,CZ).rotation.x=-Math.PI/2;
    const rope=['#e8604f','#fff6e2','#4a86cf'];for(const[i,y]of[.55,1.05,1.55].entries()){const m=mat(rope[i],{roughness:.45});M(new T.CylinderGeometry(.035,.035,8,10),m,0,y,CZ-3).rotation.z=Math.PI/2;for(const x of[-4,4])M(new T.CylinderGeometry(.035,.035,8,10),m,x,y,CZ+1).rotation.x=Math.PI/2}
    for(const x of[-4,4]){M(new T.CylinderGeometry(.12,.12,2,14),mat('#e9edf5'),x,1,CZ-3);M(new T.BoxGeometry(.36,1.4,.36),mat(x<0?'#e8604f':'#4a86cf'),x*.96,1.05,CZ-2.9)}
    const crowd=paint(2048,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#2b2748');q.addColorStop(1,'#4a4270');g.fillStyle=q;g.fillRect(0,0,w,h);for(let r=0;r<9;r++)for(let x=0;x<w;x+=34){const X=x+rnd(-7,7),Y=120+r*44+rnd(-5,5),b=52+r*6;g.fillStyle=`rgb(${b+rnd(0,12)},${b-4},${b+34+rnd(0,10)})`;g.beginPath();g.arc(X,Y,11,0,7);g.fill();g.beginPath();g.roundRect(X-17,Y+10,34,40,12);g.fill();if(Math.random()<.05){g.fillStyle='#fffbe0';g.beginPath();g.arc(X+12,Y-4,3,0,7);g.fill()}}});
    M(new T.CylinderGeometry(13,13,8,40,1,true,Math.PI*.6,Math.PI*.8),new T.MeshBasicMaterial({map:crowd,side:T.DoubleSide,fog:false}),0,3,0);
    for(const x of[-4.5,-1.5,1.5,4.5]){const c=M(new T.ConeGeometry(1.5,8,28,1,true),new T.MeshBasicMaterial({color:x*x<4?'#fff3c9':'#7fa8ff',transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}),x,4.2,CZ-4.5);c.rotation.z=x*.05;M(new T.SphereGeometry(.22,14,10),new T.MeshBasicMaterial({color:'#fffbe8',fog:false}),x,7.9,CZ-4.5)}
    this.coach=new Kid(s,'coach',false,false);this.me=new Kid(s,who,true,false);for(const q of'lr')this.me.parts[q].hand.visible=false;
    const pad=c=>{const g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.19,.17,.09,30),mat(c,{roughness:.4})),b=new T.Mesh(new T.TorusGeometry(.18,.028,10,34),mat('#fff')),d=new T.Mesh(new T.CircleGeometry(.075,24),new T.MeshBasicMaterial({color:'#fff'}));a.rotation.x=Math.PI/2;d.position.z=.05;a.castShadow=true;d.userData.plain=true;g.add(a,b,d);ink(g,.007);s.add(g);return g};
    this.pads={l:pad(COL.l),r:pad(COL.r)};
    const glove=(c,d)=>{const g=new T.Group(),m=mat(c,{roughness:.28}),add=(geo,mm,x,y,z)=>{const o=new T.Mesh(geo,mm);o.position.set(x,y,z);g.add(o);return o};add(new T.SphereGeometry(.105,24,18),m,0,0,0).scale.set(1,.95,1.15);add(new T.SphereGeometry(.05,16,12),m,-d*.085,.015,-.01).scale.set(.8,1,1.5);add(new T.CylinderGeometry(.066,.062,.09,22),mat('#fff'),0,0,.14).rotation.x=Math.PI/2;g.scale.setScalar(1.12);ink(g,.007);s.add(g);return g};
    this.gloves={l:glove(COL.l,-1),r:glove(COL.r,1)};this.g={l:V(-.24,1.24,-.8),r:V(.24,1.24,-.8)};this.spd={l:0,r:0};this.pd={l:V(-.35,1.35,PZ),r:V(.35,1.35,PZ)};this.sparks=new Sparks(s)}
  plan(){
    this.count++;const k=(ROUND-this.left)/ROUND;
    if(this.count%5==0){this.swing={kind:['duck','l','r'][Math.random()*3|0],t:0,T:mix(1.35,.95,k)};sfx.whoosh();return}
    const s=Math.random()<.5?'l':'r',d=s=='l'?-1:1,cross=Math.random()<.25*k;this.target={s,x:d*(cross?-.62:1)*rnd(.68,.98)*this.reach,y:EYE+rnd(-.12,.4),t:0,T:mix(1.9,1.15,k)}}
  update(dt,{body,ptr,tap,mouse,keys}){
    const v=fitView(this.cam);if(!v)return;const c=this.cam,a=c.aspect;if(v=='new'){c.fov=a<1?66:46;c.updateProjectionMatrix()}this.clock+=dt;this.shake=Math.max(0,this.shake-dt*3);this.flash=Math.max(0,this.flash-dt*2);
    const hw=Math.tan(c.fov*Math.PI/360)*3.1*a;this.reach=clamp(hw*.66,.3,.82);const on=dt&&(mouse||body);
    let lean=0,low=0,go={};
    if(mouse){lean=keys.ArrowLeft?-1:keys.ArrowRight?1:clamp((ptr.x-.5)*3,-1,1);low=keys.ArrowDown?1:clamp((ptr.y-.62)*4,0,1);const w=V((ptr.x-.5)*2,1-ptr.y*2,.5).unproject(c).sub(c.position),m=(PZ-c.position.z)/(w.z||-1),x=clamp(c.position.x+w.x*m,-1.3,1.3),y=clamp(c.position.y+w.y*m,.8,2.2),s=this.target?.s||(ptr.x<.5?'l':'r');const q=this.dx*.3;go={l:V(q-.24,1.24-this.dy*.36,-.8),r:V(q+.24,1.24-this.dy*.36,-.8)};go[s]=V(x,y,-1.16)}
    else if(body){this.home??=body.x;this.home+=(body.x-this.home)*Math.min(1,dt*.25);lean=clamp((body.x-this.home)/body.w+body.j.head[0]*.5,-1.2,1.2);low=clamp(-body.lift,0,1.2);
      for(const s of'lr'){const q=body.j[s+'i'],n=Math.hypot(...q);go[s]=body.vis[s+'w']?V(clamp(q[0]/1.7,-1.2,1.2)*this.reach,EYE-.05-q[1]*.4,-.74-Math.min(.42,n*.24)):V(s=='l'?-.26:.26,1.1,-.75)}}
    for(const s of'lr')if(go[s]){const p=this.g[s],o=p.clone();p.lerp(go[s],Math.min(1,dt*(mouse?26:20)));this.spd[s]=dt?Math.hypot(p.x-o.x,p.y-o.y)/dt:0}
    this.dx+=(lean-this.dx)*Math.min(1,dt*10);this.dy+=(low-this.dy)*Math.min(1,dt*10);
    if(on){this.left-=dt;if(this.left<=0||this.lives<=0){this.left=Math.max(0,this.left);this.done=true;return}
      if(!this.target&&!this.swing&&(this.next-=dt)<0)this.plan()}
    const t=this.target;if(t){t.t+=on?dt:0;const pop=Math.min(1,t.t*6);this.pd[t.s].lerp(V(t.x,t.y,PZ),Math.min(1,dt*13));
      for(const s of'lr'){const p=this.g[s],near=Math.hypot(p.x-t.x,p.y-t.y);if(pop==1&&near<.2&&(this.spd[s]>.9||tap)){
        if(s!=t.s){if(!t.told){t.told=true;this.word={text:t.s=='r'?'الإيد اليمين!':'الإيد اليسار!',c:COL[t.s],life:.8}}continue}
        const fast=1-t.t/t.T;this.hits++;this.combo++;const pts=10+Math.round(fast*10)+(this.combo>4?5:0);this.score+=pts;this.sparks.burst(V(t.x,t.y,PZ+.1),['#ffd02e','#fff',COL[s]],26,2.4,.02);this.pd[s].z=PZ-.35;this.shake=.5;sfx.punch();this.word=this.combo%5==0?{text:`${this.combo} ضربات ورا بعض!`,c:'#ffd02e',life:1}:{text:fast>.6?'سريعة!':'+'+pts,c:'#fff',life:.6};this.target=null;this.next=mix(.45,.15,1-this.left/ROUND);break}}
      if(this.target&&t.t>t.T){this.target=null;this.combo=0;this.next=.3;sfx.oh()}}
    const w=this.swing;if(w){w.t+=on?dt:0;const p=w.t/w.T;if(w.kind=='duck'?this.dy>.42:w.kind=='l'?this.dx<-.36:this.dx>.36)w.ok=p>.55||w.ok;
      if(p>.8&&!w.hiss){w.hiss=1;sfx.whoosh()}if(p>=1){this.swing=null;this.next=.45;if(w.ok){this.score+=15;this.word={text:'تفادي ممتاز! +15',c:'#7dffb0',life:.9};sfx.star()}else{this.lives--;this.combo=0;this.shake=1.2;this.flash=1;this.word={text:'انتبه!',c:'#ff8a7d',life:.8};sfx.bump()}}}
    this.stance(dt);this.stand(dt);this.sparks.step(dt);
    for(const s of'lr'){const o=this.gloves[s],p=this.g[s],d=s=='l'?-1:1;o.position.copy(p);o.lookAt(this.elbow[s]);const q=this.pads[s],k=this.pd[s];if(!(t&&this.target&&t.s==s))k.lerp(V(d*.34,1.32+Math.sin(this.clock*3+d)*.02,CZ+.42),Math.min(1,dt*7));q.position.copy(k);q.scale.setScalar(this.target&&t.s==s?1.18+Math.sin(this.clock*12)*.04:1);q.lookAt(c.position)}
    const z=this.shake*.03;c.position.set(this.dx*.12+Math.sin(this.clock*80)*z,2.52+Math.cos(this.clock*71)*z,1.72);c.lookAt(this.dx*.05,1.36,PZ)}
  // the friend, back to us: the gloves lead and the body follows
  stand(){
    const X=this.dx*.42,low=this.dy*.42,b=Math.sin(this.clock*5)*.015,y=1.34-low+b,P=(x,Y,z=0)=>V(X+x,Y,MZ+z),l=this.g.l,r=this.g.r,tw=clamp((l.z-r.z)*.35,-.12,.12),S={l:P(-.17,y,tw),r:P(.17,y,-tw)},W={},E=this.elbow={};
    for(const s of'lr'){const d=s=='l'?-1:1,g=this.g[s],n=g.clone().sub(S[s]),len=n.length();if(len>.78)S[s].addScaledVector(n,(len-.78)/len*.5);W[s]=g.clone().addScaledVector(g.clone().sub(S[s]).normalize(),-.13);const e=E[s]=S[s].clone().lerp(W[s],.5),k=Math.sqrt(Math.max(0,.1-len*len/4));e.x+=d*k*.6;e.y-=k*.75}
    const h=.77-low*.75;this.me.set({head:P(clamp((l.x+r.x)*.02,-.05,.05)-this.dx*.03,y+.25,-.05),ls:S.l,rs:S.r,le:E.l,re:E.r,lw:W.l,rw:W.r,li:l.clone(),ri:r.clone(),lh:P(-.1,h),rh:P(.1,h),lk:P(-.19,.43-low*.2,-.14-low*.2),rk:P(.2,.43-low*.2,-.05-low*.2),la:P(-.2,.085,-.1),ra:P(.23,.085,.14)})}
  stance(dt){
    const b=Math.sin(this.clock*4)*.025,w=this.swing,p=w?w.t/w.T:0,hit=w?Math.max(0,(p-.72)/.28):0,back=w?Math.min(1,p/.5)*(1-hit):0,P=(x,y,z=0)=>V(x+b*1.2,y,CZ+z),l=this.pd.l.clone(),r=this.pd.r.clone();
    if(w){if(w.kind=='duck'){r.set(mix(1.25,-1.2,hit),EYE+.22,mix(CZ+.3,PZ+.55,Math.sin(hit*Math.PI)));if(!hit)r.set(mix(.4,1.25,back),EYE+.15,CZ+.2)}
      else{const s=w.kind=='l'?1:-1,q=s>0?r:l;q.set(s*mix(.3,.24,hit),EYE+mix(0,.02,hit)+back*.1,mix(CZ+.3-back*.35,PZ+.75,hit))}this.pd.l.lerp(l,.5);this.pd.r.lerp(r,.5)}
    const y=1.46+b,S={l:P(-.21,y),r:P(.21,y)},E=s=>{const d=s=='l'?-1:1,q=this.pd[s],m=S[s].clone().lerp(q,.5);m.x+=d*.12;m.y-=.14;return m},W=s=>this.pd[s].clone().add(V(0,0,-.09));
    this.coach.set({head:P(b,y+.27,.03),ls:S.l,rs:S.r,le:E('l'),re:E('r'),lw:W('l'),rw:W('r'),li:W('l').add(V(0,.1,0)),ri:W('r').add(V(0,.1,0)),lh:P(-.11,.88),rh:P(.11,.88),lk:P(-.2,.47,.1),rk:P(.2,.47,.02),la:P(-.24,.085,.05),ra:P(.24,.085,-.12)},dt)}
  render(){renderer().render(this.scene,this.cam)}
  over2d(g,W,H){
    const S=Math.min(W,H),pr=p=>{const q=p.clone().project(this.cam);return[(q.x+1)/2*W,(1-q.y)/2*H]};
    const t=this.target;if(t){const[x,y]=pr(V(t.x,t.y,PZ+.05)),k=1-t.t/t.T,e=pr(V(t.x,t.y+.25,PZ+.05)),r=Math.abs(e[1]-y);g.lineWidth=S*.016;g.strokeStyle='#fff5';g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.strokeStyle=COL[t.s];g.lineCap='round';g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*k);g.stroke()}
    const w=this.swing;if(w&&w.t/w.T<.95){const p=w.t/w.T,a=w.kind=='duck'?Math.PI/2:w.kind=='l'?Math.PI:0,x=W*(w.kind=='l'?.2:w.kind=='r'?.8:.5),y=H*(w.kind=='duck'?.76:.55),u=S*.11,m=Math.sin(this.clock*11)*u*.2;g.save();g.translate(x+Math.cos(a)*m,y+Math.sin(a)*m);g.rotate(a);g.fillStyle=w.ok?'#3ddc84':'#ffd02e';g.strokeStyle='#2b2748';g.lineWidth=u*.16;g.lineJoin='round';g.beginPath();[[-1,-.42],[.1,-.42],[.1,-1],[1.1,0],[.1,1],[.1,.42],[-1,.42]].forEach(q=>g.lineTo(q[0]*u,q[1]*u));g.closePath();g.stroke();g.fill();g.restore();
      g.font=`400 ${S*.085}px Lalezar,Tahoma`;g.textAlign='center';g.direction='rtl';g.lineWidth=S*.018;g.strokeStyle='#2b2748';g.fillStyle='#fff';const s=w.kind=='duck'?'جوه':w.kind=='l'?'يسار':'يمين';g.strokeText(s,x,y-u*1.35);g.fillText(s,x,y-u*1.35)}
    if(this.flash){g.fillStyle=`rgba(255,40,30,${this.flash*.3})`;g.fillRect(0,0,W,H)}}
  end(){drop(this.scene)}
}
