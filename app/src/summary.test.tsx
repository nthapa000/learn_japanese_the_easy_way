// @vitest-environment jsdom
import type { Play } from '@n5/core'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Summary } from './parts/Summary.tsx'

const played = vi.hoisted(() => [] as string[])
vi.mock('./platform.ts', () => ({ P: { audio: { play: async (id: string) => void played.push(id) } } }))

afterEach(() => {
  cleanup()
  played.length = 0
})

// no questions is a pass, one missed question is not
const passed = { steps: [], at: 0, phase: 'done', log: [] } as unknown as Play
const failed = { ...passed, log: [{ item: 'a', skill: 'read', right: false }] } as unknown as Play
const end = (play: Play, up: number | null) =>
  render(
    <MemoryRouter>
      <Summary play={play} title="t" kind="lesson" saved up={up} />
    </MemoryRouter>,
  )
const pose = () => document.querySelector('img')!.getAttribute('src')

describe('the one sound at the end of a lesson', () => {
  it('waits until the streak is known', () => {
    end(passed, null)
    expect(played).toEqual([])
  })
  it('is the lesson sound when the streak did not grow', () => {
    end(passed, 0)
    expect(played).toEqual(['fx/lesson'])
    expect(pose()).toBe('/mascot/cheer.svg')
  })
  it('is the streak sound alone when it did', () => {
    end(passed, 2)
    expect(played).toEqual(['fx/streak'])
    expect(pose()).toBe('/mascot/streak.svg')
    expect(screen.getByText('2 days in a row')).toBeTruthy()
  })
  it('is silent for a lesson not passed', () => {
    end(failed, 2)
    expect(played).toEqual([])
    expect(pose()).toBe('/mascot/think.svg')
  })
})
