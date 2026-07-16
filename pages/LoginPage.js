const { expect } = require('@playwright/test');

class LoginPage {
    constructor(page) {
        this.page = page;

        this.usernameInput = page.locator('input[name="username"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.loginButton = page.locator('button[type="submit"]');
        this.forgotPasswordLink = page.locator('.orangehrm-login-forgot');
        this.errorMessage = page.locator('.oxd-alert-content-text');
    }

    async navigate() {
        // Go straight to the login page and wait until the form is ready.
        await this.page.goto('/web/index.php/auth/login', { waitUntil: 'domcontentloaded' });
        await expect(this.usernameInput).toBeVisible();
    }

    async enterUsername(username) {
        await this.usernameInput.fill(username);
    }

    async enterPassword(password) {
        await this.passwordInput.fill(password);
    }

    async clickLogin() {
        await this.loginButton.click();
    }

    async login(username, password) {
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
    }

    async clickForgotPassword() {
        await this.forgotPasswordLink.click();
    }

    async expectLoginError(message) {
        // The alert text animates in, so wait for it explicitly.
        await expect(this.errorMessage).toHaveText(message, { timeout: 10000 });
    }
}

module.exports = LoginPage;
