const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const loginData = require('../test-data/loginData.json');

// The login lifecycle must be exercised from a clean, unauthenticated state,
// so opt out of the shared storageState for this whole file.
test.use({ storageState: { cookies: [], origins: [] } });

// Groups all login-related tests together.
test.describe('OrangeHRM Login Tests', () => {

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
    });

    test('Valid Login', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);

        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );

        await expect(page).toHaveURL(/dashboard/);
        await dashboardPage.expectDashboardLoaded();
    });

    test('Invalid Login', async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.login(
            loginData.invalidUser.username,
            loginData.invalidUser.password
        );

        await loginPage.expectLoginError('Invalid credentials');
    });

    test('Logout Successfully', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);

        // Fresh login so logging out invalidates only this session, never the
        // shared storageState relied on by the parallel authenticated tests.
        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );
        await expect(page).toHaveURL(/dashboard/);

        await dashboardPage.logout();

        await expect(page).toHaveURL(/auth\/login/);
    });

});
