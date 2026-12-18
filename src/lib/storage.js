// 학습 기록 저장소
// 1차 개발: 이 기기의 브라우저(localStorage)에 저장합니다.
// 2차 개발: 같은 함수 이름을 유지한 채 Supabase(서버)에 저장하도록 바꿉니다.

const PREFIX = 'grammar-adventure'
const studentKey = (classId, name) => `${PREFIX}:student:${classId}:${name}`

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장 공간이 없거나 막혀 있어도 앱은 계속 동작합니다.
  }
}

export function newStudent(classId, name) {
  return {
    classId,
    name,
    points: 0,
    stages: {}, // 'u1-basic': { cleared, best, stars }
    solved: {}, // 한 번이라도 맞힌 문제: 'u1-basic-3': true
    wrong: {}, // 오답노트: 'u1-basic-3': { streak, addedAt }
    mastered: 0, // 오답노트에서 졸업한 문제 수
    createdAt: Date.now(),
    lastActive: Date.now(),
  }
}

export function loadStudent(classId, name) {
  return read(studentKey(classId, name), null) || newStudent(classId, name)
}

export function saveStudent(student) {
  const data = { ...student, lastActive: Date.now() }
  write(studentKey(student.classId, student.name), data)
  rememberRecent(student.classId, student.name)
  return data
}

// 이 기기에서 최근 로그인한 학생 (빠른 로그인 버튼용)
export function listRecent() {
  return read(`${PREFIX}:recent`, [])
}

function rememberRecent(classId, name) {
  const list = listRecent().filter((r) => !(r.classId === classId && r.name === name))
  list.unshift({ classId, name })
  write(`${PREFIX}:recent`, list.slice(0, 5))
}

export function forgetRecent(classId, name) {
  write(`${PREFIX}:recent`, listRecent().filter((r) => !(r.classId === classId && r.name === name)))
}

export function getCurrent() {
  return read(`${PREFIX}:current`, null)
}

export function setCurrent(value) {
  if (value) write(`${PREFIX}:current`, value)
  else localStorage.removeItem(`${PREFIX}:current`)
}

export function getSetting(name, fallback) {
  return read(`${PREFIX}:setting:${name}`, fallback)
}

export function setSetting(name, value) {
  write(`${PREFIX}:setting:${name}`, value)
}
