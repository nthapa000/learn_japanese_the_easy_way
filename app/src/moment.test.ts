import type { Step } from '@n5/core'
import { describe, expect, it } from 'vitest'
import { poseFor } from './moment.ts'

const s = (o: object) => o as Step

describe('which lantern a question gets', () => {
  it('looks sorry after a miss, whatever the question', () => {
    expect(poseFor(s({ t: 'pick', ask: 'What does it mean?', q: {} }), 'hint')).toBe('oops')
    expect(poseFor(s({ t: 'type', ask: 'Type what you hear', q: { snd: 'a' } }), 'wrong')).toBe('oops')
  })
  it('listens when the question has only sound', () => {
    expect(poseFor(s({ t: 'type', ask: 'Type what you hear', q: { snd: 'a' } }), 'ask')).toBe('listen')
    expect(poseFor(s({ t: 'pick', ask: 'Hear it. What would you reply?', q: { m: 'a', snd: 'a' } }), 'ask')).toBe(
      'listen',
    )
  })
  it('stays out of the way of a word that is there to be read', () => {
    expect(poseFor(s({ t: 'pick', ask: 'What does it mean?', q: { m: 'a', snd: 'a' } }), 'ask')).toBe(null)
    expect(poseFor(s({ t: 'pick', ask: 'Which is it?', q: { en: 'a', snd: 'a' } }), 'right')).toBe(null)
  })
  it('has a pose for reading, speaking, writing and pointing', () => {
    expect(poseFor(s({ t: 'meet' }), 'ask')).toBe('read')
    expect(poseFor(s({ t: 'echo', q: { m: 'a' } }), 'ask')).toBe('speak')
    expect(poseFor(s({ t: 'trace', q: {} }), 'ask')).toBe('write')
    expect(poseFor(s({ t: 'match' }), 'ask')).toBe('point')
  })
})
