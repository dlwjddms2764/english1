import { useEffect } from 'react'

// 새 배지를 받았을 때 화면 위에 잠깐 나타나는 알림
export default function Toast({ badge, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500)
    return () => clearTimeout(t)
  }, [badge, onDone])
  return (
    <div className="toast" role="status" onClick={onDone}>
      <span className="toast-icon">{badge.icon}</span>
      <span>
        <strong>새 배지!</strong> {badge.name}
        <br />
        <small>{badge.desc}</small>
      </span>
    </div>
  )
}
