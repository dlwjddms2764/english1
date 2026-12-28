import { useEffect, useMemo, useRef, useState } from 'react'
import { play } from '../audio.js'

const NEAR = 30 // 길에서 이만큼 벗어나도 봐준다 (화면 크기 300 기준)
const STEP = 6

function sample(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  p.setAttribute('d', d)
  const n = Math.ceil(p.getTotalLength() / STEP)
  return Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength((p.getTotalLength() * i) / n); return [q.x, q.y] })
}

// 활동 2: 획순대로 따라 쓰기. 대문자 다음에 소문자.
export default function Trace({ planet, onDone }) {
  const [size, setSize] = useState(planet.strokes.upper ? 'upper' : 'lower')
  const [pos, setPos] = useState({ stroke: 0, at: 0 })
  const live = useRef(pos), down = useRef(false), svg = useRef(null)
  const paths = useMemo(() => planet.strokes[size].map(sample), [planet, size])
  const done = pos.stroke >= paths.length
  const wide = planet.paper || 300 // 두 글자는 넓은 종이에 쓴다. 화면에서는 작아지므로 그만큼 더 봐준다.
  const near = (NEAR * wide) / 300

  const move = (p) => { live.current = p; setPos(p) }
  const reset = () => move({ stroke: 0, at: 0 })

  useEffect(() => {
    reset()
    play({ say: size === 'upper' ? '노란 점에서 시작해, 대문자를 따라 써 보세요.' : planet.strokes.upper ? '이번에는 소문자를 써 보세요.' : '노란 점에서 시작해, 두 글자를 이어서 써 보세요.' })
  }, [size])

  const point = (e) => {
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse())
    return [q.x, q.y]
  }
  const follow = (e) => {
    let { stroke, at } = live.current
    if (!down.current || stroke >= paths.length) return
    const pts = paths[stroke]
    if (pts.length <= 3) { // 점 찍기
      const [x, y] = point(e)
      if (Math.hypot(pts[0][0] - x, pts[0][1] - y) > near) return
      at = pts.length
    }
    // 빨리 그으면 중간 점이 빠지므로 브라우저가 모아 둔 점까지 모두 쓴다
    const events = e.nativeEvent.getCoalescedEvents?.() || []
    for (const ev of events.length ? events : [e]) {
      const [x, y] = point(ev)
      // 바로 앞의 짧은 구간만 살펴 획을 건너뛰지 못하게 한다
      let best = -1, d = near
      for (let i = at; i < Math.min(at + 9, pts.length); i++) {
        const k = Math.hypot(pts[i][0] - x, pts[i][1] - y)
        if (k < d) { d = k; best = i }
      }
      if (best > at) at = best
    }
    if (at >= pts.length - 2) {
      down.current = false
      const last = stroke + 1 >= paths.length
      move({ stroke: stroke + 1, at: 0 })
      if (last) play(planet.sound)
    } else if (at !== live.current.at) move({ stroke, at })
  }
  const press = (e) => { svg.current.setPointerCapture?.(e.pointerId); down.current = true; follow(e) }
  const lift = () => { down.current = false }

  const line = (pts) => pts.map((p) => p.join(',')).join(' ')
  const cur = !done && paths[pos.stroke]
  const dot = cur && cur[pos.at]
  const ahead = cur && cur[Math.min(pos.at + 6, cur.length - 1)]
  const angle = cur && (Math.atan2(ahead[1] - dot[1], ahead[0] - dot[0]) * 180) / Math.PI

  return (
    <>
      <h1>{size === 'upper' ? '대문자를' : planet.strokes.upper ? '소문자를' : '두 글자를'} 따라 써요</h1>
      <div className="paper">
        <svg ref={svg} className={wide > 300 ? 'wide' : ''} viewBox={`0 0 ${wide} ${/[gjpqy]/.test(planet.id) && size === 'lower' ? 312 : 260}`} onPointerDown={press} onPointerMove={follow} onPointerUp={lift} onPointerCancel={lift} role="img" aria-label={`${size === 'upper' ? '대문자' : '소문자'} ${planet.id} 따라 쓰기`}>
          <path d={`M10 40H${wide - 10}M10 220H${wide - 10}`} stroke="#e5c9b4" strokeWidth="2" /><path d={`M10 105H${wide - 10}`} stroke="#e5c9b4" strokeWidth="2" strokeDasharray="8 8" />
          {planet.magic && <path d="M232 220H318" stroke="#b98d77" strokeWidth="8" strokeLinecap="round" />}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {planet.strokes[size].map((d) => <path key={d} d={d} stroke="#f3dccb" strokeWidth="30" />)}
            {paths.map((p, i) => (i < pos.stroke || (i === pos.stroke && pos.at > 0)) && <polyline key={i} points={line(i < pos.stroke ? p : p.slice(0, pos.at + 1))} style={{ stroke: "var(--pink)" }} className="ink" strokeWidth="26" />)}
            {cur && <polyline points={line(cur.slice(pos.at))} stroke="#b98d77" strokeWidth="3" strokeDasharray="2 9" />}
          </g>
          {cur && <g transform={`translate(${dot}) rotate(${angle})`}><circle r="19" fill="#ffd35c" stroke="#12323c" strokeWidth="3" /><path d="M-7 0H7M1-7 8 0 1 7" fill="none" stroke="#12323c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>}
        </svg>
      </div>
      <p className="note" role="status">{done ? '멋지게 썼어요!' : `${cur.length <= 3 ? '노란 점을 콕 찍어 보세요.' : '노란 점을 화살표 방향으로 끌어 보세요.'} (${pos.stroke + 1}/${paths.length}획)`}</p>
      <div className="recorder"><button className="soft" onClick={reset}>처음부터 다시 쓰기</button></div>
      <button className="next" disabled={!done} onClick={() => (size === 'upper' ? setSize('lower') : onDone())}>다음</button>
    </>
  )
}
