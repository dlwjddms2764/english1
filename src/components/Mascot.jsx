// 마스코트 "정은샘" — 선생님이 고른 그림을 동그란 액자에 넣어 보여 줍니다.
// 그림은 한 장이라서 기분(mood)은 움직임과 작은 장식으로 나타냅니다.
// mood: 'normal' | 'happy' | 'sad' | 'cheer'
import portrait from '../assets/mascot/jeongeun.webp'

export const MASCOT_NAME = '정은샘'

export function MascotFace({ mood = 'normal', size = 96 }) {
  const glad = mood === 'happy' || mood === 'cheer'
  return (
    <span className={'mascot-pic ' + mood} style={{ width: size, height: size }} role="img" aria-label={`마스코트 ${MASCOT_NAME}`}>
      <img src={portrait} alt="" width={size} height={size} draggable="false" />
      {glad && (
        <span className="mp-deco" aria-hidden="true">
          <span className="mp-spark s1">✨</span>
          <span className="mp-spark s2">⭐</span>
          {mood === 'cheer' && <span className="mp-spark s3">💖</span>}
        </span>
      )}
      {mood === 'sad' && (
        <span className="mp-deco" aria-hidden="true">
          <span className="mp-tear">💧</span>
        </span>
      )}
    </span>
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
