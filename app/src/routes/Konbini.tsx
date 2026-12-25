// the konbini counter: hear the order, pack it, then say the total
import {
  act,
  amount,
  check,
  heardTotal,
  konbiniOpen,
  konbiniRound,
  konbiniSteps,
  MOST,
  named,
  packed,
  restore,
  results,
  score,
  type Act,
  type Ask as Q,
  type Customer,
} from '@n5/core'
import type { TillFile, Word } from '@n5/content'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { loadTill } from '../data.ts'
import { Ask, type Answer } from '../lesson/Ask.tsx'
import { Feedback } from '../lesson/Feedback.tsx'
import { useStepFocus } from '../lesson/focus.ts'
import { Hear, say } from '../lesson/Hear.tsx'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { P } from '../platform.ts'
import { store, type Store } from '../store.ts'

interface Ready {
  open: boolean
  till: TillFile
  words: Word[]
  db: Store | null
  v: string
}

// there is no recording of an order, so the device voice reads it
const CLIP = 'konbini'

async function load(): Promise<Ready> {
  const db = await store()
  const evs = db ? await db.all() : []
  return { open: konbiniOpen(evs), ...(await loadTill()), db }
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
      P.speech.stop()
    }
  }, [])

  if (ready === 'fail')
    return (
      <Note title="The shop did not open" text="Check the connection.">
        <button type="button" className="btn btn-main w-full" onClick={() => location.reload()}>
          Try again
        </button>
      </Note>
    )
  if (!ready)
    return (
      <main className="page justify-center text-center">
        <h1>Konbini counter</h1>
        <p role="status">Loading</p>
      </main>
    )
  if (!ready.open) return <Note title="The shop is still shut" text="It opens with the counting lessons, in unit 20." />
  return <Round key={seed} seed={seed} {...ready} again={() => setSeed(`${Date.now()}`)} />
}

function Note({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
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

function Round({ till, words, db, v, seed, again }: Ready & { seed: string; again: () => void }) {
  const round = useMemo(() => konbiniRound(till, words, seed), [till, words, seed])
  const steps = useMemo(() => konbiniSteps(round), [round])
  const [acts, setActs] = useState<Act[]>([])
  const [val, setVal] = useState<Answer>(null)
  const [missed, setMissed] = useState<Answer>(null)
  const [basket, setBasket] = useState<Record<string, number>>({})
  const head = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)

  const play = restore(steps, acts)
  const s = play.steps[play.at] as Extract<Q, { t: 'pick' | 'type' }> | undefined
  const open = play.phase === 'ask' || play.phase === 'hint'
  // a step asked again sits at the end, so its customer is read from its id
  const who = Number(s?.id.slice(1).split('-')[0] ?? 0)
  const c = round[who]
  const packing = s?.t === 'pick'
  useStepFocus(form, head, play.at, play.phase)

  // each customer speaks as they come to the counter, and again if their order is asked again
  const heard = s?.t === 'pick' ? s.id : ''
  const order = c?.order
  useEffect(() => {
    if (heard && order) say(CLIP, order)
  }, [heard, order])

  const step = (a: Act) => {
    const p = act(play, a)
    setActs([...acts, a])
    if (p.at === play.at) return
    setVal(null)
    setMissed(null)
    if (p.steps[p.at]?.t === 'pick') setBasket({})
    P.audio.stop()
    P.speech.stop()
    // one line for a finished round, so the day counts. Points need a pass. Reviews are left as they were
    if (p.phase === 'done')
      void db?.add(
        { kind: 'lesson', item: 'game_konbini', data: results(p, 'game_konbini').at(-1)!.data },
        Date.now(),
        v,
      )
  }

  const told = (right: boolean) => {
    P.haptic(right ? 'good' : 'miss')
    say(right ? 'fx/right' : 'fx/wrong')
    step(right ? 'ok' : 'bad')
  }

  if (!s || !c) {
    const { right, all } = score(play)
    return (
      <main className="page items-center justify-center text-center">
        <Chochi pose="cheer" size={160} sway />
        <h1 ref={(h) => h?.focus()} tabIndex={-1} className="outline-none">
          Shift done
        </h1>
        <p className="text-xl">
          {right} of {all} right at the first try.
        </p>
        <button type="button" className="btn btn-main w-full" onClick={again}>
          Another shift
        </button>
        <Link className="btn w-full" to="/">
          Go home
        </Link>
      </main>
    )
  }

  // what is on the counter now, to tell a changed basket from the one already turned down
  const now = c.shelf.map((g) => basket[g.id] ?? 0).join()
  const idle = packing ? !/[1-9]/.test(now) || now === missed : !val || val === missed

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!open) return step('next')
    if (idle) return
    const right = packing ? packed(c, basket) : typeof val === 'string' && check(val, c.ok).ok
    if (!right) setMissed(packing ? now : val)
    told(right)
  }

  return (
    <form ref={form} className="page" onSubmit={submit}>
      <header className="flex items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Leave the shop">
          <Icon n="close" />
        </Link>
        <Lanterns done={play.at} all={play.steps.length} label="Shift progress" />
      </header>
      <main className="flex flex-1 flex-col gap-4">
        <h1 ref={head} tabIndex={-1} className="text-2xl outline-none">
          {s.ask}
        </h1>
        <div key={s.id} className="rise flex flex-col gap-4">
          {packing ? (
            <>
              <Order c={c} shown={play.phase !== 'ask'} />
              <Shelf c={c} words={words} basket={basket} shut={!open} onSet={setBasket} />
            </>
          ) : (
            <>
              <Receipt c={c} till={till} words={words} />
              <Ask s={s} phase={play.phase} val={val} missed={missed} onVal={setVal} />
              {open && <Mic c={c} onRight={() => told(true)} />}
            </>
          )}
        </div>
      </main>
      <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        {/* capped, so large text cannot push the question off the screen */}
        <div tabIndex={play.phase === 'ask' ? undefined : 0} className="max-h-[40vh] overflow-y-auto">
          <div aria-live="polite">
            <Feedback s={s} phase={play.phase} missed={packing ? null : missed} />
          </div>
        </div>
        <button type="submit" className="btn btn-main w-full" disabled={open && idle}>
          {!open ? 'Continue' : packing ? 'Hand it over' : 'Tell the customer'}
        </button>
      </footer>
    </form>
  )
}

// the order is heard. The words are there for a quiet room, and after a miss
function Order({ c, shown }: { c: Customer; shown: boolean }) {
  const [asked, setAsked] = useState(false)
  return (
    <div className="card flex flex-col items-center gap-3 text-center">
      <p className="font-head font-semibold">A customer orders</p>
      <Hear id={CLIP} text={c.order} />
      {shown || asked ? (
        <p data-order>
          <Ja m={c.order} gap className="text-2xl" />
        </p>
      ) : (
        <button type="button" className="btn-bare min-h-12 underline" onClick={() => setAsked(true)}>
          Show the words
        </button>
      )}
    </div>
  )
}

const Name = ({ w }: { w: Word }) => (
  <span className="flex flex-col">
    <Ja m={named(w)} className="text-xl" still />
    <span className="text-sm text-mute">{w.en}</span>
  </span>
)

interface ShelfProps {
  c: Customer
  words: Word[]
  basket: Record<string, number>
  shut: boolean
  onSet: (b: Record<string, number>) => void
}

function Shelf({ c, words, basket, shut, onSet }: ShelfProps) {
  return (
    // sized in rem, so large text stacks them
    <div role="group" aria-label="Shelf" className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
      {c.shelf.map((g) => {
        const n = basket[g.id] ?? 0
        return (
          <label
            key={g.id}
            className={`card flex flex-col items-center gap-2 text-center ${n ? 'border-2 border-ink' : ''}`}
          >
            <Name w={words.find((w) => w.id === g.id)!} />
            <select
              className="touch w-full bg-card px-3 text-xl"
              data-good={g.id}
              value={n}
              disabled={shut}
              onChange={(e) => onSet({ ...basket, [g.id]: Number(e.target.value) })}
            >
              {Array.from({ length: MOST + 1 }, (_, i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
        )
      })}
    </div>
  )
}

// what was packed, each with its counter, and the price of one
function Receipt({ c, till, words }: { c: Customer; till: TillFile; words: Word[] }) {
  return (
    <ul className="card flex flex-col gap-3" aria-label="Receipt">
      {c.lines.map((l) => {
        const g = c.shelf.find((x) => x.id === l.id)!
        return (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-4">
            <Name w={words.find((w) => w.id === l.id)!} />
            <Ja m={amount(till, g.c, l.n)} className="text-xl" />
            <span>{g.yen} yen each</span>
          </li>
        )
      })}
    </ul>
  )
}

// said out loud, where the device can hear. It can only help: a miss here costs nothing
function Mic({ c, onRight }: { c: Customer; onRight: () => void }) {
  const [can, setCan] = useState(false)
  const [on, setOn] = useState(false)
  const [note, setNote] = useState('')
  const gone = useRef(false)
  // the newest one, as something may be typed while it listens
  const right = useRef(onRight)
  useEffect(() => {
    right.current = onRight
  })

  useEffect(() => {
    gone.current = false
    void P.speech.ready().then((y) => !gone.current && setCan(y))
    return () => {
      gone.current = true
      P.speech.stop()
    }
  }, [])

  const hear = async () => {
    setOn(true)
    setNote('')
    P.audio.stop()
    const h = await P.speech.listen(6000)
    if (gone.current) return
    setOn(false)
    if ('text' in h && heardTotal(h.text, c)) return right.current()
    setNote(
      'text' in h
        ? `Heard: ${h.text[0] ?? ''}. Try again, or type it.`
        : h.err === 'denied'
          ? 'The microphone is blocked. Type the total instead.'
          : 'Nothing was heard. Try again, or type it.',
    )
  }

  if (!can) return null
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" className="btn w-full" disabled={on} onClick={() => void hear()}>
        {on ? 'Listening' : 'Say it out loud'}
      </button>
      <p role="status">{note}</p>
    </div>
  )
}
