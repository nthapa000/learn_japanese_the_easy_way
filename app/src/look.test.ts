// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import './look.ts'
import { DEFAULTS, setPrefs } from './prefs.ts'

const tuned = vi.hoisted(() => [] as { speed: number; fx: boolean }[])
vi.mock('./platform.ts', () => ({ P: { audio: { tune: (o: { speed: number; fx: boolean }) => void tuned.push(o) } } }))

// sounds and motion go off together
describe('the little effects', () => {
  const fx = () => tuned.at(-1)!.fx
  it('are on to begin with', () => expect(fx()).toBe(true))
  it('go off with calm mode, and come back after it', () => {
    setPrefs({ calm: true })
    expect(fx()).toBe(false)
    setPrefs({ calm: false })
    expect(fx()).toBe(true)
  })
  it('stay off when Sound effects is off, calm or not', () => {
    setPrefs({ fx: false, calm: true })
    setPrefs({ calm: false })
    expect(fx()).toBe(false)
    setPrefs(DEFAULTS)
  })
})
