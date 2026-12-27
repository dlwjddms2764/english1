import { nextReward, rewards } from '../rewards.js'
import { FriendPic } from './Pictures.jsx'

// 우주 친구 꾸미기: 출석 도장 수에 따라 소품이 열리고, 누르면 쓰거나 벗는다
export default function FriendRoom({ stamps, wear, onWear, onBack }) {
  const next = nextReward(stamps)
  return (
    <main className="room">
      <header><button className="soft" onClick={onBack}>은하 지도</button></header>
      <h1>우주 친구 꾸미기</h1>
      <FriendPic className="big" wear={wear} happy />
      <p>{next ? `도장 ${stamps}개를 모았어요. ${next.need - stamps}개 더 모으면 ${next.name}!` : `도장 ${stamps}개로 소품을 모두 받았어요!`}</p>
      <div className="wardrobe">{rewards.map((r) => {
        const open = stamps >= r.need, on = wear[r.slot] === r.id
        return (
          <button key={r.id} className={`tile ${on ? 'on' : ''}`} disabled={!open} aria-pressed={on} onClick={() => onWear({ ...wear, [r.slot]: on ? null : r.id })}>
            <FriendPic wear={{ [r.slot]: r.id }} /><span>{r.name}</span><small>{open ? (on ? '쓰는 중' : '눌러서 쓰기') : `도장 ${r.need}개`}</small>
          </button>
        )
      })}</div>
      <p className="hint">알파벳 한 묶음이나 행성 하나를 마치거나, 구역 퀴즈나 별똥별 게임을 끝까지 하면 하루에 도장을 1개 받아요.</p>
    </main>
  )
}
