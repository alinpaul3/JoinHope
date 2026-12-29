/**
 * Returns 00:00:00.000 UTC for the current calendar day.
 * Because HTML date inputs store YYYY-MM-DD as midnight UTC, comparing deadlines
 * against start-of-today keeps the entire deadline day open for applications.
 */
export function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function isDeadlinePassed(deadline: Date): boolean {
  return deadline.getTime() < startOfTodayUtc().getTime();
}
