/**
 * ScreenshotUtils.ts
 * ──────────────────────────────────────────────
 * Utility to capture and attach screenshots to
 * Playwright test reports on demand or on failure.
 */

import { Page, TestInfo } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

// ── Screenshot Directory ───────────────────────
const SCREENSHOTS_DIR = path.resolve(__dirname, '../../test-results/screenshots');

/**
 * Ensures the screenshots directory exists.
 */
function ensureScreenshotDir(): void {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }
}

/**
 * Captures a screenshot and saves it to the screenshots directory.
 * @param page     - Playwright Page instance
 * @param fileName - Custom file name (without extension)
 * @returns        - Absolute path to the saved screenshot
 */
export async function captureScreenshot(page: Page, fileName: string): Promise<string> {
  ensureScreenshotDir();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const screenshotName = `${fileName}_${timestamp}.png`;
  const screenshotPath = path.join(SCREENSHOTS_DIR, screenshotName);

  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
  });

  console.log(`📸 Screenshot saved: ${screenshotPath}`);
  return screenshotPath;
}

/**
 * Captures a screenshot and attaches it directly to the Playwright
 * HTML test report. Call this from afterEach on test failure.
 *
 * @param page     - Playwright Page instance
 * @param testInfo - Playwright TestInfo from test context
 */
export async function captureAndAttachScreenshot(
  page: Page,
  testInfo: TestInfo
): Promise<void> {
  // Only capture if test failed
  if (testInfo.status !== testInfo.expectedStatus) {
    const sanitizedTitle = testInfo.title.replace(/[^a-zA-Z0-9_-]/g, '_');
    const screenshotPath = await captureScreenshot(page, `FAILED_${sanitizedTitle}`);

    // Attach to the HTML report
    await testInfo.attach('failure-screenshot', {
      path: screenshotPath,
      contentType: 'image/png',
    });

    console.log(`❌ Test FAILED: "${testInfo.title}" | Screenshot attached to report.`);
  }
}

/**
 * Captures a full-page screenshot as a Buffer and attaches
 * it inline to the test report (no file saved to disk).
 *
 * @param page     - Playwright Page instance
 * @param testInfo - Playwright TestInfo from test context
 * @param label    - Label for the attachment (default: 'screenshot')
 */
export async function attachInlineScreenshot(
  page: Page,
  testInfo: TestInfo,
  label = 'screenshot'
): Promise<void> {
  const buffer = await page.screenshot({ fullPage: true });
  await testInfo.attach(label, {
    body: buffer,
    contentType: 'image/png',
  });
}
