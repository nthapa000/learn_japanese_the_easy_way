// after a wrong answer: "Why?" opens the note for what was asked, and it can be kept for later
import { doubts, type NoteRef, type Play } from '@n5/core'
import { useEffect, useState } from 'react'
import { Icon } from '../parts/Icon.tsx'
import type { Store } from '../store.ts'
import { Meet } from './Meet.tsx'
import { Over } from './Note.tsx'

// above the answer, as the grammar note is. The note leaves out sentences still to be asked
export function Why({ n, play }: { n: NoteRef; play: Play }) {
  return (
    <Over label="Why?" title="Why?">
      <Meet s={{ t: 'meet', id: `why_${n.item}`, of: n.of, item: n.item }} u={n.u} play={play} />
    </Over>
  )
}

// below the answer, so at large text the answer is not pushed out of sight
export function Keep({ item, db, v }: { item: string; db: Store; v: string }) {
  const [kept, setKept] = useState(false)
  useEffect(() => {
    let off = false
    void db.all().then((evs) => !off && doubts(evs).includes(item) && setKept(true))
    return () => void (off = true)
  }, [db, item])
  return (
    <p className="text-center">
      {/* one button all along, so the keyboard does not lose its place */}
      <button
        type="button"
        className={`btn-bare min-h-12 ${kept ? 'no-underline' : 'underline'}`}
        aria-disabled={kept}
        onClick={() => {
          if (kept) return
          setKept(true)
          void db.add({ kind: 'setting', item, data: { doubt: true } }, Date.now(), v)
        }}
      >
        {kept && <Icon n="check" size={20} />}
        {kept ? 'Kept in My doubts' : 'Keep as a doubt'}
      </button>
      <span role="status" className="sr-only">
        {kept && 'Kept in My doubts'}
      </span>
    </p>
  )
}
