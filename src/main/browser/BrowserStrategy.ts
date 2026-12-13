import type { PlaywrightTestOptions, PlaywrightWorkerOptions } from '@playwright/test';

/** Launch-related options, which Playwright declares across both option groups. */
type LaunchOptions = PlaywrightTestOptions & PlaywrightWorkerOptions;

/** Browser engines that ship with Playwright. */
export type EngineName = 'chromium' | 'firefox' | 'webkit';

/** Branded browsers, launched through Playwright's Chromium engine using an installed channel. */
export type BrandedChannel = 'chrome' | 'msedge';

/** Options a strategy contributes to a Playwright project's `use` block. */
export type BrowserUseOptions = Partial<
  Pick<LaunchOptions, 'defaultBrowserType' | 'channel' | 'headless'>
>;

/**
 * Strategy for one browser target. Implementations describe how Playwright should launch
 * that target, so callers never branch on browser names.
 */
export interface BrowserStrategy {
  /** Name used in configuration and in the Playwright project name (ui-<name>). */
  readonly name: string;

  /** Returns the Playwright options that select this browser. */
  toUseOptions(headless: boolean): BrowserUseOptions;
}

/** Playwright's bundled engine: chromium, firefox or webkit. */
export class EngineBrowserStrategy implements BrowserStrategy {
  constructor(readonly name: EngineName) {}

  toUseOptions(headless: boolean): BrowserUseOptions {
    return { defaultBrowserType: this.name, headless };
  }
}

/** Branded Google Chrome or Microsoft Edge, installed on the machine. */
export class BrandedChromiumStrategy implements BrowserStrategy {
  constructor(readonly name: BrandedChannel) {}

  toUseOptions(headless: boolean): BrowserUseOptions {
    return { defaultBrowserType: 'chromium', channel: this.name, headless };
  }
}
