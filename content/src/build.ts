import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { load, make } from './make.ts'

// writes the course into the app: text in /c, sound in /a. Both are ignored by git
const root = resolve(import.meta.dirname, '..')
const pub = resolve(root, '../app/public')
const { index, files } = make(load(root))
rmSync(join(pub, 'c'), { recursive: true, force: true })
mkdirSync(join(pub, 'c'), { recursive: true })
for (const f of Object.keys(files)) writeFileSync(join(pub, 'c', f), files[f]!)
writeFileSync(join(pub, 'c', 'index.json'), JSON.stringify(index))
for (const d of ['ja', 'hi', 'fx']) {
  const from = join(root, 'audio', d)
  if (existsSync(from)) cpSync(from, join(pub, 'a', d), { recursive: true })
}
console.log(`content ${index.v}: ${Object.keys(files).length} files, Hindi ${index.hindi ? 'yes' : 'not yet'}`)
