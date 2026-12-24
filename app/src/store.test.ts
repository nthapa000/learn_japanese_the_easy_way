import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { openStore } from './store.ts'

let n = 0
const fresh = () => openStore(`t${n++}`)
const ans = (item: string) => ({ kind: 'review' as const, item, skill: 'read' as const, grade: 3 as const, data: {} })
// 24 Dec 2026, 10:00 in India
const now = Date.parse('2026-12-24T04:30:00Z')

describe('store', () => {
  it('keeps actions after the tab closes', async () => {
    const a = await openStore('same')
    await a.add(ans('v0001'), now, 'c1')
    a.close()
    const b = await openStore('same')
    expect((await b.all()).map((e) => e.item)).toEqual(['v0001'])
  })
  it('stamps id, device, time and day, and keeps one device id', async () => {
    const s = await openStore('dev')
    const e = await s.add(ans('v0001'), now, 'c1')
    expect(e).toMatchObject({ day: '2026-12-24', at: '2026-12-24T04:30:00.000Z', cv: 'c1' })
    s.close()
    const t = await openStore('dev')
    expect((await t.add(ans('v0002'), now + 1, 'c1')).dev).toBe(e.dev)
  })
  it('remembers settings', async () => {
    const s = await fresh()
    expect(await s.get('theme', 'auto')).toBe('auto')
    await s.set('theme', 'dark')
    expect(await s.get('theme', 'auto')).toBe('dark')
  })
  it('moves all progress to another device with one file', async () => {
    const a = await fresh()
    await a.add(ans('v0001'), now, 'c1')
    await a.set('lang', 'hi')
    const b = await fresh()
    await b.add(ans('v0002'), now + 5, 'c1')
    expect(await b.load(await a.save())).toBe(1)
    expect((await b.all()).map((e) => e.item)).toEqual(['v0001', 'v0002'])
    expect(await b.get('lang', 'en')).toBe('hi')
  })
  it('adds nothing twice and never changes a line it has', async () => {
    const a = await fresh()
    await a.add(ans('v0001'), now, 'c1')
    const file = await a.save()
    expect(await a.load(file.replaceAll('v0001', 'v0999'))).toBe(0)
    expect((await a.all())[0]!.item).toBe('v0001')
  })
  it.each([
    '',
    'not json',
    '{}',
    '{"app":"n5","v":1,"evs":[{"id":1}],"set":{}}',
    '{"app":"n5","v":9,"evs":[],"set":{}}',
  ])('refuses a broken file and keeps what is there: %s', async (bad) => {
    const a = await fresh()
    await a.add(ans('v0001'), now, 'c1')
    await expect(a.load(bad)).rejects.toThrow('not a progress file')
    expect(await a.all()).toHaveLength(1)
  })
})
