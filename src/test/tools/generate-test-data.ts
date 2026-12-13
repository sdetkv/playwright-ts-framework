import * as path from 'path';
import * as XLSX from 'xlsx';
import { ConfigManager } from '../../main/config/ConfigManager';
import { CsvDataReader } from '../../main/data/CsvDataReader';

/** Datasets to convert. Each must exist as <name>.csv in the data directory. */
const DATASETS = ['login'];

/**
 * Generates <dataset>.xlsx from <dataset>.csv. The CSV is the source of truth, so the Excel,
 * CSV, and JSON versions carry the same rows. Runs automatically before `npm test`.
 */
function main(): void {
  const cfg = ConfigManager.getInstance();
  const dir = ConfigManager.resolvePath(cfg.get('data.dir', 'src/test/resources/testdata'));
  const reader = new CsvDataReader();

  for (const dataset of DATASETS) {
    const rows = reader.readRows(path.join(dir, `${dataset}.csv`));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), dataset);
    XLSX.writeFile(workbook, path.join(dir, `${dataset}.xlsx`));
    console.log(`Wrote ${rows.length} row(s) to ${dataset}.xlsx`);
  }
}

main();
