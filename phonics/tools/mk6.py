# /l/ 다시 만들기: af_heart의 첫 l은 어두워서(400/1100Hz) /w/(430/970Hz)처럼 들렸다. g11.py의 영국식 목소리(약 380/1750Hz)를 쓴다.
import mk2, soundfile as sf
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
mk2.cut('l-4', 'L_bf_emma_let', .235, .405, .035)       # l에 이어 모음이 아주 조금
mk2.hum('l-5', 'L_bf_emma_lip', .30, .355, .45)         # l만 길게
mk2.cut('l-6', 'L_bf_isabella_lip', .225, .395, .035)
mk2.hum('l-7', 'L_bf_isabella_let', .25, .33, .45)
