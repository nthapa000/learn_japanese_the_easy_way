import type { Heard, Platform } from './index.ts'

// for tests: nothing sounds, everything is written down
export function fake(hears: Heard = { err: 'none' }): Platform & { log: string[] } {
  const log: string[] = []
  let kept: string | null = null
  return {
    log,
    kind: 'web',
    audio: {
      play: async (id, o) => void log.push(`play ${id}${o?.slow ? ' slow' : ''}`),
      stop: () => void log.push('stop'),
      tune: (o) => void log.push(`tune ${o.speed} ${o.fx ? 'fx' : 'no fx'}`),
      get: async (_u, f) => f?.(100),
      has: async () => true,
    },
    speech: { ready: async () => !('err' in hears && hears.err === 'none'), listen: async () => hears, stop: () => {} },
    haptic: (k) => void log.push(`haptic ${k}`),
    remind: { ask: async () => false, daily: async () => {}, off: async () => {} },
    backup: { save: async (j) => void (kept = j), load: async () => kept },
    back: () => () => {},
  }
}
