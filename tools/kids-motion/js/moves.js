// The exercises. pose(p,s): where the body is, p from 0 (start) to 1 (end), s: the side (-1 left, 1 right).
// go(b,st): how far the real person is, 0 to 1. bad: mistakes, [test, for him, for her].
import{clamp,mix}from'./world.js';
import{angle,centre,rad}from'./rig.js';
const two=a=>({l:a,r:a}),sd=s=>s<0?'l':'r',ot=s=>s<0?'r':'l',ease=p=>p,pt=(b,n)=>b.j[n],up=(b,s)=>-b.j[s+'w'][1];
// arm straight at an angle from hanging down, in degrees
const at=(a,l=.52,z=.04)=>[Math.sin(a*rad)*l,-Math.cos(a*rad)*l,z];
const sideAng=(b,s)=>{const d=s=='l'?-1:1,x=(b.j[s+'w'][0]-b.j[s+'s'][0])*d,y=b.j[s+'w'][1]-b.j[s+'s'][1];return Math.atan2(Math.max(0,x),y)/rad};
const elb=(b,s)=>angle(b,s+'s',s+'e',s+'w'),knee=(b,s)=>angle(b,s+'h',s+'k',s+'a'),both=(f,b)=>(f(b,'l')+f(b,'r'))/2,lo=(f,b)=>Math.min(f(b,'l'),f(b,'r')),hi=(f,b)=>Math.max(f(b,'l'),f(b,'r')),diff=(f,b)=>Math.abs(f(b,'l')-f(b,'r'));
export const lean=b=>{const c=centre(b,'ls','rs'),h=centre(b,'lh','rh');return Math.atan2(c[2]-h[2],Math.max(.05,c[1]-h[1]))/rad};
const tip=b=>{const h=(b.j.lh[0]+b.j.rh[0])/2,y=(b.j.lh[1]+b.j.rh[1])/2;return Math.atan2(-h,y)/rad};
const turn=b=>{const f=(l,r)=>Math.atan2(-(b.p[r][2]-b.p[l][2]),b.p[r][0]-b.p[l][0])/rad;return b.p?[f('ls','rs'),f('lh','rh')]:[0,0]};
const legs=b=>((b.j.la[1]-b.j.lh[1])+(b.j.ra[1]-b.j.rh[1]))/2,trunk=b=>(b.j.lh[1]+b.j.rh[1])/2;
// compares with the longest seen lately, so every body size works
const ref=(st,k,v)=>st[k]=Math.max(v,(st[k]??v)-.0006),drop=(b,st)=>1-legs(b)/ref(st,'leg',legs(b)),fold=(b,st)=>1-trunk(b)/ref(st,'trunk',trunk(b));
const kneeUp=(b,s)=>1-(b.j[s+'k'][1]-b.j[s+'h'][1])/1.12;
const sway=b=>((b.j.lh[0]+b.j.rh[0])-(b.j.la[0]+b.j.ra[0]))/2;
const UPRIGHT=[b=>Math.abs(tip(b))>13,'خلي ظهرك عدل، لا تميل','خلي ظهرج عدل، لا تميلين'],SAME=f=>[b=>diff(f,b)>48,'حرّك إيديك الثنين سوه','حرّكي إيديج الثنين سوه'];
export const MOVES={
  jack:{name:'جمبنك جاك',t:1.15,met:8,shallow:['افتح إيديك ورجليك للآخر','افتحي إيديج ورجليج للآخر'],
    pose:p=>({arms:two(at(mix(14,168,p))),feet:two([mix(.09,.4,p),0,0]),h:mix(.925,.875,p),hop:Math.sin(p*Math.PI)*.09,el:two([1,0,-.2])}),
    go:b=>Math.min(clamp((both(sideAng,b)-25)/115,0,1),clamp(((b.j.ra[0]-b.j.la[0])-.9)/.8,0,1)),
    bad:[[(b,p)=>both(sideAng,b)>135&&b.j.ra[0]-b.j.la[0]<1,'افتح رجليك ويه إيديك','افتحي رجليج ويه إيديج']]},
  march:{name:'ركب عالية',t:.72,met:8,alt:true,shallow:['ارفع ركبتك أعلى','ارفعي ركبتج أعلى'],
    pose:(p,s)=>({arms:{[sd(s)]:[.05,mix(-.36,-.42,p),mix(.2,-.18,p)],[ot(s)]:[.05,mix(-.36,-.1,p),mix(.2,.36,p)]},feet:{[sd(s)]:[.11,p*.45,p*.2],[ot(s)]:[.11,0,0]},hop:Math.sin(p*Math.PI)*.03}),go:b=>clamp((hi(kneeUp,b)-.12)/.62,0,1),bad:[UPRIGHT]},
  squat:{name:'سكوات',t:2.3,met:5.5,shallow:['انزل أكثر، كأنك تكعد على كرسي','انزلي أكثر، كأنج تكعدين على كرسي'],
    pose:p=>({h:mix(.92,.55,p),hz:-.24*p,lean:p*.62,feet:two([.2,0,0]),arms:two([.02,mix(-.5,.02,p),mix(.06,.5,p)]),kn:two([.45,0,1])}),
    go:(b,st)=>clamp(drop(b,st)/.36,0,1),bad:[[(b,p)=>p>.55&&b.j.rk[0]-b.j.lk[0]<(b.j.ra[0]-b.j.la[0])*.72,'وسّع ركبك لبرّه','وسّعي ركبج لبرّه'],[(b,p)=>lean(b)>58,'ارفع صدرك وخلي ظهرك عدل','ارفعي صدرج وخلي ظهرج عدل']]},
  punch:{name:'لكمات سريعة',t:.62,met:7,alt:true,shallow:['مد إيدك للآخر','مدي إيدج للآخر'],
    pose:(p,s)=>({h:.88,twist:s*-.45*p,lean:.1,feet:{l:[.18,0,.1],r:[.18,0,-.1]},arms:{[sd(s)]:[mix(.02,-.12,p),mix(-.08,.04,p),mix(.24,.52,p)],[ot(s)]:[.0,-.06,.23]}}),
    go:b=>{const f=(b,s)=>{const a=b.p?.[s+'s'],w=b.p?.[s+'w'];return a?Math.hypot(w[0]-a[0],w[1]-a[1],w[2]-a[2]):0};return clamp((hi((b,s)=>f(b,s)*(up(b,s)>-.75),b)-.85)/.5,0,1)},bad:[[b=>lo(up,b)<-1.1,'خلي إيدك الثانية يم وجهك','خلي إيدج الثانية يم وجهج']]},
  skate:{name:'قفزة المتزلج',t:1.25,met:7,alt:true,shallow:['انقل جسمك أكثر للجهة','انقلي جسمج أكثر للجهة'],
    pose:(p,s)=>({hx:s*.32*p,h:mix(.91,.78,p),side:s*.14*p,lean:.25*p,hop:Math.sin(p*Math.PI)*.05,feet:{[sd(s)]:[mix(.14,.36,p),0,.03],[ot(s)]:[mix(.14,-.02,p),.1*p,-.3*p]},arms:{[sd(s)]:[mix(.12,.2,p),-.42,-.2*p],[ot(s)]:[mix(.12,-.3,p),-.3,.3*p]}}),
    go:(b,st)=>{const x=b.x/b.w;st.mid=st.mid==null?x:st.mid+(x-st.mid)*.012;return clamp((Math.abs(x-st.mid)-.15)/.5,0,1)},bad:[]},
  curl:{name:'ثني الإيدين',t:2.4,met:3.5,w:true,shallow:['اثني إيدك للآخر','اثني إيدج للآخر'],
    pose:p=>{const a=mix(4,142,p)*rad;return{arms:two([.07,-.285+-.26*Math.cos(a),.02+.26*Math.sin(a)]),el:two([.1,-1,-.25]),feet:two([.13,0,0])}},
    go:b=>clamp((155-both(elb,b))/88,0,1),bad:[[(b,p)=>hi((b,s)=>Math.hypot(b.j[s+'e'][0]-b.j[s+'s'][0],0),b)>.62,'ثبّت كوعك يم جسمك','ثبّتي كوعج يم جسمج'],SAME(elb),UPRIGHT]},
  press:{name:'ضغط فوك الراس',t:2.5,met:4,w:true,shallow:['ادفع لفوك للآخر','ادفعي لفوك للآخر'],
    pose:p=>({arms:two([mix(.16,.05,p),mix(.06,.53,p),.05]),el:two([1,-.6,.15]),feet:two([.14,0,0])}),go:b=>clamp((both(up,b)-.2)/1.05,0,1),bad:[SAME((b,s)=>up(b,s)*60),UPRIGHT]},
  lateral:{name:'رفع جانبي',t:2.5,met:3.5,w:true,shallow:['ارفع لمستوى الكتف','ارفعي لمستوى الكتف'],
    pose:p=>({arms:two(at(mix(8,88,p),.51,.08)),el:two([.3,-1,-.5]),feet:two([.13,0,0])}),go:b=>clamp((both(sideAng,b)-22)/52,0,1),
    bad:[[b=>both(sideAng,b)>112,'لا تعدّي مستوى الكتف','لا تعدّين مستوى الكتف'],[(b,p)=>p>.5&&lo(elb,b)<115,'خلي إيدك شبه عدلة','خلي إيدج شبه عدلة'],SAME(sideAng)]},
  triceps:{name:'خلف الراس',t:2.4,met:3.5,w:true,shallow:['مد إيدك فوك للآخر','مدي إيدج فوك للآخر'],
    pose:p=>{const a=mix(125,8,p)*rad;return{arms:two([.02,.28+.25*Math.cos(a),-.02-.25*Math.sin(a)]),el:two([.25,1,.45]),feet:two([.13,0,0])}},
    go:b=>both((b,s)=>-b.j[s+'e'][1],b)<.15?0:clamp((both(elb,b)-85)/65,0,1),bad:[[b=>both((b,s)=>-b.j[s+'e'][1],b)<.15,'ارفع كوعك يم راسك','ارفعي كوعج يم راسج'],SAME(elb)]},
  lunge:{name:'اندفاع جانبي',t:2.6,met:5,alt:true,shallow:['انزل أكثر على الركبة','انزلي أكثر على الركبة'],
    pose:(p,s)=>({hx:s*.27*p,h:mix(.9,.63,p),hz:-.12*p,lean:.38*p,feet:two([.42,0,0]),arms:two([-.1,mix(-.4,-.2,p),mix(.15,.32,p)]),kn:two([.6,0,1])}),
    go:b=>clamp((Math.abs(sway(b))-.12)/.5,0,1),bad:[[(b,p)=>p>.7&&lo(knee,b)>150,'اثني ركبتك','اثني ركبتج'],[b=>b.j.ra[0]-b.j.la[0]<1.2,'وسّع رجليك بالبداية','وسّعي رجليج بالبداية']]},
  legside:{name:'رفع الرجل للجنب',t:2.2,met:3.5,alt:true,shallow:['ارفع رجلك أعلى شوية','ارفعي رجلج أعلى شوية'],
    pose:(p,s)=>{const a=mix(5,42,p)*rad;return{side:-s*.07*p,feet:{[sd(s)]:[.1+Math.sin(a)*.84,(1-Math.cos(a))*.84+.02*p,0],[ot(s)]:[.09,0,0]},arms:two([.06,-.28,.12]),el:two([1,-.3,-.2])}},
    go:b=>clamp((hi((b,s)=>{const d=s=='l'?-1:1;return Math.atan2((b.j[s+'a'][0]-b.j[s+'h'][0])*d,b.j[s+'a'][1]-b.j[s+'h'][1])/rad},b)-8)/24,0,1),bad:[UPRIGHT]},
  knee:{name:'رفع الركبة',t:2,met:4,alt:true,shallow:['ارفع ركبتك لمستوى الورك','ارفعي ركبتج لمستوى الورك'],
    pose:(p,s)=>({arms:two([.06,-.28,.12]),el:two([1,-.3,-.2]),feet:{[sd(s)]:[.11,p*.46,p*.26],[ot(s)]:[.1,0,0]}}),go:b=>clamp((hi(kneeUp,b)-.12)/.66,0,1),bad:[UPRIGHT]},
  row:{name:'سحب للضهر',t:2.4,met:4,w:true,shallow:['اسحب كوعك لورا للآخر','اسحبي كوعج لورا للآخر'],
    pose:p=>({h:.86,hz:-.16,lean:.72,arms:two([mix(.02,.14,p),mix(-.52,-.24,p),mix(.0,-.06,p)]),el:two([.7,.5,-1]),feet:two([.16,0,0])}),
    go:b=>clamp((138-both(elb,b))/62,0,1),bad:[[(b,p)=>lean(b)<16,'انحني لكدام من الورك، والضهر عدل','انحني لكدام من الورك، والضهر عدل'],SAME(elb)]},
  pull:{name:'سحب من فوك',t:2.4,met:3.5,shallow:['نزّل كوعك أكثر','نزّلي كوعج أكثر'],
    pose:p=>({arms:two([mix(.12,.2,p),mix(.51,.03,p),.02]),el:two([1,-1,-.35]),feet:two([.14,0,0])}),go:b=>clamp((1.22-both(up,b))/.95,0,1)*(both(up,b)>-.7),bad:[SAME((b,s)=>up(b,s)*60),[b=>both(up,b)<-.7,'خلي إيديك فوك مستوى الكتف','خلي إيديج فوك مستوى الكتف']]},
  hinge:{name:'انحناء الورك',t:2.8,met:3.8,w:true,shallow:['انحني أكثر من الورك','انحني أكثر من الورك'],
    pose:p=>({h:mix(.92,.88,p),hz:-.24*p,lean:1.12*p,arms:two([.03,-.5,mix(.08,.04,p)]),feet:two([.15,0,0])}),go:(b,st)=>clamp(Math.max(fold(b,st)/.42,(lean(b)-10)/42),0,1),bad:[[(b,p,st)=>drop(b,st)>.2,'الحركة من الورك، مو من الركبة','الحركة من الورك، مو من الركبة']]},
  yraise:{name:'رفع حرف Y',t:2.5,met:3.2,shallow:['ارفع إيديك فوك الراس','ارفعي إيديج فوك الراس'],
    pose:p=>({arms:two(at(mix(10,150,p),.52,.08)),el:two([1,0,-.4]),feet:two([.14,0,0])}),go:b=>clamp((both(sideAng,b)-28)/100,0,1),bad:[[(b,p)=>p>.5&&lo(elb,b)<115,'خلي إيدك عدلة','خلي إيدج عدلة'],SAME(sideAng)]},
  crunch:{name:'ركبة وكوع',t:1.7,met:5,alt:true,shallow:['قرّب كوعك من ركبتك أكثر','قرّبي كوعج من ركبتج أكثر'],
    pose:(p,s)=>({lean:.58*p,twist:s*.45*p,h:.91,arms:two([mix(.12,.06,p),.2,.02]),el:{[ot(s)]:[mix(1,.35,p),mix(0,-1,p),mix(.1,.6,p)],[sd(s)]:[1,0,-.1]},feet:{[sd(s)]:[.05,p*.6,p*.26],[ot(s)]:[.1,0,0]}}),
    go:b=>clamp((2.75-Math.min(...['l','r'].map(s=>Math.hypot(b.j[s+'k'][0]-b.j[(s=='l'?'r':'l')+'e'][0],b.j[s+'k'][1]-b.j[(s=='l'?'r':'l')+'e'][1]))))/.95,0,1)*(hi(kneeUp,b)>.3),bad:[[b=>lo(up,b)<-.6,'خلي إيديك يم راسك','خلي إيديج يم راسج']]},
  bend:{name:'ميلان جانبي',t:2.4,met:3,alt:true,w:true,shallow:['ميل أكثر للجنب','ميلي أكثر للجنب'],
    pose:(p,s)=>({side:s*.46*p,hx:-s*.05*p,arms:{[sd(s)]:[.1,-.52,.03],[ot(s)]:[mix(.1,.02,p),mix(-.5,-.36,p),.03]},feet:two([.17,0,0])}),go:b=>clamp((Math.abs(tip(b))-4)/15,0,1),bad:[[b=>lean(b)>30,'ميل للجنب بس، مو لكدام','ميلي للجنب بس، مو لكدام']]},
  twist:{name:'لف الخصر',t:1.7,met:3.8,alt:true,shallow:['لف صدرك أكثر','لفي صدرج أكثر'],
    pose:(p,s)=>({h:.88,twist:s*.85*p,htwist:s*.1*p,feet:two([.2,0,0]),arms:two([-.13,-.12,.32]),el:two([1,-.5,0])}),go:b=>clamp((Math.abs(turn(b)[0]-turn(b)[1])-8)/24,0,1),bad:[[b=>Math.abs(turn(b)[1])>32,'ثبّت وركك، اللف من الخصر','ثبّتي وركج، اللف من الخصر']]},
  rise:{name:'سكوات ورفع إيدين',t:2.4,met:6,shallow:['انزل أكثر وبعدها ارفع إيديك','انزلي أكثر وبعدها ارفعي إيديج'],
    pose:p=>({h:mix(.92,.56,p),hz:-.23*p,lean:p*.6,feet:two([.2,0,0]),arms:two([.05,mix(.5,-.05,p),mix(.04,.42,p)]),kn:two([.45,0,1])}),go:(b,st)=>clamp(drop(b,st)/.36,0,1),bad:[[(b,p)=>p<.1&&both(up,b)<.3&&b.t,'ارفع إيديك فوك من توكف','ارفعي إيديج فوك من توكفين'],[(b,p)=>p>.55&&b.j.rk[0]-b.j.lk[0]<(b.j.ra[0]-b.j.la[0])*.72,'وسّع ركبك لبرّه','وسّعي ركبج لبرّه']]}};
export const AREAS={arms:['الإيدين',['curl','press','lateral','triceps']],legs:['الرجلين',['squat','lunge','legside','knee']],back:['الضهر',['row','pull','hinge','yraise']],core:['البطن والكور',['crunch','bend','twist','march']]};
export const TEN=['jack','squat','march','punch','skate','rise','jack','crunch','lunge','march'];
// Counts the repetitions of one exercise and notices mistakes.
export class Counter{
  constructor(id,girl){this.id=id;this.m=MOVES[id];this.girl=girl;this.st={};this.p=0;this.top=0;this.n=0;this.clean=0;this.t=0;this.wrong={};this.dirty=false}
  // returns {rep, clean, say, kind}
  step(b,dt,slow){
    this.t+=dt;this.p+=((this.m.go(b,this.st)||0)-this.p)*Math.min(1,dt*(this.id=='twist'?11:22));const p=this.p,out={};
    this.m.bad.forEach(([f,him,her],i)=>{const on=f(b,p,this.st)&&(this.up||p>.25||/^(row|triceps|pull|crunch|rise|jack)$/.test(this.id));const w=this.wrong[i]=on?(this.wrong[i]||0)+dt:0;if(w>.28){this.dirty=true;if(!this.told||this.t-this.told>2.6){this.told=this.t;out.say=this.girl?her:him;out.kind='bad'}}});
    if(!this.up){this.top=Math.max(this.top,p);if(p>.76){this.up=true;const fast=this.at!=null&&this.t-this.at<(slow?.9:.24);this.fast=fast}else if(p<.22&&this.top>.42){if(!out.say)out.say=this.m.shallow[this.girl?1:0],out.kind='bad';this.told=this.t;this.top=0;this.dirty=false}else if(p<.12)this.top=0}
    else if(p<.32){this.up=false;this.top=0;const q=this.t-(this.at??-9);this.at=this.t;if(q>.2){this.n++;out.rep=true;out.clean=!this.dirty;if(out.clean)this.clean++;if(slow&&q<1&&!out.say){out.say='على كيفك، أبطأ';out.kind='bad'}}this.dirty=false}
    return out}
}
