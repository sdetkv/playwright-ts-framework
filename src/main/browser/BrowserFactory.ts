import { ConfigManager } from '../config/ConfigManager';
import {
  BrandedChromiumStrategy,
  BrowserStrategy,
  EngineBrowserStrategy,
} from './BrowserStrategy';

/**
 * Factory that converts browser names into strategies. Names are validated here and nowhere else.
 */
export class BrowserFactory {
  /** Creates the strategy for one browser name. Throws on unsupported names. */
  static create(name: string): BrowserStrategy {
    const key = name.trim().toLowerCase();
    if (key === 'chromium' || key === 'firefox' || key === 'webkit') {
      return new EngineBrowserStrategy(key);
    }
    if (key === 'chrome' || key === 'msedge') {
      return new BrandedChromiumStrategy(key);
    }
    throw new Error(`Unsupported browser "${name}". Use chromium, firefox, webkit, chrome or msedge.`);
  }

  /** Creates one strategy per browser listed in the `browsers` configuration key. */
  static fromConfig(): BrowserStrategy[] {
    return ConfigManager.getInstance()
      .getList('browsers', 'chromium')
      .map((name) => BrowserFactory.create(name));
  }
}
