/**
 * fixtures/index.ts
 * ──────────────────────────────────────────────
 * Custom Playwright fixtures that extend the base `test` object.
 *
 * Fixtures provided:
 *  - loginPage   : Pre-constructed LoginPage POM instance
 *  - loginHelper : Pre-constructed LoginHelper instance
 *  - userData    : User credentials from JSON for active environment
 *
 * Hooks:
 *  - beforeEach  : Navigates to base URL before every test
 *  - afterEach   : Captures + attaches screenshot on test failure
 */

import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { LoginHelper } from '../helpers/LoginHelper';
import { readUserData, UserCredentials } from '../utils/JsonReader';
import { getBaseUrl, getEnvName } from '../utils/EnvUtils';
import { captureAndAttachScreenshot } from '../utils/ScreenshotUtils';

// ── Fixture Type Definitions ──────────────────

type CustomFixtures = {
  loginPage: LoginPage;
  loginHelper: LoginHelper;
  userData: UserCredentials;
};

// ── Extended Test Object ───────────────────────

export const test = base.extend<CustomFixtures>({

  // ── loginPage Fixture ──────────────────────
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  // ── loginHelper Fixture ────────────────────
  loginHelper: async ({ page }, use) => {
    const loginHelper = new LoginHelper(page);
    await use(loginHelper);
  },

  // ── userData Fixture ───────────────────────
  // Reads credentials from users.json for the active environment
  userData: async ({ }, use) => {
    const credentials = readUserData();
    await use(credentials);
  },

  // ── page Fixture (overridden) ──────────────
  // Wraps the base page fixture to add beforeEach + afterEach hooks
  page: async ({ page }, use, testInfo) => {
    // ──── BEFORE EACH ──────────────────────────
    const env = getEnvName();
    const baseUrl = getBaseUrl();

    console.log(`\n${'─'.repeat(60)}`);
    console.log(`▶  Test: "${testInfo.title}"`);
    console.log(`🌍 Environment : ${env.toUpperCase()}`);
    console.log(`🔗 Base URL    : ${baseUrl}`);
    console.log(`${'─'.repeat(60)}\n`);

    // Navigate to the base URL before the test
    await page.goto(baseUrl);
    await page.waitForLoadState('networkidle');

    // ──── RUN TEST ─────────────────────────────
    await use(page);

    // ──── AFTER EACH ───────────────────────────
    // Capture and attach screenshot to report if the test failed
    await captureAndAttachScreenshot(page, testInfo);

    const status = testInfo.status;
    const retryCount = testInfo.retry;

    console.log(`\n${'─'.repeat(60)}`);
    console.log(`◀  Test: "${testInfo.title}"`);
    console.log(`📊 Status : ${status?.toUpperCase()}`);
    if (retryCount > 0) {
      console.log(`🔄 Retry   : Attempt ${retryCount + 1} of ${testInfo.project.retries + 1}`);
    }
    console.log(`${'─'.repeat(60)}\n`);
  },
});

// Re-export expect so spec files can import both from fixtures
export { expect } from '@playwright/test';
