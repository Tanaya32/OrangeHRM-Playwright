# OrangeHRM Playwright Automation

End-to-end UI test suite for the [OrangeHRM demo application](https://opensource-demo.orangehrmlive.com/), built with [Playwright](https://playwright.dev/) and the **Page Object Model**.

The suite covers **19 tests** across Login, Dashboard, Admin, PIM, and My Info, and runs against **Chrome, Firefox, and WebKit** (57 test executions total).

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
├── pages/                       # Page Objects — locators + actions
│   ├── LoginPage.js
│   ├── DashboardPage.js
│   ├── AdminPage.js
│   ├── PIMPage.js
│   └── MyInfoPage.js
├── tests/                       # Specs — assertions only
│   ├── login.spec.js
│   ├── dashboard.spec.js
│   ├── admin.spec.js
│   ├── pim.spec.js
│   └── myinfo.spec.js
├── test-data/
│   └── loginData.json           # Externalised credentials / test data
├── playwright.config.js         # Browsers, retries, timeouts, baseURL
├── Manual testing.md            # QA fundamentals study notes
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
npx playwright install --with-deps chrome firefox webkit
```

> `chrome` (rather than plain `chromium`) is required because the `Google Chrome` project uses the **branded Chrome channel**.

---

## Running Tests

```bash
npm test                  # Full suite, all 3 browsers
npm run test:chrome       # Google Chrome only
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
npx playwright test admin.spec.js --project="Google Chrome"
npx playwright test -g "Valid Login"
```

Tests run **headed locally** (so you can watch them) and **headless on CI** automatically.

---

## Test Coverage

| Spec | Tests | What it verifies |
| --- | :---: | --- |
| `login.spec.js` | 2 | Valid login reaches the dashboard; invalid login shows `Invalid credentials` |
| `dashboard.spec.js` | 3 | Dashboard renders; Admin module opens; logout returns to the login page |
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

Which keeps the specs readable and declarative:

```js
// tests/admin.spec.js
test('Search user by invalid username shows no records', async ({ page }) => {
    const adminPage = new AdminPage(page);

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

## Configuration Notes

Two settings in [`playwright.config.js`](playwright.config.js) look unusual and are **deliberate**. Both exist because the OrangeHRM demo is a *single shared account*, not because of anything in the test code.

### 1. Serial execution — `fullyParallel: false`, `workers: 1`

The demo **invalidates concurrent sessions for the same user**. Running three browsers in parallel meant each new login killed the others' sessions, and tests would randomly bounce back to `/auth/login` mid-run.

Running one worker keeps exactly **one active session at a time**, which makes the suite deterministic.

> Pointing this suite at your own OrangeHRM instance? Set `fullyParallel: true` and remove the `workers` cap — the runtime drops dramatically.

### 2. Firefox DNS preferences

```js
launchOptions: {
    firefoxUserPrefs: {
        'network.trr.mode': 5,       // disable DNS-over-HTTPS
        'network.dns.disableIPv6': true,
    },
}
```

Firefox resolves hostnames via **DNS-over-HTTPS**, independently of the OS resolver. On networks that block DoH, this surfaces as `NS_ERROR_UNKNOWN_HOST` even though the site resolves fine everywhere else on the machine. Mode `5` forces Firefox to use the system resolver.

### 3. `retries: 2`

The public demo is rate-limited and occasionally throttles the ~19 logins a full run performs. Retries absorb these environmental blips so genuine regressions stay visible.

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
