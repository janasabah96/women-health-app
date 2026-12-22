// The player takes the penalty; the goalkeeper learns where the shots go.
import{T,renderer,fitView,sun,mat,skyTexture,grassTexture,footballTexture,Sparks,drop,rnd,mix,clamp}from'./world.js';
import{Kid,V,person,BIG}from'./kid.js';
import{GoalGame,Net}from'./goal.js';
import{sfx}from'./sound.js';
const GZ=-7,R=.13;
export class PenaltyGame{
  constructor(level,who){
    this.total=10;this.shot=1;this.score=0;this.goals=0;this.state='wait';this.t=0;this.clock=0;this.shake=0;this.past=[];this.aim=V(0,1.1,GZ);this.girl=who.startsWith('jana');
    const s=this.scene=new T.Scene();s.background=skyTexture();s.fog=new T.Fog('#cfeafa',26,64);this.cam=new T.PerspectiveCamera(44,1.6,.1,90);sun(s,-7,12,7,9).target.position.set(0,0,-4);
    const gr=grassTexture(true);gr.wrapS=gr.wrapT=T.RepeatWrapping;gr.repeat.set(14,14);const f=new T.Mesh(new T.PlaneGeometry(70,70),mat('#fff',{map:gr,roughness:.95}));f.rotation.x=-Math.PI/2;f.position.z=-16;f.receiveShadow=true;s.add(f);
    const line=(w,d,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85}));m.rotation.x=-Math.PI/2;m.position.set(x,.006,z);s.add(m)};
    line(30,.1,0,GZ);line(9,.1,0,GZ+3);line(.1,3,-4.5,GZ+1.5);line(.1,3,4.5,GZ+1.5);line(16,.1,0,1.8);line(.1,11,-8,GZ+5.4);line(.1,11,8,GZ+5.4);
    const spot=new T.Mesh(new T.CircleGeometry(.13,20),new T.MeshBasicMaterial({color:'#fff'}));spot.rotation.x=-Math.PI/2;spot.position.y=.007;s.add(spot);
    GoalGame.prototype.stands.call(this,s);
    this.ball=new T.Mesh(new T.SphereGeometry(R,28,20),mat('#fff',{map:footballTexture(),roughness:.35}));this.ball.castShadow=true;s.add(this.ball);this.v=V();
    const M=(g,o)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ffd02e',transparent:true,opacity:o,depthTest:false,side:T.DoubleSide}));m.renderOrder=20;s.add(m);return m};this.ring=M(new T.RingGeometry(.3,.38,36),.95);this.dot=M(new T.CircleGeometry(.1,24),.95);
    this.me=new Kid(s,who,true,false);this.keeper=new Kid(s,'keeper',false,true);this.sparks=new Sparks(s);this.reset()}
  frame(a){this.half=clamp(a*2.2,1.6,3.2);if(this.net){this.scene.remove(this.net.o);drop(this.net.o)}this.net=new Net(this.scene,this.half,2.5,GZ,-1);const t=Math.tan(22*Math.PI/180);this.back=clamp((this.half+.7)/(t*a)+GZ,3.9,9);this.aim.x=0}
  reset(){this.state='wait';this.t=0;this.hit=false;this.ball.position.set(0,R,0);this.v.set(0,0,0);this.peak=0}
  // How high one foot is above the other, in shoulder widths. Knees are used when the feet are out of the picture.
  foot(b){let best=[0,0];for(const s of'lr'){const o=s=='l'?'r':'l',k=b.vis.la&&b.vis.ra?'a':b.vis.lk&&b.vis.rk?'k':null;if(!k)continue;const up=(b.j[o+k][1]-b.j[s+k][1])*(k=='k'?1.6:1);if(up>best[0])best=[up,b.j[s+k][0]-b.j[s+'h'][0]]}return best}
  kick(x,y){
    this.to=V(x,y,GZ);this.state='fly';this.t=0;this.fly=clamp(.82-this.shot*.018,.6,.8);sfx.kick();const h=this.half,side=v=>v<-h*.25?-1:v>h*.25?1:0,often=[-1,0,1].map(k=>this.past.filter(q=>q==k).length),fav=often.indexOf(Math.max(...often))-1;
    const reads=Math.random()<.2+this.shot*.035;this.gx=reads?x+rnd(-.45,.45):(this.past.length>2&&Math.random()<.45?fav:[-1,0,1][Math.random()*3|0])*h*.62+rnd(-.2,.2);this.gy=reads?clamp(y+rnd(-.35,.35),.3,2):rnd(.4,1.7);this.gx=clamp(this.gx,-h*.85,h*.85);this.past.push(side(x))}
  keeperPose(q){
    const st=this.state,dir=Math.abs(this.gx||0)<.45?0:Math.sign(this.gx),a=-dir*1.12*q,w=st=='wait'||st=='run'?Math.sin(this.clock*4)*.12:0,sad=st=='goal'&&this.t>.6,happy=st=='saved'&&this.t>.6;
    const cx=q?mix(0,(this.gx||0)-dir*1.02,q)+w:w,cy=mix(.76,dir?clamp(this.gy-.5,.32,1.25):.76,q)+(happy?Math.abs(Math.sin(this.clock*9))*.15:0);
    const P=(x,y,z=0)=>V(cx+x*Math.cos(a)-y*Math.sin(a),Math.max(.06,cy+x*Math.sin(a)+y*Math.cos(a)),GZ+.45+z);
    const arm=d=>happy?[P(d*.34,.8),P(d*.36,1.08),P(d*.36,1.2)]:sad?[P(d*.34,.3,.1),P(d*.2,.1,.2),P(d*.18,0,.2)]:q>.05&&dir?[P(d*.2,.86),P(d*.13,mix(.6,1.16,q)),P(d*.1,mix(.7,1.3,q))]:[P(d*.4,.42,.05),P(d*mix(.5,.6,q),mix(.6,.75,q),.2),P(d*mix(.52,.66,q),mix(.74,.9,q),.22)];
    const l=arm(-1),r=arm(1),k=q*.12;return{head:P(0,.8,.02),ls:P(-.18,.57),rs:P(.18,.57),le:l[0],lw:l[1],li:l[2],re:r[0],rw:r[1],ri:r[2],lh:P(-.1,0),rh:P(.1,0),lk:P(-.16-k,-.33,.12),rk:P(.16+k,-.33,.12),la:P(-.2-k,-.67),ra:P(.2+k,-.67)}}
  // Mouse play: run up, plant one foot, swing the other.
  runner(){
    const S=this.state,p=S=='run'?clamp(this.t/.5,0,1):S=='wait'?0:1,z=mix(this.cam.aspect<1?1.1:1.9,.42,p),x=mix(this.cam.aspect<1?-.62:-1.05,-.24,p),ph=p*13,sw=S=='run'?Math.sin(ph)*.3:0,k=S=='fly'||S=='goal'||S=='saved'||S=='out'?Math.max(0,1-this.t*1.7):0,cheer=S=='goal'&&this.t>.5,hop=cheer?Math.abs(Math.sin(this.clock*9))*.22:0,y=BIG+hop,P=(a,b,c=0)=>V(x+a,b+hop,z+c);
    const arm=d=>cheer?[P(d*.34,y-hop+.18),P(d*.36,y-hop+.44),P(d*.36,y-hop+.56)]:[P(d*.3,BIG-.2,d*sw*.7),P(d*.34,BIG-.38,-.12+d*sw+k*d*.2),P(d*.35,BIG-.47,-.16+d*sw)],l=arm(-1),r=arm(1);
    return{head:P(0,BIG+.26,-.02),ls:P(-.18,BIG),rs:P(.18,BIG),le:l[0],lw:l[1],li:l[2],re:r[0],rw:r[1],ri:r[2],lh:P(-.1,BIG-.57),rh:P(.1,BIG-.57),lk:P(-.12,.42,-.06+sw*.6),la:P(-.13,.085+Math.max(0,-sw)*.5,sw),rk:P(.12,.42+k*.12,-.06-sw*.6-k*.26),ra:P(.13+k*-.05,.085+Math.max(0,sw)*.5+k*.36,-sw-k*.62)}}
  update(dt,{body,ptr,tap,mouse}){
    this.clock+=dt;const v=fitView(this.cam);if(!v)return;if(v=='new'||!this.net)this.frame(this.cam.aspect);this.t+=dt;this.shake=Math.max(0,this.shake-dt*2);const b=this.ball.position,S=this.state,h=this.half;
    if(!mouse&&!body&&S=='wait')this.t=Math.min(this.t,.3);
    if(S=='wait'){
      if(this.shot>this.total){this.done=true;return}
      if(!this.blown&&this.t>.35){this.blown=true;sfx.whistle()}
      if(mouse){const c=this.ray??=new T.Raycaster(),q=V();c.setFromCamera({x:ptr.x*2-1,y:1-ptr.y*2},this.cam);if(c.ray.intersectPlane(new T.Plane(V(0,0,1),-GZ),q))this.aim.set(clamp(q.x,-h-.7,h+.7),clamp(q.y,.2,2.9),GZ);if(tap&&this.t>.4){this.state='run';this.t=0;this.pick=this.aim.clone()}}
      else if(body){
        const[up,swing]=this.foot(body),to=clamp((body.x-.5)*3.4,-1,1)*h*.8;this.aim.x+=(to-this.aim.x)*Math.min(1,dt*6);this.aim.y=.95;
        if(this.t>.7){if(up>.62||this.peak){if(!this.peak){this.t0=this.clock;this.peak=.01}if(up>this.peak){this.peak=up;this.swing=swing}if(this.clock-this.t0>.17){const x=clamp(this.aim.x+(this.swing||0)*.45,-h+.25,h-.25);this.kick(x,clamp(.3+(this.peak-.62)*1.05,.3,2.05))}}}}}
    else if(S=='run'){if(this.t>.5)this.kick(this.pick.x,this.pick.y)}
    else if(S=='fly'){
      const p=this.t/this.fly,o=this.to;b.set(o.x*p,mix(R,o.y,p)+Math.sin(Math.min(1,p)*Math.PI)*.35,GZ*p);this.ball.rotation.x-=dt*14;
      if(p>=.95){const J=this.kj,near=Math.min(Math.hypot(J.lw.x-o.x,J.lw.y-o.y),Math.hypot(J.rw.x-o.x,J.rw.y-o.y)),c=J.ls.clone().add(J.rh).multiplyScalar(.5),body=Math.hypot(c.x-o.x,c.y-o.y);this.t=0;
        if(near<.36||body<.36){this.state='saved';this.v.set(Math.sign(o.x-c.x||1)*rnd(1.5,3),rnd(1.5,3),rnd(3,5));sfx.save();this.word={text:'صدها الحارس!',c:'#fff',life:1.2}}
        else if(Math.abs(o.x)>h-.05||o.y>2.45){this.state='out';this.v.set(o.x*.7,.8,-7);sfx.oh();this.word={text:'برة المرمى!',c:'#fff',life:1.2}}
        else{const top=o.y>1.5&&Math.abs(o.x)>h*.55;this.state='goal';this.goals++;this.score+=top?2:1;this.shake=1;this.v.set(o.x*.3,.3,-6);this.word={text:top?'بالزاوية! +2':'كوووول!',c:top?'#ffd02e':'#ff5a4e',life:1.5};sfx.goal()}}}
    else{this.v.y-=9*dt;b.addScaledVector(this.v,dt);this.ball.rotation.x+=this.v.z*dt*3;if(b.y<R){b.y=R;this.v.y*=-.5;this.v.x*=.8;this.v.z*=.8}
      if(S=='goal'&&!this.hit&&b.z<GZ-this.net.depth(b.y)+.1){this.hit=true;sfx.net();this.net.hit(b.x,b.y);this.v.set(this.v.x*.2,.2,.6);this.sparks.burst(b,['#ffd02e','#fff','#ff5a4e','#3da5ff'],40,3,.05)}
      if(this.t>1.9){this.shot++;this.blown=false;this.reset()}}
    this.net.step(dt);this.sparks.step(dt);this.crowd.position.y=5.2+(S=='goal'?Math.abs(Math.sin(this.clock*9))*.14:0);
    const q=S=='fly'?clamp((this.t-.1)/(this.fly*.72),0,1):S=='saved'||S=='goal'||S=='out'?clamp(1.6-this.t*1.4,0,1):0;this.kj=this.keeperPose(q*q*(3-2*q));this.keeper.set(this.kj,dt);
    const show=this.state=='wait'||this.state=='run';this.ring.visible=this.dot.visible=show;const at=this.state=='run'?this.pick:this.aim;for(const m of[this.ring,this.dot])m.position.set(at.x,at.y,GZ+.1);this.ring.scale.setScalar(1+Math.sin(this.clock*5)*.08);
    let J=null;if(mouse)J=this.runner();else if(body)J=person(body,clamp((body.x-.5)*2.4,-1.1,1.1)-.35,.75,BIG);this.me.g.visible=!!J;if(J)this.me.set(J,dt);
    const c=this.cam,z=this.shake**2*.05;c.position.set(.25+Math.sin(this.clock*70)*z,2.3+Math.cos(this.clock*63)*z,this.back);c.lookAt(.05,1,GZ*.6)}
  render(){renderer().render(this.scene,this.cam)}
  end(){drop(this.scene)}
}
