const files = import.meta.glob('./audio/*.mp3', { eager: true, query: '?url', import: 'default' })
const url = (name) => files[`./audio/${name}.mp3`]

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
export const store = { read, write }

// 낱소리마다 컴퓨터 음성 후보. s와 t는 선생님 검수를 통과했고, m은 1~3번이 지난번 후보, 4~7번이 새 후보다.
export const candidates = (id) => (id === 'm' ? [1, 2, 3, 4, 5, 6, 7].map((n) => `m-${n}`) : id === 's' || id === 't' ? [id] : [`${id}-1`, `${id}-2`])
const take = (id) => read(`phonics-take-${id}`)
// 검수 화면에서 고른 소리(phonics-pick)를 바로 쓴다: 'b-2' 같은 후보 이름이거나 'take'(직접 녹음)
function resolve(name) {
  if (name.length > 1) return name
  const picked = (read('phonics-pick') || {})[name]
  if ((picked === 'take' || (name === 'm' && !picked)) && take(name)) return { src: take(name) }
  return picked && picked !== 'take' ? picked : candidates(name)[0] || 'm-1'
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
