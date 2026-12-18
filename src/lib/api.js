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
