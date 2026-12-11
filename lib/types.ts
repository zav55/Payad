export type Lang = "en" | "ur";
export type AgentMode = "active" | "quiet" | "paused";

export type AccountType = "business" | "personal";

export interface Bank {
  id: string;
  name: string;
  short: string; // initials shown instead of a logo
  code: string; // 4-letter IBAN bank code
  color: string; // card colour, one of the inspiration 5 colours
  ink: string; // text colour on the card
  hasEmailAlerts: boolean;
}

export interface Account {
  id: string;
  bankId: string;
  title: string;
  last4: string;
  type: AccountType;
  tags: string[];
  alerts: "connected" | "not_set" | "none";
  lastAlertAt?: string;
  statements: string[]; // "2026-11"
  archived?: boolean;
}

export type RecipientCategory = "own" | "vendor" | "bill" | "subscription" | "family" | "friend";

export interface Recipient {
  id: string;
  name: string;
  category: RecipientCategory;
  kind: "bank" | "bill" | "card";
  bankId?: string;
  iban?: string;
  accountTitle?: string;
  biller?: string;
  consumerNo?: string;
  chargeDay?: number;
  createdAt: string; // ISO
}

export type Schedule =
  | { type: "once"; date: string }
  | { type: "weekly"; weekday: number }
  | { type: "monthly"; day: number | "last" }
  | { type: "custom"; dates: string[] };

export interface Rule {
  id: string;
  recipientId: string;
  accountId: string;
  amount: number;
  schedule: Schedule;
  reminderTime: string; // "10:00"
  headsUp: boolean;
  callIfNoReply: boolean;
  notes?: string;
  status: "active" | "paused";
  createdAt: string;
}

export type TaskStatus = "draft_ready" | "review" | "waiting" | "missed" | "done" | "skipped";

export interface Task {
  id: string;
  ruleId: string;
  dueDate: string;
  status: TaskStatus;
  readySince?: string;
  whatsappAt?: string;
  callAt?: string;
  calls?: number;
  reference: string;
  matched?: "matched" | "waiting";
  sentAt?: string;
  snoozedUntil?: string;
}

export type Source = "alert" | "statement" | "marked" | "receipt";

export interface HistoryItem {
  id: string;
  recipientId?: string;
  counterparty?: string; // name as the bank wrote it, when not matched to a recipient
  accountId: string;
  amount: number;
  at: string;
  source: Source;
  matched: boolean;
  ruleId?: string;
  taskId?: string;
  raw?: string;
  note?: string;
  reference?: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  who: string;
  type: "create" | "edit" | "confirm" | "review" | "safety" | "sign_in";
  action: string;
}

export interface Business {
  id: string;
  name: string;
  kind: "business" | "personal";
}

export interface Device {
  id: string;
  name: string;
  addedAt: string;
  current?: boolean;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  role: "owner" | "accountant";
}
