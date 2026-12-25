// five pairs, joined one tap on each side. A wrong pair costs nothing
import type { Step } from '@n5/core'
import { useEffect, useRef, useState } from 'react'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Opt, type Mark } from '../parts/Opt.tsx'
import { usePrefs } from '../prefs.ts'
import { say } from './Hear.tsx'
import { store } from '../store.ts'

interface Props {
  s: Extract<Step, { t: 'match' }>
  val: number[] // the pairs joined so far
  onVal: (v: number[]) => void
}

export function Match({ s, val, onVal }: Props) {
  const [sel, setSel] = useState<number | null>(null)
  const [miss, setMiss] = useState<[number, number] | null>(null)
  const done = val.length === s.pairs.length
  const left = useRef<HTMLDivElement>(null)
  // the pressed button is now disabled, so hand the keyboard to the next one
  useEffect(() => {
    const at = document.activeElement
    if (!val.length || !(at === document.body || at?.matches(':disabled'))) return
    const next = left.current?.querySelector<HTMLButtonElement>('button:enabled')
    ;(next ?? document.querySelector<HTMLButtonElement>('button[type=submit]'))?.focus()
  }, [val])
  const mark = (i: number, wrong: boolean): Mark =>
    val.includes(i) ? 'good' : wrong ? 'miss' : i === sel ? 'pick' : 'none'

  const join = (i: number) => {
    if (sel === null) return
    setSel(null)
    const right = i === sel
    say(right ? 'fx/right' : 'fx/wrong')
    if (right) onVal([...val, i])
    else setMiss([sel, i])
  }

  return (
    <div className="flex flex-col gap-3">
      <Clock stop={done} />
      {/* sized in rem: large text gets one column, not a word broken at every letter */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
        <div ref={left} role="group" aria-label="Japanese" className="flex flex-col gap-3">
          {s.pairs.map((p, i) => (
            <Opt
              key={p.m}
              lang="ja"
              mark={mark(i, miss?.[0] === i && sel === null)}
              disabled={val.includes(i)}
              onPick={() => {
                setMiss(null)
                setSel(i)
              }}
            >
              <Ja m={p.m} className="text-2xl" still />
            </Opt>
          ))}
        </div>
        <div role="group" aria-label="Meanings" className="flex flex-col gap-3">
          {s.right.map((i) => (
            <Opt key={i} mark={mark(i, miss?.[1] === i)} disabled={val.includes(i)} onPick={() => join(i)}>
              <span className="[overflow-wrap:anywhere]">
                <Meaning en={s.pairs[i]!.en} {...(s.pairs[i]!.hi && { hi: s.pairs[i]!.hi })} />
              </span>
            </Opt>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="min-h-7 text-center">
        {done
          ? 'All joined'
          : miss
            ? 'Not a pair'
            : sel !== null
              ? 'Now pick its meaning'
              : val.length
                ? `Matched. ${s.pairs.length - val.length} to go`
                : 'Pick a word on the left'}
      </p>
    </div>
  )
}

// counts up and never runs out. It can be hidden for good
function Clock({ stop }: { stop: boolean }) {
  const [secs, setSecs] = useState(0)
  const [calm, setCalm] = useState<boolean | null>(null)
  // calm mode has no clock to show or to hide
  const quiet = usePrefs().calm
  useEffect(() => {
    let off = false
    void store()
      .then((db) => db?.get('calm', false) ?? false)
      .then((c) => !off && setCalm(c))
    return () => {
      off = true
    }
  }, [])
  useEffect(() => {
    if (stop) return
    const t = setInterval(() => setSecs((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [stop])
  if (quiet || calm === null) return null
  const flip = () => {
    setCalm(!calm)
    void store().then((db) => db?.set('calm', !calm))
  }
  return (
    <div className="flex items-center justify-end gap-2 text-mute">
      {!calm && <span role="timer">{secs} s</span>}
      <button type="button" className="btn-bare min-h-12 underline" onClick={flip}>
        {calm ? 'Show clock' : 'Hide clock'}
      </button>
    </div>
  )
}
