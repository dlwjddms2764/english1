// 콘텐츠 형식 검사: npm run check-content
// 단원 파일의 문제 형식이 올바른지 확인하고, 잘못된 곳을 알려 줍니다.
import { readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/units')
const STAGES = { check: 3, basic: 10, advanced: 10, boss: 10 }
const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'").trim()
const stripPunct = (w) => w.replace(/^[^\w']+|[^\w']+$/g, '')

let errors = 0
const err = (where, msg) => {
  errors++
  console.log(`  ✗ ${where}: ${msg}`)
}

const files = readdirSync(dir).filter((f) => /^unit\d+\.js$/.test(f)).sort()
for (const f of files) {
  const unit = (await import(pathToFileURL(path.join(dir, f)).href)).default
  console.log(`${f} (${unit.id}단원 ${unit.title})`)
  for (const k of ['id', 'title', 'subtitle', 'island', 'emoji']) if (!unit[k]) err(f, `${k} 없음`)
  if (!Array.isArray(unit.concept) || unit.concept.length === 0) err(f, '개념 설명(concept) 없음')
  for (const [i, c] of (unit.concept || []).entries()) {
    if (!c.heading || !c.text) err(`concept[${i}]`, 'heading 또는 text 없음')
    if (c.table) for (const r of c.table.rows) if (r.length !== c.table.head.length) err(`concept[${i}]`, '표의 칸 수가 맞지 않음')
  }

  for (const [stage, count] of Object.entries(STAGES)) {
    const qs = unit.questions?.[stage] || []
    if (qs.length !== count) err(stage, `문제 수 ${qs.length}개 (필요: ${count}개)`)
    qs.forEach((q, i) => {
      const w = `${stage}[${i}]`
      if (!q.prompt) err(w, 'prompt 없음')
      if (!q.explanation) err(w, 'explanation 없음')
      if (q.type === 'mc') {
        if (!Array.isArray(q.choices) || q.choices.length < 2) err(w, '보기(choices) 부족')
        else if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length)) err(w, 'answer 번호가 보기 범위를 벗어남')
        else if (new Set(q.choices.map(norm)).size !== q.choices.length) err(w, '같은 보기가 중복됨')
      } else if (q.type === 'blank') {
        if ((q.sentence?.match(/___/g) || []).length !== 1) err(w, '빈칸 ___이 정확히 1개가 아님')
        if (!q.answers?.length) err(w, 'answers 없음')
      } else if (q.type === 'order') {
        if (!q.meaning) err(w, 'meaning 없음')
        if (!['.', '?', '!'].includes(q.end)) err(w, 'end는 . ? ! 중 하나여야 함')
        const bag = [...q.words].map(norm).sort().join('|')
        for (const a of q.answers || []) {
          if (a.split(' ').map(norm).sort().join('|') !== bag) err(w, `정답 "${a}"의 단어가 words와 다름`)
        }
        if (!q.answers?.length) err(w, 'answers 없음')
      } else if (q.type === 'fix') {
        const toks = q.sentence.split(/\s+/).map(stripPunct)
        const n = toks.filter((t) => t === q.wrong).length
        if (n !== 1) err(w, `틀린 낱말 "${q.wrong}"이 문장에 ${n}번 나옴 (1번이어야 함)`)
        if (!q.answers?.length) err(w, 'answers 없음')
        if (q.answers?.some((a) => norm(a) === norm(q.wrong))) err(w, '고친 답이 틀린 낱말과 같음')
      } else err(w, `알 수 없는 유형 ${q.type}`)
    })
  }
}
console.log(errors ? `\n오류 ${errors}개` : '\n모든 단원 형식 정상 ✓')
process.exit(errors ? 1 : 0)
