import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { bits, byScript, groups, kana, latin, plain, romaji } from './ja.ts'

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
  // one kanji with its reading is a word
  expect(latin('{橋|はし}')).toBe('hashi')
  expect(latin('{熱|ねつ}')).toBe('netsu')
})

// wanakana reads a small vowel as a sound of its own, so ファ came out as "fua"
it.each([
  ['ウェブアプリ', 'webuapuri'],
  ['パーティー', 'paatii'],
  ['フォーク', 'fooku'],
  ['フィルム', 'firumu'],
  ['ファイル', 'fairu'],
  ['カフェ', 'kafe'],
  ['ミーティング', 'miitingu'],
  ['ビルディング', 'birudingu'],
  ['ウィンドウォ', 'windowo'],
  ['ヴァヴィヴヴェヴォ', 'vavivuvevo'],
  ['デュ テュ フュ', 'dyu tyu fyu'],
  ['トゥ ドゥ', 'tu du'],
  ['ツァ ツィ ツェ ツォ', 'tsa tsi tse tso'],
  ['イェ', 'ye'],
  ['スタッフィ', 'sutaffi'],
  ['チェックイン', 'chekkuin'],
  ['アミット・シャルマ', 'amitto sharuma'],
  ['ええと・・・', 'eeto…'],
])('reads the loanword %s', (m, ro) => expect(romaji(m)).toBe(ro))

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

describe('particle を in romaji', () => {
  it('keeps ん and the particle を apart with a space, not an apostrophe', () => {
    expect(latin('チェックインを')).toBe('chekkuin o')
    expect(latin('ほんを')).toBe('hon o')
    expect(latin('にほんへ')).toBe('nihon e')
  })
})
