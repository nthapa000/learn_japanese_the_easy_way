// a sentence whose words can be tapped, for reading, meaning and "add to my reviews"
import { latin } from '@n5/core'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router'
import { useCourse, type Course } from '../look/course.ts'
import { WordCard } from '../look/WordCard.tsx'
import { usePrefs, type Prefs } from '../prefs.ts'
import { Ja } from './Ja.tsx'
import { Sheet } from './Sheet.tsx'

interface Props {
  m: string
  gap?: boolean
  furi?: Prefs['furi']
  className?: string
  // an exam question writes no latin letters
  part?: boolean
}

export function Tap({ m, gap = false, furi, className, part = false }: Props) {
  const c = useCourse()
  const p = usePrefs()
  const [ids, setIds] = useState<string[] | null>(null)
  if (!c || c === 'fail')
    return <Ja m={m} gap={gap} part={part} {...(furi && { furi })} {...(className && { className })} />
  // a word is a button already, so readings shown on a tap stay hidden: the card gives them
  const mode = furi ?? p.furi
  const roma = p.romaji && !part ? latin(m) : ''
  const inner = mode === 'on' ? 'on' : 'off'
  return (
    <span lang="ja" className={className}>
      {c.split(m).map((g, i) => (
        <span key={i} className={gap ? 'mr-[0.35em] inline-block' : 'inline-block'}>
          {g.map((x, j) =>
            x.ids.length ? (
              <button key={j} type="button" className="word" aria-haspopup="dialog" onClick={() => setIds(x.ids)}>
                <Ja m={x.m} furi={inner} part />
              </button>
            ) : (
              // outside the words, a reading can still be asked for with a tap
              <Ja key={j} m={x.m} furi={mode} part />
            ),
          )}
        </span>
      ))}
      {roma && (
        <span lang="ja-Latn" className="block text-base leading-normal font-normal text-mute">
          {roma}
        </span>
      )}
      {/* outside the sentence, which may be inside a paragraph or a form */}
      {ids && createPortal(<Looked c={c} ids={ids} close={() => setIds(null)} />, document.body)}
    </span>
  )
}

function Looked({ c, ids, close }: { c: Course; ids: string[]; close: () => void }) {
  // leaving a scene would lose the takes played so far
  const stay = /^\/(scene|story)\//.test(useLocation().pathname)
  // shut before it is taken away, so focus returns to the word
  const [open, setOpen] = useState(true)
  return (
    <Sheet open={open} onClose={close} title={ids.length > 1 ? 'It may be one of these' : 'Word'}>
      {ids.map((id) => (
        <div key={id} className="flex flex-col gap-2">
          <WordCard w={c.words.get(id)!} v={c.v} />
          {!stay && (
            <Link className="btn-bare min-h-12 justify-center" to={`/look/word/${id}`} onClick={close}>
              More about this word
            </Link>
          )}
        </div>
      ))}
      <button type="button" className="btn w-full" onClick={() => setOpen(false)}>
        Close
      </button>
    </Sheet>
  )
}
