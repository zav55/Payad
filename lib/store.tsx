"use client";

// Client-side app state over the sample data. Phase 4 swaps this for Supabase queries.
// Every change writes an audit row (add-only), mirroring the rule the real backend follows.

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as S from "./sample-data";
import type { Account, AgentMode, AuditEntry, Business, HistoryItem, Lang, Recipient, Rule, Task } from "./types";
import { addDays, rs } from "./format";
import { needsReview } from "./rules";

export interface Settings {
  defaultReminder: string;
  headsUp: boolean;
  headsUpTime: string;
  callIfNoReply: boolean;
  callWait: 15 | 30 | 60;
  callTries: 1 | 2;
  quietFrom: string;
  quietTo: string;
  voiceLang: Lang;
  threshold: number;
  email: string;
  totpSet: boolean;
  /** A raised threshold waits 24 hours before it applies. */
  pendingThreshold?: { value: number; from: string };
}

export interface Toast {
  id: number;
  text: string;
  tone?: "ok" | "warn" | "danger";
}

interface ReauthRequest {
  reason: string;
  resolve: (ok: boolean) => void;
}

interface State {
  lang: Lang;
  mode: AgentMode;
  businessId: string;
  businesses: Business[];
  accounts: Account[];
  recipients: Recipient[];
  rules: Rule[];
  tasks: Task[];
  history: HistoryItem[];
  audit: AuditEntry[];
  devices: typeof S.DEVICES;
  members: typeof S.MEMBERS;
  settings: Settings;
  dismissedAlerts: string[];
}

const initial: State = {
  lang: "en",
  mode: "active",
  businessId: "b1",
  businesses: S.BUSINESSES,
  accounts: S.ACCOUNTS,
  recipients: S.RECIPIENTS,
  rules: S.RULES,
  tasks: S.TASKS,
  history: S.HISTORY,
  audit: S.AUDIT,
  devices: S.DEVICES,
  members: S.MEMBERS,
  settings: {
    defaultReminder: "10:00",
    headsUp: true,
    headsUpTime: "18:00",
    callIfNoReply: true,
    callWait: 30,
    callTries: 2,
    quietFrom: "22:00",
    quietTo: "08:00",
    voiceLang: "ur",
    threshold: S.HIGH_VALUE,
    email: S.OWNER.email,
    totpSet: false,
  },
  dismissedAlerts: [],
};

let seq = 1000;
const uid = (p: string) => `${p}${++seq}`;

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

function useStoreValue() {
  // Language is remembered on this device.
  const [state, setState] = useState<State>(() => {
    if (typeof window === "undefined") return initial;
    const saved = localStorage.getItem("payad.lang");
    return saved === "ur" || saved === "en" ? { ...initial, lang: saved } : initial;
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [reauth, setReauth] = useState<ReauthRequest | null>(null);
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  const toast = useCallback((text: string, tone?: Toast["tone"]) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  }, []);

  const log = (s: State, type: AuditEntry["type"], action: string, who = S.OWNER.name): AuditEntry[] => [
    { id: uid("au"), at: new Date().toISOString(), who, type, action },
    ...s.audit,
  ];

  const haptic = () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
  };

  /** Opens the fingerprint sheet; resolves true when confirmed. */
  const requestReauth = useCallback(
    (reason: string) => new Promise<boolean>((resolve) => setReauth({ reason, resolve })),
    [],
  );

  const helpers = useMemo(() => {
    const get = () => stateRef.current;
    return {
      recipient: (id?: string) => get().recipients.find((r) => r.id === id),
      account: (id?: string) => get().accounts.find((a) => a.id === id),
      rule: (id?: string) => get().rules.find((r) => r.id === id),
      task: (id?: string) => get().tasks.find((t) => t.id === id),
    };
  }, []);

  const ruleName = (s: State, ruleId: string) => {
    const r = s.rules.find((x) => x.id === ruleId);
    const rec = s.recipients.find((x) => x.id === r?.recipientId);
    return `${rec?.name ?? "payment"}, ${rs(r?.amount ?? 0)}`;
  };

  const actions = {
    setLang(lang: Lang) {
      localStorage.setItem("payad.lang", lang);
      setState((s) => ({ ...s, lang }));
    },
    setMode(mode: AgentMode) {
      setState((s) => ({ ...s, mode, audit: log(s, "safety", `Agent mode set to ${mode === "paused" ? "Paused (everything frozen)" : mode === "quiet" ? "Quiet" : "Active"}`) }));
    },
    async freeze() {
      setState((s) => ({ ...s, mode: "paused", audit: log(s, "safety", "Froze everything") }));
      haptic();
      toast("Everything is frozen", "danger");
    },
    async unfreeze() {
      const ok = await requestReauth("Unfreeze reminders and calls");
      if (!ok) return;
      setState((s) => ({ ...s, mode: "active", audit: log(s, "safety", "Unfroze everything") }));
      toast("Payad is active again", "ok");
    },
    setBusiness(businessId: string) {
      setState((s) => ({ ...s, businessId }));
    },
    addBusiness(name: string) {
      setState((s) => ({ ...s, businesses: [...s.businesses.filter((b) => b.kind === "business"), { id: uid("b"), name, kind: "business" as const }, ...s.businesses.filter((b) => b.kind === "personal")], audit: log(s, "create", `Added business ${name}`) }));
    },
    /** Lowering applies now. Raising needs fingerprint (caller) and applies after 24 hours. */
    setThreshold(value: number) {
      setState((s) => {
        if (value <= s.settings.threshold)
          return { ...s, settings: { ...s.settings, threshold: value, pendingThreshold: undefined }, audit: log(s, "safety", `Lowered high-value review limit to ${rs(value)}`) };
        const from = new Date(Date.now() + 24 * 3600_000).toISOString();
        return { ...s, settings: { ...s.settings, pendingThreshold: { value, from } }, audit: log(s, "safety", `Raised high-value review limit to ${rs(value)} (applies in 24 hours)`) };
      });
    },
    dismissAlert(key: string) {
      setState((s) => ({ ...s, dismissedAlerts: [...s.dismissedAlerts, key] }));
    },
    updateSettings(patch: Partial<Settings>, note?: string) {
      setState((s) => ({ ...s, settings: { ...s.settings, ...patch }, audit: note ? log(s, "edit", note) : s.audit }));
    },
    markSent(taskId: string) {
      haptic();
      setState((s) => {
        const t = s.tasks.find((x) => x.id === taskId);
        const r = s.rules.find((x) => x.id === t?.ruleId);
        if (!t || !r) return s;
        const at = new Date().toISOString();
        return {
          ...s,
          tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, status: "done", sentAt: at, matched: "waiting" } : x)),
          history: [
            { id: uid("h"), recipientId: r.recipientId, accountId: r.accountId, amount: r.amount, at, source: "marked", matched: true, ruleId: r.id, taskId, reference: t.reference },
            ...s.history,
          ],
          audit: log(s, "confirm", `Marked sent: ${ruleName(s, r.id)}`),
        };
      });
    },
    skipTask(taskId: string) {
      setState((s) => {
        const t = s.tasks.find((x) => x.id === taskId);
        return { ...s, tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, status: "skipped" } : x)), audit: log(s, "confirm", `Skipped: ${t ? ruleName(s, t.ruleId) : ""}`) };
      });
      toast("Skipped for this time");
    },
    snooze(taskId: string) {
      setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, snoozedUntil: new Date(Date.now() + 3600_000).toISOString() } : x)), audit: log(s, "confirm", "Snoozed a draft for 1 hour") }));
      toast("Snoozed for 1 hour");
    },
    /** In-app answer to a waiting reminder. "Yes" over the limit only opens review. */
    answerYes(taskId: string) {
      setState((s) => {
        const t = s.tasks.find((x) => x.id === taskId);
        const r = s.rules.find((x) => x.id === t?.ruleId);
        if (!t || !r) return s;
        const status: Task["status"] = needsReview(r.amount, s.settings.threshold) ? "review" : "draft_ready";
        return {
          ...s,
          tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, status, readySince: new Date().toISOString() } : x)),
          audit: log(s, "confirm", `Said Yes in the app: ${ruleName(s, r.id)}${status === "review" ? " (needs review)" : ""}`),
        };
      });
    },
    makeDraftNow(ruleId: string): string {
      const s0 = stateRef.current;
      const r = s0.rules.find((x) => x.id === ruleId);
      const open = s0.tasks.find((t) => t.ruleId === ruleId && ["draft_ready", "review", "waiting", "missed"].includes(t.status));
      const id = open?.id ?? uid("t");
      setState((s) => {
        if (!r) return s;
        const status: Task["status"] = needsReview(r.amount, s.settings.threshold) ? "review" : "draft_ready";
        const task: Task = { id, ruleId, dueDate: S.TODAY, status, readySince: new Date().toISOString(), reference: `PAYAD-0${seq}` };
        const tasks = open ? s.tasks.map((t) => (t.id === id ? { ...t, status, readySince: task.readySince } : t)) : [task, ...s.tasks];
        return { ...s, tasks, audit: log(s, "confirm", `Made draft now: ${ruleName(s, ruleId)}`) };
      });
      return id;
    },
    confirmReview(taskId: string) {
      haptic();
      setState((s) => {
        const t = s.tasks.find((x) => x.id === taskId);
        return {
          ...s,
          tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, status: "draft_ready", readySince: new Date().toISOString() } : x)),
          audit: log(s, "review", `High-value review done: ${t ? ruleName(s, t.ruleId) : ""}`),
        };
      });
    },
    reschedule(taskId: string) {
      setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, status: "waiting", dueDate: addDays(S.TODAY, 1), whatsappAt: undefined, callAt: undefined, calls: undefined } : x)), audit: log(s, "edit", "Rescheduled a missed payment to tomorrow") }));
      toast("Moved to tomorrow");
    },
    saveRule(rule: Rule, isNew: boolean) {
      haptic();
      setState((s) => {
        // A ready draft whose amount, recipient or account changed goes back to review if it is now over the limit.
        const old = s.rules.find((r) => r.id === rule.id);
        const changed = !isNew && !!old && (old.amount !== rule.amount || old.recipientId !== rule.recipientId || old.accountId !== rule.accountId);
        const reReview = changed && needsReview(rule.amount, s.settings.threshold);
        return {
          ...s,
          rules: isNew ? [rule, ...s.rules] : s.rules.map((r) => (r.id === rule.id ? rule : r)),
          tasks: reReview ? s.tasks.map((t) => (t.ruleId === rule.id && t.status === "draft_ready" ? { ...t, status: "review" } : t)) : s.tasks,
          audit: log(s, isNew ? "create" : "edit", `${isNew ? "Saved" : "Edited"} payment: ${s.recipients.find((x) => x.id === rule.recipientId)?.name}, ${rs(rule.amount)}`),
        };
      });
    },
    toggleRule(ruleId: string) {
      setState((s) => {
        const r = s.rules.find((x) => x.id === ruleId);
        const status = r?.status === "active" ? "paused" : "active";
        return { ...s, rules: s.rules.map((x) => (x.id === ruleId ? { ...x, status } : x)), audit: log(s, "edit", `${status === "paused" ? "Paused" : "Resumed"} payment: ${ruleName(s, ruleId)}`) };
      });
    },
    deleteRule(ruleId: string) {
      setState((s) => ({ ...s, audit: log(s, "edit", `Deleted payment: ${ruleName(s, ruleId)}`), rules: s.rules.filter((x) => x.id !== ruleId) }));
      toast("Payment deleted");
    },
    addRecipient(r: Omit<Recipient, "id" | "createdAt">): string {
      const id = uid("r");
      setState((s) => ({ ...s, recipients: [{ ...r, id, createdAt: new Date().toISOString() }, ...s.recipients], audit: log(s, "create", `Added recipient ${r.name}. Email alert sent to ${s.settings.email}`) }));
      return id;
    },
    /** Editing bank details restarts the 24-hour lock and sends the email alert again. */
    updateRecipient(id: string, r: Omit<Recipient, "id" | "createdAt">) {
      setState((s) => {
        const old = s.recipients.find((x) => x.id === id);
        const bankChanged = old && (old.iban !== r.iban || old.consumerNo !== r.consumerNo || old.bankId !== r.bankId);
        return {
          ...s,
          recipients: s.recipients.map((x) => (x.id === id ? { ...x, ...r, createdAt: bankChanged ? new Date().toISOString() : x.createdAt } : x)),
          audit: log(s, "edit", `Edited recipient ${r.name}${bankChanged ? `: account details changed, locked 24h, email alert sent to ${s.settings.email}` : ""}`),
        };
      });
    },
    deleteRecipient(id: string) {
      setState((s) => ({ ...s, audit: log(s, "edit", `Deleted recipient ${s.recipients.find((x) => x.id === id)?.name}`), recipients: s.recipients.filter((x) => x.id !== id) }));
    },
    addAccount(a: Omit<Account, "id" | "statements" | "alerts">): string {
      const id = uid("a");
      setState((s) => ({ ...s, accounts: [...s.accounts, { ...a, id, statements: [], alerts: "not_set" }], audit: log(s, "create", `Added account ${a.title} •••• ${a.last4}`) }));
      return id;
    },
    updateAccount(id: string, a: Omit<Account, "id" | "statements" | "alerts">) {
      setState((s) => ({ ...s, accounts: s.accounts.map((x) => (x.id === id ? { ...x, ...a } : x)), audit: log(s, "edit", `Edited account ${a.title} •••• ${a.last4}`) }));
    },
    archiveAccount(id: string) {
      setState((s) => ({ ...s, accounts: s.accounts.map((a) => (a.id === id ? { ...a, archived: true } : a)), audit: log(s, "edit", "Archived an account") }));
    },
    uploadStatement(accountId: string, month: string) {
      setState((s) => ({ ...s, accounts: s.accounts.map((a) => (a.id === accountId ? { ...a, statements: [...new Set([...a.statements, month])].sort() } : a)), audit: log(s, "create", `Uploaded statement for ${month}`) }));
      toast("Statement uploaded. We'll read it shortly.");
    },
    matchHistory(historyId: string, recipientId: string) {
      setState((s) => ({ ...s, history: s.history.map((h) => (h.id === historyId ? { ...h, recipientId, matched: true } : h)), audit: log(s, "edit", "Matched a bank entry to a payment") }));
      toast("Matched", "ok");
    },
    noteHistory(historyId: string, note: string) {
      setState((s) => ({ ...s, history: s.history.map((h) => (h.id === historyId ? { ...h, note } : h)), audit: log(s, "edit", "Added a note to a payment") }));
    },
    removeDevice(id: string) {
      setState((s) => ({ ...s, devices: s.devices.filter((d) => d.id !== id), audit: log(s, "safety", "Removed a device") }));
    },
    inviteAccountant(phone: string) {
      setState((s) => ({ ...s, members: [...s.members, { id: uid("m"), name: "Invited accountant", phone, role: "accountant" }], audit: log(s, "create", `Invited accountant ${phone} (view-only)`) }));
    },
    removeMember(id: string) {
      setState((s) => ({ ...s, members: s.members.filter((m) => m.id !== id), audit: log(s, "safety", "Removed a team member") }));
    },
    logEvent(type: AuditEntry["type"], action: string) {
      setState((s) => ({ ...s, audit: log(s, type, action) }));
    },
  };

  return { state, toasts, toast, reauth, setReauth, requestReauth, online, ...helpers, actions };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function PayadProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside PayadProvider");
  return v;
}
