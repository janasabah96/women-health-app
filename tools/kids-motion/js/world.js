// Shared 3D bits: renderer, lights, textures, balls, sparks.
import * as T from'../lib/three.js';
export{T};
export const rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let R;
export function renderer(){
  if(!R){const c=document.querySelector('#gl');R=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15}
  return R}
export function fitView(cam){
  const r=renderer(),c=r.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;
  const d=Math.min(devicePixelRatio||1,1.5),s=r.getSize(new T.Vector2());
  if(s.x!=w||s.y!=h||r.getPixelRatio()!=d){r.setPixelRatio(d);r.setSize(w,h,false)}
  if(cam.aspect!=w/h){cam.aspect=w/h;cam.updateProjectionMatrix();return'new'}return true}
export function sun(scene,x,y,z,box){
  scene.add(new T.HemisphereLight('#dff1ff','#6d9a55',1.5));
  const l=new T.DirectionalLight('#fff3da',2.6);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;
  Object.assign(l.shadow.camera,{left:-box,right:box,top:box,bottom:-box,near:1,far:40});scene.add(l,l.target);return l}
export function paint(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.65,...o});
export function skyTexture(){return paint(1024,512,(g,w,h)=>{
  const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#2f8fe6');s.addColorStop(.7,'#a8dcfa');s.addColorStop(1,'#e9f7ff');g.fillStyle=s;g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){const x=rnd(0,w),y=rnd(h*.08,h*.5),k=rnd(.6,1.5);for(let j=0;j<16;j++){const r=rnd(16,40)*k,X=x+rnd(-90,90)*k,Y=y+rnd(-13,13)*k,q=g.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,'#ffffff66');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(X-r,Y-r,r*2,r*2)}}})}
export function grassTexture(stripes){return paint(512,512,(g,w,h)=>{
  g.fillStyle='#3fa345';g.fillRect(0,0,w,h);if(stripes){g.fillStyle='#358f3c';g.fillRect(0,0,w,h/2)}
  for(let i=0;i<16000;i++){g.fillStyle=`rgba(${Math.random()<.5?'20,70,20':'150,220,110'},${rnd(.04,.2)})`;g.fillRect(rnd(0,w),rnd(0,h),1.5,rnd(2,6))}})}
// Football pattern: 12 black patches with seams between the 20 white ones.
export function footballTexture(){
  const p=(1+Math.sqrt(5))/2,five=[],six=[],N=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
  for(const a of[-1,1])for(const b of[-p,p])five.push(N([0,a,b]),N([a,b,0]),N([b,0,a]));
  for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])six.push(N([a,b,c]));
  for(const a of[-1/p,1/p])for(const b of[-p,p])six.push(N([0,a,b]),N([a,b,0]),N([b,0,a]));
  // the dodecahedron directions have to match the icosahedron ones, so swap the axes
  const cen=[...five.map(v=>[v,0]),...six.map(v=>[[v[0],v[2],v[1]],1])];
  return paint(512,256,(g,w,h)=>{const d=g.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const th=y/h*Math.PI,ph=x/w*Math.PI*2,v=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];
      let a=-1,b=-1,k=1;for(const[c,t]of cen){const q=c[0]*v[0]+c[1]*v[1]+c[2]*v[2]+(t?0:-.012);if(q>a){b=a;a=q;k=t}else if(q>b)b=q}
      const l=a-b<.012?70:k?246:30,i=(y*w+x)*4;d.data[i]=l;d.data[i+1]=l;d.data[i+2]=l+4;d.data[i+3]=255}
    g.putImageData(d,0,0)})}
export class Sparks{
  constructor(scene,n=160){this.n=n;this.i=0;this.p=[...Array(n)].map(()=>({life:0,v:new T.Vector3,x:new T.Vector3,s:1}));
    this.m=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({roughness:.3}),n);this.m.frustumCulled=false;this.o=new T.Object3D;const c=new T.Color('#fff');for(let i=0;i<n;i++)this.m.setColorAt(i,c);scene.add(this.m);this.step(0)}
  burst(at,colors,k,power,size,up=1){for(let j=0;j<k;j++){const q=this.p[this.i=(this.i+1)%this.n];q.life=rnd(.5,1);q.x.copy(at);q.v.set(rnd(-1,1),rnd(-.4,1.2)*up,rnd(-.6,.8)).multiplyScalar(power*rnd(.4,1));q.s=size*rnd(.5,1.2);this.m.setColorAt(this.i,new T.Color(colors[j%colors.length]))}this.m.instanceColor.needsUpdate=true}
  step(dt,g=6){this.p.forEach((q,i)=>{q.life-=dt;q.v.y-=g*dt;q.x.addScaledVector(q.v,dt);this.o.position.copy(q.x);this.o.scale.setScalar(q.life>0?q.s*Math.min(1,q.life*3):0);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)});this.m.instanceMatrix.needsUpdate=true}}
// Free the graphics memory of a finished game.
export function drop(scene){scene.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m){m.map?.dispose();m.dispose()}});scene.background?.dispose?.()}
