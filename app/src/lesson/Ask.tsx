// one question. It shows the choices and hands the answer up; judging is done outside
import { asKana, kana, type Ask as Q, type Phase, drop } from '@n5/core'
import { lazy, Suspense, useEffect, useRef, useId, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Opt, type Mark } from '../parts/Opt.tsx'
import { Tap } from '../parts/Tap.tsx'
import { usePrefs } from '../prefs.ts'
import { Hear, say } from './Hear.tsx'
import type { Ear } from './Listen.tsx'
import { Notice } from './Notice.tsx'

// only the listening paper needs it, so it stays out of the first load
const Listen = lazy(() => import('./Listen.tsx'))

export type Answer = number | string | number[] | null

interface Props {
  s: Exclude<Q, { t: 'match' }>
  phase: Phase
  val: Answer
  missed: Answer
  onVal: (v: Answer) => void
  ear?: Ear | undefined
}

export function Ask({ s, phase, val, missed, onVal, ear }: Props) {
  const done = phase === 'right' || phase === 'wrong'
  // latin letters under an exam question would pick the answer
  const exam = !!s.q.gap
  const under = !!(s.q.passage || s.q.notice || s.q.heard)
  // the written word is the answer when the question is to hear it
  const hidden = s.t === 'pick' && !done && /hear/i.test(s.ask)
  const mark = (i: number, ans: number): Mark => {
    if (done && i === ans) return 'good'
    if (i === missed || (phase === 'wrong' && i === val)) return 'miss'
    if (done) return 'dim'
    return i === val ? 'pick' : 'none'
  }
  const pick = (i: number) => {
    if (s.t === 'pick') {
      const o = s.opts[i]!
      if (o.snd) say(o.snd)
    }
    onVal(i)
  }
  useNumbers((s.t === 'pick' || s.t === 'star') && !done ? s.opts.length : 0, missed, pick)
  return (
    <div className="flex flex-col gap-4">
      {s.t !== 'star' && (s.t !== 'part' || s.q.en) && (
        <div className="card flex flex-col items-center gap-2 text-center">
          {s.q.passage && (
            <p lang="ja" className="w-full text-left text-xl">
              <Ja m={s.q.passage} gap part />
            </p>
          )}
          {s.q.notice && <Notice n={s.q.notice} />}
          {s.q.heard && (
            <Suspense>
              <Listen ids={s.q.heard} script={s.q.script} done={done} missed={missed} ear={ear} />
            </Suspense>
          )}
          {s.q.m &&
            !hidden &&
            (s.q.big ? (
              <span lang="ja" className="text-8xl" style={{ fontFamily: 'var(--font-klee)' }}>
                {s.q.m}
              </span>
            ) : under ? (
              // a question under a text is read from the left, as the text is, before and after
              <div data-question className="w-full text-left text-xl">
                {done ? <Tap m={s.q.m} gap part /> : <Ja m={s.q.m} gap part />}
              </div>
            ) : done && !s.q.m.includes('[') ? (
              // tapping a word would give the answer away, so only afterwards
              <Tap m={s.q.m} className="text-3xl" gap={exam} part={exam} />
            ) : (
              <Ja m={s.q.m} className={exam ? 'text-2xl' : 'text-3xl'} gap={exam} part={exam} />
            ))}
          {s.q.en && (
            <div>
              <Meaning en={s.q.en} {...(s.q.hi && { hi: s.q.hi })} {...(s.q.of && { of: s.q.of })} cls="text-2xl" />
            </div>
          )}
          {s.q.snd && <Hear id={s.q.snd} />}
        </div>
      )}

      {s.t === 'star' && (
        <>
          {/* the exam's own layout: the sentence with four blanks, one of them starred */}
          <p lang="ja" className="card flex flex-wrap items-end justify-center gap-x-1 gap-y-3 text-2xl">
            <Ja m={s.before} gap part={exam} />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} data-blank className="inline-block min-w-10 border-b-4 border-ink text-center">
                {i === s.star ? (
                  // once it is over, the star holds the right piece
                  done || typeof val === 'number' ? (
                    <Ja m={s.opts[done ? s.ans : (val as number)]!} still part={exam} />
                  ) : (
                    <>
                      <span aria-hidden="true">★</span>
                      <span className="sr-only">star</span>
                    </>
                  )
                ) : (
                  '\u00a0'
                )}
              </span>
            ))}
            <Ja m={s.after} gap part={exam} />
          </p>
          <div className="grid grid-cols-2 gap-3">
            {s.opts.map((o, i) => (
              <Opt
                key={o}
                num={i + 1}
                mark={mark(i, s.ans)}
                disabled={done || i === missed}
                onPick={() => pick(i)}
                lang="ja"
              >
                <Ja m={o} still part={exam} />
              </Opt>
            ))}
          </div>
        </>
      )}

      {s.t === 'pick' && (
        <div className="flex flex-col gap-3">
          {s.opts.map((o, i) => (
            <Opt
              key={o.id}
              num={i + 1}
              mark={mark(i, s.ans)}
              disabled={done || i === missed}
              onPick={() => pick(i)}
              {...(o.m && { lang: 'ja' })}
            >
              {o.m ? (
                <Ja m={o.m} className="text-2xl" gap={exam} still part={exam} />
              ) : o.pat ? (
                <span>
                  <span lang="ja">{o.pat}</span>: {o.en}
                </span>
              ) : (
                <Meaning en={o.en!} {...(o.hi && { hi: o.hi })} />
              )}
            </Opt>
          ))}
        </div>
      )}

      {s.t === 'part' && (
        <>
          <p lang="ja" className="text-center text-2xl">
            <Ja m={s.before} gap part={exam} />{' '}
            <span className="inline-block min-w-12 border-b-4 border-ink">
              {typeof val === 'number' && <Ja m={s.opts[val]!} gap still part />}
            </span>{' '}
            <Ja m={s.after} gap part={exam} />
          </p>
          <div className="grid grid-cols-2 gap-3">
            {s.opts.map((o, i) => (
              <Opt key={o} mark={mark(i, s.ans)} disabled={done || i === missed} onPick={() => onVal(i)} lang="ja">
                <Ja m={o} gap still part />
              </Opt>
            ))}
          </div>
        </>
      )}

      {s.t === 'type' && <Typing show={s.show} val={typeof val === 'string' ? val : ''} done={done} onVal={onVal} />}

      {s.t === 'tiles' && <Tiles tiles={s.tiles} val={Array.isArray(val) ? val : []} done={done} onVal={onVal} />}
    </div>
  )
}

// keys 1 to 4 pick a choice. Focus then goes to Check, so Enter finishes the job
export function useNumbers(count: number, missed: Answer, pick: (i: number) => void) {
  // single keys can be turned off, for speech input and for slips of the hand
  const { keys } = usePrefs()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !Number.isInteger(i)) return
      if (!keys || i < 0 || i >= count || i === missed) return
      // drawn at once, as Check is off until something is picked
      flushSync(() => pick(i))
      document.querySelector<HTMLButtonElement>('button[type=submit]')?.focus()
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  })
}

// romaji may be typed for a Japanese answer, and the kana it makes is shown underneath
function Typing({ show, val, done, onVal }: { show: string; val: string; done: boolean; onVal: (v: string) => void }) {
  const want = kana(show)
  const hint = useId()
  // "how does it sound" wants latin letters, so those stay as they are
  const ja = /[ぁ-ヿ一-龥]/.test(want)
  const made = ja && /[a-z]/i.test(val.normalize('NFKC')) ? asKana(val, /^[ァ-ヿ]+$/.test(want)) : ''
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-2">
        <span className="font-head font-semibold">Your answer</span>
        <input
          className="touch w-full bg-card px-4 text-2xl"
          value={val}
          onChange={(e) => onVal(e.target.value)}
          // Enter belongs to the Japanese keyboard while it is still converting. Safari says so with 229
          onKeyDown={(e) =>
            e.key === 'Enter' && (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) && e.preventDefault()
          }
          readOnly={done}
          autoFocus
          aria-describedby={ja ? hint : undefined}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      {ja && (
        <p id={hint} className="text-sm text-mute">
          Type in Japanese, or in latin letters.
        </p>
      )}
      {/* the live region stays put, and the Japanese sits inside it */}
      <p aria-live="polite" className="min-h-10 text-2xl">
        {made && (
          <span lang="ja" data-made>
            {made}
          </span>
        )}
      </p>
    </div>
  )
}

const bare = (m: string) => m.replace(/[。、]/g, '')

export function Tiles({
  tiles,
  val,
  done,
  onVal,
}: {
  tiles: string[]
  val: number[]
  done: boolean
  onVal: (v: number[]) => void
}) {
  const move = (v: number[]) => {
    used.current = true
    onVal(v)
  }
  // a drag starts after a few pixels, so a tap stays a tap
  const grab = useRef<{ i: number; id: number; box: DOMRect; x: number; y: number; far: boolean } | null>(null)
  const moved = useRef(false)
  const end = (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current
    if (g?.id !== e.pointerId) return
    grab.current = null
    Object.assign(e.currentTarget.style, { transform: '', zIndex: '' })
    if (!g.far) return
    // let go where it was picked up: a shaky tap, so the click goes through
    const { left, right, top, bottom } = g.box
    if (e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom) return
    moved.current = true
    if (e.type === 'pointercancel') return
    // the tile under the finger, or the row it was let go on
    const under = document
      .elementsFromPoint(e.clientX, e.clientY)
      .filter((n) => n !== e.currentTarget && !e.currentTarget.contains(n))
    const to = under[0]?.closest<HTMLElement>('[data-row]')
    if (to?.dataset.row === 'bank') return move(val.filter((x) => x !== g.i))
    if (!to) return
    const on = under[0]!.closest<HTMLElement>('[data-at]')
    if (!on) return move(drop(val, g.i, null))
    // the right half of a tile means behind it
    const box = on.getBoundingClientRect()
    move(drop(val, g.i, Number(on.dataset.at), e.clientX > box.left + box.width / 2))
  }
  const tile = (i: number, on: () => void, placed: boolean) => (
    <button
      key={i}
      type="button"
      className="touch relative max-w-full touch-none bg-card px-4 text-xl break-words select-none"
      data-at={placed ? i : undefined}
      disabled={done}
      onPointerDown={(e) => {
        // one finger at a time, and only the main button
        if (grab.current || e.button !== 0) return
        moved.current = false
        const box = e.currentTarget.getBoundingClientRect()
        grab.current = { i, id: e.pointerId, box, x: e.clientX, y: e.clientY, far: false }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const g = grab.current
        if (g?.id !== e.pointerId) return
        const [dx, dy] = [e.clientX - g.x, e.clientY - g.y]
        g.far ||= Math.hypot(dx, dy) > 8
        if (g.far) Object.assign(e.currentTarget.style, { transform: `translate(${dx}px, ${dy}px)`, zIndex: '10' })
      }}
      onPointerUp={end}
      onPointerCancel={end}
      // the click that follows a drag is not a tap
      onClick={(e) => {
        const after = moved.current && e.detail
        moved.current = false
        if (after) return
        say('fx/tap')
        on()
      }}
    >
      <Ja m={bare(tiles[i]!)} still />
    </button>
  )
  const bank = useRef<HTMLDivElement>(null)
  // the tile that was pressed has gone, so hand the keyboard to the next one
  const used = useRef(false)
  useEffect(() => {
    if (!used.current || document.activeElement !== document.body) return
    const next = bank.current?.querySelector('button')
    // a lesson has a submit button, a scene has its Check
    ;(next ?? document.querySelector<HTMLButtonElement>('button[type=submit], footer .btn-main:enabled'))?.focus()
  }, [val])
  return (
    <>
      <div
        aria-label="Your sentence"
        role="group"
        data-row="line"
        className="flex min-h-16 flex-wrap gap-2 border-b-2 border-line pb-2"
      >
        {val.map((i) => tile(i, () => move(val.filter((x) => x !== i)), true))}
      </div>
      <div ref={bank} aria-label="Words to use" role="group" data-row="bank" className="flex min-h-16 flex-wrap gap-2">
        {tiles.map((_, i) => (val.includes(i) ? null : tile(i, () => move([...val, i]), false)))}
      </div>
    </>
  )
}
