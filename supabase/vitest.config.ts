import { defineConfig } from 'vitest/config'

// apart from `pnpm test`: these need a running Postgres
export default defineConfig({ test: { include: ['supabase/tests/*.test.ts'] } })
