# 파닉스 우주 탐험대

초등 3~4학년용 파닉스 웹앱. 기획은 [PRD.md](PRD.md)에 있다. 지금은 **1차(자음 은하)**까지 만들었다.

```bash
cd phonics
npm install     # 처음 한 번만
npm run dev     # 화면에 나오는 주소를 브라우저로 열기
npm run build   # 배포용 파일 만들기 → dist 폴더
```

| 위치 | 내용 |
|---|---|
| `src/planets.js` | 글자별 단어, 획순, 문제 |
| `src/pictures.json` | 그림 (Microsoft Fluent Emoji, MIT 라이선스) |
| `src/audio/` | 소리 파일 (만드는 방법: `tools/README.md`) |
| `src/progress.js` | 학습 기록, 구역 열기 규칙, 잘하는 소리 계산 |
| `src/audio.js` | 소리 재생 |
| `src/components/` | 활동 화면, 그림, 선생님용 소리 검수 화면(주소 끝에 `#review`) |

녹음은 https 주소나 localhost에서만 된다. 녹음한 소리는 저장하거나 보내지 않는다.
