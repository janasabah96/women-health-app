// Turns camera frames into a simple "body" every game can use.
// All joints are measured from the middle of the shoulders, in shoulder-widths,
// already mirrored, so distance from the camera does not matter.
const JOINTS={head:0,ls:11,rs:12,le:13,re:14,lw:15,rw:16,li:19,ri:20,lh:23,rh:24,lk:25,rk:26,la:27,ra:28};
const lib=n=>new URL('../lib/'+n,import.meta.url).href;

// One Euro filter: steady when still, quick when moving fast.
class Smooth{
  constructor(min=1.6,beta=.9){this.min=min;this.beta=beta;this.x=null;this.d=0}
  next(v,dt){
    if(this.x===null)return this.x=v;
    const a=f=>1/(1+1/(2*Math.PI*f*dt));
    this.d+=a(1)*((v-this.x)/dt-this.d);
    return this.x+=a(this.min+this.beta*Math.abs(this.d))*(v-this.x);
  }
}

let files;const ready={},models={};
export const load={progress:0};
const SIZE={'vision_wasm_internal.wasm':9574032,'pose_lite.task':5777746,'hand.task':7819105};
const got={};
async function grab(n){
  const r=await fetch(lib(n));if(!r.ok)throw Error(n+' '+r.status);
  const rd=r.body.getReader(),parts=[];got[n]=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got[n]+=value.length;
    const k=Object.keys(got);load.progress=Math.min(1,k.reduce((a,x)=>a+got[x],0)/k.reduce((a,x)=>a+SIZE[x],0))}
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
// kind: 'pose' follows the whole body, 'hand' follows the fingers that hold the pen.
export function loadModel(kind='pose'){
  return ready[kind]??=(async()=>{
    const [V,task]=await Promise.all([import('../lib/vision.js'),grab(kind=='hand'?'hand.task':'pose_lite.task'),files??=grab('vision_wasm_internal.wasm')]);
    const set={wasmLoaderPath:lib('vision_wasm_internal.js'),wasmBinaryPath:lib('vision_wasm_internal.wasm')};
    const make=delegate=>{const o={baseOptions:{modelAssetBuffer:task.slice(),delegate},runningMode:'VIDEO'};
      return kind=='hand'?V.HandLandmarker.createFromOptions(set,{...o,numHands:1,minHandDetectionConfidence:.4,minTrackingConfidence:.4}):V.PoseLandmarker.createFromOptions(set,{...o,numPoses:2,minPoseDetectionConfidence:.5})};
    try{models[kind]=await make('GPU')}catch{models[kind]=await make('CPU')}
  })().catch(e=>{ready[kind]=null;files=null;throw e});
}

// One tracked person: remembers the size of the shoulders and the resting height.
class Person{
  constructor(){this.f={};this.seen=0;this.body=null}
  s(k,v,dt,a,b){return(this.f[k]??=new Smooth(a,b)).next(v,dt)}
  lost(now){if(now-this.seen>700){this.body=null;this.f={};this.sw=this.rest=null}return this.body}
  // r: points in the picture, q: the same points in metres. lane: [middle, width] of this player's part of the picture.
  read(r,q,ar,now,dt,lane=[.5,1]){
    this.seen=now;const P=i=>[(1-r[i].x)*ar,r[i].y],a=P(11),b=P(12),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    let w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(r[23].visibility>.5&&r[24].visibility>.5){const l=P(23),m=P(24);w=Math.max(w,Math.hypot((l[0]+m[0])/2-c[0],(l[1]+m[1])/2-c[1])*.62)}
    w=Math.max(w,.04);this.sw=this.sw?this.sw+(w-this.sw)*Math.min(1,dt*3):w;
    this.rest=this.rest==null?c[1]:this.rest+(c[1]-this.rest)*Math.min(1,dt*.5);
    const body={w:this.sw/ar/lane[1],x:this.s('x',.5+(c[0]/ar-lane[0])/lane[1],dt,1.6,6),lift:this.s('y',(this.rest-c[1])/this.sw,dt),y:-c[1]/this.sw,j:{},vis:{},p:{},t:now/1000};
    for(const k in JOINTS){const i=JOINTS[k],p=P(i);
      body.j[k]=[this.s(k+0,(p[0]-c[0])/this.sw,dt),this.s(k+1,(p[1]-c[1])/this.sw,dt)];
      body.vis[k]=r[i].visibility>.45&&r[i].y<1.02;
      if(q)body.p[k]=[this.s(k+2,-q[i].x/.36,dt),this.s(k+3,-q[i].y/.36,dt),this.s(k+4,-q[i].z/.36,dt)]}
    return this.body=body}
}
export class Camera{
  // two: two people play next to each other, the left one is player 1
  constructor(video,bones){this.v=video;this.b=bones;this.two=false;this.men=[new Person,new Person];this.last=-1;this.pen=null}
  get body(){return this.men[0].body}get bodies(){return this.men.map(m=>m.body)}
  async start(kind='pose',two=false){
    this.kind=kind;this.two=two;if(this.remote){this.stream={getTracks:()=>[]};this.at2=performance.now();this.remote.send({want:{kind,two}});return}
    this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:two?960:640},height:{ideal:two?540:480},frameRate:{ideal:30}}});
    this.v.srcObject=this.stream;await this.v.play();
  }
  stop(){if(this.remote&&this.stream)this.remote.send({want:null,msg:null});this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.v.srcObject=null;this.men=[new Person,new Person];this.pen=null;this.f={};this.last=-1}
  s(k,v,dt,a,b){return((this.f??={})[k]??=new Smooth(a,b)).next(v,dt)}
  update(now){
    if(this.remote){
      const f=this.remote.frame;if(!this.stream)return null;
      if(f&&f.at>=this.at2&&f.n!==this.last){this.last=f.n;this.men.forEach((m,i)=>m.body=f.b[i]);this.pen=f.pen;this.stick()}
      else if(!f||now-Math.max(f.at,this.at2)>700){this.men.forEach(m=>m.body=null);this.pen=null}
      return this.body}
    const v=this.v,model=models[this.kind];
    if(!this.stream||!model||v.readyState<2||v.currentTime===this.last)return this.body;
    this.last=v.currentTime;
    const dt=Math.min(.2,Math.max(.008,(now-(this.t||now-33))/1000));this.t=now;
    const res=model.detectForVideo(v,now);if(this.kind=='hand')return this.fingers(res.landmarks[0],now,dt);
    const ar=v.videoWidth/v.videoHeight,mid=r=>1-(r[11].x+r[12].x)/2,size=r=>Math.hypot((r[11].x-r[12].x)*ar,r[11].y-r[12].y)+Math.hypot(((r[11].x+r[12].x-r[23].x-r[24].x)/2)*ar,(r[11].y+r[12].y-r[23].y-r[24].y)/2);
    let all=res.landmarks.map((r,i)=>({r,q:res.worldLandmarks?.[i],x:mid(r),n:size(r)})).filter(o=>o.r[11].visibility>.5&&o.r[12].visibility>.5).sort((a,b)=>b.n-a.n);
    // alone: the person who already plays, else the biggest one. Together: who stands left and who stands right.
    if(!this.two){const was=this.at;if(was!=null&&this.men[0].body)all.sort((a,b)=>Math.abs(a.x-was)-Math.abs(b.x-was));all=all.slice(0,1);this.at=all[0]?.x??was;if(!all.length&&!this.men[0].lost(now))this.at=null}
    else{all=all.slice(0,2).sort((a,b)=>a.x-b.x);if(all.length==1)all=all[0].x<.5?[all[0]]:[null,all[0]]}
    this.sketch(all);const max=this.two?2:1;
    for(let i=0;i<max;i++)all[i]?this.men[i].read(all[i].r,all[i].q,ar,now,dt,this.two?[i?.75:.25,.5]:undefined):this.men[i].lost(now);
    return this.body;
  }
  // The pen is "held" while thumb and first finger are pinched together, with a real pen or without one.
  fingers(r,now,dt){
    this.sketch([]);
    if(!r){if(now-this.seen>350){this.pen=null;this.f={}}else if(this.pen)this.pen.grip=false;return null}
    this.seen=now;const v=this.v,ar=v.videoWidth/v.videoHeight,d=(a,b)=>Math.hypot((r[a].x-r[b].x)*ar,r[a].y-r[b].y);
    const palm=Math.max(d(0,9),d(5,17)*1.2,.02),was=this.pen?.grip;
    // Small children often hold a pen in their fist: all four fingers folded counts as holding it too.
    const fist=Math.max(...[8,12,16,20].map(i=>d(i,0)/d(i-2,0))),pinch=this.pinch=Math.min(d(4,8)/palm,fist<1?.2:9);
    const want=was?pinch<.62:pinch<.42;                       // two limits, so the line does not flicker
    if(want!=this.want){this.want=want;this.since=now}
    const grip=now-this.since>(want?90:60)?want:!!was;
    const x=1-(r[4].x+r[8].x)/2,y=(r[4].y+r[8].y)/2,fit=(q,s)=>.5+(q-.5)*s;
    this.pen={grip,x:this.s('px',fit(x,1.35),dt,1.3,5),y:this.s('py',fit(y,1.45),dt,1.3,5)};
    const c=this.b,g=c.getContext('2d');g.fillStyle=grip?'#18a957':'#ffd02e';for(const i of[4,8]){g.beginPath();g.arc(r[i].x*c.width,r[i].y*c.height,9,0,7);g.fill()}
    return null}
  // the person as a stick figure, when the picture itself stays on the phone
  stick(){
    const c=this.b,g=c.getContext('2d');c.width=320;c.height=this.two?180:240;const W=c.width,H=c.height;
    this.bodies.forEach((b,i)=>{if(!b)return;const k=H*.17,x=W*(this.two?(i?.5:0)+b.x*.5:b.x),y=H*.3,P=n=>[W-(x+b.j[n][0]*k),y+b.j[n][1]*k];g.strokeStyle=g.fillStyle=i?'#ff9b5e':'#ffd02e';g.lineWidth=5;g.lineCap='round';
      for(const[a,q]of[['ls','rs'],['ls','le'],['le','lw'],['rs','re'],['re','rw'],['ls','lh'],['rs','rh'],['lh','rh'],['lh','lk'],['lk','la'],['rh','rk'],['rk','ra']]){if(b.vis[a]===false||b.vis[q]===false)continue;g.beginPath();g.moveTo(...P(a));g.lineTo(...P(q));g.stroke()}
      g.beginPath();g.arc(...P('head'),k*.32,0,7);g.fill()});
    if(this.pen){g.fillStyle=this.pen.grip?'#18a957':'#ffd02e';g.beginPath();g.arc(W-this.pen.x*W,this.pen.y*H,11,0,7);g.fill()}}
  sketch(all){
    const c=this.b,g=c.getContext('2d');c.width=320;c.height=Math.round(320*this.v.videoHeight/this.v.videoWidth);
    all.forEach((o,i)=>{const r=o?.r;if(!r)return;g.strokeStyle=i?'#ff9b5e':'#ffd02e';g.lineWidth=5;g.lineCap='round';
    for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){
      if(r[a].visibility<.45||r[b].visibility<.45)continue;
      g.beginPath();g.moveTo(r[a].x*c.width,r[a].y*c.height);g.lineTo(r[b].x*c.width,r[b].y*c.height);g.stroke()}})
  }
}

// A made-up body: used by the home-screen previews and by touch/mouse play.
export function fakeBody(x,l,r,lift=0){
  const el=(s,h)=>[(s+h[0])/2+Math.sign(s)*.25,h[1]/2+.25];
  return{w:.2,x,lift,vis:{lw:true,rw:true},j:{head:[0,-.75],ls:[-.5,0],rs:[.5,0],le:el(-.5,l),re:el(.5,r),lw:l,rw:r,li:l,ri:r,lh:[-.33,1.4],rh:[.33,1.4],lk:[-.42,2.4],rk:[.42,2.4],la:[-.5,3.3],ra:[.5,3.3]}};
}
