// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* Run serially: the OrangeHRM demo is a single shared account and
     rate-limits / invalidates concurrent sessions, so parallel runs are flaky. */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry to survive flaky DNS/network lookups (esp. firefox/webkit) */
  retries: process.env.CI ? 2 : 2,
  /* One worker: only one active session against the shared demo account. */
  workers: 1,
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
  {
    name: 'Google Chrome',
    use: {
      ...devices['Desktop Chrome'],
      channel: 'chrome',
    },
  },

  {
    name: 'firefox',
    use: {
      ...devices['Desktop Firefox'],
      launchOptions: {
        firefoxUserPrefs: {
          // Disable DNS-over-HTTPS (TRR) so Firefox uses the OS resolver.
          // Fixes NS_ERROR_UNKNOWN_HOST on networks that block DoH.
          'network.trr.mode': 5,
          'network.dns.disableIPv6': true,
        },
      },
    },
  },

  {
    name: 'webkit',
    use: { ...devices['Desktop Safari'] },
  },


    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

