import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  testMatch: /p\d.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1, // orden RBT estricto: P1 → P2 → P3
  retries: 0,
  timeout: 90_000,
  reporter: [['list'], ['json', { outputFile: '../../resultados_qa/evidencias/_playwright-report.json' }]],
  use: {
    baseURL: process.env.QA_BASE_URL ?? 'http://localhost:3000',
    ...devices['Desktop Chrome'],
    locale: 'es-ES',
    trace: 'off',
  },
  outputDir: './.test-output',
})
