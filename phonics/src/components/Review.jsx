import { useEffect, useState } from 'react'
import { OPEN, PICKS, play, stopAll, store } from '../audio.js'
import { Picture, wordKo } from './Pictures.jsx'
import VoiceRecorder from './VoiceRecorder.jsx'

const items = Object.keys(OPEN)
const isSound = (n) => n.length === 1 || ['sh', 'ch', 'th', 'th2', 'ng'].includes(n)
const isName = (n) => n.startsWith('name-')
const title = (n) => (isName(n) ? n.slice(5).toUpperCase() : n === 'th2' ? 'th (this)' : n)

// 선생님 검수 화면: 아직 확정되지 않은 소리(OPEN)만 보여 주고, 결과를 한 번에 보낸다.
export default function Review({ onBack, openAll, onOpenAll }) {
  const [pick, setPick] = useState(store.read(PICKS) || {})
  const [memo, setMemo] = useState(store.read('phonics-memo-9') || '')
  const [rec, setRec] = useState(null)
  const [db, setDb] = useState(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  useEffect(() => { let on = true; window.claude?.use?.('db').then((d) => on && setDb(d), () => {}); return () => { on = false } }, [])

  const choose = (n, v) => { const p = { ...pick, [n]: v }; setPick(p); store.write(PICKS, p) }
  const left = items.filter((n) => !pick[n])
  const label = (n) => (pick[n] === 'take' ? '직접 녹음' : pick[n] === 'none' ? '모두 어색함' : pick[n] && OPEN[n].length === 1 ? '좋아요' : pick[n] ? `${OPEN[n].indexOf(pick[n]) + 1}번` : '아직')
  const text = `[장모음 단어 검수]\n${items.map((n) => `${title(n)}: ${label(n)}\n`).join('')}의견: ${memo || '없음'}`

  const send = async () => {
    setSending(true); setMessage('보내는 중…')
    try {
      const sentAt = new Date().toISOString()
      for (const n of items.filter((i) => pick[i] === 'take')) await db.doc(`recordings/${n}`).set({ audio: store.read(`phonics-take-${n}`), sentAt })
      await db.doc('recordings/_result-9').set({ pick: Object.fromEntries(items.map((n) => [n, pick[n] || null])), memo, sentAt })
      setMessage('보냈어요! 대화창에 “검수 보냈어요”라고 알려 주세요.')
    } catch { setMessage('보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 고른 내용은 이 기기에 남아 있어요.') }
    setSending(false)
  }
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => setMessage('복사했어요. 대화창에 붙여 넣어 주세요.'), () => setMessage('복사가 막혀 있어요. 위의 글을 길게 눌러 복사해 주세요.'))

  return (
    <main className="review">
      <button className="soft" onClick={() => { stopAll(); onBack() }}>처음 화면으로</button>
      <h1>선생님용 화면</h1>
      <p>{items.length ? `장모음 은하에 새로 들어간 단어 ${items.length}개예요. 듣고 좋으면 ‘좋아요’, 어색하면 ‘다시’를 눌러 주세요. 장모음 소리는 이미 확인하신 글자 이름 소리를 그대로 써요.` : '모든 소리의 검수가 끝났어요. 써 보시고 고칠 점은 아래에 적어 보내 주세요.'}</p>
      {items.length > 0 && <p className="left">{left.length ? `남은 것: ${left.map(title).join(', ')}` : '모두 골랐어요. 아래에서 보내 주세요.'}</p>}
      {items.filter((n) => OPEN[n].length === 1).map((n) => (
        <div className="item one" key={n} data-letter={n}><Picture word={n} /><b lang="en">{n}<small lang="ko">{wordKo(n)}</small></b>
          <button onClick={() => play(n)}>듣기</button><button aria-pressed={pick[n] === n} onClick={() => choose(n, n)}>좋아요</button><button aria-pressed={pick[n] === 'none'} onClick={() => choose(n, 'none')}>다시</button></div>
      ))}
      {left.length > 0 && left.every((n) => OPEN[n].length === 1) && <button className="soft" onClick={() => { const p = { ...pick, ...Object.fromEntries(left.map((n) => [n, n])) }; setPick(p); store.write(PICKS, p) }}>나머지는 모두 좋아요</button>}
      {items.filter((n) => OPEN[n].length > 1).map((n) => (
        <article key={n} data-letter={n}>
          <h3 lang="en">{title(n)}<small lang="ko">{isSound(n) ? '낱소리' : isName(n) ? '글자 이름' : wordKo(n)}</small></h3>
          {OPEN[n].map((c, i) => (
            <div className="item" key={c}>{!isSound(n) && !isName(n) && <Picture word={n} />}<b>{i + 1}번</b><button onClick={() => play(c)}>듣기</button><button aria-pressed={pick[n] === c} onClick={() => choose(n, c)}>이걸로</button></div>
          ))}
          <div className="item"><b>모두 어색해요</b><button aria-pressed={pick[n] === 'none'} onClick={() => choose(n, 'none')}>다시 만들기</button>
            {isSound(n) && <button aria-pressed={pick[n] === 'take'} aria-expanded={rec === n} onClick={() => setRec(rec === n ? null : n)}>직접 녹음</button>}</div>
          {rec === n && <VoiceRecorder sound={n} onChoose={() => choose(n, 'take')} />}
        </article>
      ))}
      <h2>비교해서 듣기</h2>
      <p>짧은 모음과 긴 모음을 이어서 들려줘요.</p>
      <div className="chips">{[['a', 'name-a'], ['i', 'name-i'], ['o', 'name-o'], ['u', 'name-u'], ['e', 'name-e']].map(([a, b]) => <button key={a + b} lang="en" onClick={() => play(a, b)} aria-label={`${a}, ${b} 비교해서 듣기`}>{a} · {b.replace('name-', '긴 ')}</button>)}</div>
      <h2>확인용 설정</h2>
      <div className="item"><b>모든 구역 열어 두기</b><button aria-pressed={openAll} onClick={() => onOpenAll(!openAll)}>{openAll ? '켜짐' : '꺼짐'}</button></div>
      <p>켜면 이 기기에서는 퀴즈를 통과하지 않아도 모든 행성과 구역 퀴즈를 해 볼 수 있어요.</p>
      <h2>의견 쓰기</h2>
      <label htmlFor="memo">획순, 그림, 단어, 난이도, 디자인 중 고칠 점을 자유롭게 적어 주세요.</label>
      <textarea id="memo" rows="4" value={memo} onChange={(e) => { setMemo(e.target.value); store.write('phonics-memo-9', e.target.value) }} />
      <h2>결과 보내기</h2>
      <pre>{text}</pre>
      {db ? <button className="next" onClick={send} disabled={sending}>한 번에 보내기</button> : <p className="note">보내기는 Claude에 로그인한 크롬이나 사파리에서 할 수 있어요.</p>}
      <button className="soft" onClick={copy}>글로 복사하기</button>
      <p className="note" role="status">{message}</p>
    </main>
  )
}
