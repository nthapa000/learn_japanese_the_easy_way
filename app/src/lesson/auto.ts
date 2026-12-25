// a right answer with nothing to read moves on after a second, unless calm mode is on.
// After a mistake the sheet stays
import type { Play } from '@n5/core'
import { useEffect, useRef } from 'react'
import { usePrefs } from '../prefs.ts'

const WAIT = 1000
// a tap meant for the old screen can land on the new one
const LATE = 400

export function useAuto(phase: Play['phase'] | undefined, at: number | undefined, read: boolean, next: () => void) {
  const run = useRef(next)
  const { calm } = usePrefs()
  // a clock that only goes forward, whatever the device's time is set to
  const moved = useRef(-LATE)
  useEffect(() => {
    run.current = next
  })
  useEffect(() => {
    if (phase !== 'right' || read || calm) return
    const t = setTimeout(() => {
      // a word being looked up holds the screen, then Continue moves on
      if (document.querySelector('dialog[open]')) return
      moved.current = performance.now()
      run.current()
    }, WAIT)
    return () => clearTimeout(t)
  }, [phase, at, read, calm])
  return () => performance.now() - moved.current < LATE
}
