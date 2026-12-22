let ac;
export const unlock=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function tone(f,t=0,d=.18,type='triangle',v=.18,to=f){
  if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;
  o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);
  g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}
export const sfx={
  kick:()=>tone(150,0,.14,'sine',.4,50),
  save:()=>[523,659,784].forEach((f,i)=>tone(f,i*.07)),
  gold:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.07)),
  miss:()=>tone(300,0,.35,'sine',.16,170),
  tick:()=>tone(660,0,.1),go:()=>tone(990,0,.35),pick:()=>tone(880,0,.12,'sine',.2,1200),
  win:()=>[523,523,523,698,880].forEach((f,i)=>tone(f,i*.13,.26))};

// Noor speaks, because the youngest players cannot read. Silent if the device has no Arabic voice.
let voice;const pick=()=>{const v=window.speechSynthesis?.getVoices().filter(v=>/^ar/i.test(v.lang))??[];voice=v.find(v=>v.localService)||v[0]};
pick();window.speechSynthesis?.addEventListener?.('voiceschanged',pick);
export function speak(text){if(!voice)return;const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.pitch=1.4;speechSynthesis.cancel();speechSynthesis.speak(u)}
export const hush=()=>window.speechSynthesis?.cancel();
