// the writing step: each character of the item in turn
import type { Step } from '@n5/core'
import { useEffect, useRef, useState } from 'react'
import { Pad, type Help } from './Pad.tsx'

interface Props {
  s: Extract<Step, { t: 'trace' }>
  strokes: Record<string, string[]>
  onDone: () => void
  onMemory?: () => void
}

// a new shape is traced twice and then with less to lean on
const ROUNDS: { help: Help; say: string; next: string }[] = [
  { help: 'trace', say: 'Trace 1 of 2', next: '' },
  { help: 'trace', say: 'Trace 2 of 2', next: 'Trace again' },
  { help: 'fade', say: 'Now with a faint guide', next: 'Try with a faint guide' },
]
const MEMORY: typeof ROUNDS = [{ help: 'memory', say: '', next: '' }]

export function Write({ s, strokes, onDone, onMemory }: Props) {
  const rounds = s.guide ? ROUNDS : MEMORY
  const chars = [...s.ch].filter((c) => strokes[c])
  const guided = chars.flatMap((c) => rounds.map((r) => ({ ...r, c })))
  // after tracing, writing it unaided is there for whoever wants it
  const [extra, setExtra] = useState(false)
  const turns = extra
    ? [...guided, ...chars.flatMap((c) => MEMORY.map((r) => ({ ...r, c, say: 'From memory' })))]
    : guided
  const [i, setI] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const t = turns[i]
  const next = useRef<HTMLButtonElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  // the button sits low on a short screen, under the bar at the bottom
  useEffect(() => {
    if (!drawn) return
    next.current?.scrollIntoView({ block: 'nearest' })
    next.current?.focus({ preventScroll: true })
  }, [drawn])
  // a new round is announced, and the keyboard is not left nowhere
  useEffect(() => {
    if (i) label.current?.focus()
  }, [i])
  return (
    <div className="flex flex-col items-center gap-2">
      {/* with nothing to trace, the question says which character is wanted */}
      {t?.help === 'memory' && <p className="text-center text-2xl">{s.q.en}</p>}
      {t ? (
        <>
          <p ref={label} tabIndex={-1} className="text-mute outline-none">
            {t.say || (turns.length > 1 && `Character ${i + 1} of ${turns.length}`)}
          </p>
          <Pad
            key={i}
            ch={t.c}
            paths={strokes[t.c]!}
            help={t.help}
            onDone={() => {
              if (i + 1 >= guided.length) onDone()
              setDrawn(i + 1 < turns.length || (!!s.guide && !extra))
            }}
          />
        </>
      ) : (
        <p>There is no stroke order for this one.</p>
      )}
      {drawn && (
        <button
          ref={next}
          type="button"
          className="btn w-full scroll-mb-28"
          onClick={() => {
            if (i + 1 >= turns.length) {
              setExtra(true)
              onMemory?.()
            }
            setI(i + 1)
            setDrawn(false)
          }}
        >
          {turns[i + 1] ? turns[i + 1]!.next || 'Next character' : 'Try it from memory'}
        </button>
      )}
    </div>
  )
}
