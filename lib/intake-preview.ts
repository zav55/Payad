// UI-phase stand-in for the intake agent. It never invents anything: recipients and
// accounts are matched only against saved rows, and the result is a proposal the owner
// must Save. Phase 5 replaces this with Claude Haiku tool calls behind the same shape.

import { addDays } from "./format";
import { pickAccount } from "./pick";
import { BANKS } from "./sample-data";
import type { Account, Recipient, Schedule } from "./types";

export interface Draft {
  recipientId?: string;
  accountId?: string;
  amount?: number;
  schedule?: Schedule;
  reminderTime: string;
  pickedNote?: string;
}

export type IntakeResult =
  | { kind: "ask"; question: string; field: "recipient" | "amount" | "schedule"; choices: { label: string; value: string }[]; draft: Draft }
  | { kind: "proposal"; draft: Required<Pick<Draft, "recipientId" | "accountId" | "amount" | "schedule">> & Draft }
  | { kind: "history"; recipientIds: string[]; year?: string; month?: string }
  | { kind: "unknown" };

const WEEKDAYS: Record<string, number> = {
  sunday: 0, itwar: 0, monday: 1, peer: 1, pir: 1, tuesday: 2, mangal: 2, wednesday: 3, budh: 3,
  thursday: 4, jumerat: 4, friday: 5, jumma: 5, juma: 5, saturday: 6, hafta: 6,
};

export function parseAmount(text: string): number | undefined {
  const t = text.toLowerCase().replace(/,/g, "");
  // Look at every number: a date like "5 tareekh" is skipped, "2 lakh" is taken.
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*(lakh|lac|lakhs|crore|k|hazar|hazaar|thousand)?\b/g)) {
    const n = Number(m[1]);
    const unit = m[2];
    const mult = unit?.startsWith("la") ? 1_00_000 : unit === "crore" ? 1_00_00_000 : unit === "k" || unit?.startsWith("haz") || unit === "thousand" ? 1000 : 1;
    const v = Math.round(n * mult);
    if (v >= 100) return v;
  }
  return undefined;
}

export function parseSchedule(text: string, today: string): Schedule | undefined {
  const t = text.toLowerCase();
  for (const [w, d] of Object.entries(WEEKDAYS)) if (new RegExp(`\\b(every|har)\\s+${w}\\b`).test(t)) return { type: "weekly", weekday: d };
  const day = t.match(/(?:every|har mahine|monthly|each month)[^\d]*(\d{1,2})(?:st|nd|rd|th)?/) ?? t.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(?:tareekh|tarikh|of every month)/);
  if (day) return { type: "monthly", day: Math.min(31, Number(day[1])) };
  if (/\b(monthly|har mahine|every month)\b/.test(t)) return { type: "monthly", day: 1 };
  if (/\b(today|aaj)\b/.test(t)) return { type: "once", date: today };
  if (/\b(tomorrow|kal)\b/.test(t)) return { type: "once", date: addDays(today, 1) };
  return undefined;
}

function matchRecipients(text: string, recipients: Recipient[]): Recipient[] {
  const t = text.toLowerCase();
  const full = recipients.filter((r) => t.includes(r.name.toLowerCase()));
  if (full.length) return full;
  const words = new Set(t.split(/[^a-z؀-ۿ-]+/).filter((w) => w.length > 2));
  const BILLS: Record<string, string> = { electricity: "LESCO", bijli: "LESCO", gas: "SNGPL", internet: "PTCL" };
  for (const [w, biller] of Object.entries(BILLS)) if (words.has(w)) return recipients.filter((r) => r.biller === biller);
  return recipients.filter((r) => r.name.toLowerCase().split(/\s+/).some((p) => p.length > 2 && words.has(p.replace(/[()]/g, ""))));
}

function matchAccount(text: string, accounts: Account[]): Account | undefined {
  const t = text.toLowerCase();
  const bank = BANKS.find((b) => new RegExp(`\\b${b.name.toLowerCase().split(" ")[0]}\\b`).test(t));
  return bank ? accounts.find((a) => a.bankId === bank.id && !a.archived) : undefined;
}

export function intake(text: string, draft: Draft, recipients: Recipient[], accounts: Account[], today: string): IntakeResult {
  const t = text.toLowerCase();
  if (/(kitna|how much|what did i pay|total|kitne)/.test(t)) {
    const recs = matchRecipients(text, recipients);
    const year = t.match(/\b(20\d{2})\b/)?.[1];
    const month = /(this month|is mahine)/.test(t) ? today.slice(0, 7) : undefined;
    return { kind: "history", recipientIds: recs.map((r) => r.id), year, month };
  }

  const d: Draft = { ...draft };
  if (!d.recipientId) {
    const recs = matchRecipients(text, recipients);
    if (recs.length === 1) d.recipientId = recs[0]!.id;
    else if (recs.length > 1) {
      const first = recs[0]!.name.split(" ")[0];
      return { kind: "ask", field: "recipient", question: `Which ${first}?`, choices: recs.map((r) => ({ label: r.name, value: r.id })), draft: withAmountAndSchedule(d, text, today) };
    }
  }
  const merged = withAmountAndSchedule(d, text, today);
  const acc = matchAccount(text, accounts);
  if (acc) {
    merged.accountId = acc.id;
    merged.pickedNote = "Account as you said";
  }

  if (!merged.recipientId) {
    if (!merged.amount && !merged.schedule) return { kind: "unknown" };
    return { kind: "ask", field: "recipient", question: "Who is this payment to?", choices: recipients.slice(0, 5).map((r) => ({ label: r.name, value: r.id })), draft: merged };
  }
  if (!merged.accountId) {
    const p = pickAccount(recipients.find((r) => r.id === merged.recipientId), accounts);
    merged.accountId = p.account?.id;
    merged.pickedNote = p.note;
  }
  if (!merged.amount)
    return { kind: "ask", field: "amount", question: "How much?", choices: [10000, 25000, 50000, 100000].map((n) => ({ label: `Rs ${n.toLocaleString("en-IN")}`, value: String(n) })), draft: merged };
  if (!merged.schedule)
    return {
      kind: "ask",
      field: "schedule",
      question: "When should I remind you?",
      choices: [
        { label: "Once, tomorrow", value: "once" },
        { label: "Every month on the 1st", value: "m1" },
        { label: "Every month on the 5th", value: "m5" },
        { label: "Every Friday", value: "w5" },
      ],
      draft: merged,
    };
  return { kind: "proposal", draft: merged as Required<Pick<Draft, "recipientId" | "accountId" | "amount" | "schedule">> & Draft };
}

function withAmountAndSchedule(d: Draft, text: string, today: string): Draft {
  return { ...d, amount: d.amount ?? parseAmount(text), schedule: d.schedule ?? parseSchedule(text, today) };
}

export function scheduleChoice(v: string, today: string): Schedule {
  if (v === "once") return { type: "once", date: addDays(today, 1) };
  if (v.startsWith("m")) return { type: "monthly", day: Number(v.slice(1)) };
  return { type: "weekly", weekday: Number(v.slice(1)) };
}
