// 앱이 데이터를 읽고 쓰는 창구
// 서버 연결 정보(src/data/server.js)가 있으면 Supabase 서버를, 없으면 이 기기(체험 모드)를 씁니다.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../data/server.js'
import { CLASSES } from '../data/config.js'
import { read, write, remove, keys, studentKey, normalizeStudent, rememberRecent } from './storage.js'

export const SERVER_MODE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
export const DEMO_TEACHER_PASSWORD = '1234'

/* ---------- 서버 호출 ---------- */

async function rpc(fn, args = {}, options = {}) {
  let res
  try {
    res = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        // 예전 형식의 anon key(eyJ…)만 Authorization에도 넣습니다. 새 형식(sb_publishable_…)은 apikey만 씁니다.
        ...(SUPABASE_ANON_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      keepalive: options.keepalive,
    })
  } catch {
    throw new ApiError('offline', '인터넷에 연결할 수 없어요.')
  }
  const text = await res.text()
  if (!res.ok) {
    let code = ''
    try {
      code = JSON.parse(text).message || ''
    } catch {
      // 무시
    }
    throw new ApiError(code, MESSAGES[code] || '서버에서 오류가 났어요. 잠시 뒤 다시 해 주세요.')
  }
  return text ? JSON.parse(text) : null
}

const MESSAGES = {
  wrong_password: '비밀번호가 맞지 않아요.',
  bad_name: '이름은 1~20자로 써 주세요.',
  short_password: '비밀번호는 4자 이상이어야 해요.',
}

export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

/* ---------- 체험 모드: 반 목록 ---------- */

function localClasses() {
  const saved = read('classes', null)
  if (saved) return saved
  const list = CLASSES.map((name) => ({ id: name, name, unlockAll: false }))
  write('classes', list)
  return list
}

/* ---------- 학생 ---------- */

export async function listClasses() {
  if (!SERVER_MODE) return localClasses()
  const rows = await rpc('list_classes')
  return rows.map((r) => ({ id: r.id, name: r.name, unlockAll: r.unlock_all }))
}

// 로그인: 학생 기록과 반 설정(모든 단원 열기)을 돌려줍니다.
export async function loginStudent(cls, name) {
  const cached = read(studentKey(cls.id, name), null)
  if (!SERVER_MODE) {
    const fresh = localClasses().find((c) => c.id === cls.id) || cls
    rememberRecent(cls.id, cls.name, name)
    return { student: normalizeStudent(cached || {}, cls.id, cls.name, name), unlockAll: !!fresh.unlockAll }
  }
  const res = await rpc('student_login', { p_class_id: cls.id, p_name: name })
  const server = res.data || {}
  // 이 기기에 저장해 둔 기록이 서버보다 새것이면(인터넷이 끊겼던 경우) 그것을 씁니다.
  const useCache = cached && cached.id === res.id && (cached.lastActive || 0) > (server.lastActive || 0)
  const student = { ...normalizeStudent(useCache ? cached : server, cls.id, cls.name, name), id: res.id }
  rememberRecent(cls.id, cls.name, name)
  if (useCache) saveStudent(student)
  return { student, unlockAll: !!res.unlock_all }
}

export async function ranking(classId) {
  if (SERVER_MODE) return rpc('class_ranking', { p_class_id: classId })
  return keys(`student:${classId}:`)
    .map((k) => read(k, null))
    .filter(Boolean)
    .map((s) => ({ name: s.name, points: s.points || 0 }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, 'ko'))
}

/* ---------- 저장 (서버 모드에서는 모아서 보내고, 실패하면 다시 시도) ---------- */

const listeners = new Set()
let syncState = 'saved' // saved | saving | offline
let pending = null
let timer = null

function setSync(state) {
  syncState = state
  listeners.forEach((fn) => fn(state))
}

export function onSyncChange(fn) {
  listeners.add(fn)
  fn(syncState)
  return () => listeners.delete(fn)
}

const serverData = ({ id, classId, className, name, ...data }) => data

async function flush(options = {}) {
  clearTimeout(timer)
  timer = null
  if (!pending) return
  const s = pending
  pending = null
  setSync('saving')
  try {
    await rpc('student_save', { p_id: s.id, p_data: serverData(s), p_points: s.points }, options)
    if (!pending) setSync('saved')
  } catch {
    pending = pending || s
    setSync('offline')
    timer = setTimeout(flush, 15000)
  }
}

export function saveStudent(student) {
  write(studentKey(student.classId, student.name), student)
  if (!SERVER_MODE || !student.id) return
  pending = student
  if (syncState !== 'offline') setSync('saving')
  clearTimeout(timer)
  timer = setTimeout(flush, 1200)
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => flush())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush({ keepalive: true })
  })
}

/* ---------- 교사 ---------- */

export async function teacherCheck(password) {
  if (SERVER_MODE) return rpc('teacher_check', { p_password: password })
  if (password !== read('teacher-password', DEMO_TEACHER_PASSWORD)) throw new ApiError('wrong_password', MESSAGES.wrong_password)
  return true
}

export async function teacherStudents(password, classId) {
  if (SERVER_MODE) {
    const rows = await rpc('teacher_list_students', { p_password: password, p_class_id: classId })
    return rows.map((r) => ({ ...r.data, id: r.id, name: r.name, points: r.points, updatedAt: r.updated_at }))
  }
  return keys(`student:${classId}:`)
    .map((k) => read(k, null))
    .filter(Boolean)
    .map((s) => ({ ...s, id: studentKey(classId, s.name), updatedAt: s.lastActive }))
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
}

export async function teacherSaveClass(password, id, name) {
  name = name.trim()
  if (!name || name.length > 20) throw new ApiError('bad_name', '반 이름은 1~20자로 써 주세요.')
  if (SERVER_MODE) return rpc('teacher_save_class', { p_password: password, p_id: id, p_name: name })
  const list = localClasses()
  if (list.some((c) => c.name === name && c.id !== id)) throw new ApiError('dup', '같은 이름의 반이 이미 있어요.')
  if (id == null) {
    const newId = `c${Date.now()}`
    write('classes', [...list, { id: newId, name, unlockAll: false }])
    return newId
  }
  write('classes', list.map((c) => (c.id === id ? { ...c, name } : c)))
  return id
}

export async function teacherDeleteClass(password, id) {
  if (SERVER_MODE) return rpc('teacher_delete_class', { p_password: password, p_id: id })
  keys(`student:${id}:`).forEach(remove)
  write('classes', localClasses().filter((c) => c.id !== id))
}

export async function teacherSetUnlock(password, id, value) {
  if (SERVER_MODE) return rpc('teacher_set_unlock', { p_password: password, p_id: id, p_value: value })
  write('classes', localClasses().map((c) => (c.id === id ? { ...c, unlockAll: value } : c)))
}

export async function teacherDeleteStudent(password, student) {
  if (SERVER_MODE) return rpc('teacher_delete_student', { p_password: password, p_id: student.id })
  remove(studentKey(student.classId, student.name))
}

export async function teacherChangePassword(password, next) {
  if (next.length < 4) throw new ApiError('short_password', MESSAGES.short_password)
  if (SERVER_MODE) return rpc('teacher_change_password', { p_password: password, p_new: next })
  await teacherCheck(password)
  write('teacher-password', next)
}

/* ---------- 실시간 퀴즈 대결 ---------- */
// 서버 모드: Supabase 함수 / 체험 모드: 같은 브라우저의 여러 탭끼리 이 기기 저장소를 함께 씀

const BATTLE_MESSAGES = {
  no_battle: '그런 입장 코드가 없어요. 숫자 4자리를 다시 확인해 주세요.',
  battle_ended: '이미 끝난 대결이에요.',
  other_class: '다른 반의 대결이에요.',
  bad_teams: '팀 수는 2~4팀으로 골라 주세요.',
  need_update: '팀전을 쓰려면 Supabase SQL Editor에서 supabase/team-battle.sql을 한 번 실행해 주세요.',
}

const battleError = (code) => new ApiError(code, BATTLE_MESSAGES[code] || MESSAGES[code] || '오류가 났어요.')

async function battleRpc(fn, args) {
  try {
    return await rpc(fn, args)
  } catch (e) {
    throw BATTLE_MESSAGES[e.code] ? battleError(e.code) : e
  }
}

const localBattle = (code) => read(`battle:${code}`, null)
const saveLocalBattle = (b) => write(`battle:${b.code}`, b)

// teams: 0 = 개인전, 2~4 = 팀전
export async function battleCreate(password, { classId, title, questions, timeLimit, teams = 0, teamNames = null }) {
  if (SERVER_MODE) {
    const args = { p_password: password, p_class_id: classId, p_title: title, p_questions: questions, p_time_limit: timeLimit }
    // 개인전은 예전 서버에서도 되도록 팀 수를 팀전일 때만 보냅니다.
    if (teams) args.p_teams = teams
    if (teams && teamNames) args.p_team_names = teamNames
    try {
      return await battleRpc('battle_create', args)
    } catch (e) {
      if (teams && /could not find the function/i.test(e.code || '')) throw battleError('need_update')
      throw e
    }
  }
  if (![0, 2, 3, 4].includes(teams)) throw battleError('bad_teams')
  await teacherCheck(password)
  let code
  do code = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  while (localBattle(code))
  const names = teams && teamNames ? teamNames.slice(0, 4).map((n) => String(n).trim().slice(0, 10)) : null
  saveLocalBattle({ code, classId, title, questions, timeLimit, teams, teamNames: names, state: 'lobby', current: -1, startedAt: 0, players: [], answers: [] })
  return code
}

export async function battleJoin(code, cls, name) {
  if (SERVER_MODE) return battleRpc('battle_join', { p_code: code, p_class_id: cls.id, p_name: name })
  const b = localBattle(code)
  if (!b) throw battleError('no_battle')
  if (b.state === 'end') throw battleError('battle_ended')
  if (b.classId != null && b.classId !== cls.id) throw battleError('other_class')
  const display = b.classId == null ? `${cls.name} ${name}` : name
  let p = b.players.find((x) => x.name === display)
  if (!p) {
    let team = null
    if (b.teams) {
      const size = (t) => b.players.filter((x) => x.team === t).length
      const order = Array.from({ length: b.teams }, (_, t) => t).sort((x, y) => size(x) - size(y) || Math.random() - 0.5)
      team = order[0]
    }
    p = { id: `p${Date.now()}${Math.random().toString(36).slice(2, 6)}`, name: display, score: 0, joinedAt: Date.now(), team }
    b.players.push(p)
    saveLocalBattle(b)
  }
  return { player_id: p.id, name: p.name, team: p.team ?? null }
}

export async function battleAnswer(code, playerId, q, choice) {
  if (SERVER_MODE) return battleRpc('battle_answer', { p_code: code, p_player_id: playerId, p_q: q, p_choice: choice })
  const b = localBattle(code)
  if (!b || b.state !== 'question' || b.current !== q) return
  const p = b.players.find((x) => x.id === playerId)
  if (!p || b.answers.some((a) => a.playerId === playerId && a.q === q)) return
  const elapsed = (Date.now() - b.startedAt) / 1000
  if (elapsed > b.timeLimit + 1) return
  const correct = b.questions[q].answer === choice
  const points = correct ? 500 + Math.round(500 * Math.max(0, 1 - elapsed / b.timeLimit)) : 0
  b.answers.push({ playerId, q, choice, correct, points })
  p.score += points
  saveLocalBattle(b)
}

export async function battleControl(password, code, action) {
  if (SERVER_MODE) return battleRpc('battle_control', { p_password: password, p_code: code, p_action: action })
  const b = localBattle(code)
  if (!b) throw battleError('no_battle')
  if (action === 'end') b.state = 'end'
  else if (action === 'shuffle') {
    if (b.state === 'lobby' && b.teams) {
      const ids = b.players.map((p) => p.id).sort(() => Math.random() - 0.5)
      b.players.forEach((p) => (p.team = ids.indexOf(p.id) % b.teams))
    }
  } else if (b.state === 'question') b.state = 'reveal'
  else if (b.state === 'lobby' || b.state === 'reveal') {
    if (b.current + 1 >= b.questions.length) b.state = 'end'
    else Object.assign(b, { state: 'question', current: b.current + 1, startedAt: Date.now() })
  }
  saveLocalBattle(b)
}

// 서버의 battle_state와 같은 모양으로 돌려줍니다.
export async function battleState(code, playerId = null) {
  if (SERVER_MODE) return battleRpc('battle_state', { p_code: code, p_player_id: playerId })
  const b = localBattle(code)
  if (!b) throw battleError('no_battle')
  const q = b.current >= 0 ? b.questions[b.current] : null
  const hide = b.state === 'question' ? b.current : -1
  const scoreOf = (p) => p.score - (b.answers.find((a) => a.playerId === p.id && a.q === hide)?.points || 0)
  const players = b.players.map((p) => ({ ...p, sc: scoreOf(p) }))
  const leaders = [...players].sort((x, y) => y.sc - x.sc || x.joinedAt - y.joinedAt).slice(0, 10).map((p) => ({ name: p.name, score: p.sc, team: p.team ?? null }))
  const teams = b.teams || 0
  const teamScores = teams
    ? Array.from({ length: teams }, (_, t) => {
        const ms = players.filter((p) => p.team === t)
        const ids = new Set(ms.map((p) => p.id))
        return {
          team: t,
          members: ms.length,
          score: ms.length ? Math.round(ms.reduce((a, p) => a + p.sc, 0) / ms.length) : 0,
          correct: b.answers.filter((a) => ids.has(a.playerId) && a.correct && a.q !== hide).length,
        }
      })
    : null
  let me = null
  const mp = players.find((p) => p.id === playerId)
  if (mp) {
    const mine = b.answers.filter((a) => a.playerId === playerId)
    const cur = mine.find((a) => a.q === b.current)
    me = {
      name: mp.name,
      score: mp.sc,
      rank: players.filter((p) => p.sc > mp.sc).length + 1,
      correct: mine.filter((a) => a.correct && a.q !== hide).length,
      choice: cur ? cur.choice : null,
      points: cur && cur.q !== hide ? cur.points : null,
      team: mp.team ?? null,
    }
    if (teamScores && mp.team != null) {
      const my = teamScores[mp.team].score
      me.team_rank = teamScores.filter((t) => t.members > 0 && t.score > my).length + 1
    }
  }
  const strip = q ? (({ answer, explanation, ...rest }) => rest)(q) : null
  return {
    code: b.code,
    title: b.title,
    state: b.state,
    current: b.current,
    total: b.questions.length,
    time_limit: b.timeLimit,
    remaining_ms: b.state === 'question' ? Math.max(0, Math.round(b.timeLimit * 1000 - (Date.now() - b.startedAt))) : null,
    question: b.state === 'question' || b.state === 'reveal' ? strip : null,
    reveal:
      b.state === 'reveal'
        ? { answer: q.answer, explanation: q.explanation, counts: q.choices.map((_, i) => b.answers.filter((a) => a.q === b.current && a.choice === i).length) }
        : null,
    players: b.players.length,
    names: b.state === 'lobby' ? b.players.map((p) => p.name) : null,
    roster: b.state === 'lobby' && teams ? b.players.map((p) => ({ name: p.name, team: p.team })) : null,
    teams,
    team_names: b.teamNames || null,
    team_scores: teamScores,
    answered: b.answers.filter((a) => a.q === b.current).length,
    leaders,
    me,
  }
}
