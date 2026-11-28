const DATE_LENGTH = 10;

/** Formats a timestamp as a calendar date, for example 2026-03-14. */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, DATE_LENGTH);
}

/** Formats a number as text. A missing number becomes empty text. */
export function formatNumber(value: number | null): string {
  return value === null ? "" : String(value);
}

/** Formats a yes-or-no value as the word a person reads. */
export function formatYesNo(value: boolean): string {
  return value ? "Yes" : "No";
}
