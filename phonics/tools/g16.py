# 장모음 은하 단어. p, k, b로 끝나는 것은 "I like it, ○○."에서, 나머지는 단어만. 실행: python g16.py 0|1|2
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
LAST='cake lake bike rope cube'.split()
W='game wave five home mule cute rain train tail mail day say play tray bee tree feet sea leaf tea boat coat'.split()
J=[(f'E2_{w}',f'I like it, {w}.',.9) for w in LAST]+[(f'E1_{w}',f'{w}.',1.0) for w in W]
for n,t,s in J[int(sys.argv[1])::3]:
    a,sr=k.create(t,voice='af_heart',speed=s,lang='en-us',trim=False); sf.write(f'raw/{n}.wav',a,sr)
