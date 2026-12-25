import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { parse, rules } from '../app/headers.ts'

const page = (body: string) => `<!doctype html><head>${body}</head>`
const sent = (html: string) => parse(rules(html))
const csp = (html: string) => {
  const line = sent(html)['Content-Security-Policy']!
  return new Map(
    line.split('; ').map((d) => {
      const [k, ...v] = d.split(' ')
      return [k!, v.join(' ')]
    }),
  )
}
const hash = (s: string) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`

describe('safety headers', () => {
  it('lets only our own files run, and the inline scripts that are in the page', () => {
    const html = page('<script>one()</script><script type="module" src="/a.js"></script><script>\ntwo()\n</script>')
    expect(csp(html).get('script-src')).toBe(`'self' ${hash('one()')} ${hash('\ntwo()\n')}`)
  })

  // the browser reads CR LF as LF before it hashes
  it('hashes a script as the browser reads it', () => {
    expect(csp(page('<script>a()\r\nb()</script>')).get('script-src')).toBe(`'self' ${hash('a()\nb()')}`)
  })

  it('refuses a build whose page asks for an outside script', () => {
    for (const src of ['https://x.example/a.js', '//x.example/a.js', 'http://x.example/a.js'])
      expect(() => rules(page(`<script src="${src}"></script>`))).toThrow('outside script')
  })

  it('has no loose source anywhere', () => {
    expect(sent(page(''))['Content-Security-Policy']).not.toMatch(/unsafe|\*|http/)
  })

  it('closes what the app does not use', () => {
    const c = csp(page(''))
    expect(c.get('default-src')).toBe("'self'")
    expect(c.get('object-src')).toBe("'none'")
    expect(c.get('frame-ancestors')).toBe("'none'")
    expect(c.get('base-uri')).toBe("'none'")
    // sound is played from memory
    expect(c.get('media-src')).toBe("'self' blob:")
  })

  it('asks for the microphone and no other permission', () => {
    const all = sent(page(''))['Permissions-Policy']!.split(', ')
    expect(all).toContain('microphone=(self)')
    expect(all.filter((p) => !p.endsWith('=()'))).toEqual(['microphone=(self)'])
    for (const no of ['camera', 'geolocation', 'payment', 'usb']) expect(all).toContain(`${no}=()`)
  })

  it('keeps each line inside the host limit', () => {
    for (const line of rules(page('<script>x</script>')).split('\n')) expect(line.length).toBeLessThanOrEqual(2000)
  })

  it('stops the build when a line would be too long for the host', () => {
    const many = Array.from({ length: 40 }, (_, i) => `<script>${i}</script>`).join('')
    expect(() => rules(page(many))).toThrow('too long')
  })
})
