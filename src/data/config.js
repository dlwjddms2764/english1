// 앱 설정: 이 파일의 숫자를 바꾸면 앱 전체 규칙이 바뀝니다.

// 로그인 화면의 반 목록 (2차 개발에서 교사 화면의 반 관리로 대체 예정)
export const CLASSES = ['1반', '2반', '3반', '4반', '5반', '6반', '7반', '8반', '9반', '10반']

// 섬 하나의 스테이지 4개 (순서대로 열림)
// pass: 통과에 필요한 정답률(%). 개념 익히기는 끝까지 풀면 통과.
export const STAGES = [
  { key: 'concept', name: '개념 익히기', icon: '📖', pass: 0 },
  { key: 'basic', name: '기초 연습', icon: '🌱', pass: 60 },
  { key: 'advanced', name: '실력 다지기', icon: '💪', pass: 60 },
  { key: 'boss', name: '보스 스테이지', icon: '👾', pass: 70 },
]

// 별 개수 기준 (정답률 %)
export const STAR_RULES = { three: 90, two: 75 }

// 포인트 규칙 (같은 문제를 반복해서 포인트를 쌓을 수 없도록 처음 한 번만 지급)
export const POINTS = {
  firstCorrect: 10, // 문제를 처음 맞혔을 때
  stageClear: 30, // 스테이지를 처음 통과했을 때
  threeStars: 20, // 스테이지에서 처음 별 3개를 받았을 때
  wrongMastered: 5, // 오답노트 문제를 2번 연속 맞혀 졸업했을 때
}

// 오답노트에서 빠지기 위해 필요한 연속 정답 횟수
export const MASTER_STREAK = 2
