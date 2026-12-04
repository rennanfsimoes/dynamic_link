import { workspaceRoot } from '@nx/devkit';
import { nxE2EPreset } from '@nx/playwright/preset';
import { defineConfig, devices } from '@playwright/test';

// For CI, you may want to set BASE_URL to the deployed application.
const baseURL = process.env['BASE_URL'] || 'http://localhost:4300';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  /* Global test timeout for async operations like subscription activation */
  timeout: 120000,
  expect: {
    timeout: 10000,
  },
  /* Run your local dev server before starting the tests */
  webServer: [
    {
      command: 'npx nx run @dynamic-link/dashboard:preview',
      url: 'http://localhost:4300',
      reuseExistingServer: true,
      cwd: workspaceRoot,
      env: {
        ...process.env,
        HASURA_DOMAIN: process.env['HASURA_DOMAIN'] || 'http://localhost:8080',
        USE_FIREBASE_EMULATOR: 'true',
        FIREBASE_AUTH_EMULATOR_HOST: 'localhost:9099',
      },
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env['CI'],
      cwd: workspaceRoot,
      env: {
        ...process.env,
        PORT: '3000',
        HASURA_GRAPHQL_ENDPOINT:
          process.env['HASURA_GRAPHQL_ENDPOINT'] || 'http://127.0.0.1:8080',
        HASURA_GRAPHQL_ADMIN_SECRET:
          process.env['HASURA_GRAPHQL_ADMIN_SECRET'] || 'myadminsecretkey',
      },
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Uncomment for mobile browsers support
    /* {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    }, */

    // Uncomment for branded browsers
    /* {
      name: 'Microsoft Edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge' },
    },
    {
      name: 'Google Chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    } */
  ],
});
