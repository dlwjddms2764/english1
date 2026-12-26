import soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
for n,t,s in [('sent_soap','This is my soap.',.9),('sent2_soap','I need some, soap.',.9),('sent_ox','This is an ox.',.9),('sent2_ox','Look at the big, ox.',.9)]:
    a,sr=k.create(t,voice='af_heart',speed=s,lang='en-us',trim=False); sf.write(f'raw/{n}.wav',a,sr)
