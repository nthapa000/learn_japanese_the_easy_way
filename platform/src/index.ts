// platform/src/index.ts: the only door to browser or phone features
export type Heard = { text: string[] } | { err: 'denied' | 'none' | 'busy' }
export interface Platform {
  kind: 'web' | 'android'
  audio: {
    // ends when the clip ends. id is a clip name such as 'v0101', 'hi/v0101' or 'fx/right'
    // text is read by the device's own voice if the clip cannot play. False if it was not heard
    play(id: string, o?: { slow?: boolean; text?: string }): Promise<boolean>
    stop(): void
    // the speed of every voice, and whether the little effects sound
    tune(o: { speed: number; fx: boolean }): void
    // keeps the sound of a unit for offline use
    get(ids: string[], onPct?: (p: number) => void): Promise<void>
    has(id: string): Promise<boolean>
  }
  speech: { ready(): Promise<boolean>; listen(ms: number): Promise<Heard>; stop(): void }
  haptic(k: 'tap' | 'good' | 'miss'): void
  remind: { ask(): Promise<boolean>; daily(h: number, m: number): Promise<void>; off(): Promise<void> }
  backup: { save(json: string): Promise<void>; load(): Promise<string | null> }
  back(fn: () => boolean): () => void
}

export { fake } from './fake.ts'
export { browser, web, type Env } from './web.ts'
