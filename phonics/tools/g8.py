# 모음으로 시작하는 단어는 앞말과 이어지지 않게 쉼표로 띄운다
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
J=[(f'w_{w}',f'I like it, {w}.') for w in 'apple ant igloo octopus umbrella egg'.split()]+[('d_a','I am so sad.'),('d_i','Close the lid.'),('d_o','Do the job.'),('d_u','It is a tub.'),('d_e','Go to bed.'),('d_a2','A big bag.'),('d_i2','He is a kid.')]
for n,t in J[int(sys.argv[1])::2]:
    a,sr=k.create(t,voice='af_heart',speed=.9,lang='en-us',trim=False); sf.write(f'raw/{n}.wav',a,sr)
