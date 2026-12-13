import * as XLSX from 'xlsx';
import { DataReader, DataRow, normalizeRow } from './DataReader';

/** Reads the first worksheet of an .xlsx workbook. The first row is the header. */
export class ExcelDataReader implements DataReader {
  readRows(filePath: string): DataRow[] {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error(`Workbook has no worksheets: ${filePath}`);
    }
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
      raw: false,
    });
    return rows.map(normalizeRow);
  }
}
