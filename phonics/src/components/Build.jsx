import { useEffect, useRef, useState } from 'react'
import { play } from '../audio.js'
import { magicVowel, soundIn, split } from '../planets.js'
import { Picture, Speaker, wordKo } from './Pictures.jsx'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// 활동 5: 소리 합쳐 단어 만들기. 글자 카드를 누르거나 끌어 빈칸에 놓는다.
export default function Build({ questions, onDone }) {
  const [n, setN] = useState(0)
  const [slots, setSlots] = useState(() => split(questions[0].word).map(() => null)) // 칸마다 놓인 카드의 번호(tray 위치)
  const [bad, setBad] = useState([]) // 다시 볼 칸
  const [tries, setTries] = useState(0)
  const [solved, setSolved] = useState(false)
  const [lit, setLit] = useState(null) // 지금 소리 나는 칸들, 'all'은 단어 전체
  const [drag, setDrag] = useState(null) // { card, x, y }
  const start = useRef(null), dragged = useRef(false), slotEls = useRef([]), alive = useRef(true), run = useRef(0)
  const { word, tray } = questions[n]
  const answer = split(word)
  const sound = (l) => soundIn(l, word) // 소리 없는 e는 null
  const magic = magicVowel(word)
  const say = (l) => play(sound(l) || { say: '끝에 붙은 e는 소리를 내지 않아요.' })
  const full = slots.every((s) => s !== null)

  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => { play({ say: '그림의 단어를 듣고, 글자 카드로 만들어 봐요.' }, word) }, [n])

  // 글자 소리를 차례로 낸 뒤 단어를 들려준다
  const blend = async (letters, then) => {
    const mine = ++run.current
    for (const [i, l] of letters.entries()) {
      if (!sound(l)) continue
      setLit(l === magic ? [i, letters.lastIndexOf('e')] : [i]) // 소리 없는 e는 앞의 모음과 함께 반짝인다
      const ended = await play(sound(l))
      if (!ended || !alive.current || mine !== run.current) { if (alive.current && mine === run.current) setLit(null); return }
      await wait(120)
      if (!alive.current || mine !== run.current) return
    }
    setLit('all')
    if (then) await play(then)
    if (alive.current && mine === run.current) setLit(null)
  }

  const put = (card, at = slots.indexOf(null)) => {
    if (solved || at < 0) return
    run.current++; setLit(null)
    const s = slots.map((c) => (c === card ? null : c))
    s[at] = card
    setSlots(s); setBad([]); say(tray[card])
  }
  const takeOut = (i) => {
    if (slots[i] === null) return
    run.current++; setLit(null)
    if (solved) { say(tray[slots[i]]); return }
    setSlots(slots.map((c, k) => (k === i ? null : c))); setBad([])
  }

  const check = () => {
    const made = slots.map((c) => tray[c])
    if (made.join('') === word) { setSolved(true); blend(made, word); return }
    if (tries >= 1) { // 두 번 틀리면 정답을 보여 준다
      setSlots(answer.map((l) => tray.indexOf(l))); setBad([]); setTries(2); setSolved(true); blend(answer, word); return
    }
    setTries(1); setBad(answer.map((_, i) => i).filter((i) => made[i] !== answer[i])); blend(made, word)
  }
  const next = () => {
    run.current++
    if (n + 1 >= questions.length) return onDone()
    setSlots(split(questions[n + 1].word).map(() => null)); setBad([]); setTries(0); setSolved(false); setLit(null); setN(n + 1)
  }

  // 끌기: 조금이라도 움직이면 끌기로, 아니면 누르기로 본다
  const down = (card) => (e) => { if (solved) return; dragged.current = false; start.current = { card, x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture?.(e.pointerId) }
  const move = (e) => {
    const s = start.current
    if (!s) return
    if (!e.buttons) { stopDrag(); return }
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return
    s.moved = true
    setDrag({ card: s.card, x: e.clientX - s.x, y: e.clientY - s.y })
  }
  const stopDrag = () => { start.current = null; setDrag(null) }
  const up = (e) => {
    const s = start.current
    stopDrag()
    if (!s?.moved) return // 누르기는 click이 처리한다
    dragged.current = true
    const at = slotEls.current.findIndex((el) => { const r = el.getBoundingClientRect(); return e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30 })
    if (at >= 0) put(s.card, at)
  }
  const click = (card) => () => { if (!dragged.current) put(card); dragged.current = false }

  const status = solved ? (tries >= 2 ? '이렇게 만들어요. 소리를 이어서 들어 보세요.' : '소리를 합쳐 단어를 만들었어요!')
    : bad.length ? '표시된 칸을 다시 들어 볼까요? 칸을 누르면 카드가 빠져요.' : magic ? '끝에 붙은 e는 소리가 없어요. 앞의 모음이 자기 이름을 말해요.' : ''

  return (
    <>
      <h1>소리를 합쳐 단어를 만들어요</h1>
      <p className="count">{n + 1} / {questions.length}</p>
      <button className="target" onClick={() => { run.current++; setLit(null); play(word) }} aria-label={`${wordKo(word)}, 단어 듣기`}><Picture word={word} /><Speaker /></button>
      <div className="slots" style={{ '--n': answer.length }}>
        {slots.map((c, i) => (
          <button key={i} ref={(el) => { slotEls.current[i] = el }} data-slot={i} className={`slot ${lit === 'all' || lit?.includes(i) ? 'lit' : ''} ${bad.includes(i) ? 'bad' : ''} ${solved ? 'right' : ''}`} onClick={() => takeOut(i)} aria-label={c === null ? `${i + 1}번째 빈칸` : `${i + 1}번째 칸, ${tray[c]}`}>
            {c !== null && <span className={tray[c].length > 1 ? 'two' : ''} lang="en">{tray[c]}</span>}{bad.includes(i) && <span className="mark">△</span>}
          </button>
        ))}
      </div>
      <div className="tray">
        {tray.map((l, i) => (
          <button key={i} data-card={l} className={`tile ${drag?.card === i ? 'drag' : ''}`} style={drag?.card === i ? { transform: `translate(${drag.x}px,${drag.y}px)` } : undefined} disabled={slots.includes(i) || solved}
            onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={stopDrag} onClick={click(i)} aria-label={`글자 카드 ${l}`}>
            <span className={l.length > 1 ? 'option two' : 'option'} lang="en">{l}</span>
          </button>
        ))}
      </div>
      <p className="note" role="status">{status}</p>
      {solved ? <button className="next" onClick={next}>다음</button> : <button className="next" disabled={!full || bad.length > 0} onClick={check}>합쳐 보기</button>}
    </>
  )
}
