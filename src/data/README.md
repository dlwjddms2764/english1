# 콘텐츠 데이터 형식

단원마다 파일이 하나씩 있습니다: `src/data/units/unit1.js` ~ `unit8.js`.
내용을 고친 뒤에는 `npm run check-content`로 형식 오류를 검사합니다.

## 단원 파일 구조

```js
export default {
  id: 1,                       // 단원 번호
  title: 'be동사 현재형',        // 단원 제목
  subtitle: '인칭대명사와 am, are, is',
  island: '시작의 섬',           // 지도에 표시되는 섬 이름
  emoji: '🏝️',
  concept: [ /* 개념 설명 카드 */ ],
  questions: {
    check: [ /* 개념 확인 문제 3개 */ ],
    basic: [ /* 기초 연습 10개 */ ],
    advanced: [ /* 실력 다지기 10개 */ ],
    boss: [ /* 보스 스테이지 10개 */ ],
  },
}
```

## 개념 설명 카드

```js
{
  heading: '제목',
  text: '설명. **굵게** 쓴 부분은 색으로 강조됩니다.',
  table: { head: ['열1', '열2'], rows: [['a', 'b']] },     // 선택
  examples: [{ en: 'I **am** a student.', ko: '나는 학생이다.' }], // 선택
  tip: '참고 사항',                                        // 선택
}
```

## 문제 유형 4가지

모든 문제에는 `prompt`(지시문)와 `explanation`(한국어 해설)이 있어야 합니다.

### 객관식 `mc`
```js
{ type: 'mc', prompt: '빈칸에 알맞은 말을 고르세요.', sentence: 'She ___ my friend.',
  choices: ['am', 'are', 'is'], answer: 2, explanation: '...' }
```
- `answer`는 정답 보기의 순서 번호이며 **0부터** 셉니다 (첫 번째 보기 = 0).
- `sentence`는 생략할 수 있습니다.

### 빈칸 채우기 `blank`
```js
{ type: 'blank', prompt: '괄호 안의 동사를 알맞은 형태로 쓰세요.',
  sentence: 'He ___ (play) soccer.', answers: ['plays'], explanation: '...' }
```
- `sentence`에 빈칸 `___`이 정확히 1개 있어야 합니다.
- 정답이 여러 개면 `answers`에 모두 적습니다 (예: `["isn't", 'is not']`).
- 채점할 때 대소문자, 앞뒤 공백, 끝의 마침표는 구분하지 않습니다.

### 단어 배열 `order`
```js
{ type: 'order', prompt: '우리말에 맞게 단어를 배열하세요.', meaning: '너는 행복하니?',
  words: ['are', 'you', 'happy'], answers: ['are you happy'], end: '?', explanation: '...' }
```
- `words`: 학생에게 보여 줄 단어 카드 (앱이 순서를 섞어서 보여 줍니다).
- `answers`: 정답 순서. 단어 사이를 띄어 씁니다. 다른 어순도 맞으면 함께 적습니다.
- `end`: 문장 끝 문장부호 (`.` 또는 `?` 또는 `!`).
- 각 정답은 `words`의 단어를 빠짐없이 한 번씩 써야 합니다.

### 오류 수정 `fix`
```js
{ type: 'fix', prompt: '틀린 부분을 찾아 바르게 고치세요.', sentence: "She don't like milk.",
  wrong: "don't", answers: ["doesn't", 'does not'], explanation: '...' }
```
- 학생은 틀린 단어를 누른 뒤 고친 말을 입력합니다.
- `wrong`은 문장에 **딱 한 번** 나오는 낱말이어야 합니다 (문장부호 제외).
