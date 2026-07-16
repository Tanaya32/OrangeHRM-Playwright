const { expect } = require('@playwright/test');

class MyInfoPage {
    constructor(page) {
        this.page = page;

        // Headers
        this.personalDetailsHeader = page.getByRole('heading', { name: 'Personal Details' });

        // Tabs
        this.personalDetailsTab = page.getByRole('link', { name: 'Personal Details' });
        this.contactDetailsTab = page.getByRole('link', { name: 'Contact Details' });
        this.emergencyContactsTab = page.getByRole('link', { name: 'Emergency Contacts' });
        this.jobTab = page.getByRole('link', { name: 'Job' });
        this.salaryTab = page.getByRole('link', { name: 'Salary' });

        // Personal details fields
        this.firstNameInput = page.locator('input[name="firstName"]');
        this.middleNameInput = page.locator('input[name="middleName"]');
        this.lastNameInput = page.locator('input[name="lastName"]');
        this.employeeIdInput = this.fieldInput('Employee Id');

        // Save (the Personal Details block has its own Save button)
        this.saveButton = page.getByRole('button', { name: 'Save' }).first();
        this.successToast = page.locator('.oxd-toast');
    }

    fieldInput(label) {
        return this.page
            .locator('.oxd-input-group')
            .filter({ hasText: label })
            .locator('input');
    }

    async goto() {
        // My Info resolves to /pim/viewPersonalDetails/empNumber/<n>, where the
        // number is user-specific. Landing on the dashboard (already
        // authenticated) and clicking the menu is the robust, id-agnostic route.
        await this.page.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded' });
        await this.page.getByRole('link', { name: 'My Info' }).click();
    }

    async expectMyInfoLoaded() {
        await expect(this.personalDetailsHeader).toBeVisible({ timeout: 15000 });
    }

    async expectPersonalDetailsFieldsVisible() {
        await expect(this.firstNameInput).toBeVisible();
        await expect(this.lastNameInput).toBeVisible();
    }

    async getFirstName() {
        return this.firstNameInput.inputValue();
    }

    async openContactDetails() {
        await this.contactDetailsTab.click();
    }

    async openEmergencyContacts() {
        await this.emergencyContactsTab.click();
    }

    async openJob() {
        await this.jobTab.click();
    }

    async savePersonalDetails() {
        await this.saveButton.click();
    }

    async expectSaveSuccess() {
        await expect(this.successToast).toContainText('Success', { timeout: 15000 });
    }
}

module.exports = MyInfoPage;
