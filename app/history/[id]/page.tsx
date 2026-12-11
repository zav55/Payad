"use client";

import { AlertCircle, Link2, StickyNote } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Chip, SourceBadge } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListPicker } from "@/components/ui/InlinePicker";
import { Group, Row } from "@/components/ui/Row";
import { inputCls, Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Sheet } from "@/components/ui/Sheet";
import { fmtDate, fmtTime, rs } from "@/lib/format";
import { bankById, CATEGORY_LABEL } from "@/lib/sample-data";
import { describeSchedule } from "@/lib/schedule";
import { useStore } from "@/lib/store";

export default function TransactionDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, recipient, account, rule, actions } = useStore();
  const [matchOpen, setMatchOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const h = state.history.find((x) => x.id === id);
  const [note, setNote] = useState(h?.note ?? "");

  if (!h)
    return (
      <Screen>
        <ScreenHeader back title="Payment" />
        <EmptyState title="Payment not found" />
      </Screen>
    );

  const rec = recipient(h.recipientId);
  const acc = account(h.accountId);
  const r = rule(h.ruleId);
  const name = rec?.name ?? h.counterparty ?? "Unknown";

  return (
    <Screen>
      <ScreenHeader back title="" />
      <section className="flex flex-col items-center text-center">
        <RecipientAvatar r={rec} name={name} size={64} />
        <h1 className="mt-3 text-[20px] font-semibold">{name}</h1>
        <p className="mt-1 text-[40px] font-bold leading-tight num">{rs(h.amount)}</p>
        <p className="text-[14px] text-mute">
          {fmtDate(h.at)} · {fmtTime(h.at)}
        </p>
        <div className="mt-3 flex gap-2">
          <SourceBadge source={h.source} />
          {h.matched ? <Chip tone="ok">Matched ✓</Chip> : <Chip tone="warn">Not matched</Chip>}
        </div>
      </section>

      {!h.matched && (
        <div className="mt-5 flex gap-3 rounded-row border border-warn/30 bg-warn/10 p-4 text-[14px] text-warn">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>We found this in your bank alerts but it doesn&apos;t match any payment you saved. Match it so your totals are right.</p>
        </div>
      )}

      <Group className="mt-5">
        <Row label="From" value={`${bankById(acc?.bankId)?.name} •••• ${acc?.last4}`} />
        <Row label="To" value={rec ? `${rec.name}${rec.bankId ? ` · ${bankById(rec.bankId)?.short}` : ""}` : h.counterparty} />
        {rec && <Row label="Category" value={CATEGORY_LABEL[rec.category]} />}
        {h.reference && <Row label="Reference" value={h.reference} />}
        {r && <Row icon={<Link2 size={18} />} label="Saved payment" sub={describeSchedule(r.schedule)} chevron onClick={() => router.push(`/payments/${r.id}`)} />}
        {h.note && <Row icon={<StickyNote size={18} />} label="Note" sub={h.note} />}
      </Group>

      <Group title="Source" className="mt-6">
        {h.source === "alert" && (
          <div className="rounded-row bg-surface p-4">
            <p className="mb-2 text-[12px] text-mute">Bank alert email, as received</p>
            <p className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink/90">{h.raw ?? `${bankById(acc?.bankId)?.name}: PKR ${h.amount.toLocaleString("en-US")}.00 transferred from A/C ****${acc?.last4} on ${fmtDate(h.at)} ${fmtTime(h.at)}.`}</p>
          </div>
        )}
        {h.source === "statement" && (
          <div className="rounded-row bg-surface p-4">
            <p className="mb-2 text-[12px] text-mute">Statement line ({fmtDate(h.at).slice(-8)})</p>
            <p className="font-mono text-[13px] num">
              {h.at.slice(0, 10)} IBFT/{(rec?.accountTitle ?? h.counterparty ?? "").slice(0, 14)} DR {h.amount.toLocaleString("en-US")}.00
            </p>
          </div>
        )}
        {h.source === "receipt" && (
          <div className="rounded-row bg-surface p-4">
            <p className="mb-2 text-[12px] text-mute">Receipt you added</p>
            <div className="grid h-40 place-items-center rounded-xl border border-dashed border-line bg-bg/50 text-[13px] text-mute">Receipt image</div>
          </div>
        )}
        {h.source === "marked" && <Row label="You tapped “I've sent it”" value={fmtTime(h.at)} />}
      </Group>

      <div className="mt-6 grid grid-cols-2 gap-2">
        {!h.matched && (
          <Button icon={<Link2 size={16} />} onClick={() => setMatchOpen(true)}>
            Match to a payment
          </Button>
        )}
        <Button variant="secondary" icon={<StickyNote size={16} />} onClick={() => setNoteOpen(true)} className={h.matched ? "col-span-2" : ""}>
          {h.note ? "Edit note" : "Add note"}
        </Button>
      </div>

      <Sheet open={matchOpen} onClose={() => setMatchOpen(false)} title="Who was this to?">
        <ListPicker
          searchable
          value=""
          onChange={(rid) => {
            actions.matchHistory(h.id, rid);
            setMatchOpen(false);
          }}
          options={state.recipients.map((x) => ({ value: x.id, label: x.name, sub: CATEGORY_LABEL[x.category], leading: <RecipientAvatar r={x} size={32} /> }))}
        />
      </Sheet>
      <Sheet open={noteOpen} onClose={() => setNoteOpen(false)} title="Note">
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={inputCls + " h-auto py-3"} placeholder="e.g. Advance for January order" autoFocus />
        <Button
          block
          className="mt-3"
          onClick={() => {
            actions.noteHistory(h.id, note);
            setNoteOpen(false);
          }}
        >
          Save note
        </Button>
      </Sheet>
    </Screen>
  );
}
