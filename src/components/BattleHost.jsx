// 퀴즈 대결: 선생님(교실 TV) 화면
import { useEffect, useRef, useState } from 'react'
import { UNITS } from '../data/units/index.js'
import { battleCreate, battleState, battleControl, SERVER_MODE } from '../lib/api.js'
import { availableQuestions, pickQuestions, BATTLE_BONUS, TEAMS, teamLabel, rankTeams, TEAM_NAME_MAX } from '../lib/battle.js'
import { play } from '../lib/sound.js'
import RichText from './RichText.jsx'
import Mascot from './Mascot.jsx'

export const TILE_MARK = ['①', '②', '③', '④', '⑤']

/* ---------- 남은 시간 (서버가 알려 준 남은 시간으로 매끄럽게 세기) ---------- */
export function useCountdown(state) {
  const deadline = useRef(0)
  const [left, setLeft] = useState(0)
  useEffect(() => {
    if (state?.state !== 'question') return
    deadline.current = Date.now() + state.remaining_ms
    setLeft(state.remaining_ms)
  }, [state?.state, state?.current, state?.remaining_ms])
  useEffect(() => {
    if (state?.state !== 'question') return
    const t = setInterval(() => setLeft(Math.max(0, deadline.current - Date.now())), 100)
    return () => clearInterval(t)
  }, [state?.state, state?.current])
  return state?.state === 'question' ? left : 0
}

/* ---------- 일정 간격으로 대결 상황 물어보기 ---------- */
export function usePoll(code, playerId, interval) {
  const [state, setState] = useState(null)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!code) return
    let alive = true
    let timer
    const loop = async () => {
      try {
        const s = await battleState(code, playerId)
        if (!alive) return
        setState(s)
        setError('')
      } catch (e) {
        if (!alive) return
        setError(e.code === 'no_battle' ? e.message : '연결이 불안정해요. 다시 연결하는 중…')
      }
      timer = setTimeout(loop, interval)
    }
    loop()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [code, playerId, interval, tick])
  return { state, error, refresh: () => setTick((t) => t + 1) }
}

/* ---------- 대결 만들기 ---------- */
function Setup({ classes, defaultClassId, password, onCreated, onClose }) {
  const [classId, setClassId] = useState(defaultClassId ?? 'all')
  const [units, setUnits] = useState([UNITS[0]?.id])
  const [count, setCount] = useState(10)
  const [time, setTime] = useState(20)
  const [teams, setTeams] = useState(0) // 0 = 개인전
  const [teamNames, setTeamNames] = useState(['', '', '', ''])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pool = availableQuestions(units).length

  const toggle = (id) => setUnits((u) => (u.includes(id) ? u.filter((x) => x !== id) : [...u, id].sort((a, b) => a - b)))

  const create = async () => {
    setBusy(true)
    setError('')
    try {
      const qs = pickQuestions(units, count)
      const cls = classes.find((c) => c.id === classId)
      const title = `${units.length === 1 ? `${units[0]}단원` : `${units.join('·')}단원`} ${teams ? '팀' : '퀴즈'} 대결`
      const code = await battleCreate(password, { classId: cls ? cls.id : null, title, questions: qs, timeLimit: time, teams, teamNames: teams ? teamNames.slice(0, teams).map((n) => n.trim()) : null })
      onCreated(code)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <div className="t-card battle-setup">
      <h3>⚔️ 퀴즈 대결 만들기</h3>
      <label className="label" htmlFor="b-class">
        참가하는 반
      </label>
      <select id="b-class" value={classId} onChange={(e) => setClassId(e.target.value === 'all' ? 'all' : classes.find((c) => String(c.id) === e.target.value)?.id)}>
        <option value="all">모든 반 (이름 앞에 반이 붙어요)</option>
        {classes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}만
          </option>
        ))}
      </select>
      <p className="label">대결 방식</p>
      <div className="mode-picks" role="radiogroup" aria-label="대결 방식">
        <button type="button" role="radio" aria-checked={!teams} className={'mode-pick' + (!teams ? ' on' : '')} onClick={() => setTeams(0)}>
          <strong>👤 개인전</strong>
          <small>한 사람 한 사람이 순위를 겨뤄요</small>
        </button>
        <button type="button" role="radio" aria-checked={!!teams} className={'mode-pick' + (teams ? ' on' : '')} onClick={() => setTeams(teams || 2)}>
          <strong>👥 팀전</strong>
          <small>들어온 순서대로 팀이 자동으로 나뉘어요</small>
        </button>
      </div>
      {teams > 0 && (
        <div className="team-count">
          {[2, 3, 4].map((n) => (
            <button key={n} type="button" className={'team-count-btn' + (teams === n ? ' on' : '')} onClick={() => setTeams(n)} aria-pressed={teams === n}>
              {n}팀
              <span className="team-dots">
                {TEAMS.slice(0, n).map((t) => (
                  <span key={t.name}>{t.emoji}</span>
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
      {teams > 0 && (
        <div className="team-names">
          <p className="label">팀 이름 (비워 두면 기본 이름, {TEAM_NAME_MAX}자까지)</p>
          <div className={'team-name-inputs n' + teams}>
            {TEAMS.slice(0, teams).map((t, i) => (
              <label key={t.name} className="team-name-input" style={{ '--team': t.color }}>
                <span aria-hidden="true">{t.emoji}</span>
                <input
                  value={teamNames[i]}
                  maxLength={TEAM_NAME_MAX}
                  placeholder={t.name}
                  aria-label={`${i + 1}번 팀 이름`}
                  onChange={(e) => setTeamNames((ns) => ns.map((n, k) => (k === i ? e.target.value : n)))}
                />
              </label>
            ))}
          </div>
        </div>
      )}
      <p className="label">단원 (여러 개 고를 수 있어요)</p>
      <div className="unit-picks">
        {UNITS.map((u) => (
          <label key={u.id} className={'unit-pick' + (units.includes(u.id) ? ' on' : '')}>
            <input type="checkbox" checked={units.includes(u.id)} onChange={() => toggle(u.id)} />
            {u.emoji} {u.id}단원 {u.title}
          </label>
        ))}
      </div>
      <div className="setup-row">
        <label>
          문제 수{' '}
          <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {[5, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                {n}문제
              </option>
            ))}
          </select>
        </label>
        <label>
          제한 시간{' '}
          <select value={time} onChange={(e) => setTime(Number(e.target.value))}>
            {[10, 15, 20, 30, 45].map((n) => (
              <option key={n} value={n}>
                {n}초
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">
        고른 단원의 객관식 문제 {pool}개 중에서 {Math.min(count, pool)}문제를 무작위로 내요. 빨리 맞힐수록 점수가 높아요(500~1000점).
        <br />
        {teams ? (
          <>
            팀 점수는 팀원 점수의 <strong>평균</strong>이라 인원이 달라도 공평해요. 끝나면 맞힌 문제마다 {BATTLE_BONUS.perCorrect}⭐, 1·2·3등 팀은 팀원 모두{' '}
            {BATTLE_BONUS.rank.join('·')}⭐을 더 받아요.
          </>
        ) : (
          <>
            끝나면 맞힌 문제마다 {BATTLE_BONUS.perCorrect}⭐, 1·2·3등은 {BATTLE_BONUS.rank.join('·')}⭐을 더 받아 반별 랭킹에 반영돼요.
          </>
        )}
      </p>
      {!SERVER_MODE && <p className="note">체험 모드: 같은 브라우저의 다른 탭에서 학생 화면을 열어 참가해 볼 수 있어요.</p>}
      {error && <p className="error-text">{error}</p>}
      <div className="setup-row">
        <button className="btn" onClick={onClose}>
          취소
        </button>
        <button className="btn primary" disabled={!units.length || !pool || busy} onClick={create}>
          {busy ? '만드는 중…' : '대결 방 만들기'}
        </button>
      </div>
    </div>
  )
}

/* ---------- 교실 TV 화면 ---------- */
function Stage({ code, password, onClose }) {
  const { state: s, error } = usePoll(code, null, 700)
  const left = useCountdown(s)
  const [busy, setBusy] = useState(false)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const advanced = useRef('')

  const control = async (action) => {
    setBusy(true)
    try {
      await battleControl(password, code, action)
    } catch {
      // 다음 확인 때 다시 시도
    }
    setBusy(false)
  }

  // 시간이 다 되거나 모두 답하면 자동으로 정답 공개
  useEffect(() => {
    if (s?.state !== 'question') return
    const key = `${code}-${s.current}`
    const allDone = s.players > 0 && s.answered >= s.players
    if ((left <= 0 && s.remaining_ms <= 0) || allDone) {
      if (advanced.current === key) return
      advanced.current = key
      control('next')
    }
  }, [s, left])

  const lastState = useRef('')
  useEffect(() => {
    if (!s || lastState.current === s.state + s.current) return
    lastState.current = s.state + s.current
    if (s.state === 'end') play('clear')
    else if (s.state === 'reveal') play('correct')
  }, [s])

  if (!s) return <div className="battle-host center">{error || '불러오는 중…'}</div>

  const q = s.question
  const secs = Math.ceil(left / 1000)
  return (
    <div className="battle-host">
      <div className="bh-top">
        <span className="bh-title">⚔️ {s.title}</span>
        {s.state !== 'lobby' && s.state !== 'end' && (
          <span className="bh-progress">
            {s.current + 1} / {s.total}
          </span>
        )}
        <span className="bh-code">
          입장 코드 <strong>{code}</strong>
        </span>
        {confirmEnd ? (
          <span className="bh-confirm">
            대결을 끝낼까요?
            <button className="btn small" onClick={() => setConfirmEnd(false)}>
              아니요
            </button>
            <button
              className="btn small danger"
              onClick={() => {
                setConfirmEnd(false)
                control('end')
              }}
            >
              끝내기
            </button>
          </span>
        ) : s.state === 'end' ? (
          <button className="btn small" onClick={onClose}>
            닫기
          </button>
        ) : (
          <button className="btn small" onClick={() => setConfirmEnd(true)}>
            끝내기
          </button>
        )}
      </div>
      {error && <p className="bh-warn">{error}</p>}

      {s.state === 'lobby' && (
        <div className="bh-lobby">
          <p className="bh-how">학생 화면 → ⚔️ 퀴즈 대결 → 입장 코드 입력</p>
          <p className="bh-bigcode" aria-label={`입장 코드 ${code.split('').join(' ')}`}>
            {code}
          </p>
          <p className="bh-count">
            참가자 <strong>{s.players}</strong>명
          </p>
          {s.teams > 0 ? (
            <>
              <div className={'team-lobby n' + s.teams}>
                {TEAMS.slice(0, s.teams).map((t, i) => {
                  const members = (s.roster || []).filter((r) => r.team === i)
                  return (
                    <div key={t.name} className="team-col" style={{ '--team': t.color }}>
                      <h4>
                        {teamLabel(i, s.team_names)} <span>{members.length}명</span>
                      </h4>
                      <ul>
                        {members.map((m) => (
                          <li key={m.name}>{m.name}</li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
              <button className="btn small" disabled={busy || s.players < 2} onClick={() => control('shuffle')}>
                🔀 팀 다시 섞기
              </button>
            </>
          ) : (
            <ul className="bh-names">
              {(s.names || []).map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <button className="btn primary big bh-start" disabled={!s.players || busy} onClick={() => control('next')}>
            {s.players ? '시작하기 🚀' : '참가자를 기다리는 중…'}
          </button>
        </div>
      )}

      {(s.state === 'question' || s.state === 'reveal') && q && (
        <div className="bh-question">
          <div className="bh-qhead">
            {s.state === 'question' ? (
              <div className={'bh-timer' + (secs <= 5 ? ' hurry' : '')} role="timer" aria-label={`${secs}초 남음`}>
                <svg viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" className="ring-bg" />
                  <circle cx="18" cy="18" r="16" className="ring" style={{ strokeDashoffset: 100 - (left / (s.time_limit * 1000)) * 100 }} />
                </svg>
                <span>{secs}</span>
              </div>
            ) : (
              <div className="bh-timer done">✓</div>
            )}
            <div className="bh-qtext">
              <p className="bh-prompt">{q.prompt}</p>
              {q.sentence && (
                <p className="bh-sentence en">
                  <RichText text={q.sentence} />
                </p>
              )}
            </div>
            <div className="bh-answered">
              <strong>{s.answered}</strong>/{s.players}
              <span>명 답함</span>
            </div>
          </div>
          <div className={'tiles n' + q.choices.length}>
            {q.choices.map((c, i) => {
              const r = s.reveal
              const right = r && r.answer === i
              const max = r ? Math.max(1, ...r.counts) : 1
              return (
                <div key={i} className={`tile t${i}` + (r ? (right ? ' right' : ' dim') : '')}>
                  <span className="tile-mark">{TILE_MARK[i]}</span>
                  <span className="tile-text en">
                    <RichText text={c} />
                  </span>
                  {r && (
                    <span className="tile-count">
                      <span className="tile-bar" style={{ width: `${(r.counts[i] / max) * 100}%` }} />
                      {r.counts[i]}명 {right && '○'}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          {s.reveal && (
            <div className="bh-reveal">
              <p className="bh-explain">
                💡 <RichText text={s.reveal.explanation} />
              </p>
              {s.teams > 0 ? (
                <TeamBoard teamScores={s.team_scores} names={s.team_names} />
              ) : (
                <ol className="bh-leaders">
                  {(s.leaders || []).slice(0, 5).map((l, i) => (
                    <li key={l.name}>
                      <span>{i + 1}</span> {l.name} <strong>{l.score.toLocaleString()}</strong>
                    </li>
                  ))}
                </ol>
              )}
              <button className="btn primary big" disabled={busy} onClick={() => control('next')}>
                {s.current + 1 >= s.total ? '🏆 최종 결과 보기' : '다음 문제 →'}
              </button>
            </div>
          )}
          {s.state === 'question' && (
            <button className="btn ghost bh-skip" disabled={busy} onClick={() => control('next')}>
              정답 바로 공개
            </button>
          )}
        </div>
      )}

      {s.state === 'end' && (s.teams > 0 ? <TeamPodium teamScores={s.team_scores} names={s.team_names} leaders={s.leaders || []} /> : <Podium leaders={s.leaders || []} />)}
    </div>
  )
}

export function Podium({ leaders, me }) {
  const top = leaders.slice(0, 3)
  const order = [1, 0, 2].filter((i) => top[i])
  return (
    <div className="podium-wrap">
      <Mascot mood="cheer" size={110} message="모두 멋졌어! 최종 결과를 발표할게!" className="podium-mascot" />
      <div className="podium">
        {order.map((i) => (
          <div key={i} className={`podium-col p${i + 1}`}>
            <span className="podium-name">{top[i].name}</span>
            <span className="podium-score">{top[i].score.toLocaleString()}점</span>
            <div className="podium-block">{['🥇', '🥈', '🥉'][i]}</div>
          </div>
        ))}
      </div>
      {leaders.length > 3 && (
        <ol className="bh-leaders rest" start={4}>
          {leaders.slice(3).map((l, i) => (
            <li key={l.name} className={me === l.name ? 'me' : ''}>
              <span>{i + 4}</span> {l.name} <strong>{l.score.toLocaleString()}</strong>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/* ---------- 팀전: 팀 점수 막대 ---------- */
export function TeamBoard({ teamScores, names = null, mine = null }) {
  const list = rankTeams(teamScores)
  const max = Math.max(1, ...list.map((t) => t.score))
  return (
    <ol className="team-board">
      {list.map((t) => (
        <li key={t.team} className={mine === t.team ? 'mine' : ''} style={{ '--team': TEAMS[t.team].color }}>
          <span className="tb-rank">{t.rank}</span>
          <span className="tb-name">
            {teamLabel(t.team, names)}
            <small>{t.members}명</small>
          </span>
          <span className="tb-bar">
            <span style={{ width: `${(t.score / max) * 100}%` }} />
          </span>
          <strong className="tb-score">{t.score.toLocaleString()}</strong>
        </li>
      ))}
    </ol>
  )
}

/* ---------- 팀전: 최종 결과 ---------- */
export function TeamPodium({ teamScores, names = null, leaders, mine = null, me = null }) {
  const list = rankTeams(teamScores)
  const win = list[0]
  const mvp = leaders.slice(0, 3)
  return (
    <div className="podium-wrap">
      <Mascot mood="cheer" size={110} message={win ? `${teamLabel(win.team, names)} 우승! 모두 정말 잘했어!` : '모두 멋졌어!'} className="podium-mascot" />
      {win && (
        <div className="team-winner" style={{ '--team': TEAMS[win.team].color }}>
          <span className="tw-crown">👑</span>
          <span className="tw-name">{teamLabel(win.team, names)}</span>
          <span className="tw-score">평균 {win.score.toLocaleString()}점</span>
        </div>
      )}
      <TeamBoard teamScores={teamScores} names={names} mine={mine} />
      {mvp.length > 0 && (
        <div className="team-mvp">
          <h4>⭐ 개인 MVP</h4>
          <ol>
            {mvp.map((l, i) => (
              <li key={l.name} className={me === l.name ? 'me' : ''}>
                {['🥇', '🥈', '🥉'][i]} {l.name} <small>{l.team != null ? TEAMS[l.team]?.emoji : ''}</small> <strong>{l.score.toLocaleString()}</strong>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

export default function BattleHost({ classes, defaultClassId, password, onClose }) {
  const [code, setCode] = useState(null)
  if (!code) return <Setup classes={classes} defaultClassId={defaultClassId} password={password} onCreated={setCode} onClose={onClose} />
  return <Stage code={code} password={password} onClose={onClose} />
}
