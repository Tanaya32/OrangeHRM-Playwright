const { expect } = require('@playwright/test');

class AdminPage {
    constructor(page) {
        this.page = page;

        // Headers
        this.adminHeader = page.getByRole('heading', { name: 'Admin' });
        this.systemUsersHeader = page.getByRole('heading', { name: 'System Users' });

        // Search form
        this.usernameInput = this.fieldInput('Username');
        this.userRoleDropdown = this.fieldDropdown('User Role');
        this.statusDropdown = this.fieldDropdown('Status');

        this.searchButton = page.getByRole('button', { name: 'Search' });
        this.resetButton = page.getByRole('button', { name: 'Reset' });
        this.addButton = page.getByRole('button', { name: 'Add' });

        // Results
        this.resultRows = page.locator('.oxd-table-card');
        this.recordsFound = page.getByText(/Records Found/).first();
        this.noRecordsFound = page.getByText('No Records Found').first();
    }

    // The search inputs have no name/id, so find them via their label group.
    fieldInput(label) {
        return this.page
            .locator('.oxd-input-group')
            .filter({ hasText: label })
            .locator('input');
    }

    fieldDropdown(label) {
        return this.page
            .locator('.oxd-input-group')
            .filter({ hasText: label })
            .locator('.oxd-select-text');
    }

    async goto() {
        // Authenticated session lets us open Admin > System Users directly.
        await this.page.goto('/web/index.php/admin/viewSystemUsers', { waitUntil: 'domcontentloaded' });
    }

    async expectAdminPageLoaded() {
        await expect(this.systemUsersHeader).toBeVisible({ timeout: 15000 });
    }

    async searchByUsername(username) {
        await this.usernameInput.fill(username);
        await this.searchButton.click();
    }

    async selectUserRole(role) {
        await this.userRoleDropdown.click();
        await this.page.getByRole('option', { name: role, exact: true }).click();
    }

    async selectStatus(status) {
        await this.statusDropdown.click();
        await this.page.getByRole('option', { name: status, exact: true }).click();
    }

    async resetSearch() {
        await this.resetButton.click();
    }

    async expectResultsContain(text) {
        await expect(this.resultRows.first()).toContainText(text, { timeout: 15000 });
    }

    async expectNoRecordsFound() {
        await expect(this.noRecordsFound).toBeVisible({ timeout: 15000 });
    }

    async expectRecordsFound() {
        await expect(this.recordsFound).toBeVisible({ timeout: 15000 });
    }
}

module.exports = AdminPage;
