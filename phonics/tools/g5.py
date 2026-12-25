import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
v=sys.argv[1]
for w in 'six cup cap hat house hand huh'.split():
    a,sr=k.create(w+'.',voice=v,speed=1.0,lang='en-us',trim=False); sf.write(f'raw/full_{v}_{w}.wav',a,sr)
if v=='af_heart':
    for w,t in {'six':'The number is six.','cup':'This is my cup.','cap':'This is my cap.'}.items():
        a,sr=k.create(t,voice=v,speed=.9,lang='en-us',trim=False); sf.write(f'raw/sent_{w}.wav',a,sr)
