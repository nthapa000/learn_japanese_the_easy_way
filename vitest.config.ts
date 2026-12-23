import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['{content,core,platform,app}/src/**/*.test.{ts,tsx}', 'tests/*.test.ts'],
  },
})
