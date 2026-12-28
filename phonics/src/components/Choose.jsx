import { useEffect, useRef, useState } from 'react'
import { play } from '../audio.js'
import { planets } from '../planets.js'
import { Picture, Speaker, wordKo } from './Pictures.jsx'

// 보기 3개에서 고르기. 누르면 (소리가 있는 보기는) 들리고, "이거예요!"로 정한다.
// mode: learn = 활동 3·4 (두 번까지 고른다) / test = 구역 퀴즈 (한 번만, 정답을 알려 준다) / place = 진단 퀴즈 (맞았는지 알려 주지 않는다)
// onAnswer(글자, 첫 번에 맞혔는지)는 문제마다 한 번, onDone(맞힌 수)은 끝에 부른다.
export default function Choose({ title, questions, mode = 'learn', onAnswer, onDone }) {
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState(null)
  const [wrong, setWrong] = useState([])
  const [solved, setSolved] = useState(false)
  const score = useRef(0)
  const q = questions[n]
  const kind = q.kind
  const planet = planets[q.id]
  const target = planet.sound
  const show = (l) => planets[l].show[q.upper ? 0 : 1]
  const sounds = (o) => (kind === 'picture' ? o : planets[o].sound)

  const ask = () => {
    if (kind === 'letter') return play({ say: '이 소리를 내는 글자를 골라요.' }, target)
    if (kind === 'sound') return play({ say: '스피커를 눌러 보고, 이 글자의 소리를 골라요.' })
    return play({ say: `${planet.atEnd ? '이 소리로 끝나는' : planet.inside ? '이 소리가 들어 있는' : '이 소리로 시작하는'} 그림을 찾아요.` }, target)
  }
  useEffect(() => { ask() }, [n])

  const pick = (o) => { if (solved || wrong.includes(o)) return; setPicked(o); if (kind !== 'letter') play(sounds(o)) }

  // 틀리면 고른 소리와 정답 소리를 차례로 들려준다. 두 번 틀리면 정답을 보여 준다.
  const check = () => {
    if (!wrong.length) { // 첫 번째 고른 것만 기록한다
      const ok = picked === q.answer
      if (ok) score.current++
      onAnswer?.(q.id, ok)
    }
    if (mode === 'place') return next()
    const right = kind === 'picture' ? [target, q.answer] : [target]
    if (picked === q.answer) { setSolved(true); play(...right); return }
    const w = [...wrong, picked]
    setWrong(w); setPicked(null)
    if (w.length >= 2 || mode === 'test') { setSolved(true); play(sounds(picked), ...right) } else play(sounds(picked), target)
  }
  const next = () => {
    if (n + 1 >= questions.length) return onDone(score.current)
    setPicked(null); setWrong([]); setSolved(false); setN(n + 1)
  }

  const status = solved ? (picked !== q.answer ? '정답은 이거예요. 소리를 다시 들어 보세요.' : '맞았어요!')
    : wrong.length ? '다른 소리예요. 다시 잘 들어 보세요.' : ''

  return (
    <>
      <h1>{kind !== 'picture' ? title[kind] : planet.atEnd ? title.pictureEnd : planet.inside ? title.pictureMid : title.picture}</h1>
      <p className="count">{n + 1} / {questions.length}</p>
      {kind === 'sound'
        ? <div className="bigletter"><span className="letters" lang="en">{mode === 'test' ? planet.title : show(planet.id)}</span></div>
        : <button className="listen" onClick={() => play(target)} aria-label="소리 다시 듣기"><Speaker /></button>}
      <div className="row3">
        {q.options.map((o, i) => {
          const state = solved && o === q.answer ? 'right' : wrong.includes(o) ? 'wrong' : picked === o ? 'on' : ''
          const label = kind === 'letter' ? show(o) : kind === 'sound' ? `소리 ${i + 1}` : `${o}, ${wordKo(o)}`
          return (
            <button key={o} data-option={o} className={`tile ${state}`} aria-pressed={picked === o} aria-label={label} aria-disabled={solved || wrong.includes(o)} onClick={() => pick(o)}>
              {kind === 'letter' && <span className={show(o).length > 2 ? 'option long' : 'option'} lang="en">{show(o)}</span>}
              {kind === 'sound' && <Speaker />}
              {kind === 'picture' && <Picture word={o} />}
              {kind === 'sound' && <span className="word">{i + 1}</span>}
              {state === 'right' && <span className="mark">○</span>}{state === 'wrong' && <span className="mark">△</span>}
            </button>
          )
        })}
      </div>
      <p className="note" role="status">{status}</p>
      {solved ? <button className="next" onClick={next}>다음</button> : <button className="next" disabled={!picked} onClick={check}>이거예요!</button>}
      {mode === 'place' && <button className="link" onClick={() => { onAnswer?.(q.id, false); next() }}>잘 모르겠어요</button>}
    </>
  )
}
