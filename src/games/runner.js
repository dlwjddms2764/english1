// 🏝️ 섬 점프 달리기: 저절로 달리는 방울이를 점프시켜 바위와 바다를 넘고 별을 모아요.
import { hero, sky, text, star } from './draw.js'

const W = 480
const H = 270
const GROUND = 214
const PX = 90 // 주인공이 화면에서 서 있는 자리
const GRAV = 1650

const rand = (a, b) => a + Math.random() * (b - a)

export default {
  id: 'run',
  emoji: '🏝️',
  title: '섬 점프 달리기',
  desc: '바위와 바다를 점프로 넘으며 별을 모아요',
  howto: ['화면이나 ⤒ 버튼을 누르면 점프!', '공중에서 한 번 더 누르면 2단 점프', '길게 누를수록 높이 뛰어요 · 별을 모으면 보너스'],
  w: W,
  h: H,
  tapAction: 'jump',
  controls: [{ action: 'jump', label: '⤒ 점프', hold: true, wide: true }],
  keys: { Space: 'jump', ArrowUp: 'jump', KeyZ: 'jump' },

  create(api) {
    let t = 0
    let d = 0 // 달린 거리
    let speed = 170
    let grounds = [{ x1: -200, x2: 700 }]
    let rocks = []
    let stars = []
    let genX = 700
    let starPts = 0
    let pops = []
    const p = { y: GROUND, vy: 0, ground: true, double: true, holding: false, coyote: 0 }
    const g = { score: 0, over: false }
    g.peek = () => ({ d, p, rocks, grounds, speed }) // 시험용

    function generate() {
      while (genX < d + W + 300) {
        const gap = Math.min(165, rand(48, 40 + speed * 0.3)) // 한 번 점프로 넘을 수 있는 너비
        const x1 = genX + gap
        const len = rand(260, 560)
        const x2 = x1 + len
        grounds.push({ x1, x2 })
        // 바위
        const nRock = speed > 230 ? Math.floor(rand(0, 3)) : Math.floor(rand(0, 2))
        let rx = x1 + rand(130, 190) + speed * 0.25
        for (let i = 0; i < nRock && rx < x2 - 90; i++) {
          rocks.push({ x: rx, w: rand(20, 30), h: rand(20, 34) })
          rx += rand(160, 240) + speed * 0.3
        }
        // 별: 바다 위 무지개 모양 또는 땅 위 줄
        if (Math.random() < 0.6) {
          const cx = x1 - gap / 2
          for (let i = -2; i <= 2; i++) stars.push({ x: cx + i * 18, y: GROUND - 70 + Math.abs(i) * 14 })
        } else {
          const sx = x1 + rand(60, len - 120)
          const nearRock = rocks.some((k) => k.x + k.w > sx - 30 && k.x < sx + 90)
          for (let i = 0; i < 4; i++) stars.push({ x: sx + i * 20, y: nearRock ? GROUND - 78 : GROUND - 22 })
        }
        genX = x2
      }
      grounds = grounds.filter((s) => s.x2 > d - 50)
      rocks = rocks.filter((r) => r.x + r.w > d - 50)
      stars = stars.filter((s) => s.x > d - 50 && !s.got)
    }
    generate()

    const groundUnder = (wx) => grounds.some((s) => wx + 5 > s.x1 && wx - 5 < s.x2)

    g.press = (a) => {
      if (a !== 'jump' || g.over) return
      p.holding = true
      if (p.ground || p.coyote > 0) {
        p.coyote = 0
        p.vy = -560
        p.ground = false
        p.double = true
        api.sound('tap')
      } else if (p.double) {
        p.vy = -470
        p.double = false
        api.sound('tap')
      }
    }
    g.release = (a) => {
      if (a !== 'jump') return
      p.holding = false
      if (p.vy < -200) p.vy *= 0.55
    }

    function step(dt) {
      t += dt
      speed = Math.min(390, 170 + d * 0.012)
      d += speed * dt
      generate()
      pops = pops.filter((q) => (q.t += dt) < 0.5)

      const wx = d + PX
      const py = p.y
      p.vy = Math.min(p.vy + GRAV * dt, 700)
      p.y += p.vy * dt
      const wasGround = p.ground
      p.ground = false
      // 땅 끝에 살짝 못 미쳐도 올라설 수 있게 (아이들을 위한 너그러움)
      if (p.vy >= 0 && py <= GROUND + 16 && p.y >= GROUND && groundUnder(wx)) {
        p.y = GROUND
        p.vy = 0
        p.ground = true
        p.double = true
      }
      // 땅에서 막 떨어진 순간에도 점프 가능
      p.coyote = wasGround && !p.ground ? 0.1 : Math.max(0, p.coyote - dt)
      if (p.y > H + 40) {
        g.over = true
        api.sound('fail')
        return
      }
      // 바위에 부딪힘
      for (const r of rocks) {
        const sx = r.x - d
        if (PX + 7 > sx + 3 && PX - 7 < sx + r.w - 3 && p.y > GROUND - r.h + 4) {
          g.over = true
          api.sound('fail')
          return
        }
      }
      for (const s of stars) {
        if (!s.got && Math.abs(s.x - wx) < 14 && Math.abs(s.y - (p.y - 9)) < 16) {
          s.got = true
          starPts += 10
          pops.push({ x: s.x - d, y: s.y, t: 0 })
          api.sound('correct')
        }
      }
      g.score = Math.floor(d / 10) + starPts
    }

    g.update = (dt) => {
      if (g.over) return
      const n = Math.ceil(dt / 0.016)
      for (let i = 0; i < n && !g.over; i++) step(dt / n)
    }

    g.draw = (ctx) => {
      sky(ctx, W, H, ['#7ec8ff', '#bfe6ff', '#ffe3f1'])
      // 해
      ctx.fillStyle = 'rgba(255,240,170,0.9)'
      ctx.beginPath()
      ctx.arc(390, 56, 26, 0, Math.PI * 2)
      ctx.fill()
      // 구름 (느리게)
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 170 - d * 0.15) % (W + 160) + W + 160) % (W + 160) - 80
        const cy = 40 + (i % 2) * 30
        ctx.beginPath()
        ctx.arc(cx, cy, 16, 0, Math.PI * 2)
        ctx.arc(cx + 18, cy - 8, 20, 0, Math.PI * 2)
        ctx.arc(cx + 40, cy, 15, 0, Math.PI * 2)
        ctx.fill()
      }
      // 먼 섬
      ctx.fillStyle = '#9ad6c4'
      for (let i = 0; i < 3; i++) {
        const ix = ((i * 230 - d * 0.35) % (W + 260) + W + 260) % (W + 260) - 130
        ctx.beginPath()
        ctx.ellipse(ix + 60, 196, 70, 26, 0, Math.PI, 0)
        ctx.fill()
      }
      // 바다
      ctx.fillStyle = '#4fb6e8'
      ctx.fillRect(0, 196, W, H - 196)
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'
      ctx.lineWidth = 2
      for (let row = 0; row < 3; row++) {
        ctx.beginPath()
        for (let x = 0; x <= W; x += 8) ctx.lineTo(x, 210 + row * 20 + Math.sin((x + d * (0.6 + row * 0.2)) / 20 + t * 2) * 2)
        ctx.stroke()
      }
      // 땅
      for (const s of grounds) {
        const x1 = s.x1 - d
        const x2 = s.x2 - d
        if (x2 < -10 || x1 > W + 10) continue
        ctx.fillStyle = '#f4d8a0'
        ctx.fillRect(x1, GROUND, x2 - x1, H - GROUND)
        ctx.fillStyle = '#7ed36f'
        ctx.fillRect(x1, GROUND - 4, x2 - x1, 9)
        ctx.fillStyle = '#5cb553'
        for (let x = x1; x < x2; x += 12) ctx.fillRect(x + 3, GROUND + 3, 6, 3)
        // 야자수
        const px = x1 + 50
        if (x2 - x1 > 220 && px > -40 && px < W + 40) {
          ctx.fillStyle = '#b07a46'
          ctx.fillRect(px, GROUND - 46, 5, 44)
          ctx.fillStyle = '#4caf50'
          for (const a of [-0.9, -0.3, 0.3, 0.9]) {
            ctx.beginPath()
            ctx.ellipse(px + 2 + Math.sin(a) * 14, GROUND - 48 + Math.abs(a) * 6, 15, 5, a, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      // 바위
      for (const r of rocks) {
        const x = r.x - d
        if (x > W || x + r.w < 0) continue
        ctx.fillStyle = '#9a8fb3'
        ctx.beginPath()
        ctx.moveTo(x, GROUND + 2)
        ctx.quadraticCurveTo(x + 1, GROUND - r.h, x + r.w / 2, GROUND - r.h)
        ctx.quadraticCurveTo(x + r.w - 1, GROUND - r.h, x + r.w, GROUND + 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.35)'
        ctx.beginPath()
        ctx.ellipse(x + r.w * 0.38, GROUND - r.h * 0.7, r.w * 0.14, r.h * 0.12, -0.5, 0, Math.PI * 2)
        ctx.fill()
      }
      // 별
      ctx.fillStyle = '#ffd84d'
      for (const s of stars) {
        if (s.got) continue
        const x = s.x - d
        if (x < -10 || x > W + 10) continue
        star(ctx, x, s.y + Math.sin(t * 5 + s.x) * 2, 7, 3)
      }
      for (const q of pops) {
        ctx.globalAlpha = 1 - q.t * 2
        text(ctx, '+10', q.x, q.y - q.t * 30, { size: 11, color: '#ff5fa2', align: 'center', stroke: '#fff' })
      }
      ctx.globalAlpha = 1
      hero(ctx, PX, p.y, 18, { facing: 1, t, running: p.ground })
      // 점수 줄
      ctx.fillStyle = 'rgba(30,20,70,0.55)'
      ctx.fillRect(0, 0, W, 24)
      text(ctx, `${g.score.toLocaleString()}점`, 10, 12, { size: 14, color: '#ffe27a' })
      text(ctx, `🏃 ${Math.floor(d / 10)}m · ⭐ ${starPts / 10}개`, W - 10, 12, { size: 11, color: '#fff', align: 'right', weight: 700 })
    }
    return g
  },
}
