import sys,os,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
W='six ten top bear hand nose net nut dog duck desk fish fan fox cat cup cap king key kite pig pen pizza goat gum gift lion lemon leg jam jet juice web water wolf rabbit robot ring van vest violin yo-yo yellow yogurt zebra zoo zero queen quiz quilt box noon zoom'.split() + ['tiger']
for w in W[int(sys.argv[1])::2]:
    a,sr=k.create(w+'.',voice='af_heart',speed=1.0,lang='en-us'); sf.write(f'raw/af_heart_{w}.wav',a,sr)
