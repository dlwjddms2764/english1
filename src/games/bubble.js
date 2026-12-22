// 🫧 방울 섬 탈출: 방울을 쏴서 심술이를 가두고, 몸으로 톡 건드려 터뜨려요.
import { hero, sky, text, roundRect } from './draw.js'

const T = 16
const W = 20 * T
const H = 26 * T
const FLOOR = 25 * T
const CEIL = 2 * T // 방울이 떠오르는 가장 높은 곳
const LEFT = T
const RIGHT = W - T
const GRAV = 900
const FRUITS = ['🍓', '🍒', '🍑', '🍇', '🍉', '🍋']

// 발판 [줄, 시작 칸, 끝 칸] (아래에서 올라갈 때는 통과, 위에서는 밟을 수 있어요)
const LAYOUTS = [
  [[21, 2, 7], [21, 12, 17], [17, 4, 15], [13, 1, 6], [13, 13, 18], [9, 5, 14], [5, 2, 7], [5, 12, 17]],
  [[21, 3, 16], [17, 1, 5], [17, 14, 18], [13, 6, 13], [9, 1, 6], [9, 13, 18], [5, 7, 12]],
  [[21, 1, 5], [21, 14, 18], [18, 7, 12], [14, 2, 8], [14, 11, 17], [10, 6, 13], [6, 1, 5], [6, 14, 18]],
]

export default {
  id: 'bubble',
  emoji: '🫧',
  title: '방울 섬 탈출',
  desc: '방울을 쏴서 심술이를 가두고 톡 터뜨려요',
  howto: ['◀ ▶ 움직이기 · ⤒ 점프 · 🫧 방울 쏘기', '방울에 갇힌 심술이를 몸으로 건드리면 펑!', '심술이를 모두 터뜨리면 다음 스테이지!'],
  w: W,
  h: H,
  controls: [
    { action: 'left', label: '◀', hold: true },
    { action: 'right', label: '▶', hold: true },
    { action: 'jump', label: '⤒', hold: true },
    { action: 'shoot', label: '🫧' },
  ],
  keys: { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', KeyZ: 'jump', Space: 'shoot', KeyX: 'shoot' },

  create(api) {
    const held = {}
    let t = 0
    let stage = 0
    let plats = []
    let player
    let enemies = []
    let bubbles = []
    let fruits = []
    let pops = []
    let banner = 0
    let clearT = 0
    let chain = 0
    let chainT = 0
    let shootCd = 0
    const g = { score: 0, over: false, lives: 3 }

    function startStage() {
      stage++
      plats = LAYOUTS[(stage - 1) % LAYOUTS.length].map(([r, a, b]) => ({ y: r * T, x1: a * T, x2: (b + 1) * T }))
      player = { x: 3 * T, y: FLOOR, vx: 0, vy: 0, ground: true, facing: 1, inv: 1.5 }
      const n = Math.min(3 + stage, 8)
      const tops = [...plats].sort((a, b) => a.y - b.y)
      enemies = Array.from({ length: n }, (_, i) => {
        const p = tops[i % tops.length]
        return {
          x: p.x1 + ((i * 37) % Math.max(1, p.x2 - p.x1 - 16)) + 8,
          y: p.y,
          vx: 0,
          vy: 0,
          dir: i % 2 ? 1 : -1,
          ground: true,
          jumpT: 1 + Math.random() * 2,
          speed: 38 + stage * 4,
          angry: false,
          trapped: 0,
          dead: false,
          wob: Math.random() * 6,
        }
      })
      bubbles = []
      fruits = []
      banner = 1.4
      clearT = 0
    }

    // 떨어지는 몸이 발판/바닥에 닿았는지
    function land(e, prevY) {
      if (e.vy < 0) return false
      if (e.y >= FLOOR) {
        e.y = FLOOR
        return true
      }
      for (const p of plats) {
        if (prevY <= p.y && e.y >= p.y && e.x + 6 > p.x1 && e.x - 6 < p.x2) {
          e.y = p.y
          return true
        }
      }
      return false
    }
    const onPlatEdge = (e, dir) => {
      if (e.y >= FLOOR) return false
      const nx = e.x + dir * 8
      return !plats.some((p) => p.y === e.y && nx > p.x1 && nx < p.x2)
    }
    const hit = (a, b, d = 13) => Math.abs(a.x - b.x) < d && Math.abs(a.y - 8 - (b.y - 8)) < d

    startStage()

    g.press = (a) => {
      held[a] = true
      if (g.over) return
      if (a === 'jump' && player.ground) {
        player.vy = -350
        player.ground = false
        api.sound('tap')
      }
      if (a === 'shoot' && shootCd <= 0 && bubbles.length < 5) {
        bubbles.push({ x: player.x + player.facing * 10, y: player.y - 8, vx: player.facing * 250, vy: 0, phase: 'shoot', t: 0 })
        shootCd = 0.3
      }
    }
    g.release = (a) => {
      held[a] = false
    }

    function step(dt) {
      t += dt
      shootCd -= dt
      banner = Math.max(0, banner - dt)
      chainT -= dt
      if (chainT <= 0) chain = 0
      pops = pops.filter((p) => (p.t += dt) < 0.5)

      // 주인공
      const p = player
      p.inv = Math.max(0, p.inv - dt)
      p.vx = (held.left ? -1 : 0) + (held.right ? 1 : 0)
      if (p.vx) p.facing = p.vx
      p.x = Math.min(RIGHT - 8, Math.max(LEFT + 8, p.x + p.vx * 95 * dt))
      const py = p.y
      p.vy = Math.min(p.vy + GRAV * dt, 420)
      p.y += p.vy * dt
      p.ground = land(p, py)
      if (p.ground) p.vy = 0
      if (p.y < CEIL + 16) {
        p.y = CEIL + 16
        p.vy = Math.max(p.vy, 0)
      }

      // 방울
      for (const b of bubbles) {
        b.t += dt
        if (b.phase === 'shoot') {
          b.x += b.vx * dt
          b.vx *= Math.pow(0.02, dt)
          if (b.x < LEFT + 8 || b.x > RIGHT - 8) b.vx = 0
          b.x = Math.min(RIGHT - 8, Math.max(LEFT + 8, b.x))
          if (b.t > 0.3) b.phase = 'float'
          for (const e of enemies) {
            if (!e.dead && !e.trapped && hit({ x: b.x, y: b.y + 8 }, e, 14)) {
              e.trapped = 6
              e.vy = 0
              b.gone = true
              api.sound('tap')
              break
            }
          }
        } else {
          b.y = Math.max(CEIL + 10, b.y - 34 * dt)
          b.x += Math.sin(b.t * 2 + b.x) * 10 * dt
          if (b.t > 5.5) b.gone = true
          if (hit({ x: p.x, y: p.y }, { x: b.x, y: b.y + 8 }, 14)) {
            b.gone = true
            g.score += 10
            pops.push({ x: b.x, y: b.y, t: 0 })
          }
        }
      }
      bubbles = bubbles.filter((b) => !b.gone)

      // 심술이
      for (const e of enemies) {
        if (e.dead) continue
        if (e.trapped) {
          e.trapped -= dt
          e.y = Math.max(CEIL + 18, e.y - 30 * dt)
          e.x += Math.sin(t * 2 + e.wob) * 12 * dt
          e.x = Math.min(RIGHT - 10, Math.max(LEFT + 10, e.x))
          if (hit(p, e, 15)) {
            e.dead = true
            chain++
            chainT = 0.8
            g.score += 100 * chain
            pops.push({ x: e.x, y: e.y - 8, t: 0, n: 100 * chain })
            fruits.push({ x: e.x, y: e.y - 8, vy: -120, f: FRUITS[(stage + fruits.length) % FRUITS.length], life: 6 })
            api.sound(chain > 1 ? 'combo' : 'correct')
          } else if (e.trapped <= 0) {
            e.trapped = 0
            e.angry = true
            e.vy = 0
          }
          continue
        }
        const sp = e.speed * (e.angry ? 1.6 : 1)
        if (e.ground && onPlatEdge(e, e.dir) && Math.random() < 0.6) e.dir *= -1
        e.x += e.dir * sp * dt
        if (e.x < LEFT + 8 || e.x > RIGHT - 8) {
          e.dir *= -1
          e.x = Math.min(RIGHT - 8, Math.max(LEFT + 8, e.x))
        }
        e.jumpT -= dt
        if (e.ground && e.jumpT <= 0) {
          e.jumpT = 1.5 + Math.random() * 2.5
          if (p.y < e.y - 20 || Math.random() < 0.3) {
            e.vy = -330
            e.ground = false
          }
        }
        const ey = e.y
        e.vy = Math.min(e.vy + GRAV * dt, 420)
        e.y += e.vy * dt
        e.ground = land(e, ey)
        if (e.ground) e.vy = 0
        if (e.y < CEIL + 16) {
          e.y = CEIL + 16
          e.vy = 0
        }
        if (!p.inv && hit(p, e, 12)) {
          g.lives--
          api.sound('wrong')
          if (g.lives <= 0) {
            g.over = true
            api.sound('fail')
            return
          }
          p.x = 3 * T
          p.y = FLOOR
          p.vy = 0
          p.inv = 2
        }
      }

      // 과일
      for (const f of fruits) {
        const fy = f.y
        f.vy = Math.min(f.vy + GRAV * dt, 300)
        f.y += f.vy * dt
        if (land(f, fy)) f.vy = 0
        f.life -= dt
        if (hit(p, f, 14)) {
          f.life = 0
          g.score += 50
          pops.push({ x: f.x, y: f.y - 8, t: 0, n: 50 })
        }
      }
      fruits = fruits.filter((f) => f.life > 0)

      if (enemies.every((e) => e.dead)) {
        clearT += dt
        if (clearT > 1.8) {
          g.score += 300
          api.sound('clear')
          startStage()
        }
      }
    }

    g.update = (dt) => {
      if (g.over) return
      const n = Math.ceil(dt / 0.016)
      for (let i = 0; i < n && !g.over; i++) step(dt / n)
    }

    function drawEnemy(ctx, e) {
      const x = e.x
      const y = e.y - 8 + (e.trapped ? 0 : Math.sin(t * 10 + e.wob) * 0.8)
      ctx.save()
      ctx.fillStyle = e.angry ? '#ff5b6e' : '#8d7bff'
      ctx.beginPath()
      ctx.arc(x, y, 8, Math.PI, 0)
      ctx.lineTo(x + 8, y + 7)
      for (let i = 0; i < 4; i++) ctx.lineTo(x + 6 - i * 4, y + (i % 2 ? 7 : 4))
      ctx.lineTo(x - 8, y + 7)
      ctx.closePath()
      ctx.fill()
      const fx = x + (e.dir || 1) * 1.5
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(fx - 3, y - 1, 2.6, 0, Math.PI * 2)
      ctx.arc(fx + 3, y - 1, 2.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#2a1640'
      ctx.beginPath()
      ctx.arc(fx - 2.6, y - 0.5, 1.2, 0, Math.PI * 2)
      ctx.arc(fx + 3.4, y - 0.5, 1.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#2a1640'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(fx - 6, y - 5)
      ctx.lineTo(fx - 1.5, y - 3.5)
      ctx.moveTo(fx + 6, y - 5)
      ctx.lineTo(fx + 1.5, y - 3.5)
      ctx.stroke()
      ctx.restore()
      if (e.trapped) drawBubble(ctx, x, y, 12, e.trapped < 2 && Math.floor(t * 8) % 2)
    }

    function drawBubble(ctx, x, y, r, warn) {
      ctx.save()
      const g2 = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r)
      g2.addColorStop(0, 'rgba(255,255,255,0.55)')
      g2.addColorStop(0.7, warn ? 'rgba(255,120,150,0.25)' : 'rgba(150,230,255,0.22)')
      g2.addColorStop(1, warn ? 'rgba(255,120,150,0.6)' : 'rgba(150,230,255,0.65)')
      ctx.fillStyle = g2
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()
    }

    g.draw = (ctx) => {
      sky(ctx, W, H, ['#241657', '#4b2f97', '#8a56c2', '#e59ac8'])
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      for (let i = 0; i < 18; i++) ctx.fillRect((i * 97) % W, (i * 53) % 200 + 20, 1.5, 1.5)
      // 벽과 바닥
      ctx.fillStyle = '#ffb3d1'
      ctx.fillRect(0, 0, LEFT, H)
      ctx.fillRect(RIGHT, 0, T, H)
      ctx.fillStyle = '#ff8fc1'
      ctx.fillRect(0, FLOOR, W, H - FLOOR)
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.fillRect(0, FLOOR, W, 3)
      // 발판
      for (const p of plats) {
        ctx.fillStyle = '#ffd6e8'
        roundRect(ctx, p.x1, p.y, p.x2 - p.x1, 9, 4)
        ctx.fill()
        ctx.fillStyle = '#ff8fc1'
        for (let x = p.x1 + 4; x < p.x2 - 2; x += 10) ctx.fillRect(x, p.y + 3, 4, 3)
      }
      for (const f of fruits) {
        ctx.globalAlpha = f.life < 1.5 && Math.floor(t * 8) % 2 ? 0.4 : 1
        text(ctx, f.f, f.x, f.y - 8, { size: 14, align: 'center', weight: 400 })
      }
      ctx.globalAlpha = 1
      for (const e of enemies) if (!e.dead) drawEnemy(ctx, e)
      for (const b of bubbles) drawBubble(ctx, b.x, b.y, 8, false)
      const p = player
      if (!(p.inv && Math.floor(t * 12) % 2)) hero(ctx, p.x, p.y, 18, { facing: p.facing, t, running: !!p.vx && p.ground, blink: Math.floor(t * 0.7) % 5 === 0 && t % 1.4 < 0.12 })
      for (const q of pops) {
        ctx.globalAlpha = 1 - q.t * 2
        ctx.strokeStyle = '#fff'
        ctx.beginPath()
        ctx.arc(q.x, q.y, 6 + q.t * 30, 0, Math.PI * 2)
        ctx.stroke()
        if (q.n) text(ctx, `+${q.n}`, q.x, q.y - q.t * 30, { size: 11, color: '#ffe27a', align: 'center', stroke: '#3b1f6e' })
      }
      ctx.globalAlpha = 1
      // 점수 줄
      ctx.fillStyle = 'rgba(20,10,50,0.75)'
      ctx.fillRect(0, 0, W, 22)
      text(ctx, `${g.score.toLocaleString()}점`, 8, 11, { size: 13, color: '#ffe27a' })
      text(ctx, `스테이지 ${stage}`, W / 2, 11, { size: 11, color: '#e5d8ff', align: 'center', weight: 700 })
      text(ctx, '💗'.repeat(Math.max(0, g.lives)), W - 8, 11, { size: 11, align: 'right', weight: 400 })
      if (banner > 0) {
        ctx.globalAlpha = Math.min(1, banner * 2)
        text(ctx, `스테이지 ${stage}`, W / 2, H / 2 - 40, { size: 26, color: '#fff8ec', align: 'center', weight: 900, stroke: '#3b1f6e' })
        ctx.globalAlpha = 1
      }
      if (clearT > 0) text(ctx, '클리어! ✨', W / 2, H / 2 - 40, { size: 26, color: '#ffe27a', align: 'center', weight: 900, stroke: '#3b1f6e' })
    }
    return g
  },
}
