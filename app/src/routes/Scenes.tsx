import { dayOf, findScenes, firstSet, groupOf, sceneDue, type Ev, type Group } from '@n5/core'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../parts/Icon.tsx'
import { listScenes, nice } from '../scene/data.ts'
import { store } from '../store.ts'

type Item = Awaited<ReturnType<typeof listScenes>>[number]

const GROUPS: [Group, string][] = [
  ['daily', 'Daily life'],
  ['software', 'Software team'],
  ['jobs', 'Other jobs'],
]
// kept while the app is open, so coming back from a scene lands on the same set
let last: Group | null = null

function state(evs: Ev[], s: Item) {
  if (s.gate === 'shut') return `Opens at unit ${s.from}`
  const { plays, due } = sceneDue(evs, s.id)
  if (!plays) {
    if (s.gate === 'all') return ''
    const tried = evs.some((e) => e.kind === 'scene' && e.item === s.id)
    return `${tried ? 'Played takes 1 and 2' : 'Takes 1 and 2, with romaji'}. All four at unit ${s.from}`
  }
  const times = plays === 1 ? 'once' : `${plays} times`
  if (!due) return `Played ${times}`
  const now = dayOf(Date.now(), new Date().getTimezoneOffset())
  return due <= now ? 'Due for a replay' : `Played ${times}, next on ${nice(due)}`
}

export function Component() {
  const [d, setD] = useState<{ list: Item[]; evs: Ev[] } | 'fail' | null>(null)
  const [set, setSet] = useState<Group>(last ?? 'daily')
  const [q, setQ] = useState('')

  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      const evs = (await db?.all()) ?? []
      const list = await listScenes(evs)
      // what can be played now comes first, then what opens soonest
      const rank = (s: Item) => (s.gate === 'shut' ? s.from : 0)
      list.sort((a, b) => rank(a) - rank(b))
      // the set asked for in the first ten minutes leads
      const track = await db?.get<string>('track', '')
      if (off) return
      if (!last) setSet(firstSet(list, track ?? ''))
      setD({ list, evs })
    })().catch(() => !off && setD('fail'))
    return () => void (off = true)
  }, [])

  const ready = d && d !== 'fail' ? d : null
  const hunt = !!q.trim()
  const shown = ready ? (hunt ? findScenes(ready.list, q) : ready.list.filter((s) => groupOf(s.field) === set)) : []

  return (
    <main className="page">
      <header className="flex items-center gap-3">
        <Link to="/" className="btn-bare" aria-label="Home">
          <Icon n="close" />
        </Link>
        <h1 className="min-w-0 text-2xl [overflow-wrap:anywhere]">Conversations</h1>
      </header>
      {d === null && <p role="status">Loading</p>}
      {d === 'fail' && <p role="alert">The scenes did not load. Reload the page to try again.</p>}
      {ready && (
        <>
          <label className="flex flex-col gap-1">
            <span className="font-head font-semibold">Find a scene</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="train, lunch, bug"
              className="min-h-12 w-full rounded-2xl border-2 border-ink bg-card px-4 text-lg text-ink placeholder:text-mute"
            />
          </label>
          {!hunt && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of scene">
              {GROUPS.map(([g, name]) => (
                <button
                  key={g}
                  type="button"
                  className="btn flex-auto !px-3 text-base aria-pressed:bg-sun aria-pressed:text-[#1d1a4b]"
                  aria-pressed={g === set}
                  onClick={() => setSet((last = g))}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          <p role="status" className={hunt ? 'font-semibold' : 'sr-only'}>
            {hunt &&
              (shown.length
                ? `${shown.length} ${shown.length === 1 ? 'scene' : 'scenes'} found`
                : 'No scene matches that.')}
          </p>
          <ul className="flex flex-col gap-3 [overflow-wrap:anywhere]">
            {shown.map((s) => {
              const body = (
                <>
                  <span className="flex items-start gap-2 font-head text-lg font-semibold">
                    {s.gate === 'shut' && <Icon n="lock" />}
                    <span className="min-w-0">{s.title}</span>
                  </span>
                  <span className="text-sm text-mute">
                    {hunt && `${GROUPS.find(([g]) => g === groupOf(s.field))![1]}. `}
                    {s.place}. {s.can}.
                  </span>
                  <span className="text-sm font-semibold">{state(ready.evs, s)}</span>
                </>
              )
              return (
                <li key={s.id}>
                  {s.gate === 'shut' ? (
                    <div className="card flex flex-col gap-1 !bg-soft">{body}</div>
                  ) : (
                    <Link
                      className="card flex flex-col gap-1 border-2 border-ink text-ink no-underline"
                      to={`/scene/${s.id}`}
                    >
                      {body}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}
