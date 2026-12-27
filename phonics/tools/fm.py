import numpy as np,soundfile as sf
from scipy.signal import resample_poly,lfilter
from scipy.linalg import solve_toeplitz
# 미국 여성 평균 F1/F2 (Hillenbrand 1995)
REF={'a':(669,2349),'i':(483,2365),'o':(936,1551),'u':(753,1426),'e':(731,2058)}
def formants(x,sr):
    y=resample_poly(x,11000,sr);y=lfilter([1,-.95],1,y)*np.hamming(len(y));r=np.correlate(y,y,'full')[len(y)-1:];a=solve_toeplitz(r[:11],-r[1:12]*1.0);rt=np.roots(np.r_[1,a]);rt=rt[rt.imag>0]
    f=np.angle(rt)*11000/2/np.pi;b=-np.log(abs(rt))*11000/np.pi;return sorted(f[(b<450)&(f>250)])[:3]
def track(n,a0=None,a1=None,step=.02):
    x,sr=sf.read(n) if n.endswith('wav') else sf.read(f'raw/{n}.wav');o=[]
    for t in np.arange(a0 or .02,(a1 or len(x)/sr-.03),step):
        s=x[int((t-.015)*sr):int((t+.015)*sr)];
        if len(s)<100 or np.sqrt((s**2).mean())<.03: continue
        f=formants(s,sr); 
        if len(f)>1:o.append((round(t,2),int(f[0]),int(f[1])))
    return o
