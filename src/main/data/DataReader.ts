/** Supported data formats. The value is also the file extension of a dataset. */
export type DataFormat = 'xlsx' | 'csv' | 'json';

/** One data row: column header mapped to a trimmed string value. */
export type DataRow = Record<string, string>;

/**
 * Strategy interface for reading a dataset file. Every format reader returns the same shape,
 * so tests never know which format supplied their data.
 *
 * Readers are synchronous on purpose: data-driven tests are generated while the spec file loads.
 */
export interface DataReader {
  readRows(filePath: string): DataRow[];
}

/** Converts raw parser output into string-valued rows with trimmed keys and values. */
export function normalizeRow(raw: Record<string, unknown>): DataRow {
  const row: DataRow = {};
  for (const [key, value] of Object.entries(raw)) {
    row[key.trim()] = value === null || value === undefined ? '' : String(value).trim();
  }
  return row;
}
