import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.js',
  workers: 2,
  timeout: 30000,
  expect: { timeout: 4000 },
  use: {
    baseURL: 'http://127.0.0.1:4189/yumana/',
    viewport: { width: 1366, height: 900 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  globalSetup: './tests/setup.js',
});
