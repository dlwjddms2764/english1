import { useCallback, useEffect, useState } from 'react'
import Login from './components/Login.jsx'
import Header from './components/Header.jsx'
import WorldMap from './components/WorldMap.jsx'
import IslandView from './components/IslandView.jsx'
import Concept from './components/Concept.jsx'
import Quiz from './components/Quiz.jsx'
import Result from './components/Result.jsx'
import WrongNote from './components/WrongNote.jsx'
import Ranking from './components/Ranking.jsx'
import Badges from './components/Badges.jsx'
import Toast from './components/Toast.jsx'
import Teacher from './components/Teacher.jsx'
import BattlePlay from './components/BattlePlay.jsx'
import BonusGames from './components/BonusGames.jsx'
import { gameInfo } from './lib/games.js'
import { recordBattle } from './lib/battle.js'
import { UNITS } from './data/units/index.js'
import { STAGES } from './data/config.js'
import { getCurrent, setCurrent, getSetting, setSetting } from './lib/storage.js'
import { loginStudent, saveStudent } from './lib/api.js'
import { questionsFor, recordAnswer, recordStage, earnedBadges } from './lib/progress.js'
import { setSoundEnabled, play } from './lib/sound.js'

// 화면(screen) 종류
//   map | island | concept | quiz | result | wrongnote | ranking | badges | battle | games
export default function App() {
  const [mode, setMode] = useState(() => (location.hash === '#teacher' ? 'teacher' : 'student'))
  const [student, setStudent] = useState(null)
  const [unlockAll, setUnlockAll] = useState(false)
  const [restoring, setRestoring] = useState(() => !!getCurrent())
  const [screen, setScreen] = useState({ name: 'map' })
  const [toasts, setToasts] = useState([])
  const [bigText, setBigText] = useState(() => getSetting('bigText', false))
  const [soundOn, setSoundOn] = useState(() => getSetting('sound', true))

  useEffect(() => {
    setSoundEnabled(soundOn)
    setSetting('sound', soundOn)
  }, [soundOn])

  useEffect(() => {
    document.documentElement.classList.toggle('big-text', bigText)
    setSetting('bigText', bigText)
  }, [bigText])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, mode])

  // 주소 끝에 #teacher를 붙이면 교사 화면으로
  useEffect(() => {
    const onHash = () => setMode(location.hash === '#teacher' ? 'teacher' : 'student')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const login = async (cls, name) => {
    const res = await loginStudent(cls, name)
    setCurrent({ classId: cls.id, className: cls.name, name })
    setUnlockAll(res.unlockAll)
    setStudent(res.student)
    setScreen({ name: 'map' })
  }

  // 새로 고침해도 로그인 상태 유지
  useEffect(() => {
    const cur = getCurrent()
    if (!cur) return
    login({ id: cur.classId, name: cur.className || cur.classId }, cur.name)
      .catch(() => setCurrent(null))
      .finally(() => setRestoring(false))
  }, [])

  const logout = () => {
    setCurrent(null)
    setStudent(null)
  }

  const goTeacher = () => {
    setMode('teacher')
    history.replaceState(null, '', '#teacher')
  }
  const goStudent = () => {
    setMode('student')
    history.replaceState(null, '', location.pathname + location.search)
  }

  const dismissToast = useCallback(() => setToasts((t) => t.slice(1)), [])

  if (mode === 'teacher') return <Teacher onExit={goStudent} />
  if (restoring) return <div className="loading">🏝️ 불러오는 중…</div>
  if (!student) return <Login onLogin={login} onTeacher={goTeacher} />

  // 기록이 바뀔 때마다: 저장하고, 새로 받은 배지가 있으면 알림
  const update = (next) => {
    const before = new Set(earnedBadges(student).map((b) => b.id))
    const fresh = earnedBadges(next).filter((b) => !before.has(b.id))
    const saved = { ...next, lastActive: Date.now() }
    setStudent(saved)
    saveStudent(saved)
    if (fresh.length) {
      setToasts((t) => [...t, ...fresh])
      setTimeout(() => play('combo'), 600)
    }
  }

  const goMap = () => setScreen({ name: 'map' })
  const openUnit = (unitIndex) => setScreen({ name: 'island', unitIndex })

  const startStage = (unitIndex, stageKey) => {
    if (stageKey === 'concept') setScreen({ name: 'concept', unitIndex })
    else startQuiz(unitIndex, stageKey)
  }

  const startQuiz = (unitIndex, stageKey) => {
    const unit = UNITS[unitIndex]
    setScreen({ name: 'quiz', unitIndex, stageKey, questions: questionsFor(unit, stageKey), run: Date.now() })
  }

  const startWrongNote = (questions) => setScreen({ name: 'quiz', wrongNote: true, questions, run: Date.now() })

  const onAnswer = (q, correct, combo) => {
    const res = recordAnswer(student, q, correct, combo)
    update(res.student)
    return res
  }

  // 다음 스테이지(또는 다음 섬)로 가는 버튼
  const nextStep = (unitIndex, stageKey) => {
    const si = STAGES.findIndex((s) => s.key === stageKey)
    if (si < STAGES.length - 1) {
      const n = STAGES[si + 1]
      return { label: `다음: ${n.name} →`, go: () => startStage(unitIndex, n.key) }
    }
    if (unitIndex < UNITS.length - 1) {
      return { label: `다음 섬으로 → ${UNITS[unitIndex + 1].island}`, go: () => openUnit(unitIndex + 1) }
    }
    return { label: '🏆 모든 섬 정복! 지도 보기', go: goMap }
  }

  const header = (
    <Header
      student={student}
      wrongCount={Object.keys(student.wrong).length}
      badgeCount={earnedBadges(student).length}
      onRanking={() => setScreen({ name: 'ranking' })}
      onBadges={() => setScreen({ name: 'badges' })}
      bigText={bigText}
      onToggleText={() => setBigText(!bigText)}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn(!soundOn)}
      onHome={goMap}
      onWrongNote={() => setScreen({ name: 'wrongnote' })}
      onLogout={logout}
    />
  )

  let body = null
  const s = screen
  if (s.name === 'map') body = <WorldMap student={student} unlockAll={unlockAll} onOpenUnit={openUnit} onBattle={() => setScreen({ name: 'battle' })} tickets={gameInfo(student).tickets} onGames={() => setScreen({ name: 'games' })} />
  else if (s.name === 'island')
    body = <IslandView student={student} unitIndex={s.unitIndex} unlockAll={unlockAll} onStart={(k) => startStage(s.unitIndex, k)} onBack={goMap} />
  else if (s.name === 'concept')
    body = <Concept unit={UNITS[s.unitIndex]} onStartCheck={() => startQuiz(s.unitIndex, 'concept')} onBack={() => openUnit(s.unitIndex)} />
  else if (s.name === 'quiz') {
    const unit = s.wrongNote ? null : UNITS[s.unitIndex]
    const stage = s.wrongNote ? null : STAGES.find((x) => x.key === s.stageKey)
    const title = s.wrongNote ? '📒 오답노트 복습' : `${unit.id}단원 · ${stage.name}`
    body = (
      <Quiz
        key={s.run}
        title={title}
        questions={s.questions}
        onAnswer={onAnswer}
        onQuit={() => (s.wrongNote ? setScreen({ name: 'wrongnote' }) : openUnit(s.unitIndex))}
        onFinish={(correct, total) => {
          if (s.wrongNote) {
            setScreen({ name: 'result', wrongNote: true, title, correct, total, percent: Math.round((correct / total) * 100) })
            return
          }
          const res = recordStage(student, unit, s.stageKey, correct, total)
          update(res.student)
          setScreen({ name: 'result', unitIndex: s.unitIndex, stageKey: s.stageKey, title, correct, total, ...res, passPercent: stage.pass })
        }}
      />
    )
  } else if (s.name === 'result') {
    if (s.wrongNote) {
      const left = Object.keys(student.wrong).length
      body = (
        <Result
          {...s}
          isWrongNote
          onRetry={() => setScreen({ name: 'wrongnote' })}
          onNext={null}
          onBack={goMap}
          backLabel={`지도로 (남은 오답 ${left}개)`}
        />
      )
    } else {
      const nx = nextStep(s.unitIndex, s.stageKey)
      body = (
        <Result
          {...s}
          onRetry={() => startStage(s.unitIndex, s.stageKey)}
          onNext={s.passed ? nx.go : null}
          nextLabel={nx.label}
          onBack={() => openUnit(s.unitIndex)}
          backLabel={`${UNITS[s.unitIndex].island}으로`}
        />
      )
    }
  } else if (s.name === 'wrongnote') body = <WrongNote student={student} onStart={startWrongNote} onBack={goMap} />
  else if (s.name === 'ranking') body = <Ranking student={student} onBack={goMap} />
  else if (s.name === 'badges') body = <Badges student={student} onBack={goMap} onGames={() => setScreen({ name: 'games' })} />
  else if (s.name === 'games') body = <BonusGames student={student} update={update} onBack={goMap} />
  else if (s.name === 'battle')
    body = (
      <BattlePlay
        student={student}
        onBack={goMap}
        onFinish={(key, rank, correct, team) => {
          const res = recordBattle(student, key, rank, correct, team)
          if (res.bonus) update(res.student)
        }}
      />
    )

  return (
    <div className="app">
      {header}
      <main className="main">{body}</main>
      {toasts[0] && <Toast key={toasts[0].id} badge={toasts[0]} onDone={dismissToast} />}
    </div>
  )
}
