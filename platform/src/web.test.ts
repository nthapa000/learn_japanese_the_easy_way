import { describe, expect, it, vi } from 'vitest'
import { web, type Env } from './web.ts'

class Clip {
  static all: Clip[] = []
  playbackRate = 1
  preservesPitch = false
  paused = true
  onended: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(public src: string) {
    Clip.all.push(this)
  }
  play() {
    this.paused = false
    return Promise.resolve()
  }
  pause() {
    this.paused = true
  }
}

function env(extra: Partial<Env> = {}) {
  Clip.all = []
  const said: { text: string; lang: string; rate: number }[] = []
  const e: Env = {
    clip: (src) => new Clip(src),
    // an unknown path gets the app page back, with 200
    fetch: vi.fn(async (u: string) => {
      const page = u.includes('missing')
      const type = page ? 'text/html' : 'audio/mpeg'
      return { ok: true, headers: { get: () => type }, blob: async () => new Blob([u]) }
    }),
    hold: vi.fn(() => 'blob:held'),
    say: async (text, lang, rate) => void said.push({ text, lang, rate }),
    hush: vi.fn(),
    ...extra,
  }
  return { e, said }
}
const last = () => Clip.all.at(-1)!
const tick = () => new Promise((r) => setTimeout(r))

describe('playing', () => {
  it('plays a clip by id and ends when the clip ends', async () => {
    const p = web(env().e)
    let done = false
    void p.audio.play('v0101').then(() => (done = true))
    await tick()
    expect(last().src).toBe('/a/ja/v0101.mp3')
    expect(done).toBe(false)
    last().onended!()
    await tick()
    expect(done).toBe(true)
  })
  it('knows the Hindi and effect folders', () => {
    const p = web(env().e)
    void p.audio.play('hi/v0101')
    expect(last().src).toBe('/a/hi/v0101.mp3')
    void p.audio.play('fx/right')
    expect(last().src).toBe('/a/fx/right.mp3')
  })
  it('stops the last clip and settles its promise', async () => {
    const p = web(env().e)
    const first = p.audio.play('a')
    const a = last()
    void p.audio.play('b')
    await first
    expect(a.paused).toBe(true)
    expect(last().paused).toBe(false)
  })
  it('slows down without changing the pitch', () => {
    void web(env().e).audio.play('a', { slow: true })
    expect(last().playbackRate).toBeLessThan(1)
    expect(last().preservesPitch).toBe(true)
  })
  it("uses the browser's voice when a clip is missing", async () => {
    const { e, said } = env()
    const p = web(e)
    const done = p.audio.play('hi/v1', { text: 'पानी' })
    last().onerror!()
    await done
    expect(said).toEqual([{ text: 'पानी', lang: 'hi-IN', rate: 1 }])
  })
  it('stays quiet for a stopped clip that fails late', async () => {
    const { e, said } = env()
    const p = web(e)
    void p.audio.play('a', { text: 'あ' })
    const a = last()
    p.audio.stop()
    a.onerror?.()
    await tick()
    expect(said).toEqual([])
  })
})

describe('saying whether a clip was heard', () => {
  it('is true when it ends', async () => {
    const done = web(env().e).audio.play('a')
    last().onended!()
    expect(await done).toBe(true)
  })
  it('is false when the clip cannot load', async () => {
    const done = web(env().e).audio.play('a')
    last().onerror!()
    expect(await done).toBe(false)
  })
  it('is false when the browser refuses sound', async () => {
    const { e } = env({
      clip: (src) => Object.assign(new Clip(src), { play: () => Promise.reject({ name: 'NotAllowedError' }) }),
    })
    expect(await web(e).audio.play('a')).toBe(false)
  })
  it('is false when it is stopped part way', async () => {
    const p = web(env().e)
    const done = p.audio.play('a')
    p.audio.stop()
    expect(await done).toBe(false)
  })
  it("is true when the browser's voice reads it instead", async () => {
    const done = web(env().e).audio.play('a', { text: 'あ' })
    last().onerror!()
    expect(await done).toBe(true)
  })
})

describe('loading a unit', () => {
  it('fetches every clip once and reports progress', async () => {
    const { e } = env()
    const p = web(e)
    const seen: number[] = []
    await p.audio.get(['a', 'b'], (n) => seen.push(n))
    expect(seen).toEqual([50, 100])
    await p.audio.get(['a'])
    expect(e.fetch).toHaveBeenCalledTimes(2)
    expect(await p.audio.has('a')).toBe(true)
  })
  it('plays a loaded clip from memory, with no new request', async () => {
    const p = web(env().e)
    await p.audio.get(['a'])
    void p.audio.play('a')
    expect(last().src).toBe('blob:held')
  })
  it('is not done until the whole clip has arrived', async () => {
    let send: (b: Blob) => void = () => {}
    const body = new Promise<Blob>((r) => (send = r))
    const p = web(env({ fetch: async () => ({ ok: true, headers: { get: () => 'audio/mpeg' }, blob: () => body }) }).e)
    let done = false
    void p.audio.get(['a']).then(() => (done = true))
    await tick()
    expect(done).toBe(false)
    send(new Blob())
    await tick()
    expect(done).toBe(true)
  })
  it('carries on past a clip that is not there', async () => {
    const p = web(env().e)
    await p.audio.get(['missing', 'b'])
    expect(await p.audio.has('missing')).toBe(false)
  })
})

describe('listening', () => {
  it('says so where the browser cannot listen', async () => {
    const p = web(env().e)
    expect(await p.speech.ready()).toBe(false)
    expect(await p.speech.listen(100)).toEqual({ err: 'none' })
  })
  type R = NonNullable<Env['Rec']> extends new () => infer T ? T : never
  const rec = (run: (r: R) => void) =>
    class implements R {
      lang = ''
      maxAlternatives = 1
      onresult: R['onresult'] = null
      onerror: R['onerror'] = null
      onend: R['onend'] = null
      start() {
        run(this)
      }
      stop() {
        this.onend?.()
      }
    }
  it('returns what was heard, listening in Japanese', async () => {
    let lang = ''
    const R = rec((r) => {
      lang = r.lang
      r.onresult!({ results: [[{ transcript: 'みず' }, { transcript: '水' }]] })
      r.onend!()
    })
    expect(await web(env({ Rec: R }).e).speech.listen(100)).toEqual({ text: ['みず', '水'] })
    expect(lang).toBe('ja-JP')
  })
  it('tells a refused microphone apart from silence', async () => {
    const R = rec((r) => {
      r.onerror!({ error: 'not-allowed' })
      r.onend!()
    })
    expect(await web(env({ Rec: R }).e).speech.listen(100)).toEqual({ err: 'denied' })
  })
  it('keeps what arrives as the time runs out', async () => {
    const R = rec(() => {})
    R.prototype.stop = function () {
      setTimeout(() => {
        this.onresult!({ results: [[{ transcript: 'みず' }]] })
        this.onend!()
      }, 5)
    }
    expect(await web(env({ Rec: R }).e).speech.listen(10)).toEqual({ text: ['みず'] })
  })
  it('a late ending cannot free the next listener', async () => {
    const made: { onend: (() => void) | null }[] = []
    const R = rec((r) => void made.push(r))
    R.prototype.stop = () => {}
    const p = web(env({ Rec: R }).e)
    await p.speech.listen(5)
    void p.speech.listen(10_000)
    made[0]!.onend!()
    expect(await p.speech.listen(5)).toEqual({ err: 'busy' })
    made[1]!.onend!()
  })
  it('gives up after the time allowed', async () => {
    expect(await web(env({ Rec: rec(() => {}) }).e).speech.listen(10)).toEqual({ err: 'none' })
  })
})

describe('the tap effect', () => {
  it('plays when nothing else is sounding', () => {
    const p = web(env().e)
    void p.audio.play('fx/tap')
    expect(last().src).toBe('/a/fx/tap.mp3')
  })
  it('never cuts off a voice', async () => {
    const p = web(env().e)
    void p.audio.play('v0101')
    const voice = last()
    await p.audio.play('fx/tap')
    expect(last()).toBe(voice)
    expect(voice.paused).toBe(false)
    voice.onended!()
    await tick()
    void p.audio.play('fx/tap')
    expect(last().src).toBe('/a/fx/tap.mp3')
  })
  it('gives way to a voice that starts after it', () => {
    const p = web(env().e)
    void p.audio.play('fx/tap')
    const tap = last()
    void p.audio.play('v0101')
    expect(tap.paused).toBe(true)
    expect(last().paused).toBe(false)
  })
})

describe('voice speed and sound effects', () => {
  it('plays speech at the chosen speed, and slower still on Slow', () => {
    const p = web(env().e)
    p.audio.tune({ speed: 0.8, fx: true })
    void p.audio.play('v0101')
    expect(last().playbackRate).toBeCloseTo(0.8)
    void p.audio.play('v0101', { slow: true })
    expect(last().playbackRate).toBeCloseTo(0.6)
  })
  it('leaves effects at their own speed', () => {
    const p = web(env().e)
    p.audio.tune({ speed: 1.2, fx: true })
    void p.audio.play('fx/right')
    expect(last().playbackRate).toBe(1)
  })
  it('gives the chosen speed to the device voice', async () => {
    const { e, said } = env()
    const p = web(e)
    p.audio.tune({ speed: 1.2, fx: true })
    void p.audio.play('v0101', { text: 'ねこ' })
    last().onerror!()
    await tick()
    expect(said[0]!.rate).toBeCloseTo(1.2)
  })
  it('plays no effect when they are off, and lets the voice finish', async () => {
    const p = web(env().e)
    void p.audio.play('v0101')
    const voice = last()
    p.audio.tune({ speed: 1, fx: false })
    await p.audio.play('fx/right')
    expect(last()).toBe(voice)
    expect(voice.paused).toBe(false)
  })
})
