// one word: reading, meaning, sound and the way into reviews
import type { Word } from '@n5/content'
import { wordMark } from '@n5/core'
import { Hear } from '../lesson/Hear.tsx'
import { Ja } from '../parts/Ja.tsx'
import { Meaning } from '../parts/Meaning.tsx'
import { Add } from './Add.tsx'

export function WordCard({ w, v }: { w: Word; v: string }) {
  return (
    <div data-word={w.id} className="flex flex-col items-center gap-3 text-center [overflow-wrap:anywhere]">
      <Ja m={wordMark(w)} furi="on" className="text-4xl" />
      {/* the dictionary's spelling, where the course writes it another way */}
      {w.h && (
        <p className="text-mute">
          Also written <span lang="ja">{w.h}</span>
        </p>
      )}
      <div className="font-head text-2xl font-bold">
        <Meaning en={w.en} {...(w.hi && { hi: w.hi, of: w.id })} />
      </div>
      <Hear id={w.id} text={w.k} />
      <Add key={w.id} item={w.id} u={w.u} v={v} />
    </div>
  )
}
