# 알파벳 이름 (A=에이). 글자 하나만 말하면 흔들리므로 발음기호로 지정한다
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
N=dict(a='ˈA',b='bˈi',c='sˈi',d='dˈi',e='ˈi',f='ˈɛf',g='ʤˈi',h='ˈAʧ',i='ˈI',j='ʤˈA',k='kˈA',l='ˈɛl',m='ˈɛm',n='ˈɛn',o='ˈO',p='pˈi',q='kjˈu',r='ˈɑɹ',s='ˈɛs',t='tˈi',u='jˈu',v='vˈi',w='dˈʌbᵊlju',x='ˈɛks',y='wˈI',z='zˈi')
for c in list(N)[int(sys.argv[1])::3]:
    a,sr=k.create(N[c]+'.',voice='af_heart',speed=.9,lang='en-us',trim=False,is_phonemes=True); sf.write(f'raw/N_{c}.wav',a,sr)
