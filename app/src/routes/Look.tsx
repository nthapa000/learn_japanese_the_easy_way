import { pointOf, type Point } from '@n5/core'
// one thing from the course on its own. Grammar points so far
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { loadUnits } from '../data.ts'
import { Note } from '../lesson/Note.tsx'

export function Component() {
  const { kind, id = '' } = useParams()
  const [p, setP] = useState<Point | 'none' | 'fail' | null>(null)
  useEffect(() => {
    if (kind !== 'grammar') return
    let off = false
    void loadUnits(Infinity)
      .then(({ units }) => units.map((u) => pointOf(u, id)).find((x) => x) ?? ('none' as const))
      .catch(() => 'fail' as const)
      .then((x) => !off && setP(x))
    return () => {
      off = true
    }
  }, [kind, id])
  return (
    <main className="page">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1>Look up</h1>
        <Link className="btn-bare min-h-12 underline" to="/">
          Home
        </Link>
      </header>
      {p === 'none' && <p>There is no such grammar point.</p>}
      {p === 'fail' && <p role="alert">The course did not load. Check the connection.</p>}
      {p && typeof p === 'object' && <Note {...p} />}
    </main>
  )
}
