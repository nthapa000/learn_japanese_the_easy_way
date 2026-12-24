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
    fetch: vi.fn(async (u: string) => ({ ok: !u.includes('missing') })),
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
  it('gives up after the time allowed', async () => {
    expect(await web(env({ Rec: rec(() => {}) }).e).speech.listen(10)).toEqual({ err: 'none' })
  })
})
