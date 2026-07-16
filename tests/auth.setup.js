const { test: setup, expect } = require('@playwright/test');
const path = require('path');

const LoginPage = require('../pages/LoginPage');
const loginData = require('../test-data/loginData.json');

// Shared authenticated session reused by every project (see playwright.config.js).
const authFile = path.join(__dirname, '..', 'playwright', '.auth', 'user.json');

/**
 * Log in through the UI exactly once, then persist cookies + localStorage to
 * disk. Every browser project depends on this step and starts already
 * authenticated, so individual tests skip the login form entirely.
 */
setup('authenticate', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(loginData.validUser.username, loginData.validUser.password);
    await expect(page).toHaveURL(/dashboard/);

    await page.context().storageState({ path: authFile });
});
