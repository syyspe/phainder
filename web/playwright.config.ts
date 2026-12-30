import { defineConfig, devices } from '@playwright/test'

const url = 'http://localhost:5183/phainder/'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // The html reporter waits for Ctrl+C after a failure, which hangs unattended runs.
  reporter: 'list',
  use: {
    baseURL: url,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 5183 --strictPort',
    url,
    // A reused server could belong to another checkout, so a taken port must fail.
    reuseExistingServer: false,
  },
})
