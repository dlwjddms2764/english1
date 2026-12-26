// 은하 1(자음)의 학습 내용. 단어를 바꾸려면 여기와 src/audio, 그림(src/pictures.json 또는 Pictures.jsx)을 함께 고친다.
// strokes: 획마다 SVG 경로 하나. 윗줄 40, 가운뎃줄 105, 밑줄 220 (g j p q y는 아래로 내려간다)
const P = (words, hint, upper, lower, more = {}) => ({ words, hint, strokes: { upper, lower }, ...more })

export const planets = {
  m: P(['moon', 'milk', 'map'], '입술을 꼭 다물고, 콧소리로 길게 소리 내 보세요.',
    ['M70 40V220', 'M70 40L150 170L230 40V220'], ['M60 105V220V150C60 90 150 90 150 150V220V150C150 90 240 90 240 150V220'], { extra: ['mouse'] }),
  s: P(['sun', 'sock', 'soap'], '이를 살짝 다물고, 바람을 길게 내보내세요.',
    ['M215 75C190 25 90 30 90 85C90 140 215 120 215 175C215 235 105 235 80 180'], ['M205 125C180 95 100 95 100 132C100 170 210 155 210 190C210 230 115 230 90 200']),
  t: P(['tiger', 'ten', 'top'], '혀끝을 윗니 뒤에 댔다가 톡 떼세요. 목은 울리지 않아요.',
    ['M150 40V220', 'M70 40H230'], ['M145 60V190C145 225 180 225 200 210', 'M95 105H200']),
  b: P(['bus', 'ball', 'bear'], '두 입술을 붙였다가 떼며, 목을 울려 짧게 소리 내세요.',
    ['M90 40V220', 'M90 40H140C205 40 205 125 140 125H100H150C225 125 225 220 150 220H90'], ['M90 40V220V160C90 90 215 90 215 160C215 235 90 235 90 165']),
  h: P(['hat', 'hand', 'house'], '손바닥을 따뜻하게 하듯, 숨을 가볍게 내쉬세요.',
    ['M80 40V220', 'M220 40V220', 'M80 130H220'], ['M90 40V220V155C90 90 210 90 210 155V220']),

  n: P(['nose', 'net', 'nut'], '혀끝을 윗니 뒤에 붙이고, 콧소리로 길게 소리 내세요.',
    ['M80 40V220', 'M80 40L220 220V40'], ['M90 105V220V155C90 90 210 90 210 155V220']),
  d: P(['dog', 'duck', 'desk'], '혀끝을 윗니 뒤에 댔다가 떼며, 목을 울리세요.',
    ['M85 40V220', 'M85 40H130C255 40 255 220 130 220H85'], ['M210 135C195 90 85 90 85 162C85 240 210 235 210 165V40V220']),
  f: P(['fish', 'fan', 'fox'], '윗니를 아랫입술에 살짝 대고, 바람을 내보내세요.',
    ['M95 40V220', 'M95 40H210', 'M95 125H190'], ['M205 60C190 30 135 30 135 80V220', 'M90 105H190']),
  c: P(['cat', 'cup', 'cap'], '혀 뒤쪽을 올렸다가 떼며, 바람을 톡 터뜨리세요.',
    ['M225 75C180 20 75 30 75 130S180 240 225 185'], ['M215 130C180 90 85 95 85 162S180 235 215 195'], { sound: 'k' }),
  k: P(['king', 'key', 'kite'], 'c와 같은 소리예요. 바람을 톡 터뜨리세요.',
    ['M90 40V220', 'M210 40L90 140L215 220'], ['M95 40V220', 'M200 105L95 170L205 220']),

  p: P(['pig', 'pen', 'pizza'], '두 입술을 붙였다가 바람을 톡 터뜨리세요. 목은 울리지 않아요.',
    ['M90 40V220', 'M90 40H145C220 40 220 135 145 135H90'], ['M90 105V290V160C90 90 215 90 215 160C215 235 90 235 90 165']),
  g: P(['goat', 'gum', 'gift'], '혀 뒤쪽을 올렸다가 떼며, 목을 울리세요.',
    ['M225 75C180 20 75 30 75 130C75 240 225 240 225 140H165'], ['M210 135C195 90 85 90 85 162C85 240 210 235 210 165V105V240C210 300 105 300 95 255']),
  l: P(['lion', 'lemon', 'leg'], '혀끝을 윗니 뒤에 붙인 채 길게 소리 내세요.',
    ['M95 40V220H210'], ['M150 40V220']),
  j: P(['jam', 'jet', 'juice'], '입술을 둥글게 내밀고, 목을 울려 짧게 소리 내세요.',
    ['M190 40V170C190 235 100 235 95 175'], ['M165 105V245C165 295 100 290 95 265', 'M165 60h.1']),
  w: P(['web', 'water', 'wolf'], '입술을 작고 둥글게 모았다가 펴세요.',
    ['M45 40L97 220L150 80L203 220L255 40'], ['M55 105L103 220L150 120L197 220L245 105']),

  r: P(['rabbit', 'robot', 'ring'], '혀끝을 말아 올리되, 입천장에 닿지 않게 하세요.',
    ['M90 40V220', 'M90 40H145C215 40 215 130 145 130H95H140L215 220'], ['M105 105V220V155C110 110 160 95 200 115']),
  v: P(['van', 'vest', 'violin'], '윗니를 아랫입술에 살짝 대고, 목을 울리세요.',
    ['M70 40L150 220L230 40'], ['M80 105L150 220L220 105']),
  y: P(['yo-yo', 'yellow', 'yogurt'], '입을 옆으로 벌렸다가 부드럽게 움직이세요.',
    ['M75 40L150 130', 'M225 40L150 130V220'], ['M80 105L150 215', 'M220 105L110 290']),
  z: P(['zebra', 'zoo', 'zero'], 's처럼 바람을 내면서 목을 울리세요. 벌이 나는 소리 같아요.',
    ['M80 40H220L80 220H220'], ['M90 105H210L90 220H210']),
  q: P(['queen', 'quiz', 'quilt'], 'q는 늘 u와 함께 다녀요. k 소리에 이어 입술을 둥글게 모으세요.',
    ['M150 40C45 40 45 220 150 220S255 40 150 40', 'M175 175L230 235'], ['M210 135C195 90 85 90 85 162C85 240 210 235 210 165V105V290'], { show: ['Qu', 'qu'], focus: 'qu' }),
  x: P(['box', 'fox', 'ox'], 'k와 s를 빠르게 이어서 소리 내요. 단어 끝에서 많이 나와요.',
    ['M80 40L220 220', 'M220 40L80 220'], ['M90 105L210 220', 'M210 105L90 220'], { atEnd: true }),
}
for (const [id, p] of Object.entries(planets)) {
  p.id = id
  p.sound ??= id
  p.show ??= [id.toUpperCase(), id]
  p.focus ??= id
}

export const zones = [
  { name: '1구역', ids: ['m', 's', 't', 'b', 'h'], color: '#f0607a' },
  { name: '2구역', ids: ['n', 'd', 'f', 'c', 'k'], color: '#e8823a' },
  { name: '3구역', ids: ['p', 'g', 'l', 'j', 'w'], color: '#3f9fd0' },
  { name: '4구역', ids: ['r', 'v', 'y', 'z', 'q', 'x'], color: '#3fae83' },
]
export const order = zones.flatMap((z) => z.ids)

// 소리가 같거나 비슷해 처음 배울 때 함께 내지 않을 글자
const SIMILAR = ['mn', 'bvp', 'pf', 'lr', 'ckqx', 'gkcq', 'dt', 'szx', 'cs', 'fv', 'jyz', 'wvr', 'hf']
export const similar = (a, b) => a === b || SIMILAR.some((g) => g.includes(a) && g.includes(b))
// x는 끝소리를 찾으므로 k나 s로 끝나지 않는 단어만 섞는다
const X_OTHERS = ['sun', 'moon', 'pig', 'hat', 'dog', 'fan', 'jam', 'pen', 'web', 'van', 'lion', 'ring']

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const pick2 = (pool) => shuffle(pool).slice(0, 2)
export const zoneOf = (id) => zones.findIndex((z) => z.ids.includes(id))

// 보기: 같은 구역까지의 글자 중 비슷하지 않은 것 2개를 섞는다
function letterQuestion(id, kind, upper = false) {
  const pool = zones.slice(0, zoneOf(id) + 1).flatMap((z) => z.ids).filter((l) => !similar(l, id))
  return { id, kind, upper, answer: id, options: shuffle([id, ...pick2(pool)]) }
}
function pictureQuestion(id, answer) {
  const p = planets[id]
  const all = [...new Set(Object.values(planets).flatMap((q) => q.words))]
  const pool = p.atEnd ? X_OTHERS : all.filter((w) => !similar(w[0], id))
  return { id, kind: 'picture', answer, options: shuffle([answer, ...pick2(pool)]) }
}

// 활동 3: 소리 듣고 글자 고르기 2문제, 글자 보고 소리 고르기 3문제
export const letterQuiz = (id) => ['letter', 'sound', 'letter', 'sound', 'sound'].map((kind, i) => letterQuestion(id, kind, i === 2 || i === 4))

// 활동 4: 같은 소리 그림 찾기 4문제
export function pictureQuiz(id) {
  const words = [...planets[id].words, ...(planets[id].extra || [])]
  return [...words, ...words].slice(0, 4).map((w) => pictureQuestion(id, w))
}

// 구역 퀴즈 10문제: 구역의 모든 글자가 고르게 나온다. 8문제 이상이면 통과.
export const ZONE_PASS = 8
export function zoneQuiz(z) {
  const ids = [...shuffle(zones[z].ids), ...shuffle(zones[z].ids)].slice(0, 10)
  const kinds = shuffle(['letter', 'letter', 'letter', 'letter', 'sound', 'sound', 'sound', 'picture', 'picture', 'picture'])
  return ids.map((id, i) => (kinds[i] === 'picture' ? pictureQuestion(id, shuffle(planets[id].words)[0]) : letterQuestion(id, kinds[i])))
}

// 진단 퀴즈: 구역마다 소리 듣고 글자 고르기 3문제, 2문제 이상 맞히면 다음 구역으로
export const PLACE_PASS = 2
export const placement = (z) => shuffle(zones[z].ids).slice(0, 3).map((id) => letterQuestion(id, 'letter'))
