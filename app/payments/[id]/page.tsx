"use client";

import { Bell, Clock, Landmark, Pause, Pencil, PhoneCall, Play, StickyNote, Trash2, Zap } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip, SourceBadge } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Group, Row } from "@/components/ui/Row";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { Toggle } from "@/components/ui/Toggle";
import { fmtDate, fmtDay, fmtTime, rs } from "@/lib/format";
import { describeSchedule, nextDates } from "@/lib/schedule";
import { bankById, TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

export default function RuleDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, rule, recipient, account, actions } = useStore();
  const [confirmDelete, setConfirmDelete] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("delete"));
  const r = rule(id);
  if (!r)
    return (
      <Screen>
        <ScreenHeader back title="Payment" />
        <EmptyState title="This payment was deleted" action={<Button onClick={() => router.push("/payments")}>Back to Payments</Button>} />
      </Screen>
    );

  const rec = recipient(r.recipientId);
  const acc = account(r.accountId);
  const next = r.status === "active" ? nextDates(r.schedule, TODAY, 3) : [];
  const past = state.history.filter((h) => h.ruleId === r.id).slice(0, 6);

  return (
    <Screen>
      <ScreenHeader
        back
        title=""
        right={
          <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => router.push(`/payments/${r.id}/edit`)}>
            Edit
          </Button>
        }
      />
      <section className="flex flex-col items-center pt-2 text-center">
        <RecipientAvatar r={rec} size={64} />
        <h1 className="mt-3 text-[22px] font-bold">{rec?.name}</h1>
        <p className="mt-1 text-[36px] font-bold leading-tight num">{rs(r.amount)}</p>
        <p className="text-[14px] text-mute">{describeSchedule(r.schedule)}</p>
        {r.status === "paused" && <Chip tone="warn" className="mt-2">Paused</Chip>}
        {next.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {next.map((d, i) => (
              <span key={d} className={`rounded-full px-3 py-1.5 text-[13px] num ${i === 0 ? "bg-accent/20 text-ink" : "bg-surface text-mute"}`}>
                {fmtDay(d)}
              </span>
            ))}
          </div>
        )}
      </section>

      <Group className="mt-6">
        <Row icon={<Landmark size={18} />} label="From account" value={`${bankById(acc?.bankId)?.name} •••• ${acc?.last4}`} />
        <Row icon={<Clock size={18} />} label="Reminder time" value={fmtTime(r.reminderTime)} />
        <Row icon={<Bell size={18} />} label="Heads-up day before" right={<Toggle label="Heads-up day before" on={r.headsUp} onChange={(v) => actions.saveRule({ ...r, headsUp: v }, false)} />} />
        <Row icon={<PhoneCall size={18} />} label="Call if no reply" right={<Toggle label="Call if no reply" on={r.callIfNoReply} onChange={(v) => actions.saveRule({ ...r, callIfNoReply: v }, false)} />} />
        <Row icon={<StickyNote size={18} />} label="Notes" sub={r.notes || "No notes"} />
      </Group>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {r.status === "active" && (
          <Button
            icon={<Zap size={16} />}
            onClick={() => {
              const tid = actions.makeDraftNow(r.id);
              router.push(r.amount > state.settings.threshold ? `/review/${tid}` : `/draft/${tid}`);
            }}
          >
            Make draft now
          </Button>
        )}
        <Button variant="secondary" icon={r.status === "active" ? <Pause size={16} /> : <Play size={16} />} onClick={() => actions.toggleRule(r.id)}>
          {r.status === "active" ? "Pause" : "Resume"}
        </Button>
      </div>

      <Group title="Last payments" className="mt-7">
        {past.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">No payments yet.</p>}
        {past.map((h) => (
          <Row key={h.id} label={fmtDate(h.at)} sub={<SourceBadge source={h.source} />} value={rs(h.amount)} chevron onClick={() => router.push(`/history/${h.id}`)} />
        ))}
      </Group>

      <Button block variant="ghost" className="mt-6 !text-danger" icon={<Trash2 size={16} />} onClick={() => setConfirmDelete(true)}>
        Delete payment
      </Button>

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this payment?">
        <p className="text-center text-[15px] text-mute">
          Payad will stop reminding you about {rs(r.amount)} to {rec?.name}. Past history stays.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 pb-2">
          <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              actions.deleteRule(r.id);
              router.replace("/payments");
            }}
          >
            Delete
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}
