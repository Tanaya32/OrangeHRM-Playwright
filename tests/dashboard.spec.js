const { test, expect } = require('../fixtures/pages');

test.describe('Dashboard Tests', () => {

    // The `dashboardPage` fixture starts already authenticated (shared
    // storageState) and lands on the dashboard — no per-test login.
    //
    // Logout lives in login.spec.js: it must run against its own fresh session
    // so it never invalidates the shared storageState used by parallel tests.

    test('Verify Dashboard is displayed', async ({ dashboardPage }) => {
        await dashboardPage.expectDashboardLoaded();
    });

    test('Open Admin Module', async ({ page, dashboardPage }) => {
        await dashboardPage.openAdmin();

        await expect(page).toHaveURL(/admin/);
    });

});
