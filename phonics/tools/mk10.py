# 장모음 은하 단어: g16.py 0·1·2를 먼저 실행한다. 장모음 소리는 글자 이름(name-a 등)을 그대로 쓴다.
import mk9, mk2
for w in 'cake lake bike rope cube'.split():
    a, e = mk9.start('E2_' + w, .56, .36); a = .974 if w == 'lake' else a + .02 * (w == 'rope')  # lake는 앞말의 t 바로 뒤에서 시작한다
    print(w, round(a, 3), round(e, 3)); mk2.cut(w, 'E2_' + w, a, e + .04, .03)
for w in 'game wave five home mule cute rain train tail mail day say play tray bee tree feet sea leaf tea boat coat'.split():
    a, e = mk9.whole('E1_' + w); mk2.cut(w, 'E1_' + w, a, e + .04, .03)
