import warnings; warnings.filterwarnings('ignore')
import soundfile as sf,pyworld as pw,sys,numpy as np
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as p
ws='ball hat noon dog fan cat king pig goat lion jet web ring van yo-yo zoo queen box six zebra ten net'.split()
f,ax=p.subplots(4,6,figsize=(24,15))
for x,w in zip(ax.flat,ws):
    a,sr=sf.read(f'raw/af_heart_{w}.wav'); f0,t=pw.dio(a.astype(float),sr); v=t[f0>0]
    print(w,round(len(a)/sr,2),'voiced',round(v[0],3),round(v[-1],3))
    a=a[:int(.35*sr)] if w not in('box','six') else a[-int(.55*sr):]
    x.specgram(a+1e-6,NFFT=240,Fs=sr,noverlap=200,vmin=-125); x.set_ylim(0,8000); x.set_title(w); x.set_xticks(np.arange(0,.55,.05) if w in('box','six') else np.arange(0,.35,.05))
p.tight_layout(); p.savefig('on.png',dpi=50)
