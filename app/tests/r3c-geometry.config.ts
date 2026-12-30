import { defineConfig } from '@playwright/test'

// Pure geometry checks: no server or production build required.
export default defineConfig({
  testDir: '.',
  testMatch: 'r3c-geometry.spec.ts',
  workers: 1,
  outputDir: '../node_modules/.tmp/r3c-geometry-results',
})
