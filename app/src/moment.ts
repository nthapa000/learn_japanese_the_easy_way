// which pose Chochi takes beside a question. Most questions get none, so it stays an event
import type { Phase, Step } from '@n5/core'
import type { Pose } from './parts/Chochi.tsx'

export function poseFor(s: Step, phase: Phase): Pose | null {
  if (phase === 'hint' || phase === 'wrong') return 'oops'
  if (s.t === 'meet') return 'read'
  if (s.t === 'echo') return 'speak'
  if (s.t === 'trace') return 'write'
  if (s.t === 'match') return 'point'
  // only sound to go on, or a line to answer by ear
  const ear = s.q.snd && !s.q.en && (!s.q.m || /hear/i.test(s.ask))
  return ear ? 'listen' : null
}
