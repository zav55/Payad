import { addDays } from "./format";
import { nextDates } from "./schedule";
import type { HistoryItem, Rule, Task } from "./types";

export const OPEN_STATUSES: Task["status"][] = ["draft_ready", "review", "waiting", "missed"];

/** Total paid out in a month ("2026-12"), optionally for one account. */
export function paidInMonth(history: HistoryItem[], month: string, accountId?: string): number {
  return history.filter((h) => h.at.startsWith(month) && (!accountId || h.accountId === accountId)).reduce((s, h) => s + h.amount, 0);
}

export interface Upcoming {
  rule: Rule;
  date: string;
}

/** Active rules due in the next `days` days (after today), soonest first. */
export function upcoming(rules: Rule[], today: string, days = 7): Upcoming[] {
  const from = addDays(today, 1);
  const to = addDays(today, days);
  const out: Upcoming[] = [];
  for (const r of rules) {
    if (r.status !== "active") continue;
    for (const d of nextDates(r.schedule, from, 5)) if (d <= to) out.push({ rule: r, date: d });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** The next due date for a rule from today (inclusive). */
export function nextDue(rule: Rule, today: string): string | undefined {
  return nextDates(rule.schedule, today, 1)[0];
}
