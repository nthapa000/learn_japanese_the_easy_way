import type { UnitFile } from '@n5/content'
import { describe, expect, it } from 'vitest'
import { doubts, noteOf } from './doubts.ts'
import type { Ev } from './events.ts'

let n = 0
const line = (item: string, data: Ev['data'], at = ++n): Ev => ({
  id: `e${at}`,
  dev: 'd',
  kind: 'setting',
  item,
  data,
  at: new Date(at * 1000).toISOString(),
  day: '2026-12-25',
  cv: 'x',
})
const keep = (item: string) => line(item, { doubt: true })
const clear = (item: string) => line(item, { doubt: false })

describe('the doubts in the log', () => {
  it('lists what was kept, the newest first', () =>
    expect(doubts([keep('v0001'), keep('desu')])).toEqual(['desu', 'v0001']))
  it('drops one that was cleared', () =>
    expect(doubts([keep('v0001'), keep('desu'), clear('v0001')])).toEqual(['desu']))
  it('takes it back in when kept again, as the newest', () =>
    expect(doubts([keep('v0001'), keep('desu'), clear('v0001'), keep('v0001')])).toEqual(['v0001', 'desu']))
  it('lists one kept twice once', () => expect(doubts([keep('desu'), keep('desu')])).toEqual(['desu']))
  it('goes by time, however the lines arrive', () =>
    expect(doubts([line('a', { doubt: false }, 9), line('a', { doubt: true }, 8)])).toEqual([]))
  it('leaves other setting lines alone', () =>
    expect(doubts([line('v0001', { hard: true }), line('desu', { said: 'x' })])).toEqual([]))
  it('honours a line taken back', () => {
    const k = keep('desu')
    expect(doubts([k, line('desu', { undo: k.id })])).toEqual([])
  })
})

describe('the note for an item', () => {
  const u = {
    kana: [{ id: 'k_a' }],
    words: [{ id: 'v0001' }],
    kanji: [{ id: 'j_1' }],
    gram: [{ id: 'desu' }],
  } as unknown as UnitFile
  it('knows each kind and its unit', () => {
    expect(noteOf([u], 'k_a')).toEqual({ of: 'kana', item: 'k_a', u })
    expect(noteOf([u], 'v0001')?.of).toBe('word')
    expect(noteOf([u], 'j_1')?.of).toBe('kanji')
    expect(noteOf([u], 'desu')?.of).toBe('gram')
  })
  it('has none for a line of talk or an exam question', () => expect(noteOf([u], 's01_l1')).toBeNull())
})
