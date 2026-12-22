export const COLORS=[['أحمر','#f5333f'],['برتقالي','#ff8a1f'],['أصفر','#ffcb05'],['أخضر','#18a957'],['أزرق','#1f7aff'],['بنفسجي','#8b3dff'],['وردي','#ff4fa3'],['قوس قزح','rainbow']];
export const MODES=[['free','حر'],['butterfly','فراشة'],['flower','وردة']];

export class PaintGame{
  constructor(){this.color='rainbow';this.mode='butterfly';this.c=document.createElement('canvas');this.pens=[{},{}];this.hue=0;this.ink=0}
  size(W,H){
    if(this.c.width==W&&this.c.height==H)return;
    const old=this.c,n=document.createElement('canvas');n.width=W;n.height=H;const g=n.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);
    if(old.width&&this.ink){const s=Math.min(W/old.width,H/old.height);g.drawImage(old,(W-old.width*s)/2,(H-old.height*s)/2,old.width*s,old.height*s)}
    this.c=n;this.pens=[{},{}]}
  clear(){const g=this.c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,this.c.width,this.c.height);this.ink=0;this.pens=[{},{}]}
  get css(){return this.color=='rainbow'?`hsl(${this.hue|0} 95% 55%)`:this.color}
  // Hand i is at x,y in canvas pixels; down = painting.
  move(i,x,y,down,dt){
    const p=this.pens[i],W=this.c.width,H=this.c.height,S=Math.min(W,H);
    if(!down){this.pens[i]={};return}
    if(p.x===undefined){this.pens[i]={x,y,mx:x,my:y,w:S*.03};return}
    const d=Math.hypot(x-p.x,y-p.y);if(d<S*.004)return;
    if(d>S*.6){this.pens[i]={};return}                      // tracking jumped: lift the pen
    this.hue=(this.hue+d/S*220)%360;this.ink+=d/S;
    const speed=d/S/Math.max(dt,.008),want=S*Math.max(.014,.045-speed*.012),w=p.w+(want-p.w)*.3,mx=(p.x+x)/2,my=(p.y+y)/2,g=this.c.getContext('2d');
    g.lineCap='round';g.lineWidth=w;g.strokeStyle=g.fillStyle=this.css;
    const drop=Math.random()<.07&&speed>1?[x+(Math.random()-.5)*S*.12,y+(Math.random()-.5)*S*.12,S*(.004+Math.random()*.01)]:null;
    const stamp=()=>{g.beginPath();g.moveTo(p.mx,p.my);g.quadraticCurveTo(p.x,p.y,mx,my);g.stroke();if(drop){g.beginPath();g.arc(...drop,0,7);g.fill()}};
    const n=this.mode=='flower'?6:1,flips=this.mode=='free'?1:2;
    for(let k=0;k<n;k++)for(let f=0;f<flips;f++){g.save();g.translate(W/2,H/2);g.rotate(k*Math.PI*2/n);if(f)g.scale(-1,1);g.translate(-W/2,-H/2);stamp();g.restore()}
    this.pens[i]={x,y,mx,my,w}}
  draw(g,W,H){
    g.drawImage(this.c,0,0,W,H);
    if(this.mode=='butterfly'&&!this.ink){g.strokeStyle='#1d2a3a22';g.lineWidth=2;g.setLineDash([10,14]);g.beginPath();g.moveTo(W/2,H*.25);g.lineTo(W/2,H);g.stroke();g.setLineDash([])}}
}
