import { useEffect, useState } from 'react'
import { candidates, play, stopAll, store } from '../audio.js'
import { order, planets, zones } from '../planets.js'
import { Picture, wordKo } from './Pictures.jsx'
import VoiceRecorder from './VoiceRecorder.jsx'

// 1차 검수에서 이미 통과한 소리
const PASSED = ['s', 't', 'moon', 'milk', 'map', 'mouse', 'sun', 'ball', 'hat', 'house', 'sock', 'bus']
const ids = order.filter((l) => planets[l].sound === l) // c는 k와 같은 소리라 따로 묻지 않는다
const newWords = (l) => planets[l].words.filter((w, i, a) => !PASSED.includes(w) && a.indexOf(w) === i && order.find((o) => planets[o].words.includes(w)) === l)
const words = order.flatMap(newWords)

function firstPick() {
  const p = store.read('phonics-pick') || {}
  if (!p.m && store.read('phonics-take-m')) p.m = 'take' // 지난번 화면에서 이미 녹음한 경우
  return { s: 's', t: 't', ...p }
}

// 선생님 검수 화면: 낱소리 고르기·녹음, 단어 확인, 의견 쓰기를 한 번에 하고 한 번에 보낸다.
export default function Review({ onBack }) {
  const [pick, setPick] = useState(firstPick)
  const [marks, setMarks] = useState(store.read('phonics-words') || {})
  const [memo, setMemo] = useState(store.read('phonics-memo') || '')
  const [open, setOpen] = useState(null)
  const [db, setDb] = useState(null)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  useEffect(() => { let on = true; window.claude?.use?.('db').then((d) => on && setDb(d), () => {}); return () => { on = false } }, [])

  const choose = (l, v) => { const p = { ...pick, [l]: v }; setPick(p); store.write('phonics-pick', p) }
  const mark = (ws, v) => { const m = { ...marks }; ws.forEach((w) => { m[w] = v }); setMarks(m); store.write('phonics-words', m) }
  const leftS = ids.filter((l) => !pick[l]), leftW = words.filter((w) => !marks[w])
  const result = {
    sounds: Object.fromEntries(ids.map((l) => [l, pick[l] || null])),
    redoWords: words.filter((w) => marks[w] === 'redo'), unheardWords: leftW, memo,
  }
  const name = (l) => (pick[l] === 'take' ? '직접 녹음' : pick[l] === l ? '통과' : pick[l] ? `${pick[l].split('-')[1]}번` : '아직')
  const text = `[자음 소리 검수]\n낱소리: ${ids.map((l) => `${l} ${name(l)}`).join(', ')}\n다시 만들 단어: ${result.redoWords.join(', ') || '없음'}\n아직 안 들은 단어: ${leftW.join(', ') || '없음'}\n의견: ${memo || '없음'}`

  const send = async () => {
    setSending(true)
    try {
      const takes = ids.filter((l) => pick[l] === 'take')
      for (const [i, l] of takes.entries()) {
        setMessage(`녹음을 보내는 중… (${i + 1}/${takes.length})`)
        await db.doc(`recordings/${l}`).set({ audio: store.read(`phonics-take-${l}`), sentAt: new Date().toISOString() })
      }
      await db.doc('recordings/_result').set({ ...result, sentAt: new Date().toISOString() })
      setMessage('모두 보냈어요! 대화창에 “검수 보냈어요”라고 알려 주세요.')
    } catch { setMessage('보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 고른 내용은 이 기기에 남아 있어요.') }
    setSending(false)
  }
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => setMessage('복사했어요. 대화창에 붙여 넣어 주세요. 녹음은 복사되지 않아요.'), () => setMessage('복사가 막혀 있어요. 위의 글을 길게 눌러 복사해 주세요.'))

  return (
    <main className="review">
      <button className="soft" onClick={() => { stopAll(); onBack() }}>처음 화면으로</button>
      <h1>소리 검수</h1>
      <p>지난번에 통과한 소리는 뺐어요. 고른 내용은 자동으로 저장되니 나누어 하셔도 됩니다.</p>
      <p className="left">남은 것: 낱소리 {leftS.length}개, 단어 {leftW.length}개</p>
      <p>낱소리는 후보를 듣고 나은 것을 고르세요. 뒤에 “으”나 “어”가 또렷하게 붙거나 어색하면 <b>직접 녹음</b>하세요. 조용한 곳에서 휴대폰을 한 뼘쯤 떨어뜨리면 좋아요.</p>
      {zones.map((z) => (
        <section key={z.name}>
          <h2>{z.name}</h2>
          {z.ids.map((l) => {
            const ws = newWords(l), has = ids.includes(l) && !PASSED.includes(l)
            if (!has && !ws.length) return null
            return (
              <article key={l} data-letter={l}>
                <h3 lang="en">{planets[l].show[1]}{l === 'c' && <small lang="ko">소리는 k와 같아요</small>}{has && <small lang="ko">{pick[l] ? `낱소리: ${name(l)}` : '낱소리를 골라 주세요'}</small>}</h3>
                {l === 'm' && <p>4~7번은 새로 만든 소리예요. 가장 나은 것을 하나 골라 주세요.</p>}
                {has && candidates(l).map((c, i) => (
                  <div className="item" key={c}><b>낱소리 {i + 1}번</b><button onClick={() => play(c)}>듣기</button><button aria-pressed={pick[l] === c} onClick={() => choose(l, c)}>이걸로</button></div>
                ))}
                {has && <div className="item"><b>{l === 'm' ? '모두 어색해요' : '둘 다 어색해요'}</b>
                  {store.read(`phonics-take-${l}`) && <button onClick={() => play({ src: store.read(`phonics-take-${l}`) })}>내 녹음 듣기</button>}
                  <button aria-pressed={pick[l] === 'take'} aria-expanded={open === l} onClick={() => setOpen(open === l ? null : l)}>직접 녹음</button></div>}
                {open === l && <VoiceRecorder sound={l} onChoose={() => choose(l, 'take')} />}
                {ws.map((w) => (
                  <div className="item" key={w}><Picture word={w} /><b><span lang="en">{w}</span> <small>{wordKo(w)}</small></b><button onClick={() => play(w)}>듣기</button>
                    <button aria-pressed={marks[w] === 'good'} onClick={() => mark([w], 'good')}>좋음</button>
                    <button aria-pressed={marks[w] === 'redo'} onClick={() => mark([w], 'redo')}>다시</button></div>
                ))}
              </article>
            )
          })}
        </section>
      ))}
      <h2>의견 쓰기</h2>
      <label htmlFor="memo">획순, 그림, 단어, 난이도, 디자인 중 고칠 점을 자유롭게 적어 주세요.</label>
      <textarea id="memo" rows="5" value={memo} onChange={(e) => { setMemo(e.target.value); store.write('phonics-memo', e.target.value) }} />
      <h2>결과 보내기</h2>
      <pre>{text}</pre>
      {db ? <button className="next" onClick={send} disabled={sending}>한 번에 보내기</button> : <p className="note">보내기는 Claude에 로그인한 크롬이나 사파리에서 할 수 있어요.</p>}
      <button className="soft" onClick={copy}>글로 복사하기</button>
      <p className="note" role="status">{message}</p>
    </main>
  )
}
