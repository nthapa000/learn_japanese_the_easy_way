// the particle switchyard: set the switch to the particle that fits. A wrong one is read back to you
import {
  act,
  judge,
  plain,
  reach,
  restore,
  results,
  saidAs,
  score,
  switchSents,
  switchSteps,
  type Act,
  type Part,
} from '@n5/core'
import type { Sent } from '@n5/content'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { loadUnits } from '../data.ts'
import { useNumbers } from '../lesson/Ask.tsx'
import { useAuto } from '../lesson/auto.ts'
import { Feedback } from '../lesson/Feedback.tsx'
import { useStepFocus } from '../lesson/focus.ts'
import { say } from '../lesson/Hear.tsx'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { P } from '../platform.ts'
import { store, type Store } from '../store.ts'

interface Ready {
  sents: Sent[]
  db: Store | null
  v: string
}

async function load(): Promise<Ready> {
  const db = await store()
  const evs = db ? await db.all() : []
  const { units, v } = await loadUnits(reach(evs))
  const taken = new Set(evs.flatMap((e) => (e.kind === 'lesson' && e.item ? [e.item] : [])))
  return { sents: switchSents(units, taken), db, v }
}

export function Component() {
  const [ready, setReady] = useState<Ready | 'fail' | null>(null)
  const [seed, setSeed] = useState(() => `${Date.now()}`)

  useEffect(() => {
    let off = false
    void load()
      .catch(() => 'fail' as const)
      .then((r) => !off && setReady(r))
    return () => {
      off = true
      P.audio.stop()
    }
  }, [])

  if (ready === 'fail')
    return (
      <Note title="The switchyard did not open" text="Check the connection.">
        <button type="button" className="btn btn-main w-full" onClick={() => location.reload()}>
          Try again
        </button>
      </Note>
    )
  if (!ready)
    return (
      <main className="page justify-center text-center">
        <h1>Particle switchyard</h1>
        <p role="status">Loading</p>
      </main>
    )
  if (!ready.sents.length)
    return <Note title="No trains yet" text="The switchyard opens after the first lesson of unit 9." />
  return <Round key={seed} seed={seed} {...ready} again={() => setSeed(`${Date.now()}`)} />
}

function Note({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <main className="page items-center justify-center text-center">
      <Chochi pose="sleep" size={140} />
      <h1>{title}</h1>
      <p className="text-xl">{text}</p>
      {children}
      <Link className="btn w-full" to="/">
        Go home
      </Link>
    </main>
  )
}

// no clip holds a wrong sentence, so the device voice reads it
const sayWrong = (s: Part, i: number) => say(`said/${s.snd}`, plain(saidAs(s, i)))

function Round({ sents, db, v, seed, again }: Ready & { seed: string; again: () => void }) {
  const steps = useMemo(() => switchSteps(sents, seed), [sents, seed])
  const [acts, setActs] = useState<Act[]>([])
  const [missed, setMissed] = useState<number | null>(null)
  // the step whose right sentence was asked for, which the screen then does not leave by itself
  const [heard, setHeard] = useState<number | null>(null)
  const points = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const next = useRef(() => {})

  const play = restore(steps, acts)
  const s = play.steps[play.at] as Part | undefined
  const open = play.phase === 'ask' || play.phase === 'hint'
  useStepFocus(form, head, play.at, play.phase)
  const stray = useAuto(play.phase, play.at, heard === play.at, () => next.current())

  const step = (a: Act) => {
    const p = act(play, a)
    setActs([...acts, a])
    if (p.at === play.at) return
    setMissed(null)
    P.audio.stop()
    // one line for a finished round, so the day counts. Points need a pass. Reviews are left as they were
    if (p.phase === 'done')
      void db?.add(
        { kind: 'lesson', item: 'game_particle', data: results(p, 'game_particle').at(-1)!.data },
        Date.now(),
        v,
      )
  }
  next.current = () => step('next')

  // on a short phone the footer would cover the switches, which are needed for the second try
  useEffect(() => {
    if (missed !== null && open) points.current?.scrollIntoView({ block: 'nearest' })
  }, [missed, open])

  const answer = (i: number) => {
    if (!s || !open || i === missed) return
    const right = judge(s, i)
    P.haptic(right ? 'good' : 'miss')
    if (right) say('fx/right')
    else {
      setMissed(i)
      sayWrong(s, i)
    }
    step(right ? 'ok' : 'bad')
  }
  useNumbers(s && open ? s.opts.length : 0, missed, answer)

  if (!s) {
    const { right, all } = score(play)
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose="cheer" size={160} sway />
        <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
          Round done
        </h1>
        <p className="text-xl">
          {right} of {all} right at the first try.
        </p>
        <button type="button" className="btn btn-main w-full" onClick={again}>
          Another round
        </button>
        <Link className="btn w-full" to="/">
          Go home
        </Link>
      </main>
    )
  }

  const done = !open
  // where the points are set: the fitting track once it is over, else the last one tried
  const set = done ? s.ans : missed
  // until it is put right, the line on the card is what was said
  const said = play.phase === 'right' ? null : missed
  const gap = said ?? (done ? s.ans : null)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!stray() && done) step('next')
  }

  return (
    <form ref={form} className="page" onSubmit={submit}>
      <header className="flex items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Leave the switchyard">
          <Icon n="close" />
        </Link>
        <Lanterns done={play.at} all={play.steps.length} label="Switchyard progress" />
      </header>
      <main className="flex flex-1 flex-col gap-4">
        <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
          Set the switch
        </h1>
        <div key={s.id} className="rise flex flex-col gap-4">
          <div className="card flex flex-col items-center gap-3 border-2 border-ink text-center">
            {said !== null && (
              <div className="flex flex-wrap items-center justify-center gap-x-3">
                <p className="font-head font-semibold text-miss">You said</p>
                <button type="button" className="btn-bare underline" onClick={() => sayWrong(s, said)}>
                  <Icon n="play" fill /> Hear it again
                </button>
              </div>
            )}
            <p lang="ja" data-line className="text-2xl">
              <Ja m={s.before} gap part />
              <span className="mx-1 inline-block min-w-12 border-b-4 border-ink">
                {gap === null ? (
                  <span className="sr-only" lang="en">
                    blank
                  </span>
                ) : (
                  <Ja m={s.opts[gap]!} still part />
                )}
              </span>{' '}
              <Ja m={s.after} gap part />
            </p>
            {s.q.en && (
              <div>
                <Meaning en={s.q.en} {...(s.q.hi && { hi: s.q.hi })} {...(s.q.of && { of: s.q.of })} cls="text-xl" />
              </div>
            )}
            {done && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setHeard(play.at)
                  say(s.snd!)
                }}
              >
                <Icon n="play" fill /> Hear it right
              </button>
            )}
          </div>
          <Track n={s.opts.length} set={set} good={done} />
          {/* sized in rem, so large text wraps them */}
          <div
            ref={points}
            role="group"
            aria-label="Switches"
            className="scroll-mb-28 grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-3"
          >
            {s.opts.map((o, i) => {
              const good = done && i === s.ans
              const bad = i === missed
              const look = good
                ? 'bg-good-bg !border-good text-good pop'
                : bad
                  ? 'bg-miss-bg !border-miss text-miss shake'
                  : `bg-card ${done ? 'opacity-50' : ''}`
              return (
                <button
                  key={o}
                  type="button"
                  disabled={done || bad}
                  onClick={() => answer(i)}
                  className={`touch flex flex-col items-center gap-1 px-1 py-3 disabled:!opacity-100 ${look}`}
                >
                  <span lang="ja" className="text-2xl">
                    {o}
                  </span>
                  {good && <Icon n="check" />}
                  {bad && <Icon n="cross" />}
                  {(good || bad) && <span className="sr-only">{good ? 'Right answer' : 'Not this one'}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        {/* capped, so large text cannot push the question off the screen */}
        <div tabIndex={play.phase === 'ask' ? undefined : 0} className="max-h-[40vh] overflow-y-auto">
          <div aria-live="polite" className="flex flex-col gap-2">
            {/* the card shows it to the eye, and this says it to a screen reader */}
            {said !== null && (
              <p className="sr-only">
                You said <span lang="ja">{plain(saidAs(s, said))}</span>
              </p>
            )}
            <Feedback s={s} phase={play.phase} missed={missed} />
          </div>
        </div>
        {done && (
          <button type="submit" className="btn btn-main w-full">
            Continue
          </button>
        )}
      </footer>
    </form>
  )
}

// one line coming in, one branch for each switch. The train takes the branch that is set
function Track({ n, set, good }: { n: number; set: number | null; good: boolean }) {
  const end = (i: number) => (200 * (i + 0.5)) / n
  const tone = good ? 'var(--good)' : 'var(--miss)'
  return (
    <svg viewBox="0 0 200 56" className="mx-auto h-14 w-full max-w-80" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <path
          key={i}
          d={`M100 4v12C100 36 ${end(i)} 32 ${end(i)} 54`}
          fill="none"
          stroke="var(--line)"
          strokeWidth="4"
        />
      ))}
      {set !== null && (
        <path d={`M100 4v12C100 36 ${end(set)} 32 ${end(set)} 54`} fill="none" stroke={tone} strokeWidth="5" />
      )}
      <rect
        x="-8"
        y="-8"
        width="16"
        height="16"
        rx="4"
        fill="var(--sun)"
        stroke="var(--ink)"
        strokeWidth="2"
        style={{
          transform: `translate(${set === null ? 100 : end(set)}px, ${set === null ? 10 : 46}px)`,
          transition: 'transform .4s ease',
        }}
      />
    </svg>
  )
}
