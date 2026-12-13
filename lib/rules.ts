/** Over the threshold (default Rs 1,00,000), a "yes" only opens the in-app review. Exactly the threshold is a normal draft. */
export function needsReview(amount: number, threshold: number): boolean {
  return amount > threshold;
}

/** Hours until a new recipient unlocks (24-hour lock). 0 when unlocked. */
export function unlockHoursLeft(createdAtIso: string, nowIso: string): number {
  const h = (new Date(nowIso).getTime() - new Date(createdAtIso).getTime()) / 3_600_000;
  // A recipient added "after" now (clock skew, or the fixed sample "now") is still only 24h away.
  return h >= 24 ? 0 : Math.min(24, Math.ceil(24 - h));
}
