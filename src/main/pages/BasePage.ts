import { test, type Page } from '@playwright/test';

/**
 * Base class for page objects. Subclasses keep their locators private and expose
 * intent-level actions. Every public action runs inside a named Playwright step, which
 * appears as a step in the Allure report.
 */
export abstract class BasePage {
  /** Path relative to the configured baseURL. */
  abstract readonly path: string;

  protected constructor(protected readonly page: Page) {}

  /** Navigates to this page's path. */
  async open(): Promise<void> {
    await this.step(`Open ${this.path}`, async () => {
      await this.page.goto(this.path);
    });
  }

  /** Runs `body` inside a named step (the TypeScript equivalent of Allure's @Step). */
  protected step<T>(name: string, body: () => Promise<T>): Promise<T> {
    return test.step(name, body);
  }
}
