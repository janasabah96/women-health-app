import{file}from'./assets.js';
let ac;const bufs={};
const NAMES=['kick','save','net','goal','clap','slice','splat','catch'];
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
  star:()=>[784,1047,1319].forEach((f,i)=>tone(f,.04+i*.07)),
  faster:()=>[440,554,659].forEach((f,i)=>tone(f,i*.08,.12)),
  tick:()=>tone(660,0,.1),go:()=>tone(990,0,.35),pick:()=>tone(880,0,.12,'sine',.2,1200),wipe:()=>tone(500,0,.25,'sine',.15,200),
  win:()=>[523,523,523,698,880].forEach((f,i)=>tone(f,i*.13,.26))};

// Anas and Jana speak, because the youngest players cannot read. Silent if the device has no Arabic voice.
let voices=[];const scan=()=>voices=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^ar/i.test(v.lang));
scan();window.speechSynthesis?.addEventListener?.('voiceschanged',scan);
export function speak(text,girl){
  if(!voices.length)return;const u=new SpeechSynthesisUtterance(text);
  u.voice=voices.find(v=>girl?/laila|mariam|zariyah|salma|hoda|female/i.test(v.name):/maged|majed|tarik|hamed|shakir|naayf|male/i.test(v.name)&&!/female/i.test(v.name))||voices.find(v=>v.localService)||voices[0];
  u.lang=u.voice.lang;u.pitch=girl?1.6:1.4;speechSynthesis.cancel();speechSynthesis.speak(u)}
export const hush=()=>window.speechSynthesis?.cancel();
