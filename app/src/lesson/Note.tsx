// the half-minute card for one grammar point
import type { Gram, Sent } from '@n5/content'
import { bits, examples, type Play } from '@n5/core'
import { useRef } from 'react'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Hear } from './Hear.tsx'

export interface Point {
  g: Gram
  ex: Sent[]
}

// the point and two sentences that use it, from the unit that teaches it
export function pointOf(u: { gram: Gram[]; sents: Sent[] }, id: string, p?: Play): Point | null {
  const g = u.gram.find((x) => x.id === id)
  return g
    ? {
        g,
        ex: examples(
          u.sents.filter((x) => x.g === id),
          p,
        ),
      }
    : null
}

// the note for the question just answered. Before that it would give the answer away
export function noteFor(units: { gram: Gram[]; sents: Sent[] }[], p: Play | null | undefined): Point | null {
  if (p?.phase !== 'right' && p?.phase !== 'wrong') return null
  const s = p.steps[p.at]
  if (!s || s.t === 'meet') return null
  for (const u of units) {
    const found = pointOf(u, s.item, p)
    if (found) return found
  }
  return null
}

const Example = ({ s }: { s: Sent }) => (
  <div data-example className="rounded-2xl bg-soft p-3">
    <Ja m={s.m} gap className="text-xl" />
    <p>
      <Meaning en={s.en} {...(s.hi && { hi: s.hi, of: s.id })} />
    </p>
    <Hear id={s.id} text={s.m} />
  </div>
)

export function Note({ g, ex }: Point) {
  const [first, ...more] = ex
  return (
    <div data-note className="card flex flex-col gap-3 text-left [overflow-wrap:anywhere]">
      {/* met in a sentence first, then named */}
      {first && <Example s={first} />}
      <p data-pattern lang="ja" className="text-3xl">
        {g.pat}
      </p>
      <p className="font-head text-xl font-bold">{g.en}</p>
      <p>{g.form}</p>
      <p data-trap>
        <span className="font-head font-semibold">Watch out: </span>
        {/* readings above, and the English left to wrap as English */}
        {bits(g.tip).map((b, i) =>
          b.r ? (
            <ruby key={i} lang="ja">
              {b.t}
              <rp>(</rp>
              <rt>{b.r}</rt>
              <rp>)</rp>
            </ruby>
          ) : (
            b.t
          ),
        )}
      </p>
      {more.map((s) => (
        <Example key={s.id} s={s} />
      ))}
      <details>
        <summary className="min-h-12 cursor-pointer py-3 font-head font-semibold">Sources</summary>
        <ul className="flex flex-col gap-2">
          {g.refs.map((r) => (
            <li key={r.url + r.where}>
              <a className="underline" href={r.url} target="_blank" rel="noreferrer">
                {r.source}
              </a>
              <span className="block text-sm text-mute">{r.where}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

// opened over a question that has been answered
export function NoteButton(p: Point) {
  const box = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="btn-bare min-h-12 underline" onClick={() => box.current?.showModal()}>
        Grammar note
      </button>
      <dialog
        ref={box}
        aria-label="Grammar note"
        className="m-auto max-h-[90dvh] w-[min(32rem,100%)] max-w-[calc(100%-0.5rem)] overflow-y-auto rounded-2xl bg-bg p-1 text-ink backdrop:bg-black/60"
      >
        <div className="sticky top-0 flex justify-end bg-bg py-1">
          <button type="button" className="btn" onClick={() => box.current?.close()}>
            Close
          </button>
        </div>
        <Note {...p} />
      </dialog>
    </>
  )
}
