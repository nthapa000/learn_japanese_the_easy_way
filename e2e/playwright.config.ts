import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './src',
  timeout: 60_000,
  // stop by ourselves before the job is cut off, so the traces are still uploaded
  globalTimeout: process.env.CI ? 11 * 60_000 : 0,
  fullyParallel: true,
  // GitHub's small machine would run one test at a time. Most of a test is waiting
  ...(process.env.CI && { workers: 2 }),
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 360, height: 760 },
    // most tests are of somebody who has been here before. start.spec is the newcomer
    storageState: {
      cookies: [],
      origins: [{ origin: 'http://localhost:4173', localStorage: [{ name: 'started', value: '1' }] }],
    },
    // entrance animations only make each touch wait
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
    // the offline tests turn this on; elsewhere it would answer before a test's own routes
    serviceWorkers: 'block',
    // a machine that already has Chromium can point at it
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
  },
  webServer: {
    command: 'pnpm --filter @n5/app preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    cwd: '..',
  },
})
