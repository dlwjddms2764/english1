# 이중자음 은하: 단어만 말한 것(E1)과 "I like it, ○○."(E2). 실행: python g14.py 0|1|2
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
W='ship shoe shop chair cheese lunch chin chip three bath tooth thumb this that clock kick song'.split()
J=[(f'E1_{w}',f'{w}.',1.0) for w in W]+[(f'E2_{w}',f'I like it, {w}.',.9) for w in W]+[('S_fish','A big fish.',.9),('S_wash','Go and wash.',.9),('S_sing','I can sing.',.9),('S_long','It is long.',.9),('S_teeth','Brush your teeth.',.9)]
for n,t,s in J[int(sys.argv[1])::3]:
    a,sr=k.create(t,voice='af_heart',speed=s,lang='en-us',trim=False); sf.write(f'raw/{n}.wav',a,sr)
