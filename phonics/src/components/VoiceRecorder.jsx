import { useEffect, useRef, useState } from 'react'
import { play, stopAll, store } from '../audio.js'

const MAX_MS = 4000
const toDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob) })

// 너무 작거나 짧게 녹음되면 알려 준다. 확인할 수 없는 기기에서는 그냥 넘어간다.
async function problem(blob) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const a = (await ctx.decodeAudioData(await blob.arrayBuffer())).getChannelData(0)
    ctx.close()
    let peak = 0, loud = 0
    for (const v of a) peak = Math.max(peak, Math.abs(v))
    for (const v of a) if (Math.abs(v) > peak * 0.2) loud++
    if (peak < 0.02) return '소리가 너무 작아요. 휴대폰을 더 가까이 대 보세요.'
    if (peak > 0.99) return '소리가 너무 커서 찌그러졌을 수 있어요. 조금 떨어져 보세요.'
    return ''
  } catch { return '' }
}

// 선생님 목소리로 낱소리 녹음하기. "보내기"를 눌러야만 기기 밖(이 페이지의 비공개 저장소)으로 나간다.
export default function VoiceRecorder({ sound }) {
  const [state, setState] = useState('idle') // idle | recording
  const [takes, setTakes] = useState([])
  const [chosen, setChosen] = useState(null)
  const [message, setMessage] = useState('')
  const [db, setDb] = useState(null)
  const [sending, setSending] = useState(false)
  const mr = useRef(null), stream = useRef(null), timer = useRef(null), alive = useRef(true)
  const release = () => { clearTimeout(timer.current); stream.current?.getTracks().forEach((t) => t.stop()) }

  useEffect(() => {
    alive.current = true
    window.claude?.use?.('db').then((d) => alive.current && setDb(d), () => {})
    return () => { alive.current = false; release() }
  }, [])

  const start = async () => {
    stopAll(); setMessage('')
    try {
      // 잡음 제거 기능은 길게 끄는 콧소리를 잡음으로 여겨 지우므로 끈다
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      if (!alive.current) { s.getTracks().forEach((t) => t.stop()); return }
      stream.current = s
      const chunks = []
      const r = new MediaRecorder(s)
      mr.current = r
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      r.onstop = async () => {
        release()
        if (!alive.current) return
        setState('idle')
        if (!chunks.length) { setMessage('녹음되지 않았어요. 다시 해 주세요.'); return }
        const blob = new Blob(chunks, { type: r.mimeType })
        const [src, warn] = await Promise.all([toDataUrl(blob), problem(blob)])
        if (!alive.current) return
        setTakes((t) => [...t, { src, warn }]); play({ src })
      }
      r.start(); setState('recording')
      timer.current = setTimeout(() => r.state === 'recording' && r.stop(), MAX_MS)
    } catch {
      release()
      if (alive.current) { setState('idle'); setMessage('마이크를 쓸 수 없어요. Claude 앱이 아닌 크롬이나 사파리로 열고, 마이크를 허용해 주세요.') }
    }
  }
  const choose = (i) => { setChosen(i); store.write(`phonics-take-${sound}`, takes[i].src); setMessage('이 기기의 앱에 적용했어요. 마음에 들면 아래의 보내기를 눌러 주세요.') }
  const send = async () => {
    setSending(true); setMessage('보내는 중…')
    try {
      await db.doc(`recordings/${sound}`).set({ audio: takes[chosen].src, sentAt: new Date().toISOString() })
      setMessage('보냈어요! 대화창에 “녹음 보냈어요”라고 알려 주세요.')
    } catch { setMessage('보내지 못했어요. 잠시 뒤 다시 눌러 주세요.') }
    setSending(false)
  }

  return (
    <div className="voice">
      <p>조용한 곳에서 휴대폰을 한 뼘쯤 떨어뜨리고, 입술을 다문 채 1~2초 동안 “mmm” 하고 내 주세요. 끝에 입을 벌리면 “므”가 되니, 소리를 멈춘 뒤에 정지를 누르세요.</p>
      {state === 'recording'
        ? <button className="rec live" onClick={() => mr.current?.state === 'recording' && mr.current.stop()}><i />정지</button>
        : <button className="rec" onClick={start}><i />{takes.length ? '한 번 더 녹음하기' : '녹음하기'}</button>}
      {takes.map((t, i) => (
        <div className="item" key={i}><b>녹음 {i + 1}</b><button onClick={() => play({ src: t.src })}>듣기</button><button aria-pressed={chosen === i} onClick={() => choose(i)}>이걸로 할게요</button>{t.warn && <small>{t.warn}</small>}</div>
      ))}
      {chosen !== null && db && <button className="next" onClick={send} disabled={sending}>고른 녹음 보내기</button>}
      {chosen !== null && !db && <p className="note">지금은 보내기를 쓸 수 없어요. Claude에 로그인한 브라우저에서 열어 주세요.</p>}
      <p className="note" role="status">{message}</p>
    </div>
  )
}
