import { useState } from 'react'
import VoiceRecorder from './VoiceRecorder.jsx'
import { M_CHOICES, play, store } from '../audio.js'

const SOUNDS = [
  ['낱소리 (오답 보기용)', ['s', 't']],
  ['단어', ['moon', 'milk', 'map', 'mouse', 'sun', 'ball', 'hat', 'house', 'sock', 'bus']],
]

// 선생님 검수 화면. 결과는 이 기기에 저장하고, 글로 복사해 보낼 수 있다.
export default function Review({ onBack }) {
  const [choice, setChoice] = useState(store.read('phonics-m-choice'))
  const [marks, setMarks] = useState(store.read('phonics-review') || {})
  const [copied, setCopied] = useState('')
  const choose = (c) => { setChoice(c); store.write('phonics-m-choice', c) }
  const mark = (s, v) => { const m = { ...marks, [s]: v }; setMarks(m); store.write('phonics-review', m) }
  const all = SOUNDS.flatMap(([, l]) => l)
  const list = (v) => all.filter((s) => marks[s] === v).join(', ') || '없음'
  const text = `[행성 m 소리 검수]\n/m/ 소리: ${choice === 'none' ? '모두 어색함, 직접 녹음' : choice ? `${M_CHOICES.indexOf(choice) + 1}번` : '아직 안 고름'}\n좋음: ${list('good')}\n다시 녹음: ${list('redo')}\n아직 안 들음: ${all.filter((s) => !marks[s]).join(', ') || '없음'}`
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => setCopied('복사했어요. 대화창에 붙여 넣어 주세요.'), () => setCopied('복사가 막혀 있어요. 위의 글을 길게 눌러 복사해 주세요.'))

  return (
    <main className="review">
      <button className="soft" onClick={onBack}>처음 화면으로</button>
      <h1>소리 검수</h1>
      <p>컴퓨터로 만든 소리입니다. 하나씩 듣고, 학생에게 들려줘도 될지 골라 주세요.</p>
      <h2>가장 중요한 /m/ 소리</h2>
      <p>셋 중 가장 자연스러운 것을 고르세요. “므”나 “엠”으로 들리면 안 됩니다. 고른 소리는 앱에 바로 쓰입니다.</p>
      {M_CHOICES.map((c, i) => (
        <div className="item" key={c}><b>{i + 1}번</b><button onClick={() => play(c)}>듣기</button><button aria-pressed={choice === c} onClick={() => choose(c)}>이걸로 할게요</button></div>
      ))}
      <div className="item"><b>셋 다 어색해요</b><button aria-pressed={choice === 'none'} onClick={() => choose('none')}>직접 녹음할게요</button></div>
      {choice === 'none' && <VoiceRecorder sound="m" />}
      {SOUNDS.map(([name, l]) => (
        <section key={name}><h2>{name}</h2>
          {l.map((s) => (
            <div className="item" key={s}><b lang="en">{s.length === 1 ? `/${s}/` : s}</b><button onClick={() => play(s)}>듣기</button>
              <button aria-pressed={marks[s] === 'good'} onClick={() => mark(s, 'good')}>좋음</button>
              <button aria-pressed={marks[s] === 'redo'} onClick={() => mark(s, 'redo')}>다시 녹음</button></div>
          ))}
        </section>
      ))}
      <h2>결과 보내기</h2>
      <pre>{text}</pre>
      <button className="next" onClick={copy}>결과 복사하기</button>
      <p className="note" role="status">{copied}</p>
    </main>
  )
}
