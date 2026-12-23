// core/src/events.ts: everything the learner does, never edited
export type Kind = 'seen' | 'review' | 'lesson' | 'scene' | 'exam' | 'setting'
export type Skill = 'read' | 'hear' | 'recall' | 'write'
export interface Ev {
  id: string          // UUID v7, made on the device
  dev: string         // device id
  kind: Kind
  item?: string       // 'v0101', 'desu', 'c_s02'
  skill?: Skill
  grade?: 1 | 2 | 3 | 4
  data: Record<string, unknown>
  at: string          // UTC time
  day: string         // learner's local date, day starts at 04:00
  cv: number          // content version
}
