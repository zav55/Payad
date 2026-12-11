// Sample data for the UI-first phase. Replaced by Supabase in phase 4.
// Everything is relative to a fixed "now" so screens always look the same.

import { makeIban } from "./iban";
import type {
  Account,
  AuditEntry,
  Bank,
  Business,
  Device,
  HistoryItem,
  Member,
  Recipient,
  Rule,
  Task,
} from "./types";

export const NOW = "2026-12-11T10:12:00";
export const TODAY = "2026-12-11";

export const OWNER = {
  name: "Kamran Sheikh",
  firstName: "Kamran",
  phone: "+92 300 1234567",
  email: "kamran@sheikhtraders.pk",
};

export const PAYAD_WHATSAPP = "+92 311 7292300";
export const PAYAD_CALLS = "+92 42 3829 2300";
export const FORWARD_ADDRESS = "kamran.7f3k@in.payad.io";

// Bank initials stand in for logos. Colours are flat and bright, one per bank.
export const BANKS: Bank[] = [
  { id: "meezan", name: "Meezan Bank", short: "MZ", code: "MEZN", color: "#FCBA00", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "hbl", name: "HBL", short: "HB", code: "HABB", color: "#FCF6F0", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "ubl", name: "UBL", short: "UB", code: "UNIL", color: "#1877FC", ink: "#FFFFFF", hasEmailAlerts: true },
  { id: "mcb", name: "MCB Bank", short: "MC", code: "MUCB", color: "#0A0A0A", ink: "#FFFFFF", hasEmailAlerts: false },
  { id: "alfalah", name: "Bank Alfalah", short: "BA", code: "ALFH", color: "#F7B6D2", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "allied", name: "Allied Bank", short: "AB", code: "ABPA", color: "#E8332A", ink: "#FFFFFF", hasEmailAlerts: true },
  { id: "js", name: "JS Bank", short: "JS", code: "JSBL", color: "#FCF6F0", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "bankislami", name: "BankIslami", short: "BI", code: "BKIP", color: "#FCBA00", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "faysal", name: "Faysal Bank", short: "FB", code: "FAYS", color: "#1877FC", ink: "#FFFFFF", hasEmailAlerts: true },
  { id: "askari", name: "Askari Bank", short: "AK", code: "ASCM", color: "#F7B6D2", ink: "#0A0A0A", hasEmailAlerts: true },
  { id: "scb", name: "Standard Chartered", short: "SC", code: "SCBL", color: "#0A0A0A", ink: "#FFFFFF", hasEmailAlerts: true },
  { id: "habibmetro", name: "HabibMetro", short: "HM", code: "MPBL", color: "#E8332A", ink: "#FFFFFF", hasEmailAlerts: true },
  { id: "bop", name: "Bank of Punjab", short: "BP", code: "BPUN", color: "#FCBA00", ink: "#0A0A0A", hasEmailAlerts: false },
  { id: "nbp", name: "National Bank", short: "NB", code: "NBPA", color: "#1877FC", ink: "#FFFFFF", hasEmailAlerts: false },
];

export const bankById = (id?: string) => BANKS.find((b) => b.id === id);
export const bankByCode = (code?: string) => BANKS.find((b) => b.code === code);

export const BUSINESSES: Business[] = [
  { id: "b1", name: "Sheikh Traders", kind: "business" },
  { id: "b2", name: "Sheikh Logistics", kind: "business" },
  { id: "p1", name: "Personal", kind: "personal" },
];

export const ACCOUNTS: Account[] = [
  { id: "a1", bankId: "meezan", title: "Sheikh Traders", last4: "4821", type: "business", tags: ["business", "recurring"], alerts: "connected", lastAlertAt: "2026-12-11T08:05:00", statements: ["2026-10", "2026-11"] },
  { id: "a2", bankId: "hbl", title: "Sheikh Traders", last4: "1190", type: "business", tags: ["business"], alerts: "connected", lastAlertAt: "2026-12-10T16:40:00", statements: ["2026-11"] },
  { id: "a3", bankId: "ubl", title: "Kamran Sheikh", last4: "7702", type: "personal", tags: ["personal"], alerts: "not_set", statements: [] },
  { id: "a4", bankId: "alfalah", title: "Kamran Sheikh", last4: "3356", type: "personal", tags: ["personal", "family"], alerts: "connected", lastAlertAt: "2026-12-01T11:20:00", statements: ["2026-11"] },
  { id: "a5", bankId: "mcb", title: "Sheikh Traders", last4: "6024", type: "business", tags: ["recurring", "bills"], alerts: "none", statements: ["2026-09", "2026-10", "2026-11"] },
];

export const RECIPIENTS: Recipient[] = [
  { id: "r1", name: "Ali Raza", category: "vendor", kind: "bank", bankId: "hbl", iban: makeIban("HABB", "0012345678905521"), accountTitle: "ALI RAZA", createdAt: "2026-04-08T12:00:00" },
  { id: "r2", name: "Ali Khan", category: "friend", kind: "bank", bankId: "ubl", iban: makeIban("UNIL", "0109876543210443"), accountTitle: "ALI KHAN", createdAt: "2025-11-20T12:00:00" },
  { id: "r3", name: "Al-Noor Packaging", category: "vendor", kind: "bank", bankId: "meezan", iban: makeIban("MEZN", "0001020304050918"), accountTitle: "AL NOOR PACKAGING", createdAt: "2026-12-08T15:30:00" },
  { id: "r4", name: "LESCO electricity", category: "bill", kind: "bill", biller: "LESCO", consumerNo: "04 11234 5678900", createdAt: "2025-06-02T12:00:00" },
  { id: "r5", name: "SNGPL gas", category: "bill", kind: "bill", biller: "SNGPL", consumerNo: "21877410009", createdAt: "2025-06-02T12:00:00" },
  { id: "r6", name: "Farhan Malik", category: "vendor", kind: "bank", bankId: "alfalah", iban: makeIban("ALFH", "0055667788990012"), accountTitle: "FARHAN MALIK", createdAt: "2025-01-15T12:00:00" },
  { id: "r7", name: "Ammi", category: "family", kind: "bank", bankId: "meezan", iban: makeIban("MEZN", "0002003004005007"), accountTitle: "NASREEN BIBI", createdAt: "2024-09-01T12:00:00" },
  { id: "r8", name: "My UBL Personal", category: "own", kind: "bank", bankId: "ubl", iban: makeIban("UNIL", "0109000011117702"), accountTitle: "KAMRAN SHEIKH", createdAt: "2024-09-01T12:00:00" },
  { id: "r9", name: "Bilal Ahmed", category: "vendor", kind: "bank", bankId: "allied", iban: makeIban("ABPA", "0010203040506070"), accountTitle: "BILAL AHMED", createdAt: "2026-12-11T00:12:00" },
  { id: "r10", name: "Google Workspace", category: "subscription", kind: "card", chargeDay: 14, createdAt: "2025-03-10T12:00:00" },
  { id: "r11", name: "PTCL internet", category: "bill", kind: "bill", biller: "PTCL", consumerNo: "042-35761234", createdAt: "2025-06-02T12:00:00" },
  { id: "r12", name: "Usman (driver)", category: "vendor", kind: "bank", bankId: "js", iban: makeIban("JSBL", "0000123498761200"), accountTitle: "MUHAMMAD USMAN", createdAt: "2025-08-01T12:00:00" },
];

const base = { headsUp: true, callIfNoReply: true, status: "active" as const, createdAt: "2026-01-02T10:00:00" };

export const RULES: Rule[] = [
  { ...base, id: "ru1", recipientId: "r1", accountId: "a1", amount: 200000, schedule: { type: "monthly", day: 5 }, reminderTime: "10:00", notes: "Fabric supply" },
  { ...base, id: "ru2", recipientId: "r6", accountId: "a2", amount: 350000, schedule: { type: "monthly", day: 1 }, reminderTime: "09:00", notes: "Office rent, Gulberg" },
  { ...base, id: "ru3", recipientId: "r4", accountId: "a5", amount: 48500, schedule: { type: "monthly", day: 10 }, reminderTime: "11:00" },
  { ...base, id: "ru4", recipientId: "r7", accountId: "a4", amount: 50000, schedule: { type: "monthly", day: 1 }, reminderTime: "09:00", callIfNoReply: false },
  { ...base, id: "ru5", recipientId: "r3", accountId: "a1", amount: 185000, schedule: { type: "once", date: "2026-12-11" }, reminderTime: "10:00", notes: "Carton order #2231", createdAt: "2026-12-08T15:35:00" },
  { ...base, id: "ru6", recipientId: "r12", accountId: "a3", amount: 8000, schedule: { type: "weekly", weekday: 5 }, reminderTime: "09:00", callIfNoReply: false },
  { ...base, id: "ru7", recipientId: "r5", accountId: "a5", amount: 12400, schedule: { type: "monthly", day: 15 }, reminderTime: "11:00" },
  { ...base, id: "ru8", recipientId: "r10", accountId: "a2", amount: 8600, schedule: { type: "monthly", day: 14 }, reminderTime: "10:00", callIfNoReply: false },
  { ...base, id: "ru9", recipientId: "r2", accountId: "a3", amount: 25000, schedule: { type: "once", date: "2026-12-11" }, reminderTime: "10:00", notes: "Returning loan" },
  { ...base, id: "ru10", recipientId: "r11", accountId: "a5", amount: 6999, schedule: { type: "monthly", day: 18 }, reminderTime: "11:00", status: "paused" },
  { ...base, id: "ru11", recipientId: "r8", accountId: "a1", amount: 100000, schedule: { type: "monthly", day: 11 }, reminderTime: "10:00", notes: "Monthly draw to personal" },
];

export const TASKS: Task[] = [
  { id: "t1", ruleId: "ru11", dueDate: TODAY, status: "draft_ready", readySince: "2026-12-11T10:02:00", reference: "PAYAD-0412" },
  { id: "t2", ruleId: "ru5", dueDate: TODAY, status: "review", readySince: "2026-12-11T10:04:00", reference: "PAYAD-0413" },
  { id: "t3", ruleId: "ru9", dueDate: TODAY, status: "waiting", whatsappAt: "2026-12-11T10:00:00", callAt: "2026-12-11T10:30:00", reference: "PAYAD-0414" },
  { id: "t4", ruleId: "ru3", dueDate: "2026-12-10", status: "missed", whatsappAt: "2026-12-10T11:00:00", calls: 2, reference: "PAYAD-0409" },
  { id: "t5", ruleId: "ru6", dueDate: TODAY, status: "done", sentAt: "2026-12-11T09:14:00", matched: "matched", reference: "PAYAD-0411" },
];

// ---------- history ----------

const SOURCES = ["alert", "statement", "marked", "receipt"] as const;

function hist(): HistoryItem[] {
  const out: HistoryItem[] = [];
  let n = 0;
  const push = (h: Omit<HistoryItem, "id">) => out.push({ id: `h${++n}`, ...h });
  for (let m = 0; m < 12; m++) {
    const mm = String(m + 1).padStart(2, "0");
    // Ali Raza every 5th, all of 2026
    push({ recipientId: "r1", accountId: "a1", amount: 200000, at: `2026-${mm}-05T10:14:00`, source: SOURCES[m % 4]!, matched: true, ruleId: "ru1", reference: `PAYAD-0${300 + m}`,
      raw: m % 4 === 0 ? `Dear Customer, PKR 200,000.00 transferred from A/C ****4821 to ALI RAZA HBL ****5521 on 05-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][m]}-26 10:14. Ref 88${210 + m}.` : undefined });
    if (m >= 5) {
      push({ recipientId: "r6", accountId: "a2", amount: 350000, at: `2026-${mm}-01T09:22:00`, source: m % 2 ? "alert" : "statement", matched: true, ruleId: "ru2" });
      push({ recipientId: "r7", accountId: "a4", amount: 50000, at: `2026-${mm}-01T09:40:00`, source: "alert", matched: true, ruleId: "ru4" });
      push({ recipientId: "r8", accountId: "a1", amount: 100000, at: `2026-${mm}-11T10:20:00`, source: "marked", matched: true, ruleId: "ru11" });
      if (m < 11) {
        push({ recipientId: "r4", accountId: "a5", amount: 45000 + m * 500, at: `2026-${mm}-10T12:05:00`, source: "statement", matched: true, ruleId: "ru3" });
        push({ recipientId: "r5", accountId: "a5", amount: 11000 + m * 200, at: `2026-${mm}-15T11:30:00`, source: "statement", matched: true, ruleId: "ru7" });
      }
      push({ recipientId: "r10", accountId: "a2", amount: 8600, at: `2026-${mm}-14T00:05:00`, source: "alert", matched: true, ruleId: "ru8" });
    }
  }
  // remove future-dated entries
  const cut = out.filter((h) => h.at <= NOW && !(h.ruleId === "ru11" && h.at.startsWith("2026-12-11")));
  cut.push({ id: "h900", recipientId: "r12", accountId: "a3", amount: 8000, at: "2026-12-11T09:14:00", source: "alert", matched: true, ruleId: "ru6", taskId: "t5",
    raw: "UBL: Rs.8,000 sent from A/C ****7702 to MUHAMMAD USMAN JS Bank on 11-Dec-2026 09:14. TID 55190031." });
  cut.push({ id: "h901", recipientId: "r12", accountId: "a3", amount: 8000, at: "2026-12-04T09:31:00", source: "receipt", matched: true, ruleId: "ru6" });
  cut.push({ id: "h902", counterparty: "M ASLAM", accountId: "a2", amount: 15000, at: "2026-12-09T17:48:00", source: "alert", matched: false,
    raw: "HBL Alert: PKR 15,000.00 debited from ****1190 IBFT to M ASLAM on 09/12/2026 17:48. Ref 7719203." });
  cut.push({ id: "h903", counterparty: "ZONG RECHARGE", accountId: "a3", amount: 2000, at: "2026-12-07T20:11:00", source: "statement", matched: false });
  return cut.sort((a, b) => (a.at < b.at ? 1 : -1));
}

export const HISTORY: HistoryItem[] = hist();

export const AUDIT: AuditEntry[] = [
  { id: "au1", at: "2026-12-11T10:04:00", who: "Payad", type: "review", action: "Opened high-value review: Al-Noor Packaging, Rs 1,85,000" },
  { id: "au2", at: "2026-12-11T10:02:00", who: "Kamran Sheikh", type: "confirm", action: "Said Yes on WhatsApp: My UBL Personal, Rs 1,00,000" },
  { id: "au3", at: "2026-12-11T09:14:00", who: "Kamran Sheikh", type: "confirm", action: "Marked sent: Usman (driver), Rs 8,000" },
  { id: "au4", at: "2026-12-11T00:12:00", who: "Kamran Sheikh", type: "create", action: "Added recipient Bilal Ahmed (Allied Bank)" },
  { id: "au5", at: "2026-12-10T14:31:00", who: "Payad", type: "confirm", action: "Missed after 2 calls: LESCO electricity" },
  { id: "au6", at: "2026-12-08T15:35:00", who: "Kamran Sheikh", type: "create", action: "Saved payment: Al-Noor Packaging, Rs 1,85,000 once on 11 Dec" },
  { id: "au7", at: "2026-12-08T15:30:00", who: "Kamran Sheikh", type: "create", action: "Added recipient Al-Noor Packaging (Meezan Bank)" },
  { id: "au8", at: "2026-12-02T19:02:00", who: "Kamran Sheikh", type: "sign_in", action: "Signed in on MacBook (Chrome)" },
  { id: "au9", at: "2026-11-28T12:10:00", who: "Kamran Sheikh", type: "edit", action: "Changed reminder time for Ali Raza: 11:00 → 10:00" },
  { id: "au10", at: "2026-11-20T09:00:00", who: "Kamran Sheikh", type: "safety", action: "Paused payment: PTCL internet" },
];

export const DEVICES: Device[] = [
  { id: "d1", name: "iPhone 15 (Safari)", addedAt: "2026-01-02T10:00:00", current: true },
  { id: "d2", name: "MacBook (Chrome)", addedAt: "2026-12-02T19:02:00" },
];

export const MEMBERS: Member[] = [
  { id: "m1", name: "Kamran Sheikh", phone: "+92 300 1234567", role: "owner" },
  { id: "m2", name: "Saima Iqbal", phone: "+92 321 7654321", role: "accountant" },
];

export const CATEGORY_LABEL: Record<string, string> = {
  own: "Own account",
  vendor: "Vendor",
  bill: "Bill",
  subscription: "Subscription",
  family: "Family",
  friend: "Friend",
};

export const SOURCE_LABEL: Record<string, string> = {
  alert: "Alert",
  statement: "Statement",
  marked: "Marked sent",
  receipt: "Receipt",
};

export const HIGH_VALUE = 100000;
