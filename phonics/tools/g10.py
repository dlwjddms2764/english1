# 모음으로 시작하는 단어의 두 번째 후보: 단어만 따로
import soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
for w in 'apple ant igloo octopus umbrella egg'.split():
    a,sr=k.create(f'{w}.',voice='af_heart',speed=1.0,lang='en-us',trim=False); sf.write(f'raw/i_{w}.wav',a,sr)
