import { UNITS } from '../data/units/index.js'
import { STAGES } from '../data/config.js'
import { useState } from 'react'
import { isUnitUnlocked, unitStars, stageId } from '../lib/progress.js'
import Mascot, { line } from './Mascot.jsx'

export default function WorldMap({ student, unlockAll, onOpenUnit, onBattle, onGames, tickets = 0 }) {
  const maxStars = STAGES.length * 3
  const clearedUnits = UNITS.filter((u) => student.stages[stageId(u.id, 'boss')]?.cleared).length
  const [message] = useState(() => (clearedUnits === UNITS.length ? '모든 섬을 정복했어! 너는 진짜 문법 선장이야! 🏆' : line('map')))

  return (
    <div className="map">
      <Mascot mood="happy" message={message} className="map-mascot" />
      <div className="map-head">
        <h2>모험 지도</h2>
        <p className="muted">
          정복한 섬 {clearedUnits} / {UNITS.length}
        </p>
      </div>
      <div className="map-actions">
        {onBattle && (
          <button className="btn battle-entry" onClick={onBattle}>
            ⚔️ 퀴즈 대결 참가
          </button>
        )}
        {onGames && (
          <button className="btn games-entry" onClick={onGames}>
            🎮 보너스 게임{tickets > 0 && <span className="ticket-chip">🎟️ {tickets}</span>}
          </button>
        )}
      </div>
      <ol className="map-path">
        {UNITS.map((unit, i) => {
          const open = isUnitUnlocked(student, i, unlockAll)
          const stars = unitStars(student, unit)
          const done = student.stages[stageId(unit.id, 'boss')]?.cleared
          return (
            <li key={unit.id} className={'map-stop ' + (i % 2 ? 'right' : 'left')}>
              <button
                className={'island' + (open ? '' : ' locked') + (done ? ' done' : '')}
                disabled={!open}
                onClick={() => onOpenUnit(i)}
                aria-label={`${unit.id}단원 ${unit.title}${open ? '' : ', 잠김'}`}
              >
                <span className="island-emoji">{open ? unit.emoji : '🔒'}</span>
                <span className="island-num">{unit.id}단원</span>
                <span className="island-name">{unit.island}</span>
                <span className="island-title">{unit.title}</span>
                {open && (
                  <span className="island-stars" aria-label={`별 ${stars}개`}>
                    ★ {stars}/{maxStars}
                  </span>
                )}
                {done && <span className="flag">🚩</span>}
              </button>
            </li>
          )
        })}
      </ol>
      {UNITS.length < 8 && <p className="note">준비 중인 섬이 있어요.</p>}
    </div>
  )
}
