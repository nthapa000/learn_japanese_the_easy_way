// the whole course, read once, for looking things up. The files are saved at install, so it works offline
import type { UnitFile, Word } from '@n5/content'
import { splitter } from '@n5/core'
import { useEffect, useState } from 'react'
import { loadUnits } from '../data.ts'

export interface Course {
  units: UnitFile[]
  v: string
  words: Map<string, Word>
  split: ReturnType<typeof splitter>
}

let made: Promise<Course> | undefined
let ready: Course | undefined

export const course = () =>
  (made ??= loadUnits(Infinity)
    .then(({ units, v }) => {
      const words = new Map(units.flatMap((u) => u.words).map((w) => [w.id, w]))
      return (ready = { units, v, words, split: splitter(units) })
    })
    .catch((e: unknown) => {
      // asked again next time, as the network may be back
      made = undefined
      throw e
    }))

export function useCourse(): Course | 'fail' | null {
  const [c, setC] = useState<Course | 'fail' | null>(ready ?? null)
  useEffect(() => {
    let off = false
    void course()
      .catch(() => 'fail' as const)
      .then((x) => !off && setC(x))
    return () => void (off = true)
  }, [])
  return c
}
