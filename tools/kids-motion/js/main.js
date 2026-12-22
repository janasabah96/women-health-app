import{Camera,fakeBody,loadModel,load}from'./body.js';
import{GoalGame}from'./goal.js';
import{PaintGame,COLORS,MODES}from'./paint.js';
import{sfx,unlock,speak,hush}from'./sound.js';

const $=s=>document.querySelector(s),home=$('#home'),play=$('#play'),stage=$('#stage'),hud=$('#hud'),panel=$('#panel'),camBox=$('#cam');
const cam=new Camera($('#video'),$('#bones')),hands=[$('#hand0'),$('#hand1')];
const S={screen:'home',game:null,kind:null,touch:false,ptr:{x:.5,y:.4,down:false},level:'easy'};
try{S.level=localStorage.getItem('level')=='hard'?'hard':'easy'}catch{}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- home ---------- */
const demos=[...document.querySelectorAll('.game')].map(b=>({kind:b.dataset.game,c:b.querySelector('canvas'),g:b.dataset.game=='goal'?new GoalGame('easy',true):new PaintGame()}));
let demoT=0;
function fit(c,max=2){const d=Math.min(devicePixelRatio||1,max),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(w&&h&&(c.width!=w||c.height!=h)){c.width=w;c.height=h}return[c.width,c.height]}
function runDemo(dt){
  demoT+=dt;
  for(const d of demos){
    const[W,H]=fit(d.c,1.5),g=d.c.getContext('2d');if(!W)continue;
    // The label covers the bottom of the card, so paint above it.
    const h=H-Math.round(d.c.parentNode.querySelector('span').offsetHeight*W/d.c.clientWidth);
    if(d.kind=='goal'){
      const b=d.g.ball,G=d.g.geo(W,h),tx=b&&!b.state?b.tx:.5;d.x??=.5;const go=b&&b.p>.35&&!b.state;d.x+=((go?.5+(tx-.5)*.55:.5)-d.x)*Math.min(1,dt*5);
      const cx=.5+(d.x-.5)*1.5,aim=go?[(tx-cx)*W/G.U,b.ty]:null,rest=[[-1.2,-.5],[1.2,-.5]];d.h??=[[...rest[0]],[...rest[1]]];
      d.h.forEach((q,i)=>{const t=aim&&(i==0?aim[0]<.1:aim[0]>-.1)?aim:rest[i];q[0]+=(t[0]-q[0])*Math.min(1,dt*9);q[1]+=(t[1]-q[1])*Math.min(1,dt*9)});
      d.g.update(dt,fakeBody(d.x,d.h[0],d.h[1]),W,h);d.g.draw(g,W,h);
    }else{
      d.g.size(W,h);const loop=demoT%16;
      if(loop<d.last){d.g.clear();d.g.mode=d.g.mode=='flower'?'butterfly':'flower'}d.last=loop;
      const step=u=>{const a=u*1.25,r=Math.min(W,h)*(.24+.17*Math.sin(u*2.1));d.g.move(0,W/2+Math.cos(a)*r*1.1,h/2+Math.sin(a*1.7)*r,loop<11,.016)};
      if(!d.pre){d.pre=1;d.g.mode='flower';for(let u=-6;u<0;u+=.03)step(u)}
      step(demoT);d.g.draw(g,W,h)}
  }}
function setLevel(l){S.level=l;try{localStorage.setItem('level',l)}catch{}document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.level==l))}
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>setLevel(b.dataset.level));setLevel(S.level);
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{unlock();open(b.dataset.game)});

$('#buddy').onclick=()=>{unlock();sfx.pick();speak('هلا صديقي! أني نور. شنو نلعب اليوم؟')};

/* ---------- panels ---------- */
// Buttons work by tap, or by holding a hand over them.
function card(html,actions=[]){
  panel.innerHTML=`<div class="card">${html}<div class="row">${actions.map(([t],i)=>`<button class="air ${i?'':'main'}"><span>${t}</span></button>`).join('')}</div></div>`;
  panel.querySelectorAll('button').forEach((b,i)=>b.onclick=actions[i][1]);panel.hidden=false}
const goHome=()=>{S.run++;hush();cam.stop();S.screen='home';S.game=null;play.hidden=true;home.hidden=false;camBox.hidden=true;panel.hidden=true;hud.innerHTML='';hands.forEach(h=>h.hidden=true)};
S.run=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function open(kind){
  const run=++S.run,live=()=>run==S.run;
  S.kind=kind;S.touch=false;S.screen='setup';home.hidden=true;play.hidden=false;hud.innerHTML='';play.classList.remove('setup');
  S.game=kind=='goal'?new GoalGame(S.level):new PaintGame();
  card('<h2>نجهّز اللعبة</h2><p id="msg">إذا طلع سؤال الكاميرا، اضغط سماح.</p><progress id="pg" max="1" value="0"></progress>',[['رجوع',goHome]]);
  const tick=setInterval(()=>{const p=$('#pg');if(p)p.value=load.progress},150);
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    await cam.start();if(!live())return cam.stop();
    await loadModel();if(!live())return;
  }catch(e){
    if(!live())return;cam.stop();console.warn(e);
    const why={NotAllowedError:'الكاميرا مو مسموحة هنا. اسمح بيها من المتصفح وجرب مرة ثانية. إذا فاتح الرابط من داخل تطبيق Claude، افتحه من Safari أو Chrome.',NotFoundError:'ما لكينا كاميرا بهذا الجهاز.',NotReadableError:'الكاميرا مشغولة ببرنامج ثاني. سده وجرب مرة ثانية.'}[e.name]||'ما كدرنا نحمّل تتبع الحركة. تأكد من الإنترنت وجرب مرة ثانية.';
    return card(`<h2>الكاميرا ما اشتغلت</h2><p>${why}</p>`,[['جرب مرة ثانية',()=>open(kind)],['العب باللمس',()=>{S.touch=true;S.run++;begin()}],['رجوع',goHome]]);
  }finally{clearInterval(tick)}
  // Stand back until head, shoulders and hands are visible.
  play.classList.add('setup');camBox.hidden=false;camBox.classList.add('big');
  card('<h2>ارجع ليورا وارفع إيديك</h2><p id="msg">لازم نشوف راسك وإيديك الثنين</p>',[['رجوع',goHome]]);
  speak('ارجع ليورا، وارفع إيديك الثنين');
  let good=0;
  while(live()&&good<8){await sleep(120);const b=cam.body;good=b&&b.vis.head&&b.j.lw[1]<.3&&b.j.rw[1]<.3&&b.vis.lw&&b.vis.rw?good+1:0;$('#msg').textContent=good?'ممتاز! ابقى هيچ':b?'ارفع إيديك الثنين فوق':'لازم نشوف راسك وإيديك الثنين'}
  if(!live())return;
  play.classList.remove('setup');camBox.classList.remove('big');
  for(const n of[3,2,1]){panel.innerHTML=`<div class="count">${n}</div>`;sfx.tick();await sleep(800);if(!live())return}
  sfx.go();begin();speak(kind=='goal'?'صد الكرات!':'حرّك إيدك وارسم!')}

function begin(){
  panel.hidden=true;S.screen='play';hud.innerHTML='';
  if(S.kind=='goal'){
    S.game=new GoalGame(S.level);
    hud.innerHTML='<div class="bar"><div class="chip">النقاط <span class="num" id="sc">0</span></div><div class="chip">الكرة <span class="num" id="sh">1</span></div><div class="sp"></div><button class="chip" id="exit">خروج</button></div>';
  }else{
    const p=S.game=new PaintGame();
    hud.innerHTML=`<div class="bar">${MODES.map(([m,t])=>`<button class="air" data-mode="${m}"><span>${t}</span></button>`).join('')}<div class="sp"></div><button class="air" id="wipe"><span>امسح</span></button><button class="air" id="fin"><span>خلصت</span></button><button class="chip" id="exit" style="min-height:56px">خروج</button></div><div class="pots">${COLORS.map(([n,c])=>`<button class="pot" data-color="${c}" aria-label="${n}" title="${n}" style="background:${c=='rainbow'?'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)':c}"></button>`).join('')}</div>`;
    const mark=()=>{hud.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==p.mode));hud.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color==p.color))};mark();
    hud.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{p.mode=b.dataset.mode;sfx.pick();mark()});
    hud.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{p.color=b.dataset.color;sfx.pick();mark()});
    $('#wipe').onclick=()=>{p.clear();sfx.miss()};$('#fin').onclick=finishPaint;
  }
  $('#exit').onclick=goHome}

const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z" fill="${on?'#ffd02e':'#dfe5ec'}" stroke="#1d2a3a" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
function finishGoal(){
  const g=S.game,n=g.saves>=9?3:g.saves>=5?2:1;S.screen='end';hud.innerHTML='';sfx.win();speak(`عاشت إيدك! صديت ${g.saves} كرات`);
  card(`<div class="stars" role="img" aria-label="${n} من 3 نجوم">${[1,2,3].map(i=>star(i<=n)).join('')}</div><h2>صدّيت ${g.saves} من ${g.total}</h2><p>نقاطك ${g.score}. الكرة الذهبية بثلاث نقاط.</p>`,[['العب بعد',begin],['لعبة ثانية',goHome]])}
async function finishPaint(){
  const p=S.game;if(!p.ink)return;S.screen='end';hud.innerHTML='';sfx.win();speak('الله! شكد حلوة رسمتك!');
  const name={free:'لوحة فنان',butterfly:'فراشة سحرية',flower:'وردة سحرية'}[p.mode],url=p.c.toDataURL('image/jpeg',.9),acts=[['ارسم بعد',begin],['لعبة ثانية',goHome]];
  const html=`<img alt="الرسمة" src="${url}" style="display:block;max-width:100%;max-height:44vh;margin:0 auto 12px;border:12px solid #ffd02e;border-radius:10px"><h2>${name}</h2>`;card(html,acts);
  const run=S.run,dl=await window.claude?.use?.('downloads');
  if(dl&&S.screen=='end'&&run==S.run&&S.game==p)card(html,[...acts,['احفظ الرسمة',async()=>{try{await dl.save({filename:'rasma.jpg',data:await new Promise(r=>p.c.toBlob(r,'image/jpeg',.92))})}catch(e){console.warn(e)}}]])}

/* ---------- hands as pointers ---------- */
// Full arm reach covers the whole screen, wherever the child stands.
const reach=q=>({x:Math.max(.02,Math.min(.98,.5+q[0]/4.4)),y:Math.max(.02,(q[1]+1.7)/2.8)});
const hold=[{},{}];
function airButtons(pts,dt){
  const all=[...play.querySelectorAll('.air,.pot')].filter(b=>!b.closest('[hidden]'));let over=false;
  pts.forEach((p,i)=>{
    const h=hold[i];let hit=null;
    if(p&&p.y<1)for(const b of all){const r=b.getBoundingClientRect(),X=p.x*innerWidth,Y=p.y*innerHeight;if(X>r.left-8&&X<r.right+8&&Y>r.top-8&&Y<r.bottom+8){hit=b;break}}
    if(hit!=h.b){h.b?.style.removeProperty('--p');h.b=hit;h.t=0;h.fired=false}
    if(hit){over=true;p.over=true;const need=hit.classList.contains('pot')?.35:1.1;h.t+=dt;hit.style.setProperty('--p',Math.min(1,h.t/need));
      if(h.t>need&&!h.fired&&hit.getAttribute('aria-pressed')!='true'){h.fired=true;hit.style.removeProperty('--p');hit.click()}}
    hands[i].style.setProperty('--p',hit?Math.min(1,h.t/(hit.classList.contains('pot')?.35:1.1)):0)});
  return over}
function showHands(pts,pen){hands.forEach((el,i)=>{const p=pts[i];el.hidden=!p||p.y>1.02;if(p){el.style.transform=`translate(${Math.max(0,Math.min(1,p.x))*innerWidth}px,${Math.max(0,p.y)*innerHeight}px)`;el.classList.toggle('pen',!!pen&&!p.over);if(pen)el.style.setProperty('--c',pen)}})}

const at=e=>{S.ptr.x=e.clientX/innerWidth;S.ptr.y=e.clientY/innerHeight};
stage.addEventListener('pointerdown',e=>{at(e);S.ptr.down=true;stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',at);for(const n of['pointerup','pointercancel'])stage.addEventListener(n,()=>S.ptr.down=false);

/* ---------- loop ---------- */
let prev=performance.now();
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000);prev=now;
  if(S.screen=='home'){if(!calm||demoT<2.2)runDemo(calm?.05:dt);return}
  const[W,H]=fit(stage,1.5),g=stage.getContext('2d');if(!W)return;
  let body=S.touch?null:cam.update(now);const p=S.ptr;
  if(S.touch&&S.kind=='goal'){const G=S.game.geo(W,H),x=.5+(p.x-.5)*.5,cx=(.5+(x-.5)*1.5)*W,h=[(p.x*W-cx)/G.U,(p.y*H-G.sh)/G.U];body=fakeBody(x,[Math.min(h[0],0)-.3,h[1]],[Math.max(h[0],0)+.3,h[1]])}
  const pts=body&&!S.touch?['l','r'].map(s=>body.vis[s+'w']?reach(body.j[s+'i']):null):[null,null];
  if(S.kind=='goal'){
    const q=S.game;q.update(S.screen=='play'?dt:0,body,W,H);q.draw(g,W,H);
    if(S.screen=='play'){const s=$('#sc'),n=$('#sh');if(s){s.textContent=q.score;n.textContent=`${Math.max(1,q.shot)}/${q.total}`}if(q.done)finishGoal()}
  }else{
    const q=S.game;q.size(W,H);
    if(S.screen=='play'){
      airButtons(pts,dt);
      if(S.game==q&&S.screen=='play'){if(S.touch)q.move(0,p.x*W,p.y*H,p.down,dt);else pts.forEach((a,i)=>q.move(i,a?a.x*W:0,a?a.y*H:0,!!a&&a.y<1&&!a.over,dt))}}
    q.draw(g,W,H)}
  if(S.screen=='end')airButtons(pts,dt);
  if(S.screen=='end'||S.screen=='play'&&S.kind=='draw')showHands(pts,S.screen=='play'?S.game.css:null);else hands.forEach(h=>h.hidden=true)}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.screen!='home'&&!S.touch)goHome()});
window.__S=S;window.__cam=cam;
loadModel().catch(()=>{});
