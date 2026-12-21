// 첫 화면 배경 음악 (선생님이 넣은 "Rainbow Balloon Chase")
// 브라우저는 사용자가 화면을 한 번 누르기 전에는 소리를 막기 때문에,
// 바로 재생이 안 되면 첫 터치(클릭, 키 입력) 때 시작합니다.
import musicUrl from '../assets/music/rainbow-balloon-chase.mp3'
import { getSetting, setSetting } from './storage.js'

const VOLUME = 0.35
let audio = null
let fadeTimer = null
let waiting = null // 첫 터치를 기다리는 중인 함수

function getAudio() {
  if (!audio) {
    audio = new Audio(musicUrl)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = VOLUME
  }
  return audio
}

export const isMusicOn = () => getSetting('music', true)

function stopWaiting() {
  if (!waiting) return
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.removeEventListener(ev, waiting, true)
  waiting = null
}

// 배경 음악 시작 (설정이 켜져 있을 때만)
export function startMusic() {
  if (!isMusicOn()) return
  clearInterval(fadeTimer)
  const a = getAudio()
  a.volume = VOLUME
  const p = a.play()
  if (p && p.catch) {
    p.catch(() => {
      // 자동 재생이 막힘 → 첫 터치를 기다림
      if (waiting) return
      waiting = () => {
        stopWaiting()
        if (isMusicOn()) getAudio().play().catch(() => {})
      }
      for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, waiting, true)
    })
  }
}

// 천천히 소리를 줄이며 멈춤
export function stopMusic(fadeMs = 800) {
  stopWaiting()
  if (!audio || audio.paused) return
  clearInterval(fadeTimer)
  const a = audio
  const step = a.volume / Math.max(1, fadeMs / 50)
  fadeTimer = setInterval(() => {
    if (a.volume - step <= 0.01) {
      clearInterval(fadeTimer)
      a.pause()
      a.volume = VOLUME
    } else a.volume -= step
  }, 50)
}

export function setMusicOn(on) {
  setSetting('music', on)
  if (on) startMusic()
  else stopMusic(200)
}
