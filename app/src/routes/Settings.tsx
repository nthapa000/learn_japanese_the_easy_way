// each choice works at once, and the sample line at the top shows what it does
import type { Talk } from '@n5/content'
import { dailyCap } from '@n5/core'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { index } from '../data.ts'
import { Hear } from '../lesson/Hear.tsx'
import { getMeaning, LANGS, setMeaning } from '../meaning.ts'
import { getRun, startSaveAll, watchRun } from '../offline.ts'
import { inApp } from '../platform.ts'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { setPrefs, usePrefs, type Prefs } from '../prefs.ts'
import { store } from '../store.ts'

const FURI: [Prefs['furi'], string][] = [
  ['on', 'Always'],
  ['tap', 'When I tap'],
  ['off', 'Never'],
]
const SPEED: [Prefs['speed'], string][] = [
  [0.8, 'Slower'],
  [1, 'Normal'],
  [1.2, 'Faster'],
]
const THEME: [Prefs['theme'], string][] = [
  ['auto', 'Same as this device'],
  ['light', 'Light'],
  ['dark', 'Dark'],
]
const PACE: [number, string][] = [5, 10, 20].map((n) => [n, `${n} minutes, up to ${dailyCap(n)} reviews`])

// a line from the first conversation, one with a reading to show or hide
async function sample() {
  const ix = await index()
  const t = (await (await fetch(`/c/${ix.files['c_s01']}`)).json()) as Talk
  return t.lines.find((l) => l.m.includes('{')) ?? t.lines[0]!
}

export function Component() {
  const p = usePrefs()
  const [lang, setLang] = useState(getMeaning)
  // these two are kept with progress. Null until read
  const [kept, setKept] = useState<{ pace: number; english: boolean } | null>(null)
  const [line, setLine] = useState<Talk['lines'][number] | null>(null)

  useEffect(() => {
    let off = false
    void (async () => {
      const db = await store()
      const pace = (await db?.get('pace', 0)) ?? 0
      const english = (await db?.get('english', true)) ?? true
      if (!off) setKept({ pace, english })
    })()
    // with no line there is just no sample
    void sample()
      .then((l) => !off && setLine(l))
      .catch(() => {})
    return () => void (off = true)
  }, [])

  const keep = (k: 'pace' | 'english', v: number | boolean) => {
    setKept((o) => o && { ...o, [k]: v })
    void store().then((db) => db?.set(k, v))
  }

  return (
    <main className="page">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="[overflow-wrap:anywhere]">Settings</h1>
        <Link className="btn-bare min-h-12 underline" to="/">
          Home
        </Link>
      </header>

      {line && (
        <section className="card flex flex-col items-center gap-2 text-center" aria-label="Sample line">
          <Ja m={line.m} gap className="text-3xl" />
          {kept?.english !== false && (
            <p className="text-mute">
              <Meaning en={line.en} {...(line.hi && { hi: line.hi })} />
            </p>
          )}
          <Hear id={line.id} text={line.m} />
        </section>
      )}

      <h2>Reading help</h2>
      <Radios
        title="Furigana, the small reading above kanji"
        name="furi"
        opts={FURI}
        value={p.furi}
        onPick={(furi) => setPrefs({ furi })}
      />
      <div className="card flex flex-col gap-2">
        <Check
          label="Romaji"
          note="Latin letters under Japanese."
          on={p.romaji}
          set={(romaji) => setPrefs({ romaji })}
        />
        <Check
          label="Meaning in conversations"
          note="Shown under a line once it is not the answer."
          on={kept?.english ?? true}
          off={!kept}
          set={(v) => keep('english', v)}
        />
      </div>
      <Radios
        title="Show meanings in"
        name="meaning"
        opts={LANGS}
        value={lang}
        onPick={(k) => {
          setMeaning(k)
          setLang(k)
        }}
      />

      <h2>Sound</h2>
      <Radios title="Voice speed" name="speed" opts={SPEED} value={p.speed} onPick={(speed) => setPrefs({ speed })} />
      <div className="card">
        <Check
          label="Sound effects"
          note="Short chimes and taps. Calm mode turns them off too."
          on={p.fx}
          set={(fx) => setPrefs({ fx })}
        />
      </div>

      {!inApp() && (
        <>
          <h2>Without internet</h2>
          <Download mb={__MB__.ja + (lang === 'en' ? 0 : __MB__.hi)} hi={lang !== 'en'} />
        </>
      )}

      <h2>Study and screen</h2>
      {/* nothing is picked until the saved value is read. With no choice, the limit is the ten minute one */}
      <Radios
        title="Each day"
        name="pace"
        opts={PACE}
        value={kept ? kept.pace || 10 : 0}
        off={!kept}
        onPick={(n) => keep('pace', n)}
      />
      <div className="card">
        <Check
          label="Calm mode"
          note="No movement, no sound effects, no clock, and nothing moves on by itself."
          on={p.calm}
          set={(calm) => setPrefs({ calm })}
        />
        <Check
          label="Number keys"
          note="A keyboard's 1 to 4 pick an answer."
          on={p.keys}
          set={(keys) => setPrefs({ keys })}
        />
      </div>
      <Radios title="Theme" name="theme" opts={THEME} value={p.theme} onPick={(theme) => setPrefs({ theme })} />

      {/* plain files outside the app, so a full page load and not a route */}
      <nav aria-label="About this app" className="flex flex-wrap justify-center gap-x-6">
        {['welcome', 'privacy', 'credits'].map((u) => (
          <a key={u} className="btn-bare min-h-12 underline" href={inApp() ? `/${u}.html` : `/${u}`}>
            {u === 'welcome' ? 'About' : u === 'privacy' ? 'Privacy' : 'Credits'}
          </a>
        ))}
      </nav>
    </main>
  )
}

// the units near the learner are saved by themselves. This is for the rest
function Download({ mb, hi }: { mb: number; hi: boolean }) {
  const run = useSyncExternalStore(watchRun, getRun)
  const busy = Array.isArray(run.at)
  // 'done' says nothing about Hindi asked for since. A failure is still worth saying
  const at = run.at === 'done' && hi && !run.hi ? 'idle' : run.at
  const go = () => {
    // a large download is worth asking the browser to keep
    void store().then((d) => d?.keep())
    void startSaveAll()
  }
  return (
    <div className="card flex flex-col gap-2">
      <p>Lessons near yours are saved as you go. You can also save the sound of every unit now.</p>
      <button type="button" className="btn w-full" disabled={busy} onClick={go}>
        Save all sound, about {mb} MB
      </button>
      {Array.isArray(at) && <progress className="w-full" aria-label="Saving sound" value={at[0]} max={at[1] || 1} />}
      <p role="status">
        {at === 'done' && 'All the sound is saved on this device.'}
        {at === 'failed' && 'Some sound did not save. Check the connection and free space, then try again.'}
      </p>
    </div>
  )
}

function Radios<T extends string | number>({
  title,
  name,
  opts,
  value,
  off,
  onPick,
}: {
  title: string
  name: string
  opts: readonly (readonly [T, string])[]
  value: T
  off?: boolean
  onPick: (v: T) => void
}) {
  return (
    <fieldset className="card flex min-w-0 flex-col gap-2" disabled={off}>
      <legend className="float-left w-full font-head font-semibold">{title}</legend>
      {opts.map(([k, label]) => (
        <label key={k} className="flex min-h-12 items-center gap-3">
          <input
            type="radio"
            name={name}
            className="size-5 shrink-0 accent-good"
            checked={value === k}
            onChange={() => onPick(k)}
          />
          <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
        </label>
      ))}
    </fieldset>
  )
}

function Check({
  label,
  note,
  on,
  off,
  set,
}: {
  label: string
  note: string
  on: boolean
  off?: boolean
  set: (v: boolean) => void
}) {
  const id = `n-${label.replaceAll(' ', '-')}`
  return (
    <div>
      <label className="flex min-h-12 items-center gap-3 font-head font-semibold">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-good"
          checked={on}
          disabled={off}
          aria-describedby={id}
          onChange={(e) => set(e.target.checked)}
        />
        <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      </label>
      <p id={id} className="text-sm text-mute">
        {note}
      </p>
    </div>
  )
}
