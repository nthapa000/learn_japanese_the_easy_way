import { describe, expect, it } from 'vitest'
import type { IndexFile } from '@n5/content'
import type { Ev } from './events.ts'
import { home } from './home.ts'

const unit = (n: number, world: string, kinds: string[]) => ({
  n,
  world,
  title: `Unit ${n}`,
  can: '',
  size: [2, 3, 0, 0],
  lessons: kinds.map((kind, i) => ({ id: `u0${n}l0${i + 1}`, n: i + 1, kind, title: `L${n}.${i + 1}` })),
})
const ix = {
  units: [unit(1, 'A', ['new', 'story', 'check']), unit(2, 'A', ['new']), unit(3, 'B', ['new'])],
} as unknown as IndexFile
const done = (item: string, day = '2026-12-24', pass = true): Ev => ({
  id: item,
  dev: 'd',
  at: `${day}T10:00:00.000Z`,
  day,
  cv: 'v',
  kind: 'lesson',
  item,
  data: { pass },
})
const states = (h: ReturnType<typeof home>) =>
  h.worlds.flatMap((w) => w.units.map((u) => u.lessons.map((l) => l.state)))

describe('home', () => {
  it('starts a new learner at the first lesson, with the rest locked', () => {
    const h = home(ix, [], '2026-12-24')
    expect(h.next?.id).toBe('u01l01')
    expect(states(h)).toEqual([['next', 'locked', 'locked'], ['locked'], ['locked']])
    expect(h.worlds.map((w) => w.name)).toEqual(['A', 'B'])
    expect([h.total, h.known, h.due, h.days]).toEqual([15, 0, 0, 0])
  })
  it('puts the scene before the unit check', () => {
    const h = home(ix, [done('u01l01')], '2026-12-24')
    expect(h.next?.id).toBe('u01l02')
    expect(states(h)[0]).toEqual(['done', 'next', 'locked'])
  })
  it('does not send a learner back to a scene they are past', () => {
    const h = home(ix, [done('u01l01'), done('u01l03')], '2026-12-24')
    expect(h.next?.id).toBe('u02l01')
    expect(states(h)[0]).toEqual(['done', 'open', 'done'])
  })
  it('does not count a lesson that was not passed', () => {
    expect(home(ix, [done('u01l01', '2026-12-24', false)], '2026-12-24').next?.id).toBe('u01l01')
  })
  it('says in words what opens a locked unit', () => {
    const h = home(ix, [], '2026-12-24')
    expect(h.worlds[0]!.units[1]!.why).toBe('Finish Unit 1 to open this.')
    expect(h.worlds[0]!.units[0]!.why).toBeUndefined()
  })
  it('counts reviews that are due and the streak', () => {
    const review: Ev = { ...done('x'), id: 'r', kind: 'review', item: 'h_a', skill: 'read', grade: 1, data: {} }
    const h = home(ix, [review], '2026-12-30')
    expect(h.due).toBe(1)
    expect(home(ix, [review], '2026-12-24').days).toBe(1)
  })
  it('has nothing next when everything built is done', () => {
    const all = ['u01l01', 'u01l02', 'u01l03', 'u02l01', 'u03l01'].map((x) => done(x))
    expect(home(ix, all, '2026-12-24').next).toBeNull()
  })
})

describe('the task at the end of a unit', () => {
  const tasked = { units: [unit(1, 'A', ['new', 'check', 'use']), unit(2, 'A', ['new'])] } as unknown as IndexFile
  it('is waited for before the next unit opens', () => {
    const h = home(tasked, [done('u01l01'), done('u01l02')], '2026-12-24')
    expect(h.next?.id).toBe('u01l03')
    expect(states(h)).toEqual([['done', 'done', 'next'], ['locked']])
  })
})

describe('units with nothing built yet', () => {
  const late = { units: [...ix.units, unit(4, 'C', ['exam', 'exam'])] } as unknown as IndexFile
  it('are coming, not locked', () => {
    const u = home(late, [], '2026-12-24').worlds.at(-1)!.units[0]!
    expect([u.soon, u.why]).toEqual([true, undefined])
  })
})

describe('the exam units', () => {
  const ex = (ids: string[]) =>
    ({
      units: [{ ...unit(1, 'E', []), lessons: ids.map((id, i) => ({ id, n: i + 1, kind: 'exam', title: id })) }],
    }) as unknown as IndexFile

  it('open their papers, mocks and reports one after the other', () => {
    const rows = ['u33l05', 'u34l06', 'u35l01', 'u35l06', 'u36l01', 'u36l02', 'u36l03', 'u36l04']
    const h = home(ex(rows), [done('u33l05')], '2026-12-24')
    expect(states(h)[0]).toEqual(['done', 'next', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked'])
  })
})
