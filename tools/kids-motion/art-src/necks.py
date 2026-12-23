# Gives every head a proper neck that widens into the shoulders: src/heads*.webp -> site/img/heads*.webp
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,math
K=4;INK=(58,36,26);SK=(240,176,112);SHA=(214,138,82)
# cell: (middle of the neck, chin or hair line, half width, cut-off stub to clear or None)
C={0:(152,244,23,(126,250,178)),1:(151,246,22,(124,252,178)),2:(163,240,22,(130,252,190)),3:(176,244,20,(149,251,202)),4:(160,262,27,None),5:(161,266,26,None),6:(160,258,26,None),7:(163,262,24,None),8:(159,240,25,None),9:(160,240,25,None),10:(160,240,25,None),11:(161,240,25,None),12:(167,236,21,(146,243,188)),13:(176,232,19,(150,241,200)),14:(161,232,26,None),15:(160,232,26,None)}
TURN={3:(8,164),13:(11,162),12:(6,162),2:(5,160)}
for f,base,rows in(('heads',0,3),('heads3',12,1)):
    im=Image.open(f'src/{f}.webp').convert('RGBA');out=Image.new('RGBA',im.size)
    for i in range(rows*4):
        ox,oy=i%4*320,i//4*320;c=im.crop((ox,oy,ox+320,oy+320));cx,cy,hw,cut=C[base+i]
        a=np.asarray(c).copy()
        if base+i in TURN:                                # upright, chin over the middle of the neck
            g,nx=TURN[base+i];a[cy+5:,cx-26:cx+30,3]=0;c=Image.fromarray(a,'RGBA');c=c.resize((960,960),Image.LANCZOS).rotate(-g,Image.BICUBIC,center=(cx*3,cy*3),translate=((nx-cx)*3,0)).resize((320,320),Image.LANCZOS);cx=nx;cut=None;a=np.asarray(c).copy()
        if base+i in TURN:pass
        elif cut:a[cut[1]:,cut[0]:cut[2],3]=0
        elif base+i in(5,7):                              # hair hangs over this neck: take only the skin and its thin outline
            yy,xx=np.mgrid[0:320,0:320];sk=(a[...,0]>165)&(a[...,0]>a[...,2]+45);a[(yy>cy+10)&(sk|((abs(xx-cx)>hw-1)&(abs(xx-cx)<44))),3]=0
        else:a[{4:270,6:270,11:250}.get(base+i,cy+16):,cx-46:cx+46,3]=0
        c=Image.fromarray(a,'RGBA');S=lambda p:[(x*K,y*K) for x,y in p];n=16
        # the neck widens and ends in a round neckline
        half=lambda s:[(cx+s*hw,cy-14),(cx+s*hw,cy+14)]+[(cx+s*(hw+13*(t/n)**1.7),cy+14+16*t/n) for t in range(1,n+1)]+[(cx+s*(hw+13)*math.cos(t/n*math.pi/2),cy+30+17*math.sin(t/n*math.pi/2)) for t in range(1,n+1)]
        pl,pr=half(-1),half(1)
        m=Image.new('L',(320*K,320*K));ImageDraw.Draw(m).polygon(S(pl+pr[::-1]),fill=255);z=Image.new('RGBA',m.size);z.paste(Image.new('RGBA',m.size,SK+(255,)),(0,0),m)
        if base+i not in(4,5,6,7,11):                     # soft shadow under the chin
            s=Image.new('L',m.size);ImageDraw.Draw(s).ellipse(((cx-hw*1.5)*K,(cy-30)*K,(cx+hw*1.5)*K,(cy+17)*K),fill=255);s=ImageChops.multiply(s.filter(ImageFilter.GaussianBlur(3)),m);z.paste(Image.new('RGBA',m.size,SHA+(255,)),(0,0),s)
        d=ImageDraw.Draw(z)
        for p in(pl,pr):d.line(S(p),fill=INK+(255,),width=8,joint='curve')
        z=z.resize((320,320),Image.LANCZOS);z.alpha_composite(c);out.paste(z,(ox,oy))
    out.save(f'site/img/{f}.webp',quality=92,method=6)
