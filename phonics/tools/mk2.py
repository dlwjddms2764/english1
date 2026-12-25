# 자음 낱소리 후보 2개씩(짧게/길게)과 단어 파일 만들기. 자르는 위치는 on.py 그림을 보고 정했다.
import warnings; warnings.filterwarnings('ignore')
import os,sys,subprocess,numpy as np,soundfile as sf,pyworld as pw
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/audio/')
R=lambda w:sf.read(f'raw/af_heart_{w}.wav')
def fade(x,sr,i,o):
    x=x.copy();n=int(i*sr);m=int(o*sr);x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2;return x
def save(x,sr,name,rms=.12):
    a=x[abs(x)>.05*abs(x).max()];x=x*rms/np.sqrt((a**2).mean());x*=min(1,.95/abs(x).max())
    x=np.concatenate([np.zeros(int(.06*sr)),x,np.zeros(int(.12*sr))]);sf.write('t_'+name+'.wav',x,sr)
    subprocess.run(['ffmpeg','-v','error','-y','-i','t_'+name+'.wav','-b:a','64k','-ar','24000',O+name+'.mp3'],check=True)
def cut(n,w,a,b,o=.02,rms=.12): x,sr=R(w);save(fade(x[int(a*sr):int(b*sr)],sr,.003,o),sr,n,rms)
def hum(n,w,a,b,dur):
    x,sr=R(w);x=x.astype(float);f0,t=pw.harvest(x,sr,f0_floor=90,f0_ceil=400);sp=pw.cheaptrick(x,f0,t,sr);ap=pw.d4c(x,f0,t,sr)
    idx=np.where((t>=a)&(t<=b))[0];f=f0[idx];med=np.median(f[f>0]);N=int(dur/.005);m=len(idx);p=np.arange(N)*.6%(2*(m-1));p=np.where(p>m-1,2*(m-1)-p,p).astype(int)
    P=np.exp(.5*np.log(sp[idx[p]])+.5*np.log(sp[idx]).mean(0));F=med*np.linspace(1.03,.92,N)
    save(fade(pw.synthesize(F.copy(),P.copy(order='C'),ap[idx[p]].copy(order='C'),sr),sr,.05,.12),sr,n)
def noise(n,w,a,b,dur):
    x,sr=R(w);s=x[int(a*sr):int(b*sr)];g=np.random.default_rng(1);L=int(min(.05,(b-a)*.8)*sr)//2*2;h=np.hanning(L);y=np.zeros(int(dur*sr)+L)
    for k in range(0,int(dur*sr),L//2): j=g.integers(0,max(1,len(s)-L));y[k:k+L]+=h*s[j:j+L]
    save(fade(y,sr,.04,.1),sr,n,.08)
def main():
    cut('b-1','ball',.03,.115);cut('b-2','ball',.03,.15,.03);cut('d-1','dog',.035,.09);cut('d-2','dog',.035,.125,.03)
    cut('g-1','goat',.04,.105);cut('g-2','goat',.04,.14,.03);cut('p-1','pig',.045,.105,.015,.09);cut('p-2','pig',.045,.13,.02,.09)
    cut('k-1','king',.035,.1,.015,.09);cut('k-2','cat',.03,.1,.015,.09)
    noise('h-1','hat',.04,.075,.4);cut('h-2','hat',.035,.09,.02,.08);noise('f-1','fan',.045,.12,.7);cut('f-2','fan',.035,.128,.02,.08)
    hum('n-1','noon',.045,.11,.45);hum('n-2','noon',.045,.11,.9);hum('l-1','lion',.05,.1,.4);hum('l-2','lion',.05,.1,.8)
    hum('v-1','van',.055,.11,.45);hum('v-2','van',.055,.11,.8);hum('z-1','zoo',.06,.135,.45);hum('z-2','zoo',.06,.135,.8)
    cut('r-1','ring',.04,.13,.03);hum('r-2','ring',.045,.09,.5);cut('w-1','web',.04,.115,.03);cut('w-2','web',.04,.15,.04)
    cut('y-1','yo-yo',.03,.1,.03);cut('y-2','yo-yo',.03,.135,.04);cut('j-1','jet',.04,.175,.02);cut('j-2','jet',.04,.21,.03)
    cut('q-1','queen',.04,.17,.03);cut('q-2','queen',.04,.21,.04);cut('x-1','box',.385,.58,.04,.08);cut('x-2','six',.325,.52,.04,.08)
    for w in 'six ten top bear hand nose net nut dog duck desk fish fan fox cat cup cap king key kite pig pen pizza goat gum gift lion lemon leg jam jet juice web water wolf rabbit robot ring van vest violin yo-yo yellow yogurt zebra zoo zero queen quiz quilt box tiger'.split():
        x,sr=R(w);k=np.where(abs(x)>.01)[0];save(fade(x[max(0,k[0]-1200):k[-1]+1200],sr,.005,.03),sr,w)
    # /m/ 추가 후보: 4·5는 단어에서 잘라 그대로, 6·7은 조금만 늘인 것 (1~3은 mk.py)
    cut('m-4','moon',.035,.125,.03);cut('m-5','home',.345,.475,.04)
    hum('m-6','home',.35,.465,.4);hum('m-7','mom',.37,.445,.6)
if __name__=='__main__': main()
