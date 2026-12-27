# 단모음 검수에서 다시 만들기로 한 l, u, 글자 이름 E·H (g11.py, g13.py를 먼저 실행한다)
import mk2, numpy as np, soundfile as sf, pyworld as pw
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
def stretch(out, w, a, hold, b, dur, o=.08):
    """a~b를 자르되 hold=(시작, 끝) 구간만 dur초로 늘인다. 앞뒤는 원래 속도 그대로"""
    x, sr = mk2.R(w); x = x.astype(float); f0, t = pw.harvest(x, sr, f0_floor=90, f0_ceil=400); sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
    m = np.r_[np.arange(a, hold[0], .005), np.linspace(hold[0], hold[1], int(dur / .005)), np.arange(hold[1], b, .005)]
    i = np.clip((m / .005).round().astype(int), 0, len(f0) - 1)
    mk2.save(mk2.fade(pw.synthesize(f0[i].copy(), sp[i].copy(order='C'), ap[i].copy(order='C'), sr), sr, .02, o), sr, out)
mk2.cut('l-8', 'Q_bf_emma_luh', .235, .56, .1)                      # '러'처럼 l + 짧은 모음
stretch('l-9', 'Q_bf_emma_luh', .25, (.275, .335), .5, .35)          # l을 길게, 끝에 모음 살짝
mk2.cut('l-10', 'L_bf_isabella_lip', .225, .47, .08)                 # '리'처럼
stretch('l-11', 'L_bf_emma_let', .225, (.26, .34), .47, .3)          # '레'처럼, l을 길게
mk2.cut('u-4', 'Q_af_sarah_uh', .535, .79, .05)                      # 모음만 말한 것
mk2.cut('u-5', 'Q_af_sarah_up', .785, .95, .04)                      # up에서
mk2.cut('u-6', 'Q_af_sarah_bus', .945, 1.11, .04)                    # bus에서
mk2.hum('u-7', 'Q_af_sarah_uh', .58, .68, .5)                        # 길게 늘인 것
mk2.cut('name-e', 'Q_ne_1', .96, 1.31, .05); mk2.cut('name-e-2', 'Q_ne_2', 1.05, 1.42, .05)
mk2.cut('name-h', 'Q_nh_1', .892, 1.36, .05); mk2.cut('name-h-2', 'Q_nh_2', .995, 1.44, .05)
