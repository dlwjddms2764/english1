import { BADGES } from '../data/badges.js'
import { earnedBadges } from '../lib/progress.js'

export default function Badges({ student, onBack, onGames }) {
  const earned = new Set(earnedBadges(student).map((b) => b.id))
  return (
    <div className="badges">
      <button className="back" onClick={onBack}>
        ← 지도
      </button>
      <h2>🎖️ 나의 배지</h2>
      <p className="muted">
        {BADGES.length}개 중 {earned.size}개를 모았어요.
      </p>
      {onGames && (
        <button className="btn games-entry" onClick={onGames}>
          🎮 배지 1개 = 게임권 2장! 보너스 게임하러 가기
        </button>
      )}
      <ul className="badge-grid">
        {BADGES.map((b) => {
          const on = earned.has(b.id)
          return (
            <li key={b.id} className={'badge-card' + (on ? ' on' : '')}>
              <span className="badge-icon" aria-hidden="true">
                {on ? b.icon : '🔒'}
              </span>
              <span className="badge-name">{b.name}</span>
              <span className="badge-desc">{b.desc}</span>
              <span className="sr-only">{on ? '받음' : '아직 못 받음'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
