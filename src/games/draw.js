// 게임에서 함께 쓰는 그리기 도구

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

// 반짝이는 보석 칸
export function gem(ctx, x, y, s, color, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  const g = ctx.createLinearGradient(x, y, x, y + s)
  g.addColorStop(0, shade(color, 0.35))
  g.addColorStop(0.55, color)
  g.addColorStop(1, shade(color, -0.25))
  ctx.fillStyle = g
  roundRect(ctx, x + 1, y + 1, s - 2, s - 2, s * 0.22)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  roundRect(ctx, x + s * 0.2, y + s * 0.14, s * 0.5, s * 0.2, s * 0.1)
  ctx.fill()
  ctx.restore()
}

// 색을 밝게(+) 또는 어둡게(-)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  let r = (n >> 16) & 255
  let g = (n >> 8) & 255
  let b = n & 255
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))
  r = f(r)
  g = f(g)
  b = f(b)
  return `rgb(${r},${g},${b})`
}

// 주인공 '방울이': 동글동글한 분홍 친구 (x, y = 발 가운데)
export function hero(ctx, x, y, size, opts = {}) {
  const { facing = 1, t = 0, running = false, blink = false, color = '#ff8fc1' } = opts
  const r = size / 2
  const cy = y - r - (running ? Math.abs(Math.sin(t * 14)) * size * 0.08 : 0)
  ctx.save()
  // 발
  ctx.fillStyle = shade(color, -0.3)
  const step = running ? Math.sin(t * 14) * r * 0.35 : 0
  ctx.beginPath()
  ctx.ellipse(x - r * 0.4 + step, y - r * 0.12, r * 0.32, r * 0.18, 0, 0, Math.PI * 2)
  ctx.ellipse(x + r * 0.4 - step, y - r * 0.12, r * 0.32, r * 0.18, 0, 0, Math.PI * 2)
  ctx.fill()
  // 몸
  const g = ctx.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.1, x, cy, r)
  g.addColorStop(0, shade(color, 0.5))
  g.addColorStop(1, color)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, cy, r, 0, Math.PI * 2)
  ctx.fill()
  // 머리 위 별
  ctx.fillStyle = '#ffd84d'
  star(ctx, x - facing * r * 0.2, cy - r * 1.02, r * 0.36, r * 0.16)
  // 눈
  const ex = x + facing * r * 0.28
  ctx.fillStyle = '#3b1f4e'
  if (blink) {
    ctx.fillRect(ex - r * 0.32, cy - r * 0.12, r * 0.18, r * 0.06)
    ctx.fillRect(ex + r * 0.12, cy - r * 0.12, r * 0.18, r * 0.06)
  } else {
    ctx.beginPath()
    ctx.ellipse(ex - r * 0.23, cy - r * 0.1, r * 0.1, r * 0.15, 0, 0, Math.PI * 2)
    ctx.ellipse(ex + r * 0.21, cy - r * 0.1, r * 0.1, r * 0.15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(ex - r * 0.2, cy - r * 0.16, r * 0.04, 0, Math.PI * 2)
    ctx.arc(ex + r * 0.24, cy - r * 0.16, r * 0.04, 0, Math.PI * 2)
    ctx.fill()
  }
  // 볼
  ctx.fillStyle = 'rgba(255,80,120,0.35)'
  ctx.beginPath()
  ctx.arc(ex - r * 0.45, cy + r * 0.15, r * 0.13, 0, Math.PI * 2)
  ctx.arc(ex + r * 0.43, cy + r * 0.15, r * 0.13, 0, Math.PI * 2)
  ctx.fill()
  // 입
  ctx.strokeStyle = '#3b1f4e'
  ctx.lineWidth = Math.max(1, r * 0.08)
  ctx.beginPath()
  ctx.arc(ex, cy + r * 0.12, r * 0.12, 0.15 * Math.PI, 0.85 * Math.PI)
  ctx.stroke()
  ctx.restore()
}

export function star(ctx, cx, cy, outer, inner, points = 5) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer
    const a = (Math.PI * i) / points - Math.PI / 2
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fill()
}

// 위에서 아래로 칠하는 배경
export function sky(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

export function text(ctx, str, x, y, { size = 14, color = '#fff', align = 'left', weight = 800, stroke = null } = {}) {
  ctx.font = `${weight} ${size}px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  if (stroke) {
    ctx.lineWidth = 3
    ctx.strokeStyle = stroke
    ctx.strokeText(str, x, y)
  }
  ctx.fillStyle = color
  ctx.fillText(str, x, y)
}
