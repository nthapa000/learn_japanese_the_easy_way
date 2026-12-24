import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { load } from '../../content/src/make.ts'
import { judgeStroke, pointsOf, type Pt } from './strokes.ts'

const { strokes } = load(resolve(import.meta.dirname, '../../content'))
const of = (c: string) => strokes[c]!
const TEST = [...'あいうえおきさたぬはむめをアシツソン日三水']
// a hand is never exact
const shaky = (pts: Pt[]): Pt[] => pts.map(([x, y], i) => [x + (i % 3) * 1.5 - 1, y + (i % 2) * 2 - 1])

describe('stroke judge', () => {
  it('has twenty characters to try', () => expect(TEST.filter((c) => strokes[c])).toHaveLength(TEST.length))
  it('reads every path in the course', () => {
    for (const d of Object.values(strokes).flat()) {
      const pts = pointsOf(d)
      expect(pts.length, d).toBe(32)
      for (const n of pts.flat()) expect(n >= -2 && n <= 111, d).toBe(true)
    }
  })
  it('passes a good stroke', () => {
    for (const c of TEST)
      of(c).forEach((_, i) => expect(judgeStroke(shaky(pointsOf(of(c)[i]!)), of(c), i), `${c} ${i + 1}`).toBeNull())
  })
  it('passes a good stroke drawn with few or uneven points', () => {
    const pts = pointsOf(of('三')[0]!)
    expect(judgeStroke([pts[0]!, pts[2]!, pts[3]!, pts[16]!, pts[31]!], of('三'), 0)).toBeNull()
  })
  it('says which way to draw a reversed stroke', () => {
    for (const c of TEST)
      of(c).forEach((d, i) =>
        expect(judgeStroke(pointsOf(d).reverse(), of(c), i)?.say, `${c} ${i + 1}`).toMatch(/^Draw from /),
      )
    expect(judgeStroke(pointsOf(of('三')[0]!).reverse(), of('三'), 0)?.say).toBe('Draw from left to right')
  })
  it('names a stroke drawn out of turn', () => {
    expect(judgeStroke(pointsOf(of('三')[2]!), of('三'), 0)).toEqual({ why: 'order', say: 'This is stroke 3' })
    expect(judgeStroke(pointsOf(of('い')[1]!), of('い'), 0)?.say).toBe('This is stroke 2')
  })
  it('says where to start', () => {
    const low = pointsOf(of('三')[0]!).map(([x, y]) => [x, y + 26] as Pt)
    expect(
      judgeStroke(
        low.map(([x, y]) => [x + 30, y] as Pt),
        of('三'),
        0,
      )?.why,
    ).toBe('start')
    expect(
      judgeStroke(
        pointsOf(of('一')[0]!).map(([x, y]) => [x, y + 30] as Pt),
        of('一'),
        0,
      )?.say,
    ).toBe('Start higher')
  })
  it('rejects a stroke far too short, and a wrong shape', () => {
    const pts = pointsOf(of('三')[2]!)
    expect(judgeStroke(pts.slice(0, 10), of('三'), 2)?.say).toBe('Make it longer')
    const bent = pts.map(([x, y], i) => [x, y - Math.sin((i / 31) * Math.PI) * 30] as Pt)
    expect(judgeStroke(bent, of('三'), 2)?.why).toBe('shape')
    expect(judgeStroke([pts[0]!], of('三'), 2)?.say).toBe('Make it longer')
  })
  it('is stricter when asked', () => {
    const off = pointsOf(of('三')[2]!).map(([x, y]) => [x, y + 10] as Pt)
    expect(judgeStroke(off, of('三'), 2, 1.3)).toBeNull()
    expect(judgeStroke(off, of('三'), 2, 0.6)).not.toBeNull()
  })
})
