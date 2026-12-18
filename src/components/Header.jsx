import { useEffect, useState } from 'react'
import { onSyncChange, SERVER_MODE } from '../lib/api.js'

const SYNC_LABEL = { saving: '저장 중…', offline: '⚠️ 오프라인: 연결되면 자동 저장' }

export default function Header({ student, wrongCount, badgeCount, bigText, onToggleText, soundOn, onToggleSound, onHome, onWrongNote, onRanking, onBadges, onLogout }) {
  const [menu, setMenu] = useState(false)
  const [sync, setSync] = useState('saved')
  useEffect(() => onSyncChange(setSync), [])

  return (
    <header className="header">
      <button className="brand" onClick={onHome} aria-label="지도로 가기">
        🏝️ <span className="brand-text">문법 어드벤처</span>
      </button>
      <div className="header-right">
        <span className="who">
          {student.className} {student.name}
        </span>
        <span className="points" title="포인트">
          ⭐ {student.points.toLocaleString()}
        </span>
        <button className="icon-btn" onClick={onRanking} aria-label="반 랭킹">
          🏆<span className="hide-sm"> 랭킹</span>
        </button>
        <button className="icon-btn" onClick={onBadges} aria-label={`배지, ${badgeCount}개`}>
          🎖️<span className="hide-sm"> 배지</span>
        </button>
        <button className="icon-btn" onClick={onWrongNote} aria-label={`오답노트, ${wrongCount}문제`}>
          📒<span className="hide-sm"> 오답노트</span>
          {wrongCount > 0 && <span className="badge">{wrongCount}</span>}
        </button>
        <div className="menu-wrap">
          <button className="icon-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="설정">
            ⚙️
          </button>
          {menu && (
            <div className="menu" role="menu">
              <button role="menuitem" onClick={onToggleSound}>
                {soundOn ? '🔊 효과음 켜짐' : '🔇 효과음 꺼짐'}
              </button>
              <button role="menuitem" onClick={onToggleText}>
                {bigText ? '가- 보통 글씨로' : '가+ 큰 글씨로'}
              </button>
              <button
                role="menuitem"
                onClick={() => {
                  setMenu(false)
                  onLogout()
                }}
              >
                🚪 로그아웃
              </button>
            </div>
          )}
        </div>
      </div>
      {SERVER_MODE && sync !== 'saved' && <div className={'sync ' + sync}>{SYNC_LABEL[sync]}</div>}
    </header>
  )
}
