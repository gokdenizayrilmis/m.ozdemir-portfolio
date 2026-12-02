import { defineConfig, devices } from '@playwright/test';

/**
 * Regression suite for the public site (TR/EN/AR) and the admin panel.
 *
 * Prerequisites for a local run:
 *   1. Backend API on http://localhost:5145 (public tests read real content)
 *   2. `npx playwright install webkit` once (Chromium tests use installed Chrome
 *      locally; set PW_CHROMIUM_BUNDLED=1 or run in CI to use bundled Chromium)
 *
 * Safety: lead clicks are stubbed in the browser and admin tests run against a
 * fully mocked API, so a test run never writes to the database.
 */
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000';
const useBundledChromium = !!process.env.CI || !!process.env.PW_CHROMIUM_BUNDLED;

export default defineConfig({
  testDir: './tests',
  testMatch: ['e2e/**/*.spec.ts', 'admin/**/*.spec.ts'],
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // `next dev` compiles routes on demand; keep parallelism modest.
  workers: process.env.CI ? 2 : 3,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Never follow WhatsApp / external links during tests.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'desktop-chrome',
      testIgnore: ['e2e/mobile/**'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        ...(useBundledChromium ? {} : { channel: 'chrome' }),
      },
    },
    {
      name: 'mobile-webkit',
      testMatch: ['e2e/mobile/**/*.spec.ts'],
      use: { ...devices['iPhone 15'] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: BASE_URL,
        reuseExistingServer: true,
        timeout: 180_000,
        // A server started by Playwright never loads GA/GTM. A reused server may,
        // which is why tests/support/test.ts also blocks analytics requests.
        env: { NEXT_PUBLIC_DISABLE_ANALYTICS: 'true' },
      },
});
