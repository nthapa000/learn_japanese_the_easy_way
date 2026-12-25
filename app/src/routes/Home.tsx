import {
  EXAM_SITS,
  dailyCap,
  dayOf,
  forgeOpen,
  home,
  konbiniOpen,
  switchOpen,
  testId,
  type LessonState,
} from '@n5/core'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { index, unitOf } from '../data.ts'
import { saveUnits } from '../offline.ts'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Meter } from '../parts/Meter.tsx'
import { Update } from '../parts/Update.tsx'
import { started } from '../start.ts'
import { store } from '../store.ts'

type Home = ReturnType<typeof home> & { forge: boolean; yard: boolean; konbini: boolean }

export function Component() {
  const [h, setH] = useState<Home | 'fail' | null>(null)
  const go = useNavigate()
  useEffect(() => {
    let off = false
    void (async () => {
      try {
        const ix = await index()
        const db = await store()
        const evs = db ? await db.all() : []
        const now = Date.now()
        const cap = dailyCap(await db?.get('pace', 0))
        const made = home(ix, evs, dayOf(now, new Date(now).getTimezoneOffset()), cap)
        const half = made.next && (await db?.get<unknown>(`play:${made.next.id}`, null))
        // a newcomer hears あ first, before the map
        if (!off && !evs.length && !half && !started()) return void go('/start', { replace: true })
        if (!off)
          setH({
            ...made,
            fresh: made.fresh && !half,
            forge: forgeOpen(evs),
            yard: switchOpen(evs),
            konbini: konbiniOpen(evs),
          })
        // not awaited. Also run here, because a new version brings new files
        void saveUnits(made.next ? unitOf(made.next.id) : ix.units.length).catch(() => {})
      } catch {
        if (!off) setH('fail')
      }
    })()
    return () => {
      off = true
    }
  }, [go])

  if (!h || h === 'fail')
    return (
      <main className="page justify-center text-center">
        <h1>Learn Japanese</h1>
        {h ? (
          <>
            <p>The course did not load. Check the connection.</p>
            <button type="button" className="btn btn-main" onClick={() => location.reload()}>
              Try again
            </button>
          </>
        ) : (
          <p role="status">Loading</p>
        )}
      </main>
    )

  return (
    <main className="page">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 [overflow-wrap:anywhere]">Learn Japanese</h1>
        <span className="ml-auto flex items-center gap-3">
          {h.days > 0 && (
            <p className="flex items-center gap-1 font-head text-lg font-bold">
              <Icon n="flame" fill /> {h.days} <span className="sr-only">days in a row</span>
            </p>
          )}
          <Link className="btn !px-3" to="/search" aria-label="Search">
            <Icon n="find" />
          </Link>
        </span>
      </header>

      <Update />

      <section className="card flex flex-col items-center gap-3 text-center" aria-label="What to do now">
        <Chochi pose={h.fresh ? 'hello' : 'happy'} size={120} sway />
        {h.next ? (
          <>
            <p className="text-lg">{h.next.title}</p>
            <Link className="btn btn-main w-full text-xl" to={opens(h.next.id)}>
              {h.fresh ? 'Start' : 'Continue'}
            </Link>
          </>
        ) : (
          <p className="text-lg">Every lesson so far is done. Well done.</p>
        )}
        {h.due > 0 && (
          <Link className="btn w-full" to="/review">
            Review {h.due === 1 ? '1 card' : `${h.due} cards`}
          </Link>
        )}
        <Link className="btn w-full" to="/scenes">
          Conversations
        </Link>
        {h.yard && (
          <Link className="btn w-full" to="/switchyard">
            Particle switchyard
          </Link>
        )}
        {h.konbini && (
          <Link className="btn w-full" to="/konbini">
            Konbini counter
          </Link>
        )}
        {h.forge && (
          <Link className="btn w-full" to="/forge">
            {/* one child, so the button's gap does not split the name */}
            <span>
              <span lang="ja">て</span>-form forge
            </span>
          </Link>
        )}
      </section>

      <section className="flex flex-col gap-1">
        <label className="flex flex-col gap-1">
          <span className="font-head font-semibold">
            N5 remembered: {h.known} of {h.total}
          </span>
          <Meter value={h.known} max={h.total} />
        </label>
        <p className="text-sm text-mute">An item counts once you can do the same task with it after a week away.</p>
      </section>

      <nav className="flex flex-wrap justify-center gap-x-6">
        <Link className="btn-bare min-h-12 underline" to="/me">
          Progress
        </Link>
        <Link className="btn-bare min-h-12 underline" to="/doubts">
          My doubts
        </Link>
        <Link className="btn-bare min-h-12 underline" to="/settings">
          Settings
        </Link>
      </nav>

      {h.worlds.map((w) => (
        <section key={w.name} className="flex flex-col gap-3">
          <h2>{w.name}</h2>
          <TestOut units={w.units} label={`Test out of ${w.name}`} />
          {w.units.map((u) => (
            <details
              key={u.n}
              className="card group border-2 border-ink !p-0"
              open={u.lessons.some((l) => l.state === 'next')}
            >
              <summary className="flex min-h-12 cursor-pointer items-center gap-3 p-4 font-head font-semibold">
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {u.n}. {u.title}
                  {/* under the title, so large text never prints over it */}
                  {u.soon && <span className="block text-sm font-normal text-mute">Coming</span>}
                </span>
                {u.why && <Mark icon="lock" says="Locked" />}
                {!u.soon && u.lessons.every((l) => l.state === 'done' || l.state === 'soon') && (
                  <Mark icon="check" says="Done" />
                )}
                <span aria-hidden="true" className="transition-transform group-open:rotate-90">
                  <Icon n="next" />
                </span>
              </summary>
              <div className="flex flex-col gap-2 px-4 pb-4">
                {u.why && <p className="text-mute">{u.why}</p>}
                <ol className="flex flex-col gap-2">
                  {u.lessons.map((l) => (
                    <li key={l.id}>
                      <Lesson id={l.id} n={l.n} kind={l.kind} state={l.state} />
                    </li>
                  ))}
                </ol>
                <TestOut units={[u]} label="Test out of this unit" />
              </div>
            </details>
          ))}
        </section>
      ))}
    </main>
  )
}

// ten questions to skip what is already known. Offered while something there is left to do
function TestOut({ units, label }: { units: Home['worlds'][number]['units']; label: string }) {
  const has = units.filter((u) => u.lessons.some((l) => l.kind === 'check'))
  const left = has.some((u) => u.lessons.some((l) => l.state !== 'done' && l.state !== 'soon'))
  if (!left) return null
  return (
    <Link
      className="btn-bare min-h-12 justify-center text-center underline"
      to={`/lesson/${testId(has[0]!.n, has.at(-1)!.n)}`}
    >
      {label}
    </Link>
  )
}

// an icon for the eye, the same in words for a screen reader
function Mark({ icon, says }: { icon: 'lock' | 'check'; says: string }) {
  return (
    <>
      <Icon n={icon} />
      <span className="sr-only">{says}</span>
    </>
  )
}

// papers and mocks have their own screen
const opens = (id: string) => (id in EXAM_SITS ? `/exam/${id}` : `/lesson/${id}`)

const KIND = { new: 'Lesson', check: 'Unit check', story: 'Scene and game', exam: 'Exam', use: 'Use it' }
const NOTE: Record<LessonState, string> = { done: 'Done', next: 'Next', open: '', locked: 'Locked', soon: 'Coming' }

function Lesson({ id, n, kind, state }: { id: string; n: number; kind: keyof typeof KIND; state: LessonState }) {
  const body = (
    <>
      <span className="flex-1">
        {n}. {KIND[kind]}
      </span>
      {state === 'done' && <Icon n="check" />}
      <span className="text-sm">{NOTE[state]}</span>
    </>
  )
  const look = 'flex min-h-12 flex-wrap items-center gap-2 rounded-2xl px-4 py-2'
  // only what can be opened gets the ink outline
  if (state === 'locked' || state === 'soon') return <span className={`${look} bg-soft text-mute`}>{body}</span>
  return (
    <Link className={`${look} touch ${state === 'next' ? 'btn-sun' : ''}`} to={opens(id)}>
      {body}
    </Link>
  )
}
