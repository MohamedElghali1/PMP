import { defineConfig } from '@playwright/test'

const local = process.env.CMTS_E2E_MODE === 'local'
const port = Number(process.env.CMTS_E2E_PORT ?? (local ? 5179 : 5178))
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'tests',
  testMatch: local ? 'phase2.spec.ts' : '*.spec.ts',
  outputDir: local ? 'test-results/local' : 'test-results/demo',
  fullyParallel: true,
  workers: 2,
  timeout: 75_000,
  use: {
    channel: 'msedge',
    baseURL,
    viewport: { width: 1440, height: 960 },
    timezoneId: 'Africa/Cairo',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: local ? 'npm start' : `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 45_000,
  },
})
