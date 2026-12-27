# 단모음 은하의 나머지 단어: 앞말과 빈틈이 생기게 말하게 한다
import soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
for w in 'pin lip mop bed hot'.split():
    a,sr=k.create(f'I like it, {w}.',voice='af_heart',speed=.9,lang='en-us',trim=False); sf.write(f'raw/w_{w}.wav',a,sr)
