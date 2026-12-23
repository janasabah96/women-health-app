// The phone and the big screen open the same page, signed in to the same account. The phone is the camera and the remote
// control; the screen shows the game. Only the numbers of the joints travel, never a picture.
const KEYS=['head','ls','rs','le','re','lw','rw','li','ri','lh','rh','lk','rk','la','ra'],n=(v,k=100)=>Math.round((+v||0)*k);
export function pack(b){if(!b)return null;let vis=0;KEYS.forEach((k,i)=>{if(b.vis[k])vis|=1<<i});const o=[n(b.w,1e3),n(b.x,1e3),n(b.lift),n(b.y),n(b.t,1e3),vis];for(const k of KEYS)o.push(n(b.j[k][0]),n(b.j[k][1]));if(b.p?.ls)for(const k of KEYS)o.push(...b.p[k].map(v=>n(v)));return o}
export function unpack(a){
  if(!Array.isArray(a)||a.length<36||a.length>90||!a.every(Number.isFinite))return null;const b={w:Math.max(.02,a[0]/1e3),x:a[1]/1e3,lift:a[2]/100,y:a[3]/100,t:a[4]/1e3,j:{},p:{},vis:{}};
  KEYS.forEach((k,i)=>{b.vis[k]=!!(a[5]>>i&1);b.j[k]=[a[6+i*2]/100,a[7+i*2]/100];if(a.length>=81)b.p[k]=[0,1,2].map(d=>a[36+i*3+d]/100)});return b}
export class Link{
  constructor(on){this.on=on;this.role=null;this.up=false;this.frame=null;this.n=0;this.seen={}}
  // role: 'screen' or 'cam'. Resolves to false where pages cannot talk to each other.
  async open(role){
    try{this.room??=await Promise.race([window.claude?.use?.('room')??null,new Promise(r=>setTimeout(()=>r(null),15000))])}catch{this.room=null}
    if(!this.room)return false;this.role=role;this.id=Math.random().toString(36).slice(2,8);this.since=Date.now();
    this.off?.();this.off=this.room.onPeers(c=>this.look(c.peers),()=>{this.up=false;this.on.lost?.(true)});
    await this.send({role,id:this.id,f:null,pen:null,cmd:null,want:null,msg:null});return true}
  send(o){return this.room?.presence(o).catch(()=>{})}
  close(){this.off?.();this.off=null;this.send({role:null,f:null,pen:null,cmd:null,want:null,msg:null});this.role=null;this.up=false;this.frame=null;this.other=null}
  look(peers){
    if(!this.role)return;const want=this.role=='cam'?'screen':'cam';
    // only this person's own devices; the one that changed last wins
    const all=peers.filter(p=>p.isMe&&!p.sameTab&&p.presence?.role==want),o=all.find(p=>p.peer==this.other)||all.sort((a,b)=>b.updatedAt-a.updatedAt)[0];
    if(!o){if(this.up){this.up=false;this.frame=null;this.other=null;this.on.lost?.()}return}
    if(!this.up||this.other!=o.peer){this.other=o.peer;this.up=true;this.seen={};this.on.found?.()}
    const d=o.presence;
    if(want=='cam'){
      if(Array.isArray(d.f)&&d.f[0]!==this.seen.f){this.seen.f=d.f[0];this.frame={n:d.f[0],at:performance.now(),b:[unpack(d.f[1]),unpack(d.f[2])],pen:Array.isArray(d.pen)?{x:+d.pen[0]/1e3||0,y:+d.pen[1]/1e3||0,grip:!!d.pen[2]}:null}}
      if(d.cmd&&d.cmd.n!==this.did){this.did=d.cmd.n;this.on.cmd?.(d.cmd)}
      if(d.msg!==this.seen.m){this.seen.m=d.msg;if(d.msg)this.on.trouble?.(String(d.msg).slice(0,40))}
    }else{const s=JSON.stringify([d.want,d.msg]);if(s!==this.seen.w){this.seen.w=s;this.on.want?.(d.want||null,typeof d.msg=='string'?d.msg.slice(0,160):'')}}}
  cmd(o){return this.send({cmd:{...o,n:Date.now()}})}
  // the phone, up to 30 times a second
  push(cam){const t=performance.now();if(t-(this.at||0)<32)return;this.at=t;const p=cam.pen;this.send({f:[++this.n,...cam.bodies.slice(0,cam.two?2:1).map(pack)],pen:p?[n(p.x,1e3),n(p.y,1e3),p.grip?1:0]:null})}
}
