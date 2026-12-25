import { expect, test, type Page } from '@playwright/test'
import { createHash } from 'node:crypto'

test.use({ serviceWorkers: 'allow' })

// every time the browser refused something, and every complaint about a header
async function watch(page: Page) {
  const bad: string[] = []
  page.on('console', (m) => {
    if (/Content Security Policy|Permissions.Policy|Unrecognized feature/i.test(m.text())) bad.push(m.text())
  })
  await page.exposeFunction('refused', (s: string) => bad.push(s))
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      void (window as unknown as { refused(s: string): void }).refused(`${e.violatedDirective} ${e.blockedURI}`)
    })
  })
  return bad
}

test('every file comes with the safety headers', async ({ page }) => {
  for (const at of ['/', '/lesson/u01l01', '/c/index.json', '/sw.js']) {
    const h = (await page.request.get(at)).headers()
    expect(h['content-security-policy'], at).toContain("default-src 'self'")
    expect(h['permissions-policy'], at).toContain('microphone=(self)')
    expect(h['x-content-type-options'], at).toBe('nosniff')
  }
})

test('the app runs under its own rules: screens, sound, scene and offline', async ({ page }) => {
  const bad = await watch(page)
  const screens = ['/', '/start', '/lesson/u01l01', '/review', '/scenes', '/scene/c_d02', '/look/word/v0001']
  const more = ['/search', '/forge', '/switchyard', '/konbini', '/me', '/settings', '/doubts', '/exam/x0', '/about']
  for (const at of [...screens, ...more, '/parts']) {
    await page.goto(at)
    await expect(page.locator('#root > *').first(), at).toBeVisible()
    await page.waitForLoadState('networkidle')
  }
  // the plain pages live under the same rules
  for (const at of ['/welcome', '/privacy', '/credits', '/sources', '/delete-account', '/kana', '/sample']) {
    await page.goto(at)
    await expect(page.locator('h1'), at).toBeVisible()
    await page.waitForLoadState('networkidle')
  }
  // the service worker installed under the same rules, and sound held in memory may be played
  await page.goto('/')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  const played = await page.evaluate(async () => {
    const b = await (await fetch('/a/fx/tap.mp3')).blob()
    const a = document.createElement('audio')
    a.src = URL.createObjectURL(b)
    return new Promise((done) => {
      a.onloadedmetadata = () => done(true)
      a.onerror = () => done(false)
    })
  })
  expect(played).toBe(true)
  expect(bad).toEqual([])
})

// else a release that only changes a rule never reaches a browser that has the app
test('the saved pages are marked with the headers they were saved with', async ({ request }) => {
  const rules = await (await request.get('/_headers')).text()
  const mark = createHash('sha256').update(rules).digest('hex').slice(0, 8)
  const sw = await (await request.get('/sw.js')).text()
  const pages = [...sw.matchAll(/url:"[^"]+\.html",revision:"([^"]+)"/g)].map((m) => m[1])
  expect(pages.length).toBeGreaterThan(1)
  for (const r of pages) expect(r).toContain(mark)
})

test('a script that is not ours does not run', async ({ page }) => {
  let asked = false
  await page.route('https://outside.example/**', (r) => {
    asked = true
    return r.fulfill({ contentType: 'text/javascript', body: 'window.ran = 1' })
  })
  await page.goto('/')
  const got = await page.evaluate(async () => {
    const seen: string[] = []
    document.addEventListener('securitypolicyviolation', (e) => seen.push(e.violatedDirective))
    const out = document.createElement('script')
    out.src = 'https://outside.example/a.js'
    const own = document.createElement('script')
    own.textContent = 'window.ran = 2'
    document.head.append(out, own)
    await new Promise((done) => setTimeout(done, 500))
    return { ran: (window as { ran?: number }).ran ?? null, seen: seen.length }
  })
  expect(got).toEqual({ ran: null, seen: 2 })
  expect(asked).toBe(false)
})

// the two scripts written into the page: a chosen theme is set before the first paint
test('the scripts written into the page still run', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('prefs', JSON.stringify({ theme: 'dark' })))
  // without the app, only the page's own scripts can have done these
  await page.route('**/assets/*.js', (r) => r.abort())
  await page.goto('/lesson/u01l01')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('link[rel="preload"][href="/c/index.json"]')).toBeAttached()
})
