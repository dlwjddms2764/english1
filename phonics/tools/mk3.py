# 2차 후보: h와 six, cup, cap. 단어만 따로 시키면 끝소리 뒤에 모음이 붙어("커퍼") 문장 속 단어를 잘라 쓴다. g5.py를 먼저 실행한다.
import mk2, soundfile as sf
R0 = mk2.R
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
mk2.cut('six', 'sent_six', .885, 1.41, .04); mk2.cut('cup', 'sent_cup', .94, 1.38, .03); mk2.cut('cap', 'sent_cap', .945, 1.43, .03)
mk2.R = lambda n: sf.read(f't0_{n}.wav')
mk2.cut('six-2', 'six', .09, .50, .03); mk2.cut('cup-2', 'cup', .06, .41, .015); mk2.cut('cap-2', 'cap', .06, .46, .015)
mk2.R = lambda n: sf.read(f'raw/full_{n}.wav')
mk2.cut('h-3', 'af_heart_huh', .38, .455, .02, .08); mk2.noise('h-4', 'af_heart_huh', .40, .45, .3)
mk2.noise('h-5', 'af_heart_house', .385, .43, .3); mk2.cut('h-6', 'af_bella_hat', .375, .44, .02, .08); mk2.cut('h-7', 'af_heart_huh', .38, .53, .05)
