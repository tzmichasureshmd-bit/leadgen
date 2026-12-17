// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],
  use: {
    baseURL: 'http://localhost:3001',
    trace: 'off',
    screenshot: 'only-on-failure',
    video: 'off',
    headless: true,
    actionTimeout: 15000,
    navigationTimeout: 30000,
    channel: 'chrome',
  },
  projects: [
    {
      name: 'chrome',
      use: {
        channel: 'chrome',
        headless: true,
      },
    },
  ],
});
