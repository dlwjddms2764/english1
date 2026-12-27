import { useEffect, useState } from 'react'
import { play } from '../audio.js'
import { alphaQuiz, groups } from '../alphabet.js'
import { Speaker } from './Pictures.jsx'

const name = (l) => `name-${l}`

// 알파벳 정거장의 한 묶음: 글자 이름을 듣고 읽은 뒤, 이름 듣고 고르기와 대문자·소문자 짝 찾기
export default function Alphabet({ group, onDone }) {
  const letters = groups[group]
  const [i, setI] = useState(0)
  const [quiz, setQuiz] = useState(null)
  const [n, setN] = useState(0)
  const [picked, setPicked] = useState(null)
  const [wrong, setWrong] = useState([])
  const [solved, setSolved] = useState(false)
  const l = letters[i], q = quiz?.[n]

  useEffect(() => { if (!quiz) play(...(i ? [] : [{ say: '글자의 이름을 듣고, 따라 읽어 보세요.' }]), name(l), name(l)) }, [i, quiz])
  useEffect(() => {
    if (!q) return
    if (q.kind === 'name') play({ say: '이 이름의 글자를 골라요.' }, name(q.id))
    else play({ say: '큰 글자와 이름이 같은 작은 글자를 찾아요.' }, name(q.id))
  }, [q])

  if (!quiz) return (
    <>
      <h1>글자 이름을 읽어요</h1>
      <p className="count">{i + 1} / {letters.length}</p>
      <button className="bigletter" onClick={() => play(name(l))} aria-label={`${l} 이름 듣기`}>
        <span className="letters" lang="en">{l.toUpperCase()} {l}</span><span className="chip"><Speaker />이름 듣기</span>
      </button>
      <p className="note">왼쪽은 대문자, 오른쪽은 소문자예요. 이름은 같아요.</p>
      <div className="chips">{letters.map((c, k) => <button key={c} lang="en" aria-pressed={k === i} onClick={() => (k === i ? play(name(c)) : setI(k))} aria-label={`${c} 보기`}>{c.toUpperCase()}{c}</button>)}</div>
      <button className="next" onClick={() => (i + 1 < letters.length ? setI(i + 1) : setQuiz(alphaQuiz(group)))}>{i + 1 < letters.length ? '다음 글자' : '문제 풀기'}</button>
    </>
  )

  const check = () => {
    if (picked === q.id) { setSolved(true); play(name(q.id)); return }
    const w = [...wrong, picked]
    setWrong(w)
    if (w.length >= 2) { setSolved(true); play(name(q.id)) } else { setPicked(null); play(name(picked), name(q.id)) }
  }
  const next = () => {
    if (n + 1 >= quiz.length) return onDone()
    setPicked(null); setWrong([]); setSolved(false); setN(n + 1)
  }
  const status = solved ? (picked === q.id ? '맞았어요!' : '정답은 이거예요. 이름을 다시 들어 보세요.') : wrong.length ? '다른 글자예요. 이름을 다시 들어 보세요.' : ''

  return (
    <>
      <h1>{q.kind === 'name' ? '어떤 글자의 이름일까요?' : '작은 글자 짝을 찾아요'}</h1>
      <p className="count">{n + 1} / {quiz.length}</p>
      {q.kind === 'name'
        ? <button className="listen" onClick={() => play(name(q.id))} aria-label="이름 다시 듣기"><Speaker /></button>
        : <button className="bigletter" onClick={() => play(name(q.id))} aria-label={`대문자 ${q.id.toUpperCase()}, 이름 듣기`}><span className="letters" lang="en">{q.id.toUpperCase()}</span></button>}
      <div className="row3">{q.options.map((o) => {
        const state = solved && o === q.id ? 'right' : wrong.includes(o) ? 'wrong' : picked === o ? 'on' : ''
        return (
          <button key={o} data-option={o} className={`tile ${state}`} aria-pressed={picked === o} aria-disabled={solved || wrong.includes(o)} onClick={() => !solved && !wrong.includes(o) && setPicked(o)}>
            <span className="option" lang="en">{q.upper ? o.toUpperCase() : o}</span>
            {state === 'right' && <span className="mark">○</span>}{state === 'wrong' && <span className="mark">△</span>}
          </button>
        )
      })}</div>
      <p className="note" role="status">{status}</p>
      {solved ? <button className="next" onClick={next}>다음</button> : <button className="next" disabled={!picked} onClick={check}>이거예요!</button>}
    </>
  )
}
