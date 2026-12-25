// public pages: plain files with no script, so they read without the app and a search preview sees the words
import type { Talk } from '@n5/content'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import type { Plugin } from 'vite'
import { bits, groups } from '../core/src/ja.ts'

const LIMIT = 200_000
const NAME = 'Learn Japanese the easy way'

interface Kana {
  char: string
  romaji: string
  script: 'hiragana' | 'katakana'
  kind: string
}
interface Source {
  title: string
  by: string
  url: string
  used_for: string
}

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8')
const json = <T>(f: string) => JSON.parse(read(f)) as T
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
// addresses in a line become links. A closing bracket or full stop is not part of one
const linked = (s: string) =>
  esc(s).replace(/https?:\/\/[^\s()]+[^\s().,]/g, (u) => `<a class="underline" href="${u}">${u}</a>`)
const a = (href: string, text: string, cls = 'underline') => `<a class="${cls}" href="${href}">${text}</a>`
const p = (s: string) => `<p>${s}</p>`
const card = (head: string, body: string) =>
  `<section class="card flex flex-col gap-3"><h2>${head}</h2>${body}</section>`
const list = (items: string[]) =>
  `<ul class="flex list-disc flex-col gap-3 pl-5">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`

// the lines to show are kept with the licences, so the page cannot fall behind them
function bullets(file: string, head: string) {
  const part = read(file).split(head)[1]?.split('\n## ')[0]
  const out = part?.split('\n').filter((l) => l.startsWith('- '))
  if (!out?.length) throw new Error(`no credit lines in ${file}`)
  return out.map((l) => linked(l.slice(2)))
}

function welcome() {
  return [
    `<img src="/mascot/hello.svg" alt="" width="160" height="160" class="mx-auto h-40 w-40" />`,
    p('Short N5 lessons, real conversations and reviews that come back at the right time.'),
    a('/', 'Start learning', 'btn btn-main'),
    card(
      'What is inside',
      list([
        `Kana first, with a ${a('/kana', 'chart of all the kana')}.`,
        `Conversations you take part in. ${a('/sample', 'Read one')}.`,
        'Reviews of what you are about to forget.',
        'No account. It works offline once it has loaded, and your progress stays on your device.',
      ]),
    ),
  ].join('')
}

// each line here must match what the code does. Change it with the code
function privacy() {
  return [
    p('This is what the app does with information today.'),
    card(
      'Kept on your device',
      p('Your progress (answers, results, doubts and study choices) and your settings are saved in this browser.') +
        p('The app also saves its own files and sounds here, so it can work offline.') +
        p(`The app has no accounts. ${a('/delete-account', 'How to delete what is saved')}.`),
    ),
    card(
      'What is sent',
      p('The app does not upload your progress or your answers. It has no ads, analytics, tracking or crash reports.') +
        p(
          'It loads its pages, text, fonts and sounds from the website it is on. As with any website, the server receives those requests, with details such as your network address.',
        ) +
        p(
          'What you type in the search box becomes part of the page address. It can stay in your browser history, and reach the server if that page is loaded from it again.',
        ),
    ),
    card(
      'Microphone',
      p(
        'Some screens have a button for speaking. If you press it, your browser turns the sound into text, and may send the sound to its own speech service to do so.',
      ) + p('The app compares the text with the expected line. It does not record or save your voice or that text.'),
    ),
  ].join('')
}

function remove() {
  return [
    p('There are no accounts yet, so there is no account to delete and the app keeps nothing about you on a server.'),
    card(
      'Delete what is saved on your device',
      `<ol class="flex list-decimal flex-col gap-3 pl-5"><li>Open your browser's settings.</li><li>Find the data saved by websites. It is often called site data or storage.</li><li>Delete the data for this site.</li></ol>` +
        p('This removes your progress and settings for good. The app has no copy, so it cannot bring them back.') +
        p('If you installed the app, removing its icon may not remove this data.'),
    ),
  ].join('')
}

function credits() {
  return [
    card(
      'Course, sound and drawings',
      list([
        ...bullets('../content/pack/CREDITS.md', '## Text for your About screen'),
        ...bullets('../CREDITS.md', 'Text for the About screen:'),
        'Hindi voice made with Sarvam AI (bulbul).',
      ]),
    ),
    card(
      'Shared data',
      p(
        `The word, verb form and kanji data are treated as ${a('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')} material. The stroke files are ${a('https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0')}.`,
      ),
    ),
    card(
      'Fonts',
      p('Baloo 2, Klee One, Noto Sans JP and Noto Sans Devanagari, under the SIL Open Font License 1.1.') +
        list(
          [
            ['Baloo2', 'Baloo 2'],
            ['KleeOne', 'Klee One'],
            ['NotoSansJP', 'Noto Sans JP'],
            ['NotoSansDevanagari', 'Noto Sans Devanagari'],
          ].map(([f, n]) => a(`/fonts/OFL-${f}.txt`, `${n} licence`)),
        ),
    ),
    p(a('/sources', 'What the Japanese was checked against')),
  ].join('')
}

function sources() {
  const all = json<{ sources: Source[] }>('../content/pack/json/references.json').sources
  return [
    p(
      'The sentences and conversations were written for this course, then checked against these sources. Nothing was copied out of a book, course or corpus.',
    ),
    list(all.map((s) => `${a(esc(s.url), esc(s.title))}<br />${esc(s.by)}<br />${esc(s.used_for)}`)),
  ].join('')
}

// five columns in the order a, i, u, e, o. A sound that does not move right starts a new row
function chart(kana: Kana[]) {
  const rows: (Kana | null)[][] = []
  let last = 5
  for (const k of kana) {
    const col = Math.max(0, 'aiueo'.indexOf(k.romaji.at(-1)!))
    if (col <= last) rows.push(Array<Kana | null>(5).fill(null))
    rows.at(-1)![col] = k
    last = col
  }
  const cell = (k: Kana | null) =>
    k
      ? `<td class="rounded-xl bg-card py-1"><span lang="ja" class="block text-[min(1.5rem,7vw)]">${k.char}</span> <span class="block text-sm text-mute">${k.romaji}</span></td>`
      : '<td></td>'
  return `<table class="w-full table-fixed border-separate border-spacing-1 text-center"><tbody>${rows
    .map((r) => `<tr>${r.map(cell).join('')}</tr>`)
    .join('')}</tbody></table>`
}

function kanaPage() {
  const all = json<Kana[]>('../content/pack/json/kana.json')
  const KINDS = [
    ['basic', ''],
    ['dakuten', ' with two dots'],
    ['handakuten', ' with a circle'],
    ['digraph', ' in pairs'],
  ] as const
  return (['hiragana', 'katakana'] as const)
    .flatMap((s) =>
      KINDS.map(([kind, more]) => {
        const name = s === 'hiragana' ? 'Hiragana' : 'Katakana'
        return `<h2>${name}${more}</h2>${chart(all.filter((k) => k.script === s && k.kind === kind))}`
      }),
    )
    .join('')
}

// the same text the app plays, from the built course
function sample() {
  const ix = json<{ files: Record<string, string> }>('./public/c/index.json')
  const t = json<Talk>(`./public/c/${ix.files['c_s01']}`)
  const ja = (m: string) =>
    groups(m)
      .map(
        (g) =>
          `<span class="inline-block">${bits(g)
            .map((b) => (b.r ? `<ruby>${b.t}<rp>(</rp><rt>${b.r}</rt><rp>)</rp></ruby>` : esc(b.t)))
            .join('')}</span>`,
      )
      .join(' ')
  const who = (n: string) => t.roles.find((r) => r.ja === n)!.en
  return [
    p(`${esc(t.title)}. ${esc(t.place)}. One conversation from the course.`),
    ...t.lines.map(
      (l) =>
        `<section class="card"><p class="font-head font-semibold">${esc(who(l.who))}</p><p lang="ja" class="text-2xl">${ja(l.m)}</p><p class="text-mute">${esc(l.en)}</p></section>`,
    ),
    a('/', 'Practise it in the app', 'btn btn-main'),
  ].join('')
}

// address, heading, preview text, body
const PAGES: [string, string, string, () => string][] = [
  [
    'welcome',
    NAME,
    'Short N5 Japanese lessons, real conversations and reviews, in your browser. No account needed.',
    welcome,
  ],
  ['privacy', 'Privacy', 'What the app saves on your device, what it sends and how the microphone is used.', privacy],
  [
    'credits',
    'Credits',
    'The dictionaries, stroke data, voices and fonts this Japanese course uses, and their licences.',
    credits,
  ],
  [
    'sources',
    'Sources',
    'The dictionaries, textbooks and sentence collections the Japanese was checked against.',
    sources,
  ],
  [
    'delete-account',
    'Delete your data',
    'How to delete the progress and settings the app has saved on your device.',
    remove,
  ],
  ['kana', 'Kana chart', 'All the hiragana and katakana on one page, each with its sound in Latin letters.', kanaPage],
  [
    'sample',
    'Sample scene',
    'A first day at work in Japanese, with readings above the kanji and English under each line.',
    sample,
  ],
]
const FOOT: [string, string][] = [
  ['/', 'Open the app'],
  ['/welcome', 'About'],
  ['/privacy', 'Privacy'],
  ['/delete-account', 'Delete your data'],
  ['/credits', 'Credits'],
  ['/sources', 'Sources'],
]

function page(url: string, head: string, about: string, body: string, css: string[]) {
  const title = esc(head === NAME ? NAME : `${head} | ${NAME}`)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${title}</title>
<meta name="description" content="${esc(about)}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${esc(about)}" />
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml" />
<link rel="stylesheet" href="/fonts/fonts.css" />
${css.map((f) => `<link rel="stylesheet" href="/${f}" />`).join('\n')}
</head>
<body>
<main class="page [overflow-wrap:anywhere]">
<h1>${esc(head)}</h1>
${body}
<nav aria-label="Pages" class="flex flex-wrap justify-center gap-x-4">${FOOT.filter(([h]) => h !== `/${url}`)
    .map(([h, t]) => a(h, t, 'btn-bare'))
    .join('')}</nav>
</main>
</body>
</html>
`
}

export function publicPages(): Plugin {
  return {
    name: 'public-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const styles = Object.values(bundle).filter((f) => f.fileName.endsWith('.css'))
      const size = (s: string | Uint8Array) => gzipSync(s).length
      const css = styles.reduce((n, f) => n + (f.type === 'asset' ? size(f.source) : 0), 0)
      for (const [url, head, about, body] of PAGES) {
        const source = page(
          url,
          head,
          about,
          body(),
          styles.map((f) => f.fileName),
        )
        const n = css + size(source)
        console.log(`page /${url}: ${(n / 1000).toFixed(1)} KB`)
        if (n > LIMIT) this.error(`page /${url} is over ${LIMIT / 1000} KB`)
        this.emitFile({ type: 'asset', fileName: `${url}.html`, source })
      }
    },
  }
}
