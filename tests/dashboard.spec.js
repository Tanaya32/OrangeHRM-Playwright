const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const loginData = require('../test-data/loginData.json');

test.describe('Dashboard Tests', () => {

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);

        await loginPage.navigate();
        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );

        // Ensure login completed before the test body runs.
        await expect(page).toHaveURL(/dashboard/);
    });

    test('Verify Dashboard is displayed', async ({ page }) => {
        const dashboardPage = new DashboardPage(page);

        await dashboardPage.expectDashboardLoaded();
    });

    test('Open Admin Module', async ({ page }) => {
        const dashboardPage = new DashboardPage(page);

        await dashboardPage.openAdmin();

        await expect(page).toHaveURL(/admin/);
    });

    test('Logout Successfully', async ({ page }) => {
        const dashboardPage = new DashboardPage(page);

        await dashboardPage.logout();

        await expect(page).toHaveURL(/auth\/login/);
    });

});
