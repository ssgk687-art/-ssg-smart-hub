const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30000,
  expect: { timeout: 7000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  // One shared suite runs against every configured browser/device profile.
  // These are emulated browser profiles, not a claim of physical-device certification.
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'chromium-android-pixel',
      use: { ...devices['Pixel 7'] }
    },
    {
      name: 'chromium-tablet-ipad',
      use: { ...devices['iPad (gen 7)'] }
    },
    {
      name: 'firefox-desktop',
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'firefox-mobile-viewport',
      use: {
        browserName: 'firefox',
        viewport: { width: 393, height: 852 },
        deviceScaleFactor: 2,
        isMobile: false,
        hasTouch: true
      }
    },
    {
      name: 'webkit-desktop',
      use: { ...devices['Desktop Safari'] }
    },
    {
      name: 'webkit-iphone',
      use: { ...devices['iPhone 13'] }
    },
    {
      name: 'webkit-ipad',
      use: { ...devices['iPad (gen 7)'] }
    }
  ],
  webServer: {
    command: 'npx http-server . -p 4173 -a 127.0.0.1 -c-1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 15000
  }
});
