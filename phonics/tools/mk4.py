# six 대신 쓰는 soap, ox. g6.py를 먼저 실행한다.
import mk2, soundfile as sf
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
mk2.cut('soap', 'sent_soap', .925, 1.43, .04); mk2.cut('soap-2', 'sent2_soap', 1.03, 1.55, .04)
mk2.cut('ox', 'sent_ox', .965, 1.48, .04); mk2.cut('ox-2', 'sent2_ox', 1.07, 1.6, .04)
