import type { Play } from '@n5/core'
import { useEffect, type RefObject } from 'react'

// the keyboard goes where the next thing to do is
export function useStepFocus(
  form: RefObject<HTMLFormElement | null>,
  head: RefObject<HTMLHeadingElement | null>,
  at: number | undefined,
  phase: Play['phase'] | undefined,
) {
  useEffect(() => {
    const f = form.current
    if (!f) return
    const to =
      phase === 'right' || phase === 'wrong'
        ? f.querySelector<HTMLElement>('button[type=submit]')
        : (f.querySelector<HTMLElement>('input') ??
          (phase === 'hint' ? f.querySelector<HTMLElement>('main button[aria-pressed]:enabled') : null) ??
          head.current)
    to?.focus()
  }, [form, head, at, phase])
}
