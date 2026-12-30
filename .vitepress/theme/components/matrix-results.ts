/** A failed test is evidence too. Only suppress the grid when every result is missing. */
export function hasRecordedResults(rows: { results: readonly string[] }[]): boolean {
  return rows.some((row) => row.results.some((status) => status === 'ok' || status === 'failed'))
}
