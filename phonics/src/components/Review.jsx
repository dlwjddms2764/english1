import { useEffect, useState } from 'react'
import { OPEN, PICKS, play, stopAll, store } from '../audio.js'
import { Picture, wordKo } from './Pictures.jsx'
import VoiceRecorder from './VoiceRecorder.jsx'

const items = Object.keys(OPEN)
const ABC = [...'abcdefghijklmnopqrstuvwxyz']
const isSound = (n) => n.length === 1

// 선생님 검수 화면: 아직 확정되지 않은 소리(OPEN)만 보여 주고, 결과를 한 번에 보낸다.
export default function Review({ onBack, openAll, onOpenAll }) {
  const [pick, setPick] = useState(store.read(PICKS) || {})
  const [memo, setMemo] = useState(store.read('phonics-memo-4') || '')
  const [names, setNames] = useState(store.read('phonics-names-bad') || []) // 어색한 글자 이름
  const [heard, setHeard] = useState(null)
  const [rec, setRec] = useState(null)
  const [db, setDb] = useState(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  useEffect(() => { let on = true; window.claude?.use?.('db').then((d) => on && setDb(d), () => {}); return () => { on = false } }, [])

  const choose = (n, v) => { const p = { ...pick, [n]: v }; setPick(p); store.write(PICKS, p) }
  const left = items.filter((n) => !pick[n])
  const label = (n) => (pick[n] === 'take' ? '직접 녹음' : pick[n] === 'none' ? '모두 어색함' : pick[n] ? `${OPEN[n].indexOf(pick[n]) + 1}번` : '아직')
  const text = `[단모음 소리 검수]\n${items.map((n) => `${n}: ${label(n)}`).join('\n')}\n어색한 글자 이름: ${names.join(', ') || '없음'}\n의견: ${memo || '없음'}`

  const send = async () => {
    setSending(true); setMessage('보내는 중…')
    try {
      const sentAt = new Date().toISOString()
      for (const n of items.filter((i) => pick[i] === 'take')) await db.doc(`recordings/${n}`).set({ audio: store.read(`phonics-take-${n}`), sentAt })
      await db.doc('recordings/_result-4').set({ pick: Object.fromEntries(items.map((n) => [n, pick[n] || null])), names, memo, sentAt })
      setMessage('보냈어요! 대화창에 “검수 보냈어요”라고 알려 주세요.')
    } catch { setMessage('보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 고른 내용은 이 기기에 남아 있어요.') }
    setSending(false)
  }
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => setMessage('복사했어요. 대화창에 붙여 넣어 주세요.'), () => setMessage('복사가 막혀 있어요. 위의 글을 길게 눌러 복사해 주세요.'))

  return (
    <main className="review">
      <button className="soft" onClick={() => { stopAll(); onBack() }}>처음 화면으로</button>
      <h1>소리 검수</h1>
      <p>{items.length ? `고르신 소리는 모두 앱에 넣었어요. 단모음 은하에 새로 들어간 소리 ${items.length}개만 듣고 하나씩 골라 주세요. l은 w처럼 들려서 새로 만들었어요. 모음은 서로 구별되는지도 비교해 주세요.` : '지금은 검수할 소리가 없어요.'}</p>
      <p className="left">{left.length ? `남은 것: ${left.join(', ')}` : '모두 골랐어요. 아래에서 보내 주세요.'}</p>
      {items.map((n) => (
        <article key={n} data-letter={n}>
          <h3 lang="en">{n}<small lang="ko">{isSound(n) ? '낱소리' : wordKo(n)}</small></h3>
          {OPEN[n].map((c, i) => (
            <div className="item" key={c}>{!isSound(n) && <Picture word={n} />}<b>{i + 1}번</b><button onClick={() => play(c)}>듣기</button><button aria-pressed={pick[n] === c} onClick={() => choose(n, c)}>이걸로</button></div>
          ))}
          <div className="item"><b>모두 어색해요</b><button aria-pressed={pick[n] === 'none'} onClick={() => choose(n, 'none')}>다시 만들기</button>
            {isSound(n) && <button aria-pressed={pick[n] === 'take'} aria-expanded={rec === n} onClick={() => setRec(rec === n ? null : n)}>직접 녹음</button>}</div>
          {rec === n && <VoiceRecorder sound={n} onChoose={() => choose(n, 'take')} />}
        </article>
      ))}
      <h2>알파벳 이름</h2>
      <p>글자를 누르면 이름이 나와요. 어색한 것만 ‘어색해요’를 눌러 표시해 주세요. 표시가 없으면 좋은 것으로 알게요.</p>
      <div className="chips">{ABC.map((l) => <button key={l} lang="en" className={names.includes(l) ? 'bad' : ''} aria-pressed={heard === l} onClick={() => { setHeard(l); play(`name-${l}`) }}>{l.toUpperCase()}</button>)}</div>
      <div className="item"><b>{heard ? `${heard.toUpperCase()} 이름` : '글자를 먼저 눌러요'}</b><button disabled={!heard} aria-pressed={names.includes(heard)} onClick={() => { const v = names.includes(heard) ? names.filter((x) => x !== heard) : [...names, heard]; setNames(v); store.write('phonics-names-bad', v) }}>어색해요</button></div>
      <h2>확인용 설정</h2>
      <div className="item"><b>모든 구역 열어 두기</b><button aria-pressed={openAll} onClick={() => onOpenAll(!openAll)}>{openAll ? '켜짐' : '꺼짐'}</button></div>
      <p>켜면 이 기기에서는 퀴즈를 통과하지 않아도 모든 행성과 구역 퀴즈를 해 볼 수 있어요.</p>
      <h2>의견 쓰기</h2>
      <label htmlFor="memo">획순, 그림, 단어, 난이도, 디자인 중 고칠 점을 자유롭게 적어 주세요.</label>
      <textarea id="memo" rows="4" value={memo} onChange={(e) => { setMemo(e.target.value); store.write('phonics-memo-4', e.target.value) }} />
      <h2>결과 보내기</h2>
      <pre>{text}</pre>
      {db ? <button className="next" onClick={send} disabled={sending}>한 번에 보내기</button> : <p className="note">보내기는 Claude에 로그인한 크롬이나 사파리에서 할 수 있어요.</p>}
      <button className="soft" onClick={copy}>글로 복사하기</button>
      <p className="note" role="status">{message}</p>
    </main>
  )
}
