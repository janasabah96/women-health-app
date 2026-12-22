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

let model,modelReady;
export const load={progress:0};
export function loadModel(){
  return modelReady??=(async()=>{
    const total=9574032+5777746;let got=0;
    const grab=async n=>{
      const r=await fetch(lib(n));if(!r.ok)throw Error(n+' '+r.status);
      const rd=r.body.getReader(),parts=[];
      for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;load.progress=Math.min(1,got/total)}
      return new Uint8Array(await new Blob(parts).arrayBuffer());
    };
    const [{PoseLandmarker},task]=await Promise.all([import('../lib/vision.js'),grab('pose_lite.task'),grab('vision_wasm_internal.wasm')]);
    const files={wasmLoaderPath:lib('vision_wasm_internal.js'),wasmBinaryPath:lib('vision_wasm_internal.wasm')};
    const make=delegate=>PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:task.slice(),delegate},runningMode:'VIDEO',numPoses:1});
    try{model=await make('GPU')}catch{model=await make('CPU')}
  })().catch(e=>{modelReady=null;throw e});
}

export class Camera{
  constructor(video,bones){this.v=video;this.b=bones;this.body=null;this.last=-1;this.f={};this.seen=0}
  async start(){
    this.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}});
    this.v.srcObject=this.stream;await this.v.play();
  }
  stop(){this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.v.srcObject=null;this.body=null;this.f={};this.sw=null;this.last=-1}
  s(k,v,dt,a,b){return(this.f[k]??=new Smooth(a,b)).next(v,dt)}
  update(now){
    const v=this.v;
    if(!this.stream||!model||v.readyState<2||v.currentTime===this.last)return this.body;
    this.last=v.currentTime;
    const dt=Math.min(.2,Math.max(.008,(now-(this.t||now-33))/1000));this.t=now;
    const r=model.detectForVideo(v,now).landmarks[0];
    this.sketch(r);
    const ok=r&&r[11].visibility>.5&&r[12].visibility>.5;
    if(!ok){if(now-this.seen>700){this.body=null;this.f={}}return this.body}
    this.seen=now;
    const ar=v.videoWidth/v.videoHeight,P=i=>[(1-r[i].x)*ar,r[i].y];
    const a=P(11),b=P(12),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    let w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(r[23].visibility>.5&&r[24].visibility>.5){const l=P(23),m=P(24);w=Math.max(w,Math.hypot((l[0]+m[0])/2-c[0],(l[1]+m[1])/2-c[1])*.62)}
    w=Math.max(w,.04);this.sw=this.sw?this.sw+(w-this.sw)*Math.min(1,dt*3):w;
    this.rest=this.rest==null?c[1]:this.rest+(c[1]-this.rest)*Math.min(1,dt*.5);
    const body={x:this.s('x',c[0]/ar,dt,1.6,6),lift:this.s('y',(this.rest-c[1])/this.sw,dt),j:{},vis:{}};
    for(const k in JOINTS){const i=JOINTS[k],p=P(i);
      body.j[k]=[this.s(k+0,(p[0]-c[0])/this.sw,dt),this.s(k+1,(p[1]-c[1])/this.sw,dt)];
      body.vis[k]=r[i].visibility>.45&&r[i].y<1.02}
    return this.body=body;
  }
  sketch(r){
    const c=this.b,g=c.getContext('2d');c.width=320;c.height=Math.round(320*this.v.videoHeight/this.v.videoWidth);
    if(!r)return;
    g.strokeStyle='#ffd02e';g.lineWidth=5;g.lineCap='round';
    for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){
      if(r[a].visibility<.45||r[b].visibility<.45)continue;
      g.beginPath();g.moveTo(r[a].x*c.width,r[a].y*c.height);g.lineTo(r[b].x*c.width,r[b].y*c.height);g.stroke()}
  }
}

// A made-up body: used by the home-screen previews and by touch/mouse play.
export function fakeBody(x,l,r,lift=0){
  const el=(s,h)=>[(s+h[0])/2+Math.sign(s)*.25,h[1]/2+.25];
  return{x,lift,vis:{lw:true,rw:true},j:{head:[0,-.75],ls:[-.5,0],rs:[.5,0],le:el(-.5,l),re:el(.5,r),lw:l,rw:r,li:l,ri:r,lh:[-.33,1.4],rh:[.33,1.4],lk:[-.42,2.4],rk:[.42,2.4],la:[-.5,3.3],ra:[.5,3.3]}};
}
