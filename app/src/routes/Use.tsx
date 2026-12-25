// the task that ends a unit: here are a few lines, pick the one the situation calls for
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { loadLesson } from '../data.ts'
import { Chochi } from '../parts/Chochi.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { usePrefs } from '../prefs.ts'
import { store } from '../store.ts'

async function load(id: string) {
  const d = await loadLesson(id)
  if (d?.row.kind !== 'use' || !d.u.use) return 'gone'
  const n = d.u.n + 1
  // the next unit starts at its first lesson. After unit 32 come the exam papers
  return { t: d.u.use, v: d.v, next: `u${String(n).padStart(2, '0')}l01`, db: await store() }
}
type Ready = Exclude<Awaited<ReturnType<typeof load>>, 'gone'>

export function Component() {
  const { id = '' } = useParams()
  const [ready, setReady] = useState<Ready | 'gone' | 'fail' | null>(null)
  useEffect(() => {
    let off = false
    setReady(null)
    void load(id)
      .catch(() => 'fail' as const)
      .then((r) => !off && setReady(r))
    return () => void (off = true)
  }, [id])

  if (ready && typeof ready !== 'string') return <Task key={id} id={id} {...ready} />
  return (
    <main className="page items-center justify-center text-center">
      {ready === null ? (
        <p role="status">Loading</p>
      ) : (
        <>
          <h1>{ready === 'gone' ? 'No task here' : 'The task did not load'}</h1>
          <p>{ready === 'gone' ? 'This address has no task.' : 'Check the connection and try again.'}</p>
          <Link className="btn btn-main w-full" to="/">
            Go home
          </Link>
        </>
      )}
    </main>
  )
}

function Task({ id, t, v, next, db }: Ready & { id: string }) {
  const [at, setAt] = useState(0)
  const [tried, setTried] = useState<number[]>([])
  const [lost, setLost] = useState(!db)
  const head = useRef<HTMLHeadingElement>(null)
  const forward = useRef<HTMLButtonElement>(null)
  // a reading cannot be asked for inside a button, so it shows unless it is switched off
  const furi = usePrefs().furi === 'off' ? 'off' : 'on'
  const ask = t.asks[at]
  const right = ask !== undefined && tried.includes(ask[1])

  useEffect(() => head.current?.focus(), [at])
  useEffect(() => forward.current?.focus(), [right])

  const go = () => {
    if (at === t.asks.length - 1)
      void db?.add({ kind: 'lesson', item: id, data: { pass: true } }, Date.now(), v).catch(() => setLost(true))
    setTried([])
    setAt(at + 1)
  }

  if (!ask)
    return (
      <main className="page">
        <div className="flex flex-col items-center gap-2 text-center">
          <Chochi pose="cheer" size={120} />
          <h1 ref={head} tabIndex={-1} className="outline-none">
            Task done
          </h1>
          {lost && <p role="alert">This browser is not saving progress.</p>}
        </div>
        <h2>What it all said</h2>
        <ul className="flex flex-col gap-3">
          {t.lines.map((l) => (
            <li key={l.id} className="card flex flex-col gap-1">
              <Ja m={l.m} className="text-xl" />
              <Meaning en={l.en} hi={l.hi} />
            </li>
          ))}
        </ul>
        <Link className="btn btn-main w-full" to={`/lesson/${next}`}>
          Continue
        </Link>
        <Link className="btn w-full" to="/">
          Back to the course
        </Link>
      </main>
    )

  return (
    <main className="page">
      <Link className="btn btn-bare self-start" to="/">
        Back to the course
      </Link>
      <h1 ref={head} tabIndex={-1} className="outline-none">
        {t.title}
      </h1>
      <p className="text-sm text-mute">
        {at + 1} of {t.asks.length}
      </p>
      <p className="text-lg font-semibold" id="ask">
        {ask[0]}
      </p>
      <ul className="flex flex-col gap-3" aria-labelledby="ask">
        {t.lines.map((l, i) => {
          const was = tried.includes(i)
          return (
            <li key={l.id}>
              <button
                type="button"
                data-line={i}
                className="card flex w-full flex-col gap-1 text-left [overflow-wrap:anywhere]"
                disabled={right || was}
                onClick={() => setTried([...tried, i])}
              >
                <Ja m={l.m} furi={furi} still className="text-xl" />
                {was && (
                  <span className="text-base">
                    <b>{i === ask[1] ? 'Yes. ' : 'Not this one. It says: '}</b>
                    <Meaning en={l.en} hi={l.hi} />
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      <p role="status" className="sr-only">
        {tried.length ? (right ? 'Right.' : 'Not this one. Try another.') : ''}
      </p>
      {right && (
        <button ref={forward} type="button" className="btn btn-main w-full" onClick={go}>
          {at === t.asks.length - 1 ? 'Finish' : 'Next'}
        </button>
      )}
    </main>
  )
}
