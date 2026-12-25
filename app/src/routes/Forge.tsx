// the て form forge: drop a verb in the furnace of its group, then hammer the ending
import {
  act,
  forgeForms,
  forgeSteps,
  FURNACES,
  judge,
  reach,
  restore,
  results,
  score,
  type Act,
  type Ask as Q,
  type Forms,
} from '@n5/core'
import type { Word } from '@n5/content'
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { loadUnits } from '../data.ts'
import { Ask, useNumbers, type Answer } from '../lesson/Ask.tsx'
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
  forms: Forms[]
  words: Word[]
  db: Store | null
  v: string
}

async function load(): Promise<Ready> {
  const db = await store()
  const evs = db ? await db.all() : []
  const { units, v } = await loadUnits(reach(evs))
  const taken = new Set(evs.flatMap((e) => (e.kind === 'lesson' && e.item ? [e.item] : [])))
  return { forms: forgeForms(units, taken), words: units.flatMap((u) => u.words), db, v }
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
      <Note title="The forge did not open" text="Check the connection.">
        <button type="button" className="btn btn-main w-full" onClick={() => location.reload()}>
          Try again
        </button>
      </Note>
    )
  if (!ready)
    return (
      <main className="page justify-center text-center">
        <h1>
          <span lang="ja">て</span>-form forge
        </h1>
        <p role="status">Loading</p>
      </main>
    )
  if (!ready.forms.length)
    return <Note title="The forge is still cold" text="It opens after the first て form lesson, in unit 21." />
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

function Round({ forms, words, db, v, seed, again }: Ready & { seed: string; again: () => void }) {
  const steps = useMemo(() => forgeSteps(forms, words, seed), [forms, words, seed])
  const [acts, setActs] = useState<Act[]>([])
  const [val, setVal] = useState<Answer>(null)
  const [missed, setMissed] = useState<Answer>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const next = useRef(() => {})

  const play = restore(steps, acts)
  const s = play.steps[play.at] as Extract<Q, { t: 'pick' | 'type' }> | undefined
  const open = play.phase === 'ask' || play.phase === 'hint'
  const furnace = s?.t === 'pick'
  useStepFocus(form, head, play.at, play.phase)
  const stray = useAuto(play.phase, play.at, false, () => next.current())

  const step = (a: Act) => {
    const p = act(play, a)
    setActs([...acts, a])
    if (p.at === play.at) return
    setVal(null)
    setMissed(null)
    P.audio.stop()
    // one line for a finished round, so the day counts. Points need a pass. Reviews are left as they were
    if (p.phase === 'done')
      void db?.add({ kind: 'lesson', item: 'game_te', data: results(p, 'game_te').at(-1)!.data }, Date.now(), v)
  }
  next.current = () => step('next')

  const answer = (a: number | string) => {
    if (!s || !open || a === missed) return
    const right = judge(s, a)
    P.haptic(right ? 'good' : 'miss')
    say(right ? 'fx/right' : 'fx/wrong')
    setVal(a)
    if (!right) setMissed(a)
    step(right ? 'ok' : 'bad')
  }
  useNumbers(furnace && open ? FURNACES.length : 0, missed, answer)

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

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (stray()) return
    if (!open) return step('next')
    if (typeof val === 'string' && val) answer(val)
  }

  return (
    <form ref={form} className="page" onSubmit={submit}>
      <header className="flex items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Leave the forge">
          <Icon n="close" />
        </Link>
        <Lanterns done={play.at} all={play.steps.length} label="Forge progress" />
      </header>
      <main className="flex flex-1 flex-col gap-4">
        <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
          {s.ask}
        </h1>
        <div key={s.id} className="rise flex flex-col gap-4">
          {s.t === 'pick' ? (
            <Furnaces s={s} phase={play.phase} missed={missed} onDrop={answer} />
          ) : (
            <>
              <Anvil struck={!open} />
              <Ask s={s} phase={play.phase} val={val} missed={missed} onVal={setVal} />
            </>
          )}
        </div>
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        {/* capped, so large text cannot push the question off the screen */}
        <div tabIndex={play.phase === 'ask' ? undefined : 0} className="max-h-[40vh] overflow-y-auto">
          <div aria-live="polite">
            <Feedback s={s} phase={play.phase} missed={missed} />
          </div>
        </div>
        {!(furnace && open) && (
          <button type="submit" className="btn btn-main w-full" disabled={open && (!val || val === missed)}>
            {open ? 'Strike' : 'Continue'}
          </button>
        )}
      </footer>
    </form>
  )
}

interface FurnaceProps {
  s: Extract<Q, { t: 'pick' }>
  phase: ReturnType<typeof restore>['phase']
  missed: Answer
  onDrop: (i: number) => void
}

// tap a furnace, press 1 to 3, or drag the verb into it
function Furnaces({ s, phase, missed, onDrop }: FurnaceProps) {
  const done = phase === 'right' || phase === 'wrong'
  const grab = useRef<{ id: number; x: number; y: number } | null>(null)
  const let_go = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current
    if (g?.id !== e.pointerId) return
    grab.current = null
    e.currentTarget.style.transform = ''
    if (e.type === 'pointercancel' || Math.hypot(e.clientX - g.x, e.clientY - g.y) < 8) return
    const at = document
      .elementsFromPoint(e.clientX, e.clientY)
      .find((n) => !e.currentTarget.contains(n))
      ?.closest<HTMLButtonElement>('[data-furnace]')
    if (at && !at.disabled) onDrop(Number(at.dataset.furnace))
  }
  return (
    <>
      <div
        data-verb
        className={`card flex flex-col items-center gap-1 border-2 border-ink text-center ${
          done ? '' : 'relative z-10 cursor-grab touch-none select-none'
        }`}
        onPointerDown={(e) => {
          // the sound button stays a button. The word may be one too, and can still be dragged
          const on = (e.target as Element).closest('button')
          if (done || !e.isPrimary || e.button !== 0 || (on && !on.closest('[lang="ja"]'))) return
          grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          const g = grab.current
          if (g?.id !== e.pointerId) return
          // let go off the card, before it was held: no pointerup came here
          if (!e.buttons) {
            grab.current = null
            return
          }
          const [x, y] = [e.clientX - g.x, e.clientY - g.y]
          // held only once it moves, so a plain tap on the word still reaches it
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            if (Math.hypot(x, y) < 8) return
            e.currentTarget.setPointerCapture(e.pointerId)
          }
          e.currentTarget.style.transform = `translate(${x}px, ${y}px)`
        }}
        onPointerUp={let_go}
        onPointerCancel={let_go}
      >
        <Ja m={s.q.m!} className="text-3xl" />
        {s.q.en && (
          <div>
            <Meaning en={s.q.en} {...(s.q.hi && { hi: s.q.hi })} {...(s.q.of && { of: s.q.of })} cls="text-xl" />
          </div>
        )}
      </div>
      {/* sized in rem, so large text stacks them */}
      <div role="group" aria-label="Furnaces" className="grid grid-cols-[repeat(auto-fit,minmax(6rem,1fr))] gap-3">
        {FURNACES.map((f, i) => {
          const good = done && i === s.ans
          const bad = i === missed
          const look = good
            ? 'bg-good-bg !border-good text-good pop'
            : bad
              ? 'bg-miss-bg !border-miss text-miss shake'
              : `bg-card ${done ? 'opacity-50' : ''}`
          return (
            <button
              key={f.id}
              type="button"
              data-furnace={i}
              disabled={done || bad}
              onClick={() => onDrop(i)}
              className={`touch flex flex-col items-center gap-1 px-1 py-3 disabled:!opacity-100 ${look}`}
            >
              <Fire lit={good} />
              <span className="font-head text-lg font-semibold">{f.en}</span>
              <span className="text-sm">{f.sub}</span>
              {good && <Icon n="check" />}
              {bad && <Icon n="cross" />}
              {(good || bad) && <span className="sr-only">{good ? 'Right answer' : 'Not this one'}</span>}
            </button>
          )
        })}
      </div>
      <p className="text-center text-sm text-mute">Tap a furnace, or drag the verb into it.</p>
    </>
  )
}

// an arched furnace. The fire grows when the right verb lands
function Fire({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 48 44" className="h-11 w-12" aria-hidden="true">
      <path d="M4 42V22a20 20 0 0 1 40 0v20Z" fill="var(--soft)" stroke="currentColor" strokeWidth="2.5" />
      <path d="M13 42V27a11 11 0 0 1 22 0v15Z" fill="#1d1a4b" />
      <path d={lit ? 'M15 42c0-9 7-9 9-20 3 9 9 10 9 20Z' : 'M18 42c0-5 4-5 6-10 2 5 6 5 6 10Z'} fill="var(--sun)" />
    </svg>
  )
}

function Anvil({ struck }: { struck: boolean }) {
  return (
    <svg viewBox="0 0 96 48" className={`mx-auto h-12 w-24 ${struck ? 'shake' : ''}`} aria-hidden="true">
      <path d="M8 22h68v6c-12 2-18 5-18 9l6 9H28l6-9c0-5-10-9-26-9Z" fill="var(--mute)" />
      <g transform={struck ? 'rotate(-25 74 12)' : 'rotate(20 74 12)'}>
        <rect x="42" y="6" width="16" height="14" rx="3" fill="var(--ink)" />
        <rect x="56" y="11" width="30" height="4" rx="2" fill="var(--main)" />
      </g>
    </svg>
  )
}
