const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');

const loginData = require('../test-data/loginData.json');

//Groups all login-related tests together.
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

});
