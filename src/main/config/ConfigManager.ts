import * as fs from 'fs';
import * as path from 'path';

/**
 * Single access point for configuration. No other class reads config files or process.env.
 *
 * Resolution order for a key such as `ui.password` (highest precedence first):
 *   1. Environment variable FW_UI_PASSWORD (FW_ + key, '.' and '-' become '_', upper-cased).
 *      This is the Node equivalent of JVM -D overrides. Set it inline for one run, e.g.
 *      `FW_BROWSERS=firefox npm test` (macOS/Linux) or `$env:FW_BROWSERS="firefox"; npm test` (PowerShell).
 *   2. src/test/resources/config.properties, or the file named by FW_CONFIG_FILE.
 *   3. The default supplied by the caller.
 */
export class ConfigManager {
  /** Absolute path of the project root, independent of the current working directory. */
  static readonly projectRoot: string = path.resolve(__dirname, '..', '..', '..');

  private static instance?: ConfigManager;
  private readonly properties: Map<string, string>;

  private constructor(filePath: string) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Configuration file not found: ${filePath}`);
    }
    this.properties = ConfigManager.parseProperties(fs.readFileSync(filePath, 'utf-8'));
  }

  /** Returns the process-wide configuration instance, loading it on first use. */
  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      const file =
        process.env.FW_CONFIG_FILE ??
        path.join(ConfigManager.projectRoot, 'src', 'test', 'resources', 'config.properties');
      ConfigManager.instance = new ConfigManager(ConfigManager.resolvePath(file));
    }
    return ConfigManager.instance;
  }

  /** Resolves a path against the project root unless it is already absolute. */
  static resolvePath(p: string): string {
    return path.isAbsolute(p) ? p : path.join(ConfigManager.projectRoot, p);
  }

  /** Maps a property key to its environment-variable name, e.g. "ui.baseUrl" -> "FW_UI_BASEURL". */
  static toEnvName(key: string): string {
    return 'FW_' + key.replace(/[.\-]/g, '_').toUpperCase();
  }

  /** Returns a string value, or the default, or throws when neither exists. */
  get(key: string, defaultValue?: string): string {
    const fromEnv = process.env[ConfigManager.toEnvName(key)];
    if (fromEnv !== undefined && fromEnv.trim() !== '') {
      return fromEnv.trim();
    }
    const fromFile = this.properties.get(key);
    if (fromFile !== undefined && fromFile !== '') {
      return fromFile;
    }
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(
      `Missing required configuration key "${key}". Set it in config.properties or ${ConfigManager.toEnvName(key)}.`,
    );
  }

  getBoolean(key: string, defaultValue: boolean): boolean {
    return this.get(key, String(defaultValue)).toLowerCase() === 'true';
  }

  getNumber(key: string, defaultValue: number): number {
    const raw = this.get(key, String(defaultValue));
    const value = Number(raw);
    if (Number.isNaN(value)) {
      throw new Error(`Configuration "${key}" must be numeric, got "${raw}"`);
    }
    return value;
  }

  /** Splits a comma-separated value into trimmed, non-empty items. */
  getList(key: string, defaultValue: string): string[] {
    return this.get(key, defaultValue)
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  activeEnvironment(): string {
    return this.get('env', 'prod');
  }

  /** Base URL of the UI or API service for the active environment. */
  baseUrl(service: 'ui' | 'api'): string {
    return this.get(`${this.activeEnvironment()}.${service}.baseUrl`);
  }

  private static parseProperties(text: string): Map<string, string> {
    const map = new Map<string, string>();
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line === '' || line.startsWith('#') || line.startsWith('!')) {
        continue;
      }
      const separator = line.indexOf('=');
      if (separator < 0) {
        continue;
      }
      map.set(line.slice(0, separator).trim(), line.slice(separator + 1).trim());
    }
    return map;
  }
}
