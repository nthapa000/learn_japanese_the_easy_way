import type { Play } from '@n5/core'

// the memory aid of the question on screen, which takes longer than a second to read
export function why(p: Play | null | undefined) {
  const s = p?.steps[p.at]
  return s && s.t !== 'meet' && s.t !== 'echo' && s.t !== 'trace' && s.t !== 'match' ? s.why : undefined
}
