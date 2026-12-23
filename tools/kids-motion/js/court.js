// Tennis and basketball.
import{T,renderer,fitView,mat,ink,paint,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V}from'./kid.js';
import{sfx}from'./sound.js';
import{rig,real,tall,text,pill,rad,M as SWM}from'./rig.js';
import{meadow,clock}from'./work.js';
const two=a=>({l:a,r:a}),sd=s=>s<0?'l':'r';
// Speed and stretch of both hands, in shoulder widths; only changes when the camera has a new picture.
export class Hands{
  constructor(){this.l={v:[0,0],sp:0,ext:0,de:0};this.r={v:[0,0],sp:0,ext:0,de:0}}
  step(b){if(!b||b.t===this.t)return this;const h=this.t?clamp(b.t-this.t,.012,.2):0;this.t=b.t;const cx=b.x/b.w,cy=b.y??b.lift;
    for(const s of'lr'){const o=this[s],q=[b.j[s+'w'][0],-b.j[s+'w'][1]],a=[cx+q[0],cy+q[1]],P=b.p,e=P?.ls?Math.hypot(...[0,1,2].map(i=>P[s+'w'][i]-P[s+'s'][i])):Math.hypot(b.j[s+'w'][0]-b.j[s+'s'][0],b.j[s+'w'][1]-b.j[s+'s'][1]);if(h&&o.a){o.v=[(a[0]-o.a[0])/h,(a[1]-o.a[1])/h];o.sp=Math.hypot(...o.v);o.de=(e-o.ext)/h}o.a=a;o.q=q;o.ext=e}return this}
}
/* ---------- tennis ---------- */
const HW=3.2,PZ=5.3,NET=.92,TO=7,HITT=.3;
export class Match{
  constructor(){this.p=[{x:0,pts:0},{x:0,pts:0}];this.ball=null;this.wait=1.4;this.server=0;this.rally=0;this.best=0;this.left=210;this.fx=[]}
  // side: 0 plays at +z, 1 at -z. Everything is kept from side 0; the view of side 1 is turned round.
  serve(){this.rally=0;const f=this.server;this.hit(f,rnd(-.5,.5),0,true);this.server^=1}
  hit(from,aim,q,serve){const a=this.p[from],to=from^1,s=from?-1:1,x0=serve?a.x+.3*s:this.ball.x,x1=clamp(aim,-1,1)*HW*.82;this.rally++;this.best=Math.max(this.best,this.rally);const pow=mix(1.75,1.12,clamp(q,0,1))*(serve?1.12:1)*(this.p[to].child?1.35:1);this.ball={from,to,t:0,T:pow,x0,x1,y0:serve?2:1.05,x:x0,y:1,z:s*PZ,q};this.fx.push(['hit',from,q])}
  at(t){const b=this.ball,u=t/b.T,s=b.from?-1:1,z=mix(s*PZ,-s*PZ,u),B=.74,y=u<B?mix(b.y0,.06,u/B)+4*(u/B)*(1-u/B)*(b.y0>1.5?.75:1.25-b.q*.35):.06+4*((u-B)/.52)*(1-(u-B)/.52)*1.02;return[mix(b.x0,b.x1,u),Math.max(.05,y),z]}
  point(to){this.p[to].pts++;this.fx.push(['point',to]);this.ball=null;this.wait=1.7;if(this.p[to].pts>=TO)this.over=true}
  step(dt){
    if(this.over)return;this.left-=dt;if(this.left<=0){this.left=0;this.over=true;return}
    if(!this.ball){if((this.wait-=dt)<0)this.serve();return}
    const b=this.ball,o=b.t;b.t+=dt;[b.x,b.y,b.z]=this.at(b.t);if(o/b.T<.74&&b.t/b.T>=.74)this.fx.push(['bounce',b.to]);
    const r=this.p[b.to];if(r.ai&&!b.seen&&b.t>b.T*.35){b.seen=true;const far=Math.abs(b.x1-r.x);b.ok=Math.random()<clamp(.97-r.ai*(b.q||0)*.32-far*.035-this.rally*.008,.3,.96)}
    if(r.ai){r.want=b.x1;if(b.ok&&b.t>=b.T)return this.hit(b.to,rnd(-1,1),rnd(.1,.55))}
    if(b.t>b.T+HITT)this.point(b.from)}
  // a person swings: returns how well it was timed, 0 to 1, or null
  swing(side,dir){const b=this.ball;if(!b||b.to!=side)return null;const d=b.t-b.T;if(d<-HITT*1.25||d>HITT)return null;const q=1-Math.abs(d)/(HITT*1.25);this.hit(side,clamp(dir+rnd(-.12,.12),-1,1),q*q);return q}
}
const racket=(s,c)=>{const g=new T.Group(),h=new T.Mesh(new T.CylinderGeometry(.017,.02,.24,10),mat('#3a2a22')),r=new T.Mesh(new T.TorusGeometry(.135,.015,8,32),mat(c)),n=new T.Mesh(new T.CircleGeometry(.13,28),new T.MeshBasicMaterial({color:'#fffaf0',transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));h.position.y=.1;r.position.y=n.position.y=.36;r.scale.y=n.scale.y=1.2;n.userData.plain=true;r.castShadow=true;g.add(h,r,n);ink(g,.006);s.add(g);return g};
const grip=(o,J,s)=>{const w=J[s+'w'],d=J[s+'i'].clone().sub(w).normalize();o.position.copy(J[s+'i']);o.quaternion.setFromUnitVectors(V(0,1,0),d)};
export class TennisGame{
  // o.match: shared by two players. o.side: which end of the court this player has.
  constructor(o){
    this.o=o;this.side=o.side||0;this.m=o.match||new Match;this.boss=!o.side;this.girl=/^jana/.test(o.who);this.k=tall(o.who);const me=this.m.p[this.side],ot=this.m.p[this.side^1];me.child=o.child;me.k=this.k;if(!o.match)ot.ai=o.opt.power=='high'?1.25:1;this.me=me;this.ot=ot;this.h=new Hands;this.clock=0;this.wordAt=[.2,.55];this.hits=0;
    const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(46,1.6,.1,90);meadow(s,-44,130);
    const put=(g,m,x,y,z)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);s.add(q);return q},ct=paint(1024,1536,(g,w,h)=>{g.fillStyle='#b9805a';g.fillRect(0,0,w,h);g.fillStyle='#c58d64';g.fillRect(w*.11,h*.09,w*.78,h*.82);for(let i=0;i<900;i++){g.globalAlpha=rnd(.05,.16);g.fillStyle=i%2?'#e0aa80':'#9c6844';g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),rnd(10,60),rnd(3,12),0,0,7);g.fill()}g.globalAlpha=1;g.strokeStyle='#fffaf0';g.lineWidth=11;g.strokeRect(w*.11,h*.09,w*.78,h*.82);for(const y of[.29,.71]){g.beginPath();g.moveTo(w*.11,h*y);g.lineTo(w*.89,h*y);g.stroke()}g.beginPath();g.moveTo(w/2,h*.29);g.lineTo(w/2,h*.71);g.stroke()});
    const fl=put(new T.PlaneGeometry(HW*2/.78,11.8/.82),new T.MeshBasicMaterial({map:ct,toneMapped:false}),0,.004,0);fl.rotation.x=-Math.PI/2;
    const net=paint(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#4b4038';g.lineWidth=2;for(let x=0;x<=w;x+=14){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=14){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.fillStyle='#fffaf0';g.fillRect(0,0,w,16)});put(new T.PlaneGeometry(HW*2+.9,NET),new T.MeshBasicMaterial({map:net,transparent:true,side:T.DoubleSide,toneMapped:false}),0,NET/2,0);
    for(const x of[-1,1]){const p=put(new T.CylinderGeometry(.05,.05,1.05,12),mat('#6b4a33'),x*(HW+.45),.52,0);p.castShadow=true;ink(p,.01)}
    this.kid=new Kid(s,o.who,true,false,.012);this.foe=new Kid(s,o.coach,false,false,.014);this.rk=racket(s,'#e8604f');this.rf=racket(s,'#5a9fdc');
    this.ball=put(new T.SphereGeometry(.085,18,14),mat('#d8ee4e',{emissive:'#5a6a00'}),0,-5,0);ink(this.ball,.012);this.sh=put(new T.CircleGeometry(.12,20),new T.MeshBasicMaterial({color:'#4a2c1a',transparent:true,opacity:.45}),0,.02,0);this.sh.rotation.x=-Math.PI/2;
    this.ring=put(new T.RingGeometry(.2,.26,32),new T.MeshBasicMaterial({color:'#fffaf0',transparent:true,opacity:.9}),0,.025,0);this.ring.rotation.x=-Math.PI/2;this.sparks=new Sparks(s,120);this.sw=1;this.fs=1;this.hand='r';this.say='يلا نلعب تنس'}
  get score(){return this.me.pts}get done(){return this.m.over}get left(){return this.m.left}
  chips(){return[['النقاط',`${this.me.pts} : ${this.ot.pts}`],['الوقت',clock(this.m.left)]]}
  update(dt,{body,ptr,tap,mouse,keys}){
    if(!fitView(this.cam))return;const m=this.m,me=this.me,ot=this.ot,s=this.side?-1:1,b=m.ball;this.clock+=dt;const on=dt&&(mouse||body);me.on=!!on;
    // move: the feet go to the ball by themselves for a good part, the person does the rest
    const mineBall=b&&b.to==this.side,want=mineBall?b.x1*s-(this.hand=='r'?.42:-.42):0;me.vx??=0;let x=me.vx,go=want*.72;
    if(mouse){const k=(keys.ArrowLeft?-1:0)+(keys.ArrowRight?1:0);go=k?x+k*1.2:mix(want,(ptr.x-.5)*HW*2,.35)}else if(body){this.home??=.5;go=want*.78+clamp((body.x-.5)/body.w,-1.6,1.6)*.45}
    if(mineBall&&b.t/b.T<.5)this.hand=b.x1*s-x<-.1?'l':'r';if(on)x+=clamp(go-x,-dt*4.6,dt*4.6);x=clamp(x,-HW,HW);const moved=Math.abs(x-me.vx);me.vx=x;me.x=x*s;this.ph=(this.ph||0)+moved*7;
    // the swing
    let sw=null;if(on){if(mouse){if(tap)sw={dir:clamp((ptr.x-.5)*2.4,-1,1),s:this.hand}}else{const h=this.h.step(body);this.cool=(this.cool||0)-dt;const f=h.r.sp>h.l.sp?'r':'l',o=h[f];if(o.sp>(this.o.child?3.2:4)&&this.cool<0&&o.q[1]>-1.5)sw={dir:clamp(o.v[0]/9,-1,1),s:f}}}
    if(sw){const q=m.swing(this.side,sw.dir*s);if(q!=null||mouse&&this.sw>.8){this.sw=0;this.hand=sw.s;this.cool=.45;if(q==null)sfx.whoosh()}if(q!=null){this.hits++;this.word={text:q>.8?'ضربة ممتازة!':q>.45?'حلوة!':'لحكت عليها',girl:q<=.45?'لحكتي عليها':null,c:q>.8?'#ffd02e':'#fff',life:.7}}}
    // the shared match runs once, when every person is there
    if(this.boss&&dt&&(ot.ai||ot.on!==false)&&on)m.step(dt);if(ot.ai){const w=ot.want||0;ot.vx=(ot.vx||0)+clamp(w*-s-(ot.vx||0),-dt*4.4,dt*4.4);ot.x=-s*ot.vx}
    for(const f of m.fx){if((f.seen??=[])[this.side])continue;f.seen[this.side]=true;const mine=f[1]==this.side;if(f[0]=='hit'){if(!mine)this.fs=0;if(this.boss){sfx.catch();if(f[2]>.6)sfx.punch()}}if(f[0]=='bounce'&&this.boss)sfx.tick();if(f[0]=='point'){if(mine){this.sparks.burst(V(0,2,PZ-3),['#ffd02e','#fff'],26,3,.04)}if(mine||!this.o.match)mine?sfx.star():sfx.oh();this.word={text:mine?'نقطة إلك!':'نقطة للخصم',girl:mine?'نقطة إلج!':null,c:mine?'#ffd02e':'#fff',life:1.2}}}
    m.fx=m.fx.filter(f=>!f.seen||f.seen.filter(Boolean).length<(this.o.match?2:1));
    this.sw=Math.min(1,this.sw+dt*3.2);this.fs=Math.min(1,this.fs+dt*3);const run=clamp(moved/(dt||1)/3,0,1),k=this.k;
    let J;if(body&&!mouse&&this.sw>=1){J=real(body,x,PZ+.35,k,true)}else J=this.stroke(this.sw,this.hand,x,PZ+.35,true,run,k);this.kid.set(J,dt);grip(this.rk,J,this.hand);
    const fx=-(this.ot.vx||0);this.foe.set(this.stroke(this.fs,'l',fx,-PZ-.35,false,0,ot.k||1),dt);grip(this.rf,this.foeJ,'l');
    const B=m.ball;this.ball.visible=this.sh.visible=!!B;this.ring.visible=!!B&&B.to==this.side;if(B){this.ball.position.set(B.x*s,B.y,B.z*s);this.sh.position.set(B.x*s,.02,B.z*s);const d=Math.max(0,1-B.t/B.T);this.ring.position.set(B.x1*s,.025,PZ);this.ring.scale.setScalar(1+d*2);const near=Math.abs(B.t-B.T)<HITT*.8;this.ring.material.color.set(near?'#7dff8a':'#fffaf0')}
    this.sparks.step(dt);const c=this.cam,n=c.aspect<1;c.fov=n?58:46;c.updateProjectionMatrix();c.position.set(x*.5,n?3.3:2.9,PZ+(n?5.4:4.7));c.lookAt(x*.25,.8,n?-1.2:-.4)}
  // p: 0 the hit, 1 ready again
  stroke(p,h,x,z,away,run,k){const d=h=='l'?-1:1,o=h=='l'?'r':'l',a=p<.45?p/.45:1,ph=this.ph||0,w=Math.sin(ph)*run,arm=p<1?[mix(.42,-.32,a),mix(-.12,.22,a),mix(.2,.36,Math.sin(a*Math.PI))]:[.2,-.2,.28],sp={k,h:.87,lean:.14,twist:p<1?d*mix(.5,-.7,a):0,arms:{[h]:arm,[o]:[.12,-.22,.25]},feet:{l:[.2,Math.max(0,w)*.18,w*.2],r:[.2,Math.max(0,-w)*.18,-w*.2]}};const J=rig(sp,x,z,away);if(!away)this.foeJ=J;return J}
  render(){renderer().render(this.scene,this.cam)}
  over2d(g,W,H,top){const b=this.m.ball,s=clamp(Math.min(W*.05,H*.042),16,40);if(b?.to==this.side&&Math.abs(b.t-b.T)<HITT*.8)text(g,this.girl?'اضربي!':'اضرب!',W/2,top+s*2.4,s*2,'#7dff8a');else if(!b)pill(g,this.girl?'استعدي':'استعد',W/2,top+s*1.8,s,'#fffaf0','#3a2a22')}
  result(w){const a=this.me.pts,b=this.ot.pts;return{n:a>b&&a-b>2?3:a>=b?2:1,h:a>b?w('فزت','فزتي')+` ${a} : ${b}`:a==b?`تعادل ${a} : ${b}`:`النتيجة ${a} : ${b}`,p:`${w('ضربت','ضربتي')} ${this.hits} كرة، وأطول تبادل ${this.m.best} ضربة.`}}
  end(){drop(this.scene)}
}
/* ---------- basketball ---------- */
const HOOP=3.05,RIM=.23,BR=.122,GR=9.8,SPOT=[[3.7,2],[4.7,2],[6.1,3]];
// The speed that suits a throw: found for the best angle of this distance, so the angle decides whether the ball goes in.
export const best=(d,h)=>45+Math.atan2(h,d)/rad/2+4;
export const pace=(d,h,a=best(d,h))=>{const q=a*rad,c=Math.cos(q);return Math.sqrt(GR*d*d/(2*c*c*Math.max(.05,d*Math.tan(q)-h)))};
export class HoopGame{
  constructor(o){
    this.o=o;this.girl=/^jana/.test(o.who);this.k=tall(o.who);this.score=0;this.in=0;this.shots=0;this.run=0;this.left=120;this.clock=0;this.spot=0;this.at=0;this.wait=0;this.h=new Hands;this.wordAt=[.62,.55];this.H=this.k<.9?2.5:HOOP;this.y0=1.98*this.k;
    const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(48,1.6,.1,90);meadow(s,-44,170);const put=(g,m,x,y,z)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;s.add(q);return q};
    const fl=put(new T.PlaneGeometry(11,13),new T.MeshBasicMaterial({toneMapped:false,map:paint(1024,1216,(g,w,h)=>{g.fillStyle='#c79a6b';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.globalAlpha=rnd(.05,.15);g.fillStyle=i%2?'#e0b88a':'#a87c50';g.fillRect(rnd(0,w),rnd(0,h),rnd(40,200),rnd(3,9))}g.globalAlpha=1;const u=w/11,cx=w/2,cy=1.5*u;g.strokeStyle='#fffaf0';g.lineWidth=9;g.strokeRect(cx-1.8*u,0,3.6*u,5.6*u);g.fillStyle='#b9764a88';g.fillRect(cx-1.8*u,0,3.6*u,5.6*u);g.beginPath();g.arc(cx,5.6*u,1.4*u,0,7);g.stroke();g.beginPath();g.arc(cx,cy,5.2*u,0,Math.PI);g.stroke()})}),0,.005,4.9);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
    const Y=this.H;ink(put(new T.CylinderGeometry(.09,.11,Y+.6,14),mat('#5d6b7d'),0,(Y+.6)/2,-1.15),.012);const arm=put(new T.BoxGeometry(.1,.1,.75),mat('#5d6b7d'),0,Y+.35,-.8);ink(arm,.01);
    const bd=put(new T.BoxGeometry(1.8,1.08,.05),[0,0,0,0,1,0].map(q=>q?mat('#fff',{map:paint(512,308,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.strokeStyle='#c9563f';g.lineWidth=14;g.strokeRect(8,8,w-16,h-16);g.strokeRect(w*.33,h*.38,w*.34,h*.46)})}):mat('#e9e0cd')),0,Y+.45,-.42);
    this.rim=put(new T.TorusGeometry(RIM,.02,10,40),mat('#e8604f'),0,Y,0);this.rim.rotation.x=Math.PI/2;ink(this.rim,.008);put(new T.BoxGeometry(.12,.05,.2),mat('#e8604f'),0,Y,-.32);
    const nt=paint(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fffaf0';g.lineWidth=5;for(let i=-4;i<20;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+64,h);g.stroke();g.beginPath();g.moveTo(i*16+64,0);g.lineTo(i*16,h);g.stroke()}});this.net=put(new T.CylinderGeometry(RIM,.14,.42,20,1,true),new T.MeshBasicMaterial({map:nt,transparent:true,side:T.DoubleSide,toneMapped:false}),0,Y-.22,0);
    const bt=paint(256,128,(g,w,h)=>{g.fillStyle='#e07b35';g.fillRect(0,0,w,h);g.strokeStyle='#3a251c';g.lineWidth=4;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();for(const x of[0,.25,.5,.75]){g.beginPath();g.moveTo(w*x+2,0);g.lineTo(w*x+2,h);g.stroke()}});this.ball=put(new T.SphereGeometry(BR,24,18),mat('#fff',{map:bt}),0,1,0);ink(this.ball,.009);
    this.kid=new Kid(s,o.who,true,false,.009);this.dots=[...Array(14)].map(()=>{const q=put(new T.SphereGeometry(.035,10,8),new T.MeshBasicMaterial({color:'#fffaf0',transparent:true,opacity:.9}),0,-9,0);q.castShadow=false;return q});this.sparks=new Sparks(s,160);this.sw=1;this.ang=55;this.say='يلا نرمي'}
  get d(){return SPOT[this.spot][0]*(this.k<.9?.78:1)}
  get want(){return best(this.d-.25,this.H-this.y0)}
  chips(){return[['النقاط',this.score],['السلات',`${this.in}/${this.shots}`],['الوقت',clock(this.left)]]}
  // a: degrees above the ground, side: degrees to the right, pow: 1 is the right strength
  shoot(a,side,pow=1){const v=pace(this.d-.25,this.H-this.y0)*pow,q=a*rad,z=side*rad;this.fly={p:V(this.X??0,this.y0,this.d-.25),v:V(Math.sin(z)*Math.cos(q)*v,Math.sin(q)*v,-Math.cos(z)*Math.cos(q)*v),t:0,a};this.shots++;this.sw=0;this.shown=Math.round(a);sfx.whoosh()}
  update(dt,{body,ptr,tap,mouse}){
    if(!fitView(this.cam)||this.done)return;this.clock+=dt;const on=dt&&(mouse||body),c=this.cam;if(on){this.left-=dt;if(this.left<=0){this.left=0;if(!this.fly){this.done=true;return}}}
    this.z=(this.z??this.d)+(this.d-(this.z??this.d))*Math.min(1,dt*4);const ready=!this.fly&&Math.abs(this.z-this.d)<.05,z=this.z,held=ready||!this.fly;this.sw=Math.min(1,this.sw+dt*1.7);
    let J,aim=null;if(mouse){const wob=Math.sin(this.clock*2.1)*(1+this.spot*.8);this.ang=clamp(mix(82,26,clamp((ptr.y-.12)/.76,0,1))+wob,24,84);const side=clamp((ptr.x-.5)*16,-8,8);aim=[this.ang,side];if(ready&&tap&&on&&this.left>0){this.shoot(this.ang,side)}J=this.pose(0,z)}
    else{if(body&&on){const h=this.h.step(body);this.cool=(this.cool||0)-dt;for(const s of'lr'){const o=h[s];if(!o.q)continue;if(o.q[1]<.25)this.low=true;if(ready&&this.low&&this.cool<0&&this.left>0&&o.q[1]>.55&&o.v[1]>1.6)this.lift={s,t:0,top:0}}
        // the ball leaves when the arm is up and stops speeding up; the direction of the arm gives the angle
        if(this.lift&&ready){const L=this.lift,o=h[L.s];L.t+=dt;L.top=Math.max(L.top,o.v[1]);if(o.q[1]>1&&(o.v[1]<L.top*.75||o.ext>1.25)||L.t>.45){const P=body.p?.ls?body.p:null,w=P?P[L.s+'w']:[body.j[L.s+'w'][0],-body.j[L.s+'w'][1],.5],sh=P?P[L.s+'s']:[body.j[L.s+'s'][0],0,0],el=Math.atan2(w[1]-sh[1],Math.max(.02,(w[2]-sh[2])*1.15))/rad,raw=clamp(el*.8,22,80);this.lift=null;this.low=false;this.cool=.7;const sd=clamp((w[0]-sh[0])*7,-7,7)*.55;this.shoot(mix(raw,this.want,.3),sd,clamp(.9+L.top*.018,.94,1.06))}}}
      J=body&&this.sw>=.6?real(body,0,z,this.k,true):this.pose(0,z)}
    this.kid.set(J,dt);const f=this.fly,B=this.ball;
    if(f){f.t+=dt;const o=f.p.clone(),st=4;for(let i=0;i<st;i++){const h=dt/st,y=f.p.y;f.v.y-=GR*h;f.p.addScaledVector(f.v,h);
        if(!f.bd&&f.p.z<-.395+BR&&f.v.z<0&&Math.abs(f.p.x)<.95&&f.p.y>this.H-.1&&f.p.y<this.H+1.05){f.bd=true;f.p.z=-.395+BR;f.v.z*=-.42;f.v.x*=.7;f.v.y*=.8;sfx.save()}
        if(!f.res&&f.v.y<0&&y>=this.H&&f.p.y<this.H){const r=Math.hypot(f.p.x,f.p.z);if(r<RIM-BR*.45||r<RIM+.03&&Math.random()<.55){f.res='in';f.v.multiplyScalar(.28);f.v.y=-2.2;f.p.x*=.4;f.p.z*=.4;const n=SPOT[this.spot][1],cl=r<.11&&!f.bd;this.in++;this.run++;this.score+=n;this.net.scale.set(1.12,1.25,1.12);sfx.net();sfx.star();this.sparks.burst(V(0,this.H-.3,.1),['#ffd02e','#fff','#e8604f'],24,2.6,.035);this.word={text:this.run>2?`${this.run} ورا بعض!`:cl?'نظيفة! +'+n:'دخلت! +'+n,c:'#ffd02e',life:1.1}}
          else if(r<RIM+BR+.05){f.res='rim';const u=1/(r||1);f.v.set(f.p.x*u*1.6,2.4,f.p.z*u*1.7);f.p.y=this.H+.03;sfx.clang()}else f.res='miss'}
        if(f.p.y<BR&&f.v.y<0){f.p.y=BR;f.v.y*=-.55;f.v.x*=.8;f.v.z*=.8;f.res??='miss';f.b=(f.b||0)+1;if(f.b<3)sfx.tick()}}
      B.position.copy(f.p);B.rotation.x-=dt*7;
      if(f.res&&!f.told&&f.res!='in'){f.told=true;this.run=0;const lo=f.a<this.want-5,hi=f.a>this.want+7;this.tip=lo?(this.girl?'الزاوية واطية، ارمي لفوك أكثر':'الزاوية واطية، ارمي لفوك أكثر'):hi?(this.girl?'الزاوية عالية، ارمي لكدام أكثر':'الزاوية عالية، ارمي لكدام أكثر'):f.res=='rim'?'قريبة! طقت بالحلقة':(this.girl?'وجّهيها للنص':'وجّهها للنص');this.say=this.tip}if(f.res=='in')this.tip=null;
      if(f.t>2.3||f.b>2||f.res&&f.t>1.9){this.fly=null;this.at++;if(this.at%4==0){this.spot=(this.spot+1)%3;this.word={text:SPOT[this.spot][1]==3?'مكان جديد: ثلاث نقاط!':'مكان جديد!',c:'#fff',life:1}}if(this.left<=0){this.done=true;return}}}
    else{const q=J.li.clone().add(J.ri).multiplyScalar(.5);if(J.li.distanceTo(J.ri)>.5)q.copy(J.ri.y>J.li.y?J.ri:J.li);q.z-=.07;B.position.lerp(q,held?Math.min(1,dt*18||1):1)}
    this.net.scale.lerp(V(1,1,1),Math.min(1,dt*6));this.sparks.step(dt);
    // mouse: the first part of the way is shown
    const v=pace(this.d-.25,this.H-this.y0);this.dots.forEach((o,i)=>{o.visible=!!aim&&ready;if(!aim)return;const t=.07+i*.034,q=aim[0]*rad,w=aim[1]*rad;o.position.set(Math.sin(w)*Math.cos(q)*v*t,this.y0+Math.sin(q)*v*t-GR/2*t*t,this.d-.25-Math.cos(w)*Math.cos(q)*v*t);o.scale.setScalar(1.2-i*.05)});
    const n=c.aspect<1;c.fov=n?64:50;c.updateProjectionMatrix();c.position.set(n?.5:1.25,2.05,z+(n?3.6:3.1));c.lookAt(n?.1:.25,n?2.15:1.95,0)}
  pose(x,z){const p=this.sw,u=p<.25?p/.25:p<.6?1:1-(p-.6)/.4;return rig({k:this.k,h:mix(.85,.925,u),lean:.06,hop:Math.sin(clamp(p/.5,0,1)*Math.PI)*.12,arms:{l:[mix(-.1,.05,u),mix(.12,.4,u),mix(.24,.18,u)],r:[mix(-.1,-.04,u),mix(.12,.45,u),mix(.24,.26,u)]},el:two([.3,-1,.2]),feet:two([.13,0,0])},x,z,true)}
  render(){renderer().render(this.scene,this.cam)}
  over2d(g,W,H,top){const s=clamp(Math.min(W*.05,H*.042),16,40),a=this.fly?this.shown:Math.round(this.ang),show=this.fly||!this.o.cam;
    // the angle, like a protractor
    if(show){const r=Math.min(W*.12,H*.13),x=W*.06+s,y=H*.62,w=this.want;g.lineWidth=r*.2;g.lineCap='butt';g.strokeStyle='#fffaf0';g.beginPath();g.arc(x,y,r,-Math.PI/2,0);g.stroke();g.strokeStyle='#6fae52';g.beginPath();g.arc(x,y,r,-(w+6)*rad,-(w-6)*rad);g.stroke();g.strokeStyle='#3a2a22';g.lineWidth=r*.07;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a*rad)*r*1.15,y-Math.sin(a*rad)*r*1.15);g.stroke();text(g,a+'°',x+r*.55,y+s*1.25,s*1.15)}
    const t=this.tip&&(!this.fly||this.fly.told)?this.tip:this.shots?'':this.o.cam?(this.girl?'ارفعي الكرة وارميها فوك راسج':'ارفع الكرة وارميها فوك راسك'):(this.girl?'حددي الزاوية واضغطي':'حدد الزاوية واضغط');if(t)pill(g,t,W/2,H-s*2.1,s,'#fffaf0','#3a2a22',W*.86)}
  result(w){const f=this.shots?this.in/this.shots:0;return{n:this.score>=30?3:this.score>=12?2:1,h:`${this.score} نقطة`,p:`${w('دخّلت','دخّلتي')} ${this.in} من ${this.shots} رمية (${Math.round(f*100)}%).`}}
  end(){drop(this.scene)}
}
