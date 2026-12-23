# Cuts one recording into the 21 lines and lifts the pitch, the way cartoon voices are made. cut.py who factor
import subprocess,re,sys,numpy as np
who,k=sys.argv[1],float(sys.argv[2]);q=float(sys.argv[3]) if len(sys.argv)>3 else k
N='hello menu pen back colour goal basket fruit penalty penalty2 boxing boxing2 run run2 dance dance2 ninja ninja2 well picture cool'.split()
R=44100
def pcm(f,af='anull'):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4')
def f0(x):
    out=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048]*np.hanning(2048)
        if np.sqrt((w*w).mean())<.02:continue
        a=np.fft.irfft(abs(np.fft.rfft(w,8192))**2);lo,hi=R//600,R//80;j=lo+a[lo:hi].argmax()
        if a[j]>.45*a[0]:out.append(R/j)
    return np.percentile(out,[10,50,90]).round() if out else None
src=f'voice/{who}.mp3';x=pcm(src)
e=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=n=-38dB:d=0.35','-f','null','-'],capture_output=True,text=True).stderr
S=[(float(a),float(b)) for a,b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',e)]
S=[(a-b,a) for a,b in S if a<len(x)/R-.15 and a-b>.05]
S=sorted(sorted(S,key=lambda s:s[0]-s[1])[:20]);print('shortest gap kept',round(min(b-a for a,b in S),2),'raw f0',f0(x))
t=[0]+[b for a,b in S];u=[a for a,b in S]+[len(x)/R]
for n,a,b in zip(N,t,u):
    a=max(0,a-.06);b=min(len(x)/R,b+.12);af=f'atrim={a}:{b},asetpts=PTS-STARTPTS,rubberband=pitch={k/q}:formant=preserved:pitchq=quality,rubberband=pitch={q}:formant=shifted:pitchq=quality,silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-15:TP=-1.5:LRA=7,afade=t=in:d=0.01'
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',af,'-ac','1','-ar','44100','-b:a','64k',f'site/snd/{who}-{n}.mp3'],check=True)
    y=pcm(f'site/snd/{who}-{n}.mp3');print(n,round(len(y)/R,2),'s peak',round(float(abs(y).max()),2),f0(y))
