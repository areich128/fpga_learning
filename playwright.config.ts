import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:4173/fpga_learning/'
// CI downloads Chromium. Locally, use the installed Google Chrome.
const channel = process.env.CI ? undefined : 'chrome'

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 15_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: url, channel },
  projects: [
    { name: 'unit', testDir: 'tests/unit' },
    { name: 'desktop', testDir: 'tests/browser', use: devices['Desktop Chrome'] },
    { name: 'phone', testDir: 'tests/browser', use: devices['Pixel 7'] },
  ],
  // Tests run against the production build, served under the repository path.
  webServer: { command: 'npm run preview', url, reuseExistingServer: false },
})
