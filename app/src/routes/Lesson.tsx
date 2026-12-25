import {
  dayOf,
  given,
  act,
  checkLesson,
  checkLines,
  testCheck,
  judge,
  newLesson,
  examSteps,
  restore,
  results,
  streakUp,
  type Act,
  type Play,
  type Step,
  noteFor,
  noteOf,
  ladderLine,
  ladderOf,
} from '@n5/core'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { loadLesson } from '../data.ts'
import { Feedback } from '../lesson/Feedback.tsx'
import { useAuto } from '../lesson/auto.ts'
import { why } from '../lesson/why.ts'
import { useStepFocus } from '../lesson/focus.ts'
import { Ladder } from '../lesson/LadderLater.tsx'
import { Ask, type Answer } from '../lesson/Ask.tsx'
import { Cant } from '../lesson/Cant.tsx'
import { Echo } from '../lesson/Echo.tsx'
import { say } from '../lesson/Hear.tsx'
import { Match } from '../lesson/Match.tsx'
import { Meet } from '../lesson/Meet.tsx'
import { NoteButton } from '../lesson/Note.tsx'
import { Keep, Why } from '../lesson/Why.tsx'
import { poseFor } from '../moment.ts'
import { Buddy } from '../parts/Buddy.tsx'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { Summary } from '../parts/Summary.tsx'
import { saveUnits } from '../offline.ts'
import { P } from '../platform.ts'
import { store, type Store } from '../store.ts'

interface Ready {
  d: NonNullable<Awaited<ReturnType<typeof loadLesson>>>
  steps: Step[]
  // the writing pad, loaded only for a lesson that has something to write
  Write: typeof import('../lesson/Write.tsx').Write | null
  db: Store | null
  // checks finished here before, so that another try asks other questions
  n: number
}
interface Saved {
  v: string
  n?: number
  acts: Act[]
}

export function Component() {
  const { id = '' } = useParams()
  return <Lesson key={id} id={id} />
}

function Lesson({ id }: { id: string }) {
  const [ready, setReady] = useState<Ready | 'none' | 'fail' | null>(null)
  const [acts, setActs] = useState<Act[]>([])
  const [val, setVal] = useState<Answer>(null)
  // the writing step the learner went on to do from memory
  const [unaided, setUnaided] = useState('')
  const [missed, setMissed] = useState<Answer>(null)
  // the streak's new length if this lesson adds to it, 0 if not, null until known
  const [up, setUp] = useState<number | null>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    let off = false
    void (async () => {
      const d = await loadLesson(id).catch(() => 'fail' as const)
      if (!d || d === 'fail') return void (!off && setReady(d ?? 'none'))
      // not awaited: the lesson starts while this unit and the next are saved
      void saveUnits(d.u.n).catch(() => {})
      const db = await store()
      const old = await db?.get<Saved | null>(`play:${id}`, null)
      const evs = d.row.kind === 'check' && db ? await db.all() : []
      // a test-out's own lines have the score, the lines it marks done do not
      const n = evs.filter((e) => e.kind === 'lesson' && e.item === id && e.data.all !== undefined).length
      if (off) return
      setActs(old && old.v === d.v && (old.n ?? 0) === n ? old.acts : [])
      const seed = n ? `${id}:${n}` : id
      const steps = d.exam
        ? examSteps(d.exam, d.row.id)
        : d.span
          ? testCheck(d.span, d.pool, seed)
          : d.row.kind === 'check'
            ? checkLesson(d.u, d.pool, seed)
            : newLesson(d.row, d.u, d.pool)
      // it comes with the lesson, so that no step waits for it half way through
      const pad = steps.some((x) => x.t === 'trace')
        ? await import('../lesson/Write.tsx').catch(() => 'fail' as const)
        : null
      if (off) return
      if (pad === 'fail') return setReady('fail')
      setReady({ d, steps, Write: pad?.Write ?? null, db, n })
    })()
    return () => {
      off = true
      P.audio.stop()
    }
  }, [id])

  const play = ready && typeof ready === 'object' ? restore(ready.steps, acts) : null
  const at = play?.at
  const phase = play?.phase
  useStepFocus(form, head, at, phase)
  // `next` is made further down, once the lesson has loaded
  const next = useRef(() => {})
  // a grammar answer has a note to read, so it waits like any sheet with something on it
  const note = ready && typeof ready === 'object' ? noteFor([ready.d.u], play) : null
  // the note offered after a miss, also when the second try was right
  const missedOne = play && (phase === 'wrong' || (phase === 'right' && missed !== null)) ? play.steps[play.at] : null
  const asked = ready && typeof ready === 'object' && missedOne ? noteOf([ready.d.u], missedOne.item) : null
  // missed by ear: the line can be taken again, step by step, once no try is left to spoil
  const heard = ready && typeof ready === 'object' && missedOne ? ladderOf([ready.d.u], missedOne) : null
  const stray = useAuto(phase, at, !!why(play) || !!note || !!asked || !!heard, () => next.current())

  if (ready === 'fail')
    return (
      <main className="page justify-center text-center">
        <h1>The lesson did not load</h1>
        <p>Check the connection.</p>
        <button type="button" className="btn btn-main" onClick={() => location.reload()}>
          Try again
        </button>
      </main>
    )
  if (ready === 'none')
    return (
      <main className="page justify-center text-center">
        <h1>That lesson is not here</h1>
        <Link className="btn btn-main" to="/">
          Go home
        </Link>
      </main>
    )
  if (!ready || !play)
    return (
      <main className="page justify-center text-center">
        <h1>Lesson</h1>
        <p role="status">Loading</p>
      </main>
    )

  const { d, db, Write } = ready
  const s = play.steps[play.at]

  const step = (a: Act) => {
    const next = [...acts, a]
    const p: Play = act(play, a)
    setActs(next)
    const swap = a === 'noEar' || a === 'noVoice'
    // the button that was pressed is gone, so the new question takes the keyboard
    if (swap) queueMicrotask(() => head.current?.focus())
    if (p.at !== play.at || swap) {
      setVal(null)
      setMissed(null)
      P.audio.stop()
    }
    if (!db) return
    if (p.phase !== 'done') return void db.set(`play:${id}`, { v: d.v, n: ready.n, acts: next })
    // read before the write, so this lesson is not yet counted
    void db
      .all()
      .then((evs) => setUp(streakUp(evs, dayOf(Date.now(), new Date().getTimezoneOffset()))))
      .catch(() => setUp(0))
    const lines = d.row.kind === 'check' ? checkLines(p, id, d.span ?? [d.u], !!d.span) : results(p, id)
    void db.finish(lines, `play:${id}`, Date.now(), d.v)
  }

  next.current = () => step('next')

  // the answer is kept as the learner gave it, with what it was about
  const dispute = () => {
    if (!db || !s || s.t === 'meet' || s.t === 'echo' || s.t === 'trace' || s.t === 'match' || missed === null) return
    const said = given(s, missed)
    void db.add(
      { kind: 'setting', item: s.item, skill: s.skill, data: { said, step: s.id, lesson: id } },
      Date.now(),
      d.v,
    )
    const f = form.current
    ;(
      f?.querySelector('input') ??
      f?.querySelector<HTMLElement>('button[type=submit]:enabled') ??
      head.current
    )?.focus()
  }

  // the scene lesson of a unit is played in the theatre
  if (d.row.kind === 'story') return <Navigate to={`/story/${id}`} replace />

  if (d.row.kind === 'use') return <Navigate to={`/use/${id}`} replace />

  // an address can name a lesson with nothing to ask
  if (!ready.steps.length)
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose="sleep" size={160} />
        <h1>Not built yet</h1>
        <p>This scene and game part is coming.</p>
        <Link className="btn btn-main w-full" to="/">
          Go home
        </Link>
      </main>
    )
  if (!s) {
    const kind = d.span ? 'test' : d.row.kind === 'check' ? 'check' : 'lesson'
    return <Summary play={play} title={d.row.title} kind={kind} saved={!!db} up={db ? up : 0} />
  }

  const open = play.phase === 'ask' || play.phase === 'hint'
  // these two are practice and are never marked
  const check = s.t !== 'meet' && s.t !== 'echo' && s.t !== 'trace' && s.t !== 'match' && open
  const unjoined = s.t === 'match' && !(Array.isArray(val) && val.length === s.pairs.length)
  const empty = val === null || val === '' || (Array.isArray(val) && !val.length)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (stray()) return
    if (s.t === 'trace' || s.t === 'echo') return step('skip')
    if (s.t === 'match') return void (!unjoined && step('skip'))
    if (s.t === 'meet' || !open) return step('next')
    if (empty || val === missed) return
    const right = judge(s, val)
    P.haptic(right ? 'good' : 'miss')
    // whatever is being said ends here, also with the effects off
    P.audio.stop()
    say(right ? 'fx/right' : 'fx/wrong')
    if (!right) setMissed(val)
    step(right ? 'ok' : 'bad')
  }

  return (
    <form ref={form} className="page" onSubmit={submit}>
      <header className="flex items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Leave the lesson">
          <Icon n="close" />
        </Link>
        <Lanterns done={play.at} all={play.steps.length} label="Lesson progress" />
      </header>
      <main className="flex flex-1 flex-col gap-4">
        <Buddy pose={poseFor(s, play.phase)}>
          <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
            {s.t === 'meet' ? 'Something new' : unaided === s.id ? 'Write it' : s.ask}
          </h1>
        </Buddy>
        <div key={s.id} className="rise">
          {s.t === 'meet' ? (
            <Meet s={s} u={d.u} />
          ) : s.t === 'echo' ? (
            <Echo s={s} />
          ) : s.t === 'trace' ? (
            Write && (
              <Write s={s} strokes={d.u.strokes} onDone={() => setVal('drawn')} onMemory={() => setUnaided(s.id)} />
            )
          ) : s.t === 'match' ? (
            <Match s={s} val={Array.isArray(val) ? val : []} onVal={setVal} />
          ) : (
            <Ask s={s} phase={play.phase} val={val} missed={missed} onVal={setVal} />
          )}
        </div>
        {play.phase === 'ask' && (
          <div className="flex flex-wrap justify-center gap-x-4">
            <Cant s={s} on={step} />
          </div>
        )}
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        {/* capped, so large text cannot push the question off the screen */}
        <div tabIndex={play.phase === 'ask' ? undefined : 0} className="max-h-[40vh] overflow-y-auto">
          {asked ? (
            <Why key={`why-${s.id}`} n={asked} play={play} />
          ) : (
            note && <NoteButton key={`note-${s.id}`} {...note} />
          )}
          <div aria-live="polite">
            {s.t !== 'meet' && s.t !== 'echo' && s.t !== 'trace' && s.t !== 'match' && (
              <Feedback s={s} phase={play.phase} missed={missed} onDispute={db ? dispute : undefined} />
            )}
          </div>
          {heard && (
            <Ladder
              key={`ear-${s.id}`}
              line={heard}
              onDone={db ? () => void db.add(ladderLine(heard.item), Date.now(), d.v) : undefined}
            />
          )}
          {asked && db && <Keep key={`keep-${s.id}`} item={asked.item} db={db} v={d.v} />}
        </div>
        <button
          type="submit"
          className="btn btn-main w-full"
          disabled={unjoined || (check && (empty || val === missed))}
        >
          {check ? 'Check' : s.t === 'trace' && val !== 'drawn' ? 'Skip writing' : 'Continue'}
        </button>
      </footer>
    </form>
  )
}
