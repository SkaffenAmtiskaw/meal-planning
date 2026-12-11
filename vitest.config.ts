import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@/env', replacement: new URL('./test/mocks/env.ts', import.meta.url).pathname },
      { find: '@', replacement: resolve(__dirname, './src') },
      { find: '#calendar', replacement: resolve(__dirname, './src/app/[planner]/calendar') },
      { find: '#test', replacement: resolve(__dirname, './test/index.ts') },
    ],
  },
  test: {
    alias: {
        'server-only': new URL('./test/mocks/server-only.ts', import.meta.url).pathname,
        '#mocks': new URL('./test/mocks', import.meta.url).pathname,
        '#builders': new URL('./test/builders', import.meta.url).pathname,
    },
    include: ['**/*.test.{ts,tsx}'],
    // .claude/** holds worktrees, each with its own copy of the tests
    exclude: [...configDefaults.exclude, 'e2e/**', '.claude/**'],
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      // Excluded files are either test files or files that should NEVER have logic - any logic should be
      // pulled into separate testable modules.
      exclude: [
          // Mantine theme config. Only the folder's own files: '*' alone also drops its subfolders, which hold its logic
          'src/_theme/*.{ts,tsx}',
          // better-auth config
          'src/_auth/auth.ts',
          // env variable definitions
          'src/env.ts',
          // next.js instrumentation script
          'src/instrumentation.ts',
          // better-auth route handler
          'src/app/api/auth/\\[...all\\]/route.ts',
          // constants files - should NEVER contain code
          'src/**/_constants.ts',
          // build config PostCSS reads, such as container conditions: no app code
          'src/**/*.cjs',
          // barrel/index files - re-export only, should NEVER contain logic
          'src/**/index.{ts,tsx}',
          // type declaration files - no runtime code
          'src/**/*.d.ts',
          // type definition files - no runtime code
          'src/**/*.types.ts',
          // test files
          'src/**/*.test.{ts,tsx}',
          // test utilities
          'test/**',
          // SVG icons are purely presentational, no logic to test
          'src/**/*SVG.tsx'
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
})
