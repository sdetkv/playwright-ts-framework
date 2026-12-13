# Playwright TypeScript Test Framework

UI (Page Object Model) and API testing with Playwright, TypeScript, and Allure.

## Prerequisites

- Node.js 20 or later
- Java 17 or later, needed only to generate the Allure HTML report (allure-commandline runs on the JVM)

## Setup

```bash
npm install
npx playwright install            # on Linux, use: npx playwright install --with-deps
npm run typecheck                 # optional: confirms the project compiles
```

## Running tests

| Task | macOS / Linux (bash, zsh) | Windows (PowerShell) |
|---|---|---|
| Full suite, default config | `npm test` | `npm test` |
| API suite only | `FW_SUITE=api npm test` | `$env:FW_SUITE="api"; npm test` |
| One browser project | `npx playwright test --project=ui-firefox` | `npx playwright test --project=ui-firefox` |
| Override browsers | `FW_BROWSERS=firefox,webkit npm test` | `$env:FW_BROWSERS="firefox,webkit"; npm test` |
| Override data format | `FW_DATA_FORMAT=json npm test` | `$env:FW_DATA_FORMAT="json"; npm test` |
| Override environment | `FW_ENV=staging npm test` | `$env:FW_ENV="staging"; npm test` |
| Headed browser | `FW_HEADLESS=false npm test` | `$env:FW_HEADLESS="false"; npm test` |
| Single test by name | `npx playwright test -g "locked"` | `npx playwright test -g "locked"` |
| Generate Excel data | `npm run generate:data` | `npm run generate:data` |
| Generate Allure report | `npm run report:generate` | `npm run report:generate` |
| Open Allure report | `npm run report:open` | `npm run report:open` |
| Open a trace | `npx playwright show-trace test-results/<dir>/trace.zip` | `npx playwright show-trace test-results\<dir>\trace.zip` |

Environment variables set inline apply only to that command. In PowerShell, `$env:NAME` persists for the session until you clear it.

Browsers available in configuration: `chromium`, `firefox`, `webkit`, `chrome`, `msedge`. The branded `chrome` and `msedge` require those browsers to be installed on the machine.

## Configuration precedence

1. Environment variable `FW_<KEY>` (`.` and `-` become `_`, upper-cased)
2. `src/test/resources/config.properties` (or the file named by `FW_CONFIG_FILE`)
3. Default in code

## Data-driven testing

The login scenarios live in `src/test/resources/testdata/` as `login.csv`, `login.json`, and `login.xlsx`. The format is chosen by `data.format` in config. Edit `login.csv`, then run `npm run generate:data` to rebuild the Excel file. Each row becomes its own test, and rows run in parallel.

## Reports and artifacts

- Allure results are written to `allure-results/`.
- Screenshots, traces, and videos for failures are written to `test-results/`.
- API requests and responses are attached to each API test as JSON.
- Logs are written to `logs/`, with one file per worker.

## Adding tests

- New page: extend `BasePage` in `src/main/pages`, keep locators private, and expose intent methods.
- New API resource: extend `BaseApiService` in `src/main/api`, pass the resource path, and add a fixture in `BaseApiTest.ts`.
- New UI fixture: add the page to `UiFixtures` in `BaseTest.ts`.
- New dataset: add `<name>.csv`, add `<name>` to `DATASETS` in `generate-test-data.ts`, and call `loadDataset('<name>')` in the spec.
