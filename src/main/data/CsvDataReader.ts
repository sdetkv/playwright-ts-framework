import * as fs from 'fs';
import { parse } from 'csv-parse/sync';
import { DataReader, DataRow, normalizeRow } from './DataReader';

/** Reads a CSV file. The first line is the header; a UTF-8 byte-order mark is tolerated. */
export class CsvDataReader implements DataReader {
  readRows(filePath: string): DataRow[] {
    const text = fs.readFileSync(filePath, 'utf-8');
    const records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
    }) as Record<string, unknown>[];
    return records.map(normalizeRow);
  }
}
