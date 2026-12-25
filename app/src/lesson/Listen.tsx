import { useEffect, useRef, useState } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { P } from '../platform.ts'

// a breath between lines, and time to notice that something else has started
const GAP = 400

// in a mock exam the talk starts by itself and is heard once
export interface Ear {
  played: boolean
  start: () => void
}

interface Props {
  ids: readonly string[]
  script?: readonly string[] | undefined
  done: boolean
  missed: unknown
  ear?: Ear | undefined
}

export default function Listen({ ids, script, done, missed, ear }: Props) {
  return ear ? <Once ids={ids} ear={ear} /> : <Again ids={ids} script={script} done={done} missed={missed} />
}

function Again({ ids, script, done, missed }: Omit<Props, 'ear'>) {
  // each press has a number, and an older run ends when it changes
  const run = useRef(0)
  useEffect(
    () => () => {
      run.current++
      P.audio.stop()
    },
    [ids],
  )
  // any answer ends the talk, so it never speaks over the result or the hint
  useEffect(() => {
    run.current++
  }, [done, missed])

  const play = async (slow?: boolean) => {
    const me = ++run.current
    for (const id of ids) {
      await P.audio.play(id, { ...(slow && { slow }) }).catch(() => {})
      await new Promise((r) => setTimeout(r, GAP))
      if (me !== run.current) return
    }
  }
  return (
    <>
      <span className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-sun" onClick={() => void play()}>
          <Icon n="play" fill /> Play
        </button>
        <button type="button" className="btn" onClick={() => void play(true)}>
          <Icon n="slow" /> Slow
        </button>
      </span>
      {done && script && (
        <ul data-script lang="ja" className="w-full text-left text-lg">
          {script.map((m) => (
            <li key={m} className="py-1">
              <Ja m={m} gap part />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Once({ ids, ear }: { ids: readonly string[]; ear: Ear }) {
  const run = useRef(0)
  const [at, setAt] = useState<'on' | 'over' | 'fail'>(ear.played ? 'over' : 'on')
  // which spoken choice is being heard, 0 before them
  const [say, setSay] = useState(0)
  const play = async () => {
    const me = ++run.current
    setAt('on')
    let n = 0
    for (const id of ids) {
      if (/-o\d+$/.test(id)) setSay(++n)
      const ok = await P.audio.play(id).then(
        () => true,
        () => false,
      )
      if (me !== run.current) return
      // a talk that could not be heard is not used up
      if (!ok) return setAt('fail')
      await new Promise((r) => setTimeout(r, GAP))
      if (me !== run.current) return
    }
    ear.start()
    setAt('over')
  }
  const stop = () => {
    run.current++
    P.audio.stop()
  }
  useEffect(() => {
    if (!ear.played) void play()
    return stop
    // once for each question, whatever else is drawn again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids])

  return (
    <div className="flex flex-col items-center gap-2">
      <p role="status" data-ear={at}>
        {at === 'on'
          ? say
            ? `Choice ${say}`
            : 'Listen. It plays once.'
          : at === 'over'
            ? 'It has been played.'
            : 'The sound could not play.'}
      </p>
      {at === 'fail' && (
        <button type="button" className="btn btn-sun" onClick={() => void play()}>
          <Icon n="play" fill /> Try again
        </button>
      )}
    </div>
  )
}
