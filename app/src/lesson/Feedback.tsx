import type { Play, Step } from '@n5/core'
import { Ja } from '../parts/Ja.tsx'

// Japanese keeps its reading above it and is read in a Japanese voice; the rest is plain
const answerText = (t: string) =>
  /[ぁ-ヿ一-龥]/.test(t) ? <Ja m={t} furi="on" className="text-xl" /> : <span className="text-xl">{t}</span>

export function Feedback({ s, phase }: { s: Exclude<Step, { t: 'meet' | 'trace' | 'match' }>; phase: Play['phase'] }) {
  if (phase === 'ask') return null
  const answer = s.t === 'pick' ? (s.opts[s.ans]!.m ?? s.opts[s.ans]!.en!) : s.show
  const tone = phase === 'right' ? 'bg-good-bg text-good' : 'bg-miss-bg text-miss'
  return (
    <div className={`rounded-2xl p-3 ${tone}`}>
      <p className="font-head text-lg font-bold">
        {phase === 'right' ? 'Right' : phase === 'hint' ? 'Not quite. Try once more.' : 'Here is the answer'}
      </p>
      {phase === 'wrong' && <p>{answerText(answer)}</p>}
      {/* the memory aid names the answer, so it waits until the question is over */}
      {phase !== 'hint' && s.why && <p>{s.why}</p>}
    </div>
  )
}
