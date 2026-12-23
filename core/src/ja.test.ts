import { expect, it } from 'vitest'
import { bits, groups, kana, plain } from './ja.ts'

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
