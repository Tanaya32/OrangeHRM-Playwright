const { expect } = require('@playwright/test');

class DashboardPage {
    constructor(page) {
        this.page = page;

        // Dashboard
        this.dashboardTitle = page.getByRole('heading', { name: 'Dashboard' });

        // Left Menu
        this.adminMenu = page.getByRole('link', { name: 'Admin' });
        this.pimMenu = page.getByRole('link', { name: 'PIM' });
        this.leaveMenu = page.getByRole('link', { name: 'Leave' });
        this.timeMenu = page.getByRole('link', { name: 'Time' });
        this.recruitmentMenu = page.getByRole('link', { name: 'Recruitment' });
        this.myInfoMenu = page.getByRole('link', { name: 'My Info' });
        this.performanceMenu = page.getByRole('link', { name: 'Performance' });
        this.directoryMenu = page.getByRole('link', { name: 'Directory' });
        this.maintenanceMenu = page.getByRole('link', { name: 'Maintenance' });
        this.claimMenu = page.getByRole('link', { name: 'Claim' });
        this.buzzMenu = page.getByRole('link', { name: 'Buzz' });

        // User Menu
        this.userDropdown = page.locator('.oxd-userdropdown-tab');
        this.logoutButton = page.getByRole('menuitem', { name: 'Logout' });
    }

    async goto() {
        // With an authenticated session (storageState) we can land on the
        // dashboard directly instead of driving the login form.
        await this.page.goto('/web/index.php/dashboard/index', { waitUntil: 'domcontentloaded' });
    }

    async expectDashboardLoaded() {
        await expect(this.dashboardTitle).toBeVisible({ timeout: 15000 });
    }

    async openAdmin() {
        await this.adminMenu.click();
    }

    async openPIM() {
        await this.pimMenu.click();
    }

    async openLeave() {
        await this.leaveMenu.click();
    }

    async openTime() {
        await this.timeMenu.click();
    }

    async openRecruitment() {
        await this.recruitmentMenu.click();
    }

    async openMyInfo() {
        await this.myInfoMenu.click();
    }

    async openPerformance() {
        await this.performanceMenu.click();
    }

    async openDirectory() {
        await this.directoryMenu.click();
    }

    async openMaintenance() {
        await this.maintenanceMenu.click();
    }

    async openClaim() {
        await this.claimMenu.click();
    }

    async openBuzz() {
        await this.buzzMenu.click();
    }

    async logout() {
        await this.userDropdown.click();
        await this.logoutButton.click();
    }
}

module.exports = DashboardPage;
