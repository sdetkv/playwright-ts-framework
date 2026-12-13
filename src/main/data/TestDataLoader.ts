import * as fs from 'fs';
import * as path from 'path';
import { ConfigManager } from '../config/ConfigManager';
import { DataRow } from './DataReader';
import { DataReaderFactory } from './DataReaderFactory';

/**
 * Loads a named dataset in the format selected by `data.format` (env: FW_DATA_FORMAT).
 * The file is <data.dir>/<dataset>.<format>, so switching formats needs no code change.
 */
export function loadDataset(dataset: string): DataRow[] {
  const cfg = ConfigManager.getInstance();
  const format = cfg.get('data.format', 'csv');
  const dir = ConfigManager.resolvePath(cfg.get('data.dir', 'src/test/resources/testdata'));
  const file = path.join(dir, `${dataset}.${format}`);

  if (!fs.existsSync(file)) {
    throw new Error(
      `Dataset not found: ${file}. Run "npm run generate:data" if this is the xlsx version of a CSV dataset.`,
    );
  }
  return DataReaderFactory.create(format).readRows(file);
}
