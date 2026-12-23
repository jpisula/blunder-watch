import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:3417';
export default defineConfig({
  testDir: './e2e',
  outputDir: '../test-results',
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: origin,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'pnpm --filter @blunderwatch/web start --port 3417',
      cwd: '..',
      url: origin + '/api/v1/health',
      reuseExistingServer: false,
      env: { BW_ENV: 'local', NEXT_TELEMETRY_DISABLED: '1' },
      timeout: 60000,
    },
    {
      command: 'pnpm --filter @blunderwatch/web start:staging',
      cwd: '..',
      url: 'http://127.0.0.1:3418/api/v1/health',
      reuseExistingServer: false,
      env: { NEXT_TELEMETRY_DISABLED: '1' },
      timeout: 60000,
    },
  ],
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      testMatch: ['**/home.spec.ts', '**/not-found.spec.ts'],
      use: { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true },
    },
  ],
});
