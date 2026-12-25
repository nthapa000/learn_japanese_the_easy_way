// what has stuck, what is coming and what is shaky. Every count opens the things it counts
import type { IndexFile } from '@n5/content'
import {
  addDays,
  byHeart,
  dayOf,
  dueWeek,
  replay,
  split,
  weakest,
  wordMark,
  type BarName,
  type Ev,
  type Skill,
} from '@n5/core'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { index } from '../data.ts'
import { useCourse, type Course } from '../look/course.ts'
import { Top } from '../look/Top.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Meter } from '../parts/Meter.tsx'
import { nice } from '../scene/data.ts'
import { store } from '../store.ts'

interface Mine {
  ix: IndexFile
  evs: Ev[]
  saved: boolean
}

// signs have no page of their own, so they get no link
interface Item {
  ja: string
  en: string
  hi?: string
  to?: string
}

const BARS: [BarName, string][] = [
  ['words', 'Words'],
  ['kanji', 'Kanji'],
  ['gram', 'Grammar'],
  ['hear', 'Listening'],
]
const SKILL: Record<Skill, string> = { read: 'Reading', hear: 'Listening', recall: 'Saying', write: 'Writing' }
const PAGE = 50
const row = 'flex min-h-12 flex-col justify-center rounded-2xl px-4 py-2'
const link = `${row} touch bg-card text-ink no-underline`

export function Component() {
  const c = useCourse()
  const [mine, setMine] = useState<Mine | 'fail' | null>(null)
  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      const evs = db ? await db.all() : []
      const ix = await index()
      if (!off) setMine({ ix, evs, saved: !!db })
    })().catch(() => !off && setMine('fail'))
    return () => void (off = true)
  }, [])

  const fail = c === 'fail' || mine === 'fail'
  return (
    <main className="page [overflow-wrap:anywhere]">
      <Top title="Progress" />
      {fail ? (
        <p role="alert">The course did not load. Check the connection.</p>
      ) : !c || !mine ? (
        <p role="status">Loading</p>
      ) : (
        <Page c={c} {...mine} />
      )}
    </main>
  )
}

function itemsOf(c: Course) {
  const all = new Map<string, Item>()
  for (const u of c.units) {
    for (const k of u.kana) all.set(k.id, { ja: k.ch, en: k.ro })
    for (const w of u.words)
      all.set(w.id, { ja: wordMark(w), en: w.en, ...(w.hi && { hi: w.hi }), to: `/look/word/${w.id}` })
    for (const k of u.kanji) all.set(k.id, { ja: k.ch, en: k.en.join(', '), to: `/look/kanji/${k.id}` })
    for (const g of u.gram) all.set(g.id, { ja: g.pat, en: g.en, to: `/look/grammar/${g.id}` })
  }
  return all
}

function Page({ c, ix, evs, saved }: Mine & { c: Course }) {
  const now = Date.now()
  const today = dayOf(now, new Date(now).getTimezoneOffset())
  const cards = [...replay(evs, today).values()]
  const items = itemsOf(c)
  const ids = (l: { id: string }[]) => l.map((x) => x.id)
  const bars = split(cards, {
    signs: c.units.flatMap((u) => ids(u.kana)),
    words: c.units.flatMap((u) => ids(u.words)),
    kanji: c.units.flatMap((u) => ids(u.kanji)),
    gram: c.units.flatMap((u) => ids(u.gram)),
  })
  const week = dueWeek(cards, today)
  const weak = weakest(cards, today, (i) => items.has(i))
  const scenes = byHeart(
    evs,
    ix.scenes.map((s) => s.id),
  )
  const title = new Map(ix.scenes.map((s) => [s.id, s.title]))
  const when = (day: string) => (day === today ? 'Today' : day === addDays(today, 1) ? 'Tomorrow' : nice(day))
  const list = (l: string[]) => <List rows={l.map((i) => ({ id: i, ...items.get(i)! }))} />

  return (
    <>
      {!saved && <p role="alert">This browser is not saving progress, so there is nothing to count.</p>}

      <section className="flex flex-col gap-3">
        <h2>Remembered</h2>
        <p className="text-sm text-mute">An item counts once you can do the same task with it after a week away.</p>
        {BARS.map(([key, name]) => {
          const b = bars[key]
          const all = b.known.length + b.learning.length + b.left.length
          return (
            <Fold
              key={key}
              card
              head={
                <>
                  {name}: {b.known.length} of {all}
                  <Meter value={b.known.length} max={all} />
                </>
              }
            >
              <Fold head={`Remembered: ${b.known.length}`}>{list(b.known)}</Fold>
              <Fold head={`Still learning: ${b.learning.length}`}>{list(b.learning)}</Fold>
              <Fold head={`Not started: ${b.left.length}`}>{list(b.left)}</Fold>
            </Fold>
          )
        })}
      </section>

      <section className="flex flex-col gap-3">
        <h2>Reviews</h2>
        <Fold card head={`Words due this week: ${week.reduce((n, d) => n + d.items.length, 0)}`}>
          {week.length === 0 && <p>No words are due in the next seven days.</p>}
          {week.map((d) => (
            <Fold key={d.day} head={`${when(d.day)}: ${d.items.length}`}>
              {list(d.items)}
            </Fold>
          ))}
        </Fold>
        <Fold card head={`Weakest items: ${weak.length}`}>
          {weak.length === 0 ? (
            <p>Nothing has been answered yet.</p>
          ) : (
            <>
              <p className="text-sm text-mute">Missed last time first, then the ones you know least.</p>
              <List rows={weak.map((x) => ({ id: x.item, note: SKILL[x.skill], ...items.get(x.item)! }))} />
            </>
          )}
        </Fold>
      </section>

      <section className="flex flex-col gap-3">
        <h2>Conversations</h2>
        <Fold card head={`Scenes learned by heart: ${scenes.heart.length} of ${ix.scenes.length}`}>
          <p className="text-sm text-mute">Play a scene in full, then again each of the three times it comes back.</p>
          <Fold head={`By heart: ${scenes.heart.length}`}>
            <Rows>
              {scenes.heart.map((id) => (
                <li key={id}>
                  <Link className={link} to={`/scene/${id}`}>
                    {title.get(id)}
                  </Link>
                </li>
              ))}
            </Rows>
          </Fold>
          <Fold head={`On the way: ${scenes.going.length}`}>
            <Rows>
              {scenes.going.map(({ id, due }) => (
                <li key={id}>
                  <Link className={link} to={`/scene/${id}`}>
                    {title.get(id)}
                    <span className="text-sm text-mute">
                      {due <= today ? 'Due for a replay' : `Next on ${nice(due)}`}
                    </span>
                  </Link>
                </li>
              ))}
            </Rows>
          </Fold>
          <Fold head={`Not played in full: ${scenes.left.length}`}>
            <Rows>
              {scenes.left.map((id) => (
                <li key={id} className={`${row} bg-soft`}>
                  {title.get(id)}
                </li>
              ))}
            </Rows>
          </Fold>
        </Fold>
      </section>
    </>
  )
}

// built only once opened: some lists run to hundreds of rows
function Fold({ head, card = false, children }: { head: ReactNode; card?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <details
      className={card ? 'card !px-3 !py-2' : 'border-t-2 border-line'}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      {/* the list mark stays, to show that the number can be tapped */}
      <summary className="min-h-12 cursor-pointer py-3 font-head font-semibold">{head}</summary>
      {open && <div className="flex flex-col gap-2 pb-3">{children}</div>}
    </details>
  )
}

const Rows = ({ children }: { children: ReactNode[] }) =>
  children.length ? <ul className="flex flex-col gap-2">{children}</ul> : <p>None yet.</p>

function List({ rows }: { rows: (Item & { id: string; note?: string })[] }) {
  const [n, setN] = useState(PAGE)
  return (
    <>
      <Rows>
        {rows.slice(0, n).map((x) => {
          const body = (
            <>
              <Ja m={x.ja} furi="on" className="text-2xl" />
              <span>
                <Meaning en={x.en} {...(x.hi && { hi: x.hi })} />
              </span>
              {x.note && <span className="text-sm text-mute">{x.note}</span>}
            </>
          )
          return (
            <li key={x.id}>
              {x.to ? (
                <Link className={link} to={x.to}>
                  {body}
                </Link>
              ) : (
                <div className={`${row} bg-soft`}>{body}</div>
              )}
            </li>
          )
        })}
      </Rows>
      {rows.length > n && (
        <button type="button" className="btn w-full" onClick={() => setN(n + PAGE)}>
          Show more ({rows.length - n} left)
        </button>
      )}
    </>
  )
}
