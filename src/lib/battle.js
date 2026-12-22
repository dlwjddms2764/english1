// 퀴즈 대결 규칙
import { UNITS } from '../data/units/index.js'

// 대결이 끝나면 반별 랭킹(학생 포인트)에 더해 주는 보너스
export const BATTLE_BONUS = {
  perCorrect: 10, // 맞힌 문제마다
  rank: [50, 30, 20], // 1·2·3등 추가 보너스
}

// 팀전의 팀 이름과 색 (팀 번호 0~3)
export const TEAMS = [
  { name: '불꽃팀', emoji: '🔥', color: '#ff5b6e' },
  { name: '파도팀', emoji: '🌊', color: '#3fa9f5' },
  { name: '새싹팀', emoji: '🌱', color: '#34b86f' },
  { name: '번개팀', emoji: '⚡', color: '#f2a900' },
]
export const TEAM_NAME_MAX = 10
// 선생님이 지은 팀 이름(names)이 있으면 그것을, 없으면 기본 이름을 씁니다.
export const teamName = (t, names) => (names?.[t] || '').trim() || TEAMS[t]?.name || ''
export const teamLabel = (t, names) => (TEAMS[t] ? `${TEAMS[t].emoji} ${teamName(t, names)}` : '')

// 팀 점수를 높은 순서로 (같은 점수면 같은 등수)
export function rankTeams(teamScores) {
  const list = (teamScores || []).filter((t) => t.members > 0)
  return list
    .map((t) => ({ ...t, rank: list.filter((o) => o.score > t.score).length + 1 }))
    .sort((a, b) => b.score - a.score || a.team - b.team)
}

// 고른 단원들의 객관식 문제 중에서 무작위로 count개를 뽑습니다.
export function pickQuestions(unitIds, count) {
  const pool = availableQuestions(unitIds)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

export function availableQuestions(unitIds) {
  const out = []
  for (const u of UNITS.filter((x) => unitIds.includes(x.id))) {
    for (const [stage, qs] of Object.entries(u.questions)) {
      qs.forEach((q, i) => {
        if (q.type !== 'mc') return
        out.push({
          id: `u${u.id}-${stage}-${i}`,
          unit: u.id,
          prompt: q.prompt,
          sentence: q.sentence || '',
          choices: q.choices,
          answer: q.answer,
          explanation: q.explanation,
        })
      })
    }
  }
  return out
}

export function battleBonus(rank, correct) {
  return correct * BATTLE_BONUS.perCorrect + (BATTLE_BONUS.rank[rank - 1] || 0)
}

// 대결 결과를 학생 기록에 한 번만 반영합니다 (같은 대결 코드로 두 번 받지 않음).
// 팀전이면 rank는 우리 팀의 등수입니다.
export function recordBattle(student, key, rank, correct, team = false) {
  if (student.battles?.[key]) return { student, bonus: 0 }
  const bonus = battleBonus(rank, correct)
  return {
    bonus,
    student: {
      ...student,
      points: (student.points || 0) + bonus,
      battles: { ...(student.battles || {}), [key]: { rank, correct, bonus, at: Date.now(), ...(team ? { team: true } : {}) } },
    },
  }
}
