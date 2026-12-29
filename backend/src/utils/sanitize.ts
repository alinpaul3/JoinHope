/**
 * Light text sanitization utilities to trim whitespace, strip ASCII control characters,
 * and deduplicate/normalize tag lists without mutating legitimate punctuation or accents.
 */
export function sanitizeText(value: string): string {
  // Remove non-printable ASCII control chars except newline (\n) and tab (\t)
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function sanitizeOptionalText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const cleaned = sanitizeText(value);
  return cleaned.length > 0 ? cleaned : null;
}

export function sanitizeStringArray(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of values) {
    const cleaned = sanitizeText(raw);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }

  return result;
}
