import { useEffect, useRef, useState } from 'react'
import { play, stopAll, store } from '../audio.js'

const MAX_MS = 4000
const LONG = 'msnflvzr'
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

// 선생님 목소리로 낱소리 녹음하기. 고른 녹음은 이 기기에만 저장된다. 보내기는 검수 화면 아래에서 한 번에 한다.
export default function VoiceRecorder({ sound, onChoose }) {
  const [state, setState] = useState('idle') // idle | recording
  const [takes, setTakes] = useState([])
  const [chosen, setChosen] = useState(null)
  const [message, setMessage] = useState('')
  const mr = useRef(null), stream = useRef(null), timer = useRef(null), alive = useRef(true)
  const release = () => { clearTimeout(timer.current); stream.current?.getTracks().forEach((t) => t.stop()) }

  useEffect(() => {
    alive.current = true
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
  const choose = (i) => {
    if (!store.write(`phonics-take-${sound}`, takes[i].src)) { setMessage('기기에 저장하지 못했어요. 비공개 창이 아닌지 확인해 주세요.'); return }
    setChosen(i); onChoose()
  }

  return (
    <div className="voice">
      <p>{LONG.includes(sound) ? '1~2초 길게 소리 내고, 소리를 멈춘 뒤에 정지를 누르세요.' : '짧게 한 번만 소리 내세요. 뒤에 “으”나 “어”가 최대한 붙지 않게 해 주세요.'}</p>
      {state === 'recording'
        ? <button className="rec live" onClick={() => mr.current?.state === 'recording' && mr.current.stop()}><i />정지</button>
        : <button className="rec" onClick={start}><i />{takes.length ? '한 번 더 녹음하기' : '녹음하기'}</button>}
      {takes.map((t, i) => (
        <div className="item" key={i}><b>녹음 {i + 1}</b><button onClick={() => play({ src: t.src })}>듣기</button><button aria-pressed={chosen === i} onClick={() => choose(i)}>이걸로 할게요</button>{t.warn && <small>{t.warn}</small>}</div>
      ))}
      <p className="note" role="status">{message}</p>
    </div>
  )
}
