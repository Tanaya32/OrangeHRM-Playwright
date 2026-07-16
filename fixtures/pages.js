const base = require('@playwright/test');

const DashboardPage = require('../pages/DashboardPage');
const AdminPage = require('../pages/AdminPage');
const PIMPage = require('../pages/PIMPage');
const MyInfoPage = require('../pages/MyInfoPage');

/**
 * Page-object fixtures for the authenticated part of the suite.
 *
 * Each fixture assumes the test already has a valid session (provided by the
 * `setup` project via storageState), navigates straight to the relevant module
 * and asserts it loaded. Tests receive a ready-to-use page object and never
 * repeat login or menu-navigation boilerplate.
 *
 */
const test = base.test.extend({
    dashboardPage: async ({ page }, use) => {
        const dashboardPage = new DashboardPage(page);
        await dashboardPage.goto();
        await dashboardPage.expectDashboardLoaded();
        await use(dashboardPage);
    },

    adminPage: async ({ page }, use) => {
        const adminPage = new AdminPage(page);
        await adminPage.goto();
        await adminPage.expectAdminPageLoaded();
        await use(adminPage);
    },

    pimPage: async ({ page }, use) => {
        const pimPage = new PIMPage(page);
        await pimPage.goto();
        await pimPage.expectPIMPageLoaded();
        await use(pimPage);
    },

    myInfoPage: async ({ page }, use) => {
        const myInfoPage = new MyInfoPage(page);
        await myInfoPage.goto();
        await myInfoPage.expectMyInfoLoaded();
        await use(myInfoPage);
    },
});

module.exports = { test, expect: base.expect };
