// 게임 한 판을 돌리는 틀: 화면(canvas) 크기 맞추기, 버튼·키보드, 시작/일시정지/끝 화면
import { useEffect, useRef, useState } from 'react'
import { play } from '../lib/sound.js'

export const TIME_LIMIT = 180 // 게임권 1장 = 최대 3분

const LABELS = { left: '왼쪽', right: '오른쪽', rotate: '돌리기', down: '빨리 내리기', drop: '바로 떨어뜨리기', jump: '점프', shoot: '방울 쏘기' }

export default function GameShell({ game, best, tickets, onEnd, onRetry, onExit }) {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const gameRef = useRef(null)
  const [phase, setPhase] = useState('ready') // ready | play | pause | over
  const [result, setResult] = useState(null)
  const [left, setLeft] = useState(TIME_LIMIT)
  const elapsed = useRef(0)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const onEndRef = useRef(onEnd)
  onEndRef.current = onEnd

  // 화면 크기에 맞춰 canvas 크기 정하기
  useEffect(() => {
    const canvas = canvasRef.current
    const fit = () => {
      const box = wrapRef.current.getBoundingClientRect()
      const maxH = Math.max(220, window.innerHeight - 250)
      const scale = Math.min(box.width / game.w, maxH / game.h, 2.4)
      const dpr = window.devicePixelRatio || 1
      canvas.style.width = `${Math.floor(game.w * scale)}px`
      canvas.style.height = `${Math.floor(game.h * scale)}px`
      canvas.width = Math.floor(game.w * scale * dpr)
      canvas.height = Math.floor(game.h * scale * dpr)
      canvas._k = scale * dpr
      gameRef.current && draw()
    }
    const draw = () => {
      const ctx = canvas.getContext('2d')
      ctx.setTransform(canvas._k, 0, 0, canvas._k, 0, 0)
      gameRef.current.draw(ctx)
    }
    gameRef.current = game.create({ sound: play })
    fit()
    window.addEventListener('resize', fit)

    let last = performance.now()
    let raf = 0
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const g = gameRef.current
      if (phaseRef.current === 'play') {
        g.update(dt)
        elapsed.current += dt
        const remain = Math.max(0, Math.ceil(TIME_LIMIT - elapsed.current))
        setLeft(remain)
        if (remain <= 0 && !g.over) {
          g.over = true
          g.timeUp = true
          play('clear')
        }
        if (g.over) {
          setPhase('over')
          setResult(onEndRef.current(g.score))
        }
      }
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    // 다른 앱으로 가면 잠깐 멈춤
    const onHide = () => document.visibilityState === 'hidden' && phaseRef.current === 'play' && setPhase('pause')
    document.addEventListener('visibilitychange', onHide)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [game])

  // 키보드
  useEffect(() => {
    const down = (e) => {
      const a = game.keys[e.code]
      if (!a) return
      e.preventDefault()
      if (e.repeat) return
      if (phaseRef.current === 'play') gameRef.current.press(a)
    }
    const up = (e) => {
      const a = game.keys[e.code]
      if (a) gameRef.current.release(a)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [game])

  const press = (a) => phaseRef.current === 'play' && gameRef.current.press(a)
  const release = (a) => gameRef.current.release(a)

  const btnProps = (c) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // 일부 기기에서는 지원하지 않아요
      }
      press(c.action)
    },
    onPointerUp: () => release(c.action),
    onPointerCancel: () => release(c.action),
    onContextMenu: (e) => e.preventDefault(),
  })

  const canvasTap = game.tapAction
    ? {
        onPointerDown: (e) => {
          e.preventDefault()
          press(game.tapAction)
        },
        onPointerUp: () => release(game.tapAction),
      }
    : {}

  const quit = () => {
    if (phase === 'play' || phase === 'pause') {
      const g = gameRef.current
      g.over = true
      setResult(onEndRef.current(g.score))
      setPhase('over')
    } else onExit()
  }

  return (
    <div className={'game-shell game-' + game.id}>
      <div className="game-bar">
        <button className="back" onClick={quit}>
          {phase === 'over' || phase === 'ready' ? '← 게임방' : '■ 그만하기'}
        </button>
        <strong>
          {game.emoji} {game.title}
        </strong>
        {phase === 'play' && <span className={'game-timer' + (left <= 15 ? ' low' : '')}>⏰ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
        {phase === 'play' ? (
          <button className="game-pause" onClick={() => setPhase('pause')} aria-label="잠깐 멈춤">
            ⏸
          </button>
        ) : (
          <span className="game-best">최고 {(best || 0).toLocaleString()}</span>
        )}
      </div>

      <div className="game-stage" ref={wrapRef}>
        <canvas ref={canvasRef} className="game-canvas" {...canvasTap} />

        {phase === 'ready' && (
          <div className="game-over-lay">
            <div className="game-card">
              <div className="game-card-emoji">{game.emoji}</div>
              <h3>{game.title}</h3>
              <ul>
                {game.howto.map((h) => (
                  <li key={h}>{h}</li>
                ))}
                <li>한 판은 최대 3분이에요 ⏰</li>
              </ul>
              <button className="btn primary big" onClick={() => setPhase('play')}>
                시작! ▶
              </button>
            </div>
          </div>
        )}
        {phase === 'pause' && (
          <div className="game-over-lay">
            <div className="game-card">
              <h3>⏸ 잠깐 멈춤</h3>
              <button className="btn primary big" onClick={() => setPhase('play')}>
                계속하기 ▶
              </button>
            </div>
          </div>
        )}
        {phase === 'over' && result && (
          <div className="game-over-lay">
            <div className="game-card">
              <h3>{result.isRecord ? '🎉 최고 기록!' : gameRef.current?.timeUp ? '⏰ 시간 끝!' : '게임 끝!'}</h3>
              <p className="game-score">{result.score.toLocaleString()}점</p>
              <p className="muted">내 최고 기록 {result.best.toLocaleString()}점</p>
              <div className="game-card-btns">
                <button className="btn primary" onClick={onRetry} disabled={tickets < 1}>
                  🎟️ 한 판 더 ({tickets}장 남음)
                </button>
                <button className="btn" onClick={onExit}>
                  게임방으로
                </button>
              </div>
              {tickets < 1 && <p className="note">게임권을 다 썼어요. 공부해서 새 배지를 받으면 2장이 생겨요!</p>}
            </div>
          </div>
        )}
      </div>

      <div className={'game-pad' + (game.controls.length > 4 ? ' many' : '')}>
        {game.controls.map((c) => (
          <button key={c.action} className={'pad-btn' + (c.wide ? ' wide' : '')} aria-label={LABELS[c.action] || c.action} {...btnProps(c)}>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  )
}
