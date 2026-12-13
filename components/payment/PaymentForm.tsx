"use client";

import { Bell, CalendarDays, Clock, Landmark, Lock, PhoneCall, Plus, StickyNote, User, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BankMark, RecipientAvatar } from "@/components/ui/Avatar";
import { AmountText } from "@/components/ui/AmountText";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ClockPicker, DateGrid, ListPicker } from "@/components/ui/InlinePicker";
import { Keypad } from "@/components/ui/Keypad";
import { ReadBackCard } from "@/components/ui/ReadBackCard";
import { ExpandRow, Row } from "@/components/ui/Row";
import { Segmented } from "@/components/ui/Segmented";
import { Sheet, SheetBar } from "@/components/ui/Sheet";
import { Toggle } from "@/components/ui/Toggle";
import { newId } from "@/lib/id";
import { fmtDay, fmtTime, rs, rsShort } from "@/lib/format";
import { pickAccount } from "@/lib/pick";
import { needsReview, unlockHoursLeft } from "@/lib/rules";
import { describeSchedule } from "@/lib/schedule";
import { bankById, CATEGORY_LABEL, NOW, TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { Rule, Schedule } from "@/lib/types";

type Open = "to" | "from" | "when" | "time" | null;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** New / edit payment (inspiration 1 rows with inline pickers). */
export function PaymentForm({ existing }: { existing?: Rule }) {
  const router = useRouter();
  const { state, recipient, account, actions, requestReauth } = useStore();
  const blank = {
    recipientId: "",
    accountId: "",
    amount: 0,
    schedule: { type: "monthly", day: 1 } as Schedule,
    reminderTime: state.settings.defaultReminder,
    headsUp: state.settings.headsUp,
    callIfNoReply: state.settings.callIfNoReply,
    notes: "",
  };
  const [d, setD] = useState(existing ? { ...existing, notes: existing.notes ?? "" } : blank);
  const [open, setOpen] = useState<Open>(existing ? null : "to");
  const [keypad, setKeypad] = useState(false);
  const [amountStr, setAmountStr] = useState(existing ? String(existing.amount) : "");
  const [pickNote, setPickNote] = useState("");
  const [readBack, setReadBack] = useState(false);
  const [saved, setSaved] = useState(false);

  const rec = recipient(d.recipientId);
  const acc = account(d.accountId);
  const toggleOpen = (k: Open) => setOpen(open === k ? null : k);
  const sched = d.schedule;
  const repeat = sched.type !== "once";
  const ready = d.recipientId && d.accountId && d.amount > 0 && (sched.type !== "custom" || sched.dates.length > 0);

  const chooseRecipient = (id: string) => {
    const r = recipient(id);
    const p = pickAccount(r, state.accounts);
    setD((x) => ({ ...x, recipientId: id, accountId: p.account?.id ?? x.accountId }));
    setPickNote(p.note);
    setOpen(null);
  };

  const save = async () => {
    const editing = !!existing;
    if (editing || needsReview(d.amount, state.settings.threshold)) {
      const ok = await requestReauth(editing ? "Confirm changes to this payment" : `Save a payment of ${rs(d.amount)}`);
      if (!ok) return;
    }
    const rule: Rule = {
      id: existing?.id ?? newId("ru"),
      recipientId: d.recipientId,
      accountId: d.accountId,
      amount: d.amount,
      schedule: d.schedule,
      reminderTime: d.reminderTime,
      headsUp: d.headsUp,
      callIfNoReply: d.callIfNoReply,
      notes: d.notes || undefined,
      status: existing?.status ?? "active",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    actions.saveRule(rule, !editing);
    setSaved(true);
    setTimeout(() => router.replace(`/payments/${rule.id}`), 700);
  };

  const whenValue =
    sched.type === "once" ? fmtDay(sched.date) : describeSchedule(sched);
  const lockLeft = rec ? unlockHoursLeft(rec.createdAt, NOW) : 0;

  return (
    <div className="space-y-2 pb-28">
      <ExpandRow icon={<User size={18} />} label="To" value={rec ? rec.name : <span className="text-mute">Choose</span>} open={open === "to"} onToggle={() => toggleOpen("to")}>
        <ListPicker
          searchable
          value={d.recipientId}
          onChange={chooseRecipient}
          options={state.recipients.map((r) => ({ value: r.id, label: r.name, sub: `${CATEGORY_LABEL[r.category]}${r.bankId ? ` · ${bankById(r.bankId)?.name}` : r.biller ? ` · ${r.biller}` : ""}`, leading: <RecipientAvatar r={r} size={32} /> }))}
          footer={
            <button onClick={() => router.push("/recipients/new")} className="mt-1 flex h-11 w-full items-center gap-2 rounded-xl px-3 text-[15px] text-accent">
              <Plus size={18} /> Add new recipient
            </button>
          }
        />
      </ExpandRow>
      {lockLeft > 0 && (
        <p className="flex items-center gap-2 rounded-2xl bg-warn/10 px-4 py-2.5 text-[13px] text-warn">
          <Lock size={14} /> New recipient. You can save now; drafts unlock in {lockLeft}h.
        </p>
      )}

      <ExpandRow
        icon={<Landmark size={18} />}
        label="From"
        value={acc ? `${bankById(acc.bankId)?.short} •••• ${acc.last4}` : <span className="text-mute">Picked for you</span>}
        open={open === "from"}
        onToggle={() => toggleOpen("from")}
      >
        <ListPicker
          value={d.accountId}
          onChange={(id) => {
            setD((x) => ({ ...x, accountId: id }));
            setPickNote("Changed by you");
            setOpen(null);
          }}
          options={state.accounts.filter((a) => !a.archived).map((a) => ({ value: a.id, label: `${bankById(a.bankId)?.name} •••• ${a.last4}`, sub: `${a.title} · ${a.type === "business" ? "Business" : "Personal"}`, leading: <BankMark bankId={a.bankId} size={32} /> }))}
        />
      </ExpandRow>
      {pickNote && acc && <p className="px-4 text-[12px] text-accent">{pickNote}</p>}

      <Row
        icon={<Wallet size={18} />}
        label="Amount"
        value={d.amount ? <span className="text-ink">{rs(d.amount)}</span> : <span className="text-mute">Enter</span>}
        onClick={() => setKeypad(true)}
        chevron
      />

      <ExpandRow icon={<CalendarDays size={18} />} label="When" value={whenValue} open={open === "when"} onToggle={() => toggleOpen("when")}>
        <Segmented
          className="mb-3"
          value={repeat ? "repeat" : "once"}
          onChange={(v) => setD((x) => ({ ...x, schedule: v === "once" ? { type: "once", date: TODAY } : { type: "monthly", day: 1 } }))}
          options={[
            { value: "once", label: "Once" },
            { value: "repeat", label: "Repeat" },
          ]}
        />
        {sched.type === "once" && <DateGrid value={sched.date} min={TODAY} onChange={(date) => setD((x) => ({ ...x, schedule: { type: "once", date } }))} />}
        {repeat && (
          <>
            <div className="mb-3 flex gap-2">
              {(["weekly", "monthly", "custom"] as const).map((t) => (
                <Chip
                  key={t}
                  active={sched.type === t}
                  onClick={() => setD((x) => ({ ...x, schedule: t === "weekly" ? { type: "weekly", weekday: 1 } : t === "monthly" ? { type: "monthly", day: 1 } : { type: "custom", dates: [] } }))}
                >
                  {t === "weekly" ? "Weekly" : t === "monthly" ? "Monthly" : "Custom dates"}
                </Chip>
              ))}
            </div>
            {sched.type === "weekly" && (
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((w, i) => (
                  <button key={w} onClick={() => setD((x) => ({ ...x, schedule: { type: "weekly", weekday: i } }))} className={`h-11 rounded-xl text-[13px] ${sched.weekday === i ? "bg-accent-fill text-on-accent font-semibold text-white" : "bg-surface-2 text-mute"}`}>
                    {w}
                  </button>
                ))}
              </div>
            )}
            {sched.type === "monthly" && (
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => setD((x) => ({ ...x, schedule: { type: "monthly", day: n } }))} className={`h-10 rounded-xl text-[14px] num ${sched.day === n ? "bg-accent-fill text-on-accent font-semibold text-white" : "bg-surface-2 text-mute"}`}>
                    {n}
                  </button>
                ))}
                <button onClick={() => setD((x) => ({ ...x, schedule: { type: "monthly", day: "last" } }))} className={`col-span-4 h-10 rounded-xl text-[13px] ${sched.day === "last" ? "bg-accent-fill text-on-accent font-semibold text-white" : "bg-surface-2 text-mute"}`}>
                  Last day
                </button>
                {typeof sched.day === "number" && sched.day > 28 && <p className="col-span-7 mt-1 text-[12px] text-mute">In shorter months we remind you on the last day.</p>}
              </div>
            )}
            {sched.type === "custom" && (
              <>
                <DateGrid min={TODAY} onChange={(date) => setD((x) => (x.schedule.type === "custom" ? { ...x, schedule: { type: "custom", dates: x.schedule.dates.includes(date) ? x.schedule.dates.filter((y) => y !== date) : [...x.schedule.dates, date].sort() } } : x))} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sched.dates.map((dt) => (
                    <Chip key={dt} tone="brand">
                      {fmtDay(dt)}
                    </Chip>
                  ))}
                  {sched.dates.length === 0 && <p className="text-[12px] text-mute">Tap dates to add them.</p>}
                </div>
              </>
            )}
          </>
        )}
      </ExpandRow>

      <ExpandRow icon={<Clock size={18} />} label="Reminder time" value={fmtTime(d.reminderTime)} open={open === "time"} onToggle={() => toggleOpen("time")}>
        <ClockPicker value={d.reminderTime} onChange={(t) => setD((x) => ({ ...x, reminderTime: t }))} />
      </ExpandRow>

      <Row icon={<Bell size={18} />} label="Heads-up day before" right={<Toggle label="Heads-up day before" on={d.headsUp} onChange={(v) => setD((x) => ({ ...x, headsUp: v }))} />} />
      <Row icon={<PhoneCall size={18} />} label="Call if no reply" right={<Toggle label="Call if no reply" on={d.callIfNoReply} onChange={(v) => setD((x) => ({ ...x, callIfNoReply: v }))} />} />
      <div className="flex gap-3 rounded-row bg-surface px-4 py-3">
        <StickyNote size={18} className="mt-1 shrink-0 text-mute" />
        <textarea value={d.notes} onChange={(e) => setD((x) => ({ ...x, notes: e.target.value }))} placeholder="Notes (optional)" rows={2} className="flex-1 resize-none bg-transparent text-[15px] outline-none placeholder:text-mute" />
      </div>

      {/* Bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-line bg-bg/85 px-4 backdrop-blur-xl pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <SheetBar
          left={
            <Button
              variant="ghost"
              onClick={() => {
                setD(existing ? { ...existing, notes: existing.notes ?? "" } : blank);
                setAmountStr(existing ? String(existing.amount) : "");
                setPickNote("");
              }}
            >
              Reset all
            </Button>
          }
          right={
            <Button block size="lg" disabled={!ready} onClick={() => setReadBack(true)}>
              Save
            </Button>
          }
        />
      </div>

      {/* Full-screen keypad (inspiration 5) */}
      <Sheet
        open={keypad}
        onClose={() => setKeypad(false)}
        title="Amount"
        full
        footer={
          <Button
            block
            size="lg"
            disabled={!Number(amountStr)}
            onClick={() => {
              setD((x) => ({ ...x, amount: Number(amountStr) }));
              setKeypad(false);
            }}
          >
            Done
          </Button>
        }
      >
        <div className="flex h-full flex-col">
          {rec && (
            <div className="mx-auto mb-2 flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-[13px]">
              <RecipientAvatar r={rec} size={22} /> To {rec.name}
            </div>
          )}
          <div className="flex min-h-[170px] flex-1 flex-col items-center justify-center">
            {Number(amountStr) ? <AmountText amount={Number(amountStr)} lang={state.lang} size="xl" both={state.lang === "ur"} /> : <p className="text-[52px] font-bold text-mute/40 num">Rs 0</p>}
            {needsReview(Number(amountStr), state.settings.threshold) && <Chip tone="warn" className="mt-3">Over {rsShort(state.settings.threshold)}: in-app review each time</Chip>}
          </div>
          <div className="mb-3 flex justify-center gap-2">
            {[10000, 50000, 100000, 200000].map((n) => (
              <Chip key={n} onClick={() => setAmountStr(String(n))}>
                {rs(n).replace("Rs ", "")}
              </Chip>
            ))}
          </div>
          <Keypad value={amountStr} onChange={setAmountStr} />
        </div>
      </Sheet>

      {/* Read-back before saving */}
      <Sheet open={readBack} onClose={() => setReadBack(false)} title="Check before saving">
        <div className="pb-2">
          <ReadBackCard
            p={{ recipient: rec, account: acc, amount: d.amount, schedule: d.schedule, reminderTime: d.reminderTime, pickedNote: pickNote }}
            saved={saved}
            onChange={() => setReadBack(false)}
            onSave={save}
          />
        </div>
      </Sheet>
    </div>
  );
}
