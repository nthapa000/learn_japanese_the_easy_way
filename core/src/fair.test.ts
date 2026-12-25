// found by playing units 1 to 16: a right answer must never be marked wrong, and a wrong choice must be wrong
import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { plain } from './ja.ts'
import { maker, newLesson, replies, tilesOf, type Ask, type Pool } from './lesson.ts'
import { otherOrders } from './order.ts'
import { judge, whyWrong } from './player.ts'
import { seeded } from './rnd.ts'

const { index, files } = make(load(resolve(import.meta.dirname, '../../content')))
const units = index.units.map((u) => JSON.parse(files[index.files[`unit-${u.n}`]!]!) as UnitFile)
const all = units.flatMap((u) => u.words)
const pool: Pool = { words: all, kana: new Set(units.flatMap((u) => u.kana.map((k) => k.ch))) }
const word = (k: string, en: string) => all.find((w) => w.k === k && w.en === en)!
const typed = (k: string, en: string) => maker(units.at(-1)!, pool, seeded('a')).wq.type(word(k, en))

describe('a typed word', () => {
  const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
  it('may be any word with that meaning', () => {
    expect(right('し', 'four', 'よん')).toBe(true)
    expect(right('よん', 'four', 'shi')).toBe(true)
    expect(right('ゼロ', 'zero', 'れい')).toBe(true)
    expect(right('ラジカセ', 'radio cassette player', 'ラジオカセット')).toBe(true)
    expect(right('わたし', 'I, me', 'わたくし')).toBe(true)
    expect(right('はい', 'yes', 'ええ')).toBe(true)
  })
  it('may be a word whose meaning holds all of this one', () => {
    expect(right('そば', 'beside', 'よこ')).toBe(true)
    expect(right('あそこ', 'over there', 'むこう')).toBe(true)
    expect(right('よこ', 'side, beside', 'そば')).toBe(false)
    expect(right('いしゃ', 'doctor', 'せんせい')).toBe(false)
  })
  it('must still fit a note in the question', () => {
    expect(right('わたくし', 'I, me (very formal)', 'わたし')).toBe(false)
    expect(right('ええ', 'yes (softer)', 'はい')).toBe(false)
    expect(right('おおきい', 'big', 'おおきな')).toBe(false)
    expect(right('し', 'four', 'ご')).toBe(false)
  })
})

describe('a note that makes it another word', () => {
  it('keeps that word out', () => {
    const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
    expect(right('えいが', 'film', 'フィルム')).toBe(false)
    expect(right('あげる', 'to give', 'くれる')).toBe(false)
    expect(right('よん', 'four', 'よっつ')).toBe(false)
    expect(right('だれ', 'who', 'どなた')).toBe(true)
    expect(right('あかい', 'red', 'あか')).toBe(true)
  })
  it('keeps out a word that only shares the English', () => {
    const right = (k: string, en: string, got: string) => judge(typed(k, en), got)
    expect(right('いつ', 'when', 'とき')).toBe(false)
    expect(right('でかける', 'to go out', 'きえる')).toBe(false)
    expect(right('はんぶん', 'half', 'はん')).toBe(false)
  })
})

describe('another word order', () => {
  const also = (m: string, g = '') => otherOrders(m, g).map((x) => plain(x))
  it('moves whole phrases, never the end of the sentence', () => {
    expect(also('バスで {学校|がっこう}へ {行|い}きます。')).toEqual(['学校へバスで行きます。'])
    expect(also('{机|つくえ}の {上|うえ}に {本|ほん}が あります。')).toEqual(['本が机の上にあります。'])
    expect(also('{時々|ときどき} {本|ほん}を {読|よ}みます。')).toEqual(['本を時々読みます。'])
    expect(also('{友達|ともだち}と {駅|えき}へ {行|い}きます。', 'to_with')).toEqual(['駅へ友達と行きます。'])
  })
  it('keeps a first topic, and the two halves of a pair, where they are', () => {
    expect(also('{先生|せんせい}は {教室|きょうしつ}に います。')).toEqual([])
    expect(also('コーヒーと ケーキを ください。', 'to_noun')).toEqual([])
    expect(also('{月曜日|げつようび}から {金曜日|きんようび}まで {働|はたら}きます。')).toEqual([])
  })
  it('gives up on anything it cannot place', () => {
    expect(also('{母|はは}が {作|つく}った {料理|りょうり}を {食|た}べます。')).toEqual([])
    expect(also('{本|ほん}を {読|よ}んで {家|いえ}で {寝|ね}ます。')).toEqual([])
    expect(also('どれが {先生|せんせい}の {本|ほん}ですか。')).toEqual([])
    expect(also('ここで たばこを {吸|す}っては いけません。')).toEqual([])
    expect(also('{服|ふく}を {買|か}いに {行|い}きます。', 'ni_iku_purpose')).toEqual([])
    expect(also('{映画|えいが}を {見|み}ました。それから、ご{飯|はん}を {食|た}べました。')).toEqual([])
    expect(also('{家|いえ}に {帰|かえ}って、ご{飯|はん}を {食|た}べて、{寝|ね}ました。')).toEqual([])
  })
  it('is accepted when typed, and never quoted back', () => {
    const u = units[12]!
    const s = u.sents.find((x) => plain(x.m) === 'バスで学校へ行きます。')!
    const q = maker(u, pool, seeded('a')).gq.type(s)
    expect(judge(q, '学校へバスで行きます')).toBe(true)
    // a slip in the other order is answered with the sentence of the course
    expect(whyWrong(q, '学校へバスで行きました') ?? '').not.toContain('学校へバスで')
    expect((q as Extract<Ask, { t: 'type' }>).ok.join()).not.toContain('学校へバスで')
  })
  it('is accepted from the tiles', () => {
    const u = units[12]!
    const s = u.sents.find((x) => plain(x.m) === 'バスで学校へ行きます。')!
    const q = maker(u, pool, seeded('a')).gq.tiles(s) as Extract<Ask, { t: 'tiles' }>
    const at = (t: string) => q.tiles.findIndex((x) => plain(x) === t)
    expect(judge(q, ['バスで', '学校へ', '行きます'].map(at))).toBe(true)
    expect(judge(q, ['学校へ', 'バスで', '行きます'].map(at))).toBe(true)
    expect(judge(q, ['行きます', 'バスで', '学校へ'].map(at))).toBe(false)
  })
})

describe('tiles', () => {
  it('cut a sentence of two halves at the comma, so there is something to put in order', () => {
    expect(tilesOf('{少|すこ}し {高|たか}いけど、おいしいです。').map((x) => plain(x))).toEqual([
      '少し',
      '高いけど',
      'おいしいです',
    ])
  })
})

describe('wrong choices', () => {
  // the same sentence in both places, such as a greeting, would answer as well as the right line
  const said = (m: string) =>
    plain(m)
      .split(/[。？?！!]/)
      .filter(Boolean)
  it('never offer a reply that repeats a sentence of what was said or of the answer', () => {
    for (const u of units.slice(0, 16))
      for (const q of replies(u, seeded(`r${u.n}`)) as Extract<Ask, { t: 'pick' }>[]) {
        const near = new Set([...said(q.q.m!), ...said(q.opts[q.ans]!.m!)])
        q.opts.forEach(
          (o, i) =>
            i !== q.ans &&
            expect(
              said(o.m!).filter((x) => near.has(x)),
              `${u.n}`,
            ).toEqual([]),
        )
      }
  })
  // judged by reading the conversations: nothing in the words shows it
  it('never offer a line that would answer just as well', () => {
    const not: Record<string, string[]> = {
      'c_m04-1': ['c_m04-4', 'c_m04-3'],
      'c_m05-2': ['c_m05-5'],
      'c_m07-2': ['c_m07-5'],
      'c_m07-3': ['c_m07-2'],
      'c_m08-1': ['c_m08-4'],
      'd14-1': ['d14-4'],
      'd14-3': ['d14-2'],
    }
    for (const u of units.slice(0, 16))
      for (let i = 0; i < 20; i++)
        for (const q of replies(u, seeded(`f${i}`)) as Extract<Ask, { t: 'pick' }>[])
          for (const o of q.opts) expect(not[q.item] ?? []).not.toContain(o.id)
  })
  it('leave every talk something to reply to, with two choices where no third is fair', () => {
    for (const u of units.slice(0, 16)) expect(replies(u, seeded('n')).length, `${u.n}`).toBeGreaterThan(0)
  })
  it('never name the plain form of a past rule as the other answer', () => {
    const u = units[15]!
    const row = u.lessons.find((l) => l.gram.includes('i_adj_past'))!
    const gram = units.slice(0, 16).flatMap((x) => x.gram)
    for (let i = 0; i < 40; i++)
      for (const s of newLesson(row, u, { ...pool, gram }, `s${i}`))
        if ('then' in s && s.then?.item === 'i_adj_past')
          expect((s.then as Extract<Ask, { t: 'pick' }>).opts.map((o) => o.id)).not.toContain('i_adj')
  })
})
