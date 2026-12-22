import{sfx}from'./sound.js';
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t;
const LEVEL={easy:{fly:2.3,reach:.62,wide:.24,gap:1.1},hard:{fly:1.35,reach:.42,wide:.36,gap:.7}};
const PRAISE=['بطل!','صدّة قوية!','عاشت إيدك!','ما تعبر منك!','يا سلام!'],CHEER=['قريبة!','الجاية إلك!','جرب مرة ثانية!'];
const segDist=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};

export class GoalGame{
  constructor(level='easy',demo=false){this.L=LEVEL[level];this.demo=demo;this.total=12;this.shot=0;this.score=0;this.saves=0;this.wait=demo?.3:1;this.ball=null;this.bits=[];this.shake=0;this.t=0;this.kx=.5}
  geo(W,H){const U=Math.min(H*.125,W*.12);return{W,H,U,floor:H*.95,sh:H*.95-3.55*U,hor:H*.4}}
  joints(b,G){
    const cx=G.W*Math.max(.1,Math.min(.9,.5+(b.x-.5)*1.5)),cy=G.sh-Math.max(-.7,Math.min(1.2,b.lift))*G.U,o={};
    for(const k in b.j)o[k]=[cx+b.j[k][0]*G.U,cy+b.j[k][1]*G.U];
    // Legs are often out of the picture, so stand the keeper on the grass then.
    if(!b.vis.lh||!b.vis.rh){o.lh=[cx-.33*G.U,cy+1.4*G.U];o.rh=[cx+.33*G.U,cy+1.4*G.U]}
    const jump=Math.max(0,G.sh-cy-.25*G.U);
    for(const s of['l','r'])if(!b.vis[s+'k']||!b.vis[s+'a']){const d=s=='l'?-1:1;o[s+'k']=[o[s+'h'][0]+d*.08*G.U,G.floor-1.1*G.U-jump];o[s+'a']=[o[s+'h'][0]+d*.16*G.U,G.floor-.12*G.U-jump]}
    o.c=[cx,cy];return o}
  update(dt,body,W,H){
    this.t+=dt;this.shake=Math.max(0,this.shake-dt*2);const G=this.geo(W,H);
    this.J=body?this.joints(body,G):null;
    for(const p of this.bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=H*1.2*dt;p.life-=dt}this.bits=this.bits.filter(p=>p.life>0);
    if(this.word)(this.word.life-=dt)<0&&(this.word=null);
    const b=this.ball;
    if(!b){
      if(!body)return;                       // wait for the child to be in view
      if(this.shot>=this.total&&!this.demo){this.done=true;return}
      if((this.wait-=dt)<0){
        this.shot++;this.kx=rnd(.32,.68);
        this.ball={p:0,from:this.kx,tx:.5+rnd(-1,1)*this.L.wide,ty:rnd(-1.35,.9),gold:!this.demo&&this.shot%4==0,spin:0};
        if(!this.demo)sfx.kick()}
      return}
    b.spin+=dt*6;
    if(b.state){b.after+=dt;if(b.state=='save'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=H*1.6*dt}if(b.after>.9){this.ball=null;this.wait=this.L.gap}return}
    b.p+=dt/this.L.fly;
    const e=1/(1+(1-b.p)*3),k=Math.max(0,(e-.25)/.75),T=[b.tx*W,G.sh+b.ty*G.U];b.T=T;
    b.r=G.U*.4*Math.min(1.25,e);b.x=mix(b.from*W,T[0],k);b.y=mix(G.hor+G.U*.45,T[1],k)-Math.sin(Math.min(1,b.p)*Math.PI)*G.U*.5;
    if(b.p>.86&&this.J){
      const J=this.J,q=[b.x,b.y],R=this.L.reach*G.U+b.r,m=G.U*.2+b.r;
      if(Math.min(Math.hypot(q[0]-J.li[0],q[1]-J.li[1]),Math.hypot(q[0]-J.ri[0],q[1]-J.ri[1]),segDist(q,J.lw,J.lw),segDist(q,J.rw,J.rw))<R
        ||Math.min(segDist(q,J.le,J.lw),segDist(q,J.re,J.rw),segDist(q,J.lh,J.la),segDist(q,J.rh,J.ra))<m
        ||segDist(q,J.head,[J.c[0],J.c[1]+1.3*G.U])<G.U*.45+b.r)return this.save(b,G)}
    if(b.p>1+.22/this.L.fly){b.state='goal';b.after=0;this.shake=1;this.say(CHEER,'#fff');if(!this.demo)sfx.miss()}
  }
  save(b,G){
    b.state='save';b.after=0;b.vx=(b.x<this.J.c[0]?-1:1)*G.W*.35;b.vy=-G.H*.75;this.saves++;this.score+=b.gold?3:1;this.say(PRAISE,'#ffd02e');
    for(let i=0;i<26;i++)this.bits.push({x:b.x,y:b.y,vx:rnd(-1,1)*G.W*.3,vy:rnd(-1,.2)*G.H*.6,life:rnd(.4,1),c:['#ffd02e','#ff5a4e','#fff','#2f7df6'][i%4]});
    if(!this.demo)b.gold?sfx.gold():sfx.save()}
  say(a,c){this.word={text:a[Math.random()*a.length|0],c,life:1}}

  draw(g,W,H){
    const G=this.geo(W,H),U=G.U;g.drawImage(this.field(G),0,0,W,H);
    this.kicker(g,this.kx*W,G.hor+U*.62,U*.62,!this.ball&&this.wait<.35);
    const b=this.ball,late=b&&(b.state||b.p>1);
    if(b&&!late&&b.T){                        // where the ball is heading
      const q=Math.max(0,1-b.p);g.lineWidth=U*.07;g.strokeStyle=b.gold?'#ffd02e':'#fff';g.globalAlpha=.9;
      g.beginPath();g.arc(b.T[0],b.T[1],U*(.42+q*1.1),0,TAU);g.stroke();
      g.globalAlpha=.25;g.fillStyle=g.strokeStyle;g.beginPath();g.arc(b.T[0],b.T[1],U*.42,0,TAU);g.fill();g.globalAlpha=1}
    if(b&&!late&&b.r)this.drawBall(g,b);
    if(this.J)this.keeper(g,this.J,U);
    if(b&&late)this.drawBall(g,b);
    this.net(g,G);
    for(const p of this.bits){g.globalAlpha=Math.min(1,p.life*2);g.fillStyle=p.c;g.fillRect(p.x,p.y,U*.13,U*.13)}g.globalAlpha=1;
    if(this.word&&!this.demo){g.save();g.translate(W/2,H*.3);const s=1+Math.max(0,this.word.life-.85)*3;g.scale(s,s);g.font=`400 ${Math.min(H*.12,W*.11)}px Lalezar,Tahoma`;g.textAlign='center';g.direction='rtl';g.lineJoin='round';g.lineWidth=U*.18;g.strokeStyle='#1d2a3a';g.strokeText(this.word.text,0,0);g.fillStyle=this.word.c;g.fillText(this.word.text,0,0);g.restore()}
  }
  field(G){
    const{W,H,U,hor}=G,key=W+'x'+H;if(this.fk==key)return this.fc;this.fk=key;
    const c=this.fc=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const s=g.createLinearGradient(0,0,0,hor);s.addColorStop(0,'#38b6f5');s.addColorStop(1,'#c9f0ff');g.fillStyle=s;g.fillRect(0,0,W,hor);
    g.fillStyle='#ffe37a';g.beginPath();g.arc(W*.86,H*.1,U*.5,0,TAU);g.fill();
    const top=hor-U*1.5;g.fillStyle='#27466b';g.beginPath();g.moveTo(0,top);g.quadraticCurveTo(W/2,top+U*.7,W,top);g.lineTo(W,hor);g.lineTo(0,hor);g.fill();
    const cols=['#ff5a4e','#ffd02e','#fff','#49c5ff','#ff9f43','#7be495'],st=U*.27;
    for(let y=hor-U*.28,r=0;y>top;y-=st,r++)for(let x=(r%2)*st/2;x<W;x+=st){const n=x/W;if(y<top+U*1.4*n*(1-n)+st*.8)continue;g.fillStyle=cols[Math.random()*6|0];g.beginPath();g.arc(x,y,st*.33,0,TAU);g.fill()}
    g.fillStyle='#fff';g.fillRect(0,hor-U*.2,W,U*.2);
    for(let i=0;i<9;i++){const a=i/9,b=(i+1)/9,y=t=>hor+(H-hor)*t*t;g.fillStyle=i%2?'#1c9a50':'#27b061';g.fillRect(0,y(a),W,y(b)-y(a)+1)}
    g.strokeStyle='#ffffffcc';g.lineWidth=U*.07;g.beginPath();g.moveTo(W*.2,hor+U*.3);g.lineTo(W*.8,hor+U*.3);g.lineTo(W*1.02,H*.9);g.moveTo(W*.2,hor+U*.3);g.lineTo(-W*.02,H*.9);g.stroke();
    return c}
  kicker(g,x,y,s,wind){                      // a friendly blue monster
    g.save();g.translate(x,y);if(wind)g.rotate(.15);const hop=this.ball?0:Math.abs(Math.sin(this.t*5))*s*.12;g.fillStyle='#0004';g.beginPath();g.ellipse(0,0,s*.7,s*.13,0,0,TAU);g.fill();g.translate(0,-hop);
    g.strokeStyle='#2549c9';g.lineCap='round';g.lineWidth=s*.2;g.beginPath();g.moveTo(-s*.25,-s*.4);g.lineTo(-s*.28,-s*.06);g.moveTo(s*.25,-s*.4);g.lineTo(s*(wind?.6:.28),-s*(wind?.2:.06));g.moveTo(-s*.5,-s*.8);g.lineTo(-s*.8,-s*1.15);g.moveTo(s*.5,-s*.8);g.lineTo(s*.8,-s*1.15);g.stroke();
    g.fillStyle='#3f6bff';g.beginPath();g.ellipse(0,-s*.85,s*.6,s*.65,0,0,TAU);g.fill();
    g.fillStyle='#ffd02e';for(const d of[-1,1]){g.beginPath();g.moveTo(d*s*.5,-s*1.2);g.lineTo(d*s*.5,-s*1.72);g.lineTo(d*s*.18,-s*1.42);g.fill()}
    g.fillStyle='#fff';g.beginPath();g.arc(0,-s,s*.27,0,TAU);g.fill();g.fillStyle='#1d2a3a';g.beginPath();g.arc(0,-s*.96,s*.13,0,TAU);g.fill();
    g.strokeStyle='#1d2a3a';g.lineWidth=s*.07;g.beginPath();g.arc(0,-s*.66,s*.2,.2,Math.PI-.2);g.stroke();g.restore()}
  drawBall(g,b){
    const r=b.r;g.save();g.translate(b.x,b.y);g.rotate(b.spin);g.fillStyle=b.gold?'#ffd02e':'#fff';g.strokeStyle='#1d2a3a';g.lineWidth=r*.1;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke();g.clip();g.fillStyle='#1d2a3a';
    const pent=(x,y,q,a)=>{g.beginPath();for(let i=0;i<5;i++){const t=a+i*TAU/5;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.fill()};
    pent(0,0,r*.36,0);for(let i=0;i<5;i++){const t=i*TAU/5;pent(Math.cos(t)*r*.95,Math.sin(t)*r*.95,r*.3,t+Math.PI);g.beginPath();g.moveTo(Math.cos(t)*r*.3,Math.sin(t)*r*.3);g.lineTo(Math.cos(t)*r*.7,Math.sin(t)*r*.7);g.stroke()}
    g.restore()}
  keeper(g,J,U){                              // seen from behind, so left is left
    const line=(w,c,...p)=>{g.lineWidth=w*U;g.strokeStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
    g.lineCap=g.lineJoin='round';g.fillStyle='#0003';g.beginPath();g.ellipse(J.c[0],this.geoFloor??=J.la[1],U*.9,U*.14,0,0,TAU);this.geoFloor=null;g.fill();
    for(const s of['l','r']){line(.34,'#e8a878',J[s+'h'],J[s+'k'],J[s+'a']);line(.36,'#fff',[(J[s+'k'][0]+J[s+'a'][0])/2,(J[s+'k'][1]+J[s+'a'][1])/2],J[s+'a']);
      g.fillStyle='#1d2a3a';g.beginPath();g.ellipse(J[s+'a'][0]+(s=='l'?-.08:.08)*U,J[s+'a'][1]+.05*U,.3*U,.17*U,0,0,TAU);g.fill();
      line(.5,'#1d2a3a',J[s+'h'],[mix(J[s+'h'][0],J[s+'k'][0],.55),mix(J[s+'h'][1],J[s+'k'][1],.55)])}
    g.fillStyle=g.strokeStyle='#ff7a1a';g.lineWidth=.36*U;g.beginPath();[J.ls,J.rs,J.rh,J.lh].forEach(q=>g.lineTo(...q));g.closePath();g.fill();g.stroke();
    const mid=[(J.c[0]*2+J.lh[0]+J.rh[0])/4,(J.c[1]*2+J.lh[1]+J.rh[1])/4];
    g.fillStyle='#fff';g.font=`400 ${U*.95}px Lalezar,Tahoma`;g.textAlign='center';g.textBaseline='middle';g.fillText('1',...mid);g.textBaseline='alphabetic';
    const h=[J.head[0],Math.min(J.head[1],J.c[1]-.55*U)];line(.3,'#e8a878',J.c,h);
    g.fillStyle='#e8a878';for(const d of[-1,1]){g.beginPath();g.arc(h[0]+d*.42*U,h[1]+.03*U,.12*U,0,TAU);g.fill()}
    g.fillStyle='#4a2a1a';g.beginPath();g.arc(h[0],h[1]-.05*U,.45*U,0,TAU);g.fill();
    for(const s of['l','r']){line(.32,'#ff7a1a',J[s+'s'],J[s+'e'],J[s+'w']);
      const w=J[s+'w'],i=J[s+'i'],a=Math.atan2(i[1]-w[1],i[0]-w[0])||0;g.save();g.translate(...w);g.rotate(Math.hypot(i[1]-w[1],i[0]-w[0])<2?-Math.PI/2:a);
      g.fillStyle='#ffd02e';g.strokeStyle='#1d2a3a';g.lineWidth=.06*U;g.beginPath();for(const [x,y,r] of[[.2,0,.3],[.52,-.2,.12],[.6,0,.13],[.52,.2,.12],[.18,s=='l'?.32:-.32,.12]]){g.moveTo((x+r)*U,y*U);g.arc(x*U,y*U,r*U,0,TAU)}g.stroke();g.fill();g.restore()}
  }
  net(g,G){
    const{W,H,U}=G,l=W*.04,r=W*.96,t=G.sh-2.55*U,b=G.floor,n=Math.round((r-l)/(U*.55)),m=Math.round((b-t)/(U*.55)),wob=Math.sin(this.t*30)*this.shake*U*.18;
    g.strokeStyle='#ffffff55';g.lineWidth=Math.max(1,U*.02);g.beginPath();
    for(let i=1;i<n;i++){const x=mix(l,r,i/n);g.moveTo(x,t);g.quadraticCurveTo(x+wob,(t+b)/2,x,b)}
    for(let i=1;i<m;i++){const y=mix(t,b,i/m);g.moveTo(l,y);g.quadraticCurveTo(W/2,y+wob*2,r,y)}g.stroke();
    g.lineCap=g.lineJoin='round';for(const[c,w]of[['#1d2a3a',.3],['#fff',.2]]){g.strokeStyle=c;g.lineWidth=w*U;g.beginPath();g.moveTo(l,b);g.lineTo(l,t);g.lineTo(r,t);g.lineTo(r,b);g.stroke()}}
}
