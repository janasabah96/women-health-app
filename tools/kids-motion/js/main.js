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
import{WorkGame,YogaGame,RopeGame}from'./work.js';
import{TennisGame,HoopGame,Match}from'./court.js';
import{FightGame}from'./fight.js';
import{Energy}from'./rig.js';
import{PaintGame,COLORS,SIZES}from'./paint.js';
import{T,split,fitView}from'./world.js';
import{LOOK}from'./kid.js';
import{sfx,unlock,speak,hush}from'./sound.js';
import{Link}from'./link.js';

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],home=$('#home'),menu=$('#menu'),play=$('#play'),stage=$('#stage'),hud=$('#hud'),panel=$('#panel'),camBox=$('#cam');
const cam=new Camera($('#video'),$('#bones')),hands=[$('#hand0'),$('#hand1')];
const S={screen:'home',who:null,mode:'camera',game:null,kind:null,ptr:{x:.5,y:.55,down:false,in:false},level:'easy',run:0,keys:{},tap:false,swipe:null,duo:false,second:'adult',opt:{},pl:[]};
const store={get(k){try{return localStorage.getItem(k)}catch{}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
document.body.style.setProperty('--meadow',`url("${file('img/bg-meadow.webp')}")`);
all('[data-img]').forEach(i=>i.src=file(i.dataset.img));
// Every line exists for a boy and for a girl.
const w=(boy,girl)=>S.who=='jana'?girl:boy;
const say=(line,t)=>S.quiet||S.link=='cam'&&line!='hello'||speak(S.who,line,t,S.level=='adult');
// Games for grown-ups, and for two people of any age.
const GROWN=['ten','coach','yoga','rope','forest','fight','tennis','hoop'],grown=()=>GROWN.includes(S.kind),other=who=>who=='jana'?'anas':'jana';

/* ---------- welcome ---------- */
const HELLO={anas:'هلا صديقي! اني اسمي أنس، تعال نلعب سوه!',jana:'أهلا صديقتي! اني اسمي جنى، تعالي نلعب سوه!'};
// The arm turns around the elbow, measured on the cut-out pictures.
const ELBOW={anas:'19.1% 30.1%',jana:'83.6% 36.1%',anas2:'16% 27.1%',jana2:'82% 30.6%',anas3:'16% 27.1%',jana3:'82% 30.6%'};
// Anas and Jana are older for the older age group.
const look=who=>who+{easy:'',hard:'2',adult:'3'}[S.level];
function dress(box,who){const[a,b]=box.querySelectorAll('img');a.src=file(`img/${look(who)}.webp`);b.src=file(`img/${look(who)}-arm.webp`);b.style.transformOrigin=ELBOW[look(who)]}
all('.friend').forEach(b=>{b.onclick=()=>{unlock();sfx.pick();choose(b.dataset.who)}});
function choose(who){
  S.who=who;document.body.classList.remove('anas','jana');document.body.classList.add(who);$('.friends').classList.add('on');
  all('.friend').forEach(b=>{const on=b.dataset.who==who,q=b.querySelector('.say');b.setAttribute('aria-pressed',on);q.hidden=!on;q.textContent=HELLO[who]});
  $('#start').disabled=false;$('#start').textContent="يلا نلعب";$('#ask').textContent=w('شكد عمرك؟','شكد عمرج؟');say('hello',HELLO[who])}
function setLevel(l){S.level=l;store.set('level',l);all('[data-level]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.level==l));
  document.body.classList.toggle('old',l=='hard');document.body.classList.toggle('grown',l=='adult');all('.friend').forEach(b=>dress(b.querySelector('.fig'),b.dataset.who))}
all('[data-level]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setLevel(b.dataset.level)});setLevel(['hard','adult'].includes(store.get('level'))?store.get('level'):'easy');
function setDuo(on,second=S.second){S.duo=on;S.second=second;all('[data-duo]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.duo=='yes')==on));$('#second').hidden=!on;all('[data-second]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.second==second))}
all('[data-duo]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setDuo(b.dataset.duo=='yes')});all('[data-second]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setDuo(true,b.dataset.second)});setDuo(false);
// Weight is only used for the calorie estimate and stays on this device.
const BASE={easy:18,hard:32,adult:70};const kilo=()=>+store.get('kg_'+S.level)||BASE[S.level];
all('[data-kg]').forEach(b=>b.onclick=()=>{sfx.pick();store.set('kg_'+S.level,Math.max(12,Math.min(180,kilo()+ +b.dataset.kg)));$('#kg').textContent=kilo()});
$('#start').onclick=()=>{unlock();sfx.go();showMenu();say('menu','شنو نلعب اليوم؟')};

/* ---------- games menu ---------- */
const best=(k,v)=>{const id=`best_${S.who}_${S.level}_${k}${S.duo?'_2':''}`;if(v!=null)store.set(id,v);return+store.get(id)||0};
function show(name){S.screen=name;$('#tv').setAttribute('aria-pressed',!!S.link);$('#solo').setAttribute('aria-pressed',!S.link);home.hidden=name!='home';menu.hidden=name!='menu';play.hidden=name=='home'||name=='menu'}
function showMenu(){
  dress($('#buddy'),S.who);const set=S.duo?'adult':S.level;all('[data-for]').forEach(b=>b.hidden=!b.dataset.for.split(' ').includes(set));$('.games').className='games g-'+set;$('#kilo').hidden=set!='adult';$('#kg').textContent=kilo();
  all('[data-game]').forEach(b=>{const n=best(b.dataset.game);b.querySelector('em').textContent=n?w('رقمك ','رقمج ')+n:''});
  $('#hey').textContent=S.duo?'شنو نلعب سوه؟':'شنو نلعب اليوم؟';$('#back').textContent=w('غيّر اللاعب','غيّري اللاعب');setMode(S.mode);show('menu')}
function setMode(m){S.mode=m;store.set('mode',m);all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==m));
  $('#how').textContent=S.duo?m=='camera'?'واحد يوكف باليسار والثاني باليمين. الصورة تبقى داخل الجهاز.':'كل واحد يلمس نصه من الشاشة. بالكيبورد: الأول A و D و W و S والمسافة، والثاني الأسهم وEnter.':m=='camera'?'صورة الكاميرا تبقى داخل الجهاز، ما تنحفظ ولا تنرسل.':w('حرّك الماوس أو إصبعك على الشاشة.','حرّكي الماوس أو إصبعج على الشاشة.');
  if(S.link)$('#how').textContent=S.link=='screen'?'الموبايل هو الكاميرا. اللعبة تنختار من هنا أو من الموبايل.':'الموبايل كاميرا وريموت: اللعبة اللي تنختار هنا تطلع بالشاشة.';
  $('#modes').hidden=!!S.link;$('#unlink').hidden=!S.link;
  if(m=='camera'&&S.link!='screen'&&S.screen!='home')loadModel('pose').catch(()=>{})}
S.mode=window.__FILES?'mouse':store.get('mode')=='mouse'?'mouse':'camera';
all('[data-mode]').forEach(b=>b.onclick=()=>{unlock();sfx.pick();setMode(b.dataset.mode)});
$('#back').onclick=()=>{hush();show('home')};
all('[data-game]').forEach(b=>b.onclick=()=>{unlock();open(b.dataset.game)});

/* ---------- phone and big screen ---------- */
const tell=t=>{const m=$('#msg');if(m&&t)m.textContent=t;if(S.link=='screen'&&S.told!=t){S.told=t;link.send({msg:t||null})}};
const waitPhone=async live=>{const t=performance.now();while(live()&&!(link.frame&&link.frame.at>cam.at2)){await sleep(100);if(S.trouble){S.trouble=null;throw Error('phone')}if(performance.now()-t>45000)throw Error('phone')}};
const badge=(t,bad)=>{const b=$('#linked');b.hidden=!t;b.textContent=t||'';b.classList.toggle('bad',!!bad)};
const link=new Link({
  found(){if(!S.link)return;sfx.star();badge(S.link=='screen'?'الموبايل مربوط':'الشاشة مربوطة');if(S.screen=='pair'){if(S.link=='screen'){play.className='';panel.hidden=true;setMode('camera');if(S.who)showMenu();else show('home')}else after()}},
  lost(){badge(S.link=='screen'?'انقطع الموبايل':'انقطعت الشاشة',true);if(S.link=='cam'&&S.screen=='cast'){stopCast();S.who?showMenu():show('home')}},
  trouble(m){S.trouble=m},
  // the screen: the phone chose something
  cmd(c){
    if(c.do=='menu'){if(!play.hidden&&S.screen!='pair'){if(S.who)toMenu()}return}
    if(c.do!='play'||!document.querySelector(`[data-game="${CSS.escape(String(c.kind))}"]`))return;S.quiet=true;choose(c.who=='jana'?'jana':'anas');S.quiet=false;setLevel(['hard','adult'].includes(c.level)?c.level:'easy');setDuo(!!c.duo,c.second=='child'?'child':'adult');const kg=+c.kg;if(kg>11&&kg<181)store.set('kg_'+S.level,Math.round(kg));
    const o=S.opt[c.kind]={};for(const[k,,v]of OPT[c.kind]||[]){const q=v.find(x=>x[0]==c.opt?.[k]);o[k]=(q||v[0])[0]}setMode('camera');showMenu();open(c.kind,true)},
  // the phone: the screen needs the camera, or does not need it any more
  want(q,msg){if(!q){if(S.screen=='cast'&&S.live){stopCast();showMenu()}return}S.live=true;film(q.kind=='hand'?'hand':'pose',!!q.two);const m=$('#castmsg');if(m)m.textContent=msg||'خلي الموبايل ثابت، والعبوا على الشاشة'}});
function pair(){
  S.run++;endGame();hud.innerHTML='';camBox.hidden=true;show('pair');play.className='pick';
  card(`<h2>لعب على شاشة كبيرة</h2><p>هذا اختياري. اللعبة تشتغل وحدها على الموبايل والآيباد والحاسبة.</p><p>للشاشة الكبيرة: ينفتح الرابط على الجهازين بنفس حساب Claude. الموبايل ينحط ثابت كدام اللاعب ويصير كاميرا، واللعبة تطلع بالشاشة.</p>`,[['هذا الموبايل، كاميرا',()=>join('cam')],['هذي الشاشة الكبيرة',()=>join('screen')],['ألعب على هذا الجهاز',()=>{play.className='';show('home')}]],false)}
async function join(role){
  unlock();sfx.pick();const run=++S.run;card(`<h2>${role=='screen'?'ننتظر الموبايل':'ندوّر على الشاشة'}</h2><p id="msg">لحظة…</p>`,[['رجوع',unlink]],false);
  const ok=await link.open(role);if(run!=S.run)return ok&&link.close();
  if(!ok)return card(`<h2>الربط ما اشتغل هنا</h2><p>${window.__FILES?'هذا الملف للتجربة بس. الربط يشتغل من رابط اللعبة.':'لازم الجهازين يفتحون رابط اللعبة من Safari أو Chrome، بنفس حساب Claude.'}</p>`,[['رجوع',unlink]],false);
  S.link=role;cam.remote=role=='screen'?link:null;$('#msg')&&($('#msg').textContent=role=='screen'?'افتح نفس الرابط بالموبايل، وبعدها: شاشة كبيرة، هذا الموبايل كاميرا.':'افتح نفس الرابط بالشاشة، وبعدها: شاشة كبيرة، هذي الشاشة الكبيرة.');if(link.up)link.on.found()}
function unlink(){S.run++;hush();cam.stop();link.close();cam.remote=null;S.link=null;S.live=false;endGame();badge('');play.className='';panel.hidden=true;camBox.hidden=true;camBox.classList.remove('wide');hud.innerHTML='';setMode(S.mode);S.who&&S.screen!='pair'?showMenu():show('home')}
// the phone, after it found the screen
function after(){play.className='';panel.hidden=true;setMode('camera');S.who?showMenu():show('home');loadModel('pose').catch(()=>{})}
function cast(kind){
  S.live=false;S.kind=kind;endGame();castView();link.cmd({do:'play',kind,who:S.who,level:S.level,duo:S.duo,second:S.second,kg:kilo(),opt:S.opt[kind]||{}});film(kind=='draw'?'hand':'pose',S.duo&&grown())}
function castView(){show('cast');play.className='camera setup cast';panel.hidden=true;camBox.hidden=false;camBox.classList.add('wide');hud.innerHTML=`<div class="bar"><div class="sp"></div>${EXIT}</div><div id="castmsg" role="status">نجهّز الكاميرا…</div>`;$('#exit').onclick=toMenu}
async function film(kind,two){
  if(S.screen!='cast')castView();const key=kind+two;if(S.film==key&&cam.stream)return;S.film=key;const run=S.run;
  try{if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});if(cam.stream)cam.stop();await cam.start(kind,two);if(run!=S.run)return cam.stop();await loadModel(kind);try{S.lock=await navigator.wakeLock?.request('screen')}catch{}}
  catch(e){console.warn(e);if(run!=S.run)return;S.film=null;cam.stop();link.send({msg:e.name||'error'});setTimeout(()=>link.send({msg:null}),1500);const m=$('#castmsg');if(m)m.textContent=e.name=='NotAllowedError'?'الكاميرا مو مسموحة. لازم تنسمح من المتصفح، والرابط ينفتح من Safari أو Chrome.':'ما كدرنا نشغّل كاميرا الموبايل. جرب مرة ثانية.'}}
function stopCast(){S.run++;S.film=null;S.live=false;cam.stop();link.send({f:null,pen:null});try{S.lock?.release()}catch{}S.lock=null;camBox.hidden=true;camBox.classList.remove('wide');hud.innerHTML='';play.className=''}
$('#tv').onclick=()=>{unlock();sfx.pick();S.link||pair()};$('#solo').onclick=()=>{sfx.pick();if(S.link)unlink()};$('#unlink').onclick=unlink;

/* ---------- panels ---------- */
// Buttons work by tap, or by holding a hand over them.
function card(html,actions=[],face=true){
  panel.innerHTML=`<div class="card">${face?'<div class="face"></div>':''}${html}<div class="row">${actions.map(([t],i)=>`<button class="air ${i?'':'main'}"><span>${t}</span></button>`).join('')}</div></div>`;
  const f=panel.querySelector('.face');if(f)f.style.backgroundImage=`url("${file(`img/${look(S.who)}.webp`)}")`;
  panel.querySelectorAll('.air').forEach((b,i)=>b.onclick=actions[i][1]);panel.hidden=false}
function endGame(){if(S.pl.length)S.pl.forEach(p=>p.game.end());else S.game?.end?.();S.game=null;S.pl=[];split.half=null}
const toMenu=()=>{if(S.link=='cam'&&S.screen=='cast')link.cmd({do:'menu'});S.run++;hush();cam.stop();endGame();play.className='';camBox.hidden=true;camBox.classList.remove('wide');S.film=null;panel.hidden=true;hud.innerHTML='';hands.forEach(h=>h.hidden=true);showMenu()};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PEN='فلنمسك القلم لنرسم معا';

// Choices before some games.
const OPT={ten:[['jump','الحركات',[['yes','عادي'],['no','هادي بدون طفر']]]],coach:[['area','شنو نمرّن؟',[['arms','الإيدين'],['legs','الرجلين'],['back','الضهر'],['core','البطن والكور']]],['weight','المقاومة',[['no','بدون وزن'],['yes','بوزن']]]],
  forest:[['power','الشدة',[['mid','متوسط'],['high','عالي']]]],fight:[['power','الصعوبة',[['mid','متوسط'],['high','عالي']]]],tennis:[['power','الخصم',[['mid','متوسط'],['high','قوي']]]]},CARE={ten:'قبلها مي ومكان فاضي.',coach:'الوزن الخفيف يكفي، مثل قنينة مي بكل إيد.'};
function choices(kind){
  const list=(OPT[kind]||[]).filter(()=>!(S.duo&&kind=='tennis'));if(!list.length)return false;S.kind=kind;endGame();hud.innerHTML='';camBox.hidden=true;show('setup');play.className=S.mode+' pick';const o=S.opt[kind]??={};
  card(`<h2>${document.querySelector(`[data-game=${kind}] b`).textContent}</h2>${CARE[kind]?`<p>${CARE[kind]} ${w('وقف إذا حسيت بوجع أو دوخة.','وقفي إذا حسيتي بوجع أو دوخة.')}</p>`:''}${list.map(([k,t,v])=>{o[k]??=v[0][0];return`<div class="seg" role="group" aria-label="${t}"><span>${t}</span>${v.map(([a,b])=>`<button data-o="${k}" data-v="${a}" aria-pressed="${o[k]==a}">${b}</button>`).join('')}</div>`}).join('')}`,[['يلا',()=>open(kind,true)],['رجوع',toMenu]],false);
  panel.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{sfx.pick();o[b.dataset.o]=b.dataset.v;panel.querySelectorAll(`[data-o=${b.dataset.o}]`).forEach(q=>q.setAttribute('aria-pressed',q==b))});return true}

let gl3;const has3d=()=>{if(gl3)return true;const g=document.createElement('canvas').getContext('webgl2');gl3=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext();return gl3};
async function open(kind,ready){
  if(!ready&&choices(kind))return;if(S.link=='cam')return cast(kind);const run=++S.run,live=()=>run==S.run,two=S.duo;S.kind=kind;endGame();hud.innerHTML='';panel.hidden=true;camBox.hidden=true;show('setup');play.className=S.mode+' k-'+kind+(kind=='draw'?' desk draw':'');
  // Some laptops have 3D graphics switched off: say so instead of showing an empty game.
  if(kind!='draw'&&!has3d())return card('<h2>اللعبة ما تنعرض بهذا المتصفح</h2><p>الرسم ثلاثي الأبعاد مطفي بيه. من إعدادات المتصفح ينفتح خيار «تسريع الأجهزة» (Hardware acceleration)، وبعدها ينسد المتصفح وينفتح من جديد. أو ينفتح الرابط من Chrome أو Edge.</p>',[['رجوع',toMenu]]);
  if(S.mode=='mouse'){
    if(kind!='draw')return intro(live);
    card(`<h2>${PEN}</h2><p>${w('اضغط','اضغطي')} على الورقة و${w('اسحب','اسحبي')}، والقلم يرسم. ${w('ارفع إيدك','ارفعي إيدج')} والقلم يوقف.</p>`,[["مسكت القلم",begin],['رجوع',toMenu]]);return say('pen',PEN)}
  card(`<h2>نجهّز اللعبة</h2><p id="msg">إذا طلع سؤال الكاميرا، ${w('اضغط','اضغطي')} سماح.</p><progress id="pg" max="1" value="0"></progress>`,[...(cam.remote?[]:[[w('العب بالماوس أو اللمس','العبي بالماوس أو اللمس'),()=>{setMode('mouse');open(kind,true)}]]),['رجوع',toMenu]]);
  const tick=setInterval(()=>{const p=$('#pg');if(p)p.value=load.progress},150),track=kind=='draw'?'hand':'pose';
  try{
    if(!cam.remote&&!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NotAllowedError'});
    await cam.start(track,two);if(!live())return cam.stop();
    if(cam.remote){$('#msg').textContent='ننتظر كاميرا الموبايل';await waitPhone(live)}else await loadModel(track);if(!live())return;
  }catch(e){
    if(!live())return;cam.stop();console.warn(e);if(cam.remote)return card('<h2>كاميرا الموبايل ما وصلت</h2><p>لازم الموبايل يبقى مفتوح على اللعبة، والكاميرا مسموحة.</p>',[[w('جرب مرة ثانية','جربي مرة ثانية'),()=>open(kind,true)],['رجوع',toMenu]]);
    const why={NotAllowedError:'الكاميرا مو مسموحة هنا. لازم تنسمح من المتصفح. إذا الرابط مفتوح من داخل تطبيق Claude، ينفتح من Safari أو Chrome.',NotFoundError:'ما لكينا كاميرا بهذا الجهاز.',NotReadableError:'الكاميرا مشغولة ببرنامج ثاني. لازم ينسد أول.'}[e.name]||'ما كدرنا نحمّل تتبع الحركة. لازم نتأكد من الإنترنت.';
    return card(`<h2>الكاميرا ما اشتغلت</h2><p>${why}</p>`,[[w('العب بالماوس أو اللمس','العبي بالماوس أو اللمس'),()=>{setMode('mouse');open(kind)}],[w('جرب مرة ثانية','جربي مرة ثانية'),()=>open(kind)],['رجوع',toMenu]]);
  }finally{clearInterval(tick)}
  play.classList.add('setup');camBox.hidden=false;camBox.classList.add('wide');let good=0;
  if(kind=='draw'){
    // Nothing is drawn until the fingers really hold a pen.
    card(`<h2>${PEN}</h2><p id="msg"></p>`,[['رجوع',toMenu]]);say('pen',PEN);
    while(live()&&good<6){await sleep(110);const p=cam.pen;good=p?.grip?good+1:0;tell(good?'ممتاز! مسكنا القلم':p?w('ضم إصبعك على الإبهام، مثل مسكة القلم','ضمّي إصبعج على الإبهام، مثل مسكة القلم'):w('ارفع إيدك والقلم كدام الكاميرا','ارفعي إيدج والقلم كدام الكاميرا'))}
  }else{
    const up=w('ارجع ليورا وارفع إيديك','ارجعي ليورا وارفعي إيديج'),legs=kind=='penalty'||['ten','coach','yoga','rope','forest'].includes(kind),see=two?'لازم نشوفكم الاثنين: واحد باليسار وواحد باليمين':legs?w('لازم نشوفك كلك، من راسك لرجليك','لازم نشوفج كلج، من راسج لرجليج'):w('لازم نشوف راسك وإيديك الثنين','لازم نشوف راسج وإيديج الثنين');card(`<h2>${two?'ارجعوا ليورا وارفعوا إيديكم':up}</h2><p id="msg">${see}</p>`,[['رجوع',toMenu]]);say('back',up);
    const fit=b=>!!b&&(!legs||b.vis.lk&&b.vis.rk),hi=b=>b.vis.head&&b.j.lw[1]<.3&&b.j.rw[1]<.3&&b.vis.lw&&b.vis.rw;
    while(live()&&good<8){await sleep(120);const B=two?cam.bodies:[cam.body],n=B.filter(Boolean).length,ok=B.every(fit);good=ok&&B.every(hi)?good+1:0;tell(good?two?'ممتاز! ابقوا هيچ':w('ممتاز! ابقى هيچ','ممتاز! ابقي هيچ'):two&&n<2?see:n&&!ok?w('بعد شوية ليورا، حتى تبين رجليك','بعد شوية ليورا، حتى تبين رجليج'):n?w('ارفع إيديك الثنين فوق','ارفعي إيديج الثنين فوق'):see)}}
  if(!live())return;tell('');play.classList.remove('setup');camBox.classList.remove('wide');
  if(kind=='draw'){sfx.go();return begin()}
  intro(live)}

const RULE={ten:()=>S.mode=='mouse'?w('اضغط ويه كل حركة للمدرب!','اضغطي ويه كل حركة للمدرب!'):w('قلّد المدرب، والعداد يحسب تكرارك!','قلّدي المدرب، والعداد يحسب تكرارج!'),coach:()=>RULE.ten(),yoga:()=>S.mode=='mouse'?w('اضغط مطوّل حتى تثبت بالوضعية','اضغطي مطوّل حتى تثبتين بالوضعية'):w('قلّد الوضعية واثبت، على كيفك','قلّدي الوضعية واثبتي، على كيفج'),rope:()=>S.mode=='mouse'?w('اضغط ويه كل نطة!','اضغطي ويه كل نطة!'):w('نط نطات صغيرة، والعداد يحسبلك!','نطي نطات صغيرة، والعداد يحسبلج!'),forest:()=>RULE.run(),
  fight:()=>S.mode=='mouse'?w('اضغط حتى تضرب، وانزل جوه أو روح للجنب حتى تتفادى!','اضغطي حتى تضربين، وانزلي جوه أو روحي للجنب حتى تتفادين!'):w('ابكس وارفس، غطّي وجهك وانزل وتحرك للجنب!','ابكسي وارفسي، غطّي وجهج وانزلي وتحركي للجنب!'),tennis:()=>S.mode=='mouse'?w('اضغط من توصل الكرة للدائرة!','اضغطي من توصل الكرة للدائرة!'):w('حرّك إيدك من توصل الكرة يمك!','حرّكي إيدج من توصل الكرة يمج!'),hoop:()=>S.mode=='mouse'?w('حدد الزاوية بالماوس أو إصبعك، واضغط!','حددي الزاوية بالماوس أو إصبعج، واضغطي!'):w('ارمي الكرة فوك راسك، وزاوية إيدك تحدد!','ارمي الكرة فوك راسج، وزاوية إيدج تحدد!'),goal:()=>w('صد الكرات بإيدك وجسمك!','صدّي الكرات بإيدج وجسمج!'),basket:()=>w('السلة وياك، اجمع الكرات!','السلة وياج، اجمعي الكرات!'),fruit:()=>w('قطّع الفاكهة، بس لا تلمس التالفة!','قطّعي الفاكهة، بس لا تلمسين التالفة!'),
  penalty:()=>S.mode=='mouse'?w('وجّه الدائرة على الهدف واضغط!','وجّهي الدائرة على الهدف واضغطي!'):w('ميّل جسمك حتى توجّه، وشوت برجلك!','ميّلي جسمج حتى توجّهين، وشوتي برجلج!'),
  boxing:()=>S.mode=='mouse'?w('اضغط على الهدف، ومن يجي السهم روح ويّاه!','اضغطي على الهدف، ومن يجي السهم روحي ويّاه!'):w('الأحمر باليمين والأزرق باليسار، ومن يجي السهم روح ويّاه!','الأحمر باليمين والأزرق باليسار، ومن يجي السهم روحي ويّاه!'),
  run:()=>S.mode=='mouse'?w('حرّك يمين ويسار، اضغط حتى تطفر، وانزل جوه من يجي القماش!','حرّكي يمين ويسار، اضغطي حتى تطفرين، وانزلي جوه من يجي القماش!'):w('اركض بمكانك، اطفر، انزل، وتحرك يمين ويسار!','اركضي بمكانج، اطفري، انزلي، وتحركي يمين ويسار!'),
  dance:()=>S.mode=='mouse'?w('اضغط من توصل الحركة للدائرة الصفرة!','اضغطي من توصل الحركة للدائرة الصفرة!'):w('قلّد حركات المدرب ويه الموسيقى!','قلّدي حركات المدرب ويه الموسيقى!'),
  ninja:()=>S.mode=='mouse'?w('قطّع الفاكهة، والفانوس ويه اتجاه السهم!','قطّعي الفاكهة، والفانوس ويه اتجاه السهم!'):w('سيفين بإيديك! الفانوس ينقطع ويه اتجاه السهم','سيفين بإيديج! الفانوس ينقطع ويه اتجاه السهم')};
async function intro(live){
  if(!build())return;const r=RULE[S.kind]();say(S.kind=='forest'?'run'+(S.mode=='mouse'?'2':''):S.kind+(S.mode=='mouse'&&!['goal','basket','fruit'].includes(S.kind)?'2':''),r);
  for(const n of[3,2,1]){panel.innerHTML=`<div class="count">${n}</div>`;panel.hidden=false;hud.innerHTML=`<div id="tip" style="top:14%">${r}</div>`;sfx.tick();await sleep(850);if(!live())return}
  sfx.go();begin(true)}
function build(){
  endGame();if(grown())try{
    const n=S.duo?2:1,match=S.kind=='tennis'&&S.duo?new Match:null,opt={power:'mid',...S.opt[S.kind]};
    for(let i=0;i<n;i++){const base=i?other(S.who):S.who,lv=i?{child:'hard',adult:'adult'}[S.second]:S.level,who=base+{easy:'',hard:'2',adult:'3'}[lv],child=lv!='adult',o={who,coach:other(base)+'3',child,opt,kind:S.kind,side:i,match,cam:S.mode=='camera'};
      if(match)o.coach=i?look(S.who):other(S.who)+{child:'2',adult:'3'}[S.second];
      const game={ten:()=>new WorkGame(o),coach:()=>new WorkGame(o),yoga:()=>new YogaGame(o),rope:()=>new RopeGame(o),forest:()=>new RunGame('hard',who,{...opt,child}),fight:()=>new FightGame(o),tennis:()=>new TennisGame(o),hoop:()=>new HoopGame(o)}[S.kind]();
      S.pl.push({game,base,child,energy:new Energy(i?BASE[lv]:kilo()),words:[],ptr:{x:.5,y:.5,down:false,in:false},tap:false,swipe:null,gone:0})}
    S.game=S.pl[0].game;return true}
  catch(e){console.warn(e);S.pl.forEach(p=>p.game.end());S.pl=[];return noGl()}
  try{S.game={goal:()=>new GoalGame(S.level,S.who),basket:()=>new BasketGame(S.level,look(S.who)),fruit:()=>new FruitGame(S.level,look(S.who)),draw:()=>new PaintGame(LOOK[look(S.who)]),penalty:()=>new PenaltyGame(S.level,look(S.who)),boxing:()=>new BoxingGame(S.level,look(S.who)),run:()=>new RunGame(S.level,look(S.who)),dance:()=>new DanceGame(S.level,look(S.who)),ninja:()=>new NinjaGame(S.level,look(S.who))}[S.kind]();return true}
  catch(e){console.warn(e);return noGl()}}
function noGl(){cam.stop();camBox.hidden=true;card('<h2>هذا الجهاز ما يشغّل اللعبة</h2><p>المتصفح ما يدعم الرسم ثلاثي الأبعاد. جهاز أو متصفح ثاني يحلها.</p>',[['رجوع',toMenu]]);return false}

const HEART=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.200 12 6.200 13 4.200 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11 20 15 12 21z" fill="${on?'#ff4b4b':'#dfe5ec'}"/></svg>`;
const EXIT='<button class="chip" id="exit">خروج</button>',num=(t,id,v='0')=>`<div class="chip">${t} <span class="num" id="${id}">${v}</span></div>`;
function begin(ready){
  if(ready!==true&&!build())return;panel.hidden=true;S.screen='play';play.classList.add('live');stage.classList.toggle('free',!['goal','run','dance','ten','coach','yoga','rope','forest','fight','tennis'].includes(S.kind));S.words=[];S.hearts=null;
  const HP='<div class="chip" id="hp"></div>',pts=num('النقاط','sc'),time=num('الوقت','tm'),top={goal:()=>pts+num('الكرة','sh','1/12'),basket:()=>num('الكرات','sc')+time+num('السرعة','sp','1'),fruit:()=>pts+HP+time,ninja:()=>pts+HP+time,boxing:()=>pts+HP+time,penalty:()=>pts+num('الضربة','sh','1/10'),run:()=>pts+HP+num('النقود','cn')+time,dance:()=>pts+num('ورا بعض','cb')+num('باقي','lf')}[S.kind];
  if(grown()){const n=S.pl.length,tl=n>1&&innerHeight>innerWidth;split.tall=tl;play.classList.toggle('duo',n>1);play.classList.toggle('tall',tl);hud.innerHTML=(n>1?'<i class="line"></i>':'')+S.pl.map((p,i)=>`<div class="half h${n>1?i:'x'}"><div class="bar">${num('سعرات','kc'+i,'0')}${p.game.chips().map(([t,v],j)=>num(t,`c${i}_${j}`,v)).join('')}<div class="sp"></div>${i==0?EXIT:''}</div></div>`).join('');S.tops=null}
  else if(top)hud.innerHTML=`<div class="bar">${top()}<div class="sp"></div>${EXIT}</div>`;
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
// calories come from the movement in the camera picture, so there are none with a mouse
const heat=p=>S.mode=='camera'?p.energy.kcal<1?'أقل من سعرة حرارية':`حوالي ${Math.round(p.energy.kcal)} سعرة حرارية`:'';
function finishGrown(){
  const k=S.kind,L=S.pl,q=L[0].game;L.forEach(p=>{p.words=[];p.game.word=null});S.words=[];S.screen='end';play.classList.remove('live');hud.innerHTML='';sfx.win();const again=()=>{const r=++S.run;intro(()=>r==S.run)},acts=[[S.duo?'العبوا بعد':w('العب بعد','العبي بعد'),again],['لعبة ثانية',toMenu]],note=S.mode=='camera'?'<p class="note">السعرات تقديرية، حسب الحركة اللي شافتها الكاميرا والوزن.</p>':'<p class="note">السعرات تنحسب باللعب بالكاميرا.</p>';
  if(L.length>1){const s=L.map(p=>Math.round(p.game.score)),d=Math.sign(s[0]-s[1]),n=p=>({anas:'أنس',jana:'جنى'})[p.base];
    return card(`<h2>${d?`${{anas:'فاز أنس!',jana:'فازت جنى!'}[L[d>0?0:1].base]}`:'تعادل!'}</h2><div class="pair">${L.map((p,i)=>{const r=p.game.result(p.base=='jana'?(a,b)=>b:a=>a);return`<div class="${(d>0?0:1)==i&&d?'won':''}"><b>${n(p)}</b><h3>${r.h}</h3><p>${r.p}</p><p>${heat(p)}</p></div>`}).join('')}</div>${note}`,acts,false)}
  const r=q.result(w),v=Math.round(q.score);say('well',w('عاشت إيدك!','عاشت إيدج!'));let p=r.p;const old=best(k);if(v>old){best(k,v);if(old)p+=`</p><p class="new">رقم قياسي جديد!`}
  card(`<div class="stars" role="img" aria-label="${r.n} من 3 نجوم">${[1,2,3].map(i=>star(i<=r.n)).join('')}</div><h2>${r.h}</h2><p>${p}</p>${heat(L[0])?`<p class="kcal">${heat(L[0])}</p>`:''}${note}`,acts)}
function finish(){
  if(grown())return finishGrown();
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
// Two players without a camera: every touch belongs to the half it started in; the keyboard is shared.
const mine={};
function half(e){const t=split.tall,x=e.clientX/innerWidth,y=e.clientY/innerHeight;return t?{i:y<.5?0:1,x,y:y*2%1}:{i:x<.5?0:1,x:x*2%1,y}}
const duoOn=()=>S.duo&&grown()&&S.pl.length>1;
stage.addEventListener('pointerdown',e=>{if(!duoOn())return;const h=half(e),p=S.pl[h.i];mine[e.pointerId]={i:h.i,x:e.clientX,y:e.clientY};Object.assign(p.ptr,{x:h.x,y:h.y,down:true,in:true,finger:e.pointerType!='mouse'});if(S.kind!='forest'||!p.ptr.finger){p.tap=true;mine[e.pointerId].used=true}});
stage.addEventListener('pointermove',e=>{if(!duoOn())return;const h=half(e),m=mine[e.pointerId];if(m&&m.i!=h.i||!m&&e.pointerType!='mouse')return;const p=S.pl[h.i];Object.assign(p.ptr,{x:h.x,y:h.y,in:true});if(!m||m.used)return;const x=e.clientX-m.x,y=e.clientY-m.y;if(Math.hypot(x,y)<32)return;p.swipe=Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down';m.used=true});
for(const n of['pointerup','pointercancel'])stage.addEventListener(n,e=>{const m=mine[e.pointerId];delete mine[e.pointerId];if(!m||!duoOn())return;const p=S.pl[m.i];p.ptr.down=false;if(!m.used&&n=='pointerup')p.tap=true});
const PAIR=[{KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown'},{ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown'}];
addEventListener('keydown',e=>{if(S.screen!='play'||!duoOn())return;const go=e.code=='Space'?0:/Enter$/.test(e.code)?1:-1;if(go>=0||/^Key[AWSD]$/.test(e.code)){e.preventDefault();if(go<0)S.keys[e.code]=true;else{if(!e.repeat)S.pl[go].tap=true;S.pl[go].hold=true}}});
addEventListener('keyup',e=>{if(!duoOn())return;const go=e.code=='Space'?0:/Enter$/.test(e.code)?1:-1;if(go>=0)S.pl[go].hold=false});
stage.addEventListener('pointerdown',e=>{at(e);S.ptr.down=true;from={x:e.clientX,y:e.clientY};if(!['run','forest'].includes(S.kind)||!S.ptr.finger){S.tap=true;from=null}stage.setPointerCapture(e.pointerId)});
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
function words(g,W,H,dt,q=S.game,o0=S,who=S.who){
  if(q.word){o0.words=[{...q.word,text:who=='jana'&&q.word.girl||q.word.text,t:0}];if(o0==S&&q.word.text.startsWith('كو'))say('cool','كوووول!');q.word=null}
  for(const o of o0.words||[]){o.t+=dt;const k=Math.min(1,o.t*7),s=o.t<.16?k*1.2:1+.2*Math.max(0,1-(o.t-.16)*6),big=o.text.startsWith('كو');g.save();g.globalAlpha=Math.max(0,Math.min(1,(o.life-o.t)*4));const[wy,wk0]=!big&&q.wordAt||[big?.4:.3,1],wk=W<H?Math.max(.85,wk0):wk0;g.translate(W/2,H*wy);g.scale(s*wk,s*wk);g.rotate(big?-.06:0);g.font=`400 ${Math.min(W/(big?5.2:9),H/(big?3.6:6))}px Lalezar,Tahoma`;g.textAlign='center';g.direction='rtl';g.lineJoin='round';g.lineWidth=H*.022;g.strokeStyle=o.c=='#fff'||o.c=='#ffd02e'?'#1d2a3a':'#fff';g.strokeText(o.text,0,0);g.fillStyle=o.c;g.fillText(o.text,0,0);g.restore()}
  o0.words=(o0.words||[]).filter(o=>o.t<o.life)}
// Games for grown-ups: one or two players, each with an own half, own body and own calories.
function grownFrame(g,W,H,dt,on,now){
  const n=S.pl.length,tall=split.tall=n>1&&innerHeight>innerWidth;if(play.classList.contains('tall')!=tall)play.classList.toggle('tall',tall);const cams=S.mode=='camera',B=cams?S.duo?cam.bodies:[cam.body]:[],d=W/stage.clientWidth;
  if(!S.tops||S.topw!=W+H*7){S.tops=S.pl.map((_,i)=>{const h=all('.half')[i],b=h?.querySelector('.bar');return b?(b.getBoundingClientRect().bottom-h.getBoundingClientRect().top)*d:0});S.topw=W+H*7}
  const all2=!cams||B.slice(0,n).every(Boolean);
  S.pl.forEach((p,i)=>{
    const q=p.game,body=B[i]||null,w1=n>1&&!tall?W/2:W,h1=n>1&&tall?H/2:H,duo=n>1;split.half=duo?i:null;
    let ptr=duo?p.ptr:S.ptr,keys=S.keys;if(duo){keys={};for(const k in PAIR[i])if(S.keys[k])keys[PAIR[i][k]]=true;if(p.hold)ptr={...ptr,down:true}}
    // both have to be there, else the game waits for them
    const step=on&&all2?dt:0;if(on&&cams){p.gone=body?0:p.gone+dt;p.energy.update(body,step)}
    if(!q.done)q.update(step,{body,ptr,tap:on&&(duo?p.tap:S.tap),mouse:!cams,keys:on?keys:{},swipe:on?(duo?p.swipe:S.swipe):null});else fitView(q.cam);
    p.tap=false;p.swipe=null;q.render();
    if(on){put('kc'+i,cams?p.energy.kcal.toFixed(p.energy.kcal<10?1:0):'—');q.chips().forEach(([,v],j)=>put(`c${i}_${j}`,v));
      if(q.say){if(!duo&&S.kind!='tennis')say('live',q.say);q.say=null}}
    g.save();g.beginPath();const x=duo&&!tall?i*w1:0,y=duo&&tall?i*h1:0;g.rect(x,y,w1,h1);g.clip();g.translate(x,y);if(on&&!q.done)q.over2d?.(g,w1,h1,S.tops[i]||0);words(g,w1,h1,dt,q,p,p.base);
    if(on&&(q.done||p.gone>1)){g.font=`400 ${Math.min(w1*.08,h1*.07)}px Lalezar,Tahoma`;g.textAlign='center';g.direction='rtl';g.lineJoin='round';g.lineWidth=h1*.016;g.strokeStyle='#3a2a22';g.fillStyle='#fff';const t=q.done?'خلصت! ننتظر الثاني':p.base=='jana'?'ارجعي كدام الكاميرا':'ارجع كدام الكاميرا';g.strokeText(t,w1/2,h1*.62);g.fillText(t,w1/2,h1*.62)}
    g.restore()});
  split.half=null;if(on&&S.pl.every(p=>p.game.done))finish()}
function frame(now){
  requestAnimationFrame(frame);const real=(now-prev)/1000,dt=Math.min(.05,real);prev=now;
  if(S.screen=='home'||S.screen=='menu'||S.screen=='pair')return;if(S.screen=='cast'){if(cam.stream){cam.update(now);link.push(cam)}return}
  const[W,H]=fit(stage),g=stage.getContext('2d');if(!W)return;g.clearRect(0,0,W,H);
  const camOn=S.mode=='camera',body=camOn?cam.update(now):null,p=S.ptr,q=S.game,on=S.screen=='play',k=S.kind;
  const pts=camOn?(k=='draw'?[cam.pen&&{...cam.pen},null]:body?['l','r'].map(s=>body.vis[s+'w']?reach(body.j[s+'i']):null):[null,null]):[null,null];
  if(q&&S.pl.length)grownFrame(g,W,H,dt,on,now);
  else if(q&&k=='draw'){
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
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!play.hidden&&S.mode=='camera'&&S.screen!='pair')toMenu()});
window.__S=S;window.__link=link;window.__cam=cam;
