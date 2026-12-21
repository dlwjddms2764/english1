import { useEffect, useState } from 'react'
import { listClasses, SERVER_MODE } from '../lib/api.js'
import { listRecent, forgetRecent } from '../lib/storage.js'
import Mascot, { MASCOT_NAME } from './Mascot.jsx'
import Typewriter from './Typewriter.jsx'
import { startMusic, stopMusic, isMusicOn, setMusicOn } from '../lib/music.js'

export default function Login({ onLogin, onTeacher }) {
  const [classes, setClasses] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [classId, setClassId] = useState(null)
  const [name, setName] = useState('')
  const [recent, setRecent] = useState(listRecent)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [music, setMusic] = useState(isMusicOn)

  // 첫 화면에서는 배경 음악, 화면을 떠나면 천천히 꺼짐
  useEffect(() => {
    startMusic()
    return () => stopMusic()
  }, [])
  const toggleMusic = () => {
    setMusicOn(!music)
    setMusic(!music)
  }

  const load = () => {
    setLoadError('')
    listClasses()
      .then(setClasses)
      .catch((e) => setLoadError(e.message))
  }
  useEffect(load, [])

  const trimmed = name.trim().replace(/\s+/g, ' ')
  const cls = classes?.find((c) => c.id === classId)
  const valid = cls && trimmed.length >= 2 && trimmed.length <= 10

  const go = async (c, n) => {
    setBusy(true)
    setError('')
    try {
      await onLogin(c, n)
    } catch (e) {
      setError(e.message || '로그인하지 못했어요.')
      setBusy(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (valid && !busy) go(cls, trimmed)
  }

  // 최근 접속 목록 중 지금도 있는 반만 보여 주기
  const recentValid = classes ? recent.filter((r) => classes.some((c) => c.id === r.classId)) : []

  return (
    <div className="login">
      <div className="login-card">
        <button
          type="button"
          className={'music-btn' + (music ? ' on' : '')}
          onClick={toggleMusic}
          aria-pressed={music}
          aria-label={music ? '배경 음악 끄기' : '배경 음악 켜기'}
          title={music ? '배경 음악 끄기' : '배경 음악 켜기'}
        >
          {music ? '🎵' : '🔇'}
        </button>
        <Mascot mood="cheer" size={150} className="login-mascot" message={`안녕! 나는 ${MASCOT_NAME}이야. 같이 반짝이는 문법 섬으로 떠나 볼까? ✨`} />
        <h1>중1 문법 어드벤처</h1>
        <Typewriter text="Fly me to the world!" />

        {recentValid.length > 0 && (
          <div className="recent">
            <p className="label">이 기기에서 최근 접속</p>
            <div className="recent-list">
              {recentValid.map((r) => (
                <span key={r.classId + r.name} className="recent-item">
                  <button
                    type="button"
                    className="chip"
                    disabled={busy}
                    onClick={() => go(classes.find((c) => c.id === r.classId), r.name)}
                  >
                    {classes.find((c) => c.id === r.classId).name} {r.name}
                  </button>
                  <button
                    type="button"
                    className="chip-x"
                    aria-label={`${r.name} 목록에서 지우기`}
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
          {loadError ? (
            <div className="error-box">
              <p>{loadError}</p>
              <button type="button" className="btn small" onClick={load}>
                다시 시도
              </button>
            </div>
          ) : !classes ? (
            <p className="muted">반 목록을 불러오는 중…</p>
          ) : (
            <div className="class-grid">
              {classes.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={'class-btn' + (classId === c.id ? ' selected' : '')}
                  aria-pressed={classId === c.id}
                  onClick={() => setClassId(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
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
          {error && <p className="error-text">{error}</p>}
          <button className="btn primary big" disabled={!valid || busy}>
            {busy ? '들어가는 중…' : '모험 시작! 🚀'}
          </button>
        </form>
        <p className="note">
          {SERVER_MODE
            ? '같은 반, 같은 이름으로 들어오면 어느 기기에서든 기록이 이어져요.'
            : '체험 모드: 학습 기록이 이 기기에만 저장돼요.'}
        </p>
        <button type="button" className="btn ghost" onClick={onTeacher}>
          👩‍🏫 선생님 화면
        </button>
      </div>
    </div>
  )
}
