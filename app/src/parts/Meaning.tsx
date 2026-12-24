import { inChosen } from '../meaning.ts'
import { say } from '../lesson/Hear.tsx'
import { Icon } from './Icon.tsx'

// a meaning in the chosen language. `of` names the recording and adds a button for it
export function Meaning({ en, hi, of, cls = '' }: { en: string; hi?: string; of?: string; cls?: string }) {
  const m = inChosen(en, hi)
  return (
    <>
      {m.en && <span className={`block ${cls}`}>{m.en}</span>}
      {m.hi && (
        <span className={`block ${cls}`}>
          <span lang="hi">{m.hi}</span>
          {of && (
            <button
              type="button"
              className="btn-bare ml-2 min-h-12 min-w-12 align-middle"
              onClick={() => say(`hi/${of}`, m.hi)}
            >
              <Icon n="play" fill /> <span className="sr-only">Play in Hindi</span>
            </button>
          )}
        </span>
      )}
    </>
  )
}
