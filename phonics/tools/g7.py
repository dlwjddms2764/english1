# 단모음 은하: 단어는 문장 속에서 말하게 하고, 모음은 낱소리로도 시켜 본다
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
J=[(f'v_{w}',f'This is my {w}.',False) for w in 'apple ant igloo pin lip octopus mop umbrella egg bed'.split()]+[('v_hot','The soup is, hot.',False)]
for n,ph in {'a':'æ','i':'ɪ','o':'ɑ','u':'ʌ','e':'ɛ'}.items(): J+=[(f'p_{n}',f'ˈ{ph}.',True)]
for n,w in {'a':'sad','i':'lid','o':'rod','u':'mud','e':'red'}.items(): J+=[(f'c_{n}',f'It is {w}.',False)]
for n,t,ph in J[int(sys.argv[1])::2]:
    a,sr=k.create(t,voice='af_heart',speed=1.0 if ph else .9,lang='en-us',trim=False,is_phonemes=ph); sf.write(f'raw/{n}.wav',a,sr)
