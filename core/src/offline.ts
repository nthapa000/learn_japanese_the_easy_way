// the sound files a unit needs, so they can be saved before the network goes
import type { ExamFile, Talk, UnitFile } from '@n5/content'
import { examSteps } from './exam.ts'

export const clipsOf = (u: UnitFile): string[] => [
  ...new Set([
    ...u.words.map((w) => w.id),
    ...u.words.filter((w) => w.twin).map((w) => `${w.id}-b`),
    // the small marks have no sound of their own
    ...u.kana.filter((k) => k.kind !== 'mark').map((k) => `k_${k.ro}`),
    ...u.sents.map((s) => s.id),
    // the unit's conversation is heard in its check
    ...(u.talk?.lines.map((l) => l.id) ?? []),
    // the scene lesson asks its question too. Only the talks of the kana units have it recorded
    ...(u.talk && u.n <= 8 ? [`${u.talk.id}-q`] : []),
  ]),
]

export const clipsOfTalk = (t: Talk): string[] => [
  ...[...t.lines, ...t.phrases, ...t.words].map((x) => x.id),
  `${t.id}-q`,
]

export const clipsOfExam = (qs: ExamFile['qs']): string[] => [
  ...new Set(examSteps(qs, '').flatMap((s) => ('q' in s ? (s.q.heard ?? []) : []))),
]

// everything there is to hear, for somebody who wants it all on the device
export const clipsOfCourse = (units: UnitFile[], talks: Talk[], exams: ExamFile['qs'][]): string[] => [
  ...new Set([...units.flatMap(clipsOf), ...talks.flatMap(clipsOfTalk), ...exams.flatMap(clipsOfExam)]),
]
