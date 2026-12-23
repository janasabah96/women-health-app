# Grows the painted friends up: heads3.webp (Anas, Jana, two fighters) and the full-length pictures anas3 / jana3.
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
S=Image.open('site/img/heads.webp').convert('RGBA');Y,X=np.mgrid[0:640,0:640].astype(float)
def sample(p,sx,sy):
    p=p.copy();p[...,:3]*=p[...,3:]/255;x0=np.clip(np.floor(sx),0,638).astype(int);y0=np.clip(np.floor(sy),0,638).astype(int);fx=np.clip(sx-x0,0,1)[...,None];fy=np.clip(sy-y0,0,1)[...,None]
    r=(p[y0,x0]*(1-fx)+p[y0,x0+1]*fx)*(1-fy)+(p[y0+1,x0]*(1-fx)+p[y0+1,x0+1]*fx)*fy;a=np.maximum(r[...,3:],1)/255;r[...,:3]=np.clip(r[...,:3]/a,0,255);return r
def soft(m,b):return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(b))).astype(float)/255
def head(cell,eyes,mouth,chin,cx,beard=0,hair=None,band=None,eye=.8,lip=.84,long=1.17,slim=.93,frown=0,trim=None):
    c=S.crop((cell%4*320,cell//4*320,cell%4*320+320,cell//4*320+320)).resize((640,640),Image.LANCZOS);p=np.asarray(c).astype(float)
    # where every new point comes from: longer lower face, slimmer, smaller eyes and mouth
    ey=sum(e[1] for e in eyes)/2;up=(chin-ey)*(long-1);y=Y+up;sy=np.where(y>ey,ey+(y-ey)/long,y);k=slim+(1-slim)*np.clip((ey-60-y)/120,0,1);sx=cx+(X-cx)/k
    for (ax,ay),R,f in[(e,66,eye) for e in eyes]+[(mouth,74,lip)]:
        dx,dy=sx-ax,sy-ay;r=np.hypot(dx,dy*1.05)/R;q=1+(1/f-1)*np.clip(1-r**2.2,0,1)**.8;sx,sy=ax+dx*q,ay+dy*q
    if frown:                                             # inner ends of the eyebrows come down
        for i,(ax,ay) in enumerate(eyes):
            bx,by=ax,ay-52;d=1 if i==0 else -1;w=np.clip(1-np.hypot((sx-bx)/62,(sy-by)/34)**2,0,1);sy=sy-w*frown*(sx-bx)/50*d
    o=sample(p,sx,sy);r,g,b,a=[o[...,i] for i in range(4)];skin=(r>175)&(g>105)&(b>55)&(r-b>55)&(r-g<95)&(a>200)
    # calmer cheeks
    red=np.clip((r-g-62)/40,0,1)*skin*(sy<mouth[1]+20)*(np.abs(sx-mouth[0])>60);base=np.median(o[skin][:,:3],0)
    for i in range(3):o[...,i]+=(base[i]-o[...,i])*soft(red,6)*.55
    if beard:
        dx=np.abs(sx-mouth[0]);top=np.where(dx<52,mouth[1]+16,mouth[1]+14-(dx-52)*1.05);low=chin-5-(dx/52)**2*20;low=np.where(dx>62,chin+9,low);m=skin*np.clip((sy-top)/14,0,1)*(sy<low)*np.clip((102-dx)/8,0,1)
        st=skin*(np.abs(sx-mouth[0])<46)*(sy>mouth[1]-37)*(sy<mouth[1]-19);m=np.maximum(m,st*(1 if beard>.6 else .8));m=soft(m,3.2 if beard<.6 else 1.6)
        h=np.array(hair or(70,50,42));q=(m*beard)[...,None];o[...,:3]=o[...,:3]*(1-q)+h*q
        if beard>.6:
            n=np.sin(sx*.9+np.sin(sy*.12)*4)*.5+.5;o[...,:3]*=(1-.25*(m*n)[...,None])
    r,g,b=o[...,0],o[...,1],o[...,2]
    if band:
        t=np.clip((np.minimum(g,b)-r-14)/22,0,1)[...,None];l=(o[...,:3].mean(-1)/118)[...,None];o[...,:3]=o[...,:3]*(1-t)+np.array(band)*l*t
    if hair:
        l=o[...,:3].max(-1);t=(np.clip((112-l)/30,0,1)*(sy<ey-8))[...,None];o[...,:3]=o[...,:3]*(1-t)+(np.array(hair)*(l/62)[...,None])*t
    im=Image.fromarray(np.clip(o,0,255).astype('uint8'),'RGBA')
    d=ImageDraw.Draw(im);nx,ny=mouth[0]-2,ey+(mouth[1]-30-ey)*long-up;d.line([(nx+7,ny-34),(nx+11,ny-12),(nx+4,ny-5)],fill=(176,104,62,255),width=3,joint='curve')
    if trim:
        A=np.asarray(im).copy();Q=(Y>trim[2])&((X<trim[0])|(X>trim[1]));A[Q]=0;im=Image.fromarray(A,'RGBA')
    return im
H=[head(2,[(264,365),(386,353)],(333,447),500,325,beard=.34,trim=(301,367,488)),
   head(3,[(253,374),(372,346)],(328,443),497,315,eye=.86,long=1.12,slim=.94,trim=(150,420,560)),
   head(8,[(250,350),(390,350)],(319,436),495,320,beard=.93,hair=(38,32,34),band=(196,58,48),eye=.72,lip=.7,long=1.2,slim=.98,frown=13),
   head(10,[(262,352),(384,352)],(320,440),498,320,beard=.55,hair=(48,40,40),eye=.72,lip=.66,long=1.2,slim=.93,frown=13)]
o=Image.new('RGBA',(1280,320))
for i,h in enumerate(H):o.paste(h.resize((320,320),Image.LANCZOS),(i*320,0))
o.save('site/img/heads3.webp',quality=90,method=6)
# full length: the body of the 8 to 12 picture with the new head, smaller next to it
for n,i,cx,chin,cut,col in(('anas',0,262,262,286,330),('jana',1,214,284,309,345)):
    p=np.asarray(Image.open(f'site/img/{n}2.webp').convert('RGBA')).copy();yy,xx=np.mgrid[0:1140,0:480];r,g,b=[p[...,q].astype(int) for q in range(3)]
    # above the collar only the shirt (and its ink line) and the raised arm stay
    shirt=((r>200)&(g>85)&(g<135)&(b<75)) if n=='anas' else ((b>g*1.18)&(r>95)&(b>125));shirt&=(yy>=cut-4)&(abs(xx-cx)<190)&(p[...,3]>200)
    big=np.asarray(Image.fromarray((shirt*255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(11)))>0
    arm=(xx<112)&(yy>300) if n=='anas' else (xx>322)&(yy>335);p[(yy<col)&~big&~arm]=0
    W=402*.76;h=H[i].resize((round(W),round(W)),Image.LANCZOS);o=Image.new('RGBA',(480,1140));d=ImageDraw.Draw(o)
    hx={'anas':.505,'jana':.505}[n];at=(round(cx-W*hx),round(chin-W*250/320))
    k=(243,177,113,255);nw=25;d.polygon([(cx-nw,chin-6),(cx+nw,chin-6),(cx+nw,cut-4),(cx+nw+40,cut+14),(cx+nw+40,col+4),(cx-nw-40,col+4),(cx-nw-40,cut+14),(cx-nw,cut-4)],fill=k)
    L=Image.new('RGBA',(1920,4560));e=ImageDraw.Draw(L)
    for q in(-1,1):e.line([(4*x,4*y) for x,y in((cx+q*(nw-1),chin+7),(cx+q*nw,cut-9),(cx+q*(nw+5),cut-1),(cx+q*(nw+16),cut+5),(cx+q*(nw+28),cut+9))],fill=(58,36,26,255),width=8,joint='curve')
    o.alpha_composite(L.resize((480,1140),Image.LANCZOS))
    ha=np.asarray(h).copy();ha[round(W*250/320)+26:]=0;h=Image.fromarray(ha,'RGBA');o.alpha_composite(h,at);t=Image.new('RGBA',o.size);t.paste(o);B=Image.fromarray(p,'RGBA');m=np.asarray(t).copy();m[col+2:]=0;q=Image.fromarray(m,'RGBA');q.alpha_composite(B);q.save(f'site/img/{n}3.webp',quality=90,method=6)
    Image.open(f'site/img/{n}2-arm.webp').save(f'site/img/{n}3-arm.webp',quality=90,method=6)
v=Image.new('RGB',(1600,1540),'#7fb6d6')
for i,h in enumerate(H):q=h.resize((400,400),Image.LANCZOS);v.paste(q,(i*400,0),q)
for i,n in enumerate(('anas','jana')):
    for e in('','-arm'):q=Image.open(f'site/img/{n}3{e}.webp').convert('RGBA');v.paste(q,(i*500,400),q)
    q=Image.open(f'site/img/{n}3.webp').convert('RGBA').crop((40,40,440,440));v.paste(q,(1100,400+i*420),q)
v.save('art/grow.png')
