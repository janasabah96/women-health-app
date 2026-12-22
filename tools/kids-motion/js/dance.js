// Copy the coach's pose on the beat.
import{T,renderer,fitView,mat,paint,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V,person,BIG}from'./kid.js';
import{Music,sfx}from'./sound.js';
const BPM=104,FIRST=8,EVERY=2,COUNT=40,rad=Math.PI/180;
// Each arm: angle of the upper arm and of the forearm. 0 hangs down, 90 points out to the side, 180 points up. Last number: which leg moves.
const POSE=[[[172,178],[172,178],0],[[92,92],[92,92],0],[[92,178],[92,178],0],[[42,-62],[172,178],1],[[172,178],[42,-62],-1],[[140,140],[140,140],2],[[92,92],[42,-62],1],[[42,-62],[92,92],-1],[[92,178],[92,5],1],[[92,5],[92,178],-1],[[42,-62],[42,-62],2],[[140,140],[35,35],1],[[35,35],[140,140],-1]];
const arm=(p,d)=>{const e=[d*(.5+Math.sin(p[0]*rad)*.78),Math.cos(p[0]*rad)*.78],w=[e[0]+d*Math.sin(p[1]*rad)*.74,e[1]+Math.cos(p[1]*rad)*.74];return[e,w,[w[0]+d*Math.sin(p[1]*rad)*.3,w[1]+Math.cos(p[1]*rad)*.3]]};
const shape=(p,bounce=0)=>{const l=arm(p[0],-1),r=arm(p[1],1),k=p[2],s=k==2?.3:0;return{lift:-bounce-(k==2?.35:0),vis:{lw:1,rw:1,lh:1,rh:1,lk:1,rk:1,la:1,ra:1},j:{head:[0,-.72],ls:[-.5,0],rs:[.5,0],le:l[0],lw:l[1],li:l[2],re:r[0],rw:r[1],ri:r[2],lh:[-.28,1.58],rh:[.28,1.58],lk:[-.34-s-(k==-1?.42:0),2.55-(k==-1?.12:0)],rk:[.34+s+(k==1?.42:0),2.55-(k==1?.12:0)],la:[-.38-s-(k==-1?.85:0),3.5-bounce-(k==2?.35:0)],ra:[.38+s+(k==1?.85:0),3.5-bounce-(k==2?.35:0)]}}};
const blend=(a,b,t)=>{const o={lift:mix(a.lift,b.lift,t),vis:b.vis,j:{}};for(const k in b.j)o.j[k]=[mix(a.j[k][0],b.j[k][0],t),mix(a.j[k][1],b.j[k][1],t)];return o};
// 1 when both arms point the same way as the coach's, 0 when they point the opposite way.
export function match(b,p){
  let sum=0;for(const s of'lr'){if(!b.vis[s+'w'])continue;const d=s=='l'?-1:1,q=p[s=='l'?0:1],a=b.j;for(const[i,f,t]of[[0,s+'s',s+'e'],[1,s+'e',s+'w']]){const x=a[t][0]-a[f][0],y=a[t][1]-a[f][1],n=Math.hypot(x,y)||1;sum+=Math.max(0,1-Math.acos(clamp((x*d*Math.sin(q[i]*rad)+y*Math.cos(q[i]*rad))/n,-1,1))/1.35)}}return sum/4}
export class DanceGame{
  constructor(level,who){
    this.pos=0;this.wordAt=[.2,.62];this.score=0;this.good=0;this.perfect=0;this.combo=0;this.clock=0;this.total=COUNT;this.i=0;this.best=0;this.song=new Music(BPM);this.list=[];let last=-1;for(let i=0;i<COUNT;i++){let n;do n=Math.random()*(i<8?6:POSE.length)|0;while(n==last);last=n;this.list.push({p:POSE[n],at:FIRST+i*EVERY})}
    const s=this.scene=new T.Scene();s.background=new T.Color('#2a2358');s.fog=new T.Fog('#2a2358',9,26);this.cam=new T.PerspectiveCamera(40,1.6,.1,60);s.add(new T.HemisphereLight('#ffffff','#5a4f8a',1.6));
    const key=new T.SpotLight('#fff4e0',130,20,.6,.5,1.6);key.position.set(2,7,6);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.001;s.add(key,key.target);
    const fl=new T.Mesh(new T.CircleGeometry(16,64),mat('#3a3170',{roughness:.7}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s.add(fl);
    const w=new T.Mesh(new T.PlaneGeometry(40,18),new T.MeshBasicMaterial({fog:false,map:paint(1024,512,(g,w,h)=>{g.fillStyle='#2a2358';g.fillRect(0,0,w,h);const q=g.createRadialGradient(w/2,h*.68,20,w/2,h*.68,330);q.addColorStop(0,'#5a4fa3');q.addColorStop(1,'#2a235800');g.fillStyle=q;g.fillRect(0,0,w,h)})}));w.position.set(0,5,-7);s.add(w);
    this.rings=[];for(const r of[.62,.62]){const o=new T.Mesh(new T.RingGeometry(r,r+.05,56),new T.MeshBasicMaterial({color:'#ffd02e',transparent:true,opacity:.5}));o.rotation.x=-Math.PI/2;o.position.y=.01;s.add(o);this.rings.push(o)}
    this.coach=new Kid(s,'coach',false,false);this.me=new Kid(s,who,false,false);this.sparks=new Sparks(s,240);this.cur=shape(POSE[10]);this.mine=null}
  mark(q,x){
    const[text,c,p]=q>1?['ممتاز!','#ffd02e',3]:q>0?['حلو!','#7dffb0',1]:['','',0];this.last=q;if(p){this.combo++;this.good++;if(p==3)this.perfect++;this.score+=p*10+(this.combo>4?5:0);sfx.star();this.sparks.burst(V(x,1.9,.4),['#ffd02e','#fff'],p*4,3,.035);this.word={text:this.combo%8==0?`${this.combo} ورا بعض!`:text,c,life:.7}}else this.combo=0}
  update(dt,{body,tap,mouse}){
    const v=fitView(this.cam);if(!v)return;const c=this.cam,wide=c.aspect>1.05;this.clock+=dt;const on=dt&&(mouse||body);if(on&&!this.on){this.on=true;this.song.start()}
    if(on){this.pos+=dt*BPM/60;this.song.run(this.pos)}
    const cx=wide?.95:0,px=wide?-.95:0,n=this.list[this.i];
    if(n){const off=(this.pos-n.at)*60/BPM;
      if(mouse){if(tap&&!n.done&&Math.abs(off)<.34){n.done=true;this.mark(Math.abs(off)<.14?2:1,px)}}
      else if(body&&off>-.35){const m=match(body,n.p);if(m>this.best)this.best=m;if(this.best>.84&&off>-.12&&!n.done){n.done=true;this.mark(2,px)}}
      if(off>.36){if(!n.done)this.mark(!mouse&&this.best>.62?1:0,px);this.best=0;this.i++}}
    else if(this.pos>FIRST+COUNT*EVERY+1){this.done=true;return}
    // the coach arrives in the pose a little before the beat, so it can be copied
    let k=this.i;if(this.list[k+1]&&this.pos>this.list[k].at+.45)k++;const to=this.list[k]&&this.pos>FIRST-3?this.list[k].p:POSE[10],b=Math.abs(Math.cos(this.pos*Math.PI))*.16;this.cur=blend(this.cur,shape(to,0),Math.min(1,dt*9));const show={...this.cur,lift:this.cur.lift-b,j:{...this.cur.j}};for(const f of['la','ra','lk','rk'])show.j[f]=[show.j[f][0],show.j[f][1]-b*(f[1]=='a'?1:.5)];
    this.coach.set(person(show,cx,0,1.44,1),dt);
    let J=null;if(wide){if(mouse){this.mine??=shape(POSE[10]);const t=n?.done||this.last&&this.i&&this.pos-this.list[this.i-1].at<1?(n?.done?n:this.list[this.i-1]).p:POSE[10];this.mine=blend(this.mine,shape(t),Math.min(1,dt*11));J=person({...this.mine,lift:this.mine.lift-b*.6},px,.2,BIG,1)}else if(body)J=person(body,px+clamp((body.x-.5)*1.4,-.5,.5),.2,BIG,1)}this.me.g.visible=!!J;if(J)this.me.set(J,dt);
    const beat=1-this.pos%1;this.rings.forEach((o,i)=>{o.position.x=i?px:cx;o.visible=!i||!!J&&wide;o.scale.setScalar(1.08-beat*.08);o.material.opacity=.2+beat*.4});this.sparks.step(dt);
    const d=wide?6.1:5.4/Math.max(.62,Math.min(1,c.aspect*1.25));c.position.set(Math.sin(this.clock*.3)*.2,1.75,d);c.lookAt(0,wide?.88:.7,0)}
  render(){renderer().render(this.scene,this.cam)}
  // Upcoming poses travel towards the ring; right to left reading, so they arrive from the left.
  over2d(g,W,H){
    const r=Math.min(W*.1,H*.092),y=H-r*1.45,X=W>H?W*.72:W*.78,gap=r*2.5,s=1+.1*Math.max(0,1-(this.pos%1)*3);g.fillStyle='#1d1747';g.fillRect(0,y-r*1.4,W,r*2.9);
    for(let i=Math.min(this.list.length-1,this.i+5);i>=this.i;i--){const o=this.list[i],x=X-(o.at-this.pos)/EVERY*gap;if(x<-r||x>X+gap*.4)continue;const now=i==this.i;g.fillStyle=o.done?'#3ddc84':now?'#fff':'#d9ccff';g.beginPath();g.arc(x,y,r,0,7);g.fill();this.man(g,x,y+r*.02,r*.27,o.p,'#1d1147')}
    g.lineWidth=r*.13;g.strokeStyle='#ffd02e';g.beginPath();g.arc(X,y,r*1.13*s,0,7);g.stroke()}
  man(g,x,y,u,p,c){const j=shape(p).j,P=q=>[x+q[0]*u,y+(q[1]-1.25)*u*.82];g.strokeStyle=g.fillStyle=c;g.lineCap=g.lineJoin='round';g.lineWidth=u*.42;const L=(...k)=>{g.beginPath();k.forEach(n=>g.lineTo(...P(j[n])));g.stroke()};L('ls','le','lw');L('rs','re','rw');L('ls','rs','rh','lh','ls');L('lh','lk','la');L('rh','rk','ra');g.beginPath();g.rect(...P([-.4,.1]),u*.8,u*1.2);g.fill();g.beginPath();g.arc(...P([0,-.75]),u*.44,0,7);g.fill()}
  end(){this.song.stop();drop(this.scene)}
}
