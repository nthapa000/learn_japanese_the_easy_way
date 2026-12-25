import type { ReactNode } from 'react'
import { say } from '../lesson/Hear.tsx'
import { usePrefs } from '../prefs.ts'
import { Icon } from './Icon.tsx'

export type Mark = 'none' | 'pick' | 'good' | 'miss' | 'dim'
const LOOK: Record<Mark, string> = {
  none: 'bg-card',
  pick: 'bg-soft',
  good: 'bg-good-bg !border-good text-good pop',
  miss: 'bg-miss-bg !border-miss text-miss shake',
  dim: 'bg-card opacity-50',
}

// one answer to choose. Right and wrong show with colour, an icon and words together
export function Opt({
  children,
  mark = 'none',
  onPick,
  disabled,
  lang,
  num,
}: {
  children: ReactNode
  mark?: Mark
  onPick: () => void
  disabled?: boolean
  lang?: string
  num?: number
}) {
  // the number is the key that picks it, so it goes when the keys do
  const { keys } = usePrefs()
  return (
    <button
      type="button"
      lang={lang}
      onClick={() => {
        // first, so a voice that the choice starts takes over
        say('fx/tap')
        onPick()
      }}
      disabled={disabled}
      aria-pressed={mark === 'pick'}
      className={`touch flex w-full items-center gap-3 px-4 py-2.5 text-left text-lg disabled:!opacity-100 ${LOOK[mark]}`}
    >
      {keys && num !== undefined && (
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-lg bg-soft font-head text-sm font-semibold text-ink"
        >
          {num}
        </span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
      {mark === 'good' && <Icon n="check" />}
      {mark === 'miss' && <Icon n="cross" />}
      {(mark === 'good' || mark === 'miss') && (
        <span className="sr-only">{mark === 'good' ? 'Right answer' : 'Not this one'}</span>
      )}
    </button>
  )
}
