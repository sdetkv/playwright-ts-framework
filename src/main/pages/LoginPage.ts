import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The sign-in screen of the sample application. Locators are private to this class. */
export class LoginPage extends BasePage {
  readonly path = '/';

  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  /** Signs in with the given credentials. */
  async loginAs(username: string, password: string): Promise<void> {
    await this.step(`Sign in as "${username}"`, async () => {
      await this.usernameInput.fill(username);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
    });
  }

  /** Asserts that the error banner shows exactly the expected text. Playwright retries until it matches. */
  async expectErrorMessage(message: string): Promise<void> {
    await this.step('Verify login error message', async () => {
      await expect(this.errorMessage).toHaveText(message);
    });
  }
}
