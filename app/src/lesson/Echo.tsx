// speak over the recording and compare by ear. The microphone is not used
import type { Step } from '@n5/core'
import { Meaning } from '../parts/Meaning.tsx'
import { Tap } from '../parts/Tap.tsx'
import { Hear } from './Hear.tsx'

export function Echo({ s }: { s: Extract<Step, { t: 'echo' }> }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="card flex flex-col items-center gap-2 text-center">
        <Tap m={s.q.m!} className="text-3xl" />
        <Meaning en={s.q.en!} {...(s.q.hi && { hi: s.q.hi })} {...(s.q.of && { of: s.q.of })} cls="text-2xl" />
        <Hear id={s.snd} />
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-6">
        <li>Play it and listen.</li>
        <li>Play it again and speak along with the voice.</li>
        <li>Say it alone, then play it once more to compare.</li>
      </ol>
      <p className="text-sm text-mute">Nothing is recorded. Slow helps the first time.</p>
    </div>
  )
}
