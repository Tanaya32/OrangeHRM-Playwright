const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const PIMPage = require('../pages/PIMPage');
const loginData = require('../test-data/loginData.json');

test.describe('PIM Tests', () => {

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const pimPage = new PIMPage(page);

        await loginPage.navigate();
        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );
        await expect(page).toHaveURL(/dashboard/);

        await dashboardPage.openPIM();
        await pimPage.expectPIMPageLoaded();
    });

    test('Verify Employee List page is displayed', async ({ page }) => {
        const pimPage = new PIMPage(page);

        await expect(page).toHaveURL(/viewEmployeeList/);
        await pimPage.expectRecordsFound();
    });

    test('Search employee by invalid Employee Id shows no records', async ({ page }) => {
        const pimPage = new PIMPage(page);

        await pimPage.searchByEmployeeId('999999');

        await pimPage.expectNoRecordsFound();
    });

    test('Reset restores the search form', async ({ page }) => {
        const pimPage = new PIMPage(page);

        await pimPage.employeeIdInput.fill('12345');
        await pimPage.resetSearch();

        await expect(pimPage.employeeIdInput).toHaveValue('');
    });

    test('Add Employee opens the add employee form', async ({ page }) => {
        const pimPage = new PIMPage(page);

        await pimPage.clickAddEmployee();

        await expect(page).toHaveURL(/addEmployee/);
        await expect(page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();
    });

});
