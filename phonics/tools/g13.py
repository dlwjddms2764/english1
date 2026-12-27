# l, u, 글자 이름 E·H 다시: 여러 목소리와 여러 자리(단어 사이의 l, 따로 말한 '러', 짧은 u 단어)
import sys,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
J=[]
for v in ('af_heart','af_bella','bf_emma'):
    J+=[(f'Q_{v}_luh',v,'lˈʌ.',1),(f'Q_{v}_jelly',v,'It is jelly.',0)]
J+=[('Q_af_heart_lll',"af_heart",'lːːˈʌ.',1),('Q_af_heart_hello','af_heart','Hello, Lily.',0)]
for v in ('af_heart','af_bella','af_sarah'):
    J+=[(f'Q_{v}_uh',v,'ˈʌ.',1),(f'Q_{v}_bus',v,'It is a bus.',0),(f'Q_{v}_up',v,'Get, up.',0)]
J+=[('Q_af_heart_cut','af_heart','Cut, cut.',0),('Q_af_heart_us','af_heart','It is us.',0)]
for c,ph in (('e','ˈi'),('h','ˈAʧ')):
    J+=[(f'Q_n{c}_1','af_heart',f'ðə lˈɛɾəɹ, {ph}.',1),(f'Q_n{c}_2','af_heart',f'{c.upper()}, {c.upper()}, {c.upper()}.',0),(f'Q_n{c}_3','af_bella',f'ðə lˈɛɾəɹ, {ph}.',1)]
for n,v,t,ph in J[int(sys.argv[1])::3]:
    a,sr=k.create(t,voice=v,speed=.9,lang='en-gb' if v[0]=='b' else 'en-us',trim=False,is_phonemes=bool(ph)); sf.write(f'raw/{n}.wav',a,sr)
print(len(J))
