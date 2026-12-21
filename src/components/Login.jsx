// 시작 화면: 판타지 하늘 배경 + 큰 제목 + 정은샘의 안내 대사 → 반과 이름 입력
import { useEffect, useMemo, useState } from 'react'
import { listClasses, SERVER_MODE } from '../lib/api.js'
import { listRecent, forgetRecent, getSetting, setSetting } from '../lib/storage.js'
import { MASCOT_NAME } from './Mascot.jsx'
import Typewriter from './Typewriter.jsx'
import { startMusic, stopMusic, isMusicOn, setMusicOn } from '../lib/music.js'
import { play } from '../lib/sound.js'
import standing from '../assets/mascot/jeongeun-standing.webp'

// 정은샘의 소개 대사 (**굵게**는 강조 색)
const INTRO = [
  `어서 와요! 여기는 **반짝이는 문법 섬**이에요. 저는 여러분의 모험 안내자, **${MASCOT_NAME}**이에요.`,
  '섬마다 **문법 보물**이 숨어 있어요. 개념을 익히고 문제를 풀면 **별**을 모을 수 있어요.',
  '**보스 스테이지**를 통과하면 다음 섬이 열려요. 틀린 문제는 **오답노트**에 쏙 넣어 둘게요.',
  '자, **반**과 **이름**을 알려 주면 바로 출발해요! ✨',
]
const READY_LINE = '**반**을 고르고 **이름**을 써 주세요. 오늘도 반짝반짝 출발! ✨'

// **굵게**가 섞인 문장을 한 글자씩 써 주는 대사
function DialogLine({ text, onDone, instant }) {
  const parts = useMemo(
    () => text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((p) => (p.startsWith('**') ? { t: p.slice(2, -2), b: true } : { t: p, b: false })),
    [text],
  )
  const total = parts.reduce((n, p) => n + p.t.length, 0)
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const [n, setN] = useState(instant || reduced ? total : 0)

  useEffect(() => {
    if (instant) setN(total)
  }, [instant])
  useEffect(() => {
    if (n >= total) {
      onDone?.()
      return
    }
    const t = setTimeout(() => setN((x) => x + 1), 38)
    return () => clearTimeout(t)
  }, [n, total])

  let left = n
  return (
    <p className="dialog-text" aria-live="polite" aria-label={parts.map((p) => p.t).join('')}>
      <span aria-hidden="true">
        {parts.map((p, i) => {
          const shown = p.t.slice(0, Math.max(0, left))
          left -= p.t.length
          if (!shown) return null
          return p.b ? <strong key={i}>{shown}</strong> : <span key={i}>{shown}</span>
        })}
        {n < total && <span className="dialog-caret">▌</span>}
      </span>
    </p>
  )
}

// 하늘에 둥실 떠 있는 섬들 (단원 섬 이모지)
const FLOATERS = [
  ['🏝️', 40, 70, 2.4, 0],
  ['🌳', 54, 52, 1.5, 1.2],
  ['🌋', 33, 84, 1.7, 0.6],
  ['🌸', 6, 88, 1.3, 2],
  ['💎', 60, 30, 1.2, 1.6],
  ['⭐', 40, 14, 1.1, 0.3],
]

function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-stars" />
      <div className="scene-moon" />
      {FLOATERS.map(([e, x, y, s, d], i) => (
        <span key={i} className={'scene-float' + (y < 40 ? ' sky' : '')} style={{ left: `${x}%`, top: `${y}%`, fontSize: `${s}rem`, animationDelay: `${d}s` }}>
          {e}
        </span>
      ))}
      <svg className="scene-clouds" viewBox="0 0 1200 220" preserveAspectRatio="none">
        <path d="M0 140 Q60 90 130 120 Q190 70 270 110 Q340 60 420 105 Q500 70 570 112 Q650 66 730 108 Q810 72 880 114 Q960 70 1040 110 Q1110 80 1200 118 L1200 220 L0 220 Z" fill="#ffd6e8" opacity="0.55" />
        <path d="M0 170 Q80 128 160 158 Q240 118 330 152 Q420 116 500 156 Q590 120 680 158 Q770 122 860 160 Q950 124 1040 158 Q1120 130 1200 156 L1200 220 L0 220 Z" fill="#fff0f7" opacity="0.8" />
      </svg>
    </div>
  )
}

export default function Login({ onLogin, onTeacher }) {
  const [classes, setClasses] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [classId, setClassId] = useState(null)
  const [name, setName] = useState('')
  const [recent, setRecent] = useState(listRecent)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [music, setMusic] = useState(isMusicOn)
  // 처음 온 기기에서는 소개 대사부터, 본 적이 있으면 바로 입력 화면
  const [phase, setPhase] = useState(() => (getSetting('introSeen', false) ? 'login' : 'intro'))
  const [step, setStep] = useState(0)
  const [typed, setTyped] = useState(false)
  const [rush, setRush] = useState(false)

  const load = () => {
    setLoadError('')
    listClasses()
      .then(setClasses)
      .catch((e) => setLoadError(e.message))
  }
  useEffect(load, [])

  // 첫 화면에서는 배경 음악, 화면을 떠나면 천천히 꺼짐
  useEffect(() => {
    startMusic()
    return () => stopMusic()
  }, [])
  const toggleMusic = () => {
    setMusicOn(!music)
    setMusic(!music)
  }

  const toLogin = () => {
    setSetting('introSeen', true)
    setPhase('login')
  }
  const next = () => {
    play('tap')
    if (!typed) return setRush(true) // 쓰는 중이면 문장을 한 번에 보여 주기
    if (step < INTRO.length - 1) {
      setStep(step + 1)
      setTyped(false)
      setRush(false)
    } else toLogin()
  }
  const replay = () => {
    setStep(0)
    setTyped(false)
    setRush(false)
    setPhase('intro')
  }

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
  const last = step === INTRO.length - 1

  return (
    <div className={'start phase-' + phase}>
      <Scene />

      <header className="start-top">
        <span className="start-logo">🏝️ 중1 문법 어드벤처</span>
        <div className="start-tools">
          <button
            type="button"
            className={'round-btn music-btn' + (music ? ' on' : '')}
            onClick={toggleMusic}
            aria-pressed={music}
            aria-label={music ? '배경 음악 끄기' : '배경 음악 켜기'}
            title={music ? '배경 음악 끄기' : '배경 음악 켜기'}
          >
            {music ? '♫' : '🔇'}
          </button>
          <button type="button" className="glass-btn" onClick={onTeacher}>
            👩‍🏫 <span className="hide-sm">선생님 화면</span>
          </button>
        </div>
      </header>

      <section className="start-hero">
        <p className="eyebrow">중학교 1학년 영어 · 문법</p>
        <h1 className="start-title">
          중1 문법
          <br />
          어드벤처
        </h1>
        <Typewriter text="Fly me to the world!" />
        {phase === 'intro' ? (
          <div className="step-dots" aria-label={`안내 ${step + 1} / ${INTRO.length}`}>
            {INTRO.map((_, i) => (
              <span key={i} className={i === step ? 'on' : ''} />
            ))}
          </div>
        ) : (
          <button type="button" className="pill-btn" onClick={replay}>
            <span className="pill-icon">▶</span> 안내 다시 보기
          </button>
        )}
      </section>

      <img className="start-char" src={standing} alt={`안내자 ${MASCOT_NAME}`} draggable="false" />

      <div className="dialog">
        <span className="dialog-name">{MASCOT_NAME}</span>
        {phase === 'intro' ? (
          <DialogLine key={step} text={INTRO[step]} instant={rush} onDone={() => setTyped(true)} />
        ) : (
          <DialogLine key="ready" text={READY_LINE} />
        )}
      </div>

      {phase === 'intro' && (
        <div className="dialog-actions">
          <button type="button" className="next-btn" onClick={next}>
            {last && typed ? '출발하기' : '다음'} ▶
          </button>
          <button type="button" className="skip-btn" onClick={toLogin}>
            건너뛰기
          </button>
        </div>
      )}

      {phase === 'login' && (
        <div className="start-panel">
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
        </div>
      )}
    </div>
  )
}
