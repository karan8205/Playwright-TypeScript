# Playwright TypeScript Automation Framework

A production-grade Playwright automation framework built with **TypeScript**, featuring:
- 🌍 Dynamic multi-environment support (QA / Dev) via `.env` files
- 📋 JSON-driven test data
- 🏗️ Page Object Model (POM) architecture
- 🔌 Custom Playwright fixtures
- 🔄 Auto-retry (5 retries on failure)
- 📸 Screenshot on failure, attached to HTML report
- 📊 HTML + JSON reporters

---

## Project Structure

```
karan-playwright/
├── .env.qa                        # QA environment variables
├── .env.dev                       # Dev environment variables
├── playwright.config.ts           # Playwright configuration
├── package.json
├── tsconfig.json
│
├── data/
│   └── users.json                 # Test credentials (keyed by env)
│
├── src/
│   ├── pages/                     # Page Object Model classes
│   │   ├── BasePage.ts            # Abstract base with common actions
│   │   └── LoginPage.ts           # OrangeHRM Login page POM
│   │
│   ├── fixtures/
│   │   └── index.ts               # Custom test fixtures + before/after hooks
│   │
│   ├── helpers/
│   │   └── LoginHelper.ts         # Orchestrates login with POM + data
│   │
│   └── utils/
│       ├── EnvUtils.ts            # Environment URL resolver
│       ├── JsonReader.ts          # JSON data reader
│       └── ScreenshotUtils.ts     # Screenshot capture & report attachment
│
└── tests/
    └── specs/
        └── login.spec.ts          # Login test specifications (6 tests)
```

---

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Install Playwright Browsers
```bash
npx playwright install
```

---

## Running Tests

### Run on QA Environment
```bash
# Windows PowerShell
$env:ENV="qa"; npx playwright test

# Windows CMD
set ENV=qa && npx playwright test

# npm script (uses cross-env)
npm run test:qa
```

### Run on Dev Environment
```bash
# Windows PowerShell
$env:ENV="dev"; npx playwright test

# npm script
npm run test:dev
```

### Run in Headed Mode (see browser)
```bash
npm run test:headed:qa
npm run test:headed:dev
```

### View HTML Report
```bash
npm run report
# or
npx playwright show-report
```

---

## Environment Configuration

| File      | ENV value | URL                                          |
|-----------|-----------|----------------------------------------------|
| `.env.qa` | `qa`      | `https://opensource-demo.orangehrmlive.com/` |
| `.env.dev`| `dev`     | `https://opensource-demo.orangehrmlive.com/` |

The `playwright.config.ts` dynamically loads `.env.<ENV>` based on the `ENV` environment variable.

---

## Test Data

Located in `data/users.json`:
```json
{
  "qa":  { "userName": "Admin", "password": "admin123", "role": "Administrator" },
  "dev": { "userName": "Admin", "password": "admin123", "role": "Administrator" }
}
```

Credentials are selected automatically based on the active `ENV`.

---

## Retry & Failure Handling

| Setting               | Value              |
|-----------------------|--------------------|
| Retries on failure    | **5 times**        |
| Screenshot on failure | ✅ Auto-captured   |
| Video on failure      | ✅ Retained        |
| Trace on first retry  | ✅ Enabled         |
| Attached to report    | ✅ Yes             |

---

## Test Cases

| ID   | Description                                      |
|------|--------------------------------------------------|
| TC01 | Login page loads and displays correctly          |
| TC02 | Successful login with JSON credentials           |
| TC03 | Error shown on invalid password                  |
| TC04 | Validation error for empty username              |
| TC05 | Forgot Password navigation                       |
| TC06 | Login via LoginHelper (orchestrated flow)        |
