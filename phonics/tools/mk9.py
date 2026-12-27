# 이중자음 은하: g14.py 0·1·2를 먼저 실행한다. 자르는 위치는 스펙트럼 그림에서 정했다.
import mk2, numpy as np, soundfile as sf, pyworld as pw
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
def stretch(out, w, a, hold, b, dur, o=.08):
    """a~b를 자르되 hold=(시작, 끝) 구간만 dur초로 늘인다 (mk8.py와 같다)"""
    x, sr = mk2.R(w); x = x.astype(float); f0, t = pw.harvest(x, sr, f0_floor=90, f0_ceil=400); sp = pw.cheaptrick(x, f0, t, sr); ap = pw.d4c(x, f0, t, sr)
    m = np.r_[np.arange(a, hold[0], .005), np.linspace(hold[0], hold[1], int(dur / .005)), np.arange(hold[1], b, .005)]
    i = np.clip((m / .005).round().astype(int), 0, len(f0) - 1)
    mk2.save(mk2.fade(pw.synthesize(f0[i].copy(), sp[i].copy(order='C'), ap[i].copy(order='C'), sr), sr, .02, o), sr, out)
def start(n, near, far):
    """마지막 단어 앞의 가장 조용한 곳"""
    x, sr = mk2.R(n); e = np.where(abs(x) > .008)[0][-1] / sr; t = np.arange(e - near, e - far, .004)
    return t[np.argmin([np.sqrt((x[int((a-.005)*sr):int((a+.005)*sr)]**2).mean()) for a in t])], e
def whole(n):
    x, sr = mk2.R(n); k = np.where(abs(x) > .008)[0]; return k[0] / sr - .01, k[-1] / sr
def main():
    last = 'ship shop chip clock kick'.split()  # 단어만 말하면 끝에 모음이 붙어 문장에서만 자른다
    for w in 'ship shoe shop chair cheese lunch chin chip three bath tooth thumb this that clock kick song'.split():
        a, e = start('E2_' + w, *((.5, .36) if w in ('ship', 'shoe', 'three', 'thumb') else (.6, .36)))
        mk2.cut(w if w in last else w + '-2', 'E2_' + w, a, e + .04, .03)
        if w not in last: a, e = whole('E1_' + w); mk2.cut(w, 'E1_' + w, a, e + .04, .03)
    mk2.cut('sh-1', 'S_fish', 1.035, 1.215, .06, .1); mk2.noise('sh-2', 'S_wash', 1.05, 1.15, .5)
    mk2.cut('ch-1', 'E1_lunch', .705, .88, .06, .1); mk2.cut('ch-2', 'E1_chair', whole('E1_chair')[0], .478, .02, .1)
    mk2.noise('th-1', 'E1_thumb', .385, .435, .45); mk2.cut('th-2', 'S_teeth', 1.115, 1.275, .04, .08); mk2.cut('th-3', 'E1_thumb', .375, .53, .05, .1)
    stretch('th2-1', 'E1_this', .375, (.392, .42), .47, .2); mk2.hum('th2-2', 'E1_this', .392, .422, .4)
    mk2.hum('ng-1', 'S_sing', 1.10, 1.17, .45); mk2.cut('ng-2', 'S_sing', .98, 1.21, .05); stretch('ng-3', 'S_sing', 1.03, (1.09, 1.17), 1.2, .3)
if __name__ == '__main__': main()
