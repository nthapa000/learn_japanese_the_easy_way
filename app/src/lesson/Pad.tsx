// draw a character stroke by stroke, with help that can be taken away
import { judgeStroke, type Pt } from '@n5/core'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { say as sound } from './Hear.tsx'

export type Help = 'trace' | 'fade' | 'memory'
interface Props {
  ch: string
  paths: readonly string[] // one per stroke, in order, in a 109 by 109 box
  help: Help
  onDone: () => void
}

const LINE = { fill: 'none', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function Pad({ ch, paths, help, onDone }: Props) {
  const [done, setDone] = useState(0)
  const [line, setLine] = useState<Pt[]>([])
  const [say, setSay] = useState('')
  const [fails, setFails] = useState(0)
  const [watch, setWatch] = useState(0) // counts the replays
  // from memory: one hint if asked for, and the lines drawn are kept to set beside the model
  const [asked, setAsked] = useState<number | null>(null)
  const [mine, setMine] = useState<Pt[][]>([])
  const [show, setShow] = useState(0)
  const status = useRef<HTMLParagraphElement>(null)
  const beside = useRef<HTMLDivElement>(null)
  // one contact draws at a time, so a palm cannot add to the line of a pen
  const pen = useRef<{ id: number; type: string; pts: Pt[] } | null>(null)
  // without the guide, the strokes shown by Watch are taken away again
  useEffect(() => {
    if (!watch || help === 'trace') return
    const t = setTimeout(() => setWatch(0), paths.length * 800 + 1500)
    return () => clearTimeout(t)
  }, [watch, help, paths.length])
  const all = done === paths.length
  // two misses bring the stroke back, however little help was asked for
  const hint = !all && (help === 'trace' || fails >= 2 || asked === done)
  const compare = all && help === 'memory'

  // it opens low on a short screen, under the bar at the bottom
  useEffect(() => {
    if (compare) beside.current?.scrollIntoView({ block: 'nearest' })
  }, [compare])

  const at = (e: PointerEvent<SVGSVGElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 109, ((e.clientY - r.top) / r.height) * 109]
  }
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (all || !e.isPrimary || e.button > 0) return
    // a pen takes over from a hand already down, and nothing else takes over
    if (pen.current && !(e.pointerType === 'pen' && pen.current.type === 'touch')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setWatch(0)
    pen.current = { id: e.pointerId, type: e.pointerType, pts: [at(e)] }
    setLine(pen.current.pts)
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (pen.current?.id !== e.pointerId) return
    pen.current.pts = [...pen.current.pts, at(e)]
    setLine(pen.current.pts)
  }
  const up = (e: PointerEvent<SVGSVGElement>) => {
    if (pen.current?.id !== e.pointerId) return
    const drawn = pen.current.pts
    drop(e)
    // a tap is not a stroke, even one that slips a little
    if (!drawn.some((p) => Math.hypot(p[0] - drawn[0]![0], p[1] - drawn[0]![1]) > 2)) return
    const fault = judgeStroke(drawn, paths, done, help === 'trace' ? 1.3 : 1)
    if (fault) {
      sound('fx/wrong')
      setFails(fails + 1)
      return setSay(fault.say)
    }
    setFails(0)
    setMine([...mine, drawn])
    setDone(done + 1)
    if (done + 1 < paths.length) return setSay(`Stroke ${done + 2} of ${paths.length}`)
    sound('fx/right')
    setSay(`${ch} is done`)
    onDone()
  }
  const drop = (e: PointerEvent<SVGSVGElement>) => {
    if (pen.current?.id !== e.pointerId) return
    pen.current = null
    setLine([])
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox="0 0 109 109"
        role="img"
        data-ch={ch}
        aria-label={`Writing pad for ${help === 'memory' ? 'the character asked for' : ch}`}
        className="card aspect-square w-full max-w-80 touch-none p-0 select-none"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={drop}
      >
        <path d="M54.5 4V105M4 54.5H105" className="stroke-line" strokeDasharray="3 4" fill="none" />
        {help !== 'memory' &&
          paths.map((d) => (
            <path
              key={d}
              d={d}
              data-guide
              {...LINE}
              className={`stroke-mute ${help === 'fade' ? 'opacity-10' : 'opacity-25'}`}
            />
          ))}
        {hint && <path d={paths[done]} data-hint {...LINE} className="stroke-mute opacity-60" />}
        {hint && <Dot d={paths[done]!} />}
        {!compare && paths.slice(0, done).map((d) => <path key={d} d={d} data-done {...LINE} className="stroke-ink" />)}
        {/* the model in red under the learner's own line, one stroke picked out at a time */}
        {compare &&
          paths.map((d, i) => (
            <g key={d} className={i === show ? '' : 'opacity-20'}>
              <path d={d} {...LINE} strokeWidth={7} className="stroke-main opacity-60" />
              <polyline data-mine points={mine[i]!.join(' ')} {...LINE} strokeWidth={3} className="stroke-ink" />
            </g>
          ))}
        {watch > 0 &&
          paths.map((d, i) => (
            <path
              key={`${watch}-${d}`}
              d={d}
              pathLength={1}
              {...LINE}
              className="stroke-main draw"
              style={{ animationDelay: `${i * 0.8}s` }}
            />
          ))}
        {line.length > 1 && <polyline points={line.join(' ')} {...LINE} className="stroke-ink" />}
      </svg>
      <p
        ref={status}
        tabIndex={-1}
        aria-live="polite"
        className={`flex min-h-7 items-center justify-center gap-1 text-center outline-none ${fails ? 'text-miss' : all ? 'text-good' : ''}`}
      >
        {!!(fails || all) && <Icon n={fails ? 'cross' : 'check'} />}
        {say || `Stroke 1 of ${paths.length}`}
      </p>
      {help === 'memory' && !all && asked === null && (
        <button
          type="button"
          className="btn-bare min-h-12 underline"
          onClick={() => {
            setAsked(done)
            // the button goes, so the keyboard is given somewhere to be
            status.current?.focus()
          }}
        >
          Show a hint
        </button>
      )}
      {compare && (
        <div ref={beside} className="flex scroll-mb-28 flex-col items-center gap-1 text-center">
          <p aria-live="polite">
            Comparing stroke {show + 1} of {paths.length}. Yours is the thin line, the model is the wide red one.
          </p>
          {paths.length > 1 && (
            <button
              type="button"
              className="btn-bare min-h-12 underline"
              onClick={() => setShow((show + 1) % paths.length)}
            >
              Next stroke
            </button>
          )}
        </div>
      )}
      {(help !== 'memory' || all) && (
        <button type="button" className="btn-bare min-h-12 underline" onClick={() => setWatch(watch + 1)}>
          Watch how it is drawn
        </button>
      )}
    </div>
  )
}

// where the next stroke starts
function Dot({ d }: { d: string }) {
  const [, x, y] = /M\s*([\d.]+)[\s,]*([\d.]+)/.exec(d)!
  return <circle cx={x} cy={y} r={4} className="fill-main" />
}
