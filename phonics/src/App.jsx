import { Fragment, useEffect, useRef, useState } from 'react'
import { play, stopAll, store } from './audio.js'
import { buildQuiz, galaxies, gameReady, gameRounds, letterQuiz, order, PLACE_PASS, pictureQuiz, placement, planets, ZONE_PASS, zoneOf, zoneQuiz, zones } from './planets.js'
import { groupName, groups } from './alphabet.js'
import { rewardAt } from './rewards.js'
import { addAnswer, dayKey, getWho, isOpen, load, nextUp, quizOpen, save, setWho } from './progress.js'
import { FriendPic, Picture, Planet, Rocket, Speaker, Word } from './components/Pictures.jsx'
import Listen from './components/Listen.jsx'
import Trace from './components/Trace.jsx'
import Choose from './components/Choose.jsx'
import Build from './components/Build.jsx'
import Alphabet from './components/Alphabet.jsx'
import Meteor from './components/Meteor.jsx'
import FriendRoom from './components/FriendRoom.jsx'
import Report from './components/Report.jsx'
import Review from './components/Review.jsx'
import Enter from './components/Enter.jsx'
import Teacher from './components/Teacher.jsx'
import { findStudent } from './server.js'

const STEPS = ['말하기', '쓰기', '글자 찾기', '그림 찾기', '단어 만들기'] // 단어 만들기는 자음이 아닌 행성에만 있다
const TITLE = { letter: '어떤 글자의 소리일까요?', sound: '이 글자의 소리는 무엇일까요?', picture: '같은 소리로 시작하는 그림은?', pictureEnd: '같은 소리로 끝나는 그림은?', pictureMid: '같은 소리가 들어 있는 그림은?' }
const label = (id) => planets[id].show[1]

const Card = ({ id }) => {
  const p = planets[id]
  return (
    <button className="card" onClick={() => play(p.sound, p.words[0])} aria-label={`${id} 카드 소리 듣기`}>
      <span className="letters" lang="en">{p.title}</span><Picture word={p.words[0]} /><Word word={p.words[0]} planet={p} />
    </button>
  )
}

// 누가 쓰는지 정한다: 입장 화면, 학생이 쓰는 화면, 교사 화면, 소리 검수 화면
const PAGES = { '#teacher': 'teacher', '#review': 'review' }
export default function App() {
  const [page, setPage] = useState(PAGES[location.hash] || 'student')
  const [who, setPerson] = useState(getWho)
  const [message, setMessage] = useState('')
  const [visit, setVisit] = useState(0) // 들어올 때마다 바뀌어 학생 화면을 새로 연다
  const enter = (w, record) => { stopAll(); setWho(w, record); setPerson(w); setVisit((n) => n + 1); setMessage(''); window.scrollTo(0, 0) }
  const open = (name) => { stopAll(); setPage(name); history.replaceState(null, '', `#${name}`); window.scrollTo(0, 0) }
  useEffect(() => { const h = () => PAGES[location.hash] && setPage(PAGES[location.hash]); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])
  // 선생님이 지운 학생이면 입장 화면으로 돌아간다. 기록만 지웠으면 이 기기의 사본도 비운다.
  useEffect(() => {
    if (page !== 'student' || !who?.nick) return
    let live = true
    findStudent(who.classId, who.nick).then((s) => {
      if (!live || s?.p || (s && !load().done.length && load().start === null)) return
      if (s) enter({ ...who }, null)
      else { enter(null); setMessage('선생님이 이 이름을 지웠어요. 다시 입장해 주세요.') }
    })
    return () => { live = false }
  }, [page, who])

  const links = <div className="links"><button className="link" onClick={() => open('teacher')}>교사 화면 (학생 기록)</button><button className="link" onClick={() => open('review')}>선생님용 화면 (소리 검수)</button></div>
  if (page === 'teacher') return <Teacher onBack={() => open('student')} />
  if (page === 'review') return <ReviewPage onBack={() => open('student')} />
  if (!who) return <Enter key={message} message={message} links={links} onStudent={enter} onGuest={() => enter({ guest: true })} />
  return <Student key={visit} who={who} links={links} onLeave={() => enter(null)} />
}

function ReviewPage({ onBack }) {
  const [openAll, setOpenAll] = useState(() => load().openAll)
  return <Review onBack={onBack} openAll={openAll} onOpenAll={(v) => { save('openAll', v); setOpenAll(v) }} />
}

function Student({ who, links, onLeave }) {
  // view: home | place | placed | map | album | friend | report | alpha | alphadone | game | gamedone | play | finish | quiz | result
  const [view, setView] = useState('home')
  const [p, setP] = useState(load)
  const [now, setNow] = useState(p.now) // 하던 활동 { id, step: 1~5, top: 이 행성에서 가 본 가장 먼 단계 }
  const [guide, setGuide] = useState(store.read('phonics-guide') !== false)
  const [quiz, setQuiz] = useState(null) // 지금 푸는 문제 묶음
  const [round, setRound] = useState(null) // 퀴즈 진행 상태 { zone, wrong: [], score, pass, stamped }
  const [tip, setTip] = useState('') // 아직 안 열린 활동을 눌렀을 때의 안내
  const fresh = useRef(false) // 오늘 도장을 방금 받았는지

  const put = (key, value) => { save(key, value); setP((q) => ({ ...q, [key]: value })) }
  const show = (v) => { stopAll(); setView(v); history.replaceState(null, '', `#${v}`); window.scrollTo(0, 0) }
  const stamp = () => {
    const d = dayKey()
    fresh.current = !p.stamps.includes(d)
    if (fresh.current) put('stamps', [...p.stamps, d])
  }
  const record = (id, ok) => setP((q) => { const stats = addAnswer(q.stats, id, ok); save('stats', stats); return { ...q, stats } })

  // 행성 활동
  const go = (id, step) => {
    if (step === 3) setQuiz(letterQuiz(id))
    if (step === 4) setQuiz(pictureQuiz(id))
    if (step === 5) setQuiz(buildQuiz(id, p.done))
    const n = { id, step, top: Math.max(step, now?.id === id ? now.top || now.step : 1) }
    setTip('')
    setNow(n); save('now', n); show('play')
  }
  const complete = () => {
    if (!p.done.includes(now.id)) put('done', [...p.done, now.id])
    stamp(); show('finish'); save('now', null)
    play({ say: '축하해요! 글자 카드를 받았어요.' }, planets[now.id].sound, planets[now.id].words[0])
  }

  // 알파벳 정거장: 언제든 갈 수 있고, 건너뛰어도 된다
  const alphaNext = groups.findIndex((_, i) => !p.alpha.includes(i))
  const alphaAt = (g) => { setRound({ group: g }); show('alpha') }
  const alphaDone = () => {
    if (!p.alpha.includes(round.group)) put('alpha', [...p.alpha, round.group])
    stamp(); show('alphadone')
    play({ say: '참 잘했어요! 글자 이름을 읽었어요.' })
  }

  // 복습 미니게임: 별똥별 터뜨리기
  const gameAt = () => { setQuiz(gameRounds(p.done, p.stats)); setRound({ game: Date.now() }); show('game') }
  const gameDone = (score) => { stamp(); setRound((r) => ({ ...r, score })); show('gamedone'); play({ say: '별똥별을 모두 터뜨렸어요! 정말 잘했어요.' }) }

  // 진단 퀴즈: 통과하지 못한 첫 구역이 출발 위치
  const placeAt = (zone) => { setQuiz(placement(zone)); setRound({ zone }); show('place') }
  const placed = (score) => {
    if (score >= PLACE_PASS && round.zone + 1 < zones.length) return placeAt(round.zone + 1)
    put('start', Math.max(p.start || 0, round.zone)) // 다시 봐서 낮게 나와도 열린 구역을 잠그지 않는다
    setRound({ zone: round.zone, all: score >= PLACE_PASS }); show('placed')
    play({ say: '출발 위치를 찾았어요!' })
  }

  // 구역 퀴즈
  const quizAt = (zone) => { setQuiz(zoneQuiz(zone)); setRound({ zone, wrong: [] }); show('quiz') }
  const quizAnswer = (id, ok) => { record(id, ok); if (!ok) setRound((r) => ({ ...r, wrong: [...new Set([...r.wrong, id])] })) }
  const quizDone = (score) => {
    const pass = score >= ZONE_PASS
    if (pass && !p.cleared.includes(round.zone)) put('cleared', [...p.cleared, round.zone])
    stamp(); setRound((r) => ({ ...r, score, pass })); show('result')
    play({ say: pass ? '구역 퀴즈를 통과했어요! 정말 멋져요.' : '끝까지 잘 풀었어요. 조금만 더 연습해 봐요.' })
  }

  const toggle = () => { stopAll(); store.write('phonics-guide', !guide); setGuide(!guide) }

  if (view === 'report') return <Report progress={p} onBack={() => show('map')} onPlanet={(id) => go(id, 1)} />

  if (view === 'friend') return <FriendRoom stamps={p.stamps.length} wear={p.wear} onWear={(w) => put('wear', w)} onBack={() => show('map')} />

  const up = nextUp(p)
  const NextButton = () => !up ? null
    : up.id ? <button className="next" onClick={() => go(up.id, 1)}>{label(up.id)} 행성으로</button>
      : <button className="next" onClick={() => quizAt(up.quiz)}>{zones[up.quiz].name} 퀴즈 풀기</button>
  const gift = rewardAt(p.stamps.length)
  const Stamp = () => fresh.current && <>
    <p className="got">오늘의 출석 도장을 받았어요!</p>
    {gift && <button className="gift" onClick={() => show('friend')}>선물이 왔어요! {gift.name} 써 보기</button>}
  </>

  if (view === 'home') {
    const resume = now && planets[now.id]
    const newbie = p.start === null && !p.done.length && !p.alpha.length && !resume
    return (
      <main className="home">
        <div className="scene"><Planet letter={resume ? now.id : up?.id || 'm'} /><Rocket wear={p.wear} /></div>
        <h1>{who.nick ? `${who.nick} 대원, 반가워요!` : '파닉스 우주 탐험대'}</h1>
        <p>{newbie ? '알파벳을 읽을 수 있나요?' : `글자 카드 ${p.done.length}장, 출석 도장 ${p.stamps.length}개를 모았어요.`}</p>
        {newbie ? <>
          <button className="next" onClick={() => { put('start', 0); alphaAt(0) }}>아니요, 알파벳부터 배울래요</button>
          <button className="next" onClick={() => placeAt(0)}>네, 출발 위치 찾기</button>
          <button className="soft" onClick={() => { put('start', 0); show('map') }}>첫 구역부터 시작하기</button>
        </> : <>
          {resume && <button className="next" onClick={() => go(now.id, now.step)}>{label(now.id)} 이어서 하기</button>}
          <button className={resume ? 'soft' : 'next'} onClick={() => show('map')}>{resume ? '은하 지도 보기' : '출발!'}</button>
        </>}
        <button className="soft" onClick={onLeave}>{who.nick ? '다른 사람으로 들어가기' : '우리 반으로 입장하기'}</button>
        {!who.nick && links}
      </main>
    )
  }

  if (view === 'placed') return (
    <main className="home">
      <div className="scene"><Planet letter={zones[round.zone].ids[0]} /><Rocket wear={p.wear} /></div>
      <h1>{zones[round.zone].name}에서 출발해요!</h1>
      <p>{round.all ? '소리를 많이 알고 있네요! 모든 구역이 열렸어요.' : round.zone ? `${zones[round.zone].name}까지 모두 열렸어요. 앞 구역은 언제든 놀러 가도 돼요.` : '첫 구역부터 차근차근 탐험해요. 글자 이름이 헷갈리면 알파벳 정거장에 먼저 들러요.'}</p>
      <button className="next" onClick={() => show('map')}>은하 지도로</button>
      {!round.zone && alphaNext >= 0 && <button className="soft" onClick={() => alphaAt(alphaNext)}>알파벳 정거장 가기</button>}
    </main>
  )

  if (view === 'map') return (
    <main className="map">
      <header><button className="soft" onClick={() => show('home')}>처음 화면</button><button className="soft" onClick={() => show('album')}>카드 앨범</button><button className="soft" onClick={() => show('friend')}>친구 꾸미기</button><button className="soft" onClick={() => show('report')}>나의 결과표</button></header>
      <p>{up ? '가고 싶은 행성을 눌러요.' : '은하를 모두 탐험했어요! 다시 놀러 가도 좋아요.'}</p>
      <section><h1>알파벳 정거장</h1>
        <p className="hint">글자 이름을 먼저 읽어 봐요. 이미 알면 건너뛰어도 돼요.</p>
        <div className="chips alpha">{groups.map((_, i) => <button key={i} lang="en" className={p.alpha.includes(i) ? 'done' : ''} onClick={() => alphaAt(i)} aria-label={`알파벳 ${groupName(i)}${p.alpha.includes(i) ? ', 완료' : ''}`}>{groupName(i)}</button>)}</div>
      </section>
      <section><h1>별똥별 놀이터</h1>
        {gameReady(p.done) ? <button className="next" onClick={gameAt}>별똥별 터뜨리기</button> : <p className="hint">행성을 3개 탐험하면 배운 소리로 게임을 할 수 있어요.</p>}
      </section>
      {galaxies.map((g) => <Fragment key={g.name}><h1>{g.name}</h1>{g.zones.map((i) => {
        const z = zones[i]
        const open = isOpen(p, i), ready = quizOpen(p, i), cleared = p.cleared.includes(i)
        return (
          <section key={z.name} className={open ? '' : 'locked'}><h2>{z.name}{cleared && <small>퀴즈 통과</small>}</h2>
            <div className="orbit">{z.ids.map((id) => (
              <button key={id} disabled={!open} className={p.done.includes(id) ? 'globe done' : 'globe'} style={{ '--c': z.color }} onClick={() => go(id, 1)} aria-label={`${id} 행성${p.done.includes(id) ? ', 완료' : ''}`}><span className={label(id).length > 2 ? 'long' : ''} lang="en">{label(id)}</span></button>
            ))}</div>
            {ready
              ? <button className={cleared ? 'soft' : 'next'} onClick={() => quizAt(i)}>{z.name} 퀴즈{cleared ? ' 다시' : ''} 풀기</button>
              : <p className="hint">{open ? `행성을 모두 탐험하면 구역 퀴즈가 열려요. (${z.ids.filter((id) => p.done.includes(id)).length}/${z.ids.length})` : `${zones[i - 1].name} 퀴즈를 통과하면 열려요.`}</p>}
          </section>
        )
      })}</Fragment>)}
      <button className="link" onClick={() => placeAt(0)}>출발 위치 다시 찾기</button>
    </main>
  )

  if (view === 'album') return (
    <main className="album">
      <header><button className="soft" onClick={() => show('map')}>은하 지도</button></header>
      <h1>글자 카드 앨범</h1>
      <p>{p.done.length ? `${order.length}장 중 ${p.done.length}장을 모았어요. 누르면 소리가 나요.` : '행성을 탐험하면 카드가 여기에 모여요.'}</p>
      <div className="cards">{order.map((id) => (p.done.includes(id) ? <Card key={id} id={id} /> : <div key={id} className="card empty" aria-label="아직 없는 카드">?</div>))}</div>
    </main>
  )

  if (view === 'finish') return (
    <main className="finish">
      <h1>{label(now.id)} 행성 탐험 완료!</h1>
      <Card id={now.id} />
      <span className="chip"><Speaker />카드를 누르면 소리가 나요</span>
      <Stamp />
      <FriendPic wear={p.wear} happy />
      <NextButton />
      <button className="soft" onClick={() => { setNow(null); show('map') }}>은하 지도</button>
    </main>
  )

  if (view === 'alphadone') return (
    <main className="finish">
      <FriendPic className="big" wear={p.wear} happy />
      <h1>{groupName(round.group)} 읽기 완료!</h1>
      <div className="chips">{groups[round.group].map((l) => <button key={l} lang="en" onClick={() => play(`name-${l}`)} aria-label={`${l} 이름 듣기`}>{l.toUpperCase()}{l}</button>)}</div>
      <Stamp />
      {alphaNext >= 0 ? <button className="next" onClick={() => alphaAt(alphaNext)}>{groupName(alphaNext)} 읽으러 가기</button>
        : <><p>알파벳을 모두 읽었어요! 이제 글자의 소리를 배우러 가요.</p><NextButton /></>}
      <button className="soft" onClick={() => show('map')}>은하 지도</button>
    </main>
  )

  if (view === 'gamedone') return (
    <main className="finish">
      <FriendPic className="big" wear={p.wear} happy />
      <h1>별똥별을 모두 터뜨렸어요!</h1>
      <p className="score">{quiz.length}개 중 <b>{round.score}</b>개를 한 번에 맞혔어요.</p>
      <Stamp />
      <button className="next" onClick={gameAt}>한 판 더 하기</button>
      <button className="soft" onClick={() => show('map')}>은하 지도</button>
    </main>
  )

  if (view === 'result') {
    const z = zones[round.zone], next = zones[round.zone + 1]
    return (
      <main className="finish">
        <FriendPic className="big" wear={p.wear} happy={round.pass} />
        <h1>{round.pass ? `${z.name} 퀴즈 통과!` : '한 번 더 도전해요!'}</h1>
        <p className="score">{quiz.length}문제 중 <b>{round.score}</b>문제를 맞혔어요.</p>
        <p>{round.pass ? (next ? `${next.name}이 열렸어요!` : '마지막 구역까지 모두 통과했어요!') : `${ZONE_PASS}문제를 맞히면 통과예요. 아래 행성을 다시 탐험하고 도전해요.`}</p>
        {round.wrong.length > 0 && <><p>다시 들어 볼 소리</p><div className="chips">{round.wrong.map((id) => <button key={id} lang="en" onClick={() => go(id, 1)} aria-label={`${id} 행성으로 가기`}>{label(id)}</button>)}</div></>}
        <Stamp />
        {round.pass ? <NextButton /> : <button className="next" onClick={() => quizAt(round.zone)}>다시 풀기</button>}
        <button className="soft" onClick={() => show('map')}>은하 지도</button>
      </main>
    )
  }

  const guideButton = <button className="soft" aria-pressed={guide} onClick={toggle}>안내 말 {guide ? '켜짐' : '꺼짐'}</button>
  if (view === 'game') return (
    <main className="activity game">
      <header><button className="soft" onClick={() => show('map')}>그만하기</button>{guideButton}</header>
      <Meteor key={round.game} rounds={quiz} onAnswer={record} onDone={gameDone} />
    </main>
  )
  if (view === 'alpha') return (
    <main className="activity" style={{ '--pink': '#c4588f' }}>
      <header><button className="soft" onClick={() => show('map')}>그만하기</button>{guideButton}</header>
      <p className="count">알파벳 정거장 {groupName(round.group)}</p>
      <Alphabet key={round.group} group={round.group} onDone={alphaDone} />
    </main>
  )
  if (view === 'place' || view === 'quiz') return (
    <main className="activity" style={{ '--pink': zones[round.zone].color }}>
      <header><button className="soft" onClick={() => show(view === 'quiz' || p.start !== null ? 'map' : 'home')}>그만하기</button>{guideButton}</header>
      <p className="count">{view === 'quiz' ? `${zones[round.zone].name} 퀴즈` : '우주선 출발 위치 찾기'}</p>
      {view === 'quiz'
        ? <Choose key={`quiz${round.zone}`} mode="test" title={TITLE} questions={quiz} onAnswer={quizAnswer} onDone={quizDone} />
        : <Choose key={`place${round.zone}`} mode="place" title={TITLE} questions={quiz} onDone={placed} />}
    </main>
  )

  const planet = planets[now.id], { step } = now
  const steps = planet.build ? STEPS : STEPS.slice(0, 4)
  // 가 본 활동은 위의 이름을 눌러 바로 갈 수 있다. 마친 행성과 '모든 구역 열어 두기'에서는 모두 열린다.
  const top = p.openAll || p.done.includes(now.id) ? steps.length : now.top || step
  const jump = (n) => { if (n === step) return; if (n <= top) go(now.id, n); else setTip(`‘${steps[n - 2]}’까지 마치면 ‘${steps[n - 1]}’가 열려요.`) }
  return (
    <main className="activity" style={{ '--pink': zones[zoneOf(now.id)].color }}>
      <header>
        <button className="soft" onClick={() => show('map')}>나가기</button>
        <ol style={{ '--n': steps.length }}>{steps.map((s, i) => <li key={s} className={i + 1 < step ? 'past' : i + 1 === step ? 'now' : ''} aria-current={i + 1 === step ? 'step' : undefined}><button aria-disabled={i + 1 > top} onClick={() => jump(i + 1)}>{s}</button></li>)}</ol>
        {guideButton}
      </header>
      {tip && <p className="tip" role="status">{tip}</p>}
      {step === 1 && <Listen key={now.id} planet={planet} onDone={() => go(now.id, 2)} />}
      {step === 2 && <Trace key={now.id} planet={planet} onDone={() => go(now.id, 3)} />}
      {step === 3 && <Choose key="letters" title={TITLE} questions={quiz} onAnswer={record} onDone={() => go(now.id, 4)} />}
      {step === 4 && <Choose key="pictures" title={TITLE} questions={quiz} onAnswer={record} onDone={() => (planet.build ? go(now.id, 5) : complete())} />}
      {step === 5 && <Build questions={quiz} onDone={complete} />}
    </main>
  )
}
