import { act, checkLesson, judge, newLesson, restore, results, score, type Act, type Play, type Step } from '@n5/core'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { loadLesson } from '../data.ts'
import { Ask, type Answer } from '../lesson/Ask.tsx'
import { say } from '../lesson/Hear.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meet } from '../lesson/Meet.tsx'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { P } from '../platform.ts'
import { store, type Store } from '../store.ts'

interface Ready {
  d: NonNullable<Awaited<ReturnType<typeof loadLesson>>>
  steps: Step[]
  db: Store | null
}
interface Saved {
  v: string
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
  const [missed, setMissed] = useState<Answer>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    let off = false
    void (async () => {
      const d = await loadLesson(id).catch(() => 'fail' as const)
      if (!d || d === 'fail') return void (!off && setReady(d ?? 'none'))
      const db = await store()
      const old = await db?.get<Saved | null>(`play:${id}`, null)
      if (off) return
      setActs(old && old.v === d.v ? old.acts : [])
      const steps = d.row.kind === 'check' ? checkLesson(d.u, d.pool, d.row.id) : newLesson(d.row, d.u, d.pool)
      setReady({ d, steps, db })
    })()
    return () => {
      off = true
      P.audio.stop()
    }
  }, [id])

  const play = ready && typeof ready === 'object' ? restore(ready.steps, acts) : null
  const at = play?.at
  const phase = play?.phase
  // the keyboard goes where the next thing to do is
  useEffect(() => {
    const f = form.current
    if (!f) return
    const to =
      phase === 'right' || phase === 'wrong'
        ? f.querySelector<HTMLElement>('button[type=submit]')
        : (f.querySelector<HTMLElement>('input') ??
          (phase === 'hint' ? f.querySelector<HTMLElement>('main button[aria-pressed]:enabled') : null) ??
          head.current)
    to?.focus()
  }, [at, phase])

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

  const { d, db } = ready
  const s = play.steps[play.at]

  const step = (a: Act) => {
    const next = [...acts, a]
    const p: Play = act(play, a)
    setActs(next)
    if (p.at !== play.at) {
      setVal(null)
      setMissed(null)
      P.audio.stop()
    }
    if (!db) return
    if (p.phase !== 'done') return void db.set(`play:${id}`, { v: d.v, acts: next })
    void db.finish(results(p, id), `play:${id}`, Date.now(), d.v)
  }

  // scenes and games are not built, so there is nothing to finish yet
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
  if (!s) return <Summary play={play} title={d.row.title} />

  const open = play.phase === 'ask' || play.phase === 'hint'
  const check = s.t !== 'meet' && s.t !== 'trace' && open
  const empty = val === null || val === '' || (Array.isArray(val) && !val.length)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (s.t === 'trace') return step('skip')
    if (s.t === 'meet' || !open) return step('next')
    if (empty || val === missed) return
    const right = judge(s, val)
    P.haptic(right ? 'good' : 'miss')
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
        <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
          {s.t === 'meet' ? 'Something new' : s.ask}
        </h1>
        <div key={s.id} className="rise">
          {s.t === 'meet' ? (
            <Meet s={s} u={d.u} />
          ) : s.t === 'trace' ? (
            <div className="card flex flex-col items-center gap-2 text-center">
              {s.guide ? (
                <span lang="ja" className="text-8xl" style={{ fontFamily: 'var(--font-klee)' }}>
                  {s.ch}
                </span>
              ) : (
                <p className="text-2xl">{s.q.en}</p>
              )}
              <p>The writing pad is not built yet. Draw it with a finger in the air, then continue.</p>
            </div>
          ) : (
            <Ask s={s} phase={play.phase} val={val} missed={missed} onVal={setVal} />
          )}
        </div>
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        <div aria-live="polite">{s.t !== 'meet' && s.t !== 'trace' && <Feedback s={s} phase={play.phase} />}</div>
        <button type="submit" className="btn btn-main w-full" disabled={check && (empty || val === missed)}>
          {check ? 'Check' : 'Continue'}
        </button>
      </footer>
    </form>
  )
}

// Japanese keeps its reading above it and is read in a Japanese voice; the rest is plain
const answerText = (t: string) =>
  /[ぁ-ヿ一-龥]/.test(t) ? <Ja m={t} furi="on" className="text-xl" /> : <span className="text-xl">{t}</span>

function Feedback({ s, phase }: { s: Exclude<Step, { t: 'meet' | 'trace' }>; phase: Play['phase'] }) {
  if (phase === 'ask') return null
  const answer = s.t === 'pick' ? (s.opts[s.ans]!.m ?? s.opts[s.ans]!.en!) : s.show
  const tone = phase === 'right' ? 'bg-good-bg text-good' : 'bg-miss-bg text-miss'
  return (
    <div className={`rounded-2xl p-3 ${tone}`}>
      <p className="font-head text-lg font-bold">
        {phase === 'right' ? 'Right' : phase === 'hint' ? 'Not quite. Try once more.' : 'Here is the answer'}
      </p>
      {phase === 'wrong' && <p>{answerText(answer)}</p>}
      {/* the memory aid names the answer, so it waits until the question is over */}
      {phase !== 'hint' && s.why && <p>{s.why}</p>}
    </div>
  )
}

function Summary({ play, title }: { play: Play; title: string }) {
  const { right, all } = score(play)
  const pass = results(play, '').at(-1)!.data.pass
  return (
    <main className="page items-center justify-center text-center">
      <Chochi pose={pass ? 'cheer' : 'think'} size={160} sway />
      <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
        {pass ? 'Lesson done' : 'Nearly there'}
      </h1>
      <p className="text-xl">{title}</p>
      {all > 0 && (
        <p className="text-xl">
          {right} of {all} right on the first try
        </p>
      )}
      {!pass && <p>Do it once more to light this lantern.</p>}
      <Link className="btn btn-main w-full" to="/">
        Continue
      </Link>
    </main>
  )
}
