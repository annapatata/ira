import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // RLS tests hit the real Supabase project; keep them sequential.
    fileParallelism: false,
    testTimeout: 20000,
  },
})
