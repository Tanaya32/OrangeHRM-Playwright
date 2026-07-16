const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const AdminPage = require('../pages/AdminPage');
const loginData = require('../test-data/loginData.json');

test.describe('Admin Tests', () => {

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const adminPage = new AdminPage(page);

        await loginPage.navigate();
        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );
        await expect(page).toHaveURL(/dashboard/);

        await dashboardPage.openAdmin();
        await adminPage.expectAdminPageLoaded();
    });

    test('Verify System Users page is displayed', async ({ page }) => {
        const adminPage = new AdminPage(page);

        await expect(page).toHaveURL(/viewSystemUsers/);
        await adminPage.expectRecordsFound();
    });

    test('Search user by valid username', async ({ page }) => {
        const adminPage = new AdminPage(page);

        await adminPage.searchByUsername('Admin');

        await adminPage.expectResultsContain('Admin');
    });

    test('Search user by invalid username shows no records', async ({ page }) => {
        const adminPage = new AdminPage(page);

        await adminPage.searchByUsername('NoSuchUser123');

        await adminPage.expectNoRecordsFound();
    });

    test('Filter users by Admin role', async ({ page }) => {
        const adminPage = new AdminPage(page);

        await adminPage.selectUserRole('Admin');
        await adminPage.searchButton.click();

        await adminPage.expectRecordsFound();
    });

    test('Reset restores the search form', async ({ page }) => {
        const adminPage = new AdminPage(page);

        await adminPage.usernameInput.fill('SomeUser');
        await adminPage.resetSearch();

        await expect(adminPage.usernameInput).toHaveValue('');
    });

});
