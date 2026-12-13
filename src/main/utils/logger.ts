import * as fs from 'fs';
import * as path from 'path';
import log4js, { type Logger } from 'log4js';
import { ConfigManager } from '../config/ConfigManager';

let configured = false;

/**
 * Returns a named logger. The appenders are configured once per process, on first use.
 * Each Playwright worker writes its own rolling file, so parallel workers never interleave
 * writes into a single file.
 */
export function getLogger(category: string): Logger {
  if (!configured) {
    configure();
    configured = true;
  }
  return log4js.getLogger(category);
}

function configure(): void {
  const cfg = ConfigManager.getInstance();
  const logDir = ConfigManager.resolvePath(cfg.get('log.dir', 'logs'));
  fs.mkdirSync(logDir, { recursive: true });

  // Playwright sets TEST_WORKER_INDEX in every worker process; the main process has no index.
  const workerId = process.env.TEST_WORKER_INDEX ?? 'main';

  log4js.configure({
    appenders: {
      console: { type: 'console' },
      rollingFile: {
        type: 'file',
        filename: path.join(logDir, `framework-worker-${workerId}.log`),
        maxLogSize: 10 * 1024 * 1024,
        backups: 5,
        compress: true,
        layout: { type: 'pattern', pattern: '%d{ISO8601} %-5p [%c] %m' },
      },
    },
    categories: {
      default: {
        appenders: ['console', 'rollingFile'],
        level: cfg.get('log.level', 'info'),
      },
    },
  });
}
