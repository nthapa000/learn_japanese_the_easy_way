import type { Heard, Platform } from './index.ts'

interface Clip {
  playbackRate: number
  preservesPitch: boolean
  onended: unknown
  onerror: unknown
  play(): Promise<unknown>
  pause(): void
}
interface Rec {
  lang: string
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}
// what the browser gives. Passed in, so tests need no browser
export interface Env {
  clip(src: string): Clip
  fetch(url: string): Promise<{ ok: boolean; headers: { get(n: string): string | null }; blob(): Promise<Blob> }>
  // an address for bytes already in memory
  hold(b: Blob): string
  say(text: string, lang: string, rate: number): Promise<void>
  hush(): void
  Rec?: new () => Rec
  buzz?: (ms: number | number[]) => void
}

const SLOW = 0.75
// how long a recogniser may take to hand over its words after being told to stop
const GRACE = 1500
const path = (id: string) => `/a/${id.includes('/') ? '' : 'ja/'}${id}.mp3`

export function web(env: Env): Platform {
  let stop = () => {}
  // what is sounding now
  let live: Promise<boolean> | null = null
  let rec: Rec | null = null
  const kept = new Map<string, string>()
  let tuned = { speed: 1, fx: true }

  // the whole clip is held in memory, so a tap never waits for the network
  async function load(id: string) {
    if (kept.has(id)) return true
    try {
      const r = await env.fetch(path(id))
      // an unknown path answers with the app page, so the type is checked too
      if (!r.ok || !r.headers.get('content-type')?.startsWith('audio')) return false
      kept.set(id, env.hold(await r.blob()))
      return true
    } catch {
      return false
    }
  }
  return {
    kind: 'web',
    audio: {
      play(id, o) {
        const fx = id.startsWith('fx/')
        // nothing is stopped, so a voice that is talking goes on. The tap is only a touch of sound
        if ((fx && !tuned.fx) || (id === 'fx/tap' && live)) return Promise.resolve(true)
        stop()
        const rate = fx ? 1 : tuned.speed * (o?.slow ? SLOW : 1)
        const now = new Promise<boolean>((done) => {
          const c = env.clip(kept.get(id) ?? path(id))
          c.preservesPitch = true
          c.playbackRate = rate
          let over = false
          const end = (heard = false) => {
            over = true
            done(heard)
          }
          stop = () => {
            c.pause()
            env.hush()
            end()
          }
          const spare = () => {
            if (over) return
            over = true
            if (!o?.text) return done(false)
            void env.say(o.text, id.startsWith('hi/') ? 'hi-IN' : 'ja-JP', rate).then(
              () => done(true),
              () => done(false),
            )
          }
          c.onended = () => end(true)
          c.onerror = spare
          // a browser may refuse sound before the first tap: stay silent, do not fail
          c.play().catch((e: { name?: string }) => (e?.name === 'NotAllowedError' ? end() : spare()))
        })
        live = now
        return now.finally(() => {
          if (live === now) live = null
        })
      },
      stop: () => stop(),
      tune: (o) => void (tuned = o),
      async get(ids, onPct) {
        for (let i = 0; i < ids.length; i++) {
          await load(ids[i]!)
          onPct?.(Math.round(((i + 1) / ids.length) * 100))
        }
      },
      has: load,
    },
    speech: {
      ready: async () => !!env.Rec,
      listen(ms) {
        if (!env.Rec) return Promise.resolve<Heard>({ err: 'none' })
        if (rec) return Promise.resolve<Heard>({ err: 'busy' })
        const r = new env.Rec()
        rec = r
        return new Promise<Heard>((done) => {
          let out: Heard = { err: 'none' }
          let over = false
          let late: ReturnType<typeof setTimeout>
          const finish = () => {
            if (over) return
            over = true
            clearTimeout(t)
            clearTimeout(late)
            if (rec === r) rec = null
            done(out)
          }
          // at the time limit, ask it to stop and wait a little for the words
          const t = setTimeout(() => {
            late = setTimeout(finish, GRACE)
            r.stop()
          }, ms)
          r.lang = 'ja-JP'
          r.maxAlternatives = 5
          r.onresult = (e) => (out = { text: Array.from(e.results[0]!, (a) => a.transcript) })
          r.onerror = (e) => {
            if (e.error === 'not-allowed' || e.error === 'service-not-allowed') out = { err: 'denied' }
          }
          r.onend = finish
          try {
            r.start()
          } catch {
            finish()
          }
        })
      },
      stop: () => rec?.stop(),
    },
    haptic: (k) => env.buzz?.(k === 'miss' ? [30, 60, 30] : k === 'good' ? 25 : 10),
    // reminders belong to the phone app
    remind: { ask: async () => false, daily: async () => {}, off: async () => {} },
    backup: {
      async save(json) {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
        a.download = 'n5-progress.json'
        a.click()
        URL.revokeObjectURL(a.href)
      },
      load: () =>
        new Promise((done) => {
          const f = document.createElement('input')
          f.type = 'file'
          f.accept = 'application/json'
          f.onchange = () => done(f.files?.[0]?.text() ?? null)
          f.oncancel = () => done(null)
          f.click()
        }),
    },
    back: () => () => {},
  }
}

export function browser(): Env {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
  return {
    clip: (src) => new Audio(src),
    fetch: (u) => fetch(u),
    hold: (b) => URL.createObjectURL(b),
    say: (text, lang, rate) =>
      new Promise((done) => {
        if (!('speechSynthesis' in window)) return done()
        const s = new SpeechSynthesisUtterance(text)
        s.lang = lang
        s.rate = rate
        s.onend = s.onerror = () => done()
        speechSynthesis.cancel()
        speechSynthesis.speak(s)
      }),
    hush: () => window.speechSynthesis?.cancel(),
    Rec: w.SpeechRecognition ?? w.webkitSpeechRecognition,
    buzz: (p) => void navigator.vibrate?.(p),
  }
}
