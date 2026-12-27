// 알파벳 정거장: 글자를 처음 보는 아이가 이름(A = 에이)과 대문자·소문자 짝을 익힌다. 소리(파닉스)는 행성에서 배운다.
export const groups = ['abcde', 'fghij', 'klmno', 'pqrst', 'uvwxyz'].map((s) => [...s])
export const groupName = (i) => `${groups[i][0].toUpperCase()}~${groups[i].at(-1).toUpperCase()}`

// 이름이 비슷하거나 모양이 비슷해 처음에는 함께 내지 않을 글자
const NAME = ['bdepvtcgz', 'aejkh', 'gj', 'mn', 'fsx', 'iy', 'quw', 'lm']
const SHAPE = ['bdpq', 'ilj', 'nuhm', 'vwy', 'ce', 'ft', 'gqy']
const alike = (sets, a, b) => a === b || sets.some((s) => s.includes(a) && s.includes(b))
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// 묶음마다 이름 듣고 글자 고르기(글자마다 1문제)와 대문자의 소문자 짝 찾기(글자마다 1문제)
export function alphaQuiz(g) {
  const make = (kind) => shuffle(groups[g]).map((id, i) => {
    const pool = shuffle(groups.slice(0, g + 1).flat().filter((l) => l !== id))
    // 비슷하지 않은 글자를 먼저 쓰고, 모자랄 때만(첫 묶음) 비슷한 글자로 채운다
    const far = pool.filter((l) => !alike(kind === 'name' ? NAME : SHAPE, l, id) && !(kind === 'name' && alike(SHAPE, l, id)))
    const others = [...far, ...pool.filter((l) => !far.includes(l))].slice(0, 2)
    return { id, kind, upper: kind === 'name' && i % 2 === 0, options: shuffle([id, ...others]) }
  })
  return [...make('name'), ...make('pair')]
}
