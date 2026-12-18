import { useState } from 'react'
import { CLASSES } from '../data/config.js'
import { listRecent, forgetRecent } from '../lib/storage.js'
import Mascot, { MASCOT_NAME } from './Mascot.jsx'

export default function Login({ onLogin }) {
  const [classId, setClassId] = useState('')
  const [name, setName] = useState('')
  const [recent, setRecent] = useState(listRecent)
  const trimmed = name.trim().replace(/\s+/g, ' ')
  const valid = classId && trimmed.length >= 2 && trimmed.length <= 10

  const submit = (e) => {
    e.preventDefault()
    if (valid) onLogin(classId, trimmed)
  }

  return (
    <div className="login">
      <div className="login-card">
        <Mascot mood="cheer" size={110} className="login-mascot" message={`안녕! 나는 선장 ${MASCOT_NAME}야. 같이 문법 섬을 정복하자!`} />
        <h1>중1 문법 어드벤처</h1>

        {recent.length > 0 && (
          <div className="recent">
            <p className="label">이 기기에서 최근 접속</p>
            <div className="recent-list">
              {recent.map((r) => (
                <span key={r.classId + r.name} className="recent-item">
                  <button type="button" className="chip" onClick={() => onLogin(r.classId, r.name)}>
                    {r.classId} {r.name}
                  </button>
                  <button
                    type="button"
                    className="chip-x"
                    aria-label={`${r.classId} ${r.name} 목록에서 지우기`}
                    onClick={() => {
                      forgetRecent(r.classId, r.name)
                      setRecent(listRecent())
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={submit}>
          <p className="label">우리 반</p>
          <div className="class-grid">
            {CLASSES.map((c) => (
              <button
                type="button"
                key={c}
                className={'class-btn' + (classId === c ? ' selected' : '')}
                aria-pressed={classId === c}
                onClick={() => setClassId(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="label" htmlFor="name">
            이름
          </label>
          <input
            id="name"
            className="text-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력하세요"
            maxLength={10}
            autoComplete="off"
          />
          <button className="btn primary big" disabled={!valid}>
            모험 시작! 🚀
          </button>
        </form>
        <p className="note">같은 반, 같은 이름으로 들어오면 기록이 이어져요. 지금은 학습 기록이 이 기기에 저장돼요.</p>
      </div>
    </div>
  )
}
