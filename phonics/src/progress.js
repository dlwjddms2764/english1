import { store } from './audio.js'
import { order, zones } from './planets.js'

// 학습 기록. 1차에서는 이 기기에만 저장한다.
const K = { done: 'phonics-done', cleared: 'phonics-cleared', start: 'phonics-start', stats: 'phonics-stats', stamps: 'phonics-stamps', openAll: 'phonics-open-all', wear: 'phonics-wear', alpha: 'phonics-alpha' }
export const load = () => ({
  done: store.read(K.done) || [], // 완료한 행성(글자)
  cleared: store.read(K.cleared) || [], // 퀴즈를 통과한 구역 번호(0부터)
  start: store.read(K.start), // 진단 퀴즈로 정한 시작 구역. 아직 안 정했으면 null
  stats: store.read(K.stats) || {}, // 글자별 최근 답 { m: [1, 0, 1] } (1 = 첫 번에 맞힘)
  stamps: store.read(K.stamps) || [], // 출석한 날 'YYYY-MM-DD'
  alpha: store.read(K.alpha) || [], // 마친 알파벳 묶음 번호
  openAll: store.read(K.openAll) === true,
  wear: store.read(K.wear) || {}, // 우주 친구가 쓰고 있는 소품 { 자리: 소품 }
})
export const save = (key, value) => store.write(K[key], value)

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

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
