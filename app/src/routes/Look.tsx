// one thing from the course on its own: a word, a kanji or a grammar point
import type { KanjiC, Sent, UnitFile, Word } from '@n5/content'
import { pointOf, wordMark } from '@n5/core'
import { Link, useParams } from 'react-router'
import { Hear } from '../lesson/Hear.tsx'
import { Note } from '../lesson/Note.tsx'
import { Add } from '../look/Add.tsx'
import { useCourse, type Course } from '../look/course.ts'
import { Top } from '../look/Top.tsx'
import { WordCard } from '../look/WordCard.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Tap } from '../parts/Tap.tsx'

const TITLE: Record<string, string> = { word: 'Word', kanji: 'Kanji', grammar: 'Grammar' }
const NONE: Record<string, string> = {
  word: 'There is no such word.',
  kanji: 'There is no such kanji.',
  grammar: 'There is no such grammar point.',
}
const POS: Record<string, string> = {
  noun: 'Noun',
  verb: 'Verb',
  i_adjective: 'い adjective',
  na_adjective: 'な adjective',
  adverb: 'Adverb',
  pronoun: 'Pronoun',
  number: 'Number',
  expression: 'Set phrase',
  conjunction: 'Joining word',
  pre_noun: 'Goes before a noun',
  counter: 'Counter',
  particle: 'Particle',
}
const FORM: Record<string, string> = {
  dictionary: 'Dictionary',
  masu: 'Polite',
  masen: 'Polite negative',
  mashita: 'Polite past',
  masendeshita: 'Polite past negative',
  te: 'て form',
  ta: 'Past',
  nai: 'Negative',
  nakatta: 'Past negative',
  plain: 'Plain',
  negative: 'Negative',
  past: 'Past',
  past_negative: 'Past negative',
  adverb: 'Before a verb',
}
const link = 'touch flex min-h-12 flex-wrap items-baseline gap-x-3 bg-card px-4 py-2 text-ink no-underline'

export function Component() {
  const { kind = '', id = '' } = useParams()
  const c = useCourse()
  const body = c && c !== 'fail' ? page(c, kind, id) : null
  return (
    <main className="page [overflow-wrap:anywhere]">
      <Top title={TITLE[kind] ?? 'Look up'} />
      {c === null && <p role="status">Loading</p>}
      {c === 'fail' && <p role="alert">The course did not load. Check the connection.</p>}
      {c && c !== 'fail' && (body ?? <p>{NONE[kind] ?? 'There is no such page.'}</p>)}
    </main>
  )
}

function page(c: Course, kind: string, id: string) {
  for (const u of c.units) {
    if (kind === 'word') {
      const w = u.words.find((x) => x.id === id)
      if (w) return <WordPage key={id} c={c} u={u} w={w} />
    } else if (kind === 'kanji') {
      const k = u.kanji.find((x) => x.id === id)
      if (k) return <KanjiPage key={id} c={c} u={u} k={k} />
    } else if (kind === 'grammar') {
      const p = pointOf(u, id)
      if (p)
        return (
          <div key={id} className="flex flex-col gap-4">
            <Note {...p} />
            <p className="text-sm text-mute">Taught in unit {u.n}.</p>
            <Add item={id} u={u.n} v={c.v} />
          </div>
        )
    }
  }
  return null
}

function WordPage({ c, u, w }: { c: Course; u: UnitFile; w: Word }) {
  const spelled = w.w + (w.h ?? '')
  const kanji = c.units.flatMap((x) => x.kanji).filter((k) => spelled.includes(k.ch))
  const forms = u.forms.find((f) => f.id === w.id)
  const sents = c.units.flatMap((x) => x.sents).filter((s) => s.words.includes(w.id))
  return (
    <>
      <div className="card">
        <WordCard w={w} v={c.v} />
      </div>
      <p className="text-sm text-mute">
        {POS[w.pos] ?? w.pos}. Taught in unit {u.n}.
      </p>
      {forms && (
        <details className="card !py-2">
          <summary className="flex min-h-12 cursor-pointer items-center font-head font-semibold">Forms</summary>
          <dl className="flex flex-col gap-2 pb-2">
            {Object.entries(forms.f).map(
              ([name, [t, k]]) =>
                FORM[name] && (
                  <div key={name} className="flex flex-wrap justify-between gap-x-3">
                    <dt className="text-mute">{FORM[name]}</dt>
                    <dd>
                      <Ja m={t === k ? t : `{${t}|${k}}`} furi="on" className="text-xl" />
                    </dd>
                  </div>
                ),
            )}
          </dl>
        </details>
      )}
      {kanji.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2>Kanji in this word</h2>
          {kanji.map((k) => (
            <Link key={k.id} className={link} to={`/look/kanji/${k.id}`}>
              <span lang="ja" className="text-3xl">
                {k.ch}
              </span>
              <span>{k.en.slice(0, 2).join(', ')}</span>
            </Link>
          ))}
        </section>
      )}
      <Examples sents={sents.slice(0, 3)} />
    </>
  )
}

function KanjiPage({ c, u, k }: { c: Course; u: UnitFile; k: KanjiC }) {
  const words = c.units.flatMap((x) => x.words).filter((w) => (w.w + (w.h ?? '')).includes(k.ch))
  return (
    <>
      <div className="card flex flex-col items-center gap-3 text-center">
        <span lang="ja" className="text-8xl" style={{ fontFamily: 'var(--font-klee)' }}>
          {k.ch}
        </span>
        <p className="font-head text-2xl font-bold">{k.en.join(', ')}</p>
        <dl className="flex flex-col gap-1">
          <Reading name="On reading" said={k.on} />
          <Reading name="Kun reading" said={k.kun} />
        </dl>
        {k.kun.some((x) => x.includes('.')) && (
          <p className="text-sm text-mute">In a kun reading, the letters after the dot are written in kana.</p>
        )}
        <p className="text-mute">{k.hint}</p>
        <Add item={k.id} u={u.n} v={c.v} />
      </div>
      <p className="text-sm text-mute">Taught in unit {u.n}.</p>
      {words.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2>Words with it</h2>
          {words.map((w) => (
            <Link key={w.id} className={link} to={`/look/word/${w.id}`}>
              <Ja m={wordMark(w)} furi="on" className="text-2xl" />
              <span>
                <Meaning en={w.en} {...(w.hi && { hi: w.hi })} />
              </span>
            </Link>
          ))}
        </section>
      )}
    </>
  )
}

const Reading = ({ name, said }: { name: string; said: string[] }) =>
  said.length > 0 && (
    <div>
      <dt className="text-sm text-mute">{name}</dt>
      <dd lang="ja" className="text-xl">
        {said.join('、')}
      </dd>
    </div>
  )

function Examples({ sents }: { sents: Sent[] }) {
  if (!sents.length) return null
  return (
    <section className="flex flex-col gap-2">
      <h2>In a sentence</h2>
      {sents.map((s) => (
        <div key={s.id} className="card flex flex-col gap-2 !p-4">
          <Tap m={s.m} gap className="text-xl" />
          <p>
            <Meaning en={s.en} {...(s.hi && { hi: s.hi, of: s.id })} />
          </p>
          <Hear id={s.id} text={s.m} />
        </div>
      ))}
    </section>
  )
}
