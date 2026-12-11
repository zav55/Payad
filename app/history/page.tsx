"use client";

import { motion } from "framer-motion";
import { BookUser, CalendarRange, ChevronLeft, ChevronRight, CircleDot, Download, History as HistoryIcon, Inbox, Landmark, MessageSquareText, SlidersHorizontal, Tag, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { activeFilterCount, FilterSheet, type FilterGroup, type FilterValue } from "@/components/FilterSheet";
import { ActivityRow } from "@/components/ui/ActivityRow";
import { BankMark, RecipientAvatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader, SearchField } from "@/components/ui/ScreenHeader";
import { historyCsv, downloadText } from "@/lib/csv";
import { addDays, fmtDay, monthName, parseDate, rs } from "@/lib/format";
import { bankById, CATEGORY_LABEL, SOURCE_LABEL, TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

const AMOUNTS = [
  { value: "lt50", label: "Under Rs 50,000", test: (n: number) => n < 50000 },
  { value: "50to100", label: "Rs 50,000 to 1 lakh", test: (n: number) => n >= 50000 && n <= 100000 },
  { value: "gt100", label: "Over Rs 1 lakh", test: (n: number) => n > 100000 },
];

export default function HistoryScreen() {
  const router = useRouter();
  const { state, recipient, account, toast, actions } = useStore();
  const [ym, setYm] = useState({ y: Number(TODAY.slice(0, 4)), m: Number(TODAY.slice(5, 7)) - 1 });
  const [q, setQ] = useState("");
  const [f, setF] = useState<FilterValue>({});
  const [filterOpen, setFilterOpen] = useState(false);
  const month = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}`;
  const isCurrent = month === TODAY.slice(0, 7);

  const groups: FilterGroup[] = [
    { key: "account", label: "Account", icon: <Landmark size={18} />, options: state.accounts.map((a) => ({ value: a.id, label: `${bankById(a.bankId)?.name} •••• ${a.last4}`, leading: <BankMark bankId={a.bankId} size={28} /> })) },
    { key: "recipient", label: "Recipient", icon: <BookUser size={18} />, options: state.recipients.map((r) => ({ value: r.id, label: r.name, leading: <RecipientAvatar r={r} size={28} /> })) },
    { key: "category", label: "Category", icon: <Tag size={18} />, options: Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value, label })) },
    { key: "source", label: "Source", icon: <Inbox size={18} />, options: Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label })) },
    { key: "amount", label: "Amount range", icon: <Wallet size={18} />, options: AMOUNTS.map(({ value, label }) => ({ value, label })), single: true },
    { key: "date", label: "Date range", icon: <CalendarRange size={18} />, single: true, options: [{ value: "1-10", label: "1st to 10th" }, { value: "11-20", label: "11th to 20th" }, { value: "21-31", label: "21st to end" }, { value: "7d", label: "Last 7 days" }] },
    { key: "status", label: "Status", icon: <CircleDot size={18} />, single: true, options: [{ value: "matched", label: "Matched" }, { value: "unmatched", label: "Unmatched" }] },
  ];

  const inMonth = useMemo(() => state.history.filter((h) => h.at.startsWith(month)), [state.history, month]);
  const list = useMemo(() => {
    const has = (k: string) => (f[k]?.length ?? 0) > 0;
    return inMonth.filter((h) => {
      const rec = recipient(h.recipientId);
      if (q && !`${rec?.name ?? h.counterparty} ${h.note ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (has("account") && !f.account!.includes(h.accountId)) return false;
      if (has("recipient") && !f.recipient!.includes(h.recipientId ?? "")) return false;
      if (has("category") && !f.category!.includes(rec?.category ?? "")) return false;
      if (has("source") && !f.source!.includes(h.source)) return false;
      if (has("amount") && !AMOUNTS.find((a) => a.value === f.amount![0])?.test(h.amount)) return false;
      if (has("status") && (f.status![0] === "matched") !== h.matched) return false;
      if (has("date")) {
        const day = parseDate(h.at).getDate();
        const v = f.date![0]!;
        if (v === "7d") {
          if (h.at.slice(0, 10) < addDays(TODAY, -7)) return false;
        } else {
          const [a, b] = v.split("-").map(Number) as [number, number];
          if (day < a || day > b) return false;
        }
      }
      return true;
    });
  }, [inMonth, q, f, recipient]);

  const total = inMonth.reduce((s, h) => s + h.amount, 0);
  const byAccount = state.accounts
    .map((a) => ({ a, sum: inMonth.filter((h) => h.accountId === a.id).reduce((s, h) => s + h.amount, 0) }))
    .filter((x) => x.sum > 0)
    .sort((x, y) => y.sum - x.sum);
  const max = Math.max(1, ...byAccount.map((x) => x.sum));
  const nFilters = activeFilterCount(f);

  const move = (d: number) => setYm((v) => ({ y: v.m + d < 0 ? v.y - 1 : v.m + d > 11 ? v.y + 1 : v.y, m: (v.m + d + 12) % 12 }));

  // Group by day
  const days: Record<string, typeof list> = {};
  for (const h of list) (days[h.at.slice(0, 10)] ??= []).push(h);

  return (
    <Screen>
      <ScreenHeader
        title="History"
        right={
          <>
            <Button size="sm" variant="secondary" icon={<MessageSquareText size={14} />} onClick={() => router.push("/agent?mode=history")}>
              Ask
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={<Download size={14} />}
              onClick={() => {
                downloadText(`payad-history-${month}.csv`, historyCsv(inMonth, recipient, account));
                actions.logEvent("create", `Exported history for ${monthName(ym.m)} ${ym.y}`);
                toast("CSV downloaded", "ok");
              }}
            >
              Export
            </Button>
          </>
        }
      />

      <section className="pt-2 text-center">
        <div className="flex items-center justify-center gap-2">
          <button aria-label="Previous month" onClick={() => move(-1)} className="grid h-10 w-10 place-items-center rounded-full bg-surface">
            <ChevronLeft size={18} />
          </button>
          <p className="min-w-[150px] text-[16px] font-medium">
            {monthName(ym.m)} {ym.y}
          </p>
          <button aria-label="Next month" disabled={isCurrent} onClick={() => move(1)} className="grid h-10 w-10 place-items-center rounded-full bg-surface disabled:opacity-30">
            <ChevronRight size={18} />
          </button>
        </div>
        <p className="mt-3 text-[13px] text-mute">Paid out {isCurrent ? "so far this month" : "this month"}</p>
        <p className="text-[44px] font-bold leading-tight num">{rs(total)}</p>
      </section>

      {byAccount.length > 0 && (
        <section className="mt-4 space-y-2.5 rounded-card bg-surface p-4">
          {byAccount.map(({ a, sum }) => {
            const bank = bankById(a.bankId);
            return (
              <div key={a.id}>
                <div className="mb-1 flex justify-between text-[13px]">
                  <span className="text-mute">
                    {bank?.name} •••• {a.last4}
                  </span>
                  <span className="num">{rs(sum)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <motion.div className="h-full rounded-full" style={{ background: bank?.color }} initial={{ width: 0 }} animate={{ width: `${(sum / max) * 100}%` }} transition={{ type: "spring", bounce: 0, duration: 0.5 }} />
                </div>
              </div>
            );
          })}
        </section>
      )}

      <div className="mt-4 flex gap-2">
        <SearchField value={q} onChange={setQ} placeholder="Search history" />
        <IconButton label="Filter" onClick={() => setFilterOpen(true)} className="relative">
          <SlidersHorizontal size={18} />
          {nFilters > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent-fill text-[11px] font-bold text-white">{nFilters}</span>}
        </IconButton>
      </div>

      {Object.entries(days).map(([day, items]) => (
        <section key={day} className="mt-5">
          <h2 className="mb-2 px-1 text-[13px] font-medium text-mute">{day === TODAY ? "Today" : fmtDay(day)}</h2>
          <div className="space-y-2">
            {items.map((h) => (
              <ActivityRow key={h.id} item={h} recipient={recipient(h.recipientId)} account={account(h.accountId)} onClick={() => router.push(`/history/${h.id}`)} />
            ))}
          </div>
        </section>
      ))}
      {list.length === 0 && <EmptyState icon={<HistoryIcon size={28} />} title={inMonth.length ? "Nothing matches" : "No payments this month"} body={inMonth.length ? "Try a different search or reset the filters." : "Payments show up here from bank alerts, statements, receipts and your Sent taps."} />}

      <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} groups={groups} value={f} onChange={setF} count={list.length} />
    </Screen>
  );
}
