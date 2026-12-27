# 단모음 은하: g7~g9.py를 먼저 실행한다. 모음 구간은 fm.py로 포먼트를 재서 정했다.
import mk2, numpy as np, soundfile as sf
mk2.R = lambda n: sf.read(f'raw/{n}.wav')
def gap(n, want):
    """마지막 단어 앞의 빈틈(가장 조용한 곳)을 찾는다. want: 끝에서 거꾸로 살펴볼 범위(초)"""
    x, sr = mk2.R(n); end = np.where(abs(x) > .008)[0][-1] / sr
    t = np.arange(end - want[0], end - want[1], .004)
    e = np.array([np.sqrt((x[int((a-.006)*sr):int((a+.006)*sr)]**2).mean()) for a in t])
    return t[e.argmin()], end, e.min()
# 단어별 [끝-길이] 탐색 범위
W = dict(apple=(.58,.42), ant=(.52,.36), igloo=(.62,.46), octopus=(.76,.6), umbrella=(.72,.56), egg=(.52,.36), pin=(.45,.35), lip=(.46,.36), mop=(.6,.4), bed=(.6,.4), hot=(.6,.4))
def main():
    late = {'mop': .035, 'hot': .03} # 앞말의 t가 터지는 소리를 건너뛴다
    for w, r in W.items():
        a, b, e = gap('w_' + w, r); a += late.get(w, 0); print(w, 'cut', round(a, 3), round(b, 3), 'quietest', round(e, 4)); mk2.cut(w, 'w_' + w, a, b + .04, .03)
    # 두 번째 후보: 모음으로 시작하면 단어만 말한 것, 나머지는 "This is my ○○."에서
    for w in 'apple ant igloo octopus umbrella egg'.split():
        x, sr = mk2.R('i_' + w); k = np.where(abs(x) > .008)[0]; mk2.cut(w + '-2', 'i_' + w, k[0] / sr - .02, k[-1] / sr + .04, .03)
    for w, r in dict(pin=(.45, .33), bed=(.46, .34), hot=(.56, .4)).items():
        a, b, e = gap('v_' + w, r); print(w + '-2', 'cut', round(a, 3), round(b, 3)); mk2.cut(w + '-2', 'v_' + w, a, b + .04, .03)
    for w, a in dict(mop=.915, lip=.945).items():
        x, sr = mk2.R('v_' + w); mk2.cut(w + '-2', 'v_' + w, a, np.where(abs(x) > .008)[0][-1] / sr + .04, .03)
    V = {'a': ('d_a', 1.09, 1.18, 1.06, 1.25), 'i': ('d_i', .93, .99, .9, 1.09), 'o': ('c_o', .96, 1.04, .92, 1.1), 'u': ('d_u', .98, 1.07, .97, 1.13), 'e': ('d_e', .79, .84, .77, .95)}
    for v, (n, a, b, c, d) in V.items():
        mk2.hum(v + '-1', n, a, b, .4); mk2.hum(v + '-2', n, a, b, .7); mk2.cut(v + '-3', n, c, d, .04)
if __name__ == '__main__': main()
