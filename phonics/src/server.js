import { store } from './audio.js'
import { order, zones } from './planets.js'
import { dayKey } from './dates.js'

// 연습용 가짜 서버. 모든 것이 이 기기의 저장소에만 있고, 인터넷으로는 아무것도 보내지 않는다.
// 진짜 서버를 붙일 때는 아래 함수의 이름과 돌려주는 모양을 그대로 두고 이 파일만 바꾼다.
export const PRACTICE = true
const KEY = 'phonics-fake-2'
// 서버에 저장하는 것은 동의서에 적은 항목뿐이다: 학년과 반, 이름이나 별명, 학습 기록, 마지막 학습일
const FIELDS = ['done', 'cleared', 'start', 'stats', 'stamps', 'alpha', 'wear', 'now']

const day = (ago) => { const d = new Date(); d.setDate(d.getDate() - ago); return dayKey(d) }
// 가짜 학습 기록: 행성 n개를 마쳤고 weak 글자를 자주 틀리며, ago일 전에 마지막으로 공부한 학생
function sample(n, weak, ago) {
  const done = order.slice(0, n)
  return {
    done, start: 0, alpha: [0, 1, 2, 3, 4], wear: {}, now: null,
    cleared: [...zones.keys()].filter((z) => zones[z].ids.every((id) => done.includes(id))),
    stats: Object.fromEntries(done.map((id, i) => [id, weak.includes(id) ? [1, 0, 0, 1, 0, i % 2] : [1, 1, i % 4 ? 1 : 0, 1, 1, 1]])),
    stamps: [...Array(Math.ceil(n * 0.6))].map((_, i) => day(ago + i + Math.floor(i / 3) * 2)).reverse(),
  }
}
const seed = () => ({
  classes: [{ id: 'c1', grade: 3, room: 1 }, { id: 'c3', grade: 3, room: 2 }, { id: 'c4', grade: 4, room: 1 }, { id: 'c2', grade: 4, room: 2 }],
  students: [
    ['c1', '토끼', 12, ['b', 'f'], 0], ['c1', '번개', 27, ['e', 'i'], 0], ['c1', '고래', 8, ['b'], 1], ['c1', '별사탕', 21, ['v', 'r'], 2],
    ['c1', '호두', 5, ['s'], 11], ['c1', '구름', 15, ['b', 'l', 'f'], 3], ['c1', '파도', 24, ['e', 'v'], 1], ['c1', '새싹', 0],
    ['c2', '로켓', 40, ['ea'], 0], ['c2', '여우', 31, ['th', 'ch', 'i'], 1], ['c2', '달님', 30, ['th', 'sh', 'e'], 0], ['c2', '도토리', 26, ['i', 'e'], 5],
    ['c2', '나비', 35, ['th', 'u_e'], 2], ['c2', '펭귄', 18, ['l', 'r'], 14],
    ['c3', '참새', 11, ['f'], 0], ['c3', '바람', 16, ['g', 'b'], 1], ['c3', '하늘', 7, [], 4],
    ['c4', '다람쥐', 29, ['sh', 'e'], 1], ['c4', '우주', 22, ['v'], 0], ['c4', '연필', 25, ['i'], 8],
  ].map(([classId, nick, n, weak, ago]) => ({ classId, nick, last: n ? day(ago) : null, p: n ? sample(n, weak, ago) : null })),
})

let data = null
const read = () => (data = store.read(KEY) || data || seed())
const write = (next) => { data = next; store.write(KEY, next) }
export const tidy = (s) => s.normalize('NFC').trim().replace(/\s+/g, ' ')
const is = (classId, nick) => (s) => s.classId === classId && s.nick === nick

// 학생
export const className = (c) => `${c.grade}학년 ${c.room}반`
export const listClasses = async () => [...read().classes].sort((a, b) => a.grade - b.grade || a.room - b.room)
export const findStudent = async (classId, nick) => read().students.find(is(classId, tidy(nick))) || null
// 처음 온 학생을 명단에 넣는다. 이미 있으면 그대로 둔다.
export async function joinStudent(classId, nick) {
  await addStudents(classId, [nick])
  return findStudent(classId, nick)
}
// 명단에 있을 때만 저장한다. 선생님이 지운 학생의 기록이 되살아나지 않는다.
export async function saveStudent(classId, nick, p) {
  const d = read()
  if (!d.students.some(is(classId, nick))) return false
  const kept = Object.fromEntries(FIELDS.map((k) => [k, p[k]]))
  write({ ...d, students: d.students.map((s) => (is(classId, nick)(s) ? { ...s, p: kept, last: dayKey() } : s)) })
  return true
}

// 선생님
export const listStudents = async (classId) => read().students.filter((s) => s.classId === classId)
export async function addClass(grade, room) {
  const d = read(), id = `c${Date.now()}`
  write({ ...d, classes: [...d.classes, { id, grade, room }] })
  return id
}
export async function removeClass(id) {
  const d = read()
  write({ classes: d.classes.filter((c) => c.id !== id), students: d.students.filter((s) => s.classId !== id) })
}
// 이미 있는 이름은 건너뛰고, 새로 넣은 이름만 돌려준다
export async function addStudents(classId, nicks) {
  const d = read()
  const fresh = [...new Set(nicks.map(tidy).filter(Boolean))].filter((n) => !d.students.some(is(classId, n)))
  write({ ...d, students: [...d.students, ...fresh.map((nick) => ({ classId, nick, last: null, p: null }))] })
  return fresh
}
export async function removeStudent(classId, nick) {
  const d = read()
  write({ ...d, students: d.students.filter((s) => !is(classId, nick)(s)) })
}
export async function clearRecord(classId, nick) {
  const d = read()
  write({ ...d, students: d.students.map((s) => (is(classId, nick)(s) ? { ...s, p: null, last: null } : s)) })
}
export const resetPractice = async () => write(seed())
