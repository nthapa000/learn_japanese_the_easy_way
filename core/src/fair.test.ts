// found by playing units 1 to 16: a right answer must never be marked wrong, and a wrong choice must be wrong
import type { UnitFile } from '@n5/content'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load, make } from '../../content/src/make.ts'
import { plain } from './ja.ts'
import { maker, newLesson, replies, type Ask, type Pool } from './lesson.ts'
import { otherOrders } from './order.ts'
import { judge } from './player.ts'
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
  it('must still fit a note in the question', () => {
    expect(right('わたくし', 'I, me (very formal)', 'わたし')).toBe(false)
    expect(right('ええ', 'yes (softer)', 'はい')).toBe(false)
    expect(right('おおきい', 'big', 'おおきな')).toBe(false)
    expect(right('し', 'four', 'ご')).toBe(false)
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
  it('never name the plain form of a past rule as the other answer', () => {
    const u = units[15]!
    const row = u.lessons.find((l) => l.gram.includes('i_adj_past'))!
    const gram = units.slice(0, 16).flatMap((x) => x.gram)
    for (let i = 0; i < 200; i++)
      for (const s of newLesson(row, u, { ...pool, gram }, `s${i}`))
        if ('then' in s && s.then?.item === 'i_adj_past')
          expect((s.then as Extract<Ask, { t: 'pick' }>).opts.map((o) => o.id)).not.toContain('i_adj')
  })
})
