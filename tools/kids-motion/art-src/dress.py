# Paints Jana's outfit on the full-length pictures: src/jana*.webp -> site/img/jana*.webp
# Cream blouse with full sleeves, a lavender pinafore with a gathered skirt, a sash with a bow, light stockings, strap shoes.
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,math,random
K=3;W,H=480,1140;INK=(74,48,44)
LAV=(188,160,217);LIT=(209,186,232);SHD=(157,127,192);DEEP=(131,100,168);SASH=(122,86,160);SASHD=(96,64,134);CREAM=(252,243,230);CSH=(222,205,206);PINK=(240,170,176);GOLD=(243,190,92);STOCK=(247,236,228);STSH=(219,201,204);SHOE=(134,98,158);SHOED=(104,72,128)
P={'jana':dict(l=((108,436),(98,560),(90,716)),r=((299,430),(318,560),(346,712)),arm=478,waist=566,half=74,hem=892,flare=(34,384),cx=207,neck=(383,70,26),sh=404,strap=62,feet=(118,298),foot=1062,wing=1,tier=1),
 'jana2':dict(l=((126,345),(122,480),(112,655)),r=((300,335),(312,480),(332,640)),arm=392,waist=486,half=62,hem=846,flare=(62,376),cx=215,neck=(322,58,24),sh=338,strap=54,feet=(134,302),foot=1066,wing=1,tier=1),
 'jana3':dict(l=((126,345),(122,480),(112,655)),r=((300,335),(312,480),(332,640)),arm=392,waist=478,half=57,hem=906,flare=(66,370),cx=215,neck=(322,56,24),sh=338,strap=52,feet=(134,302),foot=1066,wing=0,tier=0)}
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
    # legs and strap shoes
    fy=q['foot']
    for d,x in((-1,q['feet'][0]),(1,q['feet'][1])):
        top=cx+d*(40 if n=='jana' else 36);w1,w2=(27,19) if n=='jana' else (23,15);t0=hem-30;ax=x-d*(16 if n=='jana' else 14)
        sh=spline([(top-w1,t0),(top-w1*.98+(ax-top)*.4,(t0+fy)/2),(ax-w2,fy-26),(ax-w2,fy)])+spline([(ax+w2,fy),(ax+w2,fy-26),(top+w1*.98+(ax-top)*.4,(t0+fy)/2),(top+w1,t0)]);m=p.fill(sh,STOCK);p.fill([(top-60,t0),(top+60,t0),(top+60,hem+26),(top-60,hem+20)],STSH,m,3);p.fill(spline([(top+w1*.35,t0),(ax+w2*.45,(t0+fy)/2),(ax+w2*.3,fy)])+[(ax+60,fy),(top+60,t0)],STSH,m,2,.75);p.line(sh[:len(sh)//2],2.6);p.line(sh[len(sh)//2:],2.6)
        F=lambda pts:[(ax+d*u*(1 if n=='jana' else .92),fy+v) for u,v in pts]
        p.fill(F([(-22,-12),(16,-12),(18,12),(-22,14)]),STOCK)
        s=spline([(-24,-10),(-31,14),(-29,38),(-6,46),(28,46),(53,42),(55,24),(42,8),(24,-3),(15,-8)])+spline([(15,-8),(4,8),(-10,8),(-24,-10)]);m=p.fill(F(s),SHOE);p.fill(F([(-40,26),(10,34),(60,26),(60,60),(-40,60)]),SHOED,m,2);p.fill(F(spline([(26,8),(38,12),(46,22),(38,20),(27,13)])),(172,138,196),m,1.5)
        so=spline([(-30,34),(-4,42),(28,42),(55,34)])+spline([(56,42),(28,51),(-6,51),(-31,42)]);p.fill(F(so),(232,214,200));p.line(F(so+[so[0]]),2);p.line(F(s+[s[0]]),2.6)
        st=spline([(-22,-6),(-4,-13),(17,-9)])+spline([(19,1),(-3,-3),(-24,4)]);p.fill(F(st),SHOE);p.line(F(st+[st[0]]),1.9);u=F([(15,-4)])[0];ImageDraw.Draw(p.im).ellipse(((u[0]-4)*K,(u[1]-4)*K,(u[0]+4)*K,(u[1]+4)*K),fill=GOLD+(255,),outline=INK+(255,),width=4)
    # skirt: full from a small waist
    N=7;hl=[(fl+(fr-fl)*t,hem-14*(1-math.sin(t*math.pi))+5*math.sin(t*N*math.tau+.6)) for t in np.linspace(0,1,N*16+1)]
    if q['tier']:lace=scallop([(x,y+3) for x,y in hl],22,9);z=lace+hl[::-1];p.fill(z,CREAM);p.line(lace,1.8)
    ls=spline([(cx-hf,wy),(cx-hf-20,wy+34),(fl+22,wy+(hem-wy)*.55),hl[0]]);rs=spline([(cx+hf,wy),(cx+hf+20,wy+34),(fr-22,wy+(hem-wy)*.55),hl[-1]]);sk=ls+hl+rs[::-1];M=p.fill(sk,LAV)
    p.fill([(fl-9,hem-120),(fr+9,hem-120),(fr+9,hem+30),(fl-9,hem+30)],SHD,M,34,.45);p.fill(spline([(cx-hf,wy),(cx-hf+18,wy+80),(cx-70,hem-60),(cx-90,hem)])+spline([(cx-40,hem),(cx-26,hem-90),(cx-hf+44,wy+60),(cx-hf+22,wy)]),LIT,M,9,.9)
    at=lambda t,v,o=0:(cx-hf+2*hf*t+((fl+(fr-fl)*t)-(cx-hf+2*hf*t))*(v**.72)+o,wy+(hem-wy)*v)
    for i in range(1,N):                                    # deep folds: thin at the sash, wide at the hem
        t=(i-.12)/N;w=.024+.012*(i%2);v0=(.0,.12,.04)[i%3];A=spline([at(t,v0),at(t,.35,-2),at(t-w*.5,.7),at(t-w,1.04)]);B=spline([at(t+w,1.04),at(t+w*.25,.7),at(t,.35,2),at(t,v0)]);p.fill(A+B,SHD,M);p.fill(A+[at(t-w*.2,1.04),at(t,.6)],DEEP,M,1,.55);p.line(A[:-6],1.7,taper=True)
    p.fill(spline([(fr-46,wy+90),(fr-34,hem-60),(fr-30,hem+20)])+[(fr+40,hem+20),(fr+40,wy)],SHD,M,3,.8)
    for i in range(13):                                     # gathers under the sash
        t=(i+.5)/13;ln=(26,44,20,36)[i%4];x,y=at(t,0);x2,y2=at(t,ln/(hem-wy));p.line(spline([(x,y),((x+x2)/2,(y+y2)/2),(x2,y2)]),1.5,(104,74,138),True)
    p.fill([(cx-hf-20,wy-4),(cx+hf+20,wy-4),(cx+hf+30,wy+20),(cx-hf-30,wy+20)],DEEP,M,5,.55)
    hy=lambda t:hem-14*(1-math.sin(t*math.pi))
    if q['tier']:                                           # gathered frill
        up=[(fl+7+(fr-fl-14)*t,hy(t)-46+3*math.sin(t*20)) for t in np.linspace(0,1,60)];p.fill([(x,y-7) for x,y in up]+[(x,y+9) for x,y in up][::-1],DEEP,M,2,.6)
        for i in range(24):t=(i+.5)/24;x,y=up[int(t*59)];p.line([(x,y),(x+(t-.5)*5,y+(17,26,13)[i%3])],1.4,(104,74,138),True)
        p.line(up,2);fb=up;off=17
    else:fb=[(fl+5+(fr-fl-10)*t,hy(t)-26) for t in np.linspace(0,1,60)];p.line([(x,y+13) for x,y in fb],1.6,CREAM);p.line([(x,y+18) for x,y in fb],1.2,CREAM);off=6
    for i in range(9 if q['tier'] else 11):                 # one row of embroidered flowers with leaves
        c=9 if q['tier'] else 11;t=(i+.5)/c;x,y=fb[int(t*59)];y-=off;d=ImageDraw.Draw(p.im)
        for s in(-1,1):p.fill(spline([(x+s*6,y+1),(x+s*11,y-4),(x+s*16,y),(x+s*11,y+3),(x+s*6,y+1)]),(147,170,132),M)
        p.flower(x,y,1.25 if i%2 else 1.5,i,CREAM if i%2 else (250,214,216))
    for ln in(ls,hl,rs):p.line(ln,2.8)
    # blouse body, then the pinafore top
    al_,ar_=edge('l',ay),edge('r',ay);T=Paper();sl=spline([(al_+1,ay-6),(cx-hf-9,(ay+wy)/2),(cx-hf,wy)]);sr=spline([(ar_-1,ay-6),(cx+hf+9,(ay+wy)/2),(cx+hf,wy)])
    bl=sl+sr[::-1];T.fill(bl,CREAM);stp=q['strap'];ty=ny+rh+(46 if n=='jana' else 40);sy=q['sh'];sw=15
    def side(d):g_=7 if q['wing'] else 1;e=(al_+g_ if d<0 else ar_-g_);return spline([(cx+d*(stp+sw),sy-4),(cx+d*(stp+sw+1),ty-8),((cx+d*(stp+sw)+e)/2,ay-2),(e,ay+16)])[:-1]+spline([(e,ay+16),(cx+d*(hf+8),(ay+16+wy)/2),(cx+d*hf,wy+2)])
    inn=lambda d:spline([(cx+d*(stp-sw),sy-7),(cx+d*(stp-sw-3),ty-16),(cx+d*(stp-sw-11),ty-1),(cx+d*8,ty+5),(cx,ty+1)])
    bod=side(-1)+side(1)[::-1]+inn(1)+inn(-1)[::-1];m=T.fill(bod,LAV)
    T.fill([(cx-hf,ty+16),(cx-14,ty+14),(cx-20,wy),(cx-hf+10,wy)],LIT,m,8,.8);T.fill([(cx+hf*.55,ty),(ar_+20,ty),(ar_+20,wy+10),(cx+hf*.4,wy+10)],SHD,m,5,.85)
    for d in(-1,1):T.line(spline([(cx+d*(hf*.62),ty+26),(cx+d*hf*.52,(ty+wy)/2+12),(cx+d*hf*.46,wy)]),1.5,(120,88,152),True);q['wing'] and T.line(sl if d<0 else sr,2.6);T.line(side(d),2.3)
    T.line(inn(-1)+inn(1)[::-1],2.3);T.line([(x,y+5) for x,y in inn(-1)[42:]+inn(1)[::-1][:-42]],1.5,CREAM)
    for k in range(3):y=ty+24+k*(wy-ty-34)/2.4;ImageDraw.Draw(T.im).ellipse(((cx-3.6)*K,(y-3.6)*K,(cx+3.6)*K,(y+3.6)*K),fill=CREAM+(255,),outline=INK+(255,),width=4)
    if q['wing']:                                           # frills over the shoulders
        for d in(-1,1):
            i=spline([(cx+d*(stp+sw-2),sy-7),(cx+d*(stp+sw),ty-10),(cx+d*(hf*.98),ay+18)]);k=len(i);out=[]
            for j,(x,y) in enumerate(i):t=j/(k-1);wd=25*math.sin(math.pi*min(1,.14+t*.86))**.8+1;s=1+.12*math.sin(t*17);out.append((x+d*wd*s,y+wd*.10*math.sin(t*17)-2+4*t))
            z=i+out[::-1];m=T.fill(z,LIT);T.fill(i+[(x-d*9,y) for x,y in out][::-1],LAV,m,2)
            for j in range(3,k-4,6):x,y=i[j];x2,y2=out[j];T.line([(x,y),(x+(x2-x)*.62,y+(y2-y)*.62)],1.4,(120,88,152),True)
            T.line(z+[z[0]],2.2)
    hole=Image.new('L',T.im.size,255);ImageDraw.Draw(hole).ellipse(((cx-rw-12)*K,(ny-60)*K,(cx+rw+12)*K,(ny+rh+10)*K),fill=0);T.im.putalpha(ImageChops.multiply(T.im.getchannel('A'),hole))
    # round collar and a small ribbon
    C=Paper()
    for d in(-1,1):
        ins=[(cx+d*rw*math.sin(t),ny+rh*math.cos(t)) for t in np.linspace(.02,1.38,24)];ou=[(cx+d*(rw+20)*math.sin(t),ny+(rh+25)*math.cos(t)+2) for t in np.linspace(1.4,.26,24)];ou=[(x,y+2.2*abs(math.sin(j*.9))) for j,(x,y) in enumerate(ou)];z=ins+ou+[(cx+d*7,ny+rh+15)];m=C.fill(z,(255,250,242));C.fill(ou+[(x*.93+cx*.07,y-6) for x,y in ou][::-1],CSH,m,1.5,.7);C.line(z+[z[0]],2.1)
    bow(C,cx,ny+rh+7,.52,0,1)
    B=Paper();sa=spline([(cx-hf-1,wy-11),(cx,wy-5),(cx+hf+1,wy-11)])+spline([(cx+hf+3,wy+11),(cx,wy+18),(cx-hf-3,wy+11)]);m=B.fill(sa,SASH);B.fill(spline([(cx-hf-6,wy+4),(cx,wy+10),(cx+hf+6,wy+4)])+[(cx+hf+9,wy+30),(cx-hf-9,wy+30)],SASHD,m,1);B.line(sa+[sa[0]],2.2);bow(B,cx+hf*.62,wy+5,1.0 if n!='jana3' else .8,-.1,1)
    out=Image.new('RGBA',(W*K,H*K));ba=np.asarray(base).copy();YY,XX=np.mgrid[0:H*K,0:W*K];arm=np.asarray(Image.fromarray(((left|right)*255).astype('uint8')).resize((W*K,H*K),Image.LANCZOS));fr_=ba.copy();fr_[...,3]=np.minimum(fr_[...,3],arm);fr_[YY[:,0]<(ay+(20 if q['wing'] else 4))*K]=0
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
