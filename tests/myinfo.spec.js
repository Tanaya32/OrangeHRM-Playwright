const { test, expect } = require('../fixtures/pages');

test.describe('My Info Tests', () => {

    // The `myInfoPage` fixture starts already authenticated (shared storageState)
    // and opens My Info > Personal Details directly — no per-test login.

    test('Verify Personal Details page is displayed', async ({ page, myInfoPage }) => {
        await expect(page).toHaveURL(/viewPersonalDetails/);
        await myInfoPage.expectPersonalDetailsFieldsVisible();
    });

    test('Personal details are pre-filled for the logged in user', async ({ myInfoPage }) => {
        // The details load asynchronously, so wait for the field.
        await expect(myInfoPage.firstNameInput).not.toHaveValue('', { timeout: 15000 });

        const firstName = await myInfoPage.getFirstName();
        expect(firstName).not.toBe('');
    });

    test('Open Contact Details tab', async ({ page, myInfoPage }) => {
        await myInfoPage.openContactDetails();

        await expect(page).toHaveURL(/contactDetails/);
        await expect(
            page.getByRole('heading', { name: 'Contact Details' })
        ).toBeVisible({ timeout: 15000 });
    });

    test('Open Emergency Contacts tab', async ({ page, myInfoPage }) => {
        await myInfoPage.openEmergencyContacts();

        await expect(page).toHaveURL(/viewEmergencyContacts/);
        await expect(
            page.getByRole('heading', { name: 'Assigned Emergency Contacts' })
        ).toBeVisible();
    });

    test('Open Job tab', async ({ page, myInfoPage }) => {
        await myInfoPage.openJob();

        await expect(page).toHaveURL(/viewJobDetails/);
        await expect(page.getByRole('heading', { name: 'Job Details' })).toBeVisible();
    });

});
