import sys,soundfile as sf
from kokoro_onnx import Kokoro
v=sys.argv[1];k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
ws=('moon milk map mouse sun ball hat house sock bus ten tea home room mom' if v=='af_heart' else 'home mom moon').split()
for w in ws:
    a,sr=k.create(w+'.',voice=v,speed=1.0,lang='en-us'); sf.write(f'raw/{v}_{w}.wav',a,sr)
