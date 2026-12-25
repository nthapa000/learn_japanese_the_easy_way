// the theatre: four takes, each with less help, then the key phrases alone
import type { Talk } from '@n5/content'
import {
  beat,
  closeness,
  plain,
  romaji,
  sceneDue,
  startScene,
  step,
  verdict,
  type Beat,
  type SceneS,
  type TakeName,
} from '@n5/core'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Tiles } from '../lesson/Ask.tsx'
import { say } from '../lesson/Hear.tsx'
import { Icon } from '../parts/Icon.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Romaji } from '../parts/Romaji.tsx'
import { usePrefs } from '../prefs.ts'
import { Tap } from '../parts/Tap.tsx'
import { Lanterns } from '../parts/Lanterns.tsx'
import { inChosen } from '../meaning.ts'
import { P } from '../platform.ts'
import { Curtain } from '../scene/Curtain.tsx'
import { loadScene, loadStory } from '../scene/data.ts'
import { Bubble, who } from '../scene/Line.tsx'
import { Stage } from '../scene/Stage.tsx'
import { store, type Store } from '../store.ts'

const TAKE: Record<TakeName, string> = {
  watch: 'Take 1. Watch and listen',
  choose: 'Take 2. Choose your line',
  build: 'Take 3. Build your line',
  memory: 'Take 4. Say it from memory',
  encore: 'Encore. The key phrases',
}
const LISTEN = 8000
const SAID = { clear: 'Heard you clearly', close: 'Close. I heard', other: 'I heard something else' }

interface Ready {
  t: Talk
  v: string
  short: boolean // takes 1 and 2 only, with romaji
  next: string | undefined
  db: Store | null
  english: boolean
  story?: string // the lesson this play finishes
}

export function Component() {
  const { id = '' } = useParams()
  const story = useLocation().pathname.startsWith('/story/')
  return <Loader key={`${story}-${id}`} id={id} story={story} />
}

function Loader({ id, story }: { id: string; story: boolean }) {
  type Shut = { shut: { title: string; from: number } }
  const [ready, setReady] = useState<Ready | Shut | 'none' | 'fail' | null>(null)

  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      // a log that cannot be read is a failure: taken as empty, it would shut scenes wrongly
      const d = await (async () => (story ? loadStory(id) : loadScene(id, (await db?.all()) ?? [])))().catch(
        () => 'fail' as const,
      )
      if (!d || d === 'fail' || ('shut' in d && d.shut))
        return void (!off && setReady(d ? (d as Shut | 'fail') : 'none'))
      const english = (await db?.get('english', true)) ?? true
      if (!off) setReady({ ...d, db, english, ...(story && { story: id }) })
    })()
    return () => {
      off = true
      P.audio.stop()
      P.speech.stop()
    }
  }, [id, story])

  if (ready && typeof ready === 'object' && 't' in ready) return <Theatre {...ready} />
  const shut = ready && typeof ready === 'object' ? ready.shut : null
  return (
    <main className="page items-center justify-center text-center">
      {ready === null ? (
        <p role="status">Loading</p>
      ) : (
        <>
          <h1>{shut ? `Opens at unit ${shut.from}` : ready === 'none' ? 'No such scene' : 'The scene did not load'}</h1>
          {shut && (
            <p>
              Do the lessons up to unit {shut.from}, then play {shut.title}.
            </p>
          )}
          <Link className="btn btn-main w-full" to={story ? '/' : '/scenes'}>
            {story ? 'Go home' : 'All scenes'}
          </Link>
          {shut && (
            <Link className="btn w-full" to="/">
              To the lessons
            </Link>
          )}
        </>
      )}
    </main>
  )
}

// what the learner has done on the turn in front of them
interface Turn {
  tries: number
  bad: number[]
  tiles: number[]
  shown: boolean // the line or answer is on screen
  msg: string
  mood: 'good' | 'puzzled' | null
  ok: boolean | null // the last answer, if it was judged
  listening: boolean
}
const FRESH: Turn = { tries: 0, bad: [], tiles: [], shown: false, msg: '', mood: null, ok: null, listening: false }

const soundOf = (b: Beat, t: Talk) =>
  b.k === 'phrase'
    ? { id: b.p.id, text: b.p.m }
    : b.k === 'ask'
      ? { id: `${t.id}-q`, text: t.q.m }
      : { id: b.line.id, text: b.line.m }

function Theatre({ t, v, short, next: after, db, english: was, story }: Ready) {
  const start = () => startScene(t, t.id, short ? 2 : undefined)
  const [s, setS] = useState<SceneS>(start)
  const [own, setLatin] = useState(short)
  // with romaji on in settings every line has its letters already, so the scene adds none
  const roma = usePrefs().romaji
  const latin = own && !roma
  const [turn, setTurn] = useState<Turn>(FRESH)
  const [english, setEnglish] = useState(was)
  const [mic, setMic] = useState(false)
  // for the rest of this scene, lines are thought instead of spoken
  const [hush, setHush] = useState(false)
  const [end, setEnd] = useState<{ due: string | null; lost?: true } | null>(null)
  const [missed, setMissed] = useState<ReadonlySet<string>>(new Set())
  const head = useRef<HTMLHeadingElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const answers = useRef<HTMLDivElement>(null)
  const said = useRef<HTMLParagraphElement>(null)
  const foot = useRef<HTMLElement>(null)
  // an answer that arrives after the turn has passed is dropped
  const at = useRef(0)
  const b = beat(s)
  const key = `${s.t}-${s.i}`
  const take = s.takes[Math.min(s.t, s.takes.length - 1)]!

  useEffect(() => void P.speech.ready().then(setMic), [])

  // a line that is only listened to plays by itself
  useEffect(() => {
    if (b?.k === 'line') say(b.line.id, b.line.m)
    // only a new turn starts a sound
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  // scrolls only as far as needed to sit above the bottom bar
  const reveal = (el: HTMLElement) => {
    el.style.scrollMarginBottom = `${(foot.current?.offsetHeight ?? 0) + 8}px`
    el.scrollIntoView({ block: 'nearest' })
  }

  // a small screen moves just far enough to show what has to be answered
  useEffect(() => {
    scrollTo(0, 0)
    const el = answers.current
    if (!el?.childElementCount) return
    reveal(el)
    // the page can still grow after this, so it is done again until the learner touches the screen
    const grown = new ResizeObserver(() => reveal(el))
    grown.observe(el.parentElement!)
    const touched = ['pointerdown', 'keydown', 'wheel'] as const
    const stop = () => grown.disconnect()
    for (const e of touched) addEventListener(e, stop, { once: true })
    return () => {
      stop()
      for (const e of touched) removeEventListener(e, stop)
    }
  }, [key])

  // what was just said about the answer is brought into view
  useEffect(() => {
    if (turn.msg && said.current) reveal(said.current)
  }, [turn.msg])

  // the keyboard goes to the next thing to do
  useEffect(() => {
    // Next becomes a Check that cannot be pressed yet, and would drop the keyboard a moment later
    const on = document.activeElement
    const free = !on || on === document.body || on.matches(':disabled, [aria-disabled="true"]')
    const go = main.current
    if (go && go.getAttribute('aria-disabled') !== 'true') go.focus({ preventScroll: true })
    else if (free) head.current?.focus({ preventScroll: true })
  }, [key, turn.shown, hush, mic])
  useEffect(() => {
    const on = document.activeElement
    if (turn.bad.length && (on === document.body || on?.matches(':disabled')))
      answers.current?.querySelector<HTMLButtonElement>('button:enabled')?.focus({ preventScroll: true })
  }, [turn.bad.length])

  const finish = async (n: SceneS) => {
    say('fx/scene')
    if (!db) return setEnd({ due: null, lost: true })
    let saved = false
    try {
      if (story) {
        await db.add({ kind: 'lesson', item: story, data: { pass: true } }, Date.now(), v)
        return setEnd({ due: null })
      }
      const data = { pass: true, right: n.right, tried: n.tried, ...(short && { short }) }
      await db.add({ kind: 'scene', item: t.id, data }, Date.now(), v)
      saved = true
      setEnd({ due: sceneDue(await db.all(), t.id).due })
    } catch {
      // a play that was written but not read back is still saved, only its date is unknown
      setEnd(saved ? { due: null } : { due: null, lost: true })
    }
  }

  const next = (ok?: boolean) => {
    at.current++
    P.audio.stop()
    P.speech.stop()
    const n = step(s, ok)
    if (ok === false && b && b.k !== 'ask') setMissed(new Set(missed).add(b.id))
    setS(n)
    setTurn(FRESH)
    if (n.done) void finish(n)
  }

  const again = () => {
    at.current++
    setEnd(null)
    setMissed(new Set())
    setTurn(FRESH)
    setS(start())
  }

  if (!b)
    return end ? (
      <Curtain
        t={t}
        story={!!story}
        short={short}
        next={after}
        missed={missed.size}
        due={end.due}
        lost={!!end.lost}
        again={again}
      />
    ) : (
      <main className="page items-center justify-center">
        <p role="status">Saving</p>
      </main>
    )

  const set = (p: Partial<Turn>) => setTurn((o) => ({ ...o, ...p }))
  const right = (msg: string) => {
    P.haptic('good')
    const x = soundOf(b, t)
    if (x) say(x.id, x.text)
    // a line said or shown is not judged, so it gets no mark
    const judged = b.k === 'ask' || b.k === 'choose' || b.k === 'build'
    set({ shown: true, msg, ok: judged ? true : null, mood: judged ? 'good' : null })
  }
  // one wrong try gets a hint, the second gets the answer
  const wrong = (hint: string, more: Partial<Turn> = {}) => {
    P.haptic('miss')
    say('fx/wrong')
    const tries = turn.tries + 1
    set({
      ...more,
      tries,
      mood: 'puzzled',
      ok: false,
      msg: tries === 1 ? hint : 'Here is the line. Say it once out loud.',
      shown: tries > 1,
    })
  }

  const listen = async (line: string) => {
    const mine = at.current
    set({ listening: true, msg: '', ok: null })
    const h = await P.speech.listen(LISTEN)
    if (mine !== at.current) return
    if ('err' in h) {
      if (h.err === 'denied') setMic(false)
      return set({
        listening: false,
        msg:
          h.err === 'denied'
            ? 'The microphone is not allowed here. Say it, then show your line.'
            : 'I did not catch that. Try again, or show your line.',
      })
    }
    const c = closeness(h.text, line)
    set({ listening: false, shown: true, msg: `${SAID[verdict(c.score)]}: ${c.text}` })
  }

  // the line the learner has to produce stays hidden until it is earned
  const secret = (b.k === 'choose' || b.k === 'build' || b.k === 'say') && !turn.shown
  const phrase = b.k === 'phrase' && !turn.shown ? b.p : null
  const asked = secret ? b.line : phrase
  const told = asked && inChosen(asked.en, asked.hi)
  const speaker = b.k === 'ask' ? null : b.k === 'phrase' ? t.me : b.line.who
  const sound = soundOf(b, t)

  // busy, not disabled: a disabled button drops the keyboard to the top of the page
  const primary = (label: string, on: () => void, busy = false) => (
    <button ref={main} type="button" className="btn btn-main w-full" aria-disabled={busy} onClick={() => !busy && on()}>
      {label}
    </button>
  )
  const other = (label: string, on: () => void) => (
    <button type="button" className="btn w-full" onClick={on}>
      {label}
    </button>
  )

  return (
    <div className="page">
      <header className="flex items-center gap-3">
        <Link to={story ? '/' : '/scenes'} className="btn-bare" aria-label="Leave the scene">
          <Icon n="close" />
        </Link>
        <Lanterns done={s.t} all={s.takes.length} label="Takes" />
      </header>
      <main className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 ref={head} tabIndex={-1} className="min-w-0 text-xl outline-none [overflow-wrap:anywhere]">
            {TAKE[take.name]}
          </h1>
          <span className="flex flex-wrap gap-2">
            {short && !roma && (
              <button
                type="button"
                className="btn !px-3 text-base aria-pressed:bg-soft"
                aria-pressed={latin}
                onClick={() => setLatin(!latin)}
              >
                Romaji
              </button>
            )}
            {/* only where there is a meaning to show or hide */}
            {(take.name === 'watch' || b.k === 'ask' || turn.shown) && (
              <button
                type="button"
                className="btn !px-3 text-base aria-pressed:bg-soft"
                aria-pressed={english}
                onClick={() => {
                  setEnglish(!english)
                  void db?.set('english', !english)
                }}
              >
                Meaning
              </button>
            )}
          </span>
        </div>
        <Stage t={t} who={speaker} mood={turn.mood} />

        {b.k === 'ask' ? (
          <Bubble name="Did you catch it?" {...(sound && { sound })}>
            <p className="text-xl">
              {turn.shown ? <Tap m={t.q.m} gap /> : <Ja m={t.q.m} gap />}
              {latin && <Romaji m={t.q.m} />}
            </p>
            {english && t.q.en && <p className="text-mute">{t.q.en}</p>}
          </Bubble>
        ) : b.k === 'phrase' ? (
          <Bubble name="Recall the phrase" {...(turn.shown && sound && { sound })}>
            {turn.shown ? (
              <p className="text-2xl">
                <Tap m={b.p.m} gap />
              </p>
            ) : (
              <p className="text-2xl">?</p>
            )}
            <p>
              <Meaning en={b.p.en} {...(b.p.hi && { hi: b.p.hi, of: b.p.id })} />
            </p>
            {turn.shown && b.p.note && <p className="text-sm text-mute">{b.p.note}</p>}
          </Bubble>
        ) : (
          <Bubble name={who(t, b.line.who)} {...(!secret && sound && { sound })}>
            {secret ? (
              <>
                <p className="text-sm text-mute">Your line. Say this in Japanese:</p>
                <p className="text-lg font-semibold">
                  <Meaning en={b.line.en} {...(b.line.hi && { hi: b.line.hi, of: b.line.id })} />
                </p>
              </>
            ) : (
              <>
                <p className="text-xl leading-loose">
                  {/* like the meaning, words wait for the answer after the first take */}
                  {take.name === 'watch' || turn.shown ? <Tap m={b.line.m} gap /> : <Ja m={b.line.m} gap />}
                  {latin && <Romaji m={b.line.m} />}
                </p>
                {/* after the first take, the meaning waits for the answer */}
                {english && (take.name === 'watch' || turn.shown) && (
                  <p className="text-mute">
                    <Meaning en={b.line.en} {...(b.line.hi && { hi: b.line.hi, of: b.line.id })} />
                  </p>
                )}
              </>
            )}
          </Bubble>
        )}

        {take.name === 'watch' && b.k === 'line' && t.words.length > 0 && (
          <details className="card !py-2">
            <summary className="flex min-h-11 cursor-pointer items-center font-head font-semibold">
              Words you may not know
            </summary>
            <ul className="flex flex-col gap-2 pb-2">
              {t.words.map((w) => (
                <li key={w.id} className="flex items-center gap-3">
                  <button type="button" className="btn !px-3" onClick={() => say(w.id, w.m)}>
                    <Icon n="play" fill /> <span className="sr-only">Play</span>
                  </button>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <Ja m={w.m} /> {w.en}
                    {latin && <Romaji m={w.m} />}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div ref={answers} data-answers className="flex flex-col gap-2">
          {b.k === 'ask' && (
            <div className="flex flex-col gap-2" role="group" aria-label="Answers">
              {b.opts.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  data-opt
                  className={choice(turn.shown && i === b.ans, turn.bad.includes(i))}
                  aria-pressed={turn.shown && i === b.ans}
                  disabled={turn.bad.includes(i) || (turn.shown && i !== b.ans)}
                  onClick={() => {
                    if (turn.shown) return
                    if (i === b.ans) return right('Yes. Now it is your turn to speak.')
                    say('fx/wrong')
                    const msg = 'Not that one. Think back to the scene.'
                    set({ bad: [...turn.bad, i], tries: turn.tries + 1, ok: false, msg })
                  }}
                >
                  <Marked good={turn.shown && i === b.ans} bad={turn.bad.includes(i)}>
                    <Ja m={o} still />
                    {latin && <Romaji m={o} />}
                  </Marked>
                </button>
              ))}
            </div>
          )}

          {b.k === 'choose' && (
            <div className="flex flex-col gap-2" role="group" aria-label="Your line">
              {b.opts.map((o, i) => (
                <button
                  key={o.id}
                  type="button"
                  data-opt
                  className={`leading-loose ${choice(turn.shown && i === b.ans, turn.bad.includes(i))}`}
                  aria-pressed={turn.shown && i === b.ans}
                  disabled={turn.bad.includes(i) || (turn.shown && i !== b.ans)}
                  onClick={() => {
                    if (turn.shown) return
                    if (i === b.ans) return right(turn.tries ? 'That is it.' : 'Clear. They understood you at once.')
                    const first = b.line.m.split(' ')[0]!
                    const read = latin || roma ? ` (${romaji(first)})` : ''
                    wrong(`They look puzzled. Your line starts with ${plain(first)}${read}`, { bad: [...turn.bad, i] })
                  }}
                >
                  <Marked good={turn.shown && i === b.ans} bad={turn.bad.includes(i)}>
                    <Ja m={o.m} still />
                    {latin && <Romaji m={o.m} />}
                  </Marked>
                </button>
              ))}
            </div>
          )}

          {b.k === 'build' && !turn.shown && b.rest && (
            <p className="text-lg leading-loose">
              <Ja m={b.rest} gap />
            </p>
          )}
          {b.k === 'build' && !turn.shown && (
            <Tiles key={key} tiles={b.tiles} val={turn.tiles} done={false} onVal={(tiles) => set({ tiles })} />
          )}

          {b.k === 'say' && !turn.shown && (
            <p className="text-mute">
              {hush ? 'Say it in your head, then show your line.' : 'Say it out loud, with the picture in your head.'}
              {mic && !hush && ' If you press Speak, your browser may send the sound to its speech service to read it.'}
            </p>
          )}
        </div>
        <p
          ref={said}
          role="status"
          className={`font-semibold ${turn.ok === null ? '' : turn.ok ? 'text-good' : 'text-miss'}`}
        >
          {turn.msg && turn.ok !== null && (
            <span className="mr-2 inline-block align-middle">
              <Icon n={turn.ok ? 'check' : 'cross'} />
            </span>
          )}
          {turn.msg}
        </p>
        {/* a new take and a line to be said are told to a screen reader. The buttons alone say neither */}
        <p data-told aria-live="polite" className="sr-only">
          {TAKE[take.name]}
          {b.k === 'ask' && '. Did you catch it?'}
          {told && (phrase ? '. Recall the phrase: ' : '. Your line: ')}
          {told?.hi && <span lang="hi">{told.hi} </span>}
          {told?.en}
        </p>
      </main>

      <footer ref={foot} className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-bg px-4 pt-2 pb-4">
        {b.k === 'line' &&
          primary(take.name === 'watch' && take.beats[s.i + 1]?.k === 'ask' ? 'To the question' : 'Next line', () =>
            next(),
          )}
        {b.k === 'ask' &&
          (turn.shown ? primary('Start take 2', () => next(turn.tries === 0)) : other('Hear the scene again', again))}
        {b.k === 'choose' && turn.shown && primary('Next line', () => next(turn.tries === 0))}
        {b.k === 'build' &&
          (turn.shown ? (
            primary('Next line', () => next(turn.tries === 0))
          ) : (
            <>
              {primary(
                'Check',
                () => {
                  const got = turn.tiles.map((i) => plain(b.tiles[i]!)).join('')
                  if (got === b.ok) return right(turn.tries ? 'That is it.' : 'Clear. They understood you at once.')
                  wrong('Not quite. Keep the verb last, and put each describing word before its noun.')
                },
                !turn.tiles.length,
              )}
              {other('Hint', () => {
                const first = b.tiles.findIndex((x) => b.ok.startsWith(plain(x)))
                set({ tiles: [first], msg: 'The first tile is in place.', ok: null })
              })}
            </>
          ))}
        {b.k === 'say' &&
          (turn.shown ? (
            <>
              {primary('I had it', () => next(true))}
              {other('Bring it back', () => next(false))}
            </>
          ) : (
            <>
              {mic &&
                !hush &&
                primary(turn.listening ? 'Listening' : 'Speak', () => void listen(b.line.m), turn.listening)}
              {(mic && !hush ? other : primary)('Show my line', () => {
                at.current++
                P.speech.stop()
                right(hush ? 'Compare it with what you had in mind.' : 'Compare it with what you said.')
                set({ listening: false })
              })}
              {!hush && (
                <button
                  type="button"
                  className="btn-bare min-h-12 justify-center underline"
                  onClick={() => {
                    at.current++
                    P.speech.stop()
                    setHush(true)
                    set({ listening: false, msg: '' })
                  }}
                >
                  I can't speak now
                </button>
              )}
            </>
          ))}
        {b.k === 'phrase' &&
          (turn.shown ? (
            <>
              {primary('I knew it', () => next(true))}
              {other('Bring it back', () => next(false))}
            </>
          ) : (
            primary('Show the phrase', () => right(''))
          ))}
      </footer>
    </div>
  )
}

// right and wrong by colour, as well as the icon and words in Marked
const choice = (good: boolean, bad: boolean) =>
  `btn w-full !justify-between text-left disabled:!opacity-100 ${
    good ? '!border-good !bg-good-bg !text-good' : bad ? '!border-miss !bg-miss-bg !text-miss' : 'disabled:!opacity-45'
  }`

function Marked({ good, bad, children }: { good: boolean; bad: boolean; children: ReactNode }) {
  return (
    <>
      <span className="min-w-0">{children}</span>
      {(good || bad) && (
        <>
          <Icon n={good ? 'check' : 'cross'} />
          <span className="sr-only">{good ? 'Right answer' : 'Not this one'}</span>
        </>
      )}
    </>
  )
}
