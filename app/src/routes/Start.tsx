// the first ten minutes: hear あ and tap it, before anything is asked
import type { UnitFile } from '@n5/content'
import { kanaCheck, knowsKana, testOut, type KanaQ } from '@n5/core'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { loadUnits } from '../data.ts'
import { say } from '../lesson/Hear.tsx'
import { LANGS, setMeaning } from '../meaning.ts'
import { Chochi } from '../parts/Chochi.tsx'
import { Icon } from '../parts/Icon.tsx'
import { P } from '../platform.ts'
import { setStarted } from '../start.ts'
import { store } from '../store.ts'

const A = 'k_a'
const SIGNS = [
  ['あ', 'a'],
  ['い', 'i'],
  ['う', 'u'],
] as const
const PACE = [5, 10, 20]
const TRACKS = [
  ['daily', 'Daily life'],
  ['software', 'Software team'],
  ['jobs', 'Other jobs'],
] as const
const KANA_UNITS = 8
const FIRST = '/lesson/u01l01'

type At = 'hear' | 'meaning' | 'pace' | 'track' | 'kana' | 'check' | 'passed' | 'begin'

// a choice that cannot be written is not worth stopping for
const keep = (k: string, v: unknown) =>
  store()
    .then((db) => db?.set(k, v))
    .catch(() => {})

// the units are kept from the start of the check, so a lost network cannot lose the result
interface Quiz {
  qs: KanaQ[]
  i: number
  right: number
  units: UnitFile[]
  v: string
}

export function Component() {
  const go = useNavigate()
  const [at, setAt] = useState<At>('hear')
  const [tapped, setTapped] = useState<string | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [fail, setFail] = useState(false)
  const [lost, setLost] = useState(false)
  const head = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const got = tapped === 'あ'
  // the sound cannot be heard here, so it is written down instead
  const [deaf, setDeaf] = useState(false)
  // answers wake a moment after a sign appears, so a double tap cannot reach the next one
  const [armed, setArmed] = useState(-1)
  const taken = useRef(-1)
  const sign = quiz?.i
  useEffect(() => {
    if (sign === undefined) return
    const t = setTimeout(() => setArmed(sign), 400)
    return () => clearTimeout(t)
  }, [sign])

  // a browser may hold back sound until the first touch, so there is a button too
  useEffect(() => say(A, 'あ'), [])
  useEffect(() => {
    if (at !== 'hear') head.current?.focus()
  }, [at, quiz?.i])
  useEffect(() => {
    if (got) next.current?.focus()
  }, [got])

  const beginner = () => {
    setStarted()
    void go(FIRST)
  }

  // one load at a time: a second one would start the check again under the learner
  const busy = useRef(false)
  const check = async () => {
    if (busy.current) return
    busy.current = true
    setFail(false)
    try {
      const { units, v } = await loadUnits(KANA_UNITS)
      setArmed(-1)
      taken.current = -1
      setQuiz({ qs: kanaCheck(units, String(Date.now())), i: 0, right: 0, units, v })
      setAt('check')
    } catch {
      setFail(true)
    } finally {
      busy.current = false
    }
  }

  const answer = async (pick: number) => {
    if (!quiz || taken.current === quiz.i) return
    taken.current = quiz.i
    const right = quiz.right + (pick === quiz.qs[quiz.i]!.ans ? 1 : 0)
    if (quiz.i + 1 < quiz.qs.length) return setQuiz({ ...quiz, i: quiz.i + 1, right })
    setStarted()
    if (!knowsKana(right)) return setAt('begin')
    try {
      const db = await store()
      if (!db) throw new Error('no store')
      await db.finish(testOut(quiz.units), 'start', Date.now(), quiz.v)
    } catch {
      setLost(true)
    }
    setAt('passed')
  }

  const title = (t: ReactNode) => (
    <h1 ref={head} tabIndex={-1} className="text-center outline-none [overflow-wrap:anywhere]">
      {t}
    </h1>
  )
  const choice = (label: string, on: () => void, main = false) => (
    <button key={label} type="button" className={`btn w-full ${main ? 'btn-main' : ''}`} onClick={on}>
      {label}
    </button>
  )
  const q = quiz?.qs[quiz.i]

  return (
    <div className="page">
      <header className="flex justify-end">
        <button
          type="button"
          className="btn-bare"
          onClick={() => {
            setStarted()
            void go('/')
          }}
        >
          Skip
        </button>
      </header>
      <main className="flex flex-1 flex-col items-stretch justify-center gap-4">
        {at === 'hear' && (
          <>
            <div className="flex justify-center">
              <Chochi pose={got ? 'cheer' : 'hello'} size={130} sway />
            </div>
            {title(deaf ? 'Which one says "a"?' : 'Hear it, then tap it')}
            {!deaf && (
              <button type="button" className="btn btn-sun w-full text-xl" onClick={() => say(A, 'あ')}>
                <Icon n="play" fill /> Play the sound
              </button>
            )}
            <div
              className="grid grid-cols-3 gap-3"
              role="group"
              aria-label={deaf ? 'Which sign says a?' : 'Which sign did you hear?'}
            >
              {SIGNS.map(([c]) => (
                <button
                  key={c}
                  type="button"
                  lang="ja"
                  className={`btn flex-col !gap-0 !px-0 py-5 text-4xl ${
                    tapped !== c
                      ? ''
                      : got
                        ? '!border-good !bg-good-bg !text-good'
                        : '!border-miss !bg-miss-bg !text-miss'
                  }`}
                  aria-pressed={got && c === 'あ'}
                  onClick={() => {
                    if (got) return
                    setTapped(c)
                    say(c === 'あ' ? 'fx/right' : 'fx/wrong')
                  }}
                >
                  {c}
                  {tapped === c && <Icon n={got ? 'check' : 'cross'} />}
                </button>
              ))}
            </div>
            <p role="status" className="min-h-14 text-center text-lg font-semibold">
              {got ? (
                <>
                  Yes. That is <span lang="ja">あ</span>, your first Japanese sign.
                </>
              ) : (
                tapped && (
                  <>
                    That one is <span lang="ja">{tapped}</span>, said "{SIGNS.find(([c]) => c === tapped)![1]}".{' '}
                    {deaf ? 'Try again.' : 'Listen again.'}
                  </>
                )
              )}
            </p>
            {got && (
              <button ref={next} type="button" className="btn btn-main w-full" onClick={() => setAt('meaning')}>
                Continue
              </button>
            )}
            {!deaf && !got && (
              <button
                type="button"
                className="btn-bare min-h-12 justify-center underline"
                onClick={() => {
                  P.audio.stop()
                  setDeaf(true)
                  setTapped(null)
                  // the button is gone, so the new question takes the keyboard
                  queueMicrotask(() => head.current?.focus())
                }}
              >
                I can't listen now
              </button>
            )}
          </>
        )}
        {at === 'meaning' && (
          <>
            {title('Show meanings in')}
            {LANGS.map(([k, label]) =>
              choice(label, () => {
                setMeaning(k)
                setAt('pace')
              }),
            )}
          </>
        )}
        {at === 'pace' && (
          <>
            {title('How long on most days?')}
            {PACE.map((n) =>
              choice(`${n} minutes`, () => {
                void keep('pace', n).then(() => setAt('track'))
              }),
            )}
          </>
        )}
        {at === 'track' && (
          <>
            {title('Which conversations first?')}
            {TRACKS.map(([k, label]) =>
              choice(label, () => {
                void keep('track', k).then(() => setAt('kana'))
              }),
            )}
          </>
        )}
        {at === 'kana' && (
          <>
            {title('Can you already read kana?')}
            <p className="text-center">Kana are the two Japanese alphabets, hiragana and katakana.</p>
            {choice('No, start at the beginning', beginner, true)}
            {choice('Yes, check me', () => void check())}
            {fail && <p role="alert">The check did not load. Try again, or start at the beginning.</p>}
          </>
        )}
        {at === 'check' && quiz && q && (
          <>
            {title('How is this said?')}
            <p className="text-center text-mute">
              Sign {quiz.i + 1} of {quiz.qs.length}
            </p>
            <p lang="ja" data-sign className="card text-center text-6xl">
              {q.ch}
            </p>
            {q.opts.map((o, i) => (
              <button
                key={`${quiz.i}-${o}`}
                type="button"
                className="btn w-full"
                disabled={armed !== quiz.i}
                onClick={() => void answer(i)}
              >
                {o}
              </button>
            ))}
            <button
              type="button"
              className="btn-bare min-h-12 justify-center"
              disabled={armed !== quiz.i}
              onClick={() => void answer(-1)}
            >
              I do not know
            </button>
          </>
        )}
        {(at === 'passed' || at === 'begin') && (
          <>
            <div className="flex justify-center">
              <Chochi pose={at === 'passed' ? 'cheer' : 'think'} size={130} sway />
            </div>
            {title(at === 'passed' ? 'You can read kana' : 'Let us go through them')}
            <p className="text-center">
              {at === 'passed'
                ? lost
                  ? 'This browser would not save it, so the map will still start at kana.'
                  : 'The kana lessons are marked done. You start with words.'
                : 'A few quick lessons and every sign will be yours.'}
            </p>
            <Link className="btn btn-main w-full" to={at === 'passed' ? '/' : FIRST}>
              {at === 'passed' ? 'Go to the map' : 'Start at the beginning'}
            </Link>
          </>
        )}
      </main>
    </div>
  )
}
