// "This one is hard": the card comes back sooner for a while, without counting as wrong
import { Icon } from '../parts/Icon.tsx'

interface Props {
  item: string
  was: boolean // marked before this visit
  off: boolean
  // held by the screen, which outlives the switch: an undo from the end screen brings it back
  set: ReadonlyMap<string, boolean>
  onSet: (m: Map<string, boolean>) => void
  save: (hard: boolean) => void
}

export function Hard({ item, was, off, set, onSet, save }: Props) {
  const on = set.get(item) ?? was
  return (
    <>
      {/* a switch, as aria-pressed is how the answers to pick from are found */}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        className="btn-bare min-h-12 underline aria-checked:bg-soft"
        disabled={off}
        onClick={() => {
          onSet(new Map(set).set(item, !on))
          save(!on)
        }}
      >
        {on && <Icon n="check" size={20} />}
        This one is hard
      </button>
      <p role="status" className="w-full text-center text-mute">
        {on && 'It comes back more often for a month.'}
      </p>
    </>
  )
}
