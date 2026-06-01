import * as dotenv from 'dotenv';
import * as path from 'path';
import { defineConfig, devices } from '@playwright/test';

// ─────────────────────────────────────────────
//  Single .env file contains ALL environment URLs
//  Pass ENV=qa or ENV=dev via CLI to select which URL to use
//
//  Usage:
//    ENV=qa  npx playwright test   →  picks QA_URL
//    ENV=dev npx playwright test   →  picks DEV_URL
// ─────────────────────────────────────────────

// Load the single .env file
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Determine which environment to run against
const env = (process.env.ENV || 'qa').toLowerCase().trim();

// Map environment name → URL variable from .env
const urlMap: Record<string, string | undefined> = {
  qa: process.env.QA_URL,
  dev: process.env.DEV_URL,
};

const baseUrl = urlMap[env];

if (!baseUrl) {
  throw new Error(
    `❌ No URL found for environment "${env}". ` +
    `Make sure .env contains ${env.toUpperCase()}_URL.`
  );
}

console.log(`\n🌍 Running tests on environment: [${env.toUpperCase()}]`);
console.log(`🔗 Base URL: ${baseUrl}\n`);

export default defineConfig({
  // ── Test directory ───────────────────────────
  testDir: './tests/specs',

  // ── Retry on failure ─────────────────────────
  // If a test fails, it will be retried up to 5 times before marking as failed
  retries: 5,

  // ── Parallel workers ──────────────────────────
  workers: 1,

  // ── Timeout settings ─────────────────────────
  timeout: 60000,          // per test timeout
  expect: {
    timeout: 10000,         // assertion timeout
  },

  // ── Reporters ────────────────────────────────
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],               // console output
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  // ── Global use options ────────────────────────
  use: {
    // Base URL resolved dynamically from .env based on ENV param
    baseURL: baseUrl,

    // Screenshot: captured only when a test fails
    screenshot: 'only-on-failure',

    // Video: recorded only on failure (visible in HTML report)
    video: 'retain-on-failure',

    // Trace: captured on first retry onwards (includes screenshots, DOM snapshots)
    trace: 'on-first-retry',

    // Browser settings
    headless: false,
    viewport: { width: 1280, height: 720 },

    // Extra HTTP headers
    extraHTTPHeaders: {
      'Accept-Language': 'en-US',
    },
  },

  // ── Projects (browsers) ────────────────────────
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // Uncomment to run on Firefox or WebKit
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],

  // ── Output directory for test artifacts ───────
  outputDir: 'test-results/',
});
