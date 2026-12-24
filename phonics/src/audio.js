const files = import.meta.glob('./audio/*.mp3', { eager: true, query: '?url', import: 'default' })
const url = (name) => files[`./audio/${name}.mp3`]

// /m/ 후보 3개 중 선생님이 고른 것을 쓴다 (고르기 전에는 1번)
export const M_CHOICES = ['m-1', 'm-2', 'm-3']
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* 저장이 막혀도 앱은 계속된다 */ } }
export const store = { read, write }
const resolve = (name) => {
  if (name !== 'm') return name
  const c = read('phonics-m-choice')
  if (c === 'none' && read('phonics-take-m')) return { src: read('phonics-take-m') } // 선생님이 녹음한 소리
  return M_CHOICES.includes(c) ? c : 'm-1'
}

// 아이폰은 한 번 눌러 켠 재생기만 자동 재생을 허락하므로 재생기 하나를 계속 쓴다
const player = new Audio()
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
  for (const [i, it] of items.entries()) {
    if (i) await wait(280)
    if (mine !== ticket) return false
    if (it.say) await speak(it.say)
    else { const s = it.src ? it : resolve(it); await playSrc(s.src || url(s)) }
    if (mine !== ticket) return false
  }
  return true
}
