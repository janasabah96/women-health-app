// Games with a trainer: strength, the 10 minute challenge, yoga and the skipping rope.
import{T,renderer,fitView,mat,picture,horizon,Sparks,drop,mix,clamp}from'./world.js';
import{Kid,V}from'./kid.js';
import{Music,sfx}from'./sound.js';
import{rig,real,track,tall,mixSpec,dumbbell,inHand,Rope,text,pill,back,rad,centre}from'./rig.js';
import{MOVES,AREAS,TEN,Counter}from'./moves.js';
const wave=t=>(1-Math.cos(t*Math.PI*2))/2;
// A quiet meadow: painted hills, grass, and a plain mat under every person.
export function meadow(s,far=-34,w=80){
  s.background=new T.Color('#cfe3ea');s.fog=new T.Fog('#dfe9d2',22,60);const h=horizon(s,far,w);h.position.y-=w*.052;s.add(new T.HemisphereLight('#eef6ff','#a89c78',2));
  const l=new T.DirectionalLight('#fff3d6',2.5);l.position.set(-4,8,6);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-4,near:1,far:24});s.add(l);
  const t=picture('grass.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(24,18);const g=new T.Mesh(new T.PlaneGeometry(90,68),new T.MeshBasicMaterial({map:t,toneMapped:false}));g.rotation.x=-Math.PI/2;g.position.set(0,-.02,-10);s.add(g);
  const q=new T.Mesh(new T.PlaneGeometry(24,16),new T.ShadowMaterial({color:'#33406b',opacity:.3}));q.rotation.x=-Math.PI/2;q.position.y=.012;q.receiveShadow=true;s.add(q)}
const rug=(s,c)=>{const o=new T.Mesh(new T.CylinderGeometry(.62,.62,.02,48),mat(c));o.position.y=-.004;o.receiveShadow=true;s.add(o);return o};
class Studio{
  constructor(o){this.o=o;this.who=o.who;this.girl=/^jana/.test(o.who);this.k=tall(o.who);this.clock=0;this.score=0;this.wordAt=[.78,.55];
    const s=this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(34,1.6,.1,90);meadow(s);this.rugs=[rug(s,'#d9cdb4'),rug(s,this.girl?'#b9a0cc':'#e2a573')];
    this.coach=new Kid(s,o.coach,false,false);this.me=new Kid(s,o.who,false,false);this.sparks=new Sparks(s,160)}
  place(){const v=fitView(this.cam);if(!v)return false;const c=this.cam,n=c.aspect<.62;this.cx=n?0:.78;this.px=n?0:-.78;this.solo=n;const d=back(c,n?1.75:3.05,n?3.1:2.75);c.position.set(0,1.45,d);c.lookAt(0,n?1.2:1.14,0);this.rugs[0].position.x=this.cx;this.rugs[1].position.x=this.px;this.rugs[1].visible=!n;return true}
  show(J,dt){this.me.g.visible=!!J&&!this.solo;if(J)this.me.set(J,dt)}
  at(p){const q=p.clone().project(this.cam);return[(q.x+1)/2,(1-q.y)/2]}
  render(){renderer().render(this.scene,this.cam)}
  // a big number in a ring; f: how full the ring is
  dial(g,W,H,top,big,small,f,col='#4f8a3c'){const r=clamp(Math.min(W*.13,(H-top)*.095),30,96),x=W/2,y=top+r*1.22;g.fillStyle='#fffaf0';g.beginPath();g.arc(x,y,r*1.12,0,7);g.fill();g.lineWidth=r*.17;g.strokeStyle='#e4dccb';g.beginPath();g.arc(x,y,r*.94,0,7);g.stroke();g.lineCap='round';g.strokeStyle=col;if(f>.01){g.beginPath();g.arc(x,y,r*.94,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(f,0,1));g.stroke()}
    const wide=(''+big).length>3;text(g,''+big,x,y+r*(small?.2:.3),r*(wide?.68:.98),'#3a2a22',null);if(small)text(g,small,x,y+r*.64,r*.34,'#6b5a4c',null);return y+r*1.12}
  end(){this.song?.stop();drop(this.scene)}
}
/* ---------- strength and the 10 minute challenge ---------- */
const CALM={jack:'legside',skate:'twist',punch:'yraise'};
export class WorkGame extends Studio{
  constructor(o){
    super(o);this.i=-1;this.n=0;this.clean=0;const L=this.list=[],{opt}=o;this.ten=o.kind=='ten';
    if(this.ten){this.song=new Music(118);const q=id=>opt.jump=='no'&&CALM[id]||id;L.push({k:'warm',id:'march',t:25},{k:'warm',id:'bend',t:25});TEN.forEach((id,i)=>L.push({k:'work',id:q(id),t:40},{k:'rest',id:i<9?q(TEN[i+1]):'bend',t:10}));L.push({k:'cool',id:'bend',t:25},{k:'cool',id:'yraise',t:25});this.total=600}
    else{const m=AREAS[opt.area][1];for(let r=0;r<2;r++)m.forEach((id,i)=>{L.push({k:'work',id,reps:o.child?8:MOVES[id].alt?16:12,t:90});if(r<1||i<3)L.push({k:'rest',id:m[(i+1)%4],t:12})});this.sets=8}
    this.load=opt.weight=='yes';if(this.load){this.bells=[0,1,2,3].map(()=>dumbbell(this.scene));}
    this.time=0;this.go()}
  go(){this.i++;const q=this.q=this.list[this.i];if(!q){this.done=true;return}this.t=0;this.ph=0;this.side=1;this.count=new Counter(q.id,this.girl);this.mine=null;this.tip=null;if(q.k=='rest'&&this.i)sfx.star();else sfx.go();this.say=q.k=='rest'?'التالي: '+MOVES[q.id].name:MOVES[q.id].name}
  get left(){return this.ten?600-this.time:null}
  chips(){return[['التكرار',this.n],this.ten?['الوقت',clock(this.left)]:['التمرين',`${Math.min(8,1+this.list.slice(0,this.i+1).filter(q=>q.k=='work').length-(this.q?.k=='work'?1:0))}/8`]]}
  update(dt,{body,tap,mouse}){
    if(!this.place()||!this.q)return;this.clock+=dt;const q=this.q,m=MOVES[q.id],on=dt&&(mouse||body),move=q.k!='rest',T0=m.t*(this.ten?1:1.15)*(q.k=='warm'||q.k=='cool'?1.5:1);
    if(on){if(this.song){if(!this.on){this.on=true;this.song.start()}this.beat=(this.beat||0)+dt*118/60;this.song.run(this.beat)}this.time+=dt;this.t+=dt}
    // the trainer
    if(dt){this.ph+=dt/T0;if(this.ph>=1){this.ph-=1;this.side*=-1}}const spec=m.pose(wave(this.ph),this.side),J=rig(spec,this.cx);this.coach.set(J,dt);const hold=this.load&&m.w;this.bells?.forEach(b=>b.visible=false);const give=(i,J,s)=>{const b=this.bells[i];b.visible=true;inHand(b,J,s)};if(hold){give(0,J,'l');give(1,J,'r')}
    // the player
    let M=null,out={};
    if(mouse){const c=this.mine;if(tap&&on&&move&&(!c||c.t>c.T*.72))this.mine={t:0,T:Math.min(1.5,m.t*.75),s:c?-c.s:1};const a=this.mine;let p=0;if(a){const was=a.t;a.t+=dt;p=a.t<a.T?wave(a.t/a.T):0;if(was<a.T/2&&a.t>=a.T/2)out={rep:true,clean:true}}M=rig(m.pose(p,a?.s||1),this.px,0);this.p=p}
    else if(body){M=real(body,this.px+clamp((body.x-.5)*.5,-.2,.2),0,this.k);if(on&&move&&this.t>.4){out=this.count.step(body,dt,!this.ten&&!m.alt);this.p=this.count.p}}
    if(mouse&&M&&this.k!=1)for(const n in M){M[n].x=(M[n].x-this.px)*this.k+this.px;M[n].y*=this.k;M[n].z*=this.k}
    this.show(M,dt);if(hold&&M&&!this.solo){give(2,M,'l');give(3,M,'r')}
    if(out.rep){this.n++;q.n=(q.n||0)+1;if(out.clean)this.clean++;this.score+=out.clean?10:5;sfx.tick();if(M&&!this.solo)this.sparks.burst(V(this.px,1.5*this.k,.3),['#ffd02e','#fff'],out.clean?8:3,2,.022);if(q.n%10==0){sfx.star();this.word={text:q.n+' تكرارات!',c:'#ffd02e',life:.9}}if(out.clean&&this.tip?.bad)this.tip={s:this.girl?'هسه صح، كملي هيچ':'هسه صح، كمل هيچ',t:1.5}}
    if(out.say){this.tip={s:out.say,t:2.6,bad:true};this.say=out.say;sfx.oh()}if(this.tip&&(this.tip.t-=dt)<0)this.tip=null;
    this.sparks.step(dt);if(on&&(this.t>=q.t||q.reps&&(q.n||0)>=q.reps&&this.t>1))this.go()}
  over2d(g,W,H,top){
    const q=this.q;if(!q)return;const m=MOVES[q.id],rest=q.k=='rest',s=clamp(Math.min(W*.05,H*.045),17,44),y=rest?this.dial(g,W,H,top,Math.ceil(q.t-this.t),'راحة',1-this.t/q.t,'#5a9fdc'):this.dial(g,W,H,top,q.n||0,q.reps?'من '+q.reps:clock(q.t-this.t),this.p||0,this.tip?.bad?'#e8604f':'#4f8a3c');
    pill(g,(rest?'التالي: ':{warm:'إحماء: ',cool:'تهدئة: '}[q.k]||'')+m.name,W/2,y+s*1.35,s,'#fffaf0','#3a2a22',W*.86);
    if(this.tip)pill(g,this.tip.s,W/2,H-s*2.1,s*1.12,this.tip.bad?'#c9402f':'#38692a','#fff',W*.86)}
  result(w){const f=this.n?this.clean/this.n:0;return{n:this.n>=(this.ten?150:80)&&f>.75?3:this.n>=(this.ten?70:40)?2:1,h:`${this.n} تكرار`,p:`${this.clean} منها بحركة صحيحة${this.ten?'، بعشر دقايق.':'.'}`}}
}
const clock=t=>{t=Math.max(0,Math.ceil(t));return`${t/60|0}:${(''+t%60).padStart(2,'0')}`};
export{clock};
/* ---------- yoga ---------- */
const two=a=>({l:a,r:a}),sd=s=>s<0?'l':'r',ot=s=>s<0?'r':'l',at=a=>[Math.sin(a*rad)*.53,-Math.cos(a*rad)*.53,.02];
const POSES=[
  ['الجبل',{feet:two([.1,0,0]),arms:two([-.04,.53,.02])}],
  ...[1,-1].map(s=>['الشجرة',{hx:-s*.05,feet:{[ot(s)]:[.06,0,0],[sd(s)]:[-.02,.4,.07]},kn:{[ot(s)]:[.1,0,1],[sd(s)]:[1,0,.25]},arms:two([-.13,.5,.03]),el:two([1,0,-.1])}]),
  ...[1,-1].map(s=>['المحارب',{h:.7,hx:s*.2,feet:two([.55,0,0]),kn:two([1,0,.5]),arms:two(at(90))}]),
  ['وقفة القوة',{h:.68,feet:two([.46,0,0]),kn:two([1,0,.5]),arms:two([.28,.25,.03]),el:two([1,-.4,0])}],
  ...[1,-1].map(s=>['المثلث',{h:.83,hx:-s*.08,side:s*.85,feet:two([.46,0,0]),arms:{[sd(s)]:[.06,-.5,.04],[ot(s)]:[-.08,.52,.03]}}]),
  ...[1,-1].map(s=>['ميلان الهلال',{hx:-s*.05,side:s*.3,feet:two([.1,0,0]),arms:{[sd(s)]:[.2,.46,.03],[ot(s)]:[-.3,.43,.03]}}]),
  ['الكرسي',{h:.68,hz:-.24,lean:.45,feet:two([.12,0,0]),arms:two([0,.47,.22])}],
  ['النجمة',{h:.86,feet:two([.42,0,0]),arms:two(at(128))}],
  ['سلام الختام',{feet:two([.09,0,0]),arms:two([-.15,-.2,.24]),el:two([1,-.5,0])}]];
const SEG=[['ls','le','arm','l'],['le','lw','arm','l'],['rs','re','arm','r'],['re','rw','arm','r'],['lh','lk','leg','l'],['lk','la','leg','l'],['rh','rk','leg','r'],['rk','ra','leg','r']];
// How close a person is to a pose, 0 to 1, and which part is the farthest away.
export function likeness(b,ref){
  let sum=0,all=0,worst=null,low=.62;const add=(v,w,o)=>{sum+=v*w;all+=w;if(v<low&&w>.25){low=v;worst=o}};
  for(const[a,c,part,s]of SEG){if(b.vis[c]===false)continue;const u=[b.j[c][0]-b.j[a][0],b.j[c][1]-b.j[a][1]],v=[ref.j[c][0]-ref.j[a][0],ref.j[c][1]-ref.j[a][1]],n=Math.hypot(...v),e=Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/((Math.hypot(...u)*n)||1),-1,1))/rad;add(1-clamp((e-14)/42,0,1),Math.min(.9,n)*(part=='arm'?1.15:.9),{part,s,up:v[1]<u[1]*n/(Math.hypot(...u)||1)})}
  const tr=q=>{const h=[(q.j.lh[0]+q.j.rh[0])/2,(q.j.lh[1]+q.j.rh[1])/2];return[Math.atan2(-h[0],h[1])/rad,((q.j.la[1]+q.j.ra[1])/2-h[1])/Math.hypot(...h)]},[x,l]=tr(b),[X,L]=tr(ref);
  add(1-clamp((Math.abs(x-X)-7)/26,0,1),1,{part:'trunk',side:X-x});if(L<1.35)add(1-clamp((l-L-.12)/.5,0,1),1.2,{part:'low'});return{v:sum/all,worst}}
const advice=(o,girl)=>{if(!o)return'';const s=o.s=='r'?'اليمين':'اليسار',g=(a,b)=>girl?b:a;return o.part=='arm'?g(o.up?'ارفع':'نزّل',o.up?'ارفعي':'نزّلي')+` ${g('إيدك','إيدج')} ${s}`:o.part=='leg'?g('عدّل رجلك ','عدّلي رجلج ')+s:o.part=='low'?g('انزل أكثر واثني ركبك','انزلي أكثر واثني ركبج'):g('ميل جسمك ','ميلي جسمج ')+(o.side>0?'لليمين':'لليسار')};
export class YogaGame extends Studio{
  constructor(o){super(o);this.i=0;this.held=0;this.t=0;this.acc=0;this.sum=0;this.cnt=0;this.need=o.child?10:18;this.last=POSES[POSES.length-1][1];this.refs=POSES.map(p=>track(rig(p[1])));this.got=0;this.say=POSES[0][0]}
  chips(){return[['الدقة',Math.round(this.acc*100)+'%'],['الوضعية',`${Math.min(this.i+1,POSES.length)}/${POSES.length}`]]}
  update(dt,{body,ptr,mouse}){
    if(!this.place())return;const q=POSES[this.i];if(!q)return;this.pose=q[1];this.clock+=dt;const on=dt&&(mouse||body);if(on)this.t+=dt;
    const e=clamp(this.t/1.8,0,1),k=e*e*(3-2*e),br=Math.sin(this.clock*Math.PI/4),spec=mixSpec(this.last,q[1],k);spec.h+=br*.006;this.coach.set(rig(spec,this.cx),dt);
    let M=null,like=null;if(mouse){this.go=clamp((this.go||0)+(ptr.down?dt:-dt)*.9,0,1);this.acc=this.go*k;const f=mixSpec({feet:two([.1,0,0]),arms:two([.1,-.5,.04])},q[1],this.go);f.k=this.k;M=rig(f,this.px)}
    else if(body){M=real(body,this.px+clamp((body.x-.5)*.5,-.2,.2),0,this.k);like=likeness(body,this.refs[this.i]);this.acc+=(like.v-this.acc)*Math.min(1,dt*6);this.worst=like.worst}
    this.show(M,dt);const good=this.acc>.74&&k==1;
    if(on&&k==1){this.sum+=this.acc*dt;this.cnt+=dt;if(good){this.held+=dt;this.score+=dt*this.acc*10;this.bad=0;if((this.held|0)>(this.tk|0)&&this.held<this.need)this.tk=this.held}else{this.bad=(this.bad||0)+dt;if(this.bad>2.4&&this.worst&&!mouse){this.bad=-3;this.tip=advice(this.worst,this.girl);this.say=this.tip}}}
    if(good)this.tip=null;
    if(this.held>=this.need||this.t>this.need+32){if(this.held>=this.need){this.got++;sfx.star();this.sparks.burst(V(this.solo?this.cx:this.px,1.7,.3),['#ffd02e','#fff'],16,2,.025);this.word={text:'ممتاز!',c:'#ffd02e',life:.9}}this.last=q[1];this.i++;this.t=0;this.held=0;this.tk=0;this.tip=null;this.bad=0;if(this.i>=POSES.length)this.done=true;else this.say=POSES[this.i][0]}
    this.sparks.step(dt)}
  over2d(g,W,H,top){const q=POSES[this.i];if(!q)return;const s=clamp(Math.min(W*.05,H*.045),17,44),good=this.acc>.74,y=this.dial(g,W,H,top,Math.max(0,Math.ceil(this.need-this.held)),'ثانية',this.held/this.need,good?'#4f8a3c':'#e0a43a');pill(g,q[0],W/2,y+s*1.35,s,'#fffaf0','#3a2a22',W*.86);
    // breathing: four seconds in, four seconds out
    const b=(Math.sin(this.clock*Math.PI/4)+1)/2,inn=Math.cos(this.clock*Math.PI/4)>0;pill(g,this.tip||(good?(inn?'شهيق':'زفير'):this.girl?'قلّدي الوضعية واثبتي':'قلّد الوضعية واثبت'),W/2,H-s*2.1,s*(this.tip?1.1:.95+b*.25),this.tip?'#a8641b':'#38692a','#fff',W*.86)}
  result(w){const a=this.cnt?this.sum/this.cnt:0;return{n:this.got>=11?3:this.got>=6?2:1,h:`${this.got} وضعية من ${POSES.length}`,p:`${w('دقتك','دقتج')} بالمعدل ${Math.round(a*100)}%.`}}
}
/* ---------- skipping rope ---------- */
export class Leap{                                // notices every small jump
  constructor(){this.lo=null;this.hi=0;this.up=false;this.t=9}
  step(b,dt){this.t+=dt;if(b.t&&b.t===this.bt)return false;this.bt=b.t;const y=b.y,f=b.vis.la&&b.vis.ra?b.y-(b.j.la[1]+b.j.ra[1])/2:null;if(this.lo==null){this.lo=this.hi=y;this.fl=f;return false}
    if(this.up){this.hi=Math.max(this.hi,y);if(y<this.hi-.09){this.up=false;this.lo=y;this.fl=f}return false}
    if(y<this.lo){this.lo=y;this.fl=f}else this.lo+=(y-this.lo)*Math.min(1,dt*.6);if(f!=null)this.fl=Math.min(this.fl??f,f)+.001;
    if(y>this.lo+.13&&(f==null||f>this.fl+.06)&&this.t>.2){this.up=true;this.hi=y;this.gap=this.t;this.t=0;return true}return false}}
const ROUNDS=3,WORK=45,REST=15;
export class RopeGame extends Studio{
  constructor(o){super(o);this.n=0;this.run=0;this.top=0;this.round=0;this.t=0;this.rest=false;this.leap=new Leap;this.bpm=o.child?88:104;this.song=new Music(this.bpm);this.r1=new Rope(this.scene,'#5a9fdc');this.r2=new Rope(this.scene);this.a=.5;this.goal=0;this.ph=0;this.gapT=9;this.say='يلا ننط'}
  chips(){return[['النطات',this.n],['ورا بعض',this.run],['الجولة',`${Math.min(this.round+1,ROUNDS)}/${ROUNDS}`]]}
  hop(p,rest){const h=rest?0:Math.max(0,Math.sin(p*Math.PI*2))*.1,l=rest?0:Math.max(0,-Math.sin(p*Math.PI*2))*.035;return{h:.915-l,hop:h,feet:two([.08,h?-.0:0,0]),arms:two([.2,-.31,.12]),el:two([.5,-1,-.5])}}
  update(dt,{body,tap,mouse}){
    if(!this.place()||this.done)return;this.clock+=dt;const on=dt&&(mouse||body);if(on){if(!this.on){this.on=true;this.song.start()}this.beat=(this.beat||0)+dt*this.bpm/60;this.song.run(this.beat);this.t+=dt}
    this.ph+=dt*this.bpm/60;const c=rig(this.hop(this.ph%1,this.rest),this.cx);this.coach.set(c,dt);this.r1.set(c,this.rest?.5:this.ph%1-.25,c.la.y-.075,c.head.y+.3);
    let M=null,j=false;this.gapT+=dt;
    if(mouse){j=tap&&on&&!this.rest&&this.gapT>.2;if(j)this.jt=0;this.jt=(this.jt??1)+dt*2.6;const s=this.hop(this.jt<.5?this.jt:0,this.jt>=.5);s.k=this.k;M=rig(s,this.px)}
    else if(body){M=real(body,this.px+clamp((body.x-.5)*.5,-.2,.2),0,this.k);j=this.leap.step(body,dt)&&on&&!this.rest}
    if(j){this.run=this.gapT<1.25?this.run+1:1;this.pace=this.gapT<1.25?mix(this.pace||this.gapT,this.gapT,.25):this.pace;this.gapT=0;this.n++;this.goal++;this.score=this.n;this.top=Math.max(this.top,this.run);sfx.tick();if(this.run%20==0){sfx.star();this.word={text:this.run+' ورا بعض!',c:'#ffd02e',life:.9};this.sparks.burst(V(this.px,1.4,.3),['#ffd02e','#fff'],14,2,.025)}}
    if(this.gapT>1.25)this.run=0;this.a+=(this.goal+.5-this.a)*Math.min(1,dt*7);
    this.show(M,dt);this.r2.m.visible=!!M&&!this.solo;if(M){if(!mouse){const mid=(M.ls.x+M.rs.x)/2;for(const s of'lr'){const d=s=='l'?-1:1;if((M[s+'i'].x-mid)*d<.2)M[s+'i'].x=mid+d*.2}}this.r2.set(M,this.a,Math.min(M.la.y,M.ra.y)-.075,M.head.y+.3)}
    if(on){if(!this.rest&&this.t>WORK){this.t=0;this.round++;if(this.round>=ROUNDS){this.done=true;return}this.rest=true;this.say='راحة';sfx.star()}else if(this.rest&&this.t>REST){this.t=0;this.rest=false;this.gapT=9;this.say='يلا';sfx.go()}}
    this.sparks.step(dt)}
  over2d(g,W,H,top){const s=clamp(Math.min(W*.05,H*.045),17,44),L=(this.rest?REST:WORK)-this.t,y=this.rest?this.dial(g,W,H,top,Math.ceil(L),'راحة',L/REST,'#5a9fdc'):this.dial(g,W,H,top,this.n,clock(L),L/WORK);const pace=this.gapT<1.25&&this.pace?Math.round(60/this.pace)+' نطة بالدقيقة':this.rest?'خذ نفس':this.girl?'نطي نطات صغيرة ويه الحبل':'نط نطات صغيرة ويه الحبل';pill(g,this.rest&&this.girl?'خذي نفس':pace,W/2,y+s*1.35,s,'#fffaf0','#3a2a22',W*.86)}
  result(w){return{n:this.n>=180?3:this.n>=80?2:1,h:`${this.n} نطة`,p:`أطول سلسلة ${this.top} نطة ورا بعض.`}}
}
