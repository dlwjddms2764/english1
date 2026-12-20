import { UNITS } from '../data/units/index.js'
import { STAGES } from '../data/config.js'
import { isStageUnlocked, stageId } from '../lib/progress.js'

export function Stars({ count, size = '' }) {
  return (
    <span className={'stars ' + size} aria-label={`별 ${count}개`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < count ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  )
}

export default function IslandView({ student, unitIndex, unlockAll, onStart, onBack }) {
  const unit = UNITS[unitIndex]
  return (
    <div className="island-view">
      <button className="back" onClick={onBack}>
        ← 지도
      </button>
      <div className="island-hero">
        <span className="hero-emoji">{unit.emoji}</span>
        <div>
          <p className="muted">
            {unit.id}단원 · {unit.island}
          </p>
          <h2>{unit.title}</h2>
          <p>{unit.subtitle}</p>
        </div>
      </div>
      <ol className="stage-path">
        {STAGES.map((stage, si) => {
          const open = isStageUnlocked(student, unitIndex, si, unlockAll)
          const rec = student.stages[stageId(unit.id, stage.key)]
          return (
            <li key={stage.key}>
              <button
                className={'stage st-' + stage.key + (open ? '' : ' locked') + (rec?.cleared ? ' cleared' : '') + (stage.key === 'boss' ? ' boss' : '')}
                disabled={!open}
                onClick={() => onStart(stage.key)}
              >
                <span className="stage-icon">{open ? stage.icon : '🔒'}</span>
                <span className="stage-body">
                  <span className="stage-name">
                    {si + 1}. {stage.name}
                  </span>
                  <span className="stage-meta">
                    {!open
                      ? '앞 단계를 통과하면 열려요'
                      : rec
                        ? `최고 ${rec.best}점${rec.cleared ? ' · 통과' : ''}`
                        : stage.pass
                          ? `${stage.pass}점 이상이면 통과`
                          : '설명을 읽고 확인 문제 풀기'}
                  </span>
                </span>
                {open && <Stars count={rec?.stars || 0} />}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
