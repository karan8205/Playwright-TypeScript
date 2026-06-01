/**
 * LoginHelper.ts
 * ──────────────────────────────────────────────
 * Domain-specific helper that orchestrates login flows.
 * Reads credentials from JSON data files and uses
 * LoginPage POM to execute login actions.
 */

import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { readUserData, UserCredentials } from '../utils/JsonReader';
import { SupportedEnv, getEnvName } from '../utils/EnvUtils';

export class LoginHelper {
  private readonly loginPage: LoginPage;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
  }

  // ── Main Login Flows ───────────────────────────

  /**
   * Performs a complete login using credentials from users.json
   * for the currently active environment.
   *
   * @param env - Optional environment override. Defaults to active ENV.
   */
  async loginWithEnvCredentials(env?: SupportedEnv): Promise<void> {
    const activeEnv = env || getEnvName();
    const credentials: UserCredentials = readUserData(activeEnv);

    console.log(
      `🔐 Logging in as [${credentials.userName}] on [${activeEnv.toUpperCase()}] environment`
    );

    await this.loginPage.open();
    await this.loginPage.login(credentials.userName, credentials.password);
  }

  /**
   * Performs login using explicitly provided credentials (bypasses JSON).
   * Useful for negative tests with intentionally wrong credentials.
   *
   * @param userName - username to enter
   * @param password - password to enter
   */
  async loginWithCredentials(userName: string, password: string): Promise<void> {
    console.log(`🔐 Logging in with custom credentials: [${userName}]`);
    await this.loginPage.open();
    await this.loginPage.login(userName, password);
  }

  /**
   * Verifies that login was successful by checking dashboard URL.
   */
  async verifyLoginSuccess(): Promise<boolean> {
    return this.loginPage.isDashboardDisplayed();
  }

  /**
   * Verifies that a login error message is displayed.
   */
  async verifyLoginError(): Promise<boolean> {
    return this.loginPage.isErrorDisplayed();
  }

  /**
   * Returns the text of the login error message.
   */
  async getLoginErrorMessage(): Promise<string> {
    return this.loginPage.getErrorMessage();
  }

  /**
   * Exposes the underlying LoginPage POM instance.
   */
  getLoginPage(): LoginPage {
    return this.loginPage;
  }
}
