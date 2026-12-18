// 효과음: 소리 파일 없이 브라우저에서 직접 만들어 냅니다 (Web Audio).
// 상단 바의 🔊 버튼으로 켜고 끌 수 있습니다.
let ctx = null
let enabled = true

export const setSoundEnabled = (on) => {
  enabled = on
}

function tone(freq, start, duration, type = 'sine', volume = 0.18) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t = ctx.currentTime + start
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.05)
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.08),
  correct: () => {
    tone(784, 0, 0.12, 'triangle')
    tone(1175, 0.1, 0.22, 'triangle')
  },
  wrong: () => {
    tone(220, 0, 0.18, 'square', 0.07)
    tone(185, 0.15, 0.25, 'square', 0.07)
  },
  combo: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.12, 'triangle', 0.12)),
  clear: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.2, 'triangle', 0.16)),
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.25, 'sine', 0.14)),
}

export function play(name) {
  if (!enabled) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    SOUNDS[name]?.()
  } catch {
    // 소리를 낼 수 없는 기기에서는 조용히 넘어갑니다.
  }
}
