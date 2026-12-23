# Repaints the necks of the two grown-up pictures, which were cut and patched before.
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,math
from scipy.ndimage import label
K=4;INK=(58,36,26);SK=(240,177,113);SHA=(198,128,78)
D={'jana3':dict(src='src/jana3_raw.webp',out='src/jana3.webp',jaw=[(176,276),(190,278),(205,279.5),(224,281.5),(236,273),(247,262)],L=[(204,268),(204,288),(200,299),(186,308),(160,317)],R=[(240,262),(240,288),(243,298),(250,306),(261,316)],x=(162,262),bot=350,chin=(222,284),head=(1.2,11,(222,281),(219,291))),
   'anas3':dict(src='src/anas3.webp',out='site/img/anas3.webp',jaw=[(228,250),(236,254.5),(250,259),(267,261.5),(280,256),(290,247)],L=[(243,246),(243,274),(239,283),(230,289),(218,292)],R=[(285,244),(285,274),(290,283),(302,291),(319,302)],x=(217,330),bot=330,chin=(264,264),head=(1.17,6,(267,261),(264,270)))}
def smooth(p,n=14):
    p=[p[0]]+p+[p[-1]];o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=[np.array(q,float) for q in p[i-1:i+3]];o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return o+[p[-2]]
for n,q in D.items():
    im=Image.open(q['src']).convert('RGBA');W,H=im.size;a=np.asarray(im).copy();Y,X=np.mgrid[0:H,0:W];r,g,b=[a[...,i].astype(int) for i in range(3)]
    jy=np.interp(np.arange(W),[p[0] for p in q['jaw']],[p[1] for p in q['jaw']])[None];z=(X>=q['x'][0])&(X<q['x'][1])&(Y>jy+1-3*(X<q['L'][0][0]+2))&(Y<q['bot'])
    skin=(r>150)&(g>138)&(b>80)&(r>b+45)&(g<215);l,rr=smooth(q['L']),smooth(q['R']);side=np.zeros((H,W),bool)
    for p in(l,rr):
        m=Image.new('L',(W,H));ImageDraw.Draw(m).line(p,fill=255,width=17);side|=np.asarray(m)>0
    kill=z&(skin|((X>q['L'][0][0]-9)&(X<q['R'][0][0]+(4 if n=='jana3' else 9))&(Y<q['L'][2][1]+6))|(side&(Y<np.interp(X,[p[0] for p in q['L'][::-1]]+[p[0] for p in q['R']],[p[1] for p in q['L'][::-1]]+[p[1] for p in q['R']])+3)))
    if n=='jana3':kill|=z&(X>236)&(X<257)&(Y<np.interp(X,[236,257],[318,312]))
    a[kill,3]=0;lb,_=label(a[...,3]>40);c=np.bincount(lb.ravel());a[(c[lb]<90)&(lb>0),3]=0;
    # the head on its own: a little bigger, upright, and in the middle of the neck
    lb,_=label(a[...,3]>40);c=np.bincount(lb.ravel());c[0]=0;ys=[np.where((lb==i).any(1))[0][0] if c[i]>4000 else 9999 for i in range(len(c))];hd=lb==int(np.argmin(ys));hm=np.asarray(Image.fromarray((hd*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0;hh=a.copy();hh[~hm,3]=0;a[hd,3]=0
    k,ang,(px,py),(tx,ty)=q['head'];head=Image.fromarray(hh,'RGBA').resize((W*3,H*3),Image.LANCZOS);t=math.radians(ang);co,si=math.cos(t)/k,math.sin(t)/k;head=head.transform((W*3,H*3),Image.AFFINE,(co,si,3*(px-tx*co-ty*si),-si,co,3*(py+tx*si-ty*co)),Image.BICUBIC).resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
    top=Image.fromarray(a,'RGBA');S=lambda p:[(x*K,y*K) for x,y in p]
    m=Image.new('L',(W*K,H*K));ImageDraw.Draw(m).polygon(S(l+[(q['x'][0]+18,q['bot']),(q['x'][1]-18,q['bot'])]+rr[::-1]),fill=255)
    # nothing of the skin may show outside the shirt
    neck=Image.new('RGBA',m.size,SK+(0,));neck.putalpha(m);s=Image.new('L',m.size);cx,cy=q['chin'];ImageDraw.Draw(s).ellipse(((cx-31)*K,(cy-26)*K,(cx+29)*K,(cy+19)*K),fill=255);s=ImageChops.multiply(s.filter(ImageFilter.GaussianBlur(3)),m);sh=Image.new('RGBA',m.size,SHA+(0,));sh.putalpha(s);neck.alpha_composite(sh)
    d=ImageDraw.Draw(neck)
    for p in(l,rr):d.line(S(p),fill=INK+(255,),width=8,joint='curve')
    neck=neck.resize((W,H),Image.LANCZOS)
    if n=='anas3':                                        # the step in the shoulder line
        e=Image.new('RGBA',(W*K,H*K));d=ImageDraw.Draw(e);d.polygon(S([(137,324),(147,313.5),(153,308),(156,322),(140,332)]),fill=(228,116,44,255));d.line(S(smooth([(136,324),(146,314),(153,308)])),fill=INK+(255,),width=8,joint='curve');top.alpha_composite(e.resize((W,H),Image.LANCZOS))
    neck.alpha_composite(top);neck.alpha_composite(head);neck.save(q['out'],quality=94,method=6)
