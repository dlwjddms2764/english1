import { useEffect, useMemo, useRef, useState } from 'react'
import RichText from './RichText.jsx'
import { grade, correctAnswerText, stripPunct } from '../lib/grading.js'
import { play } from '../lib/sound.js'
import Mascot, { line } from './Mascot.jsx'

const TYPE_LABEL = { mc: '객관식', blank: '빈칸 채우기', order: '단어 배열', fix: '오류 수정' }

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function emptyResponse(q) {
  if (q.type === 'mc') return { choice: null }
  if (q.type === 'order') return { picked: [] }
  if (q.type === 'fix') return { index: null, text: '' }
  return { text: '' }
}

function canSubmit(q, r) {
  if (q.type === 'mc') return r.choice !== null
  if (q.type === 'blank') return r.text.trim() !== ''
  if (q.type === 'order') return r.picked.length === q.words.length
  if (q.type === 'fix') return r.index !== null && r.text.trim() !== ''
  return false
}

function toGradable(q, r) {
  if (q.type === 'order') return { words: r.picked.map((i) => q.words[i]) }
  return r
}

/* ---------- 문제 유형별 화면 ---------- */

function MultipleChoice({ q, r, setR, result }) {
  return (
    <div className="choices">
      {q.choices.map((c, i) => {
        let cls = 'choice'
        if (r.choice === i) cls += ' selected'
        if (result !== null && i === q.answer) cls += ' right'
        if (result === false && r.choice === i) cls += ' wrong'
        return (
          <button key={i} className={cls} disabled={result !== null} onClick={() => setR({ choice: i })}>
            <span className="choice-num">{'①②③④⑤'[i]}</span>
            <span className="en">
              <RichText text={c} />
            </span>
            {result !== null && i === q.answer && <span className="mark">○</span>}
            {result === false && r.choice === i && <span className="mark">×</span>}
          </button>
        )
      })}
    </div>
  )
}

function Blank({ q, r, setR, result, onEnter }) {
  const ref = useRef(null)
  useEffect(() => ref.current?.focus(), [q])
  return (
    <input
      ref={ref}
      className={'text-input answer-input' + (result === true ? ' right' : result === false ? ' wrong' : '')}
      value={r.text}
      disabled={result !== null}
      onChange={(e) => setR({ text: e.target.value })}
      onKeyDown={(e) => e.key === 'Enter' && onEnter()}
      placeholder="빈칸에 들어갈 말"
      autoCapitalize="off"
      autoCorrect="off"
      autoComplete="off"
      spellCheck={false}
      aria-label="정답 입력"
    />
  )
}

function Order({ q, r, setR, result }) {
  const pool = useMemo(() => {
    // 처음부터 정답 순서로 섞이지 않도록 다시 섞기
    const idx = q.words.map((_, i) => i)
    let s = shuffle(idx)
    for (let t = 0; t < 5 && s.every((v, i) => v === i) && idx.length > 1; t++) s = shuffle(idx)
    return s
  }, [q])
  const pick = (i) => {
    play('tap')
    setR({ picked: [...r.picked, i] })
  }
  const unpick = (pos) => setR({ picked: r.picked.filter((_, p) => p !== pos) })
  const locked = result !== null
  return (
    <div className="order">
      <div className={'order-line' + (result === true ? ' right' : result === false ? ' wrong' : '')}>
        {r.picked.length === 0 && <span className="placeholder">아래 단어를 순서대로 누르세요</span>}
        {r.picked.map((wi, pos) => (
          <button key={pos} className="word placed" disabled={locked} onClick={() => unpick(pos)}>
            {q.words[wi]}
          </button>
        ))}
        {r.picked.length > 0 && <span className="end-mark">{q.end}</span>}
      </div>
      <div className="word-pool">
        {pool.map((wi) => {
          const used = r.picked.includes(wi)
          return (
            <button key={wi} className={'word' + (used ? ' used' : '')} disabled={used || locked} onClick={() => pick(wi)}>
              {q.words[wi]}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Fix({ q, r, setR, result, onEnter }) {
  const tokens = q.sentence.split(/\s+/)
  const ref = useRef(null)
  const locked = result !== null
  useEffect(() => {
    if (r.index !== null && !locked) ref.current?.focus()
  }, [r.index, locked])
  return (
    <div className="fix">
      <p className="hint">① 틀린 낱말을 누르세요</p>
      <div className="fix-sentence">
        {tokens.map((t, i) => {
          const isWord = stripPunct(t) !== ''
          let cls = 'token'
          if (r.index === i) cls += ' selected'
          if (locked && stripPunct(t) === q.wrong) cls += ' target'
          return isWord ? (
            <button key={i} className={cls} disabled={locked} onClick={() => setR({ ...r, index: i })}>
              {t}
            </button>
          ) : (
            <span key={i} className="token plain">
              {t}
            </span>
          )
        })}
      </div>
      <p className="hint">② 바르게 고친 말을 쓰세요</p>
      <input
        ref={ref}
        className={'text-input answer-input' + (result === true ? ' right' : result === false ? ' wrong' : '')}
        value={r.text}
        disabled={locked || r.index === null}
        onChange={(e) => setR({ ...r, text: e.target.value })}
        onKeyDown={(e) => e.key === 'Enter' && onEnter()}
        placeholder={r.index === null ? '먼저 틀린 낱말을 누르세요' : `"${stripPunct(tokens[r.index])}" 대신 쓸 말`}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label="고친 말 입력"
      />
    </div>
  )
}

/* ---------- 퀴즈 진행 ---------- */

export default function Quiz({ title, questions, onAnswer, onFinish, onQuit }) {
  const [index, setIndex] = useState(0)
  const [r, setR] = useState(() => emptyResponse(questions[0]))
  const [result, setResult] = useState(null) // null: 아직 채점 전, true/false: 채점 결과
  const [correctCount, setCorrectCount] = useState(0)
  const [combo, setCombo] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const nextRef = useRef(null)
  const feedbackRef = useRef(null)

  const q = questions[index]
  const last = index === questions.length - 1

  const check = () => {
    if (result !== null || !canSubmit(q, r)) return
    const ok = grade(q, toGradable(q, r))
    const newCombo = ok ? combo + 1 : 0
    const { gained, mastered } = onAnswer(q, ok, newCombo)
    const isCombo = ok && newCombo >= 3 && newCombo % 3 === 0
    play(ok ? (isCombo ? 'combo' : 'correct') : 'wrong')
    setResult(ok)
    setFeedback({ gained, mastered, message: line(ok ? (isCombo ? 'combo' : 'correct') : 'wrong') })
    if (ok) setCorrectCount((c) => c + 1)
    setCombo(newCombo)
  }

  const next = () => {
    if (last) {
      onFinish(correctCount, questions.length)
      return
    }
    const n = questions[index + 1]
    setIndex(index + 1)
    setR(emptyResponse(n))
    setResult(null)
    setFeedback(null)
  }

  useEffect(() => {
    if (result === null) return
    nextRef.current?.focus({ preventScroll: true })
    feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [result])

  const [confirmQuit, setConfirmQuit] = useState(false)

  return (
    <div className="quiz">
      <div className="quiz-top">
        <button className="back" onClick={() => setConfirmQuit(true)}>
          ✕ 그만하기
        </button>
        <span className="quiz-title">{title}</span>
        <span className="quiz-count">
          {index + 1} / {questions.length}
        </span>
      </div>
      {confirmQuit && (
        <div className="confirm" role="alertdialog" aria-label="그만하기 확인">
          <p>그만할까요? 지금까지 푼 문제의 포인트와 오답은 저장돼요.</p>
          <div className="confirm-actions">
            <button className="btn" onClick={() => setConfirmQuit(false)}>
              계속 풀기
            </button>
            <button className="btn primary" onClick={onQuit}>
              그만하기
            </button>
          </div>
        </div>
      )}
      <div className="progress" role="progressbar" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={questions.length}>
        <div className="progress-fill" style={{ width: `${((index + (result !== null ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <div className={'question-card' + (result === true ? ' pop' : result === false ? ' shake' : '')} key={q.id}>
        <div className="q-meta">
          <span className="type-tag">{TYPE_LABEL[q.type]}</span>
          {combo >= 3 && <span className="combo">🔥 {combo}연속 정답!</span>}
        </div>
        <p className="prompt">{q.prompt}</p>
        {q.type === 'order' && <p className="meaning">{q.meaning}</p>}
        {q.sentence && q.type !== 'fix' && (
          <p className="sentence en">
            <RichText text={q.sentence} blank={q.type === 'blank' && r.text ? r.text : undefined} />
          </p>
        )}

        {q.type === 'mc' && <MultipleChoice q={q} r={r} setR={setR} result={result} />}
        {q.type === 'blank' && <Blank q={q} r={r} setR={setR} result={result} onEnter={check} />}
        {q.type === 'order' && <Order q={q} r={r} setR={setR} result={result} />}
        {q.type === 'fix' && <Fix q={q} r={r} setR={setR} result={result} onEnter={check} />}
      </div>

      {result === null ? (
        <button className="btn primary big" disabled={!canSubmit(q, r)} onClick={check}>
          확인
        </button>
      ) : (
        <div ref={feedbackRef} className={'feedback ' + (result ? 'right' : 'wrong')} role="status">
          <div className="feedback-head">
            <Mascot mood={result ? 'happy' : 'sad'} size={64} />
            <div>
              <p className="feedback-title">
                <span className="mark">{result ? '○' : '×'}</span> {result ? '정답이에요!' : '아쉬워요!'}
                {feedback?.gained > 0 && <span className="gain">+{feedback.gained}⭐</span>}
              </p>
              <p className="mascot-line">{feedback?.message}</p>
            </div>
          </div>
          {feedback?.mastered && <p className="mastered">🎓 오답노트 졸업!</p>}
          {!result && (
            <p className="answer-line">
              정답: <strong className="en">{correctAnswerText(q)}</strong>
            </p>
          )}
          <p className="explain">
            <RichText text={q.explanation} />
          </p>
          <button ref={nextRef} className="btn primary big" onClick={next}>
            {last ? '결과 보기' : '다음 문제 →'}
          </button>
        </div>
      )}
    </div>
  )
}
