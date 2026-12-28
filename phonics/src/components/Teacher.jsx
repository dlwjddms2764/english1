import { useEffect, useState } from 'react'
import { order, planets, zones } from '../planets.js'
import { empty, strengths } from '../progress.js'
import { daysAgo } from '../dates.js'
import { addClass, addStudents, clearRecord, listClasses, listStudents, PRACTICE, removeClass, removeStudent, resetPractice } from '../server.js'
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

const SORTS = [['별명순', (a, b) => a.nick.localeCompare(b.nick, 'ko')], ['오래 안 한 순', (a, b) => (a.last || '').localeCompare(b.last || '')], ['진도 느린 순', (a, b) => a.p.done.length - b.p.done.length]]

export default function Teacher({ onBack }) {
  const [classes, setClasses] = useState(null)
  const [room, setRoom] = useState(null) // 보고 있는 반의 id
  const [kids, setKids] = useState([])
  const [who, setWho] = useState(null) // 보고 있는 학생의 별명
  const [sort, setSort] = useState(0)
  const [adding, setAdding] = useState(null) // 'class' | 'kids'
  const [text, setText] = useState('')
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
    const name = text.trim()
    if (!name) return setNote('반 이름을 써 주세요.')
    if (classes.some((c) => c.name === name)) return setNote('같은 이름의 반이 이미 있어요.')
    const id = await addClass(name)
    setText(''); setAdding('kids'); setNote(`${name}을 만들었어요. 이제 별명을 넣어 주세요.`); refresh(id)
  }
  const makeKids = async (e) => {
    e.preventDefault()
    const names = text.split(/[\n,]/).map((s) => s.trim()).filter(Boolean)
    if (!names.length) return setNote('별명을 써 주세요.')
    if (names.some((n) => n.length > 12)) return setNote('별명은 12글자까지 쓸 수 있어요.')
    const fresh = await addStudents(room, names)
    setText(''); setAdding(null); setNote(`${fresh.length}명을 넣었어요.${fresh.length < names.length ? ` 이미 있거나 두 번 쓴 별명 ${names.length - fresh.length}개는 넣지 않았어요.` : ''}`); refresh()
  }

  if (!classes) return <main className="review teacher" />
  const current = classes.find((c) => c.id === room)
  const kid = who && kids.find((k) => k.nick === who)

  if (kid) return (
    <main className="report teacher">
      <button className="soft" onClick={() => see(null)}>{current.name} 목록</button>
      <h1>{kid.nick}</h1>
      <p>{where(kid.p)} · 마지막 학습: {ago(kid.last)}</p>
      {kid.begun ? <Summary p={kid.p} /> : <p>아직 입장하지 않았어요.</p>}
      <h2>기록 관리</h2>
      {kid.begun && <Remove ask={`${kid.nick}의 학습 기록을 모두 지울까요? 별명은 남아요.`} onYes={act(() => clearRecord(room, kid.nick), `${kid.nick}의 학습 기록을 지웠어요.`)}>학습 기록만 지우기</Remove>}
      <Remove ask={`${kid.nick}의 별명과 학습 기록을 모두 지울까요?`} onYes={act(() => removeStudent(room, kid.nick), `${kid.nick}의 별명과 기록을 지웠어요.`)}>별명과 기록 모두 지우기</Remove>
      <p className="hint">보호자가 동의를 취소하면 ‘별명과 기록 모두 지우기’를 눌러 주세요.</p>
    </main>
  )

  const begun = kids.filter((k) => k.begun)
  const week = begun.filter((k) => k.last && daysAgo(k.last) < 7).length
  const hard = order.map((id) => ({ id, names: begun.filter((k) => strengths(k.p.stats).more.includes(id)).map((k) => k.nick) })).filter((h) => h.names.length).sort((a, b) => b.names.length - a.names.length).slice(0, 6)
  return (
    <main className="report teacher">
      <button className="soft" onClick={onBack}>처음 화면으로</button>
      <h1>교사 화면</h1>
      {PRACTICE && <p className="practice"><b>연습용 화면이에요.</b> 가짜 학생의 가짜 기록이고, 이 기기에만 저장돼요. 마음껏 만들고 지워 보세요. 실제 학생의 별명은 아직 넣지 마세요.</p>}
      <div className="chips rooms" role="group" aria-label="반 고르기">
        {classes.map((c) => <button key={c.id} aria-pressed={c.id === room} onClick={() => pick(c.id)}>{c.name}</button>)}
        <button className="plus" aria-expanded={adding === 'class'} onClick={() => { setText(''); setNote(''); setAdding(adding === 'class' ? null : 'class') }}>+ 반 만들기</button>
      </div>
      {adding === 'class' && <form onSubmit={makeClass}><label htmlFor="cname">새 반 이름 (예: 3학년 2반)</label><input id="cname" value={text} maxLength={16} autoComplete="off" onChange={(e) => setText(e.target.value)} /><button className="next">반 만들기</button></form>}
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
        {!kids.length && <p>아직 학생이 없어요. 아래에서 별명을 넣어 주세요.</p>}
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
          <label htmlFor="knames">한 줄에 별명 하나씩 써 주세요.</label>
          <textarea id="knames" rows="5" value={text} onChange={(e) => setText(e.target.value)} />
          <p className="hint">보호자가 동의한 학생만 넣어 주세요. 여기에 없는 학생은 별명 없이 할 수 있고, 기록은 학생 기기에만 남아요.</p>
          <button className="next">학생 넣기</button><button type="button" className="soft" onClick={() => setAdding(null)}>그만두기</button>
        </form> : <button className="next" onClick={() => { setText(''); setNote(''); setAdding('kids') }}>학생 별명 넣기</button>}
        <h2>반 관리</h2>
        <Remove key={room} ask={`${current.name}과 학생 ${kids.length}명의 기록을 모두 지울까요?`} onYes={act(() => removeClass(room), `${current.name}을 지웠어요.`)}>{current.name} 지우기</Remove>
        <p className="hint">학년이 끝나면 반을 지워 주세요. 학생 기록도 함께 지워져요.</p>
      </>}
      {PRACTICE && <button className="link" onClick={act(resetPractice, '가짜 학생을 처음 상태로 되돌렸어요.')}>가짜 학생 처음으로 되돌리기</button>}
    </main>
  )
}
