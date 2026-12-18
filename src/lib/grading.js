// 채점 규칙: 대소문자, 앞뒤 공백, 끝의 마침표·물음표는 구분하지 않습니다.

export function normalize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.?!,]+$/, '')
    .trim()
}

// 낱말 앞뒤의 문장부호 제거 ("milk." → "milk")
export const stripPunct = (word) => word.replace(/^[^\w']+|[^\w']+$/g, '')

const matchesAny = (input, answers) => answers.some((a) => normalize(a) === normalize(input))

// response 형태
//   mc:    { choice: 2 }
//   blank: { text: 'plays' }
//   order: { words: ['are', 'you', 'happy'] }
//   fix:   { index: 1, text: "doesn't" }
export function grade(question, response) {
  switch (question.type) {
    case 'mc':
      return response.choice === question.answer
    case 'blank':
      return matchesAny(response.text, question.answers)
    case 'order':
      return matchesAny(response.words.join(' '), question.answers)
    case 'fix': {
      const tokens = question.sentence.split(/\s+/)
      const picked = stripPunct(tokens[response.index] ?? '')
      return picked === question.wrong && matchesAny(response.text, question.answers)
    }
    default:
      return false
  }
}

// 해설 화면에 보여 줄 정답 문장
export function correctAnswerText(question) {
  switch (question.type) {
    case 'mc':
      return question.choices[question.answer]
    case 'blank':
      return question.answers.join(' / ')
    case 'order': {
      const s = question.answers[0]
      return s.charAt(0).toUpperCase() + s.slice(1) + question.end
    }
    case 'fix':
      return `${question.wrong} → ${question.answers.join(' / ')}`
    default:
      return ''
  }
}
