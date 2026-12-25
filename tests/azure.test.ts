import { describe, expect, it } from 'vitest'
import { azure } from '../app/headers.ts'

const got = azure('/*\n  X-Content-Type-Options: nosniff\n', ['index.html', 'welcome.html', 'sw.js'])

describe('the Azure host file', () => {
  it('sends the same headers as the other hosts', () => {
    expect(got.globalHeaders).toEqual({ 'X-Content-Type-Options': 'nosniff' })
  })
  it('serves each page without .html', () => {
    expect(got.routes).toEqual([{ route: '/welcome', rewrite: '/welcome.html' }])
  })
  it('opens the app for its screens, and not for a missing file', () => {
    expect(got.navigationFallback.rewrite).toBe('/index.html')
    for (const d of ['a', 'assets', 'c', 'fonts']) expect(got.navigationFallback.exclude).toContain(`/${d}/*`)
  })
})
