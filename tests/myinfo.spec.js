const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const MyInfoPage = require('../pages/MyInfoPage');
const loginData = require('../test-data/loginData.json');

test.describe('My Info Tests', () => {

    test.beforeEach(async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const myInfoPage = new MyInfoPage(page);

        await loginPage.navigate();
        await loginPage.login(
            loginData.validUser.username,
            loginData.validUser.password
        );
        await expect(page).toHaveURL(/dashboard/);

        await dashboardPage.openMyInfo();
        await myInfoPage.expectMyInfoLoaded();
    });

    test('Verify Personal Details page is displayed', async ({ page }) => {
        const myInfoPage = new MyInfoPage(page);

        await expect(page).toHaveURL(/viewPersonalDetails/);
        await myInfoPage.expectPersonalDetailsFieldsVisible();
    });

    test('Personal details are pre-filled for the logged in user', async ({ page }) => {
        const myInfoPage = new MyInfoPage(page);

        // The details load asynchronously, so wait for the field.
        await expect(myInfoPage.firstNameInput).not.toHaveValue('', { timeout: 15000 });

        const firstName = await myInfoPage.getFirstName();
        expect(firstName).not.toBe('');
    });

    test('Open Contact Details tab', async ({ page }) => {
        const myInfoPage = new MyInfoPage(page);

        await myInfoPage.openContactDetails();

        await expect(page).toHaveURL(/contactDetails/);
        await expect(
            page.getByRole('heading', { name: 'Contact Details' })
        ).toBeVisible({ timeout: 15000 });
    });

    test('Open Emergency Contacts tab', async ({ page }) => {
        const myInfoPage = new MyInfoPage(page);

        await myInfoPage.openEmergencyContacts();

        await expect(page).toHaveURL(/viewEmergencyContacts/);
        await expect(
            page.getByRole('heading', { name: 'Assigned Emergency Contacts' })
        ).toBeVisible();
    });

    test('Open Job tab', async ({ page }) => {
        const myInfoPage = new MyInfoPage(page);

        await myInfoPage.openJob();

        await expect(page).toHaveURL(/viewJobDetails/);
        await expect(page.getByRole('heading', { name: 'Job Details' })).toBeVisible();
    });

});
