import { useEffect, useState } from 'react'
import Login from './components/Login.jsx'
import Header from './components/Header.jsx'
import WorldMap from './components/WorldMap.jsx'
import IslandView from './components/IslandView.jsx'
import Concept from './components/Concept.jsx'
import Quiz from './components/Quiz.jsx'
import Result from './components/Result.jsx'
import WrongNote from './components/WrongNote.jsx'
import { UNITS } from './data/units/index.js'
import { STAGES } from './data/config.js'
import { loadStudent, saveStudent, getCurrent, setCurrent, getSetting, setSetting } from './lib/storage.js'
import { questionsFor, recordAnswer, recordStage } from './lib/progress.js'
import { setSoundEnabled } from './lib/sound.js'

// 화면(screen) 종류
//   map | island | concept | quiz | result | wrongnote
export default function App() {
  const [student, setStudent] = useState(() => {
    const cur = getCurrent()
    return cur ? loadStudent(cur.classId, cur.name) : null
  })
  const [screen, setScreen] = useState({ name: 'map' })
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
  }, [screen])

  const update = (next) => setStudent(saveStudent(next))

  const login = (classId, name) => {
    const s = loadStudent(classId, name)
    setCurrent({ classId, name })
    setStudent(saveStudent(s))
    setScreen({ name: 'map' })
  }

  const logout = () => {
    setCurrent(null)
    setStudent(null)
  }

  if (!student) return <Login onLogin={login} />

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

  const onAnswer = (q, correct) => {
    const res = recordAnswer(student, q, correct)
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
  if (s.name === 'map') body = <WorldMap student={student} onOpenUnit={openUnit} />
  else if (s.name === 'island')
    body = <IslandView student={student} unitIndex={s.unitIndex} onStart={(k) => startStage(s.unitIndex, k)} onBack={goMap} />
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

  return (
    <div className="app">
      {header}
      <main className="main">{body}</main>
    </div>
  )
}
