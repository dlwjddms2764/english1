# 알파벳 이름(name-a ~ name-z): g12.py를 먼저 실행한다. 글자 앞에 붙은 군소리를 자른다.
import mk2, numpy as np, soundfile as sf
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
START = dict(c=.475, t=.475, z=.445, p=.455, b=.44, d=.47, q=.45, w=.46, v=.445, i=.48, u=.48, k=.43)
for c in 'abcdefghijklmnopqrstuvwxyz':
    x, sr = mk2.R('N_' + c); k = np.where(abs(x) > .01)[0]
    mk2.cut('name-' + c, 'N_' + c, START.get(c, k[0] / sr - .005), k[-1] / sr + .04, .05)
