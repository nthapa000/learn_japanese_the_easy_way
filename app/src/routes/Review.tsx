import type { UnitFile } from '@n5/content'
import {
  given,
  act,
  dailyCap,
  dayOf,
  judge,
  restore,
  reviewAsk,
  session,
  undone,
  type Act,
  type Ask as Q,
  type Ev,
  type Play,
  noteFor,
  noteOf,
  formsOf,
  reach,
  streakUp,
  ladderLine,
  ladderOf,
} from '@n5/core'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { loadUnits } from '../data.ts'
import { Ask, type Answer } from '../lesson/Ask.tsx'
import { Cant } from '../lesson/Cant.tsx'
import { Feedback } from '../lesson/Feedback.tsx'
import { Hard } from '../lesson/Hard.tsx'
import { useAuto } from '../lesson/auto.ts'
import { NoteButton } from '../lesson/Note.tsx'
import { why } from '../lesson/why.ts'
import { Keep, Why } from '../lesson/Why.tsx'
import { useStepFocus } from '../lesson/focus.ts'
import { Ladder } from '../lesson/LadderLater.tsx'
import { say } from '../lesson/Hear.tsx'
import { poseFor } from '../moment.ts'
import { Buddy, Lit } from '../parts/Buddy.tsx'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { P } from '../platform.ts'
import { store, type Store } from '../store.ts'

type Asked = Exclude<Q, { t: 'trace' | 'match' }>
interface Ready {
  units: UnitFile[]
  steps: Asked[]
  done: number // answered earlier today
  hard: Set<string> // items marked as hard
  up: number // the streak's new length if reviewing now adds to it
  db: Store
  v: string
}

const today = () => dayOf(Date.now(), new Date().getTimezoneOffset())

async function load(): Promise<Ready | 'none'> {
  const db = await store()
  if (!db) return 'none'
  const evs: Ev[] = await db.all()
  const day = today()
  const { cards, done } = session(evs, day, dailyCap(await db.get('pace', 0)))
  // a lesson that was not passed still made cards, so every lesson taken counts
  const taken = new Set(evs.flatMap((e) => (e.kind === 'lesson' && e.item ? [e.item] : [])))
  const { units, v } = await loadUnits(reach(evs))
  const pool = {
    words: units.flatMap((u) => u.words),
    forms: formsOf(
      units,
      units.flatMap((u) => u.lessons.filter((l) => taken.has(l.id))),
    ),
    kana: new Set(units.flatMap((u) => u.lessons.filter((l) => taken.has(l.id)).flatMap((l) => l.kana))),
    kanji: units.flatMap((u) => u.kanji),
  }
  const steps = cards.flatMap((c) => {
    const u = units.find(
      (x) => [...x.words, ...x.kana, ...x.kanji].some((i) => i.id === c.item) || x.sents.some((s) => s.g === c.item),
    )
    const q = u && reviewAsk(c.item, c.skill, u, pool, `${c.key}:${day}`)
    return q && q.t !== 'trace' && q.t !== 'match' ? [q as Asked] : []
  })
  const hard = new Set(cards.flatMap((c) => (c.hard && c.hard >= day ? [c.item] : [])))
  return { steps, done, hard, up: streakUp(evs, day), db, v, units }
}

export function Component() {
  const [ready, setReady] = useState<Ready | 'none' | 'fail' | null>(null)
  const [acts, setActs] = useState<Act[]>([])
  const [val, setVal] = useState<Answer>(null)
  const [missed, setMissed] = useState<Answer>(null)
  // one entry for each answer written, so it can be taken back
  const [written, setWritten] = useState<{ from: number; ev: Promise<Ev> }[]>([])
  // undo stops at the last card left out, as that line cannot be taken back here
  const [floor, setFloor] = useState(0)
  const [marks, setMarks] = useState(new Map<string, boolean>())
  // skip and know wake a moment after a card appears, so a double tap cannot reach the next one
  const [armed, setArmed] = useState(-1)
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  // `next` is made further down, once the cards have loaded
  const next = useRef(() => {})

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

  const play = ready && typeof ready === 'object' ? restore(ready.steps, acts) : null
  useStepFocus(form, head, play?.at, play?.phase)
  const at = play?.at
  useEffect(() => {
    if (at === undefined) return
    const t = setTimeout(() => setArmed(at), 500)
    return () => clearTimeout(t)
  }, [at])

  const note = ready && typeof ready === 'object' ? noteFor(ready.units, play) : null
  // the note offered after a miss, also when the second try was right
  const missedOne =
    play && (play.phase === 'wrong' || (play.phase === 'right' && missed !== null)) ? play.steps[play.at] : null
  const asked = ready && typeof ready === 'object' && missedOne ? noteOf(ready.units, missedOne.item) : null
  // missed by ear: the line can be taken again, step by step, once no try is left to spoil
  const heard = ready && typeof ready === 'object' && missedOne ? ladderOf(ready.units, missedOne) : null
  const stray = useAuto(play?.phase, play?.at, !!why(play) || !!note || !!asked || !!heard, () => next.current())

  if (ready === 'fail' || ready === 'none')
    return (
      <main className="page items-center justify-center text-center">
        <h1>Reviews did not open</h1>
        <p>{ready === 'none' ? 'This browser is not saving progress.' : 'Check the connection.'}</p>
        <button type="button" className="btn btn-main w-full" onClick={() => location.reload()}>
          Try again
        </button>
        <Link className="btn w-full" to="/">
          Go home
        </Link>
      </main>
    )
  if (!ready || !play)
    return (
      <main className="page justify-center text-center">
        <h1>Review</h1>
        <p role="status">Loading</p>
      </main>
    )

  const { db, v } = ready
  const s = play.steps[play.at] as Asked | undefined
  const fresh = () => {
    setVal(null)
    setMissed(null)
    P.audio.stop()
  }

  const step = (a: Act) => {
    const p: Play = act(play, a)
    setActs([...acts, a])
    const swap = a === 'noEar' || a === 'noVoice'
    // the button that was pressed is gone, so the new question takes the keyboard
    if (swap) queueMicrotask(() => head.current?.focus())
    if (p.at !== play.at || swap) fresh()
    // the first try is the honest one, and it is saved at once
    const first = p.log.length > play.log.length ? p.log.at(-1) : undefined
    if (!first) return
    const ev = db.add(
      { kind: 'review', item: first.item, skill: first.skill, grade: first.right ? 3 : 1, data: { due: true } },
      Date.now(),
      v,
    )
    setWritten([...written, { from: acts.length, ev }])
  }

  next.current = () => step('next')

  // the answer is kept as the learner gave it, with what it was about
  const dispute = () => {
    if (!s || missed === null) return
    const said = given(s, missed)
    void db.add({ kind: 'setting', item: s.item, skill: s.skill, data: { said, step: s.id } }, Date.now(), v)
    const f = form.current
    ;(
      f?.querySelector('input') ??
      f?.querySelector<HTMLElement>('button[type=submit]:enabled') ??
      head.current
    )?.focus()
  }

  const undo = () => {
    const last = written.at(-1)
    if (!last) return
    setWritten(written.slice(0, -1))
    setActs(undone(acts, last.from))
    fresh()
    void last.ev.then((e) => db.add({ kind: 'setting', data: { undo: e.id } }, Date.now(), v))
  }

  // leave this card out, for today or for good
  const pass = (data: { later: true } | { known: true }) => {
    if (!s) return
    void db.add({ kind: 'setting', item: s.item, data }, Date.now(), v)
    setFloor(acts.length + 1)
    step('skip')
  }

  const back = (written.at(-1)?.from ?? -1) >= floor && (
    <button type="button" className="btn-bare min-h-12 underline" onClick={undo}>
      Undo last answer
    </button>
  )

  if (!s) {
    const n = ready.done + written.length
    // swapped cards are still due, so the day is not called done
    const deaf = acts.includes('noEar')
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose={written.length && ready.up ? 'streak' : n ? 'cheer' : 'sleep'} size={160} sway />
        <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
          {deaf
            ? 'Done for now'
            : n
              ? 'You are done for today'
              : play.steps.length
                ? 'Nothing left for today'
                : 'Nothing to review yet'}
        </h1>
        <p className="text-xl">
          {n
            ? `${n === 1 ? '1 card' : `${n} cards`} reviewed today.`
            : play.steps.length
              ? !deaf && 'What you skipped comes back tomorrow.'
              : 'Cards come back the day after a lesson.'}
        </p>
        {!!written.length && !!ready.up && <Lit days={ready.up} />}
        {deaf && <p>Listening cards wait until you can hear them.</p>}
        <Link className="btn btn-main w-full" to="/">
          Go home
        </Link>
        {back}
      </main>
    )
  }

  const open = play.phase === 'ask' || play.phase === 'hint'
  const empty = val === null || val === '' || (Array.isArray(val) && !val.length)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (stray()) return
    if (!open) return step('next')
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
        <Link to="/" className="btn-bare" aria-label="Leave reviews">
          <Icon n="close" />
        </Link>
        <Lanterns done={play.at} all={play.steps.length} label="Review progress" />
      </header>
      <main className="flex flex-1 flex-col gap-4">
        <Buddy pose={poseFor(s, play.phase)}>
          <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
            {s.ask}
          </h1>
        </Buddy>
        <div key={s.id} className="rise">
          <Ask s={s} phase={play.phase} val={val} missed={missed} onVal={setVal} />
        </div>
        <div className="flex flex-wrap justify-center gap-x-4">
          {play.phase === 'ask' && <Cant s={s} on={step} off={armed !== play.at} />}
          {play.phase === 'ask' && !s.id.endsWith('~') && (
            <>
              <button
                type="button"
                className="btn-bare min-h-12 underline"
                onClick={() => pass({ later: true })}
                disabled={armed !== play.at}
              >
                Skip today
              </button>
              <button
                type="button"
                className="btn-bare min-h-12 underline"
                onClick={() => pass({ known: true })}
                disabled={armed !== play.at}
              >
                I know this
              </button>
            </>
          )}
          {back}
          <Hard
            item={s.item}
            was={ready.hard.has(s.item)}
            set={marks}
            onSet={setMarks}
            off={armed !== play.at}
            save={(hard) => void db.add({ kind: 'setting', item: s.item, data: { hard } }, Date.now(), v)}
          />
        </div>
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
            <Feedback s={s} phase={play.phase} missed={missed} onDispute={dispute} />
          </div>
          {heard && (
            <Ladder
              key={`ear-${s.id}`}
              line={heard}
              onDone={() => void db.add(ladderLine(heard.item), Date.now(), v)}
            />
          )}
          {asked && <Keep key={`keep-${s.id}`} item={asked.item} db={db} v={v} />}
        </div>
        <button type="submit" className="btn btn-main w-full" disabled={open && (empty || val === missed)}>
          {open ? 'Check' : 'Continue'}
        </button>
      </footer>
    </form>
  )
}
