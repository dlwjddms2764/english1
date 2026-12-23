import warnings; warnings.filterwarnings('ignore')
import numpy as np,soundfile as sf,pyworld as pw,subprocess,os
from seg import frames
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/audio/')
def fade(x,sr,i,o):
    x=x.copy(); n=int(i*sr);m=int(o*sr); x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2; x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2; return x
def save(x,sr,name,rms=.12):
    act=x[abs(x)>.05*abs(x).max()]; x=x*rms/np.sqrt((act**2).mean()); x*=min(1,.95/abs(x).max())
    x=np.concatenate([np.zeros(int(.06*sr)),x,np.zeros(int(.12*sr))])
    sf.write('t_'+name+'.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t_'+name+'.wav',*([]),'-b:a','64k','-ar','24000',O+name+'.mp3'],check=True)
def hum(src,a,b,name,dur=.95):
    x,sr=sf.read(src); x=x.astype(float)
    f0,t=pw.harvest(x,sr,f0_floor=90,f0_ceil=400); sp=pw.cheaptrick(x,f0,t,sr); ap=pw.d4c(x,f0,t,sr)
    i=(t>=a)&(t<=b); f=f0[i]; f=f[f>0]; n=int(dur/.005); idx=np.where(i)[0]
    # 구간을 앞뒤로 오가며 늘여 자연스러운 흔들림을 남긴다
    m=len(idx); p=np.arange(n)*.6%(2*(m-1)); p=np.where(p>m-1,2*(m-1)-p,p).astype(int)
    S=np.exp(.5*np.log(sp[idx[p]])+.5*np.log(sp[idx]).mean(0)); A=ap[idx[p]]
    med=np.median(f); F=med*np.linspace(1.04,.9,n)*(1+.006*np.sin(2*np.pi*4.5*np.arange(n)*.005))
    y=pw.synthesize(F.copy(),S.copy(order='C'),A.copy(order='C'),sr); save(fade(y,sr,.08,.2),sr,name); print(name,'f0',round(med))
hum('raw/af_heart_home.wav',.36,.46,'m-1'); hum('raw/af_heart_moon.wav',.05,.115,'m-2'); hum('raw/af_bella_home.wav',.36,.46,'m-3')
# /s/: 마찰 구간을 겹쳐 이어 늘인다
x,sr=sf.read('raw/af_heart_sun.wav'); s=x[int(.07*sr):int(.155*sr)]; rng=np.random.default_rng(1); L=int(.05*sr); H=L//2; w=np.hanning(L); y=np.zeros(int(.8*sr)+L)
for k in range(0,int(.8*sr),H):
    j=rng.integers(0,len(s)-L); y[k:k+L]+=w*s[j:j+L]
save(fade(y,sr,.08,.15),sr,'s',.08)
# /t/: 터지는 소리와 숨소리만, 모음이 시작되기 전에 자른다
x,sr=sf.read('raw/af_heart_tea.wav'); f0,t=pw.harvest(x.astype(float),sr); v=t[(f0>0)&(t>.06)][0]; print('t voiced from',v)
y=x[int(.015*sr):int(min(v,.12)*sr)]; save(fade(y,sr,.002,.015),sr,'t',.09)
for w in 'moon milk map mouse sun ball hat house sock bus'.split():
    x,sr=sf.read(f'raw/af_heart_{w}.wav'); k=np.where(abs(x)>.01)[0]; save(fade(x[max(0,k[0]-1200):k[-1]+1200],sr,.005,.03),sr,w)
for n in ['m-1','m-2','m-3','s','t']:
    a,sr,t,e,h,hh=frames(f't_{n}.wav'); g=e>.01; print(n,round(len(a)/sr,2),'peak',round(abs(a).max(),2),'hi>700',round(np.median(h[g]),3),'max',round(h[g].max(),3),'hi>4k',round(np.median(hh[g]),2))
