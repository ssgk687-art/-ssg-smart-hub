const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests', timeout: 30000, expect: { timeout: 7000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'] },
      testIgnore: ['**/desktop-last-smoke.spec.js']
    },
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: ['**/desktop-last-smoke.spec.js']
    }
  ],
  webServer: { command: 'npx http-server . -p 4173 -a 127.0.0.1 -c-1', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI, timeout: 15000 }
});
