import { test as base } from '@playwright/test';
import { ConfigManager } from '../../main/config/ConfigManager';
import { PostsApiService } from '../../main/api/PostsApiService';

/** API services injected into API tests. */
type ApiFixtures = {
  postsApi: PostsApiService;
};

/**
 * Extended test object for API specs. Each test gets its own APIRequestContext, which is
 * disposed in a finally block after the test, so no client state leaks between tests or workers.
 */
export const test = base.extend<ApiFixtures>({
  postsApi: async ({ playwright }, use) => {
    const cfg = ConfigManager.getInstance();
    const context = await playwright.request.newContext({
      baseURL: cfg.baseUrl('api'),
      timeout: cfg.getNumber('apiTimeoutMs', 15000),
    });
    try {
      await use(new PostsApiService(context));
    } finally {
      await context.dispose();
    }
  },
});

export { expect } from '@playwright/test';
