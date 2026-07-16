# OrangeHRM Playwright Automation

End-to-end UI test suite for the [OrangeHRM demo application](https://opensource-demo.orangehrmlive.com/), built with [Playwright](https://playwright.dev/) and the **Page Object Model**.

The suite covers **19 tests** across Login, Dashboard, Admin, PIM, and My Info, and runs against **Chromium, Firefox, and WebKit** (57 test executions total).

It authenticates **once** via a `setup` project, persists the session with `storageState`, and reuses it across every test through **Playwright fixtures** — so tests start directly on the Dashboard, Admin, PIM, or My Info page instead of driving the login form each time. All three browsers run **fully in parallel**.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Design: Page Object Model](#design-page-object-model)
- [Configuration Notes](#configuration-notes)
- [Known Quirks of the OrangeHRM Demo](#known-quirks-of-the-orangehrm-demo)
- [Reports & Debugging](#reports--debugging)
- [Continuous Integration](#continuous-integration)

---

## Tech Stack

| Tool | Purpose |
| --- | --- |
| [Playwright Test](https://playwright.dev/docs/intro) `^1.61` | Test runner, assertions, browser automation |
| Node.js (CommonJS) | Runtime |
| GitHub Actions | CI pipeline |

**Application under test:** `https://opensource-demo.orangehrmlive.com/`
**Credentials:** `Admin` / `admin123` (public demo)

---

## Project Structure

```
Automation/
├── .github/
│   └── workflows/
│       └── playwright.yml       # CI pipeline
├── pages/                       # Page Objects — locators + actions + goto()
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   ├── AdminPage.js
│   ├── PIMPage.js
│   └── MyInfoPage.js
├── fixtures/
│   └── pages.js                 # Authenticated page-object fixtures
├── tests/                       # Specs — assertions only
│   ├── auth.setup.js            # Logs in once → writes storageState
│   ├── login.spec.js            # Unauthenticated: login / logout lifecycle
│   ├── dashboard.spec.js
│   ├── admin.spec.js
│   ├── pim.spec.js
│   └── myinfo.spec.js
├── playwright/
│   └── .auth/user.json          # Saved session (git-ignored, generated)
├── test-data/
│   └── loginData.json           # Externalised credentials / test data
├── playwright.config.js         # Browsers, projects, storageState, retries, timeouts
└── package.json
```

The separation is deliberate: **`pages/` knows *how* to interact with the app, `tests/` knows *what* to assert.** A selector change should only ever require editing one file under `pages/`.

---

## Getting Started

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Install the browsers Playwright drives
npx playwright install --with-deps chromium firefox webkit
```

---

## Running Tests

```bash
npm test                  # Full suite, all 3 browsers in parallel
npm run test:chromium     # Chromium only
npm run test:firefox      # Firefox only
npm run test:webkit       # WebKit only

npm run test:ui           # Interactive UI mode (best for development)
npm run test:debug        # Step through with the Playwright Inspector
npm run report            # Open the last HTML report

npm run codegen           # Record new tests / discover selectors
```

Run a single file or a single test:

```bash
npx playwright test admin.spec.js
npx playwright test admin.spec.js --project=chromium
npx playwright test -g "Valid Login"
```

Tests run **headed locally** (so you can watch them) and **headless on CI** automatically.

---

## Test Coverage

| Spec | Tests | What it verifies |
| --- | :---: | --- |
| `login.spec.js` | 3 | Valid login reaches the dashboard; invalid login shows `Invalid credentials`; logout returns to the login page |
| `dashboard.spec.js` | 2 | Dashboard renders; Admin module opens |
| `admin.spec.js` | 5 | System Users page loads; search by valid and invalid username; filter by Admin role; Reset clears the form |
| `pim.spec.js` | 4 | Employee List loads; search by invalid Employee Id; Reset clears the form; Add Employee opens the form |
| `myinfo.spec.js` | 5 | Personal Details loads and is pre-filled; Contact Details, Emergency Contacts, and Job tabs each navigate correctly |
| **Total** | **19** | × 3 browsers = **57 executions** |

### A note on My Info

The My Info tests are intentionally **read-only**. They verify that fields render and tabs navigate, but never save.

This is because the target is a **shared public demo account** — a save would mutate data that every other user of that demo sees, and would make tests order-dependent on one another. `MyInfoPage` still exposes `savePersonalDetails()` and `expectSaveSuccess()`, so a write test is a few lines away if you point the suite at your own OrangeHRM instance.

---

## Design: Page Object Model

Each page object owns its locators, its actions, and its **assertion helpers**:

```js
// pages/AdminPage.js
class AdminPage {
    constructor(page) {
        this.page = page;
        this.usernameInput = this.fieldInput('Username');
        this.searchButton  = page.getByRole('button', { name: 'Search' });
    }

    async searchByUsername(username) {
        await this.usernameInput.fill(username);
        await this.searchButton.click();
    }

    async expectNoRecordsFound() {
        await expect(this.noRecordsFound).toBeVisible({ timeout: 15000 });
    }
}
```

Which — combined with the fixtures below — keeps the specs readable and declarative. The `adminPage` fixture already delivered an authenticated page sitting on Admin > System Users:

```js
// tests/admin.spec.js
test('Search user by invalid username shows no records', async ({ adminPage }) => {
    await adminPage.searchByUsername('NoSuchUser123');

    await adminPage.expectNoRecordsFound();
});
```

### The `fieldInput(label)` helper

OrangeHRM's search inputs have **no `name` or `id` attributes**. The obvious workaround — index chains like `.locator('.oxd-input').nth(3)` — silently breaks the moment a field is added or reordered.

Instead, `AdminPage`, `PIMPage`, and `MyInfoPage` locate an input via its **visible label**:

```js
fieldInput(label) {
    return this.page
        .locator('.oxd-input-group')
        .filter({ hasText: label })
        .locator('input');
}
```

This is resilient to layout changes and reads the way a user thinks ("the Username box").

---

## Authentication & Fixtures

Logging in through the UI before every test is the single biggest cost in a suite like this. Instead, we log in **once** and reuse the session everywhere.

**1. `setup` project — [`tests/auth.setup.js`](tests/auth.setup.js)**
Runs before the browser projects, performs one real UI login, and saves cookies + localStorage:

```js
await page.context().storageState({ path: 'playwright/.auth/user.json' });
```

**2. Every browser project loads that state** ([`playwright.config.js`](playwright.config.js)):

```js
{ name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE }, dependencies: ['setup'] }
```

**3. Fixtures start each test on the right page** — [`fixtures/pages.js`](fixtures/pages.js) extends `test` with `dashboardPage`, `adminPage`, `pimPage`, and `myInfoPage`. Each fixture navigates directly to its module and asserts it loaded, so specs contain **zero** login or menu boilerplate:

```js
adminPage: async ({ page }, use) => {
    const adminPage = new AdminPage(page);
    await adminPage.goto();                 // straight to /admin/viewSystemUsers
    await adminPage.expectAdminPageLoaded();
    await use(adminPage);
},
```

> **Login/logout are the exception.** `login.spec.js` opts out of the shared session (`test.use({ storageState: { cookies: [], origins: [] } })`) because it must exercise the auth flow from scratch. Logout lives here too — running it against its own fresh session means it never invalidates the shared `storageState` that the parallel tests depend on.

## Headed vs Headless Mode

### Headed Mode
- Browser UI is visible.
- Best for development and debugging.
- Slower due to UI rendering.

### Headless Mode
- Browser runs without a visible UI.
- Faster and uses fewer resources.
- Best for CI/CD and automated test execution.

### Comparison

| Feature | Headed | Headless |
|---------|---------|----------|
| Browser UI | Visible | Hidden |
| Speed | Slower | Faster |
| Debugging | Easy | More difficult |
| Resource Usage | Higher | Lower |
| Best Use | Development & Debugging | CI/CD & Automated Test Runs |

### In This Project
- **Local execution:** `headless: false` (Headed mode) for easier debugging.
- **CI/CD execution:** `headless: true` (Headless mode) using:

```javascript
headless: process.env.CI ? true : false
```

This automatically runs tests in **headed mode locally** and **headless mode in CI environments**.

---
## Reports & Debugging

An HTML report is generated on every run:

```bash
npm run report
```

On failure the suite automatically captures, under `test-results/`:

- **Screenshot** at the point of failure (`screenshot: 'only-on-failure'`)
- **Video** of the run (`video: 'retain-on-failure'`)
- **Trace** on the first retry (`trace: 'on-first-retry'`) — open with `npx playwright show-trace <trace.zip>` for a full DOM/network timeline

---

## Continuous Integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs the full suite on every push and pull request to `main` / `master`, and uploads the HTML report as a build artifact (retained 30 days).

CI runs headless automatically — `headless` is set from `process.env.CI`, so no change is needed between environments.
