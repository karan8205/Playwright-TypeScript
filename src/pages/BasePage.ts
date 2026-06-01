/**
 * BasePage.ts
 * ──────────────────────────────────────────────
 * Abstract base class for all Page Object Model (POM) classes.
 * Encapsulates common browser interactions and provides
 * reusable action methods for all pages.
 */

import { Page, Locator, expect } from '@playwright/test';
import { getBaseUrl } from '../utils/EnvUtils';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────

  /**
   * Navigates to the base URL resolved from current environment.
   */
  async navigateToBaseUrl(): Promise<void> {
    const baseUrl = getBaseUrl();
    await this.page.goto(baseUrl);
    await this.waitForPageLoad();
  }

  /**
   * Navigates to a specific relative or absolute URL.
   */
  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url);
    await this.waitForPageLoad();
  }

  /**
   * Waits for the page network to be idle (fully loaded).
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  // ── Element Actions ────────────────────────────

  /**
   * Clicks on a locator after ensuring it's visible.
   */
  async clickElement(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  /**
   * Fills text into an input field after clearing it.
   */
  async fillField(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.clear();
    await locator.fill(value);
  }

  /**
   * Returns the visible text content of an element.
   */
  async getText(locator: Locator): Promise<string> {
    await locator.waitFor({ state: 'visible' });
    return (await locator.textContent()) ?? '';
  }

  /**
   * Returns the current page title.
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Returns the current page URL.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  // ── Assertions ────────────────────────────────

  /**
   * Asserts that an element is visible on the page.
   */
  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  /**
   * Asserts that the page URL contains the given substring.
   */
  async assertUrlContains(substring: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(substring));
  }

  /**
   * Asserts that the page title equals the expected value.
   */
  async assertTitle(expectedTitle: string): Promise<void> {
    await expect(this.page).toHaveTitle(expectedTitle);
  }

  // ── Wait Helpers ──────────────────────────────

  /**
   * Waits for a specific element to become visible.
   */
  async waitForElement(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Waits for a specific number of milliseconds.
   */
  async waitMs(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Pauses test execution and opens Playwright Inspector for debugging.
   * Use this in spec files: await loginPage.pause();
   */
  async pause(): Promise<void> {
    await this.page.pause();
  }
}
