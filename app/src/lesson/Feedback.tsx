import { given, whyWrong, type Play, type Step } from '@n5/core'
import { useState } from 'react'
import { Icon } from '../parts/Icon.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Tap } from '../parts/Tap.tsx'

// Japanese keeps its reading above it and is read in a Japanese voice; the rest is plain
const answerText = (t: string) =>
  /[ぁ-ヿ一-龥]/.test(t) ? <Tap m={t} furi="on" className="text-xl" /> : <span className="text-xl">{t}</span>

interface Props {
  s: Exclude<Step, { t: 'meet' | 'echo' | 'trace' | 'match' }>
  phase: Play['phase']
  // the last wrong answer
  missed: number | string | number[] | null
  // for an answer the learner made: keep it for a second look
  onDispute?: () => void
}

export function Feedback({ s, phase, missed, onDispute }: Props) {
  const [noted, setNoted] = useState('')
  if (phase === 'ask') return null
  const pick = s.t === 'pick' ? s.opts[s.ans]! : null
  const answer = pick ? pick.m : (s as { show: string }).show
  const right = phase === 'right'
  const tone = right ? 'bg-good-bg text-good' : 'bg-miss-bg text-miss'
  // the memory aid names the answer, so it waits until the question is over
  const why = phase !== 'hint' && (s.why ?? (phase === 'wrong' && missed !== null ? whyWrong(s, missed) : undefined))
  // each different answer can be noted
  const key = missed === null ? '' : `${s.id}:${given(s, missed)}`
  return (
    <div className={`rounded-2xl p-3 ${tone}`} data-waits={!!why}>
      <p className="flex items-center gap-2 font-head text-lg font-bold">
        <Icon n={right ? 'check' : 'cross'} />
        {right ? 'Right' : phase === 'hint' ? 'Not quite. Try once more.' : 'Here is the answer'}
      </p>
      {phase !== 'hint' && (
        <div>
          {answer ? answerText(answer) : <Meaning en={pick!.en!} {...(pick!.hi && { hi: pick!.hi })} cls="text-xl" />}
        </div>
      )}
      {why && <p>{why}</p>}
      {!right && onDispute && key && (s.t === 'type' || s.t === 'tiles') && (
        <p>
          {noted === key ? (
            'Noted on this device.'
          ) : (
            <button
              type="button"
              className="btn-bare min-h-12 underline"
              onClick={() => {
                setNoted(key)
                onDispute()
              }}
            >
              My answer should count
            </button>
          )}
        </p>
      )}
    </div>
  )
}
