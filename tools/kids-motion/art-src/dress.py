# Paints Jana's outfit on the full-length pictures: src/jana*.webp -> site/img/jana*.webp
# One soft dress in lilac that turns to pink at the hem: full sleeves, a gathered waist, a light skirt in three tiers, white trainers.
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,math,random
K=3;W,H=480,1140;INK=(74,48,44)
LAV=(188,160,217);LIT=(209,186,232);SHD=(157,127,192);DEEP=(131,100,168);SASH=(122,86,160);SASHD=(96,64,134);CREAM=(205,184,236);CSH=(170,144,212);PINK=(240,170,176);GOLD=(243,190,92);STOCK=(247,236,228);STSH=(219,201,204);SHOE=(134,98,158);SHOED=(104,72,128)
P={'jana':dict(l=((108,436),(98,560),(90,716)),r=((299,430),(318,560),(346,712)),arm=478,waist=566,half=74,hem=898,flare=(30,388),cx=207,neck=(383,70,26),sh=404,strap=62,feet=(118,298),foot=1062,wing=1,tier=1),
 'jana2':dict(l=((126,345),(122,480),(112,655)),r=((300,335),(312,480),(332,640)),arm=392,waist=486,half=62,hem=868,flare=(52,384),cx=215,neck=(322,58,24),sh=338,strap=54,feet=(134,302),foot=1066,wing=1,tier=1),
 'jana3':dict(l=((126,345),(122,480),(112,655)),r=((300,335),(312,480),(332,640)),arm=392,waist=478,half=57,hem=948,flare=(62,374),cx=215,neck=(322,56,24),sh=338,strap=52,feet=(134,302),foot=1066,wing=0,tier=0)}
def spline(p,n=20):
    p=[p[0]]+list(p)+[p[-1]];o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=[np.array(q,float) for q in p[i-1:i+3]];o.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    return o+[tuple(map(float,p[-2]))]
S=lambda pts:[(x*K,y*K) for x,y in pts]
def mask(poly,blur=0):
    m=Image.new('L',(W*K,H*K));ImageDraw.Draw(m).polygon(S(poly),fill=255);return m.filter(ImageFilter.GaussianBlur(blur*K)) if blur else m
rng=np.random.default_rng(4);noise=Image.fromarray((rng.normal(128,40,(H//3,W//3))).clip(0,255).astype('uint8')).resize((W*K,H*K),Image.BICUBIC).filter(ImageFilter.GaussianBlur(5))
class Paper:
    def __init__(s):s.im=Image.new('RGBA',(W*K,H*K))
    def fill(s,poly,col,clip=None,blur=0,alpha=1):
        m=mask(poly,blur)
        if clip is not None:m=ImageChops.multiply(m,clip)
        if alpha<1:m=m.point(lambda v:int(v*alpha))
        l=Image.new('RGBA',s.im.size,col+(0,));l.putalpha(m);s.im.alpha_composite(l);return m
    def line(s,pts,w=3,col=INK,taper=False,alpha=255):
        q=S(pts);l=Image.new('RGBA',s.im.size,col+(0,));d=ImageDraw.Draw(l);n=len(q)
        for i in range(n-1):
            k=w*K*((.25+.75*math.sin(math.pi*min(1,(i+1)/n*1.0))) if taper else 1);d.line([q[i],q[i+1]],fill=col+(alpha,),width=max(1,round(k)))
            r=k/2;d.ellipse((q[i][0]-r,q[i][1]-r,q[i][0]+r,q[i][1]+r),fill=col+(alpha,))
        s.im.alpha_composite(l)
    def flower(s,x,y,k,rot,col=CREAM):
        d=ImageDraw.Draw(s.im)
        for i in range(5):
            u=rot+i*math.tau/5;a,b=x+math.cos(u)*3.4*k,y+math.sin(u)*3.4*k;d.ellipse(((a-2.9*k)*K,(b-2.9*k)*K,(a+2.9*k)*K,(b+2.9*k)*K),fill=col+(255,))
        d.ellipse(((x-1.9*k)*K,(y-1.9*k)*K,(x+1.9*k)*K,(y+1.9*k)*K),fill=GOLD+(255,))
def bow(p,x,y,k,rot=0,tails=1):
    c,s=math.cos(rot),math.sin(rot);R=lambda pts:[(x+(a*c-b*s)*k,y+(a*s+b*c)*k) for a,b in pts]
    if tails:
        for d,L in((-1,62),(1,54)):
            t=spline([(d*2,2),(d*9,L*.45),(d*13,L)])+[(d*20,L-7)]+[(d*27,L-3)]+spline([(d*27,L-3),(d*18,L*.4),(d*5,1)]);m=p.fill(R(t),SASH);p.fill(R([(d*3,4),(d*12,L*.5),(d*17,L),(d*21,L),(d*13,L*.4)]),SASHD,m);p.line(R(t+[t[0]]),1.7)
    for d in(-1,1):
        t=spline([(0,-4),(d*14,-17),(d*33,-19),(d*39,-4),(d*33,13),(d*15,10),(0,4)]);m=p.fill(R(t),SASH);p.fill(R([(0,-3),(d*20,-3),(d*32,9),(d*16,11),(0,5)]),SASHD,m,1);p.fill(R([(d*18,-14),(d*32,-15),(d*35,-8),(d*22,-9)]),(152,116,190),m,1);p.line(R(t),1.9);p.line(R(spline([(d*4,0),(d*13,-3),(d*20,-7)])),1.3)
    t=[(8*math.cos(a),8.5*math.sin(a)) for a in np.linspace(0,math.tau,30)];p.fill(R(t),SASH);p.line(R(t),1.8)
def scallop(pts,n,d):                                       # a wavy edge along a curve
    o=[];m=len(pts)-1
    for i in range(n*14+1):
        t=i/(n*14)*m;j=min(int(t),m-1);f=t-j;x=pts[j][0]+(pts[j+1][0]-pts[j][0])*f;y=pts[j][1]+(pts[j+1][1]-pts[j][1])*f;o.append((x,y+d*abs(math.sin(i/14*math.pi))))
    return o
def cream(a,where):                                         # keep the painted folds, change the cloth
    l=a[...,:3].mean(-1);base=np.median(l[where&(l>100)]);t=np.clip((l/base-.62)/.36,0,1)[...,None];c=np.array(CSH)*(1-t)+np.array(CREAM)*t;ink=np.clip((l/base-.42)/.16,0,1)[...,None];c=c*ink+np.array(INK)*(1-ink);o=a.copy();o[where,:3]=c[where];return o
for n,q in P.items():
    im=Image.open(f'src/{n}.webp').convert('RGBA');a=np.asarray(im).astype(float);Y,X=np.mgrid[0:H,0:W];r,g,b,al=[a[...,i] for i in range(4)]
    cx=q['cx'];ny,rw,rh=q['neck'];wy=q['waist'];hf=q['half'];hem=q['hem'];fl,fr=q['flare'];ay=q['arm']
    edge=lambda s,y:np.interp(y,[p[1] for p in q[s]],[p[0] for p in q[s]])
    cloth=(al>0)&(Y>ny-22)&(b>g*1.1)&(b>r*.93)&(Y<q['l'][2][1]+20)
    grown=np.asarray(Image.fromarray((cloth*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0;cloth|=grown&(al>0)&(a[...,:3].mean(-1)<120)&(Y>ny+6)
    if n=='jana':al[575:,330:]=0;a[575:,330:,3]=0
    o=cream(a,cloth);L=edge('l',Y[:,0])[:,None];R=edge('r',Y[:,0])[:,None]
    skin=(r>150)&(r>b+40)
    left=(X<L+1)|((Y>q['l'][2][1]-6)&(X<L+6)&skin);left&=(Y<q['l'][2][1]+96)&~((Y>q['l'][2][1]+6)&(b>r));right=(X>R-1)&(Y<q['r'][1][1]+40)
    left&=~((Y>q['l'][2][1]-22)&~skin&(X>L-5));keep=(Y<ay)|left|right;o[~keep,3]=0;base=Image.fromarray(o.astype('uint8'),'RGBA').resize((W*K,H*K),Image.LANCZOS)
    ha=Image.fromarray((o[...,3]>128).astype('uint8')*255).resize((W*K,H*K),Image.LANCZOS).filter(ImageFilter.GaussianBlur(4)).point(lambda v:255 if v>128 else 0);inn_=ha.filter(ImageFilter.GaussianBlur(5)).point(lambda v:255 if v>205 else 0)
    zone=Image.fromarray(((cloth&keep)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).resize((W*K,H*K));zone=np.asarray(zone).copy();zone[:(ny-4)*K]=0
    hr=np.asarray(base).copy();Z=zone>128;ring=Z&(np.asarray(ha)>0)&(np.asarray(inn_)==0);hr[Z,3]=np.asarray(ha)[Z];hr[ring,:3]=INK;base=Image.fromarray(hr,'RGBA')
    p=Paper()
    # legs and trainers
    fy=q['foot'];kid=n=='jana';WHITE=(253,250,247);WSH=(222,214,226);LEG=(238,228,246);LEGS=(212,196,228);INKV=(92,62,118)
    TOP=np.array((205,184,236));MID=np.array((221,190,232));LOW=np.array((246,203,219));mixc=lambda v:tuple(int(z) for z in (TOP+(MID-TOP)*min(1,v*2) if v<.5 else MID+(LOW-MID)*(v*2-1)));dark=lambda c,k=.84:(int(c[0]*k),int(c[1]*(k-.03)),int(c[2]*min(1,k+.05)))
    for d,x in((-1,q['feet'][0]),(1,q['feet'][1])):
        top=cx+d*(40 if kid else 34);w1,w2=(27,19) if kid else (22,15);t0=hem-60;ax=x-d*(16 if kid else 14)
        sh=spline([(top-w1,t0),(top-w1*.98+(ax-top)*.4,(t0+fy)/2),(ax-w2,fy-26),(ax-w2,fy)])+spline([(ax+w2,fy),(ax+w2,fy-26),(top+w1*.98+(ax-top)*.4,(t0+fy)/2),(top+w1,t0)]);m=p.fill(sh,LEG);p.fill([(top-60,t0),(top+60,t0),(top+60,hem+30),(top-60,hem+22)],LEGS,m,4);p.fill(spline([(top+w1*.35,t0),(ax+w2*.45,(t0+fy)/2),(ax+w2*.3,fy)])+[(ax+60,fy),(top+60,t0)],LEGS,m,2,.75);p.line(sh[:len(sh)//2],2.5);p.line(sh[len(sh)//2:],2.5)
        F=lambda pts:[(ax+d*u*(1.05 if kid else .97),fy+v) for u,v in pts]       # trainers
        s=spline([(-24,-14),(-33,10),(-32,36),(-6,42),(28,42),(56,38),(59,22),(46,8),(28,-4),(19,-15)])+spline([(19,-15),(-2,-20),(-24,-14)]);m=p.fill(F(s),WHITE);p.fill(F([(-40,20),(0,30),(64,20),(64,60),(-40,60)]),WSH,m,3);p.fill(F(spline([(-26,-16),(-36,8),(-34,30),(-17,31),(-13,6),(-15,-16)])),(205,184,236),m);p.line(F(spline([(-15,-17),(-12,4),(-16,31)])),1.6)
        p.fill(F(spline([(-22,-15),(-2,-20),(18,-15)])+spline([(17,-9),(-2,-13),(-22,-8)])),(246,203,219),m);p.line(F(spline([(17,-9),(-2,-13),(-22,-8)])),1.5)
        for k in range(3):p.line(F(spline([(10+k*8,-4+k*6),(19+k*8,-5+k*6),(28+k*7,1+k*6)])),2.1)
        p.line(F(spline([(35,30),(43,22),(57,21)])),1.6)
        so=spline([(-34,31),(-4,38),(28,38),(60,30)])+spline([(61,41),(30,51),(-6,51),(-35,43)]);p.fill(F(so),WHITE);p.fill(F([(-40,44),(0,47),(64,42),(64,56),(-40,56)]),WSH,mask(F(so)),1);p.line(F(so+[so[0]]),2);p.line(F(s+[s[0]]),2.5)
    # three light tiers, drawn from the lowest up; every tier falls over the next
    wl=lambda v:cx-hf+((fl)-(cx-hf))*v**.62;wr=lambda v:cx+hf+((fr)-(cx+hf))*v**.62;yy=lambda v:wy+(hem-wy)*v;rnd=random.Random(5+len(n)+int(n[-1]) if n[-1].isdigit() else 5)
    tiers=[(.60,1.0),(.29,.68),(0,.36)]
    for ti,(v0,v1) in enumerate(tiers):
        a0,b0,a1,b1=wl(v0)+(9 if v0 else 0),wr(v0)-(9 if v0 else 0),wl(v1)-3,wr(v1)+3;y0,y1=yy(v0),yy(v1);N=[6,5,4][ti];ph=[.4,2.1,3.6][ti];bow_=12*(b1-a1)/330
        edgeh=[(a1+(b1-a1)*t,y1-bow_*(1-math.sin(t*math.pi))+(6.2 if ti<2 else 5)*math.sin(t*N*math.tau+ph)) for t in np.linspace(0,1,N*18+1)]
        A=spline([(a0,y0),((a0*1.25+a1*.75)/2,(y0*1.15+y1*.85)/2),edgeh[0]]);B=spline([(b0,y0),((b0*1.25+b1*.75)/2,(y0*1.15+y1*.85)/2),edgeh[-1]]);poly=A+edgeh+B[::-1]
        if ti:p.fill([(x,y+13) for x,y in poly],dark(mixc(v1+.08),.80),M0,6,.75)
        M0=p.fill(poly,mixc((v0+v1)/2)) if 1 else None
        for s_ in range(6):u=s_/5;p.fill([(0,y0+(y1-y0)*u),(480,y0+(y1-y0)*u),(480,y1+30),(0,y1+30)],mixc(min(1,v0+(v1-v0)*u+.04)),M0,7,.55)
        at=lambda t,v,o=0:(a0+(b0-a0)*t+((a1+(b1-a1)*t)-(a0+(b0-a0)*t))*v+o,y0+(y1-y0+4)*v)
        c1,c2=dark(mixc((v0+v1)/2),.86),tuple(min(255,int(z*1.075)) for z in mixc((v0+v1)/2))
        for i in range(N):                                # soft folds start where the hem dips
            t=((i+.75)-ph/math.tau)/N%1
            if not .06<t<.95:continue
            w=.052/ (N/5);v2=.12+.3*rnd.random();L=spline([at(t-.004,v2),at(t-w*.35,.6),at(t-w,1.05)]);R_=spline([at(t+w*.7,1.05),at(t+w*.2,.6),at(t+.004,v2)]);p.fill(L+R_,c1,M0,2.2,.85);p.fill(spline([at(t+w*1.2,1.04),at(t+w*.8,.6),at(t+.02,v2)])+spline([at(t+.03,v2),at(t+w*1.5,.6),at(t+w*2.4,1.04)]),c2,M0,4,.9);p.line(spline([at(t,max(v2,.45)),at(t-w*.3,.75),at(t-w*.5,.9)]),1.5,INKV,True,190)
        p.fill([(b1-26,y0),(b1+30,y0),(b1+30,y1+20),(b1-44,y1+20)],c1,M0,9,.8)
        for i in range([26,20,15][ti]):                   # tiny gathers under the seam
            t=(i+.5+.3*rnd.random())/[26,20,15][ti];p.line([at(t,0),at(t+(t-.5)*.01,.08+.13*rnd.random())],1.2,INKV,True,150)
        for ln in(A,edgeh,B):p.line(ln,2.5)
        p.line([(x,y-6) for x,y in edgeh],1.2,(255,244,250),False,170)
        if ti<2:                                          # a few small sparkles
            for i in range([22,12][ti]):
                x,y=at(.05+.9*rnd.random(),.42+.45*rnd.random());r_=1.1+1.5*rnd.random();q4=[(x,y-r_*2),(x+r_*.5,y-r_*.5),(x+r_*2,y),(x+r_*.5,y+r_*.5),(x,y+r_*2),(x-r_*.5,y+r_*.5),(x-r_*2,y),(x-r_*.5,y-r_*.5)];p.fill(q4,(255,250,253),M0,0,.95)
    # the top: smooth over the shoulders, softly gathered to the waist
    al_,ar_=edge('l',ay),edge('r',ay);T=Paper();sl=spline([(al_+1,ay-4),(cx-hf-8,(ay+wy)/2),(cx-hf,wy+3)]);sr=spline([(ar_-1,ay-4),(cx+hf+8,(ay+wy)/2),(cx+hf,wy+3)])
    up=ny+rh+14;pt=sl+sr[::-1]+[(ar_-4,up),(al_+4,up)];m=T.fill(sl+sr[::-1],CREAM);gr=np.clip((np.arange(H*K)/K-ay-2)/46,0,1)[:,None]*255;m=ImageChops.multiply(m,Image.fromarray(np.broadcast_to(gr,(H*K,W*K)).astype('uint8')))
    base_=Paper();BD=pt
    T.fill([(cx+hf*.5,ay-30),(ar_+30,ay-30),(ar_+30,wy+10),(cx+hf*.36,wy+10)],CSH,m,7,.6);T.fill([(cx-hf+6,ay),(cx-12,ay),(cx-16,wy),(cx-hf+12,wy)],(222,206,246),m,8,.8)
    for i in range(9):t=(i+.5)/9;x=cx-hf+2*hf*t;T.line(spline([(x,wy-4),(x+(t-.5)*7,wy-20),(x+(t-.5)*16,wy-(34+18*rnd.random()))]),1.4,INKV,True,190)
    for ln in(sl,sr):T.line(ln,2.5)
    C=Paper();B=Paper()
    # a narrow satin waist, a shade deeper, with no bow
    sa=spline([(cx-hf-1,wy-6),(cx,wy-1),(cx+hf+1,wy-6)])+spline([(cx+hf+2,wy+8),(cx,wy+13),(cx-hf-2,wy+8)]);m=B.fill(sa,(168,138,212));B.fill(spline([(cx-hf,wy-2),(cx-hf*.3,wy+2),(cx,wy+2)])+spline([(cx,wy+5),(cx-hf*.3,wy+5),(cx-hf,wy+1)]),(196,170,232),m,1);B.line(sa+[sa[0]],2)
    out=Image.new('RGBA',(W*K,H*K));ba=np.asarray(base).copy();YY,XX=np.mgrid[0:H*K,0:W*K];arm=np.asarray(Image.fromarray(((left|right)*255).astype('uint8')).resize((W*K,H*K),Image.LANCZOS));fr_=ba.copy();fr_[...,3]=np.minimum(fr_[...,3],arm);fr_[YY[:,0]<(ay+4)*K]=0
    nk=skin&(Y<ny+rh+4)&(Y>ny-60)&(abs(X-cx)<rw+8);nb=ba.copy();nb[...,3]=np.minimum(nb[...,3],np.asarray(Image.fromarray((nk*255).astype('uint8')).resize((W*K,H*K),Image.LANCZOS)));nb=Image.fromarray(nb,'RGBA')
    for z in(p.im,base,T.im,nb,C.im,B.im):out.alpha_composite(z)
    out.alpha_composite(Image.fromarray(fr_,'RGBA'))
    e=Paper()                                               # the inside line of both sleeves, now that the body is slimmer
    e.line([(edge('l',y),y) for y in np.linspace(ay-10,q['l'][2][1]-30,30)],2.4);e.line([(edge('r',y),y) for y in np.linspace(ay-10,q['r'][1][1]-(18 if n=='jana' else 2),20)],2.4);out.alpha_composite(e.im)
    # paper grain, as on the rest of the picture
    A=np.asarray(out).astype(float);A[...,:3]*=(1+(np.asarray(noise).astype(float)-128)[...,None]/128*.05)*np.array([1,1,1]);out=Image.fromarray(A.clip(0,255).astype('uint8'),'RGBA').resize((W,H),Image.LANCZOS)
    # face, hair and hands stay exactly as they were
    out.save(f'site/img/{n}.webp',quality=92,method=6)
    s=Image.open(f'src/{n}-arm.webp' if __import__('os').path.exists(f'src/{n}-arm.webp') else f'site/img/{n}-arm.webp').convert('RGBA');print(n,s.size)
v=Image.new('RGB',(1500,1160),'#cfe3ee')
for i,n in enumerate(P):
    z=Image.open(f'site/img/{n}.webp').convert('RGBA');v.paste(z,(i*500,10),z)
    z=Image.open(f'site/img/{n}-arm.webp').convert('RGBA');z.thumbnail((110,110));v.paste(z,(i*500+370,10),z)
v.save('art/dress.png')

v.crop((0,340,480,860)).resize((960,1040)).save('art/dz.png')
