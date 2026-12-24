// search the course in kana, kanji, romaji or English. All of it is on the device
import { finder, type Found } from '@n5/core'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useCourse } from '../look/course.ts'
import { Top } from '../look/Top.tsx'
import { inChosen } from '../meaning.ts'

// more than this is a list nobody reads, and it would slow every letter typed
const MOST = 20
const KIND: Record<Found['kind'], string> = { word: 'Word', kanji: 'Kanji', grammar: 'Grammar' }

export function Component() {
  const c = useCourse()
  // kept in the address, so "back" from a page returns to the same list
  const [at, setAt] = useSearchParams()
  // the box keeps its own text: the address follows a moment later, which broke a Japanese keyboard
  const [q, setQ] = useState(at.get('q') ?? '')
  const find = useMemo(() => {
    if (!c || c === 'fail') return null
    const made = finder(c.units)
    // run once before the first letter, which would otherwise pay for warming up
    for (const x of ['a', 'to eat', 'たべ']) made(x)
    return made
  }, [c])
  const all = useMemo(() => find?.(q) ?? [], [find, q])
  // fetched while the learner types, or the first list would wait for its letters
  useEffect(() => {
    void document.fonts.load('16px "Noto Sans JP"', 'あ')
    void document.fonts.load('16px "Noto Sans Devanagari"', 'अ')
  }, [])
  const count = all.length === 1 ? '1 result' : `${all.length} results`
  return (
    <main className="page">
      <Top title="Search" search={false} />
      <label className="flex flex-col gap-2">
        <span className="font-head font-semibold">A word, kanji or grammar point</span>
        <input
          type="search"
          className="touch w-full bg-card px-4 text-xl"
          value={q}
          onChange={(e) => {
            const v = e.target.value
            setQ(v)
            setAt(v ? { q: v } : {}, { replace: true })
          }}
          autoFocus
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      {c === 'fail' && <p role="alert">The course did not load. Check the connection.</p>}
      {c === null && <p role="status">Loading</p>}
      {find && !q.trim() && <p className="text-mute">Type in kana, kanji, romaji or English.</p>}
      <p role="status" className="text-sm text-mute">
        {find && q.trim()
          ? all.length
            ? all.length > MOST
              ? `${count}, the closest ${MOST} shown`
              : count
            : 'Nothing found'
          : ''}
      </p>
      <ul className="flex flex-col gap-2" aria-label="Results">
        {all.slice(0, MOST).map((x) => {
          const m = inChosen(x.en, x.hi)
          return (
            // rows off the screen are not drawn until they are scrolled to
            <li key={`${x.kind}-${x.id}`} className="[contain-intrinsic-size:auto_7rem] [content-visibility:auto]">
              <Link
                className="touch flex flex-col bg-card px-4 py-2 text-ink no-underline [overflow-wrap:anywhere]"
                to={`/look/${x.kind}/${x.id}`}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span lang="ja" className="text-2xl">
                    {x.title}
                  </span>
                  <span className="text-sm text-mute">{KIND[x.kind]}</span>
                </span>
                {x.read && (
                  <span lang="ja" className="text-mute">
                    {x.read}
                  </span>
                )}
                {m.en && <span>{m.en}</span>}
                {m.hi && <span lang="hi">{m.hi}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
