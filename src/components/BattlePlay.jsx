// 퀴즈 대결: 학생 화면 (문제는 교실 TV에, 학생은 답 버튼만)
import { useEffect, useRef, useState } from 'react'
import { battleJoin, battleAnswer } from '../lib/api.js'
import { battleBonus, TEAMS, teamLabel } from '../lib/battle.js'
import { play } from '../lib/sound.js'
import { read, write } from '../lib/storage.js'
import { usePoll, useCountdown, Podium, TeamPodium, TeamBoard, TILE_MARK } from './BattleHost.jsx'
import RichText from './RichText.jsx'
import Mascot from './Mascot.jsx'

function JoinForm({ student, onJoined, onBack }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const join = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await battleJoin(code, { id: student.classId, name: student.className }, student.name)
      play('tap')
      onJoined({ code, playerId: res.player_id, name: res.name })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="card battle-join" onSubmit={join}>
      <Mascot mood="happy" message="선생님 화면에 나온 숫자 4개를 입력해!" size={90} />
      <h2>⚔️ 퀴즈 대결 참가</h2>
      <label className="label" htmlFor="battle-code">
        입장 코드
      </label>
      <input
        id="battle-code"
        className="code-input"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        placeholder="0000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
        autoFocus
      />
      {error && <p className="error-text">{error}</p>}
      <button className="btn primary big" disabled={code.length !== 4 || busy}>
        {busy ? '들어가는 중…' : '참가하기'}
      </button>
      <button type="button" className="btn ghost" onClick={onBack}>
        지도로 돌아가기
      </button>
    </form>
  )
}

function Play({ join, student, onFinish, onBack }) {
  const { state: s, error } = usePoll(join.code, join.playerId, 1000)
  const left = useCountdown(s)
  const [picked, setPicked] = useState({}) // 문제 번호 → 고른 답 (서버가 확인해 주기 전 표시용)
  const lastShown = useRef('')
  const finished = useRef(false)

  const me = s?.me
  const teamMode = s?.teams > 0 && me?.team != null
  const team = teamMode ? TEAMS[me.team] : null
  // 팀전이면 등수는 우리 팀의 등수
  const finalRank = teamMode ? me?.team_rank : me?.rank
  const myChoice = s ? (me?.choice ?? picked[s.current] ?? null) : null

  const answer = async (i) => {
    if (myChoice != null || s.state !== 'question' || left <= 0) return
    play('tap')
    setPicked((p) => ({ ...p, [s.current]: i }))
    try {
      await battleAnswer(join.code, join.playerId, s.current, i)
    } catch {
      setPicked((p) => ({ ...p, [s.current]: undefined }))
    }
  }

  // 정답 공개 때 소리
  useEffect(() => {
    if (!s || s.state !== 'reveal') return
    const key = `${s.current}`
    if (lastShown.current === key) return
    lastShown.current = key
    play(myChoice === s.reveal.answer ? 'correct' : 'wrong')
  }, [s])

  // 대결이 끝나면 보너스를 한 번만 받기
  useEffect(() => {
    if (s?.state !== 'end' || !me || finished.current) return
    finished.current = true
    play('clear')
    onFinish(`${join.code}@${join.at}`, finalRank, me.correct, teamMode)
  }, [s])

  if (!s)
    return (
      <div className="card center">
        <p>{error || '연결하는 중…'}</p>
        <button className="btn ghost" onClick={onBack}>
          나가기
        </button>
      </div>
    )

  const n = s.question?.choices.length || 4
  return (
    <div className="battle-play" style={team ? { '--team': team.color } : undefined}>
      <div className="bp-top">
        <span>
          ⚔️ {join.name}
          {team && <span className="bp-team">{teamLabel(me.team, s.team_names)}</span>}
        </span>
        {s.state !== 'lobby' && s.state !== 'end' && (
          <span>
            {s.current + 1} / {s.total}
          </span>
        )}
        {me && s.state !== 'lobby' && (
          <span className="bp-score">
            {me.score.toLocaleString()}점 · {teamMode ? `팀 ${me.team_rank}등` : `${me.rank}등`}
          </span>
        )}
      </div>
      {error && <p className="bh-warn">{error}</p>}

      {s.state === 'lobby' && (
        <div className="card center bp-wait">
          <Mascot mood="cheer" message="입장 완료! 선생님이 시작할 때까지 기다려." size={100} />
          {team && (
            <p className="bp-myteam">
              <span>
                너는 <strong>{teamLabel(me.team, s.team_names)}</strong>!
              </span>
              <small>팀 점수는 팀원 점수의 평균이에요. 모두 힘을 모아요!</small>
            </p>
          )}
          <p className="big-msg">참가자 {s.players}명</p>
          <p className="muted">문제는 교실 화면에 나와요. 내 화면에서는 답 번호만 눌러요.</p>
        </div>
      )}

      {s.state === 'question' && (
        <>
          <p className="bp-timer" role="timer">
            ⏱ {Math.ceil(left / 1000)}초
          </p>
          {myChoice == null ? (
            <div className={'tiles play n' + n}>
              {Array.from({ length: n }, (_, i) => (
                <button key={i} className={`tile t${i}`} disabled={left <= 0} onClick={() => answer(i)} aria-label={`${i + 1}번`}>
                  <span className="tile-mark">{TILE_MARK[i]}</span>
                  {s.question && (
                    <span className="tile-text en small">
                      <RichText text={s.question.choices[i]} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="card center bp-wait">
              <p className={`bp-picked t${myChoice}`}>{TILE_MARK[myChoice]}</p>
              <p className="big-msg">제출 완료!</p>
              <p className="muted">
                다른 친구들을 기다리는 중… ({s.answered}/{s.players})
              </p>
            </div>
          )}
        </>
      )}

      {s.state === 'reveal' && (
        <div className={'card center bp-result ' + (myChoice === s.reveal.answer ? 'ok' : 'no')}>
          {myChoice == null ? (
            <Mascot mood="sad" message="앗, 시간이 다 됐어! 다음 문제는 꼭 눌러 보자." size={90} />
          ) : myChoice === s.reveal.answer ? (
            <Mascot mood="cheer" message={`정답! +${me?.points ?? 0}점`} size={90} />
          ) : (
            <Mascot mood="sad" message={`아쉬워! 정답은 ${TILE_MARK[s.reveal.answer]}번이야.`} size={90} />
          )}
          <p className="big-msg">
            지금 {me?.rank}등 · {me?.score.toLocaleString()}점
          </p>
          {teamMode && <TeamBoard teamScores={s.team_scores} names={s.team_names} mine={me.team} />}
          <p className="muted">선생님이 다음 문제를 열 때까지 기다려요.</p>
        </div>
      )}

      {s.state === 'end' && (
        <div className="card center bp-end">
          <h2>🏁 대결 끝!</h2>
          {me ? (
            <>
              {teamMode ? (
                <p className="big-msg">
                  {finalRank <= 3 ? ['🥇', '🥈', '🥉'][finalRank - 1] : '🎉'} {teamLabel(me.team, s.team_names)} {finalRank}등!
                  <br />
                  <small>
                    내 점수 {me.score.toLocaleString()}점 (개인 {me.rank}등)
                  </small>
                </p>
              ) : (
                <p className="big-msg">
                  {me.rank <= 3 ? ['🥇', '🥈', '🥉'][me.rank - 1] : '🎉'} {me.rank}등 · {me.score.toLocaleString()}점
                </p>
              )}
              <p>
                {s.total}문제 중 {me.correct}문제 정답
              </p>
              <p className="bonus">⭐ 모험 포인트 +{battleBonus(finalRank, me.correct)} (반 랭킹에 반영)</p>
            </>
          ) : null}
          {s.teams > 0 ? (
            <TeamPodium teamScores={s.team_scores} names={s.team_names} leaders={s.leaders || []} mine={me?.team} me={me?.name} />
          ) : (
            <Podium leaders={s.leaders || []} me={me?.name} />
          )}
          <button className="btn primary big" onClick={onBack}>
            지도로 돌아가기
          </button>
        </div>
      )}
      {s.state !== 'end' && (
        <button className="btn ghost bp-leave" onClick={onBack}>
          나가기
        </button>
      )}
    </div>
  )
}

// 같은 기기에서 다시 들어오면 이어서 참가
const JOIN_KEY = 'battle-join'

export default function BattlePlay({ student, onFinish, onBack }) {
  const [join, setJoin] = useState(() => {
    const j = read(JOIN_KEY, null)
    return j && j.student === `${student.classId}/${student.name}` && Date.now() - j.at < 3 * 3600 * 1000 ? j : null
  })
  const joined = (j) => {
    const full = { ...j, student: `${student.classId}/${student.name}`, at: Date.now() }
    write(JOIN_KEY, full)
    setJoin(full)
  }
  const leave = () => {
    write(JOIN_KEY, null)
    onBack()
  }
  if (!join) return <JoinForm student={student} onJoined={joined} onBack={onBack} />
  return <Play join={join} student={student} onFinish={onFinish} onBack={leave} />
}
