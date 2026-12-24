// everything the learner does. A line is added, never edited
export type Kind = 'seen' | 'review' | 'lesson' | 'scene' | 'exam' | 'setting'
export type Skill = 'read' | 'hear' | 'recall' | 'write'
export type Grade = 1 | 2 | 3 | 4
export interface Ev {
  id: string // sorts by time, made on the device
  dev: string // device id
  kind: Kind
  item?: string // 'v0101', 'desu', 'c_s02'
  skill?: Skill
  grade?: Grade
  data: Record<string, unknown>
  at: string // UTC time
  day: string // the learner's own date, a day starts at 04:00
  cv: string // content version
}

const HOUR = 3_600_000

// off is Date.getTimezoneOffset(): minutes behind UTC, so India is -330
export function dayOf(ms: number, off: number): string {
  return new Date(ms - off * 60_000 - 4 * HOUR).toISOString().slice(0, 10)
}

export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * 24 * HOUR).toISOString().slice(0, 10)
export const gapDays = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / (24 * HOUR))

// UUID version 7: the time first, then random bits
export function newId(ms: number, rnd: () => number = Math.random): string {
  const t = Math.max(0, Math.floor(ms)).toString(16).padStart(12, '0')
  const r = (n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join('')
  return `${t.slice(0, 8)}-${t.slice(8)}-7${r(3)}-${'89ab'[Math.floor(rnd() * 4)]}${r(3)}-${r(12)}`
}

// one order on every device, however the lines arrive
export const sortEvs = (evs: readonly Ev[]) =>
  [...evs].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0))

// the log is never edited, so taking an answer back is a line of its own
export function live(evs: readonly Ev[]): Ev[] {
  const gone = new Set(evs.map((e) => e.data.undo).filter(Boolean))
  return evs.filter((e) => !gone.has(e.id))
}
