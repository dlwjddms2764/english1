import { useEffect, useState } from 'react'
import { play, stopAll, store } from './audio.js'
import { letterQuiz, order, pictureQuiz, planets, zones } from './planets.js'
import { Friend, Picture, Planet, Rocket, Speaker, Word } from './components/Pictures.jsx'
import Listen from './components/Listen.jsx'
import Trace from './components/Trace.jsx'
import Choose from './components/Choose.jsx'
import Review from './components/Review.jsx'

const STEPS = ['말하기', '쓰기', '글자 찾기', '그림 찾기']
const TITLE = { letter: '어떤 글자의 소리일까요?', sound: '이 글자의 소리는 무엇일까요?', picture: '같은 소리로 시작하는 그림은?', pictureEnd: '같은 소리로 끝나는 그림은?' }
const colorOf = (id) => zones.find((z) => z.ids.includes(id)).color

const Card = ({ id }) => {
  const p = planets[id]
  return (
    <button className="card" onClick={() => play(p.sound, p.words[0])} aria-label={`${id} 카드 소리 듣기`}>
      <span className="letters" lang="en">{p.show.join(' ')}</span><Picture word={p.words[0]} /><Word word={p.words[0]} planet={p} />
    </button>
  )
}

export default function App() {
  // view: home | map | album | review | play | finish
  const [view, setView] = useState(location.hash === '#review' ? 'review' : 'home')
  const [now, setNow] = useState(store.read('phonics-now')) // 하던 활동 { id, step: 1~4 }
  const [done, setDone] = useState(store.read('phonics-done') || [])
  const [guide, setGuide] = useState(store.read('phonics-guide') !== false)
  const [quiz, setQuiz] = useState(null)

  const show = (v) => { stopAll(); setView(v); history.replaceState(null, '', `#${v}`); window.scrollTo(0, 0) }
  const save = (n) => { setNow(n); store.write('phonics-now', n) }
  const go = (id, step) => {
    if (step === 3) setQuiz(letterQuiz(id))
    if (step === 4) setQuiz(pictureQuiz(id))
    save({ id, step }); show('play')
  }
  const complete = () => {
    const id = now.id
    if (!done.includes(id)) { const d = [...done, id]; setDone(d); store.write('phonics-done', d) }
    show('finish'); store.write('phonics-now', null)
    play({ say: '축하해요! 글자 카드를 받았어요.' }, planets[id].sound, planets[id].words[0])
  }
  const toggle = () => { stopAll(); store.write('phonics-guide', !guide); setGuide(!guide) }

  useEffect(() => { const h = () => location.hash === '#review' && setView('review'); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])

  if (view === 'review') return <Review onBack={() => show('home')} />

  const upNext = order.find((id) => !done.includes(id)) || 'm'
  const resume = now && planets[now.id] && view !== 'finish'

  if (view === 'home') return (
    <main className="home">
      <div className="scene"><Planet letter={resume ? now.id : upNext} /><Rocket /></div>
      <h1>파닉스 우주 탐험대</h1>
      <p>{done.length ? `글자 카드를 ${done.length}장 모았어요.` : '글자 행성을 찾아 떠나요. 어떤 소리가 날까요?'}</p>
      {resume && <button className="next" onClick={() => go(now.id, now.step)}>{planets[now.id].show[1]} 이어서 하기</button>}
      <button className={resume ? 'soft' : 'next'} onClick={() => show('map')}>{resume ? '은하 지도 보기' : '출발!'}</button>
      <button className="link" onClick={() => show('review')}>선생님용 소리 검수</button>
    </main>
  )

  if (view === 'map') return (
    <main className="map">
      <header><button className="soft" onClick={() => show('home')}>처음 화면</button><button className="soft" onClick={() => show('album')}>카드 앨범 {done.length}/{order.length}</button></header>
      <h1>자음 은하</h1>
      <p>가고 싶은 행성을 눌러요.</p>
      {zones.map((z) => (
        <section key={z.name}><h2>{z.name}</h2>
          <div className="orbit">{z.ids.map((id) => (
            <button key={id} className={done.includes(id) ? 'globe done' : 'globe'} style={{ '--c': z.color }} onClick={() => go(id, 1)} aria-label={`${id} 행성${done.includes(id) ? ', 완료' : ''}`}><span lang="en">{planets[id].show[1]}</span></button>
          ))}</div>
        </section>
      ))}
    </main>
  )

  if (view === 'album') return (
    <main className="album">
      <header><button className="soft" onClick={() => show('map')}>은하 지도</button></header>
      <h1>글자 카드 앨범</h1>
      <p>{done.length ? '카드를 누르면 소리가 나요.' : '행성을 탐험하면 카드가 여기에 모여요.'}</p>
      <div className="cards">{order.map((id) => (done.includes(id) ? <Card key={id} id={id} /> : <div key={id} className="card empty" aria-label="아직 없는 카드">?</div>))}</div>
    </main>
  )

  const planet = planets[now.id]
  if (view === 'finish') {
    const next = order.find((id) => !done.includes(id))
    return (
      <main className="finish">
        <h1>{planet.show[1]} 행성 탐험 완료!</h1>
        <Card id={planet.id} />
        <span className="chip"><Speaker />카드를 누르면 소리가 나요</span>
        <svg className="cheer" viewBox="-40 -58 80 88" aria-hidden="true"><Friend happy /></svg>
        {next && <button className="next" onClick={() => go(next, 1)}>{planets[next].show[1]} 행성으로</button>}
        <button className="soft" onClick={() => show('map')}>은하 지도</button>
      </main>
    )
  }

  const { step } = now
  return (
    <main className="activity" style={{ '--pink': colorOf(planet.id) }}>
      <header>
        <button className="soft" onClick={() => show('map')}>나가기</button>
        <ol>{STEPS.map((s, i) => <li key={s} className={i + 1 < step ? 'past' : i + 1 === step ? 'now' : ''} aria-current={i + 1 === step ? 'step' : undefined}>{s}</li>)}</ol>
        <button className="soft" aria-pressed={guide} onClick={toggle}>안내 말 {guide ? '켜짐' : '꺼짐'}</button>
      </header>
      {step === 1 && <Listen key={planet.id} planet={planet} onDone={() => go(planet.id, 2)} />}
      {step === 2 && <Trace key={planet.id} planet={planet} onDone={() => go(planet.id, 3)} />}
      {step === 3 && <Choose key="letters" planet={planet} title={TITLE} questions={quiz} onDone={() => go(planet.id, 4)} />}
      {step === 4 && <Choose key="pictures" planet={planet} title={TITLE} questions={quiz} onDone={complete} />}
    </main>
  )
}
