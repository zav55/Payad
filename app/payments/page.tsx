"use client";

import { ArrowLeftRight, BookUser, Landmark, Pause, PenLine, Play, Plus, Repeat, SlidersHorizontal, Sparkles, Tag, Trash2, Wallet, Zap, CircleDot } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { activeFilterCount, FilterSheet, type FilterGroup, type FilterValue } from "@/components/FilterSheet";
import { BankMark, RecipientAvatar } from "@/components/ui/Avatar";
import { AccountChip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/Button";
import { Row } from "@/components/ui/Row";
import { Screen, ScreenHeader, SearchField } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { addDays, fmtDay, rs } from "@/lib/format";
import { describeSchedule } from "@/lib/schedule";
import { bankById, CATEGORY_LABEL, TODAY } from "@/lib/sample-data";
import { nextDue } from "@/lib/selectors";
import { useStore } from "@/lib/store";
import type { Rule } from "@/lib/types";

const AMOUNTS = [
  { value: "lt50", label: "Under Rs 50,000", test: (n: number) => n < 50000 },
  { value: "50to100", label: "Rs 50,000 to 1 lakh", test: (n: number) => n >= 50000 && n <= 100000 },
  { value: "gt100", label: "Over Rs 1 lakh", test: (n: number) => n > 100000 },
];

function freq(r: Rule) {
  return r.schedule.type;
}

export default function Payments() {
  const router = useRouter();
  const { state, recipient, account, actions } = useStore();
  const [q, setQ] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [f, setF] = useState<FilterValue>({});

  const groups: FilterGroup[] = [
    { key: "account", label: "Account", icon: <Landmark size={18} />, options: state.accounts.map((a) => ({ value: a.id, label: `${bankById(a.bankId)?.name} •••• ${a.last4}`, leading: <BankMark bankId={a.bankId} size={28} /> })) },
    { key: "recipient", label: "Recipient", icon: <BookUser size={18} />, options: state.recipients.map((r) => ({ value: r.id, label: r.name, leading: <RecipientAvatar r={r} size={28} /> })) },
    { key: "category", label: "Category", icon: <Tag size={18} />, options: Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value, label })) },
    { key: "frequency", label: "Frequency", icon: <Repeat size={18} />, options: [{ value: "once", label: "Once" }, { value: "weekly", label: "Weekly" }, { value: "monthly", label: "Monthly" }, { value: "custom", label: "Custom dates" }] },
    { key: "amount", label: "Amount range", icon: <Wallet size={18} />, options: AMOUNTS.map(({ value, label }) => ({ value, label })), single: true },
    { key: "status", label: "Status", icon: <CircleDot size={18} />, options: [{ value: "active", label: "Active" }, { value: "paused", label: "Paused" }], single: true },
  ];

  const filtered = useMemo(() => {
    const has = (k: string) => (f[k]?.length ?? 0) > 0;
    return state.rules.filter((r) => {
      const rec = recipient(r.recipientId);
      if (q && !`${rec?.name} ${r.notes ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (has("account") && !f.account!.includes(r.accountId)) return false;
      if (has("recipient") && !f.recipient!.includes(r.recipientId)) return false;
      if (has("category") && !f.category!.includes(rec?.category ?? "")) return false;
      if (has("frequency") && !f.frequency!.includes(freq(r))) return false;
      if (has("amount") && !AMOUNTS.find((a) => a.value === f.amount![0])?.test(r.amount)) return false;
      if (has("status") && f.status![0] !== r.status) return false;
      return true;
    });
  }, [state.rules, q, f, recipient]);

  const weekEnd = addDays(TODAY, 7);
  const monthEnd = `${TODAY.slice(0, 7)}-31`;
  const sections: { title: string; rules: { r: Rule; next?: string }[] }[] = [
    { title: "This week", rules: [] },
    { title: "This month", rules: [] },
    { title: "Later", rules: [] },
    { title: "Paused", rules: [] },
  ];
  for (const r of filtered) {
    const next = nextDue(r, TODAY);
    if (r.status === "paused") sections[3]!.rules.push({ r, next });
    else if (next && next <= weekEnd) sections[0]!.rules.push({ r, next });
    else if (next && next <= monthEnd) sections[1]!.rules.push({ r, next });
    else sections[2]!.rules.push({ r, next });
  }
  for (const s of sections) s.rules.sort((a, b) => ((a.next ?? "9") < (b.next ?? "9") ? -1 : 1));

  const nFilters = activeFilterCount(f);

  return (
    <Screen>
      <ScreenHeader
        title="Payments"
        large
        sub="Saved payments Payad reminds you about"
        right={
          <IconButton label="New payment" onClick={() => setAddOpen(true)} tone="primary">
            <Plus size={20} />
          </IconButton>
        }
      />
      <div className="mt-2 flex gap-2">
        <SearchField value={q} onChange={setQ} placeholder="Search payments" />
        <IconButton label="Filter" onClick={() => setFilterOpen(true)} className="relative">
          <SlidersHorizontal size={18} />
          {nFilters > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent-fill text-[11px] font-bold text-white">{nFilters}</span>}
        </IconButton>
      </div>
      <p className="mt-3 px-1 text-[12px] text-mute">Swipe left to pause or delete. Swipe right to make a draft now.</p>

      {sections.map(
        (s) =>
          s.rules.length > 0 && (
            <section key={s.title} className="mt-5">
              <h2 className="mb-2 px-4 text-[13px] font-medium text-mute">{s.title}</h2>
              <div className="space-y-2">
                {s.rules.map(({ r, next }) => {
                  const rec = recipient(r.recipientId);
                  return (
                    <SwipeRow
                      key={r.id}
                      right={
                        r.status === "active"
                          ? {
                              label: "Make draft now",
                              icon: <Zap size={18} />,
                              color: "var(--accent-fill)",
                              onAction: () => {
                                const id = actions.makeDraftNow(r.id);
                                router.push(r.amount > state.settings.threshold ? `/review/${id}` : `/draft/${id}`);
                              },
                            }
                          : undefined
                      }
                      left={[
                        { label: r.status === "active" ? "Pause" : "Resume", icon: r.status === "active" ? <Pause size={18} /> : <Play size={18} />, color: "#FCBA00", ink: "#0A0A0A", onAction: () => actions.toggleRule(r.id) },
                        { label: "Delete", icon: <Trash2 size={18} />, color: "var(--danger-fill)", onAction: () => router.push(`/payments/${r.id}?delete=1`) },
                      ]}
                    >
                      <button onClick={() => router.push(`/payments/${r.id}`)} className={`flex w-full items-center gap-3 bg-surface p-3 text-left ${r.status === "paused" ? "opacity-60" : ""}`}>
                        <RecipientAvatar r={rec} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-medium">{rec?.name}</span>
                          <span className="block text-[12px] text-mute">
                            {describeSchedule(r.schedule)}
                            {next && r.status === "active" && r.schedule.type !== "once" ? ` · next ${fmtDay(next)}` : ""}
                          </span>
                          <span className="mt-1 block">
                            <AccountChip account={account(r.accountId)} />
                          </span>
                        </span>
                        <span className="text-[15px] font-semibold num">{rs(r.amount)}</span>
                      </button>
                    </SwipeRow>
                  );
                })}
              </div>
            </section>
          ),
      )}
      {filtered.length === 0 && <EmptyState icon={<ArrowLeftRight size={28} />} title="No payments match" body="Try a different search or reset the filters." />}

      <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} groups={groups} value={f} onChange={setF} count={filtered.length} />

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="New payment">
        <div className="space-y-2 pb-2">
          <Row icon={<Sparkles size={20} className="text-accent" />} label="Tell the agent" sub="Type or speak in Urdu or English" chevron onClick={() => router.push("/agent")} />
          <Row icon={<PenLine size={20} />} label="Fill a form" sub="Pick each detail yourself" chevron onClick={() => router.push("/payments/new")} />
        </div>
      </Sheet>
    </Screen>
  );
}
