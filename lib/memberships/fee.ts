/** Parse fee allowing 0 for scholarship/waive; reject negatives and NaN. */
export function parseFeeAmount(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  const n = parseFloat(String(value));
  if (Number.isNaN(n) || n < 0) return null;
  return n.toFixed(2);
}

export function parseFeeInteger(value: unknown): number | null {
  const s = parseFeeAmount(value);
  if (s === null) return null;
  return Math.round(parseFloat(s));
}
