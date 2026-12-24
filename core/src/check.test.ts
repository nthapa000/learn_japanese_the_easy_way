import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load } from '../../content/src/make.ts'
import { asKana, check, clean } from './check.ts'

const d = load(resolve(import.meta.dirname, '../../content'))
const miss = (got: string, ...ok: string[]) => {
  const r = check(got, ok)
  return r.ok ? 'ok' : r.miss
}

describe('kind about the keyboard', () => {
  it.each([
    ['neko', 'ねこ'],
    [' ねこ ', 'ねこ'],
    ['ネコ', 'ねこ'],
    ['ｎｅｋｏ', 'ねこ'],
    ['si', 'し'],
    ['shi', 'し'],
    ['tu', 'つ'],
    ['hu', 'ふ'],
    ['konnichiha', 'こんにちは'],
    ['konnichiwa', 'こんにちは'],
    ['watashi wa gakusei desu', 'わたしは がくせいです。'],
    ['gakkou e ikimasu', 'がっこうへ いきます'],
    ['hon o yomimasu', 'ほんをよみます'],
    ['hon wo yomimasu', 'ほんをよみます'],
    ['koohii', 'コーヒー'],
    ['ko-hi-', 'コーヒー'],
    ['kouhii', 'コーヒー'],
    ['おはようございます!', 'おはようございます'],
    ['hon', 'ほん'],
    ['honn', 'ほん'],
    ['kin’en', 'きんえん'],
    ['tsuzuku', 'つづく'],
  ])('takes %s for %s', (got, want) => expect(check(got, [want]).ok).toBe(true))
  it('takes kanji or kana', () => {
    expect(check('学生', ['学生', 'がくせい']).ok).toBe(true)
    expect(check('gakusei', ['学生', 'がくせい']).ok).toBe(true)
  })
})

describe('names the mistake', () => {
  it.each([
    ['がっこうをいきます', 'がっこうにいきます', 'particle'],
    ['わたしがくせいです', 'わたしはがくせいです', 'particle'],
    ['たべます', 'たべました', 'form'],
    ['いきます', 'いきません', 'form'],
    ['たかいです', 'たかくないです', 'form'],
    ['おばさん', 'おばあさん', 'long'],
    ['ゆき', 'ゆうき', 'long'],
    ['きて', 'きって', 'tsu'],
    ['もっと', 'もと', 'tsu'],
    ['たべますパンを', 'パンをたべます', 'order'],
    ['いぬ', 'ねこ', 'word'],
    ['', 'ねこ', 'word'],
  ])('%s for %s is %s', (got, want, kind) => expect(miss(got, want)).toBe(kind))
  it('says which word it was', () => {
    const r = check('inu', ['ねこ'], (k) => (k === 'いぬ' ? 'dog' : undefined))
    expect(r).toMatchObject({ ok: false, say: 'That is "dog". You need ねこ' })
  })
  it('compares with the nearest right answer', () => {
    const r = check('がくせいじゃありませ', ['がくせいではありません', 'がくせいじゃありません'])
    expect(r.ok).toBe(false)
  })
})

describe('over the whole course', () => {
  it('takes every word in kana and as it is written', () => {
    for (const v of d.vocab)
      for (const got of [v.kana, v.word, v.display]) expect(check(got, [v.display, v.word, v.kana]).ok, got).toBe(true)
  })
  it('never takes another word for this one, unless they sound the same', () => {
    let n = 0
    const by = d.vocab.map((v) => ({ v, c: clean(v.kana) }))
    for (let i = 0; i < by.length; i += 3)
      for (const o of by) {
        const a = by[i]!
        if (a.c === o.c || !check(o.v.kana, [a.v.kana]).ok) continue
        n++
        // only a long katakana sound may be typed two ways
        expect(a.v.kana, `${o.v.kana} taken for ${a.v.kana}`).toContain('ー')
      }
    expect(n).toBeLessThan(5)
  })
})

describe('not too kind', () => {
  it.each([
    ['びる', 'ビール'],
    ['biru', 'ビール'],
    ['こひ', 'コーヒー'],
    ['kohi', 'コーヒー'],
    ['かは', 'かわ'],
    ['はるい', 'わるい'],
    ['へき', 'えき'],
    ['wa', 'は'],
    ['はわ', 'はは'],
  ])('refuses %s for %s', (got, want) => expect(check(got, [want]).ok).toBe(false))
  it('forgives a particle written by ear only at the end of its word group', () => {
    expect(check('わたしわ がくせいです', ['わたしは がくせいです']).ok).toBe(true)
    expect(check('がっこう え いきます', ['がっこう へ いきます']).ok).toBe(true)
  })
})

describe('particles inside a group, and honest reasons', () => {
  it.each([
    ['きょうは にちようびでわありません', 'きょうは にちようびではありません'],
    ['nichiyoubi dewa arimasen', 'にちようびでは ありません'],
    ['きのうは どこえも いかなかった', 'きのうは どこへも いかなかった'],
  ])('takes %s', (got, want) => expect(check(got, [want]).ok).toBe(true))
  it.each([
    ['かは', 'かわ'],
    ['はるい', 'わるい'],
    ['へき', 'えき'],
  ])('does not blame a long sound when %s is typed for %s', (got, want) =>
    expect(check(got, [want])).toMatchObject({ ok: false, miss: 'word' }),
  )
})

describe('kana shown while typing', () => {
  it('turns romaji into kana', () => {
    expect(asKana('kitte')).toBe('きって')
    expect(asKana('Konnichiha')).toBe('こんにちは')
    expect(asKana('onna')).toBe('おんな')
    expect(asKana('hon')).toBe('ほん')
    expect(asKana('honn')).toBe('ほん')
  })
  it('writes katakana for a katakana answer', () => expect(asKana('ko-hi-', true)).toBe('コーヒー'))
  it('leaves a Japanese keyboard alone', () => expect(asKana('切手です')).toBe('切手です'))
})

describe('tch', () => {
  it('reads as a small stop before ch', () => {
    expect(asKana('kotchi')).toBe('こっち')
    expect(clean('matcha')).toBe(clean('まっちゃ'))
  })
})
