# 밝은 l 찾기: 뒤에 '이' 소리가 오는 단어를 여러 목소리로
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
J=[(v,w) for v in 'af_heart af_bella af_sarah af_nova bf_emma bf_isabella'.split() for w in ('leaf','lip','let')]
for v,w in J[int(sys.argv[1])::3]:
    a,sr=k.create(f'{w}.',voice=v,speed=.9,lang='en-gb' if v[0]=='b' else 'en-us',trim=False); sf.write(f'raw/L_{v}_{w}.wav',a,sr)
