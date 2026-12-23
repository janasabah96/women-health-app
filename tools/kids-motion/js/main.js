import{file}from'./assets.js';
import{Camera,fakeBody,loadModel,load}from'./body.js';
import{GoalGame}from'./goal.js';
import{BasketGame}from'./basket.js';
import{FruitGame}from'./fruit.js';
import{PenaltyGame}from'./penalty.js';
import{BoxingGame}from'./boxing.js';
import{RunGame}from'./run.js';
import{DanceGame}from'./dance.js';
import{NinjaGame}from'./ninja.js';
import{PaintGame,COLORS,SIZES}from'./paint.js';
import{T}from'./world.js';
import{LOOK}from'./kid.js';
import{sfx,unlock,speak,hush}from'./sound.js';

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],home=$('#home'),menu=$('#menu'),play=$('#play'),stage=$('#stage'),hud=$('#hud'),panel=$('#panel'),camBox=$('#cam');
const cam=new Camera($('#video'),$('#bones')),hands=[$('#hand0'),$('#hand1')];
const S={screen:'home',who:null,mode:'camera',game:null,kind:null,ptr:{x:.5,y:.55,down:false,in:false},level:'easy',run:0,keys:{},tap:false,swipe:null};
const store={get(k){try{return localStorage.getItem(k)}catch{}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
document.body.style.setProperty('--meadow',`url("${file('img/bg-meadow.webp')}")`);
all('[data-img]').forEach(i=>i.src=file(i.dataset.img));
// Every line exists for a boy and for a girl.
const w=(boy,girl)=>S.who=='jana'?girl:boy;
const say=(line,t)=>speak(S.who,line,t);

/* ---------- welcome ---------- */
const HELLO={anas:'هلا صديقي! اني اسمي أنس، تعال نلعب سوه!',jana:'أهلا صديقتي! اني اسمي جنى، تعالي نلعب سوه!'};
// The arm turns around the elbow, measured on the cut-out pictures.
const ELBOW={anas:'19.1% 30.1%',jana:'83.6% 36.1%',anas2:'16% 27.1%',jana2:'82% 30.6%'};
// Anas and Jana are older for the older age group.
const look=who=>who+(S.level=='hard'?'2':'');
function dress(box,who){const[a,b]=box.querySelectorAll('img');a.src=file(`img/${look(who)}.webp`);b.src=file(`img/${look(who)}-arm.webp`);b.style.transformOrigin=ELBOW[look(who)]}
all('.friend').forEach(b=>{b.onclick=()=>{unlock();sfx.pick();choose(b.dataset.who)}});
function choose(who){
  S.who=who;document.body.classList.remove('anas','jana');document.body.classList.add(who);$('.friends').classList.add('on');
  all('.friend').forEach(b=>{const on=b.dataset.who==who,q=b.querySelector('.say');b.setAttribute('aria-pressed',on);q.hidden=!on;q.textContent=HELLO[who]});
  $('#start').disabled=false;$('#start').textContent="يلا نلعب";$('#ask').textContent=w('شكد عمرك؟','شكد عمرج؟');say('hello',HELLO[who])}
function setLevel(l){S.level=l;store.set('level',l);all('[data-level]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.level==l));
  document.body.classList.toggle('old',l=='hard');all('.friend').forEach(b=>dress(b.querySelector('.fig'),b.dataset.who))}
all('[data-level]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setLevel(b.dataset.level)});setLevel(store.get('level')=='hard'?'hard':'easy');
$('#start').onclick=()=>{unlock();sfx.go();showMenu();say('menu','شنو نلعب اليوم؟')};

/* ---------- games menu ---------- */
const best=(k,v)=>{const id=`best_${S.who}_${S.level}_${k}`;if(v!=null)store.set(id,v);return+store.get(id)||0};
function show(name){S.screen=name;home.hidden=name!='home';menu.hidden=name!='menu';play.hidden=name=='home'||name=='menu'}
function showMenu(){
  dress($('#buddy'),S.who);all('[data-for]').forEach(b=>b.hidden=b.dataset.for!=S.level);
  all('[data-game]').forEach(b=>{const n=best(b.dataset.game);b.querySelector('em').textContent=n?w('رقمك ','رقمج ')+n:''});
  $('#hey').textContent='شنو نلعب اليوم؟';$('#back').textContent=w('غيّر اللاعب','غيّري اللاعب');setMode(S.mode);show('menu')}
function setMode(m){S.mode=m;store.set('mode',m);all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==m));
  $('#how').textContent=m=='camera'?'صورة الكاميرا تبقى داخل الجهاز، ما تنحفظ ولا تنرسل.':w('حرّك الماوس أو إصبعك على الشاشة.','حرّكي الماوس أو إصبعج على الشاشة.');
  if(m=='camera'&&S.screen!='home')loadModel('pose').catch(()=>{})}
S.mode=window.__FILES?'mouse':store.get('mode')=='mouse'?'mouse':'camera';
all('[data-mode]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setMode(b.dataset.mode)});
$('#back').onclick=()=>{hush();show('home')};
all('[data-game]').forEach(b=>b.onclick=()=>{unlock();open(b.dataset.game)});

/* ---------- panels ---------- */
// Buttons work by tap, or by holding a hand over them.
function card(html,actions=[],face=true){
  panel.innerHTML=`<div class="card">${face?'<div class="face"></div>':''}${html}<div class="row">${actions.map(([t],i)=>`<button class="air ${i?'':'main'}"><span>${t}</span></button>`).join('')}</div></div>`;
  const f=panel.querySelector('.face');if(f)f.style.backgroundImage=`url("${file(`img/${look(S.who)}.webp`)}")`;
  panel.querySelectorAll('button').forEach((b,i)=>b.onclick=actions[i][1]);panel.hidden=false}
function endGame(){S.game?.end?.();S.game=null}
const toMenu=()=>{S.run++;hush();cam.stop();endGame();play.className='';camBox.hidden=true;camBox.classList.remove('wide');panel.hidden=true;hud.innerHTML='';hands.forEach(h=>h.hidden=true);showMenu()};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PEN='فلنمسك القلم لنرسم معا';

async function open(kind){
  const run=++S.run,live=()=>run==S.run;S.kind=kind;endGame();hud.innerHTML='';panel.hidden=true;camBox.hidden=true;show('setup');play.className=S.mode+' k-'+kind+(kind=='draw'?' desk draw':'');
  if(S.mode=='mouse'){
    if(kind!='draw')return intro(live);
    card(`<h2>${PEN}</h2><p>${w('اضغط','اضغطي')} على الورقة و${w('اسحب','اسحبي')}، والقلم يرسم. ${w('ارفع إيدك','ارفعي إيدج')} والقلم يوقف.</p>`,[["مسكت القلم",begin],['رجوع',toMenu]]);return say('pen',PEN)}
  card(`<h2>نجهّز اللعبة</h2><p id="msg">إذا طلع سؤال الكاميرا، ${w('اضغط','اضغطي')} سماح.</p><progress id="pg" max="1" value="0"></progress>`,[['رجوع',toMenu]]);
  const tick=setInterval(()=>{const p=$('#pg');if(p)p.value=load.progress},150),track=kind=='draw'?'hand':'pose';
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    await cam.start(track);if(!live())return cam.stop();
    await loadModel(track);if(!live())return;
  }catch(e){
    if(!live())return;cam.stop();console.warn(e);
    const why={NotAllowedError:'الكاميرا مو مسموحة هنا. لازم تنسمح من المتصفح. إذا الرابط مفتوح من داخل تطبيق Claude، ينفتح من Safari أو Chrome.',NotFoundError:'ما لكينا كاميرا بهذا الجهاز.',NotReadableError:'الكاميرا مشغولة ببرنامج ثاني. لازم ينسد أول.'}[e.name]||'ما كدرنا نحمّل تتبع الحركة. لازم نتأكد من الإنترنت.';
    return card(`<h2>الكاميرا ما اشتغلت</h2><p>${why}</p>`,[[w('العب بالماوس أو اللمس','العبي بالماوس أو اللمس'),()=>{setMode('mouse');open(kind)}],[w('جرب مرة ثانية','جربي مرة ثانية'),()=>open(kind)],['رجوع',toMenu]]);
  }finally{clearInterval(tick)}
  play.classList.add('setup');camBox.hidden=false;camBox.classList.add('wide');let good=0;
  if(kind=='draw'){
    // Nothing is drawn until the fingers really hold a pen.
    card(`<h2>${PEN}</h2><p id="msg"></p>`,[['رجوع',toMenu]]);say('pen',PEN);
    while(live()&&good<6){await sleep(110);const p=cam.pen;good=p?.grip?good+1:0;$('#msg').textContent=good?'ممتاز! مسكنا القلم':p?w('ضم إصبعك على الإبهام، مثل مسكة القلم','ضمّي إصبعج على الإبهام، مثل مسكة القلم'):w('ارفع إيدك والقلم كدام الكاميرا','ارفعي إيدج والقلم كدام الكاميرا')}
  }else{
    const up=w('ارجع ليورا وارفع إيديك','ارجعي ليورا وارفعي إيديج'),legs=kind=='penalty',see=legs?w('لازم نشوفك كلك، من راسك لرجليك','لازم نشوفج كلج، من راسج لرجليج'):w('لازم نشوف راسك وإيديك الثنين','لازم نشوف راسج وإيديج الثنين');card(`<h2>${up}</h2><p id="msg">${see}</p>`,[['رجوع',toMenu]]);say('back',up);
    while(live()&&good<8){await sleep(120);const b=cam.body;const feet=!legs||b&&b.vis.lk&&b.vis.rk;good=b&&feet&&b.vis.head&&b.j.lw[1]<.3&&b.j.rw[1]<.3&&b.vis.lw&&b.vis.rw?good+1:0;$('#msg').textContent=good?w('ممتاز! ابقى هيچ','ممتاز! ابقي هيچ'):b&&!feet?w('بعد شوية ليورا، حتى تبين رجليك','بعد شوية ليورا، حتى تبين رجليج'):b?w('ارفع إيديك الثنين فوق','ارفعي إيديج الثنين فوق'):see}}
  if(!live())return;play.classList.remove('setup');camBox.classList.remove('wide');
  if(kind=='draw'){sfx.go();return begin()}
  intro(live)}

const RULE={goal:()=>w('صد الكرات بإيدك وجسمك!','صدّي الكرات بإيدج وجسمج!'),basket:()=>w('السلة وياك، اجمع الكرات!','السلة وياج، اجمعي الكرات!'),fruit:()=>w('قطّع الفاكهة، بس لا تلمس التالفة!','قطّعي الفاكهة، بس لا تلمسين التالفة!'),
  penalty:()=>S.mode=='mouse'?w('وجّه الدائرة على الهدف واضغط!','وجّهي الدائرة على الهدف واضغطي!'):w('ميّل جسمك حتى توجّه، وشوت برجلك!','ميّلي جسمج حتى توجّهين، وشوتي برجلج!'),
  boxing:()=>S.mode=='mouse'?w('اضغط على الهدف، ومن يجي السهم روح ويّاه!','اضغطي على الهدف، ومن يجي السهم روحي ويّاه!'):w('الأحمر باليمين والأزرق باليسار، ومن يجي السهم روح ويّاه!','الأحمر باليمين والأزرق باليسار، ومن يجي السهم روحي ويّاه!'),
  run:()=>S.mode=='mouse'?w('حرّك يمين ويسار، اضغط حتى تطفر، وانزل جوه من يجي القماش!','حرّكي يمين ويسار، اضغطي حتى تطفرين، وانزلي جوه من يجي القماش!'):w('اركض بمكانك، اطفر، انزل، وتحرك يمين ويسار!','اركضي بمكانج، اطفري، انزلي، وتحركي يمين ويسار!'),
  dance:()=>S.mode=='mouse'?w('اضغط من توصل الحركة للدائرة الصفرة!','اضغطي من توصل الحركة للدائرة الصفرة!'):w('قلّد حركات المدرب ويه الموسيقى!','قلّدي حركات المدرب ويه الموسيقى!'),
  ninja:()=>S.mode=='mouse'?w('قطّع الفاكهة، والفانوس ويه اتجاه السهم!','قطّعي الفاكهة، والفانوس ويه اتجاه السهم!'):w('سيفين بإيديك! الفانوس ينقطع ويه اتجاه السهم','سيفين بإيديج! الفانوس ينقطع ويه اتجاه السهم')};
async function intro(live){
  if(!build())return;const r=RULE[S.kind]();say(S.kind+(S.mode=='mouse'&&!['goal','basket','fruit'].includes(S.kind)?'2':''),r);
  for(const n of[3,2,1]){panel.innerHTML=`<div class="count">${n}</div>`;panel.hidden=false;hud.innerHTML=`<div id="tip" style="top:14%">${r}</div>`;sfx.tick();await sleep(850);if(!live())return}
  sfx.go();begin(true)}
function build(){
  endGame();try{S.game={goal:()=>new GoalGame(S.level,S.who),basket:()=>new BasketGame(S.level,look(S.who)),fruit:()=>new FruitGame(S.level,look(S.who)),draw:()=>new PaintGame(LOOK[look(S.who)]),penalty:()=>new PenaltyGame(S.level,look(S.who)),boxing:()=>new BoxingGame(S.level,look(S.who)),run:()=>new RunGame(S.level,look(S.who)),dance:()=>new DanceGame(S.level,look(S.who)),ninja:()=>new NinjaGame(S.level,look(S.who))}[S.kind]();return true}
  catch(e){console.warn(e);cam.stop();camBox.hidden=true;card('<h2>هذا الجهاز ما يشغّل اللعبة</h2><p>المتصفح ما يدعم الرسم ثلاثي الأبعاد. جهاز أو متصفح ثاني يحلها.</p>',[['رجوع',toMenu]]);return false}}

const HEART=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.200 12 6.200 13 4.200 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11 20 15 12 21z" fill="${on?'#ff4b4b':'#dfe5ec'}"/></svg>`;
const EXIT='<button class="chip" id="exit">خروج</button>',num=(t,id,v='0')=>`<div class="chip">${t} <span class="num" id="${id}">${v}</span></div>`;
function begin(ready){
  if(ready!==true&&!build())return;panel.hidden=true;S.screen='play';play.classList.add('live');stage.classList.toggle('free',!['goal','run','dance'].includes(S.kind));S.words=[];S.hearts=null;
  const HP='<div class="chip" id="hp"></div>',pts=num('النقاط','sc'),time=num('الوقت','tm'),top={goal:()=>pts+num('الكرة','sh','1/12'),basket:()=>num('الكرات','sc')+time+num('السرعة','sp','1'),fruit:()=>pts+HP+time,ninja:()=>pts+HP+time,boxing:()=>pts+HP+time,penalty:()=>pts+num('الضربة','sh','1/10'),run:()=>pts+HP+num('النقود','cn')+time,dance:()=>pts+num('ورا بعض','cb')+num('باقي','lf')}[S.kind];
  if(top)hud.innerHTML=`<div class="bar">${top()}<div class="sp"></div>${EXIT}</div>`;
  else table();
  $('#exit').onclick=toMenu}

function table(){
  const p=S.game;
  hud.innerHTML=`<div class="table"><div class="bar"><div class="face"></div><div class="sp"></div><button class="air" id="fin"><span>خلصت</span></button>${EXIT}</div>
   <div class="pots" role="group" aria-label="الألوان">${COLORS.map(([n,c])=>`<button class="pot" data-color="${c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('')}</div><div id="paper"></div>
   <div class="tools">${SIZES.map(([n,s],i)=>`<button class="air size" data-size="${s}" aria-label="${n}" title="${n}"><i style="width:${[8,18,32][i]}px;height:${[8,18,32][i]}px"></i></button>`).join('')}<button class="air" id="rub"><span>الممحاة</span></button><button class="air" id="undo"><span>رجّع خطوة</span></button><button class="air" id="wipe"><span>امسح الكل</span></button></div></div><div id="tip">${w('اختار لون حتى نبدي','اختاري لون حتى نبدي')}</div>`;
  hud.querySelector('.face').style.backgroundImage=`url("${file(`img/${look(S.who)}.webp`)}")`;
  const mark=()=>{all('[data-color]').forEach(b=>b.setAttribute('aria-pressed',!p.rub&&b.dataset.color==p.color));all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size==p.size));$('#rub').setAttribute('aria-pressed',p.rub);$('#tip').hidden=!!p.color||p.rub};mark();
  all('[data-color]').forEach(b=>b.onclick=()=>{p.color=b.dataset.color;p.rub=false;sfx.pick();mark()});
  all('[data-size]').forEach(b=>b.onclick=()=>{p.size=+b.dataset.size;sfx.pick();mark()});
  $('#rub').onclick=()=>{p.rub=true;sfx.pick();mark()};$('#undo').onclick=()=>{p.undo();sfx.pick()};$('#wipe').onclick=()=>{p.clear();sfx.wipe()};$('#fin').onclick=finishPaint;say('colour',w('اختار لون','اختاري لون'))}

/* ---------- endings ---------- */
const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.300 3.500L7 14.300 1.800 9.300l7.100-.9z" fill="${on?'#ffc414':'#dfe5ec'}"/></svg>`;
function finish(){
  const g=S.game,k=S.kind;let n,h,p;
  if(k=='goal'){n=g.saves>=9?3:g.saves>=5?2:1;h=`${w('صدّيت','صدّيتي')} ${g.saves} من ${g.total}`;p=`${w('نقاطك','نقاطج')} ${g.score}. الكرة الذهبية بثلاث نقاط.`}
  else if(k=='basket'){n=g.score>=45?3:g.score>=22?2:1;h=`${w('جمعت','جمعتي')} ${g.score} نقطة`;p='النجمة الذهبية بخمس نقاط.'}
  else if(k=='penalty'){n=g.goals>=7?3:g.goals>=4?2:1;h=`${w('سجّلت','سجّلتي')} ${g.goals} من ${g.total}`;p=`${w('نقاطك','نقاطج')} ${g.score}. الضربة بالزاوية العالية بنقطتين.`}
  else if(k=='boxing'){n=g.score>=650?3:g.score>=300?2:1;h=`${w('نقاطك','نقاطج')} ${g.score}`;p=`${w('ضربت','ضربتي')} ${g.hits} ضربة صحيحة.`}
  else if(k=='run'){n=g.score>=700?3:g.score>=350?2:1;h=`${w('نقاطك','نقاطج')} ${g.score}`;p=`${w('ركضت','ركضتي')} ${g.dist|0} متر و${w('جمعت','جمعتي')} ${g.coins} من النقود.`}
  else if(k=='dance'){const r=g.good/g.total;n=r>=.8?3:r>=.45?2:1;h=`${g.good} حركة من ${g.total}`;p=`${w('نقاطك','نقاطج')} ${g.score}، وبيها ${g.perfect} حركة ممتازة.`}
  else if(k=='ninja'){n=g.score>=90?3:g.score>=40?2:1;h=`${w('نقاطك','نقاطج')} ${g.score}`;p=`${w('قطّعت','قطّعتي')} ${g.cuts} من الفاكهة والفوانيس.`}
  else{n=g.score>=40?3:g.score>=18?2:1;h=`${w('نقاطك','نقاطج')} ${g.score}`;p=g.lives?`${w('قطّعت','قطّعتي')} ${g.cuts} فاكهة.`:`${w('قطّعت','قطّعتي')} ${g.cuts} فاكهة، وثلاث فواكه تالفة خلصت القلوب.`}
  S.words=[];const old=best(k);if(g.score>old){best(k,g.score);p+=old?`</p><p class="new">رقم قياسي جديد! ${w('رقمك','رقمج')} القديم ${old}`:''}else if(old)p+=` ${w('رقمك','رقمج')} القياسي ${old}.`;
  S.screen='end';play.classList.remove('live');hud.innerHTML='';sfx.win();say('well',w('عاشت إيدك!','عاشت إيدج!'));
  const again=()=>{const r=++S.run;intro(()=>r==S.run)};
  card(`<div class="stars" role="img" aria-label="${n} من 3 نجوم">${[1,2,3].map(i=>star(i<=n)).join('')}</div><h2>${h}</h2><p>${p}</p>`,[[w('العب بعد','العبي بعد'),again],['لعبة ثانية',toMenu]])}
async function finishPaint(){
  const p=S.game;if(!p.ink)return;S.screen='end';play.classList.remove('live');hud.innerHTML='';sfx.win();say('picture',w('الله! شكد حلوة رسمتك!','الله! شكد حلوة رسمتج!'));
  const url=p.c.toDataURL('image/jpeg',.9),acts=[[w('ارسم بعد','ارسمي بعد'),begin],['لعبة ثانية',toMenu]],html=`<img class="shot" alt="الرسمة" src="${url}"><h2>${w('رسمتك تخبّل!','رسمتج تخبّل!')}</h2>`;card(html,acts,false);
  const run=S.run,dl=await window.claude?.use?.('downloads').catch?.(()=>null);
  const save=dl?async()=>{try{await dl.save({filename:'rasma.jpg',data:await new Promise(r=>p.c.toBlob(r,'image/jpeg',.92))})}catch(e){console.warn(e)}}:window.claude||window.__FILES?null:()=>{const a=document.createElement('a');a.href=url;a.download='rasma.jpg';a.click()};
  if(save&&S.screen=='end'&&run==S.run&&S.game==p)card(html,[...acts,[w('احفظ الرسمة','احفظي الرسمة'),save]],false)}

/* ---------- hands as pointers ---------- */
// Full arm reach covers the whole screen, wherever the child stands.
const reach=q=>({x:Math.max(.02,Math.min(.98,.5+q[0]/4.4)),y:Math.max(.02,(q[1]+1.7)/2.8)});
const hold=[{},{}];
function airButtons(pts,dt){
  const list=[...play.querySelectorAll('.air,.pot')].filter(b=>!b.closest('[hidden]'));
  pts.forEach((p,i)=>{
    const h=hold[i];let hit=null;
    if(p&&p.y<1)for(const b of list){const r=b.getBoundingClientRect(),X=p.x*innerWidth,Y=p.y*innerHeight;if(X>r.left-5&&X<r.right+5&&Y>r.top-5&&Y<r.bottom+5){hit=b;break}}
    if(hit!=h.b){h.b?.style.removeProperty('--p');h.b=hit;h.t=0;h.fired=false}
    const need=hit?.closest('.pots,.size')?.45:1.1;
    if(hit){p.over=true;h.t+=dt;hit.style.setProperty('--p',h.fired?0:Math.min(1,h.t/need));if(h.t>need&&!h.fired&&hit.getAttribute('aria-pressed')!='true'){h.fired=true;hit.style.removeProperty('--p');hit.click()}}
    hands[i].style.setProperty('--p',hit&&!h.fired?Math.min(1,h.t/need):0)})}
function showHands(pts){hands.forEach((el,i)=>{const p=pts[i];el.hidden=!p||p.y>1.02;if(p)el.style.transform=`translate(${Math.max(0,Math.min(1,p.x))*innerWidth}px,${Math.max(0,p.y)*innerHeight}px)`})}
const at=e=>{S.ptr.x=e.clientX/innerWidth;S.ptr.y=e.clientY/innerHeight;S.ptr.in=true;S.ptr.finger=e.pointerType!='mouse'};
// tap: a click or a touch. In the run game a finger can also swipe, so there the touch counts when it is lifted.
let from=null;
stage.addEventListener('pointerdown',e=>{at(e);S.ptr.down=true;from={x:e.clientX,y:e.clientY};if(S.kind!='run'||!S.ptr.finger){S.tap=true;from=null}stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{at(e);if(!from)return;const x=e.clientX-from.x,y=e.clientY-from.y;if(Math.hypot(x,y)<32)return;S.swipe=Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down';from=null});
stage.addEventListener('pointerup',()=>{S.ptr.down=false;if(from)S.tap=true;from=null});stage.addEventListener('pointercancel',()=>{S.ptr.down=false;from=null});
addEventListener('keydown',e=>{if(S.screen!='play'||!/^(Arrow|Space)/.test(e.code)||e.target.closest?.('button')&&e.code=='Space')return;e.preventDefault();S.keys[e.code]=true;if(e.code=='Space'&&!e.repeat)S.tap=true});
addEventListener('keyup',e=>delete S.keys[e.code]);addEventListener('blur',()=>S.keys={});

// Mouse play for the goalkeeper: the gloves go where the pointer is and the body follows.
const ray=new T.Raycaster(),goalPlane=new T.Plane(new T.Vector3(0,0,1),.45),hitAt=new T.Vector3();
function mouseBody(g,p){
  if(!g.half)return fakeBody(.5,[-.7,.6],[.7,.6]);
  ray.setFromCamera({x:p.x*2-1,y:1-p.y*2},g.cam);if(!ray.ray.intersectPlane(goalPlane,hitAt))return null;
  const x=.5+hitAt.x*.7/(g.half*2.5),lift=Math.max(-.9,Math.min(.9,(hitAt.y-1.2)*1.3)),X=(x-.5)*g.half*2.5,y=1.18+lift*.36;
  const q=[(hitAt.x-X)/.36,(y-hitAt.y)/.36],l=Math.hypot(...q),k=Math.min(1,1.9/(l||1)),h=d=>[q[0]*k+d*.3,q[1]*k];
  const b=fakeBody(x,h(-1),h(1),lift);b.j.li=[b.j.lw[0],b.j.lw[1]-.2];b.j.ri=[b.j.rw[0],b.j.rw[1]-.2];
  const s=S.soft??=b;for(const j in b.j)for(const i of[0,1])s.j[j][i]+=(b.j[j][i]-s.j[j][i])*.35;s.x+=(x-s.x)*.35;s.lift+=(lift-s.lift)*.35;return s}

/* ---------- loop ---------- */
let prev=performance.now();
function fit(c){const d=Math.min(devicePixelRatio||1,1.5),W=Math.round(c.clientWidth*d),H=Math.round(c.clientHeight*d);if(W&&H&&(c.width!=W||c.height!=H)){c.width=W;c.height=H}return[c.width,c.height]}
const put=(id,v)=>{const e=$('#'+id);if(e&&e.textContent!=v)e.textContent=v};
function words(g,W,H,dt){
  const q=S.game;if(q.word){S.words=[{...q.word,text:S.who=='jana'&&q.word.girl||q.word.text,t:0}];if(q.word.text.startsWith('كو'))say('cool','كوووول!');q.word=null}
  for(const o of S.words||[]){o.t+=dt;const k=Math.min(1,o.t*7),s=o.t<.16?k*1.2:1+.2*Math.max(0,1-(o.t-.16)*6),big=o.text.startsWith('كو');g.save();g.globalAlpha=Math.max(0,Math.min(1,(o.life-o.t)*4));const[wy,wk0]=!big&&q.wordAt||[big?.4:.3,1],wk=W<H?Math.max(.85,wk0):wk0;g.translate(W/2,H*wy);g.scale(s*wk,s*wk);g.rotate(big?-.06:0);g.font=`400 ${Math.min(W/(big?5.2:9),H/(big?3.6:6))}px Lalezar,Tahoma`;g.textAlign='center';g.direction='rtl';g.lineJoin='round';g.lineWidth=H*.022;g.strokeStyle=o.c=='#fff'||o.c=='#ffd02e'?'#1d2a3a':'#fff';g.strokeText(o.text,0,0);g.fillStyle=o.c;g.fillText(o.text,0,0);g.restore()}
  S.words=(S.words||[]).filter(o=>o.t<o.life)}
function frame(now){
  requestAnimationFrame(frame);const real=(now-prev)/1000,dt=Math.min(.05,real);prev=now;
  if(S.screen=='home'||S.screen=='menu')return;
  const[W,H]=fit(stage),g=stage.getContext('2d');if(!W)return;g.clearRect(0,0,W,H);
  const camOn=S.mode=='camera',body=camOn?cam.update(now):null,p=S.ptr,q=S.game,on=S.screen=='play',k=S.kind;
  const pts=camOn?(k=='draw'?[cam.pen&&{...cam.pen},null]:body?['l','r'].map(s=>body.vis[s+'w']?reach(body.j[s+'i']):null):[null,null]):[null,null];
  if(q&&k=='draw'){
    const r=$('#paper')?.getBoundingClientRect(),d=W/stage.clientWidth;if(r?.width)q.place(r.left*d,r.top*d,r.width*d,r.height*d);
    if(on){airButtons(pts,dt);const a=camOn?pts[0]:p.in?p:null,down=camOn?!!a?.grip&&!a.over:p.down;
      if(S.game==q&&S.screen=='play'){q.move(a?a.x*W:0,a?a.y*H:0,!!a&&down);q.draw(g);if(a&&!a.over&&(camOn||q.inside(a.x*W,a.y*H)))q.tool(g,a.x*W,a.y*H,down,Math.min(W,H)*.075)}}
  }else if(q){
    const step=on?dt:0;
    if(k=='goal'){q.update(step,camOn?body:mouseBody(q,p));}
    else if(k=='basket'){q.update(step,body,camOn?null:p);put('sp',q.speed)}
    else if(k!='fruit'&&k!='ninja')q.update(step,{body,ptr:p,tap:on&&S.tap,mouse:!camOn,keys:on?S.keys:{},swipe:on?S.swipe:null});
    else{
      let tip=null;if(camOn&&k=='ninja')tip=pts;else if(camOn){const[a,b]=pts;S.arm??=0;if(a&&b){if(S.arm?a.y<b.y-.08:b.y<a.y-.08)S.arm^=1}else if(a||b)S.arm=a?0:1;tip=pts[S.arm]}else if(p.in&&(!p.finger||p.down))tip=p;
      q.update(step,tip)}
    put('sc',q.score);if(q.left!=null){put('tm',Math.ceil(q.left))}if(q.shot)put('sh',`${Math.min(q.total,Math.max(1,q.shot))}/${q.total}`);if(k=='run')put('cn',q.coins);if(k=='dance'){put('cb',q.combo);put('lf',q.total-q.i)}
    if(q.lives!=null&&q.lives!=S.hearts&&$('#hp')){S.hearts=q.lives;$('#hp').innerHTML=[...Array(k=='boxing'||k=='run'?5:3)].map((_,i)=>HEART(i<q.lives)).join('')}
    q.render();if(on)q.over2d?.(g,W,H);words(g,W,H,dt);if(on&&q.done)finish()}
  S.tap=false;S.swipe=null;
  if(S.screen=='end')airButtons(pts,dt);
  if(S.screen=='end'||on&&k=='draw'&&pts[0]?.over)showHands(pts);else hands.forEach(h=>h.hidden=true)}
requestAnimationFrame(frame);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!play.hidden&&S.mode=='camera')toMenu()});
window.__S=S;window.__cam=cam;
