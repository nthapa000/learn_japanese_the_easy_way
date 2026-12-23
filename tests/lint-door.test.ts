import { ESLint } from 'eslint'
import { expect, it } from 'vitest'

const lint = new ESLint()
const run = async (code: string, file: string) =>
  (await lint.lintText(code, { filePath: file }))[0]!.messages.map((m) => m.ruleId)

it('refuses speech and sound outside platform', async () => {
  expect(await run('export const a = new Audio()\n', 'app/src/x.ts')).toContain('no-restricted-globals')
  expect(await run('export const a = window.speechSynthesis\n', 'app/src/x.ts')).toContain('no-restricted-properties')
  expect(await run("export * from '@capacitor/core'\n", 'app/src/x.ts')).toContain('no-restricted-imports')
})

it('allows them inside platform', async () => {
  expect(await run('export const a = new Audio()\n', 'platform/src/x.ts')).toEqual([])
})

it('keeps React out of core', async () => {
  expect(await run("export * from 'react'\n", 'core/src/x.ts')).toContain('no-restricted-imports')
})
