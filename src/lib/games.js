// 보너스 게임: 배지 1개마다 게임권 2장. 게임 점수는 포인트·랭킹에 넣지 않고 최고 기록만 남깁니다.
import { earnedBadges } from './progress.js'

export const TICKETS_PER_BADGE = 2

export function gameInfo(student) {
  const g = student.games || {}
  const earned = earnedBadges(student).length
  const used = g.used || 0
  return {
    earned,
    used,
    tickets: Math.max(0, earned * TICKETS_PER_BADGE - used),
    best: g.best || {},
  }
}

// 게임권 1장 쓰기 (남은 게임권이 없으면 null)
export function spendTicket(student, gameId) {
  if (gameInfo(student).tickets < 1) return null
  const g = student.games || {}
  return {
    ...student,
    games: {
      ...g,
      used: (g.used || 0) + 1,
      plays: { ...(g.plays || {}), [gameId]: ((g.plays || {})[gameId] || 0) + 1 },
    },
  }
}

// 한 판이 끝났을 때 최고 기록 저장
export function recordGameScore(student, gameId, score) {
  const g = student.games || {}
  const best = g.best || {}
  const isRecord = score > (best[gameId] || 0)
  if (!isRecord) return { student, isRecord: false }
  return { student: { ...student, games: { ...g, best: { ...best, [gameId]: score } } }, isRecord: true }
}
