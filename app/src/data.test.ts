import { describe, expect, it } from 'vitest'
import type { UnitFile } from '@n5/content'
import { lessonData, unitOf } from './data.ts'

const unit = (n: number, kana: string[][]) =>
  ({
    n,
    words: [{ id: `v${n}` }],
    kanji: [],
    forms: [],
    lessons: kana.map((k, i) => ({ id: `u0${n}l0${i + 1}`, kana: k, words: [] })),
  }) as unknown as UnitFile

describe('lesson data', () => {
  const units = [unit(1, [['あ'], ['い']]), unit(2, [['た'], ['ち']])]
  it('reads the unit number from the lesson id', () => {
    expect(unitOf('u02l01')).toBe(2)
    expect(unitOf('nonsense')).toBe(0)
  })
  it('knows the kana of earlier lessons and the words up to this unit', () => {
    const d = lessonData(units, 'u02l02')!
    expect([...d.pool.kana]).toEqual(['あ', 'い', 'た'])
    expect(d.pool.words.map((w) => w.id)).toEqual(['v1', 'v2'])
    expect(d.row.id).toBe('u02l02')
    expect(d.u.n).toBe(2)
  })
  it('gives nothing for a lesson that does not exist', () => {
    expect(lessonData(units, 'u02l09')).toBeNull()
  })
})
