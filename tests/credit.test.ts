import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

const sh = resolve('tools/credit.sh')
const repo = mkdtempSync(join(tmpdir(), 'credit-'))
const git = (...a: string[]) =>
  execFileSync('git', ['-C', repo, '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a])
const add = (msg: string, mail = 'owner@example.com') =>
  git('-c', 'user.name=Owner', '-c', `user.email=${mail}`, 'commit', '-q', '--allow-empty', '-m', msg)
const scan = (range: string) => spawnSync('sh', [sh, range], { cwd: repo }).status

it('passes clean commits and refuses AI credit lines', () => {
  git('init', '-q')
  add('first')
  add('feat: a normal change')
  expect(scan('HEAD~1..HEAD')).toBe(0)
  add('feat: b\n\nCo-Authored-By: Claude <noreply@anthropic.com>')
  expect(scan('HEAD~1..HEAD')).toBe(1)
  add('feat: c', 'noreply@anthropic.com')
  expect(scan('HEAD~1..HEAD')).toBe(1)
  // the older bad commit is still found in a longer range
  add('feat: d')
  expect(scan('HEAD~3..HEAD')).toBe(1)
})
