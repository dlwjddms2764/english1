import { useEffect, useState } from 'react'
import { Stars } from './IslandView.jsx'
import { play } from '../lib/sound.js'
import Mascot, { line } from './Mascot.jsx'

export default function Result({ title, correct, total, percent, stars, passed, passPercent, bonus, firstClear, isWrongNote, onRetry, onNext, nextLabel, onBack, backLabel }) {
  const celebrate = isWrongNote ? correct > 0 : passed
  const [message] = useState(() => (isWrongNote ? '복습 최고! 오답노트가 점점 가벼워지고 있어!' : line(passed ? 'pass' : 'fail')))
  useEffect(() => play(celebrate ? 'clear' : 'fail'), [celebrate])
  return (
    <div className="result">
      {celebrate && (
        <div className="confetti" aria-hidden="true">
          {'🎉⭐✨🎊⭐✨🎉🎊'.split('').filter((c) => c.trim()).map((c, i) => (
            <span key={i} style={{ '--i': i }}>
              {c}
            </span>
          ))}
        </div>
      )}
      <p className="muted">{title}</p>
      <h2 className="result-title">{isWrongNote ? '오답노트 복습 완료!' : passed ? (firstClear ? '스테이지 통과! 🎉' : '통과! 👏') : '조금만 더 힘내요! 💪'}</h2>
      <Mascot mood={celebrate ? 'cheer' : 'sad'} size={100} message={message} className="result-mascot" />
      {!isWrongNote && <Stars count={stars} size="big" />}
      <p className="score">
        <span className="score-num">{percent}</span>점
      </p>
      <p>
        {total}문제 중 <strong>{correct}문제</strong> 정답
      </p>
      {!isWrongNote && !passed && passPercent > 0 && <p className="muted">{passPercent}점 이상이면 다음 단계가 열려요. 틀린 문제는 오답노트에 저장됐어요.</p>}
      {bonus > 0 && <p className="bonus">보너스 +{bonus}⭐</p>}
      <div className="result-actions">
        {onNext && (
          <button className="btn primary big" onClick={onNext}>
            {nextLabel}
          </button>
        )}
        <button className="btn big" onClick={onRetry}>
          다시 하기 🔄
        </button>
        <button className="btn ghost" onClick={onBack}>
          {backLabel}
        </button>
      </div>
    </div>
  )
}
