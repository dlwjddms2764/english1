import { store } from './audio.js'
import { order, zones } from './planets.js'
import { saveStudent } from './server.js'
export { dayKey } from './dates.js'

// 학습 기록. 이름 없이 하면 이 기기에만, 반과 이름으로 들어오면 서버에도 저장한다.
const K = { done: 'phonics-done', cleared: 'phonics-cleared', start: 'phonics-start', stats: 'phonics-stats', stamps: 'phonics-stamps', openAll: 'phonics-open-all', wear: 'phonics-wear', alpha: 'phonics-alpha', now: 'phonics-now' }
export const empty = () => ({
  done: [], // 완료한 행성(글자)
  cleared: [], // 퀴즈를 통과한 구역 번호(0부터)
  start: null, // 진단 퀴즈로 정한 시작 구역. 아직 안 정했으면 null
  stats: {}, // 글자별 최근 답 { m: [1, 0, 1] } (1 = 첫 번에 맞힘)
  stamps: [], // 출석한 날 'YYYY-MM-DD'
  alpha: [], // 마친 알파벳 묶음 번호
  wear: {}, // 우주 친구가 쓰고 있는 소품 { 자리: 소품 }
  now: null, // 하던 활동 { id, step, top }
})

// 지금 하는 사람: null(아직) | { guest: true } | { classId, className, nick }
const WHO = 'phonics-who', MINE = 'phonics-student' // MINE: 들어와 있는 학생 기록의 기기 사본
let who = store.read(WHO)
let mine = store.read(MINE) || {}
export const getWho = () => who
export function setWho(next, record) {
  who = next; mine = record || {}
  store.write(WHO, who); store.write(MINE, next?.nick ? mine : null) // 나가면 기기 사본을 지운다
}

export function load() {
  const saved = who?.nick ? mine : Object.fromEntries(Object.keys(empty()).map((k) => [k, store.read(K[k])]))
  const p = empty()
  for (const k of Object.keys(p)) if (saved[k] !== null && saved[k] !== undefined) p[k] = saved[k]
  return { ...p, openAll: store.read(K.openAll) === true } // openAll은 이 기기의 설정
}
export function save(key, value) {
  if (!who?.nick || key === 'openAll') return store.write(K[key], value)
  mine = { ...mine, [key]: value }
  store.write(MINE, mine)
  saveStudent(who.classId, who.nick, { ...empty(), ...mine })
}

// 시작 구역까지는 모두 열려 있고, 그다음은 앞 구역의 퀴즈를 통과해야 열린다
export const isOpen = (p, z) => p.openAll || z <= (p.start || 0) || p.cleared.includes(z - 1)
export const planetsDone = (p, z) => zones[z].ids.every((id) => p.done.includes(id))
export const quizOpen = (p, z) => isOpen(p, z) && (p.openAll || planetsDone(p, z))

// 다음에 할 일: 시작 구역부터 보고, 다 끝나면 앞 구역의 남은 행성을 권한다
export function nextUp(p) {
  const from = p.start || 0
  for (const z of [...zones.keys()].slice(from).concat([...zones.keys()].slice(0, from))) {
    if (!isOpen(p, z)) continue
    const id = zones[z].ids.find((i) => !p.done.includes(i))
    if (id) return { id }
    if (!p.cleared.includes(z)) return { quiz: z }
  }
  return null
}

const RECENT = 6
export const addAnswer = (stats, id, ok) => ({ ...stats, [id]: [...(stats[id] || []), ok ? 1 : 0].slice(-RECENT) })
// 최근 6번 중 3번 이상 답한 글자만 판단한다
export function strengths(stats) {
  const good = [], more = []
  for (const id of order) {
    const a = stats[id] || []
    if (a.length < 3) continue
    ;(a.reduce((x, y) => x + y, 0) / a.length >= 0.8 ? good : more).push(id)
  }
  return { good, more }
}
