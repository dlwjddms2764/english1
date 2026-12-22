// 🎮 보너스 게임방: 배지 1개마다 게임권 2장. 게임권 1장으로 원하는 게임 한 판!
import { useState } from 'react'
import GameShell from '../games/GameShell.jsx'
import block from '../games/block.js'
import bubble from '../games/bubble.js'
import runner from '../games/runner.js'
import { gameInfo, spendTicket, recordGameScore, TICKETS_PER_BADGE } from '../lib/games.js'
import { play } from '../lib/sound.js'

export const GAMES = [block, bubble, runner]

export default function BonusGames({ student, update, onBack }) {
  const [playing, setPlaying] = useState(null) // { game, run }
  const info = gameInfo(student)

  const start = (game) => {
    const next = spendTicket(student, game.id)
    if (!next) return
    play('tap')
    update(next)
    setPlaying({ game, run: Date.now() })
  }

  if (playing) {
    const { game } = playing
    return (
      <GameShell
        key={playing.run}
        game={game}
        best={info.best[game.id]}
        tickets={info.tickets}
        onEnd={(score) => {
          const res = recordGameScore(student, game.id, score)
          if (res.isRecord) update(res.student)
          return { score, isRecord: res.isRecord && score > 0, best: Math.max(score, info.best[game.id] || 0) }
        }}
        onRetry={() => start(game)}
        onExit={() => setPlaying(null)}
      />
    )
  }

  return (
    <div className="bonus">
      <button className="back" onClick={onBack}>
        ← 지도
      </button>
      <div className="bonus-head">
        <h2>🎮 보너스 게임방</h2>
        <div className="ticket-box" aria-label={`게임권 ${info.tickets}장`}>
          🎟️ <strong>{info.tickets}</strong>장
        </div>
      </div>
      <p className="muted bonus-rule">
        새 배지를 1개 받을 때마다 게임권 {TICKETS_PER_BADGE}장! 게임권 1장으로 아래 게임 중 하나를 한 판(최대 3분) 할 수 있어요.
        <br />
        게임 점수는 포인트·반 랭킹에는 들어가지 않아요.
      </p>

      {info.earned === 0 && <p className="bonus-empty">🔒 아직 배지가 없어요. 섬에서 첫 스테이지를 깨고 배지를 받아 오세요!</p>}
      {info.earned > 0 && info.tickets === 0 && <p className="bonus-empty">게임권을 다 썼어요. 공부해서 새 배지를 받으면 게임권이 생겨요! 📚</p>}

      <div className="game-list">
        {GAMES.map((g) => (
          <button key={g.id} className={'game-tile tile-' + g.id} disabled={info.tickets < 1} onClick={() => start(g)}>
            <span className="game-tile-emoji">{g.emoji}</span>
            <span className="game-tile-title">{g.title}</span>
            <span className="game-tile-desc">{g.desc}</span>
            <span className="game-tile-best">🏅 내 최고 {(info.best[g.id] || 0).toLocaleString()}점</span>
            <span className="game-tile-go">{info.tickets > 0 ? '🎟️ 1장으로 시작' : '🔒 게임권 필요'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
