import { useEffect, useRef, useState } from 'react'
import { play, stopAll } from '../audio.js'
import { Picture, Speaker, Word, wordKo } from './Pictures.jsx'

const MAX_MS = 3000

// 활동 1: 듣고 따라 말하기. 녹음은 이 기기의 메모리에만 있고 화면을 떠나면 사라진다.
export default function Listen({ planet, onDone }) {
  const [heard, setHeard] = useState(false)
  const [active, setActive] = useState(null)
  const [rec, setRec] = useState('idle') // idle | asking | recording | ready | none
  const [message, setMessage] = useState('')
  const mr = useRef(null), stream = useRef(null), src = useRef(null), timer = useRef(null), alive = useRef(true)

  const hear = async (key, ...items) => {
    setActive(key)
    const ended = await play(...items)
    if (!alive.current) return
    if (ended) { setActive(null); setHeard(true) }
  }

  const release = () => { clearTimeout(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }

  useEffect(() => {
    alive.current = true
    hear('m', { say: `잘 듣고 따라 해 보세요. ${planet.hint}` }, planet.sound, planet.sound)
    return () => { alive.current = false; release(); if (src.current) URL.revokeObjectURL(src.current) }
  }, [])

  const compare = () => hear('compare', planet.sound, { src: src.current })

  const start = async () => {
    stopAll(); setActive(null); setMessage(''); setRec('asking')
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('unsupported')
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) { s.getTracks().forEach((t) => t.stop()); return }
      stream.current = s
      const chunks = []
      const r = new MediaRecorder(s)
      mr.current = r
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      r.onstop = () => {
        release()
        if (!alive.current) return
        if (!chunks.length) { setRec('idle'); setMessage('소리가 녹음되지 않았어요. 한 번 더 해 볼까요?'); return }
        if (src.current) URL.revokeObjectURL(src.current)
        src.current = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }))
        setRec('ready'); compare()
      }
      r.start(); setRec('recording')
      timer.current = setTimeout(() => r.state === 'recording' && r.stop(), MAX_MS)
    } catch {
      release()
      if (!alive.current) return
      setRec('none'); setMessage('지금은 마이크를 쓸 수 없어요. 소리를 듣고 입으로 따라 해 보세요.')
    }
  }
  const stop = () => mr.current?.state === 'recording' && mr.current.stop()

  return (
    <>
      <h1>듣고 따라 말해요</h1>
      <button className="bigletter" onClick={() => hear('m', planet.sound)} aria-label={`${planet.id} 소리 듣기`}>
        <span className="letters" lang="en">{planet.title}</span>
        <span className={active === 'm' ? 'chip on' : 'chip'}><Speaker />소리 듣기</span>
      </button>
      <p className="hint">{planet.hint}</p>
      <div className="row3">
        {planet.words.map((w) => (
          <button key={w} className={`tile ${active === w ? 'on' : ''}`} onClick={() => hear(w, planet.sound, w)} aria-label={`${w}, ${wordKo(w)} 듣기`}>
            <Picture word={w} /><Word word={w} planet={planet} />
          </button>
        ))}
      </div>
      {planet.also && <div className="also"><p>{planet.also.hint}</p>{planet.also.words.map((w) => <button key={w} className={active === w ? 'chip on' : 'chip'} onClick={() => hear(w, planet.also.sound, w)} aria-label={`${w}, ${wordKo(w)} 듣기`}><Speaker /><Word word={w} planet={planet} /></button>)}</div>}
      <div className="recorder">
        {rec === 'recording'
          ? <button className="rec live" onClick={stop}><i />녹음 중… 다 했으면 누르세요</button>
          : rec !== 'none' && <button className="rec" onClick={start} disabled={rec === 'asking'}><i />{rec === 'ready' ? '다시 녹음하기' : '내 소리 녹음하기'}</button>}
        {rec === 'ready' && <button className={`soft ${active === 'compare' ? 'on' : ''}`} onClick={compare}><Speaker />번갈아 듣기</button>}
      </div>
      <p className="note" role="status">{message}</p>
      <button className="next" disabled={!heard || rec === 'recording'} onClick={onDone}>다음</button>
    </>
  )
}
