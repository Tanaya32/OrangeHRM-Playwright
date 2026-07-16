// @ts-check
import { defineConfig, devices } from '@playwright/test';
import path from 'path';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/** Authenticated session produced by the `setup` project and reused everywhere. */
const STORAGE_STATE = path.join(__dirname, 'playwright', '.auth', 'user.json');

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* Log in once via storageState, so tests no longer share a live login flow
     and are safe to run concurrently. */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* The OrangeHRM demo is a public, rate-limited shared instance that hiccups
     under concurrent load (esp. firefox/webkit), so retry transient failures
     both locally and on CI. */
  retries: 2,
  /* The public demo is slow under concurrency; give tests and assertions room
     so genuine passes are not cut off by the default 30s / 5s limits. */
  timeout: 60 * 1000,
  expect: { timeout: 10 * 1000 },
  /* Let Playwright pick a sensible worker count; cap CI to keep the shared demo happy. */
  workers: process.env.CI ? 2 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'https://opensource-demo.orangehrmlive.com/',
    /* Headed locally for debugging; headless on CI (no display available). */
    headless: !!process.env.CI,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    /* Authenticates once and writes the shared storageState file. */
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
    },

    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: STORAGE_STATE,
      },
      dependencies: ['setup'],
    },

    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        storageState: STORAGE_STATE,
        launchOptions: {
          firefoxUserPrefs: {
            // Disable DNS-over-HTTPS (TRR) so Firefox uses the OS resolver.
            // Fixes NS_ERROR_UNKNOWN_HOST on networks that block DoH.
            'network.trr.mode': 5,
            'network.dns.disableIPv6': true,
          },
        },
      },
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        storageState: STORAGE_STATE,
      },
      dependencies: ['setup'],
    },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
