// 행성(글자)별 학습 내용. 글자를 늘릴 때는 이 파일에 항목을 더한다.
// 소리와 그림 이름은 src/audio, src/components/Pictures.jsx 의 이름과 같다.
export const planets = {
  m: {
    lower: 'm',
    upper: 'M',
    words: ['moon', 'milk', 'map'],
    hint: '입술을 꼭 다물고, 콧소리로 길게 소리 내 보세요.',

    // 따라 쓰기: 획마다 SVG 경로 하나 (화면 크기 300 x 260)
    strokes: {
      upper: ['M70 40 V220', 'M70 40 L150 170 L230 40 V220'],
      lower: ['M60 100 V220 V150 C60 90 150 90 150 150 V220 V150 C150 90 240 90 240 150 V220'],
    },

    // 활동 3. kind 'letter': 소리를 듣고 글자 고르기 / 'sound': 글자를 보고 소리 고르기
    letterQuiz: [
      { kind: 'letter', answer: 'm', options: ['m', 's', 't'] },
      { kind: 'sound', answer: 'm', options: ['s', 'm', 't'] },
      { kind: 'letter', answer: 'm', options: ['t', 'm', 's'], upper: true },
      { kind: 'sound', answer: 'm', options: ['t', 's', 'm'] },
      { kind: 'sound', answer: 'm', options: ['m', 't', 's'], upper: true },
    ],

    // 활동 4. 같은 첫소리 그림 찾기
    pictureQuiz: [
      { answer: 'moon', options: ['sun', 'moon', 'hat'] },
      { answer: 'milk', options: ['milk', 'ball', 'house'] },
      { answer: 'map', options: ['sock', 'bus', 'map'] },
      { answer: 'mouse', options: ['ball', 'mouse', 'sun'] },
    ],
  },
}
