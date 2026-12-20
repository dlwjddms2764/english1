// 마스코트 "정은샘" — 분홍 베레모와 별 요술봉을 든 화사한 선생님. 그림은 SVG 코드로 직접 그렸습니다.
// mood: 'normal' | 'happy' | 'sad' | 'cheer'
export const MASCOT_NAME = '정은샘'

const SKIN = '#ffe6da'
const SKIN_SHADE = '#f5cdbd'
const LASH = '#1f1416'
const BROW = '#5b3f3a'

// 반짝이(네 갈래 별)
const sparkle = (x, y, r) => `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`

// 별 모양 (요술봉 끝)
const star = (cx, cy, R, r) => {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rad = i % 2 ? r : R
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`)
  }
  return pts.join(' ')
}

// 눈은 (0,0)을 중심으로 그리고, 오른눈은 좌우를 뒤집어 씁니다. 눈꼬리는 +x 쪽.
const EYE_WHITE = 'M-7.4 0.6 Q-0.4 -10.6 8.2 -0.6 Q2.6 8.4 -7.4 0.6 Z'

function OpenEye({ x, side }) {
  return (
    <g transform={`translate(${x} 63) scale(${side} 1)`}>
      <ellipse cx="1.4" cy="-7" rx="9" ry="3.6" fill="#ffb3cc" opacity="0.45" />
      <path d={EYE_WHITE} fill="#fff" />
      <g clipPath="url(#ms-eye-clip)">
        <circle cx="0.6" cy="-0.8" r="5.9" fill="url(#ms-iris)" />
        <circle cx="0.6" cy="-0.6" r="2.7" fill="#1a0d0c" />
      </g>
      <circle cx="2.6" cy="-3.2" r="2" fill="#fff" />
      <circle cx="-1.8" cy="1.8" r="0.9" fill="#fff" opacity="0.9" />
      <path d="M-7.8 0.8 Q-0.4 -11.6 8.2 -0.6 L10.6 -2.6" stroke={LASH} strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.4 -3.4 L8.6 -5.6" stroke={LASH} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M-5.8 -6.8 Q0.4 -12.2 7.6 -5" stroke="#d89a8e" strokeWidth="0.7" fill="none" />
      <path d="M-4 3.6 Q2 5.4 6.8 2.4" stroke="#8a5a52" strokeWidth="0.6" fill="none" />
    </g>
  )
}

function WinkEye({ x, side }) {
  return (
    <g transform={`translate(${x} 63) scale(${side} 1)`}>
      <ellipse cx="1" cy="-3.6" rx="8.4" ry="3.4" fill="#ffb3cc" opacity="0.5" />
      <path d="M-7 -0.6 Q0.6 4.8 8.6 -1.6" stroke={LASH} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M8.6 -1.6 L11 -3.4 M5.6 1.4 L6.8 3.6 M1.6 2.6 L2 5" stroke={LASH} strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

export function MascotFace({ mood = 'normal', size = 96 }) {
  const wink = mood === 'happy' || mood === 'cheer'
  const sad = mood === 'sad'
  return (
    <svg className={'mascot-svg ' + mood} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`마스코트 ${MASCOT_NAME}`}>
      <defs>
        <radialGradient id="ms-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff3b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ms-beret" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd6e4" />
          <stop offset="100%" stopColor="#f29bbb" />
        </linearGradient>
        <linearGradient id="ms-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a302d" />
          <stop offset="100%" stopColor="#2a1a1b" />
        </linearGradient>
        <radialGradient id="ms-iris" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#9a6a4f" />
          <stop offset="100%" stopColor="#3d2219" />
        </radialGradient>
        <clipPath id="ms-eye-clip">
          <path d={EYE_WHITE} />
        </clipPath>
        <linearGradient id="ms-lip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f47a9c" />
          <stop offset="100%" stopColor="#e05582" />
        </linearGradient>
      </defs>

      {/* 뒷머리: 풍성한 긴 웨이브 */}
      <path
        d="M34 44 Q24 60 26 78 Q20 88 26 98 Q20 108 25 120 L95 120 Q100 108 94 98 Q100 88 94 78 Q96 60 86 44 Q80 26 60 25 Q40 26 34 44 Z"
        fill="url(#ms-hair)"
      />
      <path d="M30 70 Q26 82 31 92 M28 100 Q25 110 29 118 M90 70 Q94 82 89 92 M92 100 Q95 110 91 118" stroke="#7a5650" strokeWidth="1.3" fill="none" opacity="0.7" strokeLinecap="round" />

      {/* 목, 어깨, 목걸이, 검은 오프숄더 + 시스루 소매 */}
      <path d="M54 82 L54 94 Q60 97 66 94 L66 82 Z" fill={SKIN_SHADE} />
      <path d="M30 120 Q33 99 52 95 Q60 98 68 95 Q87 99 90 120 Z" fill={SKIN} />
      <path d="M54 92 Q60 99 66 92" stroke="#e8b34a" strokeWidth="0.8" fill="none" />
      <circle cx="60" cy="97.6" r="1.4" fill="#fff" stroke="#e8b34a" strokeWidth="0.6" />
      <path d="M29 120 L31 108 Q60 101 89 108 L91 120 Z" fill="#1f1c24" />
      <path d="M31 108 Q60 101 89 108" stroke="#57505f" strokeWidth="1.1" fill="none" />
      <path d="M31 108 L26 120 M89 108 L94 120" stroke="#1f1c24" strokeWidth="4" opacity="0.55" />

      {/* 얼굴: 갸름한 V라인 */}
      <path d="M38 56 Q37 74 47 83 Q54 89 60 89 Q66 89 73 83 Q83 74 82 56 Q82 34 60 33 Q38 34 38 56 Z" fill={SKIN} />
      <path d="M47 83 Q54 89 60 89 Q66 89 73 83" stroke={SKIN_SHADE} strokeWidth="0.8" fill="none" />

      {/* 귀걸이: 금 링 + 진주 */}
      <circle cx="38.5" cy="71" r="2.6" fill="none" stroke="#e8b34a" strokeWidth="0.9" />
      <circle cx="38.5" cy="74.6" r="1.5" fill="#fff" stroke="#e8c9a0" strokeWidth="0.5" />

      {/* 앞머리: 옆으로 넘긴 머리 */}
      <path d="M37 60 Q34 36 58 31 Q84 30 84 58 Q80 44 70 39 Q63 46 50 45 Q42 49 37 60 Z" fill="url(#ms-hair)" />
      <path d="M44 42 Q54 38 66 37 M70 40 Q77 44 80 52" stroke="#7a5650" strokeWidth="1" fill="none" opacity="0.8" strokeLinecap="round" />
      {/* 왼쪽 앞으로 내려온 웨이브 머리 */}
      <path d="M38 50 Q30 64 36 78 Q30 90 36 104 Q34 112 38 118 Q44 108 40 98 Q46 88 40 78 Q44 64 41 52 Z" fill="url(#ms-hair)" />
      <path d="M36 66 Q34 74 38 80 M36 92 Q35 100 38 106" stroke="#7a5650" strokeWidth="1" fill="none" opacity="0.7" strokeLinecap="round" />
      {/* 오른쪽 땋은 머리 */}
      <g fill="#46302e" stroke="#2a1a1b" strokeWidth="0.7">
        {[64, 71, 78, 85, 92, 99].map((y, i) => {
          const cx = 82 + (i % 2 ? 1.3 : -1.3)
          return <ellipse key={y} cx={cx} cy={y} rx="4.4" ry="4.8" transform={`rotate(${i % 2 ? 18 : -18} ${cx} ${y})`} />
        })}
      </g>
      <circle cx="82" cy="104.5" r="2" fill="#f58fb0" />
      <path d="M80.5 106 Q81 113 78.5 118 M83.5 106 Q84 112 86.5 117" stroke="#3a2524" strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* 분홍 베레모와 금색 리본 */}
      <ellipse cx="57" cy="29" rx="33" ry="11.5" transform="rotate(-12 57 29)" fill="url(#ms-beret)" />
      <ellipse cx="49" cy="24.5" rx="15" ry="3.6" transform="rotate(-12 49 24.5)" fill="#fff" opacity="0.5" />
      <path d="M27 37.5 Q57 31 88 23.5" stroke="#e98aab" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <rect x="53" y="13" width="5" height="5" rx="2" fill="#f29bbb" transform="rotate(-12 55 15)" />
      <g transform="translate(83 28) rotate(-12)">
        <path d="M0 0 L-6 -4 L-6 4 Z M0 0 L6 -4 L6 4 Z" fill="#f2c14e" stroke="#c98d22" strokeWidth="0.8" strokeLinejoin="round" />
        <circle cx="0" cy="0" r="1.7" fill="#c98d22" />
      </g>

      {/* 눈썹: 얇고 부드러운 아치 */}
      {sad ? (
        <>
          <path d="M41.5 54 Q47.5 53 55 50.2" stroke={BROW} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M65 50.2 Q72.5 53 78.5 54" stroke={BROW} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M41 53.6 Q47 49.4 55 51" stroke={BROW} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M65 51 Q73 49.4 79 53.6" stroke={BROW} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* 눈: 기쁠 때는 오른쪽 눈 윙크 */}
      <OpenEye x={49} side={-1} />
      {wink ? <WinkEye x={71} side={1} /> : <OpenEye x={71} side={1} />}

      {/* 볼, 코 */}
      <ellipse cx="44" cy="72.5" rx="5.5" ry="2.8" fill="#ff9bb8" opacity="0.5" />
      <ellipse cx="76" cy="72.5" rx="5.5" ry="2.8" fill="#ff9bb8" opacity="0.5" />
      <path d="M61 64 Q62.4 70 60.4 71.2" stroke="#e2a691" strokeWidth="0.9" fill="none" strokeLinecap="round" />

      {/* 입: 도톰하고 윤기 나는 입술 */}
      {sad ? (
        <g>
          <path d="M55.5 79.4 Q60 76.8 64.5 79.4 Q60 80.6 55.5 79.4 Z" fill="url(#ms-lip)" />
          <path d="M56 79.6 Q60 82.4 64 79.6 Z" fill="#e86a8f" />
        </g>
      ) : wink ? (
        <g>
          <path d="M54 76.6 Q60 84.6 66 76.6 Q60 77.8 54 76.6 Z" fill="#fff" />
          <path d="M54 76.6 Q57 75.4 60 76.4 Q63 75.4 66 76.6 Q60 77.8 54 76.6 Z" fill="url(#ms-lip)" />
          <path d="M55.6 78.6 Q60 84.6 64.4 78.6 Q60 81 55.6 78.6 Z" fill="url(#ms-lip)" />
          <ellipse cx="61.6" cy="81.4" rx="1.2" ry="0.5" fill="#fff" opacity="0.8" />
        </g>
      ) : (
        <g>
          <path d="M54.6 77 Q57.4 75.6 60 76.8 Q62.6 75.6 65.4 77 Q60 78.2 54.6 77 Z" fill="url(#ms-lip)" />
          <path d="M54.6 77 Q60 82.6 65.4 77 Q60 78.4 54.6 77 Z" fill="url(#ms-lip)" />
          <ellipse cx="61.6" cy="79.6" rx="1.4" ry="0.6" fill="#fff" opacity="0.75" />
        </g>
      )}
      {sad && <path d="M79 66 Q82 71 79 73 Q76 71 79 66 Z" fill="#9ad8ff" />}

      {/* 별 요술봉 */}
      <g className="wand">
        <path d="M6 120 Q12 108 20 105 L25 110 Q18 115 17 120 Z" fill="#1f1c24" opacity="0.6" />
        <line x1="21" y1="108" x2="29" y2="56" stroke="#e6e3f2" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="21" y1="108" x2="29" y2="56" stroke="#f7a8c4" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="2 5" />
        <path d="M18 104 Q22 99 26 103 L25 108 Q21 110 18 107 Z" fill={SKIN} />
        <circle cx="30" cy="48" r="14" fill="url(#ms-glow)" className="wand-glow" />
        <polygon points={star(30, 48, 9.5, 4.2)} fill="#fff7d1" stroke="#f2c14e" strokeWidth="1.4" strokeLinejoin="round" />
      </g>

      {/* 반짝이 */}
      <g className="sparkles">
        <path d={sparkle(12, 34, 4)} fill="#ffd86b" />
        <path d={sparkle(104, 16, 3.5)} fill="#fff" />
        <path d={sparkle(108, 62, 3)} fill="#ffb3cf" />
        {mood === 'cheer' && <path d={sparkle(44, 12, 3)} fill="#ffd86b" />}
      </g>
    </svg>
  )
}

// 말풍선과 함께 보여 주는 마스코트
export default function Mascot({ mood = 'normal', message, size = 96, className = '' }) {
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
  correct: ['정답이야! 최고야! 🎉', '와, 완벽해! ✨', '역시 너야!', '좋아, 이 기세로 가자!', '맞았어! 문법 요정인걸? 🪄'],
  combo: ['연속 정답! 반짝반짝 빛나고 있어! 🌟', '멈출 수 없어! 계속 가자!'],
  wrong: ['괜찮아, 해설을 같이 보자!', '틀려도 괜찮아. 오답노트에 넣어 둘게!', '아깝다! 다음엔 꼭 맞힐 거야.', '실수는 배움의 시작이야!'],
  map: ['어느 섬부터 가 볼까?', '오늘도 반짝이는 문법 여행을 떠나 보자! ✨', '섬을 하나씩 정복해 보자!', '보스를 물리치면 다음 섬이 열려!'],
  pass: ['해냈어! 정말 대단해!', '스테이지 통과! 자랑스러워!'],
  fail: ['조금만 더 하면 돼! 다시 도전해 보자.', '포기하지 마! 오답노트로 복습하면 금방이야.'],
}
export const line = (kind) => {
  const list = LINES[kind]
  return list[Math.floor(Math.random() * list.length)]
}
