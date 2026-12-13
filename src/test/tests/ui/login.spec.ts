import { allure } from 'allure-playwright';
import { ConfigManager } from '../../../main/config/ConfigManager';
import { toLoginRow } from '../../../main/data/LoginRow';
import { loadDataset } from '../../../main/data/TestDataLoader';
import { test } from '../../base/BaseTest';

const password = ConfigManager.getInstance().get('ui.password');

// One test is generated per dataset row. The dataset format is chosen by config (data.format),
// so this spec does not change when the data moves between CSV, XLSX, and JSON.
const scenarios = loadDataset('login').map(toLoginRow);

test.describe('Login', () => {
  for (const row of scenarios) {
    test(`login: ${row.scenario}`, async ({ loginPage, inventoryPage }) => {
      allure.feature('Authentication');
      allure.story('Login');
      allure.severity(row.expectedOutcome === 'success' ? 'blocker' : 'critical');

      await loginPage.open();
      await loginPage.loginAs(row.username, password);

      if (row.expectedOutcome === 'success') {
        await inventoryPage.expectLoaded();
      } else {
        await loginPage.expectErrorMessage(row.expectedMessage);
      }
    });
  }
});
