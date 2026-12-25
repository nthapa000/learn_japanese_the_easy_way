// a mock exam: three timed papers, no marks until the end, and a rest between them
import {
  answer,
  begin,
  flag,
  go,
  hand,
  hear,
  late,
  newSit,
  over,
  PAPERS,
  paperSteps,
  report,
  weak,
  type Sit,
  EXAM_SITS,
  finished,
} from '@n5/core'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { loadExam } from '../data.ts'
import { Ask } from '../lesson/Ask.tsx'
import { Report } from '../lesson/Report.tsx'
import { saveExam } from '../offline.ts'
import { P } from '../platform.ts'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { store, type Store } from '../store.ts'

interface Ready {
  x: NonNullable<Awaited<ReturnType<typeof loadExam>>>
  db: Store | null
}

export function Component() {
  const { id = '' } = useParams()
  return <Exam key={id} id={id} />
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// which lesson a whole mock finishes when it is opened by its own address
const ROW: Record<string, string> = { x1: 'u36l01', x2: 'u36l03' }
const NAME: Record<string, string> = { x1: 'Mock exam 1', x2: 'Mock exam 2' }

function Exam({ id }: { id: string }) {
  // a lesson of the course, or a mock by its own name
  const row = EXAM_SITS[id]
  const set = row?.set ?? id
  const one = row?.paper
  const look = !!row?.look
  // a lesson and its mock are the same sitting
  const slot = one === undefined ? `exam-${set}` : `exam-${id}`
  const lesson = row && !look ? id : ROW[set]
  // the last finished mock is kept apart, so starting it again does not lose its report
  const done = `done-${set}`
  const [ready, setReady] = useState<Ready | 'none' | 'fail' | null>(null)
  const [sit, setSit] = useState<Sit | null>(null)
  const [now, setNow] = useState(Date.now)
  const [sound, setSound] = useState<'saving' | 'saved' | 'not'>('saving')
  // asked before a paper with gaps is given in
  const [sure, setSure] = useState(false)
  // the clock handed a paper in, which is said on the screen that follows
  const [out, setOut] = useState(false)
  const head = useRef<HTMLHeadingElement>(null)
  // the newest sitting, for events that come in between two drawings
  const last = useRef<Sit | null>(null)
  const db = useRef<Store | null>(null)
  // the exam's content, for the moment it is over
  const paper3 = useRef<Ready['x'] | null>(null)

  // every change is saved at once, and the last paper also goes into the log
  const keep = useCallback(
    (next: Sit) => {
      const was = last.current
      if (next === was) return
      if (was?.end && !next.end) setOut(Date.now() >= was.end)
      last.current = next
      setSit(next)
      const d = db.current
      if (!d) return
      const x = paper3.current
      if (!x || !was || over(was) || !over(next)) return void d.set(slot, next)
      // the end of a sitting is written whole, so a closed tab cannot keep half of it
      const lines: Parameters<Store['add']>[0][] = [{ kind: 'exam', item: set, data: { k: next.k, ans: next.ans } }]
      if (lesson) lines.push({ kind: 'lesson', item: lesson, data: { pass: true } })
      // the words behind the wrong answers come back tomorrow
      for (const { item, u } of weak(report(x.qs, next, set).wrong, x.words))
        lines.push({ kind: 'setting', item, data: { add: true, soon: true, u } })
      const sets = { [slot]: next, ...(one === undefined && { [done]: next }) }
      void d.commit(lines, sets, Date.now(), x.v)
    },
    [set, one, slot, done, lesson],
  )

  useEffect(() => {
    let off = false
    void (async () => {
      try {
        const [x, d] = await Promise.all([loadExam(set), store()])
        if (off) return
        // the practice papers are only sat one at a time
        if (!x || (set === 'x0' && one === undefined)) return setReady('none')
        db.current = d
        paper3.current = x
        // looking over reads the finished one, whatever is being sat now
        const old = d ? await d.get<Sit | null>(look ? done : slot, null) : null
        if (off) return
        last.current = old ?? newSit(Date.now(), one)
        setSit(last.current)
        keep(late(last.current, Date.now()))
        setReady({ x, db: d })
        void saveExam(x.qs)
          .catch(() => false)
          .then((ok) => !off && setSound(ok ? 'saved' : 'not'))
      } catch {
        if (!off) setReady('fail')
      }
    })()
    return () => {
      off = true
    }
  }, [set, one, slot, look, done, keep])

  const running = !!sit?.end
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setNow(Date.now())
      if (last.current) keep(late(last.current, Date.now()))
    }, 500)
    return () => clearInterval(t)
  }, [running, keep])

  const x = typeof ready === 'object' ? ready?.x : null
  const n = sit?.n ?? 0
  const k = sit?.k
  const steps = useMemo(() => {
    if (!x || k === undefined) return []
    return paperSteps(x.qs, set, k, n).map((s) => {
      // where the choices are spoken, the paper has only their numbers
      if (s.t !== 'pick' || !s.q.heard?.some((h) => /-o\d+$/.test(h))) return s
      return { ...s, opts: s.opts.map((o, i) => ({ id: o.id, en: `Choice ${i + 1}` })) }
    })
  }, [x, set, k, n])

  // looking a mock over finishes that lesson, once there is something to look at
  const seen = look && !!sit && over(sit) && typeof ready === 'object'
  useEffect(() => {
    const d = db.current
    if (!seen || !d) return
    void d.all().then((evs) => {
      if (!finished(evs).has(id))
        void d.add({ kind: 'lesson', item: id, data: { pass: true } }, Date.now(), paper3.current!.v)
    })
  }, [seen, id])

  const at = sit?.at ?? 0
  useEffect(() => {
    setSure(false)
    head.current?.focus()
  }, [n, at, running])

  if (ready === 'none' || ready === 'fail')
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose="sleep" size={160} />
        <h1>{ready === 'none' ? 'There is no such exam' : 'The exam could not load'}</h1>
        {ready === 'fail' && (
          <button type="button" className="btn w-full" onClick={() => location.reload()}>
            Try again
          </button>
        )}
        <Link className="btn btn-main w-full" to="/">
          Go home
        </Link>
      </main>
    )

  if (!ready || !sit) return <main className="page" aria-busy="true" />

  if (over(sit))
    return (
      <Report
        r={report(ready.x.qs, sit, set)}
        words={ready.x.words}
        head={head}
        out={out}
        {...(!look && {
          again: () => {
            setOut(false)
            keep(newSit(Date.now(), one))
          },
        })}
      />
    )

  if (look)
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose="point" size={160} />
        <h1>Sit {NAME[set]} first</h1>
        <p>Its report and the questions you missed will be here.</p>
        <Link className="btn btn-main w-full" to={`/exam/${ROW[set]}`}>
          Go to {NAME[set]}
        </Link>
      </main>
    )

  const paper = PAPERS[sit.n]!
  const ear = paper.name === 'Listening'

  if (!sit.end)
    return (
      <main className="page">
        <Link to="/" className="btn-bare self-start" aria-label="Leave the exam">
          <Icon n="close" />
        </Link>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h1 ref={head} tabIndex={-1} className="outline-none">
            {one === undefined ? ready.x.title : 'Timed paper'}
          </h1>
          {out && (
            <p role="status" className="font-semibold">
              Time ran out, so the last paper was handed in.
            </p>
          )}
          <p className="font-head text-xl">
            {one === undefined && `Paper ${sit.n + 1} of 3: `}
            {paper.name}, {paper.min} minutes
          </p>
          <p>
            {one === undefined && sit.n ? 'Rest as long as you like. This pause is not timed. ' : ''}
            {ear
              ? 'Each talk plays by itself, once, and you cannot go back. Turn your sound on.'
              : 'No marks are shown until the end. The clock keeps running if you leave.'}
          </p>
          <p role="status" className="text-mute">
            {sound === 'saving'
              ? 'Saving the sound for offline use.'
              : sound === 'saved'
                ? 'The sound is saved. You can sit this offline.'
                : 'The sound is not saved, so stay online.'}
          </p>
          <button
            type="button"
            className="btn btn-main w-full"
            onClick={() => {
              // the clock is drawn from this moment, not from before the rest
              const t = Date.now()
              setNow(t)
              keep(begin(sit, t))
            }}
          >
            Start the {paper.name.toLowerCase()} paper
          </button>
        </div>
      </main>
    )

  const s = steps[sit.at]!
  // the exam only chooses
  if (s.t !== 'pick' && s.t !== 'part' && s.t !== 'star') return null
  const final = sit.at === steps.length - 1
  const open = steps.filter((q) => sit.ans[q.id] === undefined).length
  const left = sit.end - now

  // the answer of the moment, not of the last drawing
  const change = (f: (t: Sit) => Sit) => keep(f(late(last.current!, Date.now())))
  const give = () => {
    // the listening paper cannot be gone back over, so there is nothing to ask
    if (open && !sure && !ear) return setSure(true)
    P.audio.stop()
    keep(hand(sit))
  }
  const onward = (e: FormEvent) => {
    e.preventDefault()
    if (final) return give()
    P.audio.stop()
    change((t) => go(t, t.at + 1))
  }

  return (
    <form className="page" onSubmit={onward}>
      <header className="flex flex-wrap items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Leave the exam">
          <Icon n="close" />
        </Link>
        <span className="flex-1 font-head font-semibold">{paper.name}</span>
        <span role="timer" aria-label="Time left" className="font-head text-xl font-bold tabular-nums">
          {clock(left)}
        </span>
      </header>
      {/* said once, not every second */}
      <p role="status" className={left <= 5 * 60_000 ? 'text-center font-head font-semibold' : 'sr-only'}>
        {left <= 60_000 ? 'Less than 1 minute left' : left <= 5 * 60_000 ? 'Less than 5 minutes left' : ''}
      </p>
      <main className="flex flex-1 flex-col gap-4">
        <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
          Question {sit.at + 1} of {steps.length}
        </h1>
        <p>{s.ask}</p>
        <div key={s.id}>
          <Ask
            s={s}
            phase="ask"
            val={sit.ans[s.id] ?? null}
            missed={null}
            onVal={(i) => typeof i === 'number' && change((t) => answer(t, s.id, i, Date.now()))}
            ear={ear ? { played: sit.heard.includes(s.id), start: () => change((t) => hear(t, s.id)) } : undefined}
          />
        </div>
        {!ear && (
          <>
            <button
              type="button"
              className="btn self-center"
              aria-pressed={sit.flags.includes(s.id)}
              onClick={() => change((t) => flag(t, s.id))}
            >
              <Icon n="star" fill={sit.flags.includes(s.id)} /> {sit.flags.includes(s.id) ? 'Flagged' : 'Flag'}
            </button>
            <details>
              <summary className="touch flex items-center justify-center font-head font-semibold">
                All questions
              </summary>
              <ol className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2">
                {steps.map((q, i) => {
                  const has = sit.ans[q.id] !== undefined
                  const mark = sit.flags.includes(q.id)
                  return (
                    <li key={q.id}>
                      <button
                        type="button"
                        className={`touch w-full px-1 font-head font-bold ${has ? 'bg-main text-on' : 'bg-card'} aria-[current=step]:underline aria-[current=step]:decoration-4 aria-[current=step]:underline-offset-4`}
                        aria-current={i === sit.at ? 'step' : undefined}
                        aria-label={`Question ${i + 1}, ${has ? 'answered' : 'no answer'}${mark ? ', flagged' : ''}`}
                        onClick={() => change((t) => go(t, i))}
                      >
                        {i + 1}
                        {mark && '*'}
                      </button>
                    </li>
                  )
                })}
              </ol>
              <button type="button" className="btn mt-3 w-full" onClick={give}>
                Finish this paper
              </button>
            </details>
          </>
        )}
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        <p role="status" className={sure && open ? 'text-center' : 'sr-only'}>
          {sure && open ? `${open} without an answer. Press finish once more to give the paper in.` : ''}
        </p>
        <div className="flex gap-3">
          {!ear && (
            <button
              type="button"
              className="btn"
              disabled={!sit.at}
              onClick={() => change((t) => go(t, t.at - 1))}
              aria-label="Previous question"
            >
              <Icon n="back" />
            </button>
          )}
          {/* a double tap must not skip a talk, which cannot be gone back to */}
          <button type="submit" className="btn btn-main flex-1" onClick={(e) => e.detail > 1 && e.preventDefault()}>
            {final ? 'Finish this paper' : 'Next'}
          </button>
        </div>
      </footer>
    </form>
  )
}
