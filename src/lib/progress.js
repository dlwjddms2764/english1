// 진도, 잠금 해제, 별, 포인트 계산
import { STAGES, STAR_RULES, POINTS, MASTER_STREAK } from '../data/config.js'
import { UNITS } from '../data/units/index.js'

export const stageId = (unitId, stageKey) => `u${unitId}-${stageKey}`
export const questionId = (unitId, stageKey, index) => `u${unitId}-${stageKey}-${index}`

export function parseQuestionId(id) {
  const [, unit, stage, index] = id.match(/^u(\d+)-(\w+)-(\d+)$/)
  return { unitId: Number(unit), stageKey: stage, index: Number(index) }
}

// 개념 익히기 스테이지의 문제는 'check' 묶음을 씁니다.
export const questionSetKey = (stageKey) => (stageKey === 'concept' ? 'check' : stageKey)

export function questionsFor(unit, stageKey) {
  const key = questionSetKey(stageKey)
  return unit.questions[key].map((q, i) => ({ ...q, id: questionId(unit.id, key, i), unitId: unit.id }))
}

export function findQuestion(id) {
  const { unitId, stageKey, index } = parseQuestionId(id)
  const unit = UNITS.find((u) => u.id === unitId)
  const q = unit?.questions[stageKey]?.[index]
  return q ? { ...q, id, unitId } : null
}

export function starsFor(percent, passPercent) {
  if (percent < passPercent) return 0
  if (percent >= STAR_RULES.three) return 3
  if (percent >= STAR_RULES.two) return 2
  return 1
}

export function isUnitUnlocked(student, unitIndex) {
  if (unitIndex === 0) return true
  const prev = UNITS[unitIndex - 1]
  return !!student.stages[stageId(prev.id, 'boss')]?.cleared
}

export function isStageUnlocked(student, unitIndex, stageIndex) {
  if (!isUnitUnlocked(student, unitIndex)) return false
  if (stageIndex === 0) return true
  const unit = UNITS[unitIndex]
  return !!student.stages[stageId(unit.id, STAGES[stageIndex - 1].key)]?.cleared
}

export function unitStars(student, unit) {
  return STAGES.reduce((sum, s) => sum + (student.stages[stageId(unit.id, s.key)]?.stars || 0), 0)
}

// 문제 하나를 풀 때마다 호출: 포인트와 오답노트를 갱신합니다.
// 반환: { student, gained, mastered }
export function recordAnswer(student, question, correct) {
  const s = { ...student, solved: { ...student.solved }, wrong: { ...student.wrong } }
  let gained = 0
  let mastered = false

  if (correct && !s.solved[question.id]) {
    s.solved[question.id] = true
    gained += POINTS.firstCorrect
  }

  const note = s.wrong[question.id]
  if (!correct) {
    s.wrong[question.id] = { streak: 0, addedAt: note?.addedAt || Date.now() }
  } else if (note) {
    const streak = note.streak + 1
    if (streak >= MASTER_STREAK) {
      delete s.wrong[question.id]
      s.mastered = (s.mastered || 0) + 1
      gained += POINTS.wrongMastered
      mastered = true
    } else {
      s.wrong[question.id] = { ...note, streak }
    }
  }

  s.points += gained
  return { student: s, gained, mastered }
}

// 스테이지를 끝까지 풀었을 때 호출
// 반환: { student, percent, stars, passed, firstClear, bonus }
export function recordStage(student, unit, stageKey, correctCount, total) {
  const stage = STAGES.find((x) => x.key === stageKey)
  const id = stageId(unit.id, stageKey)
  const prev = student.stages[id] || { cleared: false, best: 0, stars: 0 }
  const percent = Math.round((correctCount / total) * 100)
  const passed = percent >= stage.pass
  const stars = starsFor(percent, stage.pass)

  let bonus = 0
  const firstClear = passed && !prev.cleared
  if (firstClear) bonus += POINTS.stageClear
  if (stars === 3 && prev.stars < 3) bonus += POINTS.threeStars

  const next = {
    cleared: prev.cleared || passed,
    best: Math.max(prev.best, percent),
    stars: Math.max(prev.stars, stars),
  }
  return {
    student: { ...student, points: student.points + bonus, stages: { ...student.stages, [id]: next } },
    percent,
    stars,
    passed,
    firstClear,
    bonus,
  }
}
