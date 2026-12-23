# heads.webp (12 heads, 4 x 3, 320 px each, .66 m wide, chin 250 px from the top) and cloth.webp (orange, purple, navy)
from PIL import Image,ImageFilter
import numpy as np
F=Image.open('big/four.png').convert('RGB');H=Image.open('big/heads.png').convert('RGB');o=Image.new('RGBA',(1280,960))
# picture, centre x, chin y, metres per pixel, last row, first/last column, mask
f=lambda k:k
C=[(F,163,304,.00328,308,(89,240),0),(F,466,313,.00328,322,(396,572),1),(F,796,184,.00285,199,(722,870),2),(F,1100,196,.00285,206,(1026,1203),3),
 (H,166,292,.00207,336,(40,290),9),(H,484,292,.0021,336,(355,605),9),(H,798,284,.00172,336,(668,930),9),(H,1104,284,.00180,336,(985,1240),9),
 (H,166,634,.00178,664,(36,295),9),(H,480,634,.00178,664,(355,605),9),(H,795,634,.00178,664,(668,930),9),(H,1105,630,.00178,664,(985,1240),9)]
for i,(im,cx,cy,m,last,(xa,xb),k) in enumerate(C):
    q=.66/320/m;box=(cx-160*q,cy-250*q,cx+160*q,cy+70*q);c=im.transform((640,640),Image.EXTENT,box,Image.BICUBIC).filter(ImageFilter.UnsharpMask(3,60,2)).resize((320,320),Image.LANCZOS)
    p=np.asarray(c).astype(float);r,g,b=p[...,0],p[...,1],p[...,2];bg=np.array([157,212,130]) if im is F else np.array([152,217,128]);d=g-np.maximum(r,b);al=np.clip(1-(d-6)/30,0,1)
    Y,X=np.mgrid[0:320,0:320];sx=X*q+box[0];sy=Y*q+box[1];al[(sy<1)|(sy>last)|(sx<xa)|(sx>xb)]=0
    if k==2:al[(sy>138)&(sx<739)]=0
    if k==1:al[(sy>293)&(sx>542)]=0
    if k==3:al[(sy>168)&(sx>1197)]=0
    if k in(1,3):al[(sy>cy+2)&(b>r*1.05)]=0
    if k in(0,2):al[(sy>cy+1)&(abs(sx-cx)>19)]=0
    if k in(0,2):al[(sy>cy-2)&(r>215)&(b<75)]=0
    out=p.copy();e=(al>.02)&(al<.98)
    for z in range(3):out[...,z][e]=np.clip((p[...,z][e]-bg[z]*(1-al[e]))/np.maximum(al[e],.25),0,255)
    out[...,1]=np.minimum(out[...,1],np.maximum(out[...,0],out[...,2])+1);o.paste(Image.fromarray(np.dstack([out,al*255]).astype('uint8'),'RGBA'),(i%4*320,i//4*320))
o.save('site/img/heads.webp',quality=90,method=6)
c=Image.new('RGB',(768,256))
for i,b in enumerate([(748,216,848,384),(1064,224,1162,392),(756,406,786,500)]):c.paste(F.crop(b).resize((256,256),Image.BICUBIC),(i*256,0))
c.save('site/img/cloth.webp',quality=88)
v=Image.new('RGB',(1280,1216),'#5a9fdc');v.paste(o,(0,0),o);v.paste(c,(0,960));v.save('art/heads_v.png')
r=Image.open('art/road.png').crop((0,0,2048,1360));r.save('site/img/road.webp',quality=86,method=6)
g=Image.open('big/bg.png').convert('RGB').crop((330,592,842,720)).resize((512,512),Image.BICUBIC);t=Image.new('RGB',(1024,1024));m=g.transpose(0)
for a,(x,y) in((g,(0,0)),(m,(512,0)),(g.transpose(1),(0,512)),(m.transpose(1),(512,512))):t.paste(a,(x,y))
t.resize((512,512),Image.LANCZOS).save('site/img/grass.webp',quality=84)
