// a new item, shown before anything is asked about it
import type { UnitFile } from '@n5/content'
import { wordMark, type Step, pointOf, type Play } from '@n5/core'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Hear } from './Hear.tsx'
import { Note } from './Note.tsx'

interface Props {
  s: Extract<Step, { t: 'meet' }>
  u: UnitFile
  play?: Play // when opened in the middle of a lesson
}

export function Meet({ s, u, play }: Props) {
  if (s.of === 'kana') {
    const k = u.kana.find((x) => x.id === s.item)!
    return (
      <div className="card flex flex-col items-center gap-3 text-center">
        <span lang="ja" className="text-8xl" style={{ fontFamily: 'var(--font-klee)' }}>
          {k.ch}
        </span>
        <p className="font-head text-2xl font-bold">{k.ro}</p>
        {k.kind !== 'mark' && <Hear id={`k_${k.ro}`} text={k.ch} />}
        <p className="text-mute">{k.hint}</p>
      </div>
    )
  }
  if (s.of === 'word') {
    const w = u.words.find((x) => x.id === s.item)!
    return (
      <div className="card flex flex-col items-center gap-3 text-center">
        <Ja m={wordMark(w)} className="text-4xl" />
        <div className="font-head text-2xl font-bold">
          <Meaning en={w.en} {...(w.hi && { hi: w.hi, of: w.id })} />
        </div>
        <Hear id={w.id} text={w.k} />
      </div>
    )
  }
  if (s.of === 'kanji') {
    const k = u.kanji.find((x) => x.id === s.item)!
    return (
      <div className="card flex flex-col items-center gap-3 text-center">
        <span lang="ja" className="text-8xl" style={{ fontFamily: 'var(--font-klee)' }}>
          {k.ch}
        </span>
        <p className="font-head text-2xl font-bold">{k.en.slice(0, 2).join(', ')}</p>
        <p className="text-mute">{k.hint}</p>
      </div>
    )
  }
  return <Note {...pointOf(u, s.item, play)!} />
}
