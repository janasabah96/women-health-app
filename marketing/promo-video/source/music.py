import numpy as np, wave, sys
sr=44100; dur=40.0; n=int(sr*dur); out=np.zeros((n,2))
bpm=88; beat=60/bpm
def note(f,t0,d,amp,kind='piano',pan=0.0):
    i0=int(t0*sr); L=int(d*sr); 
    if i0>=n: return
    L=min(L,n-i0); t=np.arange(L)/sr
    if kind=='piano':
        env=np.exp(-t*2.2)*(1-np.exp(-t*200))
        s=np.sin(2*np.pi*f*t)+0.35*np.sin(4*np.pi*f*t)*np.exp(-t*3)+0.12*np.sin(6*np.pi*f*t)*np.exp(-t*5)
    elif kind=='pad':
        env=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.2)
        s=sum(np.sin(2*np.pi*f*(1+dt)*t+ph) for dt,ph in [(0,0),(0.003,1),(-0.003,2)])/3
        s+=0.2*np.sin(4*np.pi*f*t)
    elif kind=='bell':
        env=np.exp(-t*3.5)*(1-np.exp(-t*400))
        s=np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)
    elif kind=='kick':
        env=np.exp(-t*14); fr=55+70*np.exp(-t*30); s=np.sin(2*np.pi*np.cumsum(fr)/sr)
    s=s*env*amp
    out[i0:i0+L,0]+=s*(1-pan)/1.0; out[i0:i0+L,1]+=s*(1+pan)/1.0
m=lambda k:440*2**((k-69)/12)
# C - G - Am - F progression (MIDI roots)
chords=[[60,64,67],[55,59,62,67],[57,60,64],[53,57,60,65]]
bar=4*beat; t=0; ci=0; rng=np.random.default_rng(3)
while t<dur-0.5:
    ch=chords[ci%4]
    note(m(ch[0]-12),t,bar+0.3,0.10,'pad'); 
    for k in ch[:3]: note(m(k),t,bar+0.3,0.045,'pad',pan=rng.uniform(-.3,.3))
    arp=[ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1],ch[2],ch[0]+12]
    for j,k in enumerate(arp):
        tt=t+j*beat/2
        if tt<38.6: note(m(k+12),tt,1.6,0.10 if t<11.5 else 0.12,'piano',pan=(-0.25 if j%2 else 0.25))
    if 12<=t<37:
        for j in range(4): note(0,t+j*beat,0.4,0.22 if j%2==0 else 0.12,'kick')
    if t>=29.5:
        for j in [0,3,6]: note(m(ch[2]+24),t+j*beat/2,1.5,0.05,'bell',pan=0.4)
    t+=bar; ci+=1
# sparkle chimes at scene changes
for tt in [0.3,5.0,12.0,18.0,24.0,30.0,38.2]:
    for j,k in enumerate([84,88,91,96]): note(m(k),tt+j*0.07,1.2,0.035,'bell',pan=0.5-j*0.3)
# final chord
for k in [48,60,64,67,72]: note(m(k),38.2,1.8,0.07,'piano')
# fade
fade=np.ones(n); fo=int(1.5*sr); fade[-fo:]=np.linspace(1,0,fo); out*=fade[:,None]
out/=np.abs(out).max()*1.12
with wave.open(sys.argv[1],'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype('<i2').tobytes())
