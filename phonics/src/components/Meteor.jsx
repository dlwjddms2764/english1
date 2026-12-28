import { useEffect, useRef, useState } from 'react'
import { play } from '../audio.js'
import { planets } from '../planets.js'
import { Speaker } from './Pictures.jsx'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// 복습 미니게임: 소리를 듣고 그 글자가 적힌 별똥별을 터뜨린다.
// 떨어진 별똥별은 다시 내려오므로 늦어도 지지 않는다. 틀리면 그 글자의 소리를 들려주고 다시 고른다.
export default function Meteor({ rounds, onAnswer, onDone }) {
  const [n, setN] = useState(0)
  const [wrong, setWrong] = useState([])
  const [hit, setHit] = useState(false)
  const score = useRef(0), alive = useRef(true)
  const q = rounds[n], sound = planets[q.id].sound

  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => { play(...(n ? [] : [{ say: '소리를 듣고, 그 글자의 별똥별을 터뜨려요.' }]), sound, sound) }, [n])

  const tap = async (l) => {
    if (hit || wrong.includes(l)) return
    if (!wrong.length) { const ok = l === q.id; if (ok) score.current++; onAnswer(q.id, ok) }
    if (l !== q.id) { setWrong([...wrong, l]); play(planets[l].sound, sound); return }
    setHit(true)
    await Promise.all([play(sound), wait(900)])
    if (!alive.current) return
    if (n + 1 >= rounds.length) return onDone(score.current)
    setHit(false); setWrong([]); setN(n + 1)
  }

  return (
    <>
      <p className="count">별똥별 {n + 1} / {rounds.length}</p>
      <button className="listen" onClick={() => !hit && play(sound)} aria-label="소리 다시 듣기"><Speaker /></button>
      <div className="sky" key={n}>
        {q.options.map((l, i) => (
          <button key={l} data-meteor={l} className={`meteor ${hit && l === q.id ? 'pop' : ''} ${wrong.includes(l) || (hit && l !== q.id) ? 'dim' : ''}`} aria-disabled={hit || wrong.includes(l)} aria-label={`별똥별 ${planets[l].show[1]}`}
            style={{ '--x': i, '--count': q.options.length, '--late': `${-[2.2, 0.4, 3.1, 1.3][i]}s` }} onPointerDown={() => tap(l)} onClick={(e) => e.detail === 0 && tap(l)}>
            <svg viewBox="0 0 100 140" aria-hidden="true"><path d="M22 76Q30 30 24 2 44 26 50 8 56 26 76 2q-6 28 2 74Z" fill="#ff9d3c" /><path d="M34 76q6-28 4-50 12 16 12 4 2 12 12-4-2 22 4 50Z" fill="#ffe28a" /><circle cx="50" cy="94" r="42" fill="#fff3da" /><path d="M78 63a42 42 0 0 1-56 62 46 46 0 0 0 56-62Z" fill="#e8cfa4" /></svg>
            <span className={l.length > 2 ? 'long' : ''} lang="en">{planets[l].show[1]}</span>
          </button>
        ))}
      </div>
      <p className="note" role="status">{hit ? '펑! 맞았어요!' : wrong.length ? '다른 소리예요. 다시 잘 들어 보세요.' : '그 소리의 별똥별을 눌러요.'}</p>
    </>
  )
}
