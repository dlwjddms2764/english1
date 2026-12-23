import { useEffect, useState } from 'react'
import { play, stopAll, store } from './audio.js'
import { planets } from './planets.js'
import { Friend, Picture, Planet, Rocket, Speaker } from './components/Pictures.jsx'
import Listen from './components/Listen.jsx'
import Trace from './components/Trace.jsx'
import Choose from './components/Choose.jsx'
import Review from './components/Review.jsx'

const planet = planets.m
const STEPS = ['말하기', '쓰기', '글자 찾기', '그림 찾기']
const TITLE = { letter: '어떤 글자의 소리일까요?', sound: '이 글자의 소리는 무엇일까요?', picture: '같은 소리로 시작하는 그림은?' }

export default function App() {
  // step: 0 = 시작, 1~4 = 활동, 5 = 완료
  const [step, setStep] = useState(0)
  const [saved, setSaved] = useState(store.read('phonics-step') || 0)
  const [guide, setGuide] = useState(store.read('phonics-guide') !== false)
  const [review, setReview] = useState(location.hash === '#review')

  const go = (s) => {
    stopAll(); setStep(s); window.scrollTo(0, 0)
    if (s > 0) { const k = s >= 5 ? 0 : s; setSaved(k); store.write('phonics-step', k) }
    if (s === 5) play({ say: '축하해요! 엠 글자 카드를 받았어요.' }, 'm', 'moon')
  }
  const openReview = (on) => { stopAll(); setReview(on); history.replaceState(null, '', on ? '#review' : '#home'); window.scrollTo(0, 0) }
  const toggle = () => { stopAll(); store.write('phonics-guide', !guide); setGuide(!guide) }

  useEffect(() => { const h = () => setReview(location.hash === '#review'); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])

  if (review) return <Review onBack={() => openReview(false)} />

  if (step === 0) return (
    <main className="home">
      <div className="scene"><Planet letter="m" /><Rocket /></div>
      <h1>파닉스 우주 탐험대</h1>
      <p>오늘은 m 행성으로 가요. 어떤 소리가 날까요?</p>
      <button className="next" onClick={() => go(saved || 1)}>{saved ? '이어서 하기' : '출발!'}</button>
      {saved > 0 && <button className="link" onClick={() => go(1)}>처음부터 하기</button>}
      <button className="link" onClick={() => openReview(true)}>선생님용 소리 검수</button>
    </main>
  )

  if (step === 5) return (
    <main className="finish">
      <h1>m 행성 탐험 완료!</h1>
      <button className="card" onClick={() => play('m', 'moon')} aria-label="m 카드 소리 듣기">
        <span className="letters" lang="en">M m</span><Picture word="moon" /><span className="word" lang="en"><b>m</b>oon</span><span className="chip"><Speaker />누르면 소리가 나요</span>
      </button>
      <svg className="cheer" viewBox="-40 -58 80 88" aria-hidden="true"><Friend happy /></svg>
      <p>글자 카드 1장을 받았어요.</p>
      <button className="next" onClick={() => go(1)}>한 번 더 하기</button>
      <button className="link" onClick={() => go(0)}>처음 화면으로</button>
    </main>
  )

  return (
    <main className="activity">
      <header>
        <button className="soft" onClick={() => go(0)}>나가기</button>
        <ol>{STEPS.map((s, i) => <li key={s} className={i + 1 < step ? 'past' : i + 1 === step ? 'now' : ''} aria-current={i + 1 === step ? 'step' : undefined}>{s}</li>)}</ol>
        <button className="soft" aria-pressed={guide} onClick={toggle}>안내 말 {guide ? '켜짐' : '꺼짐'}</button>
      </header>
      {step === 1 && <Listen planet={planet} onDone={() => go(2)} />}
      {step === 2 && <Trace planet={planet} onDone={() => go(3)} />}
      {step === 3 && <Choose key="letters" planet={planet} title={TITLE} questions={planet.letterQuiz} onDone={() => go(4)} />}
      {step === 4 && <Choose key="pictures" planet={planet} title={TITLE} questions={planet.pictureQuiz} onDone={() => go(5)} />}
    </main>
  )
}
