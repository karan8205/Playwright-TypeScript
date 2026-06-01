/**
 * LoginPage.ts
 * ──────────────────────────────────────────────
 * Page Object Model for the OrangeHRM Login Page.
 * URL: https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
 *
 * Encapsulates all locators and actions specific to the login page.
 */

import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // ── Locators ──────────────────────────────────
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;
  readonly errorMessage: Locator;
  readonly logoImage: Locator;
  readonly usernameLabel: Locator;
  readonly passwordLabel: Locator;
  readonly forgotPasswordLink: Locator;
  readonly requiredFieldError: Locator;
  readonly resetUsernameInput: Locator;

  constructor(page: Page) {
    super(page);

    // Input fields
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');

    // Submit button
    this.loginButton = page.locator('button[type="submit"]');

    // Error alerts
    this.errorAlert   = page.locator('.oxd-alert-content-text');
    this.errorMessage = page.locator('p.oxd-text--p.oxd-alert-content-text');

    // UI elements for verification
    this.logoImage         = page.locator('.orangehrm-login-logo img');
    this.usernameLabel     = page.locator('label', { hasText: 'Username' });
    this.passwordLabel     = page.locator('label', { hasText: 'Password' });
    this.forgotPasswordLink = page.locator('.orangehrm-login-forgot-header');

    // Validation error for required fields
    this.requiredFieldError = page.locator('.oxd-input-field-error-message', {
      hasText: 'Required',
    });

    // Reset password page - username input
    this.resetUsernameInput = page.locator('input[name="username"]');
  }

  // ── Actions ────────────────────────────────────

  /**
   * Navigates to the OrangeHRM login page.
   */
  async open(): Promise<void> {
    await this.navigateToBaseUrl();
  }

  /**
   * Enters a username in the username input field.
   */
  async enterUsername(userName: string): Promise<void> {
    await this.fillField(this.usernameInput, userName);
  }

  /**
   * Enters a password in the password input field.
   */
  async enterPassword(password: string): Promise<void> {
    await this.fillField(this.passwordInput, password);
  }

  /**
   * Clicks the Login button.
   */
  async clickLogin(): Promise<void> {
    await this.clickElement(this.loginButton);
  }

  /**
   * Performs a complete login action: fills credentials and submits.
   * @param userName - username string
   * @param password - password string
   */
  async login(userName: string, password: string): Promise<void> {
    await this.enterUsername(userName);
    await this.enterPassword(password);
    await this.clickLogin();
    await this.waitForPageLoad();
  }

  // ── Verifications ─────────────────────────────

  /**
   * Checks if the login page is displayed by asserting the logo is visible.
   */
  async isLoginPageDisplayed(): Promise<boolean> {
    try {
      await this.waitForElement(this.usernameInput, 5000);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Checks if an error alert is shown after failed login.
   */
  async isErrorDisplayed(): Promise<boolean> {
    try {
      await this.waitForElement(this.errorAlert, 5000);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Returns the error message text shown on failed login.
   */
  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorAlert, 5000);
    return this.getText(this.errorAlert);
  }

  /**
   * Checks if the user has been redirected to the dashboard (post-login).
   * Waits explicitly for the URL to contain '/dashboard' before asserting.
   */
  async isDashboardDisplayed(): Promise<boolean> {
    try {
      await this.page.waitForURL('**/dashboard/**', { timeout: 15000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Clicks the Forgot Password link.
   */
  async clickForgotPassword(): Promise<void> {
    await this.clickElement(this.forgotPasswordLink);
    await this.waitForPageLoad();
  }

  /**
   * Checks if 'Required' field validation error is displayed.
   */
  async isRequiredErrorDisplayed(): Promise<void> {
    await this.assertVisible(this.requiredFieldError);
  }

  /**
   * Checks if the Reset Password form is displayed (username input visible).
   */
  async isResetFormDisplayed(): Promise<void> {
    await this.assertVisible(this.resetUsernameInput);
  }
}
