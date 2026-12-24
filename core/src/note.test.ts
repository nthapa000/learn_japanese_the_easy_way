import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { checkLesson, type Step } from './lesson.ts'
import { examples, noteFor } from './note.ts'
import type { Play } from './player.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const asked = (s: Step) => ('snd' in s && s.snd) || ('q' in s && s.q.snd) || ''

describe('the sentences on a note', () => {
  // unit checks are graded, so a note must not hand over an answer that is still to come
  it('are never ones a later question asks about, apart from the one just answered', () => {
    const bad: string[] = []
    for (const u of units.filter((x) => x.gram.length)) {
      const pool = { words: units.slice(0, u.n).flatMap((x) => x.words), kana: new Set<string>() }
      const row = u.lessons.find((l) => l.kind === 'check')
      if (!row) continue
      const steps = checkLesson(u, pool, row.id)
      steps.forEach((s, at) => {
        if (s.t === 'match') return
        const later = new Set(steps.slice(at + 1).map(asked))
        const shown = examples(
          u.sents.filter((x) => x.g === s.item),
          { steps, at } as unknown as Play,
        )
        if (shown.some((x) => later.has(x.id) && x.id !== asked(s))) bad.push(`${row.id} q${at}`)
      })
    }
    expect(bad).toEqual([])
  })
  it('keep the sentence that was just answered', () => {
    const s = { id: 'a' } as never
    const step = { t: 'type', item: 'g', snd: 'a', q: {} } as unknown as Step
    expect(examples([s], { steps: [step, step], at: 0 } as unknown as Play)).toEqual([s])
  })
})

describe('the note for an answered question', () => {
  it('leaves out a sentence that is still to be asked', () => {
    const u = { gram: [{ id: 'g' }], sents: ['a', 'b', 'c'].map((id) => ({ id, g: 'g' })) }
    const step = (snd: string) => ({ t: 'type', item: 'g', snd, q: {} })
    const p = { phase: 'right', at: 0, steps: [step('a'), step('b')] } as unknown as Play
    expect(noteFor([u as never], p)!.ex.map((s) => s.id)).toEqual(['a', 'c'])
  })
})
