// 은하 1(자음)과 은하 2(단모음), 은하 3(이중자음), 은하 4(장모음)의 학습 내용. 단어를 바꾸려면 여기와 src/audio, 그림(src/pictures.json 또는 Pictures.jsx)을 함께 고친다.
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

  a: P(['apple', 'ant', 'cat'], '입을 크게 벌리고, 턱을 아래로 내리며 소리 내세요.',
    ['M150 40L70 220', 'M150 40L230 220', 'M103 150H197'], ['M210 135C195 90 85 90 85 162C85 240 210 235 210 165V105V220'], { vowel: true, build: ['cat', 'map', 'hat'] }),
  i: P(['igloo', 'pig', 'pin'], '입에 힘을 빼고, 짧게 소리 내세요. “이”보다 느슨한 소리예요.',
    ['M150 40V220', 'M105 40H195', 'M105 220H195'], ['M150 105V220', 'M150 60h.1'], { vowel: true, build: ['pig', 'pin', 'lip'] }),
  o: P(['octopus', 'box', 'mop'], '입을 둥글고 크게 벌리고 소리 내세요.',
    ['M150 40C45 40 45 220 150 220S255 40 150 40'], ['M150 105C65 105 65 220 150 220S235 105 150 105'], { vowel: true, build: ['mop', 'box', 'hot'] }),
  u: P(['umbrella', 'cup', 'bus'], '입을 조금만 벌리고, 힘을 빼고 짧게 소리 내세요.',
    ['M80 40V150C80 245 220 245 220 150V40'], ['M90 105V170C90 240 210 235 210 165V105V220'], { vowel: true, build: ['bus', 'cup', 'sun'] }),
  e: P(['egg', 'bed', 'pen'], '입을 반쯤 벌리고 짧게 소리 내세요. a보다 입을 작게 벌려요.',
    ['M95 40V220', 'M95 40H210', 'M95 125H190', 'M95 220H210'], ['M88 160H212C212 85 88 85 88 162S180 240 210 195'], { vowel: true, build: ['pen', 'bed', 'net'] }),
}

// 이중자음은 소문자 획 두 개를 나란히 이어 쓴다
const slide = (d, dx) => d.replace(/([MLCSHV])([^A-Za-z]*)/g, (_, c, n) => c + (c === 'V' ? n : (n.match(/-?[\d.]+/g) || []).map((v, i) => (c === 'H' || i % 2 === 0 ? +v + dx : +v)).join(' ')))
const pair = (a, b) => [...planets[a].strokes.lower.map((d) => slide(d, -30)), ...planets[b].strokes.lower.map((d) => slide(d, 140))]
const D = (id, words, hint, more) => { planets[id] = { ...P(words, hint, null, pair(...id), { show: [id, id], digraph: true, paper: 440, ...more }) } }
D('sh', ['ship', 'shoe', 'fish'], '입술을 둥글게 내밀고, “쉿!” 하듯 바람을 길게 내보내세요.', { build: ['ship', 'fish', 'shop'] })
D('ch', ['chair', 'cheese', 'lunch'], '혀끝을 입천장에 댔다가 떼며, 기차가 “칙칙” 하듯 짧게 터뜨리세요.', { build: ['chin', 'chip', 'lunch'] })
D('th', ['three', 'bath', 'tooth'], '혀끝을 윗니와 아랫니 사이에 살짝 물고, 바람을 내보내세요.', { extra: ['thumb'], build: ['bath', 'this', 'that'],
  also: { sound: 'th2', words: ['this', 'that'], hint: '같은 입 모양으로 목을 울리는 소리도 있어요.' } })
D('ck', ['duck', 'sock', 'clock'], 'c, k와 같은 소리예요. 짧은 모음 뒤, 단어 끝에서 나와요.', { sound: 'k', atEnd: true, build: ['duck', 'sock', 'kick'] })
D('ng', ['ring', 'king', 'song'], '혀 뒤쪽을 올려 입안을 막고, 콧소리로 길게 소리 내세요. “강”의 받침 소리예요.', { atEnd: true, build: ['ring', 'king', 'song'] })

// 장모음: 모음이 자기 이름을 말하므로 글자 이름 소리(name-a 등)를 그대로 쓴다
const L = (id, vowel, words, hint, build) => {
  const magic = id[1] === '_'
  const strokes = magic ? [...planets[id[0]].strokes.lower.map((d) => slide(d, -30)), ...planets.e.strokes.lower.map((d) => slide(d, 260))] : pair(...id)
  planets[id] = { ...P(words, hint, null, strokes, { show: [id, id], sound: `name-${vowel}`, long: true, magic, paper: magic ? 560 : 440 }), build }
}
const MAGIC = (v, name) => `끝에 붙은 e는 소리를 내지 않고, 앞의 ${v}가 자기 이름 “${name}”를 말하게 해요.`
L('a_e', 'a', ['cake', 'game', 'lake'], MAGIC('a', '에이'), ['game', 'lake', 'wave'])
L('i_e', 'i', ['bike', 'kite', 'five'], MAGIC('i', '아이'), ['bike', 'kite', 'five'])
L('o_e', 'o', ['nose', 'rope', 'home'], MAGIC('o', '오우'), ['nose', 'rope', 'home'])
L('u_e', 'u', ['cube', 'mule', 'cute'], MAGIC('u', '유'), ['cube', 'mule', 'cute'])
L('ai', 'a', ['rain', 'train', 'tail'], 'a와 i가 만나면 “에이” 하고 소리 내요. 단어 가운데에 많이 나와요.', ['rain', 'tail', 'mail'])
L('ay', 'a', ['day', 'play', 'tray'], 'ai와 같은 “에이” 소리예요. 단어 끝에서 나와요.', ['day', 'say', 'play'])
L('ee', 'e', ['bee', 'tree', 'feet'], 'e 두 개가 만나면 입을 옆으로 벌리고 “이—” 하고 길게 소리 내요.', ['bee', 'feet', 'tree'])
L('ea', 'e', ['sea', 'leaf', 'tea'], 'ee와 같은 “이—” 소리예요. 길게 소리 내세요.', ['sea', 'tea', 'leaf'])
L('oa', 'o', ['boat', 'goat', 'coat'], 'o와 a가 만나면 “오우” 하고 소리 내요. 단어 가운데에 많이 나와요.', ['boat', 'goat', 'coat'])

for (const [id, p] of Object.entries(planets)) {
  p.id = id
  p.sound ??= id
  p.show ??= [id.toUpperCase(), id]
  p.focus ??= id
  p.inside = !p.atEnd && Boolean(p.vowel || p.digraph || p.long) // 소리가 단어의 어디에나 올 수 있다
  p.title = p.show[0] === p.show[1] ? p.show[0] : p.show.join(' ') // 'M m' 또는 'sh'
}

export const zones = [
  { name: '1구역', ids: ['m', 's', 't', 'b', 'h'], color: '#f0607a' },
  { name: '2구역', ids: ['n', 'd', 'f', 'c', 'k'], color: '#e8823a' },
  { name: '3구역', ids: ['p', 'g', 'l', 'j', 'w'], color: '#3f9fd0' },
  { name: '4구역', ids: ['r', 'v', 'y', 'z', 'q', 'x'], color: '#3fae83' },
  { name: '5구역', ids: ['a', 'i', 'o', 'u', 'e'], color: '#8c6bc7' },
  { name: '6구역', ids: ['sh', 'ch', 'th', 'ck', 'ng'], color: '#c9497c' },
  { name: '7구역', ids: ['a_e', 'i_e', 'o_e', 'u_e'], color: '#b8862b' },
  { name: '8구역', ids: ['ai', 'ay', 'ee', 'ea', 'oa'], color: '#4a7fd0' },
]
export const galaxies = [{ name: '자음 은하', zones: [0, 1, 2, 3] }, { name: '단모음 은하', zones: [4] }, { name: '이중자음 은하', zones: [5] }, { name: '장모음 은하', zones: [6, 7] }]
export const order = zones.flatMap((z) => z.ids)

// 소리가 같거나 비슷해 처음 배울 때 함께 내지 않을 글자
const SIMILAR = ['m n ng', 'b v p', 'p f', 'l r', 'c k q x ck', 'g k c q ck', 'd t', 's z x', 'c s', 'f v', 'j y z', 'w v r', 'h f', 'g b d', 'p t k', 'l m n', 'l w', 'sh ch s z j x', 'ch t c', 'th sh s z f v t d', 'ng g', 'a e', 'e i', 'o u', 'a a_e ai ay', 'e i ee ea', 'i i_e', 'o o_e oa', 'u u_e'].map((g) => g.split(' '))
export const similar = (a, b) => a === b || SIMILAR.some((g) => g.includes(a) && g.includes(b))
// 아이가 그림을 다른 이름으로 부를 수 있는 단어와 그 첫소리 (gift는 present, jet은 plane). 그 소리를 찾는 문제에는 섞지 않는다.
const ALSO = { gift: 'pb', jet: 'pa', cup: 'mt', mouse: 'r', house: 'h', leg: 'f', wolf: 'd', water: 'dg', juice: 'do', gum: 'c', jam: 's', web: 's', van: 'c', desk: 't', hat: 'c', cap: 'h', quilt: 'b', rabbit: 'b', dog: 'p', duck: 'b', ten: 'n', zero: 'n', yellow: 'c', robot: 't', map: 'p' }
const alsoStarts = (word, id) => [...(ALSO[word] || '')].some((l) => similar(l, id))
// x는 끝소리를 찾으므로 k나 s로 끝나지 않는 단어만 섞는다
const X_OTHERS = ['sun', 'moon', 'pig', 'hat', 'dog', 'fan', 'jam', 'pen', 'web', 'van', 'lion', 'ring']

// 모음 그림 찾기에는 모음이 뚜렷한 짧은 단어만 섞는다 (dog, ball, ring처럼 애매한 단어는 뺀다)
const VOWEL_WORDS = {
  a: ['apple', 'ant', 'cat', 'map', 'hat', 'cap'], i: ['igloo', 'pig', 'pin', 'lip', 'milk'],
  o: ['octopus', 'box', 'mop', 'fox', 'top', 'sock'], u: ['umbrella', 'cup', 'bus', 'sun', 'duck', 'nut'],
  e: ['egg', 'bed', 'pen', 'net', 'ten', 'desk'],
}

// 이중자음 그림 찾기에 섞을 단어: 그 소리가 들어 있지 않은 것만 고른다
const DIGRAPH_OTHERS = {
  sh: ['duck', 'clock', 'ring', 'king', 'map', 'pig', 'bed', 'hat', 'milk'],
  ch: ['duck', 'clock', 'ring', 'king', 'song', 'map', 'pig', 'bed'],
  th: ['duck', 'clock', 'ring', 'king', 'map', 'pig', 'chair', 'milk'],
  ck: ['ship', 'fish', 'chair', 'cheese', 'lunch', 'three', 'bath', 'ring', 'map', 'bed'],
  ng: ['ship', 'fish', 'duck', 'sock', 'clock', 'bath', 'map', 'hat', 'bed', 'chair'],
}

// 장모음 그림 찾기: 소리별 단어. 다른 소리의 단어 중 배운 구역의 것과 짧은 모음 단어를 섞는다.
const SHORT_WORDS = ['cat', 'map', 'pig', 'pin', 'mop', 'box', 'sun', 'bed', 'net', 'duck']
// 다른 이름으로 부르면 그 소리가 나는 그림 (sea = wave, ocean / boat = sailboat / day, lake = sea처럼 보일 수 있는 것)
const LONG_CLASH = { 'name-a': ['sea', 'boat'], 'name-e': ['lake', 'day'], 'name-o': ['sea', 'lake'], 'name-i': [], 'name-u': [] }

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const pick2 = (pool) => shuffle(pool).slice(0, 2)
// 소리가 서로 다른 글자 n개
const distinct = (pool, n) => pool.reduce((a, l) => (a.length < n && a.every((o) => planets[o].sound !== planets[l].sound) ? [...a, l] : a), [])
export const zoneOf = (id) => zones.findIndex((z) => z.ids.includes(id))

// 보기: 같은 구역까지의 글자 중 비슷하지 않은 것 2개를 섞는다
// hard: 모음이나 이중자음 다섯 개를 다 배운 뒤에는 a와 e, sh와 ch처럼 비슷한 소리도 섞는다
function letterQuestion(id, kind, upper = false, hard = false) {
  // 모음은 모음끼리, 이중자음은 이중자음끼리만 섞는다. 한 글자 자음과 섞으면 소리를 듣지 않아도 고를 수 있다.
  const learned = zones.slice(0, zoneOf(id) + 1).flatMap((z) => z.ids)
  const from = planets[id].long ? learned.filter((l) => planets[l].long) : planets[id].vowel || planets[id].digraph ? zones[zoneOf(id)].ids : learned
  const pool = from.filter((l) => planets[l].sound !== planets[id].sound && (hard || !similar(l, id)))
  return { id, kind, upper, answer: id, options: shuffle([id, ...distinct(shuffle(pool), 2)]) }
}
function pictureQuestion(id, answer) {
  const p = planets[id]
  const all = [...new Set(zones.slice(0, zoneOf(id) + 1).flatMap((z) => z.ids).filter((l) => !planets[l].vowel).flatMap((l) => planets[l].words))] // 아직 안 배운 구역의 단어는 섞지 않는다
  const long = p.long && zones.slice(0, zoneOf(id) + 1).flatMap((z) => z.ids).filter((l) => planets[l].long && planets[l].sound !== p.sound).flatMap((l) => planets[l].words)
  const pool = p.long ? [...long, ...SHORT_WORDS].filter((w) => !LONG_CLASH[p.sound].includes(w))
    : p.digraph ? DIGRAPH_OTHERS[id]
    : p.atEnd ? X_OTHERS
    : p.vowel ? Object.entries(VOWEL_WORDS).filter(([v]) => !similar(v, id)).flatMap(([, ws]) => ws).filter((w) => !w.includes(id)) // umbrella의 a처럼 목표 글자가 든 단어는 뺀다
    : all.filter((w) => !similar(w[0], id) && !alsoStarts(w, id) && !(p.sound === 'k' ? /[ck]/ : new RegExp(id)).test(w)) // sock의 k처럼 다른 자리에 그 소리가 있는 단어도 뺀다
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
  const ids = [...shuffle(zones[z].ids), ...shuffle(zones[z].ids), ...shuffle(zones[z].ids)].slice(0, 10)
  const kinds = shuffle(['letter', 'letter', 'letter', 'letter', 'sound', 'sound', 'sound', 'picture', 'picture', 'picture'])
  return ids.map((id, i) => (kinds[i] === 'picture' ? pictureQuestion(id, shuffle(planets[id].words)[0]) : letterQuestion(id, kinds[i], false, planets[id].vowel || planets[id].digraph || planets[id].long)))
}

// 진단 퀴즈: 구역마다 소리 듣고 글자 고르기 3문제, 2문제 이상 맞히면 다음 구역으로
export const PLACE_PASS = 2
export const placement = (z) => shuffle(zones[z].ids).slice(0, 3).map((id) => letterQuestion(id, 'letter'))

// 활동 5: 소리 합쳐 단어 만들기. ship은 sh-i-p처럼 소리 단위로 나눈다.
export const split = (word) => word.match(/sh|ch|th|ck|ng|ai|ay|ee|ea|oa|./g)
// 단어 속에서 글자가 내는 소리: this와 that의 th는 목을 울리는 소리
// cake처럼 '모음 + 자음 + 소리 없는 e'로 끝나는 단어의 모음 글자. 아니면 undefined
export const magicVowel = (word) => word.match(/^[^aeiou]+([aiou])[^aeiou]e$/)?.[1]
// null은 소리 없는 글자
export function soundIn(l, word) {
  const v = magicVowel(word)
  if (v && l === v) return `name-${v}`
  if (v && l === 'e') return null
  if (word === 'nose' && l === 's') return 'z'
  return (planets[l].also?.words.includes(word) ? planets[l].also.sound : planets[l].sound)
}
// 카드는 단어의 글자 + 비슷하지 않은 자음 + (이미 배운) 다른 모음. 많아도 5장.
export function buildQuiz(id, done) {
  const consonants = zones.slice(0, 4).flatMap((z) => z.ids).filter((l) => l !== 'q')
  return planets[id].build.map((word) => {
    const own = split(word)
    const other = shuffle(consonants.filter((l) => own.every((o) => !similar(o, l))))[0] ?? shuffle(consonants.filter((l) => own.every((o) => planets[o].sound !== planets[l].sound)))[0]
    const vowel = shuffle(zones[4].ids.filter((v) => (planets[id].digraph || planets[id].long || done.includes(v)) && own.every((o) => !similar(v, o) && !o.includes(v))))[0]
    const extra = (planets[id].magic ? [other] : planets[id].digraph || planets[id].long ? [vowel, other] : [other, vowel]).filter(Boolean).slice(0, 5 - own.length)
    let tray
    do tray = shuffle([...own, ...extra]); while (tray.join('').includes(word))
    return { id, word, tray }
  })
}

// 복습 미니게임(별똥별 터뜨리기): 배운 글자만 나오고, 최근에 틀린 글자가 더 자주 나온다
export const GAME_ROUNDS = 10
export const gameReady = (done) => done.length >= 3 && new Set(done.map((l) => planets[l].sound)).size >= 3
export function gameRounds(done, stats) {
  const weight = (l) => 1 + 3 * (stats[l] || []).filter((x) => !x).length
  let last
  return [...Array(GAME_ROUNDS)].map(() => {
    const pool = done.filter((l) => l !== last)
    let at = Math.random() * pool.reduce((t, l) => t + weight(l), 0)
    const id = pool.find((l) => (at -= weight(l)) < 0) || pool[0]
    last = id
    // 비슷하지 않은 글자를 먼저 쓰고, 모자라면 소리가 다른 글자로 채운다. 소리가 같은 글자(c, k, ck)는 함께 내지 않는다.
    // a의 이름은 '에이'라서, 소리 '에이'(a_e, ai, ay)를 찾을 때는 a도 뺀다
    const same = (a, b) => planets[a].sound === planets[b].sound || planets[a].sound === `name-${b}` || planets[b].sound === `name-${a}`
    const rest = shuffle(done.filter((l) => !same(l, id)))
    const ordered = [...rest.filter((l) => !similar(l, id)), ...rest.filter((l) => similar(l, id))]
    const others = []
    for (const l of ordered) if (others.length < 3 && others.every((o) => planets[o].sound !== planets[l].sound)) others.push(l)
    return { id, options: shuffle([id, ...others]) }
  })
}
