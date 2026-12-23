import numpy as np,soundfile as sf
from scipy.signal import stft
def frames(f):
    a,sr=sf.read(f); fr,t,Z=stft(a,sr,nperseg=480,noverlap=360); P=abs(Z)**2
    tot=P.sum(0); return a,sr,t,tot/tot.max(),P[fr>700].sum(0)/(tot+1e-12),P[fr>4000].sum(0)/(tot+1e-12)
def runs(m,t):
    o=[];s=None
    for i,x in enumerate(list(m)+[False]):
        if x and s is None:s=i
        if not x and s is not None:o.append((round(t[s],3),round(t[i-1],3)));s=None
    return [r for r in o if r[1]-r[0]>.03]
if __name__=='__main__':
  for v in ['af_heart','af_bella']:
    for w in ['room','home','moon','sun','ten']:
      a,sr,t,e,h,hh=frames(f'raw/{v}_x_{w}.wav')
      print(v,w,round(len(a)/sr,2),'nasal',runs((e>.01)&(h<.08),t),'fric',runs((e>.0005)&(hh>.5),t))
