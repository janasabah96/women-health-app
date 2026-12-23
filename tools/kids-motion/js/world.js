// Shared 3D bits: renderer, lights, textures, balls, sparks.
import * as T from'../lib/three.js';
import{file}from'./assets.js';
export{T};
export const rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let R;
export function renderer(){
  if(!R){const c=document.querySelector('#gl');R=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.LinearToneMapping;R.toneMappingExposure=.86}
  return R}
// Two players: each game draws in its own half. half: null, 0 (player 1) or 1 (player 2). Tall screens are split top and bottom.
export const split={half:null,tall:false};
export function fitView(cam){
  const r=renderer(),c=r.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;
  const d=Math.min(devicePixelRatio||1,1.5),s=r.getSize(new T.Vector2());
  if(s.x!=w||s.y!=h||r.getPixelRatio()!=d){r.setPixelRatio(d);r.setSize(w,h,false)}
  const q=split.half,v=split.tall,W=q==null||v?w:w/2,H=q==null||!v?h:h/2;
  r.setScissorTest(q!=null);if(q==null)r.setViewport(0,0,w,h);else{const x=v?0:q*W,y=v?(1-q)*H:0;r.setViewport(x,y,W,H);r.setScissor(x,y,W,H)}
  if(cam.aspect!=W/H){cam.aspect=W/H;cam.updateProjectionMatrix();return'new'}return true}
export function sun(scene,x,y,z,box){
  scene.add(new T.HemisphereLight('#eef6ff','#b9c79a',1.55));
  const l=new T.DirectionalLight('#fff1d2',2.3);l.position.set(x,y,z);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.02;
  Object.assign(l.shadow.camera,{left:-box,right:box,top:box,bottom:-box,near:1,far:40});scene.add(l,l.target);return l}
export function paint(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Hand-drawn look: flat colour with one soft shadow tone and a thin brown ink line around every shape.
const STEP=new T.DataTexture(new Uint8Array([165,165,255,255]),4,1,T.RedFormat);STEP.needsUpdate=true;
export const mat=(color,{roughness,metalness,...o}={})=>new T.MeshToonMaterial({color,gradientMap:STEP,...o});
const INK={};
const line=w=>INK[w]??=(()=>{const m=new T.MeshBasicMaterial({color:'#3a251c',side:T.BackSide,polygonOffset:true,polygonOffsetFactor:3,polygonOffsetUnits:6});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  mvPosition.xyz+=normalize(normalMatrix*normal)*${w.toFixed(4)};gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'ink'+w;m.keep=true;return m})();
export function ink(root,w=.007){const all=[];root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.plain)all.push(o)});for(const o of all){const l=new T.Mesh(o.geometry,line(w));l.userData.plain=true;o.add(l)}return root}
// A painted picture as a texture; it appears as soon as the file has loaded.
const PICS={};
export function picture(name,then){const p=PICS[name]??=(()=>{const i=new Image();i.src=file('img/'+name);return i})();const t=new T.Texture(p);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const go=()=>{t.needsUpdate=true;then?.(p)};p.complete&&p.naturalWidth?go():p.addEventListener('load',go,{once:true});return t}
// The painted meadow. region: which part of the picture's height is used, from the bottom (0) to the top (1).
const photo=new Image();let ready=false;photo.onload=()=>ready=true;photo.src=file('img/bg-meadow.webp');
const meadow=()=>{const t=new T.Texture(photo);t.colorSpace=T.SRGBColorSpace;if(ready)t.needsUpdate=true;else photo.addEventListener('load',()=>t.needsUpdate=true);return t};
export function backdrop(scene,lo=0,hi=1){
  const t=scene.background=meadow(),A=16/9/(hi-lo);scene.onBeforeRender=(r,s,cam)=>{const a=cam.aspect;if(a<A){t.repeat.set(a/A,hi-lo);t.offset.set((1-a/A)/2,lo)}else{const h=(hi-lo)*A/a;t.repeat.set(1,h);t.offset.set(0,lo+(hi-lo-h)*.35)}}}
// The same picture standing at the far end of a field.
export function horizon(scene,z,w=84){const t=meadow(),lo=.262;t.repeat.set(1,1-lo);t.offset.set(0,lo);const h=w*9/16*(1-lo),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,fog:false,toneMapped:false}));m.position.set(0,h/2-.15,z);scene.add(m);return m}
export function grassTexture(stripes){return paint(512,512,(g,w,h)=>{
  g.fillStyle='#8fb84c';g.fillRect(0,0,w,h);if(stripes){g.fillStyle='#86b047';g.fillRect(0,0,w,h/2)}g.lineCap='round';
  for(let i=0;i<420;i++){g.strokeStyle=Math.random()<.5?'#6f9a3a55':'#b5d06a55';g.lineWidth=rnd(1.5,3.5);const x=rnd(0,w),y=rnd(0,h);g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(6,16));g.stroke()}})}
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
    this.m=new T.InstancedMesh(new T.SphereGeometry(1,8,6),mat('#fff'),n);this.m.frustumCulled=false;this.o=new T.Object3D;const c=new T.Color('#fff');for(let i=0;i<n;i++)this.m.setColorAt(i,c);scene.add(this.m);this.step(0)}
  burst(at,colors,k,power,size,up=1){for(let j=0;j<k;j++){const q=this.p[this.i=(this.i+1)%this.n];q.life=rnd(.5,1);q.x.copy(at);q.v.set(rnd(-1,1),rnd(-.4,1.2)*up,rnd(-.6,.8)).multiplyScalar(power*rnd(.4,1));q.s=size*rnd(.5,1.2);this.m.setColorAt(this.i,new T.Color(colors[j%colors.length]))}this.m.instanceColor.needsUpdate=true}
  step(dt,g=6){this.p.forEach((q,i)=>{q.life-=dt;q.v.y-=g*dt;q.x.addScaledVector(q.v,dt);this.o.position.copy(q.x);this.o.scale.setScalar(q.life>0?q.s*Math.min(1,q.life*3):0);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)});this.m.instanceMatrix.needsUpdate=true}}
// Free the graphics memory of a finished game.
export function drop(scene){scene.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m&&!m.keep){m.map?.dispose();m.dispose()}});scene.background?.dispose?.()}
