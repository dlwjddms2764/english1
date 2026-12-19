import { useEffect, useMemo, useState } from 'react'
import { UNITS } from '../data/units/index.js'
import { STAGES } from '../data/config.js'
import { BADGES } from '../data/badges.js'
import {
  SERVER_MODE,
  DEMO_TEACHER_PASSWORD,
  listClasses,
  teacherCheck,
  teacherStudents,
  teacherSaveClass,
  teacherDeleteClass,
  teacherSetUnlock,
  teacherDeleteStudent,
  teacherChangePassword,
} from '../lib/api.js'
import { summarize, earnedBadges, stageId, findQuestion, parseQuestionId } from '../lib/progress.js'
import { correctAnswerText } from '../lib/grading.js'
import RichText from './RichText.jsx'
import BattleHost from './BattleHost.jsx'

const STAGE_NAME = { check: '개념 확인', basic: '기초 연습', advanced: '실력 다지기', boss: '보스' }

function formatDate(ms) {
  if (!ms) return '-'
  const d = new Date(ms)
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  const md = `${d.getMonth() + 1}/${d.getDate()}`
  if (days <= 0) return `오늘 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  if (days === 1) return `어제 (${md})`
  return `${days}일 전 (${md})`
}

/* ===================== 로그인 ===================== */

function TeacherLogin({ onLogin, onExit }) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await teacherCheck(pw)
      onLogin(pw)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <p className="login-logo">👩‍🏫</p>
        <h1>선생님 화면</h1>
        <label className="label" htmlFor="tpw">
          교사 비밀번호
        </label>
        <input id="tpw" type="password" className="text-input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        {error && <p className="error-text">{error}</p>}
        {!SERVER_MODE && <p className="note">체험 모드 비밀번호: {DEMO_TEACHER_PASSWORD}</p>}
        <button className="btn primary big" disabled={!pw || busy}>
          {busy ? '확인 중…' : '들어가기'}
        </button>
        <button type="button" className="btn ghost" onClick={onExit}>
          ← 학생 화면으로
        </button>
      </form>
    </div>
  )
}

/* ===================== 진도 현황 ===================== */

function toCsv(className, rows) {
  const head = ['반', '이름', '포인트', '정복한 섬', '별', '정답률(%)', '오답노트', '배지', '최근 학습', ...UNITS.map((u) => `${u.id}단원 별(12개 중)`)]
  const lines = rows.map(({ s, sum }) => [
    className,
    s.name,
    s.points || 0,
    sum.islands,
    sum.stars,
    sum.accuracy ?? '',
    sum.wrongCount,
    earnedBadges(s).length,
    s.lastActive ? new Date(s.lastActive).toLocaleString('ko-KR') : '',
    ...UNITS.map((u) => STAGES.reduce((n, st) => n + (s.stages?.[stageId(u.id, st.key)]?.stars || 0), 0)),
  ])
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
  return [head, ...lines].map((r) => r.map(esc).join(',')).join('\r\n')
}

function UnitCell({ s, unit }) {
  let stars = 0
  let cleared = 0
  for (const st of STAGES) {
    const rec = s.stages?.[stageId(unit.id, st.key)]
    stars += rec?.stars || 0
    if (rec?.cleared) cleared++
  }
  const state = cleared === 4 ? 'done' : cleared > 0 ? 'doing' : 'none'
  const label = state === 'none' ? '시작 전' : `${cleared}/4단계 통과, 별 ${stars}개`
  return (
    <td className={'unit-cell ' + state} title={label} aria-label={label}>
      {state === 'none' ? '·' : state === 'done' ? `🚩${stars}` : `${cleared}/4`}
    </td>
  )
}

function StudentDetail({ s }) {
  const badges = earnedBadges(s)
  return (
    <div className="detail">
      <div className="detail-grid">
        {UNITS.map((u) => (
          <div key={u.id} className="detail-unit">
            <strong>
              {u.id}단원 {u.title}
            </strong>
            {STAGES.map((st) => {
              const rec = s.stages?.[stageId(u.id, st.key)]
              return (
                <span key={st.key} className={rec?.cleared ? 'ok' : ''}>
                  {st.name}: {rec ? `${rec.best}점 ${'★'.repeat(rec.stars)}` : '-'}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      <p>
        배지 {badges.length}/{BADGES.length}: {badges.map((b) => `${b.icon} ${b.name}`).join(', ') || '없음'}
      </p>
      <p>
        최고 연속 정답 {s.bestCombo || 0}개 · 오답노트 졸업 {s.mastered || 0}문제 · 학습한 날 {(s.studyDays || []).length}일
      </p>
    </div>
  )
}

function ProgressTab({ cls, students }) {
  const [sort, setSort] = useState('name')
  const [open, setOpen] = useState(null)
  const [msg, setMsg] = useState('')

  const rows = useMemo(() => {
    const list = students.map((s) => ({ s, sum: summarize(s) }))
    const by = {
      name: (a, b) => a.s.name.localeCompare(b.s.name, 'ko'),
      points: (a, b) => (b.s.points || 0) - (a.s.points || 0),
      progress: (a, b) => b.sum.clearedStages - a.sum.clearedStages,
      recent: (a, b) => (b.s.lastActive || 0) - (a.s.lastActive || 0),
      accuracy: (a, b) => (a.sum.accuracy ?? 101) - (b.sum.accuracy ?? 101),
    }
    return list.sort(by[sort])
  }, [students, sort])

  const csv = () => toCsv(cls.name, rows)
  const download = () => {
    try {
      const blob = new Blob(['\uFEFF' + csv()], { type: 'text/csv;charset=utf-8' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${cls.name}_학습현황_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      setMsg('엑셀 파일을 내려받았어요.')
    } catch {
      setMsg('내려받기가 막혀 있어요. "표 복사"를 눌러 엑셀에 붙여 넣으세요.')
    }
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(csv().replace(/","/g, '"\t"'))
      setMsg('복사했어요. 엑셀에 붙여 넣으세요.')
    } catch {
      setMsg('복사하지 못했어요.')
    }
  }

  const active7 = rows.filter((r) => r.s.lastActive && Date.now() - r.s.lastActive < 7 * 86400000).length
  const avgAcc = rows.filter((r) => r.sum.accuracy !== null)
  const acc = avgAcc.length ? Math.round(avgAcc.reduce((n, r) => n + r.sum.accuracy, 0) / avgAcc.length) : null

  if (!students.length) return <p className="empty-note">아직 이 반에 들어온 학생이 없어요.</p>

  return (
    <>
      <div className="stat-row">
        <div className="stat">
          <span className="stat-num">{students.length}명</span>
          <span>학생</span>
        </div>
        <div className="stat">
          <span className="stat-num">{active7}명</span>
          <span>최근 7일 학습</span>
        </div>
        <div className="stat">
          <span className="stat-num">{acc === null ? '-' : acc + '%'}</span>
          <span>평균 정답률</span>
        </div>
      </div>
      <div className="toolbar">
        <label>
          정렬{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">이름순</option>
            <option value="points">포인트 높은 순</option>
            <option value="progress">진도 빠른 순</option>
            <option value="accuracy">정답률 낮은 순</option>
            <option value="recent">최근 학습 순</option>
          </select>
        </label>
        <span className="spacer" />
        <button className="btn small" onClick={download}>
          ⬇️ 엑셀(CSV)
        </button>
        <button className="btn small" onClick={copy}>
          📋 표 복사
        </button>
      </div>
      {msg && <p className="muted">{msg}</p>}
      <p className="legend">
        단원 칸: <span className="unit-cell none">·</span> 시작 전 <span className="unit-cell doing">2/4</span> 통과한 단계 수{' '}
        <span className="unit-cell done">🚩10</span> 섬 정복(별 개수) · 이름을 누르면 자세히 보여요.
      </p>
      <div className="table-scroll">
        <table className="t-table">
          <thead>
            <tr>
              <th>이름</th>
              <th>포인트</th>
              {UNITS.map((u) => (
                <th key={u.id} title={u.title}>
                  {u.id}
                </th>
              ))}
              <th>정답률</th>
              <th>오답</th>
              <th>최근 학습</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, sum }) => (
              <FragmentRow key={s.id} s={s} sum={sum} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function FragmentRow({ s, sum, open, onToggle }) {
  return (
    <>
      <tr className={open ? 'open' : ''}>
        <td>
          <button className="link" onClick={onToggle} aria-expanded={open}>
            {s.name}
          </button>
        </td>
        <td className="tnum">{(s.points || 0).toLocaleString()}</td>
        {UNITS.map((u) => (
          <UnitCell key={u.id} s={s} unit={u} />
        ))}
        <td className={'tnum' + (sum.accuracy !== null && sum.accuracy < 60 ? ' low' : '')}>{sum.accuracy === null ? '-' : sum.accuracy + '%'}</td>
        <td className="tnum">{sum.wrongCount}</td>
        <td className="date">{formatDate(s.lastActive)}</td>
      </tr>
      {open && (
        <tr>
          <td colSpan={UNITS.length + 5}>
            <StudentDetail s={s} />
          </td>
        </tr>
      )}
    </>
  )
}

/* ===================== 오답 분석 ===================== */

function AnalysisTab({ students }) {
  const [unitId, setUnitId] = useState('all')
  const rows = useMemo(() => {
    const agg = {}
    for (const s of students) {
      for (const [qid, [, , firstWrong]] of Object.entries(s.stats || {})) {
        const a = (agg[qid] ||= { qid, n: 0, wrong: 0 })
        a.n++
        a.wrong += firstWrong
      }
    }
    return Object.values(agg)
      .map((a) => ({ ...a, rate: a.wrong / a.n, q: findQuestion(a.qid), ...parseQuestionId(a.qid) }))
      .filter((a) => a.q && a.wrong > 0 && (unitId === 'all' || a.unitId === Number(unitId)))
      .sort((a, b) => b.rate - a.rate || b.n - a.n)
      .slice(0, 30)
  }, [students, unitId])

  return (
    <>
      <div className="toolbar">
        <label>
          단원{' '}
          <select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="all">전체</option>
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.id}단원 {u.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">처음 풀었을 때 틀린 학생 비율이 높은 문제부터 보여 줘요 (최대 30개).</p>
      {rows.length === 0 ? (
        <p className="empty-note">처음 풀 때 틀린 문제가 아직 없어요.</p>
      ) : (
        <ol className="analysis">
          {rows.map((a) => (
            <li key={a.qid}>
              <div className="an-head">
                <span className="tag">
                  {a.unitId}단원 · {STAGE_NAME[a.stageKey]} {a.index + 1}번
                </span>
                <span className="an-rate">
                  <strong>{Math.round(a.rate * 100)}%</strong> 틀림 ({a.n}명 중 {a.wrong}명)
                </span>
              </div>
              <div className="bar">
                <div style={{ width: `${Math.round(a.rate * 100)}%` }} />
              </div>
              <p className="an-q en">
                <RichText text={a.q.type === 'order' ? a.q.meaning : a.q.sentence || a.q.prompt} />
              </p>
              {a.q.type === 'mc' && <p className="an-choices en">{a.q.choices.map((c, i) => `${'①②③④⑤'[i]} ${c.replace(/\*\*/g, '')}`).join('   ')}</p>}
              <p className="an-answer">
                정답: <strong className="en">{correctAnswerText(a.q)}</strong>
              </p>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

/* ===================== 반 설정 ===================== */

function SettingsTab({ cls, students, password, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [error, setError] = useState('')
  const [unlock, setUnlock] = useState(!!cls.unlockAll)
  useEffect(() => setUnlock(!!cls.unlockAll), [cls.id, cls.unlockAll])

  const run = async (fn, undo) => {
    setBusy(true)
    setError('')
    try {
      await fn()
      await onChanged()
    } catch (e) {
      undo?.()
      setError(e.message)
    }
    setBusy(false)
  }

  // 누르는 즉시 바뀌어 보이고, 저장에 실패하면 되돌립니다.
  const toggleUnlock = (value) => {
    setUnlock(value)
    run(() => teacherSetUnlock(password, cls.id, value), () => setUnlock(!value))
  }

  return (
    <>
      <section className="t-card">
        <h3>단원 열기</h3>
        <label className="switch">
          <input type="checkbox" checked={unlock} disabled={busy} onChange={(e) => toggleUnlock(e.target.checked)} />
          <span>
            <strong>{cls.name} 모든 단원(섬) 열기</strong>
            <br />
            <small className="muted">켜면 앞 단원을 통과하지 않아도 모든 섬에 들어갈 수 있어요. 섬 안의 스테이지는 순서대로 열려요.</small>
          </span>
        </label>
      </section>
      <section className="t-card">
        <h3>학생 명단 ({students.length}명)</h3>
        <p className="muted">잘못 들어온 이름(오타, 장난)은 지워 주세요. 지우면 그 학생의 기록이 모두 사라져요.</p>
        <ul className="student-admin">
          {students.map((s) => (
            <li key={s.id}>
              <span>
                {s.name} <small className="muted">⭐ {(s.points || 0).toLocaleString()}</small>
              </span>
              {confirmId === s.id ? (
                <span className="confirm-inline">
                  정말 지울까요?
                  <button className="btn small" onClick={() => setConfirmId(null)}>
                    취소
                  </button>
                  <button className="btn small danger" disabled={busy} onClick={() => run(() => teacherDeleteStudent(password, { ...s, classId: cls.id }))}>
                    지우기
                  </button>
                </span>
              ) : (
                <button className="btn small" onClick={() => setConfirmId(s.id)}>
                  삭제
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
      {error && <p className="error-text">{error}</p>}
    </>
  )
}

/* ===================== 반 관리 ===================== */

function ClassManager({ classes, password, onChanged, onLogout }) {
  const [newName, setNewName] = useState('')
  const [editing, setEditing] = useState(null)
  const [editName, setEditName] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [pw, setPw] = useState({ next: '', again: '' })

  const run = async (fn, done) => {
    setBusy(true)
    setError('')
    setMsg('')
    try {
      await fn()
      await onChanged()
      done?.()
    } catch (e) {
      setError(e.message)
    }
    setBusy(false)
  }

  return (
    <>
      <section className="t-card">
        <h3>반 목록</h3>
        <ul className="class-admin">
          {classes.map((c) => (
            <li key={c.id}>
              {editing === c.id ? (
                <>
                  <input className="text-input small" value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={20} aria-label="반 이름" />
                  <button className="btn small" onClick={() => setEditing(null)}>
                    취소
                  </button>
                  <button className="btn small primary" disabled={busy} onClick={() => run(() => teacherSaveClass(password, c.id, editName), () => setEditing(null))}>
                    저장
                  </button>
                </>
              ) : confirmId === c.id ? (
                <>
                  <span className="grow">
                    <strong>{c.name}</strong>과 학생 기록을 모두 지울까요?
                  </span>
                  <button className="btn small" onClick={() => setConfirmId(null)}>
                    취소
                  </button>
                  <button className="btn small danger" disabled={busy} onClick={() => run(() => teacherDeleteClass(password, c.id), () => setConfirmId(null))}>
                    지우기
                  </button>
                </>
              ) : (
                <>
                  <span className="grow">{c.name}</span>
                  <button
                    className="btn small"
                    onClick={() => {
                      setEditing(c.id)
                      setEditName(c.name)
                    }}
                  >
                    이름 바꾸기
                  </button>
                  <button className="btn small" onClick={() => setConfirmId(c.id)}>
                    삭제
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault()
            run(() => teacherSaveClass(password, null, newName), () => setNewName(''))
          }}
        >
          <input className="text-input small" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="새 반 이름 (예: 1학년 3반)" maxLength={20} aria-label="새 반 이름" />
          <button className="btn small primary" disabled={!newName.trim() || busy}>
            반 추가
          </button>
        </form>
      </section>
      <section className="t-card">
        <h3>교사 비밀번호 바꾸기</h3>
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (pw.next !== pw.again) return setError('새 비밀번호가 서로 달라요.')
            run(
              () => teacherChangePassword(password, pw.next),
              () => {
                setMsg('비밀번호를 바꿨어요. 다시 로그인해 주세요.')
                setTimeout(onLogout, 1500)
              },
            )
          }}
        >
          <input type="password" className="text-input small" placeholder="새 비밀번호 (4자 이상)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" aria-label="새 비밀번호" />
          <input type="password" className="text-input small" placeholder="한 번 더" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} autoComplete="new-password" aria-label="새 비밀번호 확인" />
          <button className="btn small primary" disabled={!pw.next || busy}>
            바꾸기
          </button>
        </form>
      </section>
      {error && <p className="error-text">{error}</p>}
      {msg && <p className="ok-text">{msg}</p>}
    </>
  )
}

/* ===================== 교사 화면 전체 ===================== */

export default function Teacher({ onExit }) {
  const [password, setPassword] = useState(null)
  const [classes, setClasses] = useState(null)
  const [classId, setClassId] = useState(null)
  const [tab, setTab] = useState('progress')
  const [students, setStudents] = useState(null)
  const [error, setError] = useState('')
  const [battle, setBattle] = useState(false)

  const loadClasses = async () => {
    const list = await listClasses()
    setClasses(list)
    setClassId((cur) => (list.some((c) => c.id === cur) ? cur : (list[0]?.id ?? null)))
    return list
  }

  const loadStudents = async (id = classId) => {
    if (id == null) return setStudents([])
    setStudents(null)
    try {
      setStudents(await teacherStudents(password, id))
    } catch (e) {
      setError(e.message)
      setStudents([])
    }
  }

  useEffect(() => {
    if (password) loadClasses().catch((e) => setError(e.message))
  }, [password])

  useEffect(() => {
    if (password && classId != null && tab !== 'classes') loadStudents(classId)
  }, [password, classId, tab])

  if (!password) return <TeacherLogin onLogin={setPassword} onExit={onExit} />

  const cls = classes?.find((c) => c.id === classId)
  const refresh = async () => {
    await loadClasses()
    await loadStudents()
  }

  if (battle && classes)
    return (
      <div className="teacher battle-mode">
        <BattleHost classes={classes} defaultClassId={tab === 'classes' ? undefined : classId} password={password} onClose={() => setBattle(false)} />
      </div>
    )

  return (
    <div className="teacher">
      <header className="header">
        <span className="brand">👩‍🏫 선생님 화면{!SERVER_MODE && <small className="demo-tag">체험 모드</small>}</span>
        <div className="header-right">
          <button className="icon-btn battle-btn" onClick={() => setBattle(true)} disabled={!classes}>
            ⚔️<span className="hide-sm"> 퀴즈 대결</span>
          </button>
          <button className="icon-btn" onClick={refresh} aria-label="새로 고침">
            🔄<span className="hide-sm"> 새로 고침</span>
          </button>
          <button className="icon-btn" onClick={onExit}>
            학생 화면
          </button>
          <button className="icon-btn" onClick={() => setPassword(null)} aria-label="로그아웃">
            🚪
          </button>
        </div>
      </header>
      <main className="main wide">
        {error && (
          <p className="error-text" onClick={() => setError('')}>
            {error}
          </p>
        )}
        {!classes ? (
          <p className="muted">불러오는 중…</p>
        ) : (
          <>
            <div className="class-tabs" role="tablist" aria-label="반 선택">
              {classes.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={c.id === classId && tab !== 'classes'}
                  className={'class-tab' + (c.id === classId && tab !== 'classes' ? ' on' : '')}
                  onClick={() => {
                    setClassId(c.id)
                    if (tab === 'classes') setTab('progress')
                  }}
                >
                  {c.name}
                  {c.unlockAll && ' 🔓'}
                </button>
              ))}
              <button role="tab" aria-selected={tab === 'classes'} className={'class-tab manage' + (tab === 'classes' ? ' on' : '')} onClick={() => setTab('classes')}>
                ⚙️ 반 관리
              </button>
            </div>

            {tab === 'classes' ? (
              <ClassManager classes={classes} password={password} onChanged={loadClasses} onLogout={() => setPassword(null)} />
            ) : !cls ? (
              <p className="empty-note">반이 없어요. "반 관리"에서 반을 만들어 주세요.</p>
            ) : (
              <>
                <div className="sub-tabs" role="tablist">
                  {[
                    ['progress', '📊 진도 현황'],
                    ['analysis', '🔍 오답 분석'],
                    ['settings', '🛠️ 반 설정'],
                  ].map(([k, label]) => (
                    <button key={k} role="tab" aria-selected={tab === k} className={'sub-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>
                      {label}
                    </button>
                  ))}
                </div>
                {!students ? (
                  <p className="muted">불러오는 중…</p>
                ) : tab === 'progress' ? (
                  <ProgressTab cls={cls} students={students} />
                ) : tab === 'analysis' ? (
                  <AnalysisTab students={students} />
                ) : (
                  <SettingsTab cls={cls} students={students} password={password} onChanged={refresh} />
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}
