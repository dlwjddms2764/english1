// 배지 목록: 조건(check)을 만족하면 자동으로 받습니다.
// s = 학생 기록, h = 도우미 값(정복한 섬 수 등)
export const BADGES = [
  { id: 'first-step', icon: '🐣', name: '첫 걸음', desc: '첫 스테이지 통과', check: (s, h) => h.clearedStages >= 1 },
  { id: 'first-island', icon: '🚩', name: '첫 섬 정복', desc: '보스 스테이지 처음 통과', check: (s, h) => h.islands >= 1 },
  { id: 'explorer', icon: '🗺️', name: '탐험가', desc: '섬 3개 정복', check: (s, h) => h.islands >= 3 },
  { id: 'captain', icon: '👑', name: '문법 선장', desc: '섬 8개 모두 정복', check: (s, h) => h.islands >= 8 },
  { id: 'boss-perfect', icon: '👾', name: '보스 사냥꾼', desc: '보스 스테이지 100점', check: (s, h) => h.bossPerfect >= 1 },
  { id: 'stars-30', icon: '🌟', name: '별 수집가', desc: '별 30개 모으기', check: (s, h) => h.stars >= 30 },
  { id: 'combo-10', icon: '🔥', name: '불꽃 연속', desc: '10문제 연속 정답', check: (s) => (s.bestCombo || 0) >= 10 },
  { id: 'solved-100', icon: '💯', name: '문제 해결사', desc: '서로 다른 문제 100개 맞히기', check: (s) => Object.keys(s.solved || {}).length >= 100 },
  { id: 'wrong-master', icon: '🎓', name: '오답 정복자', desc: '오답노트 문제 10개 졸업', check: (s) => (s.mastered || 0) >= 10 },
  { id: 'streak-3', icon: '📅', name: '꾸준함', desc: '3일 연속 학습', check: (s, h) => h.dayStreak >= 3 },
  { id: 'battle-join', icon: '⚔️', name: '첫 대결', desc: '퀴즈 대결에 처음 참가', check: (s) => Object.keys(s.battles || {}).length >= 1 },
  { id: 'battle-win', icon: '🏅', name: '대결 챔피언', desc: '퀴즈 대결 1등', check: (s) => Object.values(s.battles || {}).some((b) => b.rank === 1) },
  { id: 'points-1000', icon: '💎', name: '포인트 부자', desc: '포인트 1,000점', check: (s) => (s.points || 0) >= 1000 },
]
