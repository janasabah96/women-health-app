# Cuts the recordings into lines. Natural pitch for Jana and the grown Anas; the boy is only a little lighter (no "cartoon" effect).
import subprocess,re
R=44100;N='hello menu pen back colour goal basket fruit penalty penalty2 boxing boxing2 run run2 dance dance2 ninja ninja2 well picture cool'.split()
C='go spine knees arms deeper slow rest done'.split()
W={'anas':[(0,.64),(.88,2),(2.08,3.2),(3.28,4.4),(4.44,5.52),(5.6,6.72),(6.96,7.52),(7.64,9.56)],'jana':[(0,.72),(.8,2.24),(2.32,3.52),(3.6,4.8),(4.84,5.92),(6,7.28),(7.36,8.16),(8.28,10.18)]}
def dur(f):return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def gaps(f,db,d):
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',f'silencedetect=n={db}dB:d={d}','-f','null','-'],capture_output=True,text=True).stderr
    return [(float(a)-float(b),float(a)) for a,b in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)',e)]
def cut(f,a,b,out,shift=None):
    sh=f'rubberband=pitch={shift}:formant=preserved:pitchq=quality,' if shift else ''
    # a gentle warmth, even loudness, soft ends; nothing that changes who is speaking
    af=f'atrim={a}:{b},asetpts=PTS-STARTPTS,{sh}silenceremove=start_periods=1:start_threshold=-48dB,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=in:d=0.012,areverse,afade=t=in:d=0.05,areverse'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',af,'-ac','1','-ar',str(R),'-b:a','96k',f'site/snd/{out}.mp3'],check=True)
for who in('anas','jana'):
    f=f'voice/{who}.mp3';L=dur(f);S=[g for g in gaps(f,-38,.35) if g[1]<L-.15 and g[0]>.05];S=sorted(sorted(S,key=lambda s:s[0]-s[1])[:20])
    t=[0]+[b for a,b in S];u=[a for a,b in S]+[L]
    for n,a,b in zip(N,t,u):
        a=max(0,a-.06);b=min(L,b+.14)
        if who=='anas':cut(f,a,b,f'anas-{n}',1.14);cut(f,a,b,f'anas3-{n}')
        else:cut(f,a,b,f'jana-{n}')
    f=f'voice/{who}-coach.mp3';L=dur(f);Q=gaps(f,-34,.05);w=W[who];ed=[0]
    for i in range(len(w)-1):                            # the quietest place between two lines
        x,y=w[i][1],w[i+1][0];c=[g for g in Q if g[1]>x-.16 and g[0]<y+.16];g=max(c,key=lambda g:g[1]-g[0]) if c else None;ed.append((g[0]+g[1])/2 if g else (x+y)/2);print(who,C[i],'gap' if g else 'NO GAP',round(ed[-1],2),(x,y))
    ed.append(L)
    for i,n in enumerate(C):cut(f,ed[i],ed[i+1],f"{who}{'3' if who=='anas' else ''}-{n}")
