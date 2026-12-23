export const COLORS=[['أحمر','#e8262f'],['برتقالي','#ff8a1f'],['أصفر','#ffcf0a'],['أخضر','#19a155'],['أزرق','#1f74f2'],['بنفسجي','#7d3be0'],['وردي','#ff5fa8'],['بني','#8a5a34'],['أسود','#22262e']];
export const SIZES=[['خط ناعم',.009],['خط وسط',.022],['خط عريض',.05]];
// One colour at a time, on a sheet that never sits under the buttons.
export class PaintGame{
  constructor(look){this.look=look;this.color=null;this.size=SIZES[1][1];this.rub=false;this.c=document.createElement('canvas');this.undoList=[];this.ink=0;this.p=null;this.box={x:0,y:0,w:1,h:1}}
  place(x,y,w,h){
    this.box={x,y,w,h};w=Math.round(w);h=Math.round(h);if(w<2||this.c.width==w&&this.c.height==h)return;
    const o=this.c,n=document.createElement('canvas');n.width=w;n.height=h;const g=n.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);
    if(this.ink){const s=Math.min(w/o.width,h/o.height);g.drawImage(o,(w-o.width*s)/2,(h-o.height*s)/2,o.width*s,o.height*s)}
    this.c=n;this.undoList=[];this.p=null}
  keep(){const n=document.createElement('canvas');n.width=this.c.width;n.height=this.c.height;n.getContext('2d').drawImage(this.c,0,0);this.undoList.push([n,this.ink]);if(this.undoList.length>8)this.undoList.shift()}
  undo(){const u=this.undoList.pop();if(u){this.c.getContext('2d').drawImage(u[0],0,0);this.ink=u[1]}this.p=null}
  clear(){if(this.ink)this.keep();const g=this.c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,this.c.width,this.c.height);this.ink=0;this.p=null}
  get width(){return this.size*(this.rub?2.4:1)*Math.min(this.c.width,this.c.height)}
  inside(x,y){const b=this.box;return x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h}
  move(x,y,down){
    if(!down||!this.inside(x,y)||!this.color&&!this.rub){this.p=null;return}
    x-=this.box.x;y-=this.box.y;const g=this.c.getContext('2d');g.lineCap=g.lineJoin='round';g.lineWidth=this.width;g.strokeStyle=g.fillStyle=this.rub?'#fff':this.color;
    if(!this.p){this.keep();g.beginPath();g.arc(x,y,this.width/2,0,7);g.fill();this.p={x,y,mx:x,my:y};if(!this.rub)this.ink+=.02;return}
    const p=this.p,d=Math.hypot(x-p.x,y-p.y);if(d<1.5)return;const mx=(p.x+x)/2,my=(p.y+y)/2;g.beginPath();g.moveTo(p.mx,p.my);g.quadraticCurveTo(p.x,p.y,mx,my);g.stroke();this.p={x,y,mx,my};if(!this.rub)this.ink+=d/this.c.width}
  draw(g){const b=this.box;g.save();g.shadowColor='#0004';g.shadowBlur=b.h*.03;g.shadowOffsetY=b.h*.01;g.fillStyle='#fff';g.fillRect(b.x,b.y,b.w,b.h);g.restore();g.drawImage(this.c,b.x,b.y,b.w,b.h)}
  tool(g,x,y,down,u){
    g.save();g.translate(x,y);if(this.rub){g.strokeStyle='#1d2a3a';g.lineWidth=u*.04;g.fillStyle='#fff9';g.beginPath();g.arc(0,0,this.width/2,0,7);g.fill();g.stroke();g.rotate(.6);g.fillStyle='#ff8fb0';g.fillRect(-u*.2,-u*.9,u*.4,u*.4);g.fillStyle='#3d7bf0';g.fillRect(-u*.2,-u*1.6,u*.4,u*.72);g.restore();return}
    if(!down)g.translate(u*.12,-u*.18);g.rotate(.62);const w=u*.2,c=this.color||'#c9d1da';
    g.shadowColor='#0005';g.shadowBlur=u*.2;g.shadowOffsetX=u*.1;g.fillStyle='#f0cf9a';g.beginPath();g.moveTo(0,0);g.lineTo(w,-u*.55);g.lineTo(-w,-u*.55);g.fill();g.shadowColor='transparent';g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.lineTo(w*.38,-u*.21);g.lineTo(-w*.38,-u*.21);g.fill();
    g.fillRect(-w,-u*2.3,w*2,u*1.76);g.fillStyle='#fff5';g.fillRect(-w*.35,-u*2.3,w*.5,u*1.76);g.fillStyle='#0002';g.fillRect(w*.45,-u*2.3,w*.55,u*1.76);g.fillStyle='#c4ccd6';g.fillRect(-w,-u*2.5,w*2,u*.22);g.fillStyle='#ff9ab8';g.beginPath();g.roundRect(-w,-u*2.78,w*2,u*.3,[u*.1,u*.1,0,0]);g.fill();this.hand(g,u);g.restore()}
  // drawn in the pencil's own direction, so the arm comes in from the lower right
  hand(g,u){
    const L=this.look;if(!L)return;const s=(f,p)=>{g.fillStyle=f;g.strokeStyle='#3a251c';g.lineWidth=u*.05;g.lineJoin=g.lineCap='round';g.beginPath();p();g.fill();g.stroke()};
    g.save();g.translate(u*.12,-u*1.02);g.rotate(.3);g.scale(.85,.85);const long=L.long?.75:1.7;
    s(L.skin,()=>{g.moveTo(u*.3,-u*.2);g.lineTo(u*3.4,-u*.26);g.lineTo(u*3.4,u*.32);g.lineTo(u*.3,u*.3)});
    s(L.shirt,()=>{g.moveTo(u*long,-u*.38);g.quadraticCurveTo(u*(long+.7),-u*.62,u*(long+2.3),-u*.6);g.lineTo(u*(long+2.3),u*.7);g.quadraticCurveTo(u*(long+.7),u*.72,u*long,u*.46);g.closePath()});
    if(L.long)s(L.dark,()=>g.roundRect(u*(long-.14),-u*.38,u*.24,u*.84,u*.08));
    s(L.skin,()=>g.ellipse(u*.42,u*.06,u*.5,u*.42,0,0,7));for(const[y,l]of[[.24,.5],[.06,.62],[-.12,.68]])s(L.skin,()=>g.roundRect(-u*.32,u*(y-.1),u*l,u*.21,u*.1));
    g.restore()}
}
