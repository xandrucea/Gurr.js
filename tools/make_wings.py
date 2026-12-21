"""Generate an original, deterministic synthetic wing-flap effect."""
import math, random, wave, struct, pathlib, subprocess, tempfile
rng=random.Random(741)
rate=24000
with tempfile.TemporaryDirectory() as d:
    wav=pathlib.Path(d)/'wings.wav'
    low=0.; slower=0.; data=[]
    for i in range(int(rate*2.7)):
        t=i/rate
        noise=rng.uniform(-1,1)
        low+=.35*(noise-low)
        slower+=.04*(noise-slower)
        phase=(t*5.7+.05*math.sin(5*t))%1
        env=math.exp(-((phase-.18)/.12)**2)+.32*math.exp(-((phase-.62)/.13)**2)
        fade=min(1,t/.09,(2.7-t)/.16)
        sample=fade*env*(.53*(low-slower)+.20*slower+.08*math.sin(2*math.pi*120*t))
        data.append(int(32767*max(-1,min(1,sample))))
    with wave.open(str(wav),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','not compressed'))
        w.writeframes(struct.pack('<'+'h'*len(data),*data))
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(wav),'-c:a','libvorbis','-q:a','4',str(pathlib.Path(__file__).resolve().parents[1]/'sounds/wings.ogg')],check=True)
