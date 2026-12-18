import { useEffect, useState } from 'react'

// 타이핑 효과: 한 글자씩 써지고, 다 써지면 잠시 쉬었다가 지운 뒤 처음부터 반복합니다.
// (외부 라이브러리 없이 setTimeout만 사용)
export default function Typewriter({ text, typeDelay = 120, eraseDelay = 50, pause = 2000 }) {
  const [count, setCount] = useState(0)
  const [erasing, setErasing] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduced) return
    let delay = typeDelay
    let next = () => setCount((c) => c + 1)
    if (!erasing && count === text.length) {
      delay = pause // 다 써지면 2초 쉬기
      next = () => setErasing(true)
    } else if (erasing && count === 0) {
      delay = typeDelay
      next = () => setErasing(false)
    } else if (erasing) {
      delay = eraseDelay
      next = () => setCount((c) => c - 1)
    }
    const t = setTimeout(next, delay)
    return () => clearTimeout(t)
  }, [count, erasing, text, typeDelay, eraseDelay, pause, reduced])

  return (
    <p className="typewriter" aria-label={text}>
      <span aria-hidden="true">{reduced ? text : text.slice(0, count)}</span>
      <span className="caret" aria-hidden="true">|</span>
    </p>
  )
}
