import { useEffect, useState } from 'react'
import { ranking } from '../lib/api.js'

const MEDAL = ['🥇', '🥈', '🥉']

export default function Ranking({ student, onBack }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  const load = () => {
    setError('')
    ranking(student.classId)
      .then(setRows)
      .catch((e) => setError(e.message))
  }
  useEffect(load, [student.classId])

  // 같은 점수는 같은 순위
  let rank = 0
  let prev = null
  const ranked = (rows || []).map((r, i) => {
    if (r.points !== prev) rank = i + 1
    prev = r.points
    return { ...r, rank }
  })
  const me = ranked.find((r) => r.name === student.name)

  return (
    <div className="ranking">
      <button className="back" onClick={onBack}>
        ← 지도
      </button>
      <h2>🏆 {student.className} 랭킹</h2>
      {me && (
        <p className="my-rank">
          나는 <strong>{me.rank}등</strong> ({ranked.length}명 중) · ⭐ {me.points.toLocaleString()}
        </p>
      )}
      {error && (
        <div className="error-box">
          <p>{error}</p>
          <button className="btn small" onClick={load}>
            다시 시도
          </button>
        </div>
      )}
      {!rows && !error && <p className="muted">불러오는 중…</p>}
      {rows && (
        <ol className="rank-list">
          {ranked.map((r) => (
            <li key={r.name} className={(r.name === student.name ? 'me ' : '') + (r.rank <= 3 ? 'top' : '')}>
              <span className="rank-num">{MEDAL[r.rank - 1] || r.rank}</span>
              <span className="rank-name">{r.name}</span>
              <span className="rank-points">⭐ {r.points.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="note">포인트는 문제를 처음 맞혔을 때, 스테이지를 처음 통과했을 때 쌓여요.</p>
    </div>
  )
}
