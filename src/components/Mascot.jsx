// 마스코트 "루루" (앵무새 선장) — 그림은 SVG 코드로 직접 그렸습니다.
// mood: 'normal' | 'happy' | 'sad' | 'cheer'
export const MASCOT_NAME = '루루'

export function MascotFace({ mood = 'normal', size = 96 }) {
  const happy = mood === 'happy' || mood === 'cheer'
  return (
    <svg className={'mascot-svg ' + mood} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`마스코트 ${MASCOT_NAME}`}>
      {/* 꼬리 깃털 */}
      <path d="M38 98 L26 116 L44 104 Z" fill="#ff7a1a" />
      <path d="M48 102 L44 119 L56 104 Z" fill="#ffc21a" />
      {/* 몸 */}
      <ellipse cx="60" cy="72" rx="34" ry="36" fill="#2bb673" />
      <ellipse cx="60" cy="82" rx="20" ry="22" fill="#bff0d1" />
      {/* 날개 */}
      <g className="wing-l">
        <ellipse cx="28" cy="78" rx="10" ry="20" fill="#1e9e5a" transform="rotate(20 28 78)" />
      </g>
      <g className="wing-r">
        <ellipse cx="92" cy="78" rx="10" ry="20" fill="#1e9e5a" transform="rotate(-20 92 78)" />
      </g>
      {/* 눈 */}
      {happy ? (
        <>
          <path d="M40 58 Q46 50 52 58" stroke="#1d2b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M68 58 Q74 50 80 58" stroke="#1d2b3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="46" cy="57" r="9" fill="#fff" />
          <circle cx="74" cy="57" r="9" fill="#fff" />
          <circle cx="47" cy="58" r="4.5" fill="#1d2b3a" />
          <circle cx="75" cy="58" r="4.5" fill="#1d2b3a" />
          <circle cx="48.5" cy="56" r="1.5" fill="#fff" />
          <circle cx="76.5" cy="56" r="1.5" fill="#fff" />
        </>
      )}
      {mood === 'sad' && (
        <>
          <path d="M37 45 L53 49" stroke="#1d2b3a" strokeWidth="3" strokeLinecap="round" />
          <path d="M83 45 L67 49" stroke="#1d2b3a" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 50 Q96 58 92 61 Q88 58 92 50 Z" fill="#7fd6f2" />
        </>
      )}
      {/* 볼 */}
      <ellipse cx="38" cy="70" rx="6" ry="4" fill="#ff9ab0" opacity="0.7" />
      <ellipse cx="82" cy="70" rx="6" ry="4" fill="#ff9ab0" opacity="0.7" />
      {/* 부리 */}
      <path d="M52 66 Q60 62 68 66 Q64 78 60 80 Q56 78 52 66 Z" fill="#ffb020" stroke="#e2620a" strokeWidth="1.5" />
      {/* 선장 모자 */}
      <path d="M26 40 Q60 8 94 40 Z" fill="#0b4f75" />
      <rect x="24" y="37" width="72" height="8" rx="4" fill="#063b57" />
      <circle cx="60" cy="28" r="6" fill="#ffc21a" />
      <path d="M60 24 L60 32 M56 29 Q60 34 64 29" stroke="#063b57" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

// 말풍선과 함께 보여 주는 마스코트
export default function Mascot({ mood = 'normal', message, size = 80, className = '' }) {
  return (
    <div className={'mascot ' + className}>
      <MascotFace mood={mood} size={size} />
      {message && (
        <div className="bubble" role="status">
          {message}
        </div>
      )}
    </div>
  )
}

// 상황별 대사 (무작위로 하나씩)
const LINES = {
  correct: ['정답이야! 최고야! 🎉', '와, 완벽해!', '역시 너야!', '좋아, 이 기세로 가자!', '맞았어! 문법 고수인걸?'],
  combo: ['연속 정답! 불타오르는데? 🔥', '멈출 수 없어! 계속 가자!'],
  wrong: ['괜찮아, 해설을 같이 보자!', '틀려도 괜찮아. 오답노트에 넣어 둘게!', '아깝다! 다음엔 꼭 맞힐 거야.', '실수는 배움의 시작이야!'],
  map: ['어느 섬부터 가 볼까?', '오늘도 문법 모험을 떠나 보자!', '섬을 하나씩 정복해 보자!', '보스를 물리치면 다음 섬이 열려!'],
  pass: ['해냈어! 정말 대단해!', '스테이지 통과! 자랑스러워!'],
  fail: ['조금만 더 하면 돼! 다시 도전해 보자.', '포기하지 마! 오답노트로 복습하면 금방이야.'],
}
export const line = (kind) => {
  const list = LINES[kind]
  return list[Math.floor(Math.random() * list.length)]
}
