import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The product listing shown after a successful sign-in. */
export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';

  private readonly pageTitle: Locator;
  private readonly productList: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.productList = page.locator('.inventory_list');
  }

  /** Asserts that the product listing is displayed. */
  async expectLoaded(): Promise<void> {
    await this.step('Verify product inventory is displayed', async () => {
      await expect(this.pageTitle).toHaveText('Products');
      await expect(this.productList).toBeVisible();
    });
  }
}
