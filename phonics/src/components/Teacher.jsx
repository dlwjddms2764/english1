import { useEffect, useState } from 'react'
import { order, planets, zones } from '../planets.js'
import { empty, strengths } from '../progress.js'
import { daysAgo } from '../dates.js'
import { addClass, addStudents, className, clearRecord, listClasses, listStudents, PRACTICE, removeClass, removeStudent, resetPractice } from '../server.js'
import { Summary } from './Report.jsx'

const label = (id) => planets[id].show[1]
const ago = (last) => { if (!last) return '아직 안 함'; const n = daysAgo(last); return n <= 0 ? '오늘' : n === 1 ? '어제' : `${n}일 전` }
const where = (p) => { const z = zones.findIndex((_, i) => !p.cleared.includes(i) && i >= (p.start || 0)); return z < 0 ? '모두 통과' : `${zones[z].name} 탐험 중` }

// 지우기 전에 한 번 더 묻는다
function Remove({ children, ask, onYes }) {
  const [open, setOpen] = useState(false)
  if (!open) return <button className="soft" onClick={() => setOpen(true)}>{children}</button>
  return (
    <div className="ask" role="alertdialog" aria-label={ask}><p>{ask} 되돌릴 수 없어요.</p>
      <button className="danger" onClick={() => { setOpen(false); onYes() }}>네, 지울게요</button><button className="soft" onClick={() => setOpen(false)}>아니요</button></div>
  )
}

const SORTS = [['이름순', (a, b) => a.nick.localeCompare(b.nick, 'ko')], ['오래 안 한 순', (a, b) => (a.last || '').localeCompare(b.last || '')], ['진도 느린 순', (a, b) => a.p.done.length - b.p.done.length]]

export default function Teacher({ onBack }) {
  const [classes, setClasses] = useState(null)
  const [room, setRoom] = useState(null) // 보고 있는 반의 id
  const [kids, setKids] = useState([])
  const [who, setWho] = useState(null) // 보고 있는 학생의 이름이나 별명
  const [sort, setSort] = useState(0)
  const [adding, setAdding] = useState(null) // 'class' | 'kids'
  const [text, setText] = useState('')
  const [grade, setGrade] = useState(null) // 새로 만들 반의 학년
  const [note, setNote] = useState('')

  const refresh = async (id = room) => {
    const cs = await listClasses(), at = cs.some((c) => c.id === id) ? id : cs[0]?.id ?? null
    const ks = at ? await listStudents(at) : []
    setClasses(cs); setRoom(at); setKids(ks.map((s) => ({ ...s, p: { ...empty(), ...s.p }, begun: Boolean(s.p) })))
  }
  useEffect(() => { refresh() }, [])
  const pick = (id) => { setAdding(null); setNote(''); refresh(id) }
  const see = (nick) => { setWho(nick); setNote(''); window.scrollTo(0, 0) }
  const act = (work, message) => async () => { await work(); setWho(null); setNote(message); refresh() }

  const makeClass = async (e) => {
    e.preventDefault()
    const n = Number(text)
    if (!grade) return setNote('학년을 눌러 주세요.')
    if (!Number.isInteger(n) || n < 1 || n > 30) return setNote('반 번호를 숫자로 써 주세요.')
    if (classes.some((c) => c.grade === grade && c.room === n)) return setNote(`${grade}학년 ${n}반은 이미 있어요.`)
    const id = await addClass(grade, n)
    setText(''); setAdding(null); setNote(`${grade}학년 ${n}반을 만들었어요. 이제 학생이 이 반을 골라 입장할 수 있어요.`); refresh(id)
  }
  const makeKids = async (e) => {
    e.preventDefault()
    const names = text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
    if (!names.length) return setNote('이름이나 별명을 써 주세요.')
    if (names.some((n) => n.length > 12)) return setNote('이름이나 별명은 12글자까지 쓸 수 있어요.')
    const fresh = await addStudents(room, names)
    setText(''); setAdding(null); setNote(`${fresh.length}명을 넣었어요.${fresh.length < names.length ? ` 이미 있거나 두 번 쓴 이름 ${names.length - fresh.length}개는 넣지 않았어요.` : ''}`); refresh()
  }

  if (!classes) return <main className="review teacher" />
  const current = classes.find((c) => c.id === room), title = current && className(current)
  const kid = who && kids.find((k) => k.nick === who)

  if (kid) return (
    <main className="report teacher">
      <button className="soft" onClick={() => see(null)}>{title} 목록</button>
      <h1>{kid.nick}</h1>
      <p>{where(kid.p)} · 마지막 학습: {ago(kid.last)}</p>
      {kid.begun ? <Summary p={kid.p} /> : <p>아직 입장하지 않았어요.</p>}
      <h2>기록 관리</h2>
      {kid.begun && <Remove ask={`${kid.nick}의 학습 기록을 모두 지울까요? 명단에는 남아요.`} onYes={act(() => clearRecord(room, kid.nick), `${kid.nick}의 학습 기록을 지웠어요.`)}>학습 기록만 지우기</Remove>}
      <Remove ask={`${kid.nick}의 이름과 학습 기록을 모두 지울까요?`} onYes={act(() => removeStudent(room, kid.nick), `${kid.nick}의 이름과 기록을 지웠어요.`)}>이름과 기록 모두 지우기</Remove>
      <p className="hint">보호자가 동의를 취소하면 ‘이름과 기록 모두 지우기’를 눌러 주세요.</p>
    </main>
  )

  const begun = kids.filter((k) => k.begun)
  const week = begun.filter((k) => k.last && daysAgo(k.last) < 7).length
  const hard = order.map((id) => ({ id, names: begun.filter((k) => strengths(k.p.stats).more.includes(id)).map((k) => k.nick) })).filter((h) => h.names.length).sort((a, b) => b.names.length - a.names.length).slice(0, 6)
  return (
    <main className="report teacher">
      <button className="soft" onClick={onBack}>처음 화면으로</button>
      <h1>교사 화면</h1>
      {PRACTICE && <p className="practice"><b>연습용 화면이에요.</b> 가짜 학생의 가짜 기록이고, 이 기기에만 저장돼요. 마음껏 만들고 지워 보세요. 실제 학생의 이름이나 별명은 아직 넣지 마세요.</p>}
      <div className="chips rooms" role="group" aria-label="반 고르기">
        {classes.map((c) => <button key={c.id} aria-pressed={c.id === room} onClick={() => pick(c.id)}>{className(c)}</button>)}
        <button className="plus" aria-expanded={adding === 'class'} onClick={() => { setText(''); setNote(''); setAdding(adding === 'class' ? null : 'class') }}>+ 반 만들기</button>
      </div>
      {adding === 'class' && <form onSubmit={makeClass}><p id="grades">학년</p><div className="chips rooms" role="group" aria-labelledby="grades">{[1, 2, 3, 4, 5, 6].map((g) => <button type="button" key={g} aria-pressed={g === grade} onClick={() => setGrade(g)}>{g}</button>)}</div><label htmlFor="cname">반 번호 (숫자)</label><input id="cname" value={text} maxLength={2} inputMode="numeric" autoComplete="off" onChange={(e) => setText(e.target.value)} /><button className="next">반 만들기</button></form>}
      <p className="note" role="status">{note}</p>
      {!current ? <p>반을 만들면 여기에 학생 기록이 나와요.</p> : <>
        <dl>
          <div><dt>학생</dt><dd>{kids.length}<small>명</small></dd></div>
          <div><dt>최근 7일 학습</dt><dd>{week}<small>명</small></dd></div>
          <div><dt>평균 카드</dt><dd>{begun.length ? Math.round(begun.reduce((t, k) => t + k.p.done.length, 0) / begun.length) : 0}<small>/{order.length}장</small></dd></div>
        </dl>
        <h2>반에서 자주 틀리는 소리</h2>
        {hard.length ? <><p className="hint">소리마다 최근 답 6개 중 정답이 80%보다 적은 학생이에요.</p>
          <ul className="hard">{hard.map((h) => <li key={h.id}><b lang="en">{label(h.id)}</b><span><strong>{h.names.length}명</strong> {h.names.join(', ')}</span><i style={{ width: `${(h.names.length / begun.length) * 100}%` }} /></li>)}</ul></> : <p>아직 모인 기록이 없어요.</p>}
        <h2>학생별 기록</h2>
        {kids.length > 1 && <div className="sorts" role="group" aria-label="순서">{SORTS.map(([name], i) => <button key={name} className="soft" aria-pressed={sort === i} onClick={() => setSort(i)}>{name}</button>)}</div>}
        {!kids.length && <p>아직 학생이 없어요. 학생이 입장하면 여기에 나와요.</p>}
        <div className="kids">{[...kids].sort(SORTS[sort][1]).map((k) => {
          const { more } = strengths(k.p.stats), late = k.last && daysAgo(k.last) >= 7
          return (
            <button key={k.nick} className="kid" onClick={() => see(k.nick)}>
              <b>{k.nick}</b><span className={late ? 'late' : ''}>{ago(k.last)}</span>
              <span className="bar" role="img" aria-label={`글자 카드 ${k.p.done.length}장`}><i style={{ width: `${(k.p.done.length / order.length) * 100}%` }} /></span>
              <small>{k.begun ? `카드 ${k.p.done.length}장 · ${where(k.p)}` : '아직 입장하지 않았어요'}</small>
              {more.length > 0 && <small>연습할 소리: <em lang="en">{more.map(label).join('  ')}</em></small>}
            </button>
          )
        })}</div>
        {adding === 'kids' ? <form onSubmit={makeKids}>
          <label htmlFor="knames">한 줄에 이름이나 별명을 하나씩 써 주세요.</label>
          <textarea id="knames" rows="5" value={text} onChange={(e) => setText(e.target.value)} />
          <p className="hint">보호자가 동의한 학생만 넣어 주세요. 미리 넣지 않아도 학생이 직접 입장할 수 있어요.</p>
          <button className="next">학생 넣기</button><button type="button" className="soft" onClick={() => setAdding(null)}>그만두기</button>
        </form> : <button className="next" onClick={() => { setText(''); setNote(''); setAdding('kids') }}>학생 미리 넣기</button>}
        <h2>반 관리</h2>
        <Remove key={room} ask={`${title}과 학생 ${kids.length}명의 기록을 모두 지울까요?`} onYes={act(() => removeClass(room), `${title}을 지웠어요.`)}>{title} 지우기</Remove>
        <p className="hint">동의서를 내지 않은 학생이 목록에 있으면, 그 학생을 눌러 이름과 기록을 지워 주세요.</p>
        <p className="hint">학년이 끝나면 반을 지워 주세요. 학생 기록도 함께 지워져요.</p>
      </>}
      {PRACTICE && <button className="link" onClick={act(resetPractice, '가짜 학생을 처음 상태로 되돌렸어요.')}>가짜 학생 처음으로 되돌리기</button>}
    </main>
  )
}
