// the writing step: each character of the item in turn
import type { Step } from '@n5/core'
import { useState } from 'react'
import { Pad } from './Pad.tsx'

interface Props {
  s: Extract<Step, { t: 'trace' }>
  strokes: Record<string, string[]>
  onDone: () => void
}

export function Write({ s, strokes, onDone }: Props) {
  const chars = [...s.ch].filter((c) => strokes[c])
  const [i, setI] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const c = chars[i]
  return (
    <div className="flex flex-col items-center gap-2">
      {!s.guide && <p className="text-center text-2xl">{s.q.en}</p>}
      {c ? (
        <Pad
          key={i}
          ch={c}
          paths={strokes[c]!}
          help={s.guide ? 'trace' : 'memory'}
          onDone={() => (i + 1 < chars.length ? setDrawn(true) : onDone())}
        />
      ) : (
        <p>There is no stroke order for this one.</p>
      )}
      {drawn && (
        <button
          type="button"
          className="btn w-full"
          onClick={() => {
            setI(i + 1)
            setDrawn(false)
          }}
        >
          Next character
        </button>
      )}
    </div>
  )
}
