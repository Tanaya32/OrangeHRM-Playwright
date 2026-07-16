const { expect } = require('@playwright/test');

class PIMPage {
    constructor(page) {
        this.page = page;

        // Headers
        this.pimHeader = page.getByRole('heading', { name: 'PIM' });
        this.employeeInfoHeader = page.getByRole('heading', { name: 'Employee Information' });

        // Search form
        this.employeeNameInput = page.getByPlaceholder('Type for hints...').first();
        this.employeeIdInput = this.fieldInput('Employee Id');

        this.searchButton = page.getByRole('button', { name: 'Search' });
        this.resetButton = page.getByRole('button', { name: 'Reset' });
        this.addEmployeeButton = page.getByRole('button', { name: 'Add' });

        // Results
        this.resultRows = page.locator('.oxd-table-card');
        this.recordsFound = page.getByText(/Records Found/).first();
        this.noRecordsFound = page.getByText('No Records Found').first();
    }

    // The Employee Id input has no name/id, so find it via its label group.
    fieldInput(label) {
        return this.page
            .locator('.oxd-input-group')
            .filter({ hasText: label })
            .locator('input');
    }

    async goto() {
        // Authenticated session lets us open PIM > Employee List directly.
        await this.page.goto('/web/index.php/pim/viewEmployeeList', { waitUntil: 'domcontentloaded' });
    }

    async expectPIMPageLoaded() {
        await expect(this.employeeInfoHeader).toBeVisible({ timeout: 15000 });
    }

    async searchByEmployeeName(name) {
        await this.employeeNameInput.fill(name);
        await this.searchButton.click();
    }

    async searchByEmployeeId(id) {
        await this.employeeIdInput.fill(id);
        await this.searchButton.click();
    }

    async resetSearch() {
        await this.resetButton.click();
    }

    async clickAddEmployee() {
        await this.addEmployeeButton.click();
    }

    async expectRecordsFound() {
        await expect(this.recordsFound).toBeVisible({ timeout: 15000 });
    }

    async expectNoRecordsFound() {
        await expect(this.noRecordsFound).toBeVisible({ timeout: 15000 });
    }
}

module.exports = PIMPage;
