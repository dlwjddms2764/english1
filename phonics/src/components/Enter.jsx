import { useEffect, useState } from 'react'
import { store } from '../audio.js'
import { findStudent, listClasses, PRACTICE } from '../server.js'
import { FriendPic } from './Pictures.jsx'

// 학생 입장: 반을 고르고 별명을 쓴다. 선생님이 등록한 별명만 들어갈 수 있다.
export default function Enter({ message, onStudent, onGuest, links }) {
  const [classes, setClasses] = useState(null)
  const [classId, setClassId] = useState(store.read('phonics-class'))
  const [nick, setNick] = useState('')
  const [found, setFound] = useState(null)
  const [note, setNote] = useState(message || '')
  useEffect(() => { listClasses().then(setClasses) }, [])
  const room = classes?.find((c) => c.id === classId)

  const look = async (e) => {
    e.preventDefault()
    if (!room) return setNote('먼저 우리 반을 눌러 주세요.')
    if (!nick.trim()) return setNote('별명을 써 주세요.')
    const s = await findStudent(room.id, nick)
    if (s) { setNote(''); setFound(s) } else setNote(`${room.name}에 ‘${nick.trim()}’ 별명이 없어요. 반과 별명을 다시 확인하거나 선생님께 물어보세요.`)
  }

  if (found) return (
    <main className="finish">
      <FriendPic className="big" wear={found.p?.wear || {}} happy />
      <h1>{room.name} ‘{found.nick}’ 대원이 맞나요?</h1>
      <p>{found.p ? `글자 카드 ${found.p.done.length}장, 출석 도장 ${found.p.stamps.length}개를 모았어요.` : '오늘 처음 탐험을 시작해요!'}</p>
      <button className="next" onClick={() => { store.write('phonics-class', room.id); onStudent({ classId: room.id, className: room.name, nick: found.nick }, found.p) }}>네, 맞아요</button>
      <button className="soft" onClick={() => { setFound(null); setNick('') }}>아니요, 다시 쓸래요</button>
    </main>
  )
  return (
    <main className="home enter">
      <h1>파닉스 우주 탐험대 입장</h1>
      {classes?.length === 0 ? <p>아직 만든 반이 없어요. 교사 화면에서 반을 만들어 주세요.</p> : <form onSubmit={look}>
        <h2 id="room">우리 반을 눌러요</h2>
        <div className="chips" role="group" aria-labelledby="room">{classes?.map((c) => <button type="button" key={c.id} aria-pressed={c.id === classId} onClick={() => { setClassId(c.id); setNote('') }}>{c.name}</button>)}</div>
        <h2><label htmlFor="nick">별명을 써요</label></h2>
        <p className="hint">이름 대신 선생님과 정한 별명을 써 주세요.</p>
        <input id="nick" value={nick} onChange={(e) => { setNick(e.target.value); setNote('') }} maxLength={12} autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="go" />
        <p className="note" role="status">{note}</p>
        <button className="next">입장하기</button>
      </form>}
      <button className="soft" onClick={onGuest}>별명 없이 하기</button>
      <p className="hint">별명 없이 하면 기록이 이 기기에만 남아요.</p>
      {PRACTICE && <p className="practice"><b>연습용 화면이에요.</b> 가짜 학생만 들어 있어요. 3학년 1반의 토끼나 번개, 4학년 2반의 로켓으로 들어가 보세요. 실제 학생의 별명은 아직 넣지 마세요.</p>}
      {links}
    </main>
  )
}
