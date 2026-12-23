import{file}from'./assets.js';
let ac;const bufs={};
const NAMES=['kick','save','net','goal','clap','slice','splat','catch','punch','whoosh','clang','coin','whistle','bump'];
// Data URLs (single-file preview) are decoded here, because some sandboxes refuse to fetch them.
const bytes=async u=>u.startsWith('data:')?Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)).buffer:(await fetch(u)).arrayBuffer();
export function unlock(){
  try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{return}
  for(const n of NAMES)bufs[n]??=bytes(file(`snd/${n}.mp3`)).then(b=>ac.decodeAudioData(b)).then(b=>bufs[n]=b).catch(()=>{});
}
function play(n,vol=1,rate=1,when=0){
  const b=bufs[n];if(!ac||!(b instanceof AudioBuffer))return;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start(ac.currentTime+when)}
function tone(f,t=0,d=.18,type='triangle',v=.16,to=f){
  if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;
  o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);
  g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}
const vary=()=>.93+Math.random()*.14;
export const sfx={
  kick:()=>play('kick',.8),
  save:()=>{play('save',1,vary());play('clap',.6,1,.12)},
  net:()=>play('net',.9,vary()),
  goal:()=>play('goal',.95,1,.08),
  slice:()=>play('slice',.9,vary()),
  splat:()=>play('splat',1),
  catch:()=>play('catch',.9,vary()),
  punch:()=>play('punch',1,vary()),whoosh:()=>play('whoosh',.8,vary()),clang:()=>play('clang',.7,vary()),coin:()=>play('coin',.6),whistle:()=>play('whistle',.6),bump:()=>play('bump',1),jump:()=>tone(320,0,.18,'sine',.16,640),oh:()=>tone(300,0,.3,'triangle',.12,170),
  star:()=>[784,1047,1319].forEach((f,i)=>tone(f,.04+i*.07)),
  faster:()=>[440,554,659].forEach((f,i)=>tone(f,i*.08,.12)),
  tick:()=>tone(660,0,.1),go:()=>tone(990,0,.35),pick:()=>tone(880,0,.12,'sine',.2,1200),wipe:()=>tone(500,0,.25,'sine',.15,200),
  win:()=>[523,523,523,698,880].forEach((f,i)=>tone(f,i*.13,.26))};

// Anas and Jana speak, because the youngest players cannot read. Recorded lines only: the robot voice of the device
// is used just for the smallest children, and only if a recording cannot be loaded.
const LINES=['hello','menu','pen','back','colour','goal','basket','fruit','penalty','penalty2','boxing','boxing2','run','run2','dance','dance2','ninja','ninja2','well','picture','cool'],COACH=['go','spine','knees','arms','deeper','slow','rest','done'],clips={};
// What the trainer writes on the screen, and the recorded words that go with it.
const HEAR=[[/راحة/,'rest'],[/أبطأ|على كيف/,'slow'],[/ظهر|ضهر|لا تميل|صدر.*عدل/,'spine'],[/وسّع.*ركب/,'knees'],[/انزل|انحني/,'deeper'],[/^(?!.*(ركبت|رجل)).*(ارفع|ادفع|خلي).*(إيدي|فوك|كوع|الكتف|أعلى)/,'arms'],[/^يلا/,'go']];
let talking=null,turn=0,last=0;
const folder=(who,line)=>who=='anas'&&(COACH.includes(line)||grownUp)?'anas3':who;let grownUp=false;
const clip=(who,line)=>{const n=folder(who,line)+'-'+line;return clips[n]??=bytes(file(`snd/${n}.mp3`)).then(b=>ac.decodeAudioData(b))};
export async function speak(who,line,text,grown){
  grownUp=!!grown;let small=!grown;
  if(line=='live'){line=HEAR.find(([r])=>r.test(text))?.[1];if(!line||performance.now()-last<1800&&line!='rest')return;small=false}
  if(!LINES.includes(line)&&!COACH.includes(line))line='go',small=false;
  hush();last=performance.now();if(!ac)return;const mine=turn;for(const l of grown?['well','cool','back',...COACH]:LINES)clip(who,l).catch(()=>{});
  try{const b=await clip(who,line);if(mine!=turn)return;const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();talking=s;S_.last=folder(who,line)+'-'+line}catch{if(small&&mine==turn)read(text,who=='jana')}}
export const S_={last:null};
export const hush=()=>{turn++;try{talking?.stop()}catch{}talking=null;window.speechSynthesis?.cancel()};
let voices=[];const scan=()=>voices=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^ar/i.test(v.lang));
scan();window.speechSynthesis?.addEventListener?.('voiceschanged',scan);
function read(text,girl){
  if(!voices.length)return;const u=new SpeechSynthesisUtterance(text);
  u.voice=voices.find(v=>girl?/laila|mariam|zariyah|salma|hoda|female/i.test(v.name):/maged|majed|tarik|hamed|shakir|naayf|male/i.test(v.name)&&!/female/i.test(v.name))||voices.find(v=>v.localService)||voices[0];
  u.lang=u.voice.lang;u.pitch=1.1;speechSynthesis.speak(u)}

/* ---------- dance music, made here so nothing has to be licensed ---------- */
export const audioNow=()=>ac&&ac.state=='running'?ac.currentTime:null;
export class Music{
  constructor(bpm){this.b=60/bpm;this.step=0;this.out=null}
  start(){if(!ac)return;this.out=ac.createGain();this.out.gain.value=.55;this.out.connect(ac.destination);
    const n=ac.sampleRate*.4,b=this.nz=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  stop(){try{this.out?.gain.setTargetAtTime(0,ac.currentTime,.08);const o=this.out;setTimeout(()=>o?.disconnect(),600)}catch{}this.out=null}
  osc(t,f,d,type,v,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d+.02)}
  hiss(t,d,v,f,q=1){const s=ac.createBufferSource(),g=ac.createGain(),k=ac.createBiquadFilter();s.buffer=this.nz;k.type='bandpass';k.frequency.value=f;k.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(k).connect(g).connect(this.out);s.start(t);s.stop(t+d)}
  // beat: position of the song in beats. Notes are placed a little ahead of time.
  run(beat){
    if(!this.out||!ac)return;const now=ac.currentTime;
    if(this.step<beat*4-2)this.step=Math.ceil(beat*4);
    while(this.step<beat*4+1){const i=this.step++,t=Math.max(now,now+(i/4-beat)*this.b),k=i%16,bar=Math.floor(i/16),part=Math.floor(bar/4)%3;
      if(k%4==0)this.osc(t,150,.22,'sine',.95,48);                                  // kick
      if([2,6,12,14].includes(k))this.hiss(t,.07,.5,2600,2);                        // darbuka "tek"
      if(k==0||k==8)this.osc(t,115,.3,'sine',.6,78);                                // darbuka "dum"
      if(k==4||k==12)this.hiss(t,.16,.55,1500,.7);if(k%2==0)this.hiss(t,.03,.16,8000,.8);
      const root=[55,55,65.4,49][bar%4];if([0,3,6,8,11,14].includes(k))this.osc(t,root,.2,'sawtooth',.2);
      if(bar>=1){const L=[[0,3,2,0,-1,0,2,3],[7,5,3,2,3,2,0,-1],[0,2,3,7,5,3,2,0]][(bar+part)%3],n=L[k/2];if(k%2==0&&n!=null&&!(part==0&&k%4==2)){const f=220*2**([0,1,4,5,7,8,10][(n+7)%7]/12+Math.floor(n/7));this.osc(t,f,.3,'triangle',.24);this.osc(t,f*2.005,.16,'square',.035)}}}}
}
