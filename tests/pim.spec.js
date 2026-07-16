const { test, expect } = require('../fixtures/pages');

test.describe('PIM Tests', () => {

    // The `pimPage` fixture starts already authenticated (shared storageState)
    // and opens PIM > Employee List directly — no per-test login or menu clicks.

    test('Verify Employee List page is displayed', async ({ page, pimPage }) => {
        await expect(page).toHaveURL(/viewEmployeeList/);
        await pimPage.expectRecordsFound();
    });

    test('Search employee by invalid Employee Id shows no records', async ({ pimPage }) => {
        await pimPage.searchByEmployeeId('999999');

        await pimPage.expectNoRecordsFound();
    });

    test('Reset restores the search form', async ({ pimPage }) => {
        await pimPage.employeeIdInput.fill('12345');
        await pimPage.resetSearch();

        await expect(pimPage.employeeIdInput).toHaveValue('');
    });

    test('Add Employee opens the add employee form', async ({ page, pimPage }) => {
        await pimPage.clickAddEmployee();

        await expect(page).toHaveURL(/addEmployee/);
        await expect(page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();
    });

});
