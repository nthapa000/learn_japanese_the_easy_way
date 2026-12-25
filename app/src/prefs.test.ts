import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULTS, getPrefs, onPrefs, setPrefs } from './prefs.ts'

describe('the choices kept outside progress', () => {
  afterEach(() => setPrefs(DEFAULTS))
  it('starts with readings on and everything else quiet', () =>
    expect(getPrefs()).toEqual({
      furi: 'on',
      romaji: false,
      speed: 1,
      calm: false,
      fx: true,
      keys: true,
      theme: 'auto',
    }))
  it('changes one at a time and tells whoever listens', () => {
    const heard = vi.fn()
    const off = onPrefs(heard)
    setPrefs({ calm: true })
    expect(getPrefs()).toMatchObject({ calm: true, furi: 'on' })
    expect(heard).toHaveBeenCalledOnce()
    off()
  })
  // a file from elsewhere, or an older app, must not break a screen
  it('ignores what it does not know', () => {
    setPrefs({ furi: 'sometimes', speed: 9, theme: 'pink', calm: 'yes', other: 1 } as never)
    expect(getPrefs()).toEqual(DEFAULTS)
  })
})
