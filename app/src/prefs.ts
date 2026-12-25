// how the app looks and sounds. Kept beside progress, not in it, so it is known before the first draw
import { useSyncExternalStore } from 'react'

export const CHOICES = {
  furi: ['on', 'tap', 'off'],
  romaji: [false, true],
  speed: [1, 0.8, 1.2],
  calm: [false, true],
  fx: [true, false],
  keys: [true, false],
  theme: ['auto', 'light', 'dark'],
} as const
export type Prefs = { -readonly [K in keyof typeof CHOICES]: (typeof CHOICES)[K][number] }

// the first of each list
export const DEFAULTS = Object.fromEntries(Object.entries(CHOICES).map(([k, v]) => [k, v[0]])) as Prefs

// only known values get in, as a file may come from anywhere
function clean(x: unknown, base: Prefs): Prefs {
  const from = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(CHOICES).map(([k, v]) => [
      k,
      (v as readonly unknown[]).includes(from[k]) ? from[k] : base[k as keyof Prefs],
    ]),
  ) as Prefs
}

let now: Prefs | null = null
const heard = new Set<() => void>()

export function getPrefs(): Prefs {
  if (now) return now
  try {
    return (now = clean(JSON.parse(localStorage.getItem('prefs') ?? 'null'), DEFAULTS))
  } catch {
    return (now = DEFAULTS)
  }
}

export function setPrefs(p: Partial<Prefs>) {
  now = clean(p, getPrefs())
  try {
    localStorage.setItem('prefs', JSON.stringify(now))
  } catch {
    // held for this visit only
  }
  for (const f of heard) f()
}

export function onPrefs(f: () => void) {
  heard.add(f)
  return () => void heard.delete(f)
}

export const usePrefs = () => useSyncExternalStore(onPrefs, getPrefs)
