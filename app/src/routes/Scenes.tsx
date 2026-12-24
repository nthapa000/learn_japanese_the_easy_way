import { dayOf, sceneDue, type Ev } from '@n5/core'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../parts/Icon.tsx'
import { listScenes, nice } from '../scene/data.ts'
import { store } from '../store.ts'

type Item = Awaited<ReturnType<typeof listScenes>>[number]

function state(evs: Ev[], id: string) {
  const { plays, due } = sceneDue(evs, id)
  if (!plays) return ''
  const times = plays === 1 ? 'once' : `${plays} times`
  if (!due) return `Played ${times}`
  const now = dayOf(Date.now(), new Date().getTimezoneOffset())
  return due <= now ? 'Due for a replay' : `Played ${times}, next on ${nice(due)}`
}

export function Component() {
  const [d, setD] = useState<{ list: Item[]; evs: Ev[] } | 'fail' | null>(null)

  useEffect(() => {
    let off = false
    void (async () => {
      const list = await listScenes()
      const db = await store()
      const evs = (await db?.all()) ?? []
      const track = await db?.get<string>('track', '')
      // the set asked for in the first ten minutes leads
      const set = (f: string) => (f === 'software' || f === 'daily' ? f : 'jobs')
      list.sort((a, b) => Number(set(b.field) === track) - Number(set(a.field) === track))
      if (!off) setD({ list, evs })
    })().catch(() => !off && setD('fail'))
    return () => void (off = true)
  }, [])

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
      {d && d !== 'fail' && (
        <ul className="flex flex-col gap-3">
          {d.list.map((s) => (
            <li key={s.id}>
              <Link
                className="card flex flex-col gap-1 border-2 border-ink text-ink no-underline"
                to={`/scene/${s.id}`}
              >
                <span className="font-head text-lg font-semibold">{s.title}</span>
                <span className="text-sm text-mute">
                  {s.place}. {s.can}.
                </span>
                <span className="text-sm font-semibold">{state(d.evs, s.id)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
