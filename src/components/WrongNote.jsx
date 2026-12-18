import { UNITS } from '../data/units/index.js'
import { MASTER_STREAK } from '../data/config.js'
import { findQuestion } from '../lib/progress.js'
import RichText from './RichText.jsx'

const SESSION_SIZE = 15

export default function WrongNote({ student, onStart, onBack }) {
  const items = Object.entries(student.wrong)
    .map(([id, note]) => ({ q: findQuestion(id), note }))
    .filter((x) => x.q)
  const byUnit = UNITS.map((u) => ({ unit: u, items: items.filter((x) => x.q.unitId === u.id) })).filter((g) => g.items.length)

  const start = (list) => onStart(list.slice(0, SESSION_SIZE).map((x) => x.q))

  return (
    <div className="wrong-note">
      <button className="back" onClick={onBack}>
        ← 지도
      </button>
      <h2>📒 오답노트</h2>
      <p className="muted">
        틀린 문제가 모여 있어요. {MASTER_STREAK}번 연속으로 맞히면 졸업! 지금까지 졸업한 문제: {student.mastered || 0}개
      </p>
      {items.length === 0 ? (
        <div className="empty">
          <p className="empty-emoji">🌈</p>
          <p>오답노트가 비어 있어요. 멋져요!</p>
        </div>
      ) : (
        <>
          <button className="btn primary big" onClick={() => start([...items].sort(() => Math.random() - 0.5))}>
            전체 다시 풀기 ({Math.min(items.length, SESSION_SIZE)}문제)
          </button>
          {byUnit.map(({ unit, items: list }) => (
            <section key={unit.id} className="wn-unit">
              <div className="wn-unit-head">
                <h3>
                  {unit.emoji} {unit.id}단원 {unit.title} <span className="muted">({list.length})</span>
                </h3>
                <button className="btn small" onClick={() => start(list)}>
                  이 단원만 풀기
                </button>
              </div>
              <ul className="wn-list">
                {list.map(({ q, note }) => (
                  <li key={q.id}>
                    <span className="en">
                      <RichText text={q.type === 'order' ? q.meaning : q.sentence || q.prompt} />
                    </span>
                    <span className="streak" aria-label={`연속 정답 ${note.streak}번`}>
                      {Array.from({ length: MASTER_STREAK }, (_, i) => (i < note.streak ? '●' : '○')).join('')}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
