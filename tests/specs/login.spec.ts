/**
 * login.spec.ts
 * ──────────────────────────────────────────────
 * Test specifications for OrangeHRM Login functionality.
 *
 * Tests:
 *  TC01 - Login page is accessible and displays correctly
 *  TC02 - Successful login with valid credentials from JSON
 *  TC03 - Login fails with invalid password
 *  TC04 - Login fails with empty username
 *  TC05 - Forgot Password link is clickable and navigates correctly
 *
 * Uses: Custom fixtures (loginPage, loginHelper, userData)
 * Data: data/users.json → credentials per environment
 */

import { log } from 'console';
import { test, expect } from '../../src/fixtures/index';

test.describe('OrangeHRM Login Tests', () => {

  // ── TC01: Verify Login Page UI ──────────────────────────────
  test('TC01 - Login page should load and display correctly', async ({ loginPage }) => {
    // The page fixture already navigated to base URL in beforeEach
    // Verify login page elements are visible
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();

    // Verify page title
    const title = await loginPage.getTitle();
    expect(title).toBe('OrangeHRM');

    console.log('✅ TC01: Login page loaded successfully');
  });

  // ── TC02: Successful Login ─────────────────────────────────
  test.only('TC02 - Should login successfully with valid credentials from JSON', async ({
    loginPage,
    userData,
  }) => {
    // userData fixture provides credentials from users.json for active ENV
    console.log(`📋 Using credentials: userName="${userData.userName}" from JSON data`);

    // Perform login using POM
    
    await loginPage.login(userData.userName, userData.password);


    // Assertions
    const isDashboard = await loginPage.isDashboardDisplayed();
    expect(isDashboard).toBe(true);

    // Verify URL changed to dashboard
    await loginPage.assertUrlContains('/dashboard');

    console.log('✅ TC02: Login successful – Dashboard is displayed');
  });

  // ── TC03: Login with Invalid Password ─────────────────────
  test('TC03 - Should show error message with invalid password', async ({ loginPage }) => {
    // Enter valid username but wrong password
    await loginPage.enterUsername('Admin');
    await loginPage.enterPassword('wrongPassword123!');
    await loginPage.clickLogin();

    // Assert error is displayed
    const isError = await loginPage.isErrorDisplayed();
    expect(isError).toBe(true);

    // Assert error message content
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Invalid credentials');

    console.log(`✅ TC03: Error displayed correctly: "${errorText}"`);
  });

  // ── TC04: Login with Empty Username ───────────────────────
  test('TC04 - Should show validation error when username is empty', async ({
    loginPage,
  }) => {
    // Leave username empty, fill password
    await loginPage.enterPassword('admin123');
    await loginPage.clickLogin();

    // Validation error should appear for required field
    await loginPage.isRequiredErrorDisplayed();
    console.log('✅ TC04: Validation error displayed for empty username');
  });

  // ── TC05: Forgot Password Navigation ──────────────────────
  test('TC05 - Should navigate to Forgot Password page', async ({ loginPage }) => {
    await loginPage.clickForgotPassword();

    // Verify navigation to forgot password page
    await loginPage.assertUrlContains('/requestPasswordResetCode');

    // Verify the reset form is displayed
    await loginPage.isResetFormDisplayed();

    console.log('✅ TC05: Forgot Password page navigated successfully');
  });

  // ── TC06: Login via LoginHelper (orchestrated flow) ────────
  test('TC06 - Should login using LoginHelper with env credentials', async ({
    loginHelper,
  }) => {
    // LoginHelper reads from JSON + calls POM internally
    await loginHelper.loginWithEnvCredentials();

    // Verify success
    const isSuccess = await loginHelper.verifyLoginSuccess();
    expect(isSuccess).toBe(true);

    console.log('✅ TC06: LoginHelper flow completed – Dashboard confirmed');
    
  });
});

