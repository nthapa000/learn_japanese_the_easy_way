// the konbini counter: a customer orders by voice, the learner packs it and says the total
import type { TillFile, Word } from '@n5/content'
import { check } from './check.ts'
import { live, type Ev } from './events.ts'
import { kana, plain, spaced } from './ja.ts'
import type { Ask } from './lesson.ts'
import { mix, seeded, type Rnd } from './rnd.ts'

export const KONBINI_UNIT = 20
const CUSTOMERS = 4
const SHELF = 6
export const MOST = 10 // the counter table stops here

// words of the course, each with the counter the table gives its kind. Prices are made up
export const GOODS = [
  { id: 'v0081', c: '本', yen: 100 }, // pen
  { id: 'v0179', c: '本', yen: 100 }, // pencil
  { id: 'v0182', c: '本', yen: 400 }, // umbrella
  { id: 'v0056', c: '本', yen: 200 }, // juice
  { id: 'v0403', c: '個', yen: 100 }, // egg
  { id: 'v0080', c: '冊', yen: 200 }, // notebook
  { id: 'v0477', c: '枚', yen: 100 }, // stamp
  { id: 'v0478', c: '枚', yen: 100 }, // postcard
  { id: 'v0480', c: '枚', yen: 100 }, // envelope
  { id: 'v0051', c: 'つ', yen: 200 }, // bread
  { id: 'v0055', c: 'つ', yen: 300 }, // cake
  { id: 'v0430', c: 'つ', yen: 400 }, // boxed lunch
] as const
export type Good = (typeof GOODS)[number]

// every lesson of unit 20 comes with or after the one that teaches counters
export const konbiniOpen = (evs: readonly Ev[]) =>
  live(evs).some((e) => e.kind === 'lesson' && Number(/^u(\d+)l/.exec(e.item ?? '')?.[1]) >= KONBINI_UNIT)

const NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export function amount(t: TillFile, c: string, n: number): string {
  const reading = t.counters.find((x) => x.counter === c)!.readings[n - 1]!
  // つ is not written for ten
  return `{${NUM[n]}${c === 'つ' && n === 10 ? '' : c}|${reading}}`
}

// whole hundreds of yen, up to 9900
export function price(t: TillFile, yen: number): string {
  const [k, h] = [Math.floor(yen / 1000), (yen % 1000) / 100]
  const part = (n: number, unit: string) => (n ? `${n > 1 ? NUM[n] : ''}${unit}` : '')
  const said = `${k ? t.thousands[k * 1000] : ''}${h ? t.hundreds[h * 100] : ''}`
  return `{${part(k, '千')}${part(h, '百')}円|${said}えん}`
}

export interface Customer {
  lines: { id: string; n: number }[]
  shelf: Good[]
  total: number
  order: string // what the customer says, with reading marks
  yen: string
  say: string // what the staff says back
  ok: string[]
}

// the word as the course writes it, with a polite お left outside the mark
export function named(w: Word): string {
  if (w.w === w.k) return w.w
  const o = w.w.startsWith('お') && w.k.startsWith('お') ? 1 : 0
  return `${w.w.slice(0, o)}{${w.w.slice(o)}|${w.k.slice(o)}}`
}

const one = <T>(xs: readonly T[], r: Rnd) => xs[Math.floor(r() * xs.length)]!

export function konbiniRound(t: TillFile, words: readonly Word[], seed: string): Customer[] {
  const r = seeded(seed)
  const changed = (c: string, n: number) => c !== 'つ' && t.counters.find((x) => x.counter === c)!.irregular.includes(n)
  // a number whose sound changes comes up far more often
  const count = (c: string) =>
    one(
      Array.from({ length: MOST }, (_, i) => i + 1).flatMap((n) => Array<number>(changed(c, n) ? 4 : 1).fill(n)),
      r,
    )
  return Array.from({ length: CUSTOMERS }, (_, i) => {
    // one thing at least has a counter that changes, 本 more than the others
    const c = one(['本', '本', '本', '個', '冊'], r)
    const first = one(
      GOODS.filter((g) => g.c === c),
      r,
    )
    const n = one(t.counters.find((x) => x.counter === c)!.irregular, r)
    const rest = mix(
      GOODS.filter((g) => g !== first),
      r,
    )
    const lines = [{ g: first as Good, n }]
    if (i) lines.push({ g: rest[0]!, n: count(rest[0]!.c) })
    const asked = mix(lines, r)
    const shelf = mix(
      [...lines.map((l) => l.g), ...rest.filter((g) => !lines.some((l) => l.g === g))].slice(0, SHELF),
      r,
    )
    const total = lines.reduce((sum, l) => sum + l.n * l.g.yen, 0)
    const yen = price(t, total)
    const say = `{全部|ぜんぶ}で ${yen}です。`
    const what = asked.map((l) => `${named(words.find((w) => w.id === l.g.id)!)}を ${amount(t, l.g.c, l.n)}`)
    return {
      lines: asked.map((l) => ({ id: l.g.id, n: l.n })),
      shelf,
      total,
      // the shape of the course's own orders, 切手を五枚と、封筒を二枚ください
      order: `${what.join('と、')} ください。`,
      yen,
      say,
      ok: [say, `${yen}です`, yen, `{全部|ぜんぶ}で ${yen}`].flatMap((m) => [spaced(m), plain(m)]),
    }
  })
}

// right things, right numbers, and nothing else
export const packed = (c: Customer, basket: Readonly<Record<string, number>>) =>
  c.shelf.every((g) => (basket[g.id] ?? 0) === (c.lines.find((l) => l.id === g.id)?.n ?? 0))

// a recogniser mostly writes a spoken price in digits
export const heardTotal = (heard: readonly string[], c: Pick<Customer, 'total' | 'ok'>) =>
  heard.some((text) => {
    const s = text.normalize('NFKC').replace(/[,\s、。]/g, '')
    const digits = /^\D*?(\d+)(円|えん)?(です)?$/.exec(s)?.[1]
    return digits ? Number(digits) === c.total : check(kana(s), c.ok).ok
  })

// two steps for each customer. None of them leaves a review card
export function konbiniSteps(round: readonly Customer[]): Ask[] {
  return round.flatMap((c, i): Ask[] => {
    const base = { item: 'counters', skill: 'recall' as const, recall: true, once: true as const }
    return [
      {
        ...base,
        t: 'pick',
        id: `k${i}-pack`,
        ask: 'Pack the order',
        q: { m: c.order },
        opts: [{ id: 'order', m: c.order }],
        ans: 0,
      },
      {
        ...base,
        t: 'type',
        id: `k${i}-total`,
        ask: 'Say the total',
        q: { en: 'How much for all of it? Write the price as you would say it, with えん.' },
        ok: c.ok,
        show: c.say,
      },
    ]
  })
}
