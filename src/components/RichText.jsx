// **굵게** 표시와 빈칸(___)을 화면에 맞게 그려 줍니다.
export default function RichText({ text, blank }) {
  if (!text) return null
  const parts = String(text).split(/(\*\*[^*]+\*\*|___)/g)
  return parts.map((part, i) => {
    if (part === '___') return <span key={i} className="blank">{blank || '\u00A0'}</span>
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="hl">{part.slice(2, -2)}</strong>
    return <span key={i}>{part}</span>
  })
}
