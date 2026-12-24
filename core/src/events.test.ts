import { describe, expect, it } from 'vitest'
import { addDays, dayOf, gapDays, newId } from './events.ts'

describe('the day', () => {
  it('counts 01:30 for the evening before, in every zone', () => {
    // minutes behind UTC for New York, London, India, Nepal, Tokyo, Kiribati
    for (const off of [300, 0, -330, -345, -540, -840]) {
      const local = (h: number, m: number) => Date.UTC(2026, 11, 24, h, m) + off * 60_000
      expect(dayOf(local(1, 30), off)).toBe('2026-12-23')
      expect(dayOf(local(3, 59), off)).toBe('2026-12-23')
      expect(dayOf(local(4, 0), off)).toBe('2026-12-24')
      expect(dayOf(local(23, 59), off)).toBe('2026-12-24')
    }
  })
  it('keeps each side of a flight on its own date', () => {
    const leave = Date.UTC(2026, 11, 24, 3, 0)
    expect(dayOf(leave, -330)).toBe('2026-12-24')
    expect(dayOf(leave + 8 * 3_600_000, 300)).toBe('2026-12-24')
  })
  it('counts over a month and a leap day', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(gapDays('2026-12-24', '2027-01-03')).toBe(10)
  })
})

describe('ids', () => {
  it('sort by time and keep the UUID form', () => {
    const a = newId(1_798_000_000_000)
    const b = newId(1_798_000_000_001)
    expect(a < b).toBe(true)
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })
  it('survives a clock set before 1970', () => expect(newId(-5)).toHaveLength(36))
})
