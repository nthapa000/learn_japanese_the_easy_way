import { expect, it } from 'vitest'
import { bits, groups, kana, latin, plain, romaji } from './ja.ts'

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

it('writes a word or a sentence in latin letters', () => {
  expect(romaji('{私|わたし}は {学生|がくせい}です。')).toBe('watashiwa gakuseidesu.')
  expect(romaji('はは を まつ')).toBe('haha o matsu')
})
it('gives latin help for words, never for one sign or an unread kanji', () => {
  expect(latin('ねこ')).toBe('neko')
  // the question may be how this sign sounds
  expect(latin('は')).toBe('')
  expect(latin('きゃ')).toBe('')
  expect(latin('キャ')).toBe('')
  expect(latin('学生')).toBe('')
  expect(latin('A')).toBe('')
})
