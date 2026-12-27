// 출석 도장으로 받는 우주 친구 소품. slot이 같은 소품은 하나만 쓸 수 있다. 도장은 써도 줄어들지 않는다.
export const rewards = [
  { id: 'scarf', slot: 'neck', need: 1, name: '빨간 목도리' },
  { id: 'glasses', slot: 'face', need: 3, name: '별 안경' },
  { id: 'cap', slot: 'head', need: 5, name: '탐험 모자' },
  { id: 'cape', slot: 'back', need: 7, name: '슈퍼 망토' },
  { id: 'helmet', slot: 'head', need: 10, name: '우주 헬멧' },
  { id: 'jetpack', slot: 'back', need: 15, name: '로켓 배낭' },
  { id: 'crown', slot: 'head', need: 20, name: '황금 왕관' },
  { id: 'rainbow', slot: 'sky', need: 30, name: '무지개' },
]
export const nextReward = (stamps) => rewards.find((r) => r.need > stamps)
export const rewardAt = (stamps) => rewards.find((r) => r.need === stamps)
