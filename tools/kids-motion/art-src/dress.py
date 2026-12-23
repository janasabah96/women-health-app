# Paints Jana's dress on the three full-length pictures: src/jana*.webp -> site/img/jana*.webp
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math
K=3;INK=(58,36,26,255);SH=(124,88,150,255);CREAM=(251,241,228,255);BELT=(118,80,150,255)
P={'jana':dict(l=((108,436),(98,560),(90,716)),r=((299,430),(318,560),(346,712)),waist=578,hem=868,flare=(52,392),neck=(207,383,76,26),patch=(128,455,285,565)),
   'jana2':dict(l=((126,345),(122,480),(112,655)),r=((300,335),(312,480),(332,640)),waist=500,hem=800,flare=(74,378),neck=(215,322,60,24),patch=(150,360,290,440))}
P['jana3']=P['jana2']
def spline(p,n=24):
    p=[p[0]]+list(p)+[p[-1]];o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=[np.array(q,float) for q in p[i-1:i+3]];o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return o+[tuple(map(float,p[-2]))]
S=lambda pts:[(x*K,y*K) for x,y in pts]
for n,q in P.items():
    im=Image.open(f'src/{n}.webp').convert('RGBA');a=np.asarray(im).astype(float);Y,X=np.mgrid[0:1140,0:480];r,g,b,al=[a[...,i] for i in range(4)]
    # trousers become soft plum, shoes soft pink
    lum=a[...,:3].mean(-1);cut=q['waist']+30;leg=(Y>cut)&(b>=r-3)&(al>0)&~((r>105)&(b>g*1.15));leg&=~((r>95)&(b>g*1.12)&(Y<q['hem']-60));t=np.clip(lum/66,.35,1.12)[...,None];o=a.copy();o[leg,:3]=(np.array([97,80,124])*t)[leg]
    sh=(Y>1036)&~leg&(r>120);o[sh,:3]=np.clip(a[sh,:3]*np.array([.985,.84,.955]),0,255)
    base=Image.fromarray(o.astype('uint8'),'RGBA')
    wl=np.interp(q['waist'],[p[1] for p in q['l']],[p[0] for p in q['l']]);wr=np.interp(q['waist'],[p[1] for p in q['r']],[p[0] for p in q['r']]);w=q['waist'];h=q['hem'];fl,fr=q['flare'];m=(wl+wr)/2
    # cloth of the shirt itself, repeated
    x0,y0,x1,y1=q['patch'];pt=im.crop((x0,y0,x1,y1));med=np.median(np.asarray(pt)[...,:3].reshape(-1,3),0);pa=np.asarray(pt).astype(float);d=np.clip(pa[...,:3]-med,-7,7);pa[...,:3]=med+d;pt=Image.fromarray(pa.astype('uint8'),'RGBA');tw,th=pt.size;tile=Image.new('RGBA',(480,1140));fx=pt.transpose(0);fy=pt.transpose(1);fxy=fx.transpose(1)
    for i in range(480//tw+1):
        for j in range(1140//th+1):tile.paste([[pt,fx],[fy,fxy]][j%2][i%2],(i*tw,j*th))
    # skirt
    left=spline([(wl+3,w),(wl-10,w+70),(fl+12,(w+h)/2+40),(fl,h-8)]);right=spline([(wr-3,w),(wr+10,w+70),(fr-12,(w+h)/2+40),(fr,h-8)]);N=6;hem=[]
    for i in range(N*10+1):t=i/(N*10);hem.append((fl+(fr-fl)*t,h-8+16*math.sin(t*math.pi)+5*math.sin(t*N*2*math.pi)))
    poly=S(left+hem+right[::-1]);M=Image.new('L',(480*K,1140*K));ImageDraw.Draw(M).polygon(poly,fill=255)
    L=tile.resize((480*K,1140*K),Image.BICUBIC);dr=ImageDraw.Draw(L)
    for i in range(1,N):                                   # folds, wide at the hem
        t=i/N;x=fl+(fr-fl)*t;xt=wl+8+(wr-wl-16)*t;wd=9+3*(i%2);top=w+(70 if i%2 else 34);s=(top-w)/(h-w);xs=xt+(x-xt)*s;c=(x+xs)/2+(4 if t>.5 else -4);yb=h+8*math.sin(t*math.pi)
        dr.polygon(S(spline([(xs,top),(c-2,(top+h)/2),(x-wd,yb)])+[(x+wd*.4,yb)]+spline([(x+wd*.4,yb),(c+3,(top+h)/2),(xs+1,top)])),fill=SH)
        dr.line(S(spline([(xs,top),(c-2,(top+h)/2),(x-wd,yb)])),fill=(96,62,116,255),width=4,joint='curve')
    dr.polygon(S([(wl-20,w),(wr+20,w),(wr+20,w+16)]+[(wr-(wr-wl)*k/12,w+17+5*math.sin(k*2.1)) for k in range(13)]+[(wl-20,w+16)]),fill=SH)
    def flower(g,x,y,k,rot):
        for i in range(5):
            u=rot+i*math.tau/5;e=Image.new('RGBA',(40*K,40*K));ed=ImageDraw.Draw(e);ed.ellipse((16*K,(20-13*k)*K,24*K,(20-2*k)*K),fill=CREAM);e=e.rotate(math.degrees(u),Image.BICUBIC);g.alpha_composite(e,(int((x-20)*K),int((y-20)*K)))
        ImageDraw.Draw(g).ellipse(((x-3*k)*K,(y-3*k)*K,(x+3*k)*K,(y+3*k)*K),fill=(240,182,78,255))
    rows=5
    for j in range(rows):
        v=(j+.75)/rows;y=w+(h-w)*v;lx=wl+(fl-wl)*v**.9;rx=wr+(fr-wr)*v**.9;c=3+(j+1)//2
        for i in range(c):flower(L,lx+(rx-lx)*((i+.5+(.18 if j%2 else -.12))/c),y+((i*37+j*11)%9-4),.62+.1*((i+j)%2),i*1.3+j)
    dr=ImageDraw.Draw(L);dr.line(S([(x,y-13) for x,y in hem]),fill=CREAM,width=9,joint='curve')
    skirt=Image.new('RGBA',L.size);skirt.paste(L,(0,0),M);e=ImageDraw.Draw(skirt)
    for ln in(left,hem,right):e.line(S(ln),fill=INK,width=9,joint='curve')
    # bodice: small flowers, collar, belt
    top=Image.new('RGBA',L.size);bl=lambda y:np.interp(y,[p[1] for p in q['l']],[p[0] for p in q['l']]);br=lambda y:np.interp(y,[p[1] for p in q['r']],[p[0] for p in q['r']])
    cx,cy,rw,rh=q['neck'];y0=cy+rh
    for j,(u,v) in enumerate(((.2,.42),(.78,.36),(.5,.62),(.17,.82),(.83,.8))):y=y0+(w-y0)*v;flower(top,bl(y)+(br(y)-bl(y))*u,y,.6,j)
    e=ImageDraw.Draw(top)
    for s in(-1,1):
        inner=[(cx+s*rw*math.sin(t),cy+rh*math.cos(t)) for t in np.linspace(.03,1.42,20)];outer=[(cx+s*(rw+25)*math.sin(t)*(1-.0*t),cy+(rh+30)*math.cos(t)+2) for t in np.linspace(1.35,.2,22)];tipc=[(cx+s*13,cy+rh+25),(cx+s*5,cy+rh+14)]
        pp=S(inner+outer+tipc);e.polygon(pp,fill=CREAM);e.line(pp+[pp[0]],fill=INK,width=8,joint='curve')
    by=cy+rh+12
    for s in(-1,1):
        pp=S([(cx,by-3),(cx+s*9,by-10),(cx+s*21,by-10),(cx+s*23,by),(cx+s*20,by+10),(cx+s*9,by+7),(cx,by+3)]);e.polygon(pp,fill=BELT);e.line(pp+[pp[0]],fill=INK,width=7,joint='curve')
        pp=S([(cx+s*1,by+3),(cx+s*13,by+27),(cx+s*5,by+30),(cx-s*1,by+6)]);e.polygon(pp,fill=BELT);e.line(pp+[pp[0]],fill=INK,width=6,joint='curve')
    e.ellipse(((cx-5)*K,(by-6)*K,(cx+5)*K,(by+6)*K),fill=BELT,outline=INK,width=6)
    pp=S(spline([(wl-1,w-15),(m,w-8),(wr+1,w-16)])+spline([(wr+3,w+6),(m,w+15),(wl-2,w+7)]));e.polygon(pp,fill=BELT);e.line(pp+[pp[0]],fill=INK,width=8,joint='curve')
    D=lambda z:z.resize((480,1140),Image.LANCZOS)
    out=base.copy();A=np.asarray(out).copy();out.alpha_composite(D(skirt))
    # nothing of the old shirt hem may stick out below the belt
    out.alpha_composite(D(top))
    # the hanging arm and hand stay in front
    front=np.asarray(base).copy();lim=np.interp(Y[:,0],[p[1] for p in q['l']],[p[0] for p in q['l']]);hand=(X<lim[:,None]+1)|((Y>q['l'][2][1])&(X<lim[:,None]+4)&(r>150)&(r>b+40));hand&=(Y>q['l'][0][1])&(Y<q['l'][2][1]+92)&~leg
    front[~hand]=0;out.alpha_composite(Image.fromarray(front,'RGBA'));out.save(f'site/img/{n}.webp',quality=90,method=6)
v=Image.new('RGB',(1440,1140),'#cfe3ee')
for i,n in enumerate(P):z=Image.open(f'site/img/{n}.webp').convert('RGBA');v.paste(z,(i*480,0),z)
v.save('art/dress.png')
