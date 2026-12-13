import * as fs from 'fs';
import { DataReader, DataRow, normalizeRow } from './DataReader';

/** Reads a JSON file whose root is an array of flat objects. */
export class JsonDataReader implements DataReader {
  readRows(filePath: string): DataRow[] {
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    if (!Array.isArray(parsed)) {
      throw new Error(`JSON test data must be an array of objects: ${filePath}`);
    }
    return parsed.map((item) => normalizeRow(item as Record<string, unknown>));
  }
}
