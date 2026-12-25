// swaps an exercise that needs ears or a voice for one that does not
import type { Act, Step } from '@n5/core'

interface Props {
  s: Step
  on: (a: Act) => void
  off?: boolean
}

export function Cant({ s, on, off }: Props) {
  const all = [
    ['noEar', 'listen', 'noEar' in s && !!s.noEar],
    ['noVoice', 'speak', 'noVoice' in s && !!s.noVoice],
  ] as const
  return all.map(
    ([a, verb, has]) =>
      has && (
        <button key={a} type="button" className="btn-bare min-h-12 underline" disabled={off} onClick={() => on(a)}>
          I can't {verb} now
        </button>
      ),
  )
}
