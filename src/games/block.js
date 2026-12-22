// 🌟 별빛 블록: 내려오는 보석 블록을 돌리고 옮겨 가로 한 줄을 채우면 반짝 사라져요.
import { gem, sky, text, roundRect, star } from './draw.js'

const COLS = 10
const ROWS = 20
const CELL = 20
const TOP = 40 // 위쪽 점수 줄 높이

// 보석 블록 모양 (4칸짜리 7가지)
const SHAPES = [
  { color: '#5ec8ff', cells: [[0, 1], [1, 1], [2, 1], [3, 1]], size: 4 },
  { color: '#ffd84d', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], size: 2 },
  { color: '#c58bff', cells: [[1, 0], [0, 1], [1, 1], [2, 1]], size: 3 },
  { color: '#6fe39a', cells: [[1, 0], [2, 0], [0, 1], [1, 1]], size: 3 },
  { color: '#ff7a9c', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], size: 3 },
  { color: '#6f8bff', cells: [[0, 0], [0, 1], [1, 1], [2, 1]], size: 3 },
  { color: '#ffa24d', cells: [[2, 0], [0, 1], [1, 1], [2, 1]], size: 3 },
]

const rotate = (cells, size) => cells.map(([x, y]) => [size - 1 - y, x])
const LINE_SCORE = [0, 100, 300, 500, 800]

export default {
  id: 'block',
  emoji: '🌟',
  title: '별빛 블록',
  desc: '보석 블록을 돌려 맞춰 한 줄을 채워요',
  howto: ['◀ ▶ 옮기기 · ⟳ 돌리기', '▼ 빨리 내리기 · ⤓ 바로 떨어뜨리기', '가로 한 줄을 꽉 채우면 반짝! 사라져요'],
  w: COLS * CELL,
  h: TOP + ROWS * CELL,
  controls: [
    { action: 'left', label: '◀', hold: true },
    { action: 'rotate', label: '⟳' },
    { action: 'right', label: '▶', hold: true },
    { action: 'down', label: '▼', hold: true },
    { action: 'drop', label: '⤓' },
  ],
  keys: { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'rotate', KeyX: 'rotate', ArrowDown: 'down', Space: 'drop' },

  create(api) {
    const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null))
    let bag = []
    const draw7 = () => {
      if (!bag.length) bag = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5)
      return bag.pop()
    }
    let piece = null
    let next = draw7()
    let fallT = 0
    let lockT = 0
    let clearing = null // { rows, t }
    const held = {}
    const repeat = { left: 0, right: 0 }
    let sparkles = []
    let t = 0

    const g = {
      score: 0,
      over: false,
      lines: 0,
      get level() {
        return Math.floor(g.lines / 8)
      },
    }

    const fits = (cells, px, py) =>
      cells.every(([x, y]) => {
        const cx = px + x
        const cy = py + y
        return cx >= 0 && cx < COLS && cy < ROWS && (cy < 0 || !board[cy][cx])
      })

    function spawn() {
      const s = SHAPES[next]
      next = draw7()
      piece = { shape: s, cells: s.cells.map((c) => [...c]), x: Math.floor((COLS - s.size) / 2), y: s.size === 4 ? -1 : 0 }
      if (!fits(piece.cells, piece.x, piece.y)) {
        g.over = true
        api.sound('fail')
      }
      fallT = 0
      lockT = 0
    }

    function move(dx) {
      if (piece && fits(piece.cells, piece.x + dx, piece.y)) {
        piece.x += dx
        lockT = 0
        return true
      }
      return false
    }

    function turn() {
      if (!piece || piece.shape.size === 2) return
      const cells = rotate(piece.cells, piece.shape.size)
      for (const k of [0, -1, 1, -2, 2]) {
        if (fits(cells, piece.x + k, piece.y)) {
          piece.cells = cells
          piece.x += k
          lockT = 0
          api.sound('tap')
          return
        }
      }
    }

    function lock() {
      for (const [x, y] of piece.cells) {
        if (piece.y + y < 0) {
          g.over = true
          api.sound('fail')
          return
        }
        board[piece.y + y][piece.x + x] = piece.shape.color
      }
      piece = null
      const full = []
      board.forEach((row, i) => row.every(Boolean) && full.push(i))
      if (full.length) {
        clearing = { rows: full, t: 0 }
        g.score += LINE_SCORE[full.length] * (g.level + 1)
        api.sound(full.length >= 4 ? 'combo' : 'correct')
        full.forEach((r) => {
          for (let i = 0; i < 6; i++) sparkles.push({ x: Math.random() * COLS * CELL, y: TOP + r * CELL + CELL / 2, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, life: 0.7 })
        })
      } else spawn()
    }

    function ghostY() {
      let y = piece.y
      while (fits(piece.cells, piece.x, y + 1)) y++
      return y
    }

    spawn()
    g.peek = () => ({ board, piece }) // 시험용

    g.press = (a) => {
      if (g.over || clearing) {
        held[a] = true
        return
      }
      held[a] = true
      if (a === 'left' || a === 'right') {
        move(a === 'left' ? -1 : 1)
        repeat[a] = 0.17
      } else if (a === 'rotate') turn()
      else if (a === 'drop' && piece) {
        const gy = ghostY()
        g.score += (gy - piece.y) * 2
        piece.y = gy
        lock()
      }
    }
    g.release = (a) => {
      held[a] = false
    }

    g.update = (dt) => {
      t += dt
      sparkles = sparkles.filter((s) => (s.life -= dt) > 0)
      sparkles.forEach((s) => {
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.vy += 200 * dt
      })
      if (g.over) return
      if (clearing) {
        clearing.t += dt
        if (clearing.t > 0.28) {
          for (const r of clearing.rows) {
            board.splice(r, 1)
            board.unshift(Array(COLS).fill(null))
          }
          g.lines += clearing.rows.length
          clearing = null
          spawn()
        }
        return
      }
      if (!piece) return
      for (const d of ['left', 'right']) {
        if (held[d]) {
          repeat[d] -= dt
          if (repeat[d] <= 0) {
            move(d === 'left' ? -1 : 1)
            repeat[d] = 0.05
          }
        }
      }
      const interval = held.down ? 0.04 : Math.max(0.09, 0.8 - g.level * 0.07)
      fallT += dt
      while (fallT >= interval && piece) {
        fallT -= interval
        if (fits(piece.cells, piece.x, piece.y + 1)) {
          piece.y++
          if (held.down) g.score += 1
        } else {
          lockT += interval
          if (lockT >= 0.45 || held.down) lock()
          break
        }
      }
    }

    g.draw = (ctx) => {
      sky(ctx, COLS * CELL, TOP + ROWS * CELL, ['#1f1450', '#3d2885', '#6a3fa8'])
      // 은은한 칸 선
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'
      ctx.lineWidth = 1
      for (let x = 1; x < COLS; x++) {
        ctx.beginPath()
        ctx.moveTo(x * CELL + 0.5, TOP)
        ctx.lineTo(x * CELL + 0.5, TOP + ROWS * CELL)
        ctx.stroke()
      }
      // 쌓인 블록
      board.forEach((row, y) =>
        row.forEach((c, x) => {
          if (!c) return
          const flash = clearing && clearing.rows.includes(y)
          if (flash) {
            ctx.fillStyle = `rgba(255,255,255,${0.9 - clearing.t * 2})`
            roundRect(ctx, x * CELL + 1, TOP + y * CELL + 1, CELL - 2, CELL - 2, 4)
            ctx.fill()
          } else gem(ctx, x * CELL, TOP + y * CELL, CELL, c)
        }),
      )
      if (piece) {
        const gy = ghostY()
        for (const [x, y] of piece.cells) if (gy + y >= 0) gem(ctx, (piece.x + x) * CELL, TOP + (gy + y) * CELL, CELL, piece.shape.color, 0.22)
        for (const [x, y] of piece.cells) if (piece.y + y >= 0) gem(ctx, (piece.x + x) * CELL, TOP + (piece.y + y) * CELL, CELL, piece.shape.color)
      }
      ctx.fillStyle = '#fff6a8'
      sparkles.forEach((s) => {
        ctx.globalAlpha = Math.max(0, s.life / 0.7)
        star(ctx, s.x, s.y, 5, 2)
      })
      ctx.globalAlpha = 1
      // 위쪽 점수 줄
      ctx.fillStyle = 'rgba(20,10,50,0.85)'
      ctx.fillRect(0, 0, COLS * CELL, TOP)
      text(ctx, `${g.score.toLocaleString()}점`, 8, 14, { size: 14, color: '#ffe27a' })
      text(ctx, `줄 ${g.lines} · 레벨 ${g.level + 1}`, 8, 30, { size: 10, color: '#e5d8ff', weight: 600 })
      text(ctx, '다음', 140, 20, { size: 10, color: '#e5d8ff', weight: 600 })
      const ns = SHAPES[next]
      ns.cells.forEach(([x, y]) => gem(ctx, 162 + x * 8, 8 + y * 8 + (ns.size === 4 ? -4 : 4), 8, ns.color))
      void t
    }
    return g
  },
}
