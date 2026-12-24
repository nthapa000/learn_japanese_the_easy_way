// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { say } from './lesson/Hear.tsx'

const played = vi.hoisted(() => [] as string[])
vi.mock('./platform.ts', () => ({ P: { audio: { play: async (id: string) => void played.push(id) } } }))

afterEach(() => {
  document.documentElement.removeAttribute('data-calm')
  played.length = 0
})

describe('calm mode', () => {
  it('plays effects when it is off', () => {
    say('fx/right')
    expect(played).toEqual(['fx/right'])
  })
  it('turns effects off with the movement, and keeps the voices', () => {
    document.documentElement.setAttribute('data-calm', '')
    say('fx/right')
    say('v0101')
    expect(played).toEqual(['v0101'])
  })
})
