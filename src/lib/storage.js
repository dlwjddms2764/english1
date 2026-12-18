// 이 기기의 브라우저(localStorage)에 저장하는 기능 모음
// - 체험 모드: 모든 기록을 여기에 저장
// - 서버 모드: 서버에 보내기 전 임시 보관(인터넷이 끊겨도 기록이 사라지지 않도록)

const PREFIX = 'grammar-adventure'

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(`${PREFIX}:${key}`)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value))
  } catch {
    // 저장 공간이 없거나 막혀 있어도 앱은 계속 동작합니다.
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(`${PREFIX}:${key}`)
  } catch {
    // 무시
  }
}

// 이 기기에 저장된 키 목록 (prefix로 시작하는 것만)
export function keys(prefix) {
  const out = []
  try {
    const full = `${PREFIX}:${prefix}`
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(full)) out.push(k.slice(PREFIX.length + 1))
    }
  } catch {
    // 무시
  }
  return out
}

export const studentKey = (classId, name) => `student:${classId}:${name}`

export function newStudent(classId, className, name) {
  return {
    classId,
    className,
    name,
    points: 0,
    stages: {}, // 'u1-basic': { cleared, best, stars }
    solved: {}, // 한 번이라도 맞힌 문제: 'u1-basic-3': true
    wrong: {}, // 오답노트: 'u1-basic-3': { streak, addedAt }
    mastered: 0, // 오답노트에서 졸업한 문제 수
    stats: {}, // 문제별 기록: 'u1-basic-3': [시도 수, 틀린 수, 처음에 틀렸으면 1]
    bestCombo: 0, // 최고 연속 정답
    studyDays: [], // 학습한 날짜 'YYYY-MM-DD' (최근 60일)
    createdAt: Date.now(),
    lastActive: 0,
  }
}

// 예전 형식의 기록에 새 항목을 채워 넣기
export function normalizeStudent(data, classId, className, name) {
  return { ...newStudent(classId, className, name), ...data, classId, className, name }
}

// 이 기기에서 최근 로그인한 학생 (빠른 로그인 버튼용)
export const listRecent = () => read('recent', [])

export function rememberRecent(classId, className, name) {
  const list = listRecent().filter((r) => !(r.classId === classId && r.name === name))
  list.unshift({ classId, className, name })
  write('recent', list.slice(0, 5))
}

export function forgetRecent(classId, name) {
  write('recent', listRecent().filter((r) => !(r.classId === classId && r.name === name)))
}

export const getCurrent = () => read('current', null)
export const setCurrent = (value) => (value ? write('current', value) : remove('current'))

export const getSetting = (name, fallback) => read(`setting:${name}`, fallback)
export const setSetting = (name, value) => write(`setting:${name}`, value)
