# menu pictures from the test screenshots, always the same framing
from PIL import Image
src={'ten':(20,30,880,640),'coach':(20,60,880,640),'yoga':(20,60,880,640),'rope':(20,40,880,640),'forest':(0,0,900,640),'fight':(150,110,850,608),'tennis':(130,90,860,610),'hoop':(120,20,880,560)}
kids={'goal':(0,0,900,615),'basket':(0,0,900,630),'fruit':(0,0,900,640),'penalty':(90,54,810,579),'boxing':(90,133,810,640),'run':(90,121,810,640),'dance':(90,60,810,482),'ninja':(90,40,810,598)}
v=Image.new('RGB',(1840,1320));n=0
for p,D in(('card_',src),('th_',kids)):
    for k,b in D.items():
        c=Image.open(f'art/{p}{k}.png').convert('RGB').crop(b)
        if p=='card_':c=c.resize((760,round(760*c.height/c.width)),Image.LANCZOS)
        c.save(f'site/img/card-{k}.webp',quality=82,method=6);t=c.resize((450,round(450*c.height/c.width)));v.paste(t.crop((0,0,450,325)),(n%4*460,n//4*330));n+=1
v.save('art/s9.png')
