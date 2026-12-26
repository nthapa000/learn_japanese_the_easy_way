import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getMeaning, setMeaning } from './meaning.ts'
import { getPrefs, setPrefs } from './prefs.ts'
import { openStore } from './store.ts'

let n = 0
const fresh = () => openStore(`t${n++}`)
const ans = (item: string) => ({ kind: 'review' as const, item, skill: 'read' as const, grade: 3 as const, data: {} })
// 24 Dec 2026, 10:00 wherever the test runs
const now = new Date(2026, 11, 24, 10).getTime()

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
    expect(e).toMatchObject({ day: '2026-12-24', at: new Date(now).toISOString(), cv: 'c1' })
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

describe('a file that would break later', () => {
  const line = {
    id: 'x',
    dev: 'a',
    kind: 'review',
    item: 'v0001',
    skill: 'read',
    grade: 3,
    data: {},
    at: '2026-12-24T04:30:00.000Z',
    day: '2026-12-24',
    cv: 'c1',
  }
  it.each([
    { grade: 9 },
    { grade: 'x' },
    { day: '' },
    { day: '2026-13-45' },
    { at: 'yesterday' },
    { skill: 'sing' },
    { item: 5 },
  ])('is refused whole: %o', async (bad) => {
    const a = await fresh()
    await expect(a.load(JSON.stringify({ app: 'n5', v: 1, evs: [{ ...line, ...bad }], set: {} }))).rejects.toThrow(
      'not a progress file',
    )
    expect(await a.all()).toHaveLength(0)
  })
  it('takes a good line', async () => {
    const a = await fresh()
    expect(await a.load(JSON.stringify({ app: 'n5', v: 1, evs: [line], set: {} }))).toBe(1)
  })
})

describe('finishing a lesson', () => {
  it('writes its lines and clears the saved answers in one go', async () => {
    const s = await openStore('finish')
    await s.set('play:x', { acts: ['ok'] })
    await s.finish([{ kind: 'lesson', item: 'x', data: { pass: true } }], 'play:x', Date.now(), 'v')
    expect((await s.all()).map((e) => e.item)).toEqual(['x'])
    expect(await s.get('play:x', 'gone')).toBeNull()
    s.close()
  })
  it('writes several saved values with the lines, or none of it', async () => {
    const s = await openStore('commit')
    const line = { kind: 'exam' as const, item: 'x1', data: {} }
    await s.commit([line], { 'exam-x1': 1, 'done-x1': 2 }, Date.now(), 'v')
    expect([await s.get('exam-x1', 0), await s.get('done-x1', 0)]).toEqual([1, 2])
    // a value that cannot be stored undoes the lines too
    await expect(s.commit([line], { 'done-x1': () => 0 }, Date.now(), 'v')).rejects.toThrow()
    expect((await s.all()).length).toBe(1)
    s.close()
  })
})

describe('the choices in the file', () => {
  it('carries the meaning language and the look to another device', async () => {
    setMeaning('hi')
    setPrefs({ theme: 'dark', furi: 'off' })
    const a = await fresh()
    const file = await a.save()
    setMeaning('en')
    setPrefs({ theme: 'light', furi: 'on' })
    await a.load(file)
    expect(getMeaning()).toBe('hi')
    expect(getPrefs()).toMatchObject({ theme: 'dark', furi: 'off' })
    // they are not progress, so the database does not keep a second copy
    expect(await a.get('meaning', null)).toBeNull()
  })
})
