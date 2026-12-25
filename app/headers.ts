// what the host must send with every file (W-35). Written at build time, as the inline scripts change with the files
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// the longest line Cloudflare reads in _headers
const MAX = 2000
// asked for by nothing here, so no page or frame gets them. The microphone is for speaking practice
const OFF = ['camera', 'geolocation', 'payment', 'usb', 'serial', 'midi', 'display-capture']

function hashes(html: string) {
  const got: string[] = []
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const src = /\ssrc="([^"]*)"/.exec(attrs!)?.[1]
    if (src === undefined) {
      // the browser reads CR LF as LF before it hashes
      const code = body!.replace(/\r\n?/g, '\n')
      got.push(`'sha256-${createHash('sha256').update(code).digest('base64')}'`)
    } else if (!/^\/(?!\/)/.test(src)) throw new Error(`outside script in the page: ${src}`)
  }
  return got
}

// the _headers file for this page
export function rules(html: string) {
  const csp = [
    "default-src 'self'",
    ['script-src', "'self'", ...hashes(html)].join(' '),
    // sound that was fetched is played from memory
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
  const all = {
    'Content-Security-Policy': csp.join('; '),
    'Permissions-Policy': ['microphone=(self)', ...OFF.map((f) => `${f}=()`)].join(', '),
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'Strict-Transport-Security': 'max-age=31536000',
  }
  const lines = ['/*', ...Object.entries(all).map(([k, v]) => `  ${k}: ${v}`)]
  if (lines.some((l) => l.length > MAX)) throw new Error('a line of _headers is too long for the host')
  return lines.join('\n') + '\n'
}

export const parse = (text: string): Record<string, string> =>
  Object.fromEntries(
    text
      .split('\n')
      .filter((l) => l.startsWith('  '))
      .map((l) => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]),
  )

// says which commit a host is serving, to check that going back worked
function commit() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return 'unknown'
  }
}

// a saved page keeps the headers it came with, so a change to them must count as a change to the page
export const marked =
  (dir: string) =>
  <T extends { url: string; revision: string | null }>(files: T[]) => {
    const mark = createHash('sha256')
      .update(readFileSync(`${dir}/_headers`))
      .digest('hex')
      .slice(0, 8)
    const manifest = files.map((f) => (f.url.endsWith('.html') ? { ...f, revision: `${f.revision}-${mark}` } : f))
    return { manifest, warnings: [] }
  }

export function safety(): Plugin {
  let out = ''
  return {
    name: 'safety-headers',
    configResolved: (c) => void (out = resolve(c.root, c.build.outDir)),
    // the page on disk is the one that is served
    writeBundle() {
      writeFileSync(`${out}/_headers`, rules(readFileSync(`${out}/index.html`, 'utf8')))
      writeFileSync(`${out}/version.txt`, `${commit()}\n`)
    },
    // the local server sends the same headers, so the browser tests run under them
    configurePreviewServer(server) {
      const all = Object.entries(parse(readFileSync(`${out}/_headers`, 'utf8')))
      server.middlewares.use((_, res, next) => {
        for (const [k, v] of all) res.setHeader(k, v)
        next()
      })
    },
  }
}
