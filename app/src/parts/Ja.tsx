import { bits, groups } from '@n5/core'
import { createContext, use, useState } from 'react'

export type Furi = 'on' | 'tap' | 'off'
export const FuriCtx = createContext<Furi>('on')

interface Props {
  m: string
  // spaces between word groups help in the first units, the exam has none
  gap?: boolean
  furi?: Furi
  className?: string
}

export function Ja({ m, gap = false, furi, className }: Props) {
  const set = use(FuriCtx)
  const mode = furi ?? set
  const [open, setOpen] = useState(false)
  const show = mode === 'on' || (mode === 'tap' && open)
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
  if (mode === 'tap' && m.includes('{'))
    return (
      <span lang="ja" className={className}>
        <button
          type="button"
          title="Show the reading"
          className="text-left"
          aria-pressed={open}
          onClick={() => setOpen(!open)}
        >
          {body}
        </button>
      </span>
    )
  return (
    <span lang="ja" className={className}>
      {body}
    </span>
  )
}
