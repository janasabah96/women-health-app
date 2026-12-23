// The harder sword game: two swords, everything flies up from below, and lanterns must be cut along their arrow.
import{T,paint,mat,rnd,clamp}from'./world.js';
import{FruitGame,FRUIT,GOOD}from'./fruit.js';
import{sfx}from'./sound.js';
FRUIT.lantern={only:1,size:.95,juice:['#ffd36b','#ff6a3d'],profile:t=>{const a=t*Math.PI;return[Math.pow(Math.sin(a),.55)*.95,-Math.cos(a)*1.02]},skin:(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d4503f');q.addColorStop(.5,'#ee7a4c');q.addColorStop(1,'#d4503f');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#7c0f12';for(let y=14;y<h;y+=21)g.fillRect(0,y,w,4);g.fillStyle='#e8b43a';g.fillRect(0,0,w,18);g.fillRect(0,h-18,w,18)},flesh:(g,R)=>{for(const[r,c]of[[1,'#a81618'],[.93,'#ffb84d'],[.6,'#ffe29a'],[.3,'#fffbe8']]){g.fillStyle=c;g.beginPath();g.arc(0,0,R*r,0,7);g.fill()}}};
export class NinjaGame extends FruitGame{
  constructor(level,who){super('hard',who);this.L={...this.L,every:1.5};this.need=3.4;this.wordAt=[.24,.75];this.wave=1}
  scenery(){
    this.wall.material.map.dispose();this.wall.material=new T.MeshBasicMaterial({map:paint(2048,1024,(g,w,h)=>{
      const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#131a45');q.addColorStop(.6,'#4a3a86');q.addColorStop(1,'#d9708a');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<230;i++){g.fillStyle=`rgba(255,255,255,${rnd(.2,.9)})`;g.beginPath();g.arc(rnd(0,w),rnd(0,h*.55),rnd(.7,2.4),0,7);g.fill()}
      const mx=w*.62,my=h*.37;let m=g.createRadialGradient(mx,my,90,mx,my,330);m.addColorStop(0,'#fff3c955');m.addColorStop(1,'#fff0');g.fillStyle=m;g.fillRect(0,0,w,h);g.fillStyle='#fff3cf';g.beginPath();g.arc(mx,my,118,0,7);g.fill();g.fillStyle='#ecd9a455';for(const[x,y,r]of[[-40,-30,24],[35,20,32],[-10,55,17],[50,-50,14]]){g.beginPath();g.arc(mx+x,my+y,r,0,7);g.fill()}
      for(const[c,b,a]of[['#3a3476',.66,120],['#2a2760',.75,95],['#1a1a45',.85,60]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=16)g.lineTo(x,h*b-Math.abs(Math.sin(x*.004+b*9))*a-Math.sin(x*.013+b*5)*18);g.lineTo(w,h);g.fill()}
      g.fillStyle='#0f1030';const tower=(x,y,s)=>{for(let i=0;i<4;i++){const W=(150-i*26)*s,Y=y-i*68*s;g.fillRect(x-W*.32,Y-50*s,W*.64,56*s);g.beginPath();g.moveTo(x-W*.72,Y-40*s);g.quadraticCurveTo(x-W*.35,Y-56*s,x-W*.26,Y-82*s);g.lineTo(x+W*.26,Y-82*s);g.quadraticCurveTo(x+W*.35,Y-56*s,x+W*.72,Y-40*s);g.fill()}g.fillRect(x-3*s,y-340*s,6*s,70*s)};tower(w*.4,h*.86,1.15);tower(w*.8,h*.88,.8);g.fillStyle='#ffc861';for(let i=0;i<4;i++)g.fillRect(w*.4-9,h*.86-i*78-30,18,22);g.fillStyle='#0b0c26';g.fillRect(0,h*.86,w,h)})});
    this.wall.receiveShadow=false}
  one(k){
    const n=this.items.length;this.want=k;let i=0;do{while(this.items.length>n)this.scene.remove(this.items.pop().g);super.spawn()}while(k!='lantern'&&this.items.at(-1).k!=k&&++i<200);
    const o=this.items.at(-1),W=5*this.cam.aspect;o.x0=rnd(-.8,.8)*(W-1);o.g.position.set(o.x0,-6.2,0);o.v=rnd(10.6,12.4);o.x=clamp(-o.x0*rnd(.1,.5)+rnd(-.8,.8),-2.2,2.2);
    if(k=='lantern'){o.dir=[0,Math.PI/2,Math.PI,-Math.PI/2][Math.random()*4|0];o.s=[0,1,0];o.g.rotation.set(0,0,0)}else o.s=o.s.map(q=>q*1.6);return o}
  spawn(){
    if(!this.cam.aspect)return;const e=60-this.left,n=1+(Math.random()<.25+e*.006)+(e>30&&Math.random()<.35);for(let i=0;i<n;i++){const r=Math.random();this.one(r<.17?'rotten':r<.42?'lantern':GOOD[Math.random()*GOOD.length|0]).v+=i*.5}}
  update(dt,tips){const w=1+Math.min(3,(60-this.left)/15|0);if(w>this.wave){this.wave=w;this.word={text:`الموجة ${w}`,c:'#ffd02e',life:1};sfx.faster()}super.update(dt,tips)}
  fly(o,dt){o.v-=9.5*dt;const p=o.g.position;p.y+=o.v*dt;p.x+=o.x*dt;o.g.rotation.x+=o.s[0]*dt;o.g.rotation.y+=o.s[1]*dt;o.g.rotation.z+=o.s[2]*dt;if(p.y<-6.6&&o.v<0)o.dead=true}
  may(o,a){
    if(o.dir==null)return true;const d=Math.abs(Math.atan2(Math.sin(a-o.dir),Math.cos(a-o.dir)));if(d<.95)return true;
    if(!(this.clock-o.rang<.35)){o.rang=this.clock;sfx.clang();o.v+=1.2;this.word={text:'ويه السهم!',c:'#fff',life:.7}}return false}
  slice(o,a){super.slice(o,a);if(o.dir!=null){this.score+=2;this.word={text:'فانوس! +3',c:'#ffd02e',life:.8}}}
  sign(g,W,H){
    const u=H/10;for(const o of this.items)if(o.dir!=null&&!o.cut){const p=o.g.position,r=o.r*u*.78;g.save();g.translate(W/2+p.x*u,H/2-p.y*u);g.rotate(-o.dir);g.fillStyle='#fff';g.strokeStyle='#5c0c10';g.lineWidth=r*.16;g.lineJoin='round';g.beginPath();[[-.8,-.22],[.05,-.22],[.05,-.62],[.85,0],[.05,.62],[.05,.22],[-.8,.22]].forEach(q=>g.lineTo(q[0]*r,q[1]*r));g.closePath();g.stroke();g.fill();g.restore()}}
}
