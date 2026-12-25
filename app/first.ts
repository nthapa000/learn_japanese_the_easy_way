// the first load: what each screen needs is asked for at once, and kept under the limit (plan.md 15)
import { gzipSync } from 'node:zlib'
import type { Plugin, Rollup } from 'vite'

const LIMIT = 200_000
// the first part of the address, and the screen it opens
const SCREENS: Record<string, string> = {
  // the home screen is in the entry file, with no file of its own
  '': '',
  start: 'Start',
  lesson: 'Lesson',
  review: 'Review',
  scenes: 'Scenes',
  scene: 'Scene',
  look: 'Look',
  search: 'Search',
  forge: 'Forge',
  switchyard: 'Switchyard',
  konbini: 'Konbini',
  me: 'Me',
  settings: 'Settings',
  doubts: 'Doubts',
  exam: 'Exam',
  about: 'About',
  parts: 'Parts',
}
// loaded with its screen when it is needed, so it counts towards that screen's limit
const ALSO: Record<string, string> = { lesson: '/lesson/Write.tsx' }
// these read the list of course files before they show anything
const COURSE = [
  '',
  'lesson',
  'review',
  'scenes',
  'scene',
  'look',
  'search',
  'forge',
  'switchyard',
  'konbini',
  'doubts',
  'me',
]

export function firstLoad(): Plugin {
  return {
    name: 'first-load',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const all = Object.values(bundle!)
        const chunks = all.filter((c): c is Rollup.OutputChunk => c.type === 'chunk')
        // a file and all it cannot run without
        const need = (file: string, got = new Set<string>()) => {
          if (got.has(file)) return got
          got.add(file)
          for (const f of chunks.find((c) => c.fileName === file)!.imports) need(f, got)
          return got
        }
        const base = need(chunks.find((c) => c.isEntry)!.fileName)
        const css = all.filter((f) => f.fileName.endsWith('.css'))
        const size = (s: string | Uint8Array) => gzipSync(s).length
        const list: Record<string, string[]> = {}
        for (const [path, name] of Object.entries(SCREENS)) {
          const own = name ? chunks.find((c) => c.facadeModuleId?.endsWith(`/routes/${name}.tsx`)) : undefined
          if (name && !own) throw new Error(`no screen called ${name}`)
          const files = own ? [...need(own.fileName)] : []
          const late = ALSO[path] && chunks.find((c) => c.facadeModuleId?.endsWith(ALSO[path]!))
          if (ALSO[path] && !late) throw new Error(`no file called ${ALSO[path]}`)
          const counted = [...base, ...files, ...(late ? need(late.fileName) : [])]
          const code = [...new Set(counted)].map((f) => chunks.find((c) => c.fileName === f)!.code)
          const n = [...code, ...css.map((f) => (f as Rollup.OutputAsset).source)].reduce((a, s) => a + size(s), 0)
          console.log(`first load /${path}: ${(n / 1000).toFixed(1)} KB of code`)
          if (n > LIMIT) throw new Error(`first load of /${path} is over ${LIMIT / 1000} KB`)
          list[path] = files.filter((f) => !base.has(f)).map((f) => `/${f}`)
        }
        // a newcomer on the home address is sent on to /start, so those files are wanted too
        const script = `{
  const list = ${JSON.stringify(list)}
  const at = location.pathname.split('/')[1]
  let want = Object.hasOwn(list, at) ? list[at] : []
  try {
    if (!at && localStorage.getItem('started') !== '1') want = want.concat(list.start)
  } catch {}
  if (${JSON.stringify(COURSE)}.includes(at)) want = want.concat('/c/index.json')
  for (const href of want) {
    const l = document.createElement('link')
    if (href.endsWith('.js')) l.rel = 'modulepreload'
    else Object.assign(l, { rel: 'preload', as: 'fetch', crossOrigin: 'anonymous' })
    l.href = href
    document.head.append(l)
  }
}`
        // before the stylesheets, or the script would wait for them
        if (!html.includes('<!-- first -->')) throw new Error('index.html has no place for the first-load script')
        return html.replace('<!-- first -->', () => `<script>${script}</script>`)
      },
    },
  }
}
