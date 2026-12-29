import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: 'preview4-ui.spec.ts',
  outputDir: './test-results/preview4',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:4176',
    headless: true,
    viewport: { width: 1440, height: 1000 },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4176 --strictPort',
    port: 4176,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
