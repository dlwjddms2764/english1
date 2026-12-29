import { useEffect, useState } from 'react'
import { store } from '../audio.js'
import { className, findStudent, joinStudent, listClasses, PRACTICE, tidy } from '../server.js'
import { FriendPic } from './Pictures.jsx'

// 학생 입장: 학년과 반을 고르고 이름이나 별명을 쓴다
export default function Enter({ message, onStudent, onGuest, links }) {
  const [classes, setClasses] = useState(null)
  const [grade, setGrade] = useState(null)
  const [classId, setClassId] = useState(null)
  const [nick, setNick] = useState('')
  const [step, setStep] = useState(null) // null(쓰는 중) | { known: 학생 기록 } | { fresh: 처음 온 이름 }
  const [note, setNote] = useState(message || '')
  useEffect(() => { listClasses().then((cs) => {
    setClasses(cs)
    const last = cs.find((c) => c.id === store.read('phonics-class')) // 이 기기에서 지난번에 고른 반
    if (last) { setGrade(last.grade); setClassId(last.id) }
  }) }, [])
  const room = classes?.find((c) => c.id === classId)
  const grades = [...new Set(classes?.map((c) => c.grade))]

  const look = async (e) => {
    e.preventDefault()
    if (!grade) return setNote('먼저 학년을 눌러 주세요.')
    if (!room) return setNote('우리 반을 눌러 주세요.')
    if (!tidy(nick)) return setNote('이름이나 별명을 써 주세요.')
    const s = await findStudent(room.id, nick)
    setNote(''); setStep(s ? { known: s } : { fresh: tidy(nick) }); window.scrollTo(0, 0)
  }
  const go = (s) => { store.write('phonics-class', room.id); onStudent({ classId: room.id, className: className(room), nick: s.nick }, s.p) }
  const again = (words) => <button className="soft" onClick={() => { setStep(null); setNick('') }}>{words}</button>

  if (step?.known) return (
    <main className="finish">
      <FriendPic className="big" wear={step.known.p?.wear || {}} happy />
      <h1>{className(room)} ‘{step.known.nick}’ 대원이 맞나요?</h1>
      <p>{step.known.p ? `글자 카드 ${step.known.p.done.length}장, 출석 도장 ${step.known.p.stamps.length}개를 모았어요.` : '오늘 처음 탐험을 시작해요!'}</p>
      <button className="next" onClick={() => go(step.known)}>네, 맞아요</button>
      {again('아니요, 다시 쓸래요')}
      <p className="hint">같은 이름을 다른 친구가 쓰고 있으면, 뒤에 숫자를 붙이거나 별명을 써 주세요.</p>
    </main>
  )
  if (step?.fresh) return (
    <main className="finish">
      <FriendPic className="big" wear={{}} happy />
      <h1>{className(room)} ‘{step.fresh}’, 처음 왔군요!</h1>
      <p>전에 온 적이 있으면 이름을 다시 확인해 주세요.</p>
      {again('이름 다시 쓰기')}
      <div className="agree">
        <p>보호자 동의서를 선생님께 냈나요?</p>
        <button className="next" onClick={async () => go(await joinStudent(room.id, step.fresh))}>네, 냈어요</button>
        <button className="soft" onClick={onGuest}>아직 안 냈어요</button>
        <p className="hint">아직 안 냈어도 할 수 있어요. 기록은 이 기기에만 남아요.</p>
      </div>
    </main>
  )
  return (
    <main className="home enter">
      <h1>파닉스 우주 탐험대 입장</h1>
      {classes?.length === 0 ? <p>아직 만든 반이 없어요. 교사 화면에서 반을 만들어 주세요.</p> : <form onSubmit={look}>
        <h2 id="grade">몇 학년이에요?</h2>
        <div className="chips" role="group" aria-labelledby="grade">{grades.map((g) => <button type="button" key={g} aria-pressed={g === grade} onClick={() => { if (g !== grade) setClassId(null); setGrade(g); setNote('') }}>{g}학년</button>)}</div>
        {grade && <><h2 id="room">몇 반이에요?</h2>
          <div className="chips" role="group" aria-labelledby="room">{classes.filter((c) => c.grade === grade).map((c) => <button type="button" key={c.id} aria-pressed={c.id === classId} onClick={() => { setClassId(c.id); setNote('') }}>{c.room}반</button>)}</div></>}
        <h2><label htmlFor="nick">이름이나 별명을 써요</label></h2>
        <input id="nick" value={nick} onChange={(e) => { setNick(e.target.value); setNote('') }} maxLength={12} autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="go" />
        <p className="hint">다음에도 똑같이 써야 기록이 이어져요.</p>
        <p className="note" role="status">{note}</p>
        <button className="next">입장하기</button>
      </form>}
      <button className="soft" onClick={onGuest}>이름 없이 하기</button>
      <p className="hint">이름 없이 하면 기록이 이 기기에만 남아요.</p>
      {PRACTICE && <p className="practice"><b>연습용 화면이에요.</b> 가짜 학생만 들어 있어요. 3학년 1반의 토끼나 4학년 2반의 로켓으로 들어가 보세요. 실제 학생의 이름이나 별명은 아직 넣지 마세요.</p>}
      {links}
    </main>
  )
}
