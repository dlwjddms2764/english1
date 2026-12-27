const files = import.meta.glob('./audio/*.mp3', { eager: true, query: '?url', import: 'default' })
const url = (name) => files[`./audio/${name}.mp3`]

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
export const store = { read, write }

// 선생님 검수(2026-12-25~27)에서 고른 낱소리 (s와 t는 후보 없이 통과)
const CHOSEN = { h: 'h-3', m: 'm-2', b: 'b-2', n: 'n-1', d: 'd-1', f: 'f-2', k: 'k-1', p: 'p-1', g: 'g-1', j: 'j-1', w: 'w-1', r: 'r-1', v: 'v-1', y: 'y-1', z: 'z-1', q: 'q-1', x: 'x-1', a: 'a-1', i: 'i-1', o: 'o-1', e: 'e-1', l: 'l-8', u: 'u-4' }
// 아직 검수할 소리와 그 후보. 확정되면 CHOSEN으로 옮기고 여기서 뺀다.
export const OPEN = { sh: ['sh-2', 'sh-1'], ch: ['ch-1', 'ch-2'], th: ['th-1', 'th-2', 'th-3'], th2: ['th2-1', 'th2-2'], ng: ['ng-3', 'ng-1', 'ng-2'], shoe: ['shoe', 'shoe-2'], chair: ['chair', 'chair-2'], cheese: ['cheese', 'cheese-2'], lunch: ['lunch', 'lunch-2'], chin: ['chin', 'chin-2'], three: ['three', 'three-2'], bath: ['bath', 'bath-2'], tooth: ['tooth', 'tooth-2'], thumb: ['thumb', 'thumb-2'], this: ['this', 'this-2'], that: ['that', 'that-2'], song: ['song', 'song-2'], ship: ['ship'], shop: ['shop'], chip: ['chip'], clock: ['clock'], kick: ['kick'] }
export const PICKS = 'phonics-pick-7'
function resolve(name) {
  if (!OPEN[name]) return CHOSEN[name] || name
  const picked = (read(PICKS) || {})[name] // 검수 화면에서 고른 소리는 바로 쓴다
  if (picked === 'take' && read(`phonics-take-${name}`)) return { src: read(`phonics-take-${name}`) }
  return OPEN[name].includes(picked) ? picked : OPEN[name][0]
}

// 아이폰은 한 번 눌러 켠 재생기만 자동 재생을 허락하므로 재생기 하나를 계속 쓴다
const player = new Audio()
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='
let unlocked = false
let ticket = 0
let finish = null

export function stopAll() {
  ticket++
  player.pause()
  window.speechSynthesis?.cancel()
  finish?.()
}

function playSrc(src) {
  return new Promise((done) => {
    let timer
    const end = () => { clearTimeout(timer); player.onended = player.onerror = null; if (finish === end) finish = null; done() }
    finish = end
    timer = setTimeout(end, 8000)
    player.onended = player.onerror = end
    player.src = src
    player.play().catch(end)
  })
}

// 한국어 안내는 기기에 들어 있는 한국어 음성으로 읽는다. 없으면 글만 보인다.
function speak(text) {
  const synth = window.speechSynthesis
  const voice = synth?.getVoices().find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ko'))
  if (!voice || read('phonics-guide') === false) return Promise.resolve()
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text)
    let timer
    const end = () => { clearTimeout(timer); if (finish === end) finish = null; done() }
    finish = end
    timer = setTimeout(end, 9000)
    u.voice = voice; u.lang = 'ko-KR'; u.rate = 0.95
    u.onend = u.onerror = end
    synth.speak(u)
  })
}
window.speechSynthesis?.getVoices()

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// 차례로 재생한다. 예: play('m', 'moon'), play({ say: '안내' }, 'm'), play({ src: 녹음주소 })
// 새로 부르면 앞의 재생은 멈춘다. 끝까지 재생했으면 true.
export async function play(...items) {
  stopAll()
  const mine = ticket
  // 안내 말이 먼저 나오면 재생기는 나중에 켜지므로, 누른 순간에 소리 없는 파일로 미리 켜 둔다
  if (!unlocked) { unlocked = true; if (items[0].say) { player.src = SILENCE; player.play().catch(() => { unlocked = false }) } }
  for (const [i, it] of items.entries()) {
    if (i) await wait(280)
    if (mine !== ticket) return false
    if (it.say) await speak(it.say)
    else { const s = it.src ? it : resolve(it); await playSrc(s.src || url(s)) }
    if (mine !== ticket) return false
  }
  return true
}
