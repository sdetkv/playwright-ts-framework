import { CsvDataReader } from './CsvDataReader';
import { DataFormat, DataReader } from './DataReader';
import { ExcelDataReader } from './ExcelDataReader';
import { JsonDataReader } from './JsonDataReader';

/** One reader instance per format. Readers are stateless, so they are shared. */
const READERS: Record<DataFormat, DataReader> = {
  xlsx: new ExcelDataReader(),
  csv: new CsvDataReader(),
  json: new JsonDataReader(),
};

/** Factory that returns the reader for a format name. */
export class DataReaderFactory {
  static create(format: string): DataReader {
    const reader = READERS[format.trim().toLowerCase() as DataFormat];
    if (!reader) {
      throw new Error(`Unsupported data format "${format}". Use xlsx, csv or json.`);
    }
    return reader;
  }
}
