// the listening ladder: slow, normal, read the words, normal again, say it aloud
import { RUNGS, type Heard, type Rung } from '@n5/core'
import { useState } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Sheet } from '../parts/Sheet.tsx'
import { P } from '../platform.ts'
import { say } from './Hear.tsx'

const TEXT: Record<Rung, { head: string; do: string }> = {
  slow: { head: 'Listen, slowly', do: 'Only listen. Try to catch each sound.' },
  normal: { head: 'Listen at normal speed', do: 'The words stay hidden for now.' },
  read: { head: 'Read the words', do: 'Play it and follow along.' },
  again: { head: 'Listen again', do: 'The words are hidden. Hear them in your head.' },
  aloud: { head: 'Say it aloud', do: 'Say it with the voice, then alone. Nothing is recorded.' },
}
// the words are shown to read, and to say
const SHOWN = new Set<Rung>(['read', 'aloud'])

export function Ladder({ line, onDone }: { line: Heard; onDone?: (() => void) | undefined }) {
  // the step it is on, or null while shut
  const [at, setAt] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const rung = RUNGS[at ?? 0]!
  // each step plays from the tap that opens it, as some phones allow sound no other way
  const play = (r: Rung) => say(line.snd, line.m, r === 'slow')
  const go = (i: number) => {
    setAt(i)
    play(RUNGS[i]!)
  }
  const shut = () => {
    setAt(null)
    P.audio.stop()
  }
  const finish = () => {
    // once for each miss, however often it is climbed
    if (!done) onDone?.()
    setDone(true)
    shut()
  }
  return (
    <div className="flex flex-col items-center">
      <button type="button" className="btn w-full" onClick={() => go(0)}>
        <Icon n="slow" /> Listen step by step
      </button>
      <p role="status" className="text-center text-sm">
        {done && (onDone ? 'Saved as a listening review.' : 'This browser would not save it.')}
      </p>
      <Sheet open={at !== null} onClose={shut} title="Listen step by step">
        {at !== null && (
          <>
            <div aria-live="polite" className="flex flex-col gap-2">
              <p className="text-sm text-mute">
                Step {at + 1} of {RUNGS.length}
              </p>
              <h3 className="text-xl">{TEXT[rung].head}</h3>
              <p>{TEXT[rung].do}</p>
              {SHOWN.has(rung) && (
                <div className="flex flex-col items-center gap-1 text-center" data-words>
                  <Ja m={line.m} furi="on" className="text-3xl" />
                  {line.en && <Meaning en={line.en} {...(line.hi && { hi: line.hi })} cls="text-xl" />}
                </div>
              )}
            </div>
            <button type="button" className="btn btn-sun" onClick={() => play(rung)}>
              <Icon n="play" fill /> Play again
            </button>
            <button
              type="button"
              className="btn btn-main"
              onClick={() => (at + 1 < RUNGS.length ? go(at + 1) : finish())}
            >
              {at + 1 < RUNGS.length ? 'Next step' : 'Finish'}
            </button>
            <button type="button" className="btn-bare min-h-12 justify-center" onClick={shut}>
              Close
            </button>
          </>
        )}
      </Sheet>
    </div>
  )
}
