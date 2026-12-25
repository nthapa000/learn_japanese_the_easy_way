import { bits, groups, latin } from '@n5/core'
import { useState } from 'react'
import { usePrefs, type Prefs } from '../prefs.ts'

interface Props {
  m: string
  // spaces between word groups help in the first units, the exam has none
  gap?: boolean
  furi?: Prefs['furi']
  className?: string
  // it sits inside a button, so it can have no button of its own
  still?: boolean
  // writes no latin letters: a piece of a longer line, or an exam question
  part?: boolean
}

export function Ja({ m, gap = false, furi, className = '', still = false, part = false }: Props) {
  const p = usePrefs()
  const mode = furi ?? p.furi
  // the line that was opened, so the next one starts hidden again
  const [seen, setSeen] = useState('')
  const open = seen === m
  const show = mode === 'on' || (mode === 'tap' && open)
  const roma = p.romaji && !part ? latin(m) : ''
  // each word group stays whole at the end of a line
  const read = (s: string) =>
    bits(s).map((b, i) =>
      b.r ? (
        <ruby key={i}>
          {b.t}
          <rp>(</rp>
          {/* the space is kept while hidden, so the line never jumps */}
          <rt style={show ? undefined : { visibility: 'hidden' }}>{b.r}</rt>
          <rp>)</rp>
        </ruby>
      ) : (
        <span key={i}>{b.t}</span>
      ),
    )
  const body = groups(m).map((g, k) => {
    // [ ] is the word an exam question is about, underlined as on the paper
    const [, a, u, z] = /^(.*)\[(.+)\](.*)$/.exec(g) ?? []
    return (
      <span key={k} className={gap ? 'mr-[0.35em] inline-block' : 'inline-block'}>
        {u === undefined ? (
          read(g)
        ) : (
          <>
            {read(a!)}
            <u className="decoration-2 underline-offset-8">{read(u)}</u>
            {read(z!)}
          </>
        )}
      </span>
    )
  })
  const tap = mode === 'tap' && !still && m.includes('{')
  return (
    <span lang="ja" className={roma ? `inline-block ${className}` : className}>
      {tap ? (
        <button
          type="button"
          title="Show the reading"
          className="text-left"
          aria-pressed={open}
          onClick={() => setSeen(open ? '' : m)}
        >
          {body}
        </button>
      ) : (
        body
      )}
      {roma && (
        <span lang="ja-Latn" className="block text-base leading-normal font-normal text-mute">
          {roma}
        </span>
      )}
    </span>
  )
}
