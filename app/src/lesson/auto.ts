// a right answer with nothing to read moves on after a second. After a mistake the sheet stays
import type { Play } from '@n5/core'
import { useEffect, useRef } from 'react'

const WAIT = 1000
// a tap meant for the old screen can land on the new one
const LATE = 400

export function useAuto(phase: Play['phase'] | undefined, at: number | undefined, read: boolean, next: () => void) {
  const run = useRef(next)
  const moved = useRef(0)
  useEffect(() => {
    run.current = next
  })
  useEffect(() => {
    if (phase !== 'right' || read) return
    const t = setTimeout(() => {
      moved.current = Date.now()
      run.current()
    }, WAIT)
    return () => clearTimeout(t)
  }, [phase, at, read])
  return () => Date.now() - moved.current < LATE
}
