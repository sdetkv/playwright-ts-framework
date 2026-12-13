import { test as base } from '@playwright/test';
import { InventoryPage } from '../../main/pages/InventoryPage';
import { LoginPage } from '../../main/pages/LoginPage';

/** Page objects injected into UI tests. Each test receives fresh instances on its own page. */
type UiFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
};

/**
 * Extended test object for UI specs. Fixtures replace the abstract BaseTest class from the
 * Java design: tests declare the pages they need instead of inheriting setup code.
 * Playwright gives each test its own isolated browser context, so tests are independent and
 * safe to run in parallel.
 */
export const test = base.extend<UiFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});

export { expect } from '@playwright/test';
