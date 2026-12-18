export default function Header({ student, wrongCount, bigText, onToggleText, soundOn, onToggleSound, onHome, onWrongNote, onLogout }) {
  return (
    <header className="header">
      <button className="brand" onClick={onHome} aria-label="지도로 가기">
        🏝️ <span className="brand-text">문법 어드벤처</span>
      </button>
      <div className="header-right">
        <span className="who">
          {student.classId} {student.name}
        </span>
        <span className="points" title="포인트">
          ⭐ {student.points.toLocaleString()}
        </span>
        <button className="icon-btn" onClick={onWrongNote} aria-label={`오답노트, ${wrongCount}문제`}>
          📒<span className="hide-sm"> 오답노트</span>
          {wrongCount > 0 && <span className="badge">{wrongCount}</span>}
        </button>
        <button className="icon-btn" onClick={onToggleSound} aria-pressed={soundOn} aria-label="효과음">
          {soundOn ? '🔊' : '🔇'}
        </button>
        <button className="icon-btn" onClick={onToggleText} aria-pressed={bigText} aria-label="큰 글씨">
          {bigText ? '가-' : '가+'}
        </button>
        <button className="icon-btn" onClick={onLogout} aria-label="로그아웃">
          🚪
        </button>
      </div>
    </header>
  )
}
