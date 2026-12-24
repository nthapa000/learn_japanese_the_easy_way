import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { bits, byScript, groups, kana, plain } from './ja.ts'

const m = '{私|わたし}は {学生|がくせい}です。'

it('splits kanji from kana', () => {
  expect(bits(m)).toEqual([{ t: '私', r: 'わたし' }, { t: 'は ' }, { t: '学生', r: 'がくせい' }, { t: 'です。' }])
  expect(bits('ねこ')).toEqual([{ t: 'ねこ' }])
})
it('gives the written and the spoken form', () => {
  expect(plain(m)).toBe('私は学生です。')
  expect(kana(m)).toBe('わたしはがくせいです。')
})
it('keeps the marks in each word group', () => {
  expect(groups(m)).toEqual(['{私|わたし}は', '{学生|がくせい}です。'])
})

// the grammar map writes Japanese, Hindi and English in one line
describe('a line in more than one script', () => {
  it('is cut into runs, each naming its language', () =>
    expect(byScript('है comes after です。')).toEqual([
      { t: 'है', lang: 'hi' },
      { t: ' comes after ' },
      { t: 'です。', lang: 'ja' },
    ]))
  it('keeps Hindi words that stand together in one run', () =>
    expect(byScript('(का / की) चाय नहीं पिएँगे?')).toEqual([
      { t: '(' },
      { t: 'का', lang: 'hi' },
      { t: ' / ' },
      { t: 'की', lang: 'hi' },
      { t: ') ' },
      { t: 'चाय नहीं पिएँगे', lang: 'hi' },
      { t: '?' },
    ]))
  it('loses nothing', () =>
    fc.assert(
      fc.property(fc.string({ unit: fc.constantFrom(...'aは है …?。 ') }), (s) => {
        expect(
          byScript(s)
            .map((r) => r.t)
            .join(''),
        ).toBe(s)
      }),
    ))
})
