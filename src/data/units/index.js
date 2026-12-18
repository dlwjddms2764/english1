// 단원 파일(unit1.js ~ unit8.js)을 자동으로 모아 번호 순으로 정렬합니다.
const modules = import.meta.glob('./unit*.js', { eager: true })

export const UNITS = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.id - b.id)

export const getUnit = (id) => UNITS.find((u) => u.id === id)
