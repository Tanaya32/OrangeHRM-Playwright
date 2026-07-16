const { test, expect } = require('../fixtures/pages');

test.describe('Admin Tests', () => {

    // The `adminPage` fixture starts already authenticated (shared storageState)
    // and opens Admin > System Users directly — no per-test login or menu clicks.

    test('Verify System Users page is displayed', async ({ page, adminPage }) => {
        await expect(page).toHaveURL(/viewSystemUsers/);
        await adminPage.expectRecordsFound();
    });

    test('Search user by valid username', async ({ adminPage }) => {
        await adminPage.searchByUsername('Admin');

        await adminPage.expectResultsContain('Admin');
    });

    test('Search user by invalid username shows no records', async ({ adminPage }) => {
        await adminPage.searchByUsername('NoSuchUser123');

        await adminPage.expectNoRecordsFound();
    });

    test('Filter users by Admin role', async ({ adminPage }) => {
        await adminPage.selectUserRole('Admin');
        await adminPage.searchButton.click();

        await adminPage.expectRecordsFound();
    });

    test('Reset restores the search form', async ({ adminPage }) => {
        await adminPage.usernameInput.fill('SomeUser');
        await adminPage.resetSearch();

        await expect(adminPage.usernameInput).toHaveValue('');
    });

});
