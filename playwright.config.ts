import { defineConfig, type Project } from '@playwright/test';
import { BrowserFactory } from './src/main/browser/BrowserFactory';
import { ConfigManager } from './src/main/config/ConfigManager';

/**
 * Playwright configuration. This is the TypeScript equivalent of testng.xml and testng-api.xml:
 *  - Each selected browser becomes a project named ui-<browser>. Projects run side by side.
 *  - The "api" project runs the API specs and launches no browser.
 *  - The `suite` key (env: FW_SUITE) selects ui, api, or all.
 *  - Parallelism comes from fullyParallel (tests within a file) and from the worker count.
 */
const cfg = ConfigManager.getInstance();
const suite = cfg.get('suite', 'all');
const headless = cfg.getBoolean('headless', true);

if (!['ui', 'api', 'all'].includes(suite)) {
  throw new Error(`Invalid suite "${suite}". Use ui, api, or all.`);
}

const projects: Project[] = [];

if (suite === 'ui' || suite === 'all') {
  for (const browser of BrowserFactory.fromConfig()) {
    projects.push({
      name: `ui-${browser.name}`,
      testMatch: /[\\/]tests[\\/]ui[\\/].+\.spec\.ts$/,
      use: { ...browser.toUseOptions(headless), baseURL: cfg.baseUrl('ui') },
    });
  }
}

if (suite === 'api' || suite === 'all') {
  projects.push({
    name: 'api',
    testMatch: /[\\/]tests[\\/]api[\\/].+\.spec\.ts$/,
  });
}

const workersSetting = cfg.get('workers', '50%');

export default defineConfig({
  testDir: ConfigManager.resolvePath('src/test/tests'),
  fullyParallel: true,
  workers: workersSetting.endsWith('%') ? workersSetting : Number(workersSetting),
  retries: cfg.getNumber('retries', 1),
  forbidOnly: !!process.env.CI,
  timeout: cfg.getNumber('testTimeoutMs', 60000),
  expect: { timeout: 10000 },
  outputDir: 'test-results',
  reporter: [
    ['list'],
    ['allure-playwright', { outputFolder: 'allure-results', detail: true, suiteTitle: false }],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects,
});
