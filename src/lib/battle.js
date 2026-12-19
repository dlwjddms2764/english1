// 퀴즈 대결 규칙
import { UNITS } from '../data/units/index.js'

// 대결이 끝나면 반별 랭킹(학생 포인트)에 더해 주는 보너스
export const BATTLE_BONUS = {
  perCorrect: 10, // 맞힌 문제마다
  rank: [50, 30, 20], // 1·2·3등 추가 보너스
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
export function recordBattle(student, key, rank, correct) {
  if (student.battles?.[key]) return { student, bonus: 0 }
  const bonus = battleBonus(rank, correct)
  return {
    bonus,
    student: {
      ...student,
      points: (student.points || 0) + bonus,
      battles: { ...(student.battles || {}), [key]: { rank, correct, bonus, at: Date.now() } },
    },
  }
}
