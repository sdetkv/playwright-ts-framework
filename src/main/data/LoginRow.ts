import { DataRow } from './DataReader';

/** Outcome a login scenario expects: success, a locked-out account, or an unknown user. */
export type ExpectedOutcome = 'success' | 'locked' | 'invalid';

/** Typed login scenario built from one data row. */
export interface LoginRow {
  scenario: string;
  username: string;
  expectedOutcome: ExpectedOutcome;
  expectedMessage: string;
}

const OUTCOMES: readonly ExpectedOutcome[] = ['success', 'locked', 'invalid'];

/**
 * Validates one raw row and converts it to a LoginRow. Fails fast on bad data so an
 * error in a dataset never produces a misleading test result.
 */
export function toLoginRow(row: DataRow, index: number): LoginRow {
  const rowNumber = index + 2; // +1 for zero-based index, +1 for the header line
  if (!row.scenario) {
    throw new Error(`login dataset row ${rowNumber}: "scenario" is required`);
  }
  const outcome = row.expectedOutcome as ExpectedOutcome;
  if (!OUTCOMES.includes(outcome)) {
    throw new Error(
      `login dataset row ${rowNumber}: expectedOutcome must be one of ${OUTCOMES.join(', ')}, got "${row.expectedOutcome}"`,
    );
  }
  return {
    scenario: row.scenario,
    username: row.username,
    expectedOutcome: outcome,
    expectedMessage: row.expectedMessage,
  };
}
