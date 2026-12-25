import { useEffect, useRef } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { P } from '../platform.ts'

// a breath between lines, and time to notice that something else has started
const GAP = 400

interface Props {
  ids: readonly string[]
  script?: readonly string[] | undefined
  done: boolean
  missed: unknown
}

export default function Listen({ ids, script, done, missed }: Props) {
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
