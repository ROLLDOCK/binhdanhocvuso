import { defineConfig, devices } from '@playwright/test';

/**
 * E2E cho luồng demo Bác Lan. Giả định backend (:5000) + frontend (:5173) đang chạy
 * (npm run dev:both). Nếu chưa chạy, Playwright sẽ tự khởi động frontend.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    locale: 'vi-VN',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev:both',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
