// "My doubts": what the learner kept after a wrong answer. Clearing one is a new line in the log
import { doubts, noteOf, wordMark, type NoteRef } from '@n5/core'
import { useEffect, useRef, useState } from 'react'
import { Meet } from '../lesson/Meet.tsx'
import { useCourse } from '../look/course.ts'
import { Top } from '../look/Top.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { store, type Store } from '../store.ts'

export function Component() {
  const c = useCourse()
  const [mine, setMine] = useState<{ db: Store | null; ids: string[] } | 'fail' | null>(null)
  const [cleared, setCleared] = useState(false)
  const said = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      const ids = db ? doubts(await db.all()) : []
      if (!off) setMine({ db, ids })
    })().catch(() => !off && setMine('fail'))
    return () => void (off = true)
  }, [])

  const body = () => {
    if (c === 'fail' || mine === 'fail') return <p role="alert">The list did not load. Check the connection.</p>
    if (!c || !mine) return <p role="status">Loading</p>
    const { db, ids } = mine
    if (!db) return <p role="alert">This browser is not saving progress, so no doubt can be kept.</p>
    // an item that has left the course has nothing to show
    const list = ids.flatMap((i) => noteOf(c.units, i) ?? [])
    const clear = (item: string) => {
      void db.add({ kind: 'setting', item, data: { doubt: false } }, Date.now(), c.v)
      setMine({ db, ids: ids.filter((x) => x !== item) })
      setCleared(true)
      // the button that was pressed is gone
      said.current?.focus()
    }
    return (
      <>
        {!list.length && <p>No doubts kept. After a wrong answer, tap "Keep as a doubt".</p>}
        <ul className="flex flex-col gap-4">
          {list.map((n) => (
            <Doubt key={n.item} n={n} onClear={() => clear(n.item)} />
          ))}
        </ul>
      </>
    )
  }

  return (
    <main className="page [overflow-wrap:anywhere]">
      <Top title="My doubts" />
      <p ref={said} tabIndex={-1} role="status" className={cleared ? 'text-mute' : 'sr-only'}>
        {cleared && 'Cleared.'}
      </p>
      {body()}
    </main>
  )
}

// what to call the item in the list, all of it from the course
function name({ of, item, u }: NoteRef): { ja: string; en: string; hi?: string } {
  if (of === 'kana') {
    const k = u.kana.find((x) => x.id === item)!
    return { ja: k.ch, en: k.ro }
  }
  if (of === 'word') {
    const w = u.words.find((x) => x.id === item)!
    return { ja: wordMark(w), en: w.en, ...(w.hi && { hi: w.hi }) }
  }
  if (of === 'kanji') {
    const k = u.kanji.find((x) => x.id === item)!
    return { ja: k.ch, en: k.en.slice(0, 2).join(', ') }
  }
  const g = u.gram.find((x) => x.id === item)!
  return { ja: g.pat, en: g.en }
}

function Doubt({ n, onClear }: { n: NoteRef; onClear: () => void }) {
  const [open, setOpen] = useState(false)
  const { ja, en, hi } = name(n)
  return (
    <li data-doubt={n.item} className="flex flex-col gap-2">
      <div className="card flex flex-col gap-2 !p-4">
        <Ja m={ja} furi="on" className="text-2xl" />
        <span>
          <Meaning en={en} {...(hi && { hi })} />
        </span>
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide the note' : 'Show the note'}
            <span className="sr-only">: {en}</span>
          </button>
          <button type="button" className="btn" onClick={onClear}>
            Clear<span className="sr-only">: {en}</span>
          </button>
        </div>
      </div>
      {open && <Meet s={{ t: 'meet', id: `why_${n.item}`, of: n.of, item: n.item }} u={n.u} />}
    </li>
  )
}
