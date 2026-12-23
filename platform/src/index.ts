// platform/src/index.ts: the only door to browser or phone features
export type Heard = { text: string[] } | { err: 'denied' | 'none' | 'busy' }
export interface Platform {
  kind: 'web' | 'android'
  audio: {
    play(id: string, o?: { slow?: boolean }): Promise<void>
    stop(): void
    get(unit: number, onPct?: (p: number) => void): Promise<void>
  }
  speech: { ready(): Promise<boolean>; listen(ms: number): Promise<Heard>; stop(): void }
  haptic(k: 'tap' | 'good' | 'miss'): void
  remind: { ask(): Promise<boolean>; daily(h: number, m: number): Promise<void>; off(): Promise<void> }
  backup: { save(json: string): Promise<void>; load(): Promise<string | null> }
  back(fn: () => boolean): () => void
}
