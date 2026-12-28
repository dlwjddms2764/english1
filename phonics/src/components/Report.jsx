import { order, planets, zones } from '../planets.js'
import { dayKey, isOpen, strengths } from '../progress.js'

// 결과표의 내용. 교사 화면에서도 쓰며, 그때는 onPlanet이 없다.
export function Summary({ p, onPlanet }) {
  const today = new Date()
  const y = today.getFullYear(), m = today.getMonth()
  const blanks = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate()
  const month = p.stamps.filter((s) => s.startsWith(dayKey(today).slice(0, 7))).length
  const { good, more } = strengths(p.stats)
  const Letters = ({ ids }) => (
    <div className="chips">{ids.map((id) => (onPlanet
      ? <button key={id} lang="en" disabled={!isOpen(p, zones.findIndex((z) => z.ids.includes(id)))} onClick={() => onPlanet(id)} aria-label={`${id} 행성으로 가기`}>{planets[id].show[1]}</button>
      : <span key={id} lang="en">{planets[id].show[1]}</span>))}</div>
  )
  return (
    <>
      <dl>
        <div><dt>글자 카드</dt><dd>{p.done.length}<small>/{order.length}장</small></dd></div>
        <div><dt>통과한 구역</dt><dd>{p.cleared.length}<small>/{zones.length}개</small></dd></div>
        <div><dt>출석 도장</dt><dd>{p.stamps.length}<small>개</small></dd></div>
      </dl>
      <h2>더 연습할 소리</h2>
      {more.length ? <>{onPlanet && <p>누르면 그 행성으로 가요.</p>}<Letters ids={more} /></> : <p>{!good.length ? '문제를 풀면 여기에 나와요.' : onPlanet ? '지금은 없어요. 아주 잘하고 있어요!' : '지금은 없어요.'}</p>}
      <h2>잘하는 소리</h2>
      {good.length ? <Letters ids={good} /> : <p>문제를 풀면 여기에 나와요.</p>}
      <h2>{m + 1}월 출석 도장</h2>
      <p>{onPlanet && '행성을 하나 마치거나, 구역 퀴즈나 별똥별 게임을 끝까지 하면 도장을 받아요. '}이번 달에 {month}개 받았어요.</p>
      <div className="calendar" role="img" aria-label={`${m + 1}월 출석 ${month}일`}>
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => <b key={d}>{d}</b>)}
        {[...Array(blanks)].map((_, i) => <i key={i} />)}
        {[...Array(days)].map((_, i) => {
          const key = dayKey(new Date(y, m, i + 1))
          return <span key={key} className={`${p.stamps.includes(key) ? 'stamp' : ''} ${key === dayKey(today) ? 'today' : ''}`}>{i + 1}</span>
        })}
      </div>
    </>
  )
}

// 학생용 결과표: 학생과 보호자가 이 기기에서 본다
export default function Report({ progress, onBack, onPlanet }) {
  return (
    <main className="report">
      <button className="soft" onClick={onBack}>은하 지도</button>
      <h1>나의 결과표</h1>
      <Summary p={progress} onPlanet={onPlanet} />
    </main>
  )
}
