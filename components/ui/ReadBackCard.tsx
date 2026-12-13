"use client";

import { Check, ShieldCheck } from "lucide-react";
import { fmtTime, rs, rsShort } from "@/lib/format";
import { describeScheduleLong } from "@/lib/schedule";
import { needsReview } from "@/lib/rules";
import { bankById } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { Account, Recipient, Schedule } from "@/lib/types";
import { Button } from "./Button";

export interface Proposal {
  recipient?: Recipient;
  account?: Account;
  amount: number;
  schedule: Schedule;
  reminderTime: string;
  pickedNote?: string;
}

export function readBackSentence(p: Proposal): string {
  const bank = bankById(p.account?.bankId);
  const toBank = p.recipient?.bankId ? ` (${bankById(p.recipient.bankId)?.name})` : p.recipient?.biller ? ` (${p.recipient.biller})` : "";
  return `${describeScheduleLong(p.schedule)}, ${rs(p.amount)} from ${bank?.name ?? "?"} ${p.account?.type === "business" ? "Business" : "Personal"} to ${p.recipient?.name ?? "?"}${toBank}. Reminder ${fmtTime(p.reminderTime)}.`;
}

/** Read-back card: nothing saves until the owner taps Save. */
export function ReadBackCard({ p, onSave, onChange, saved }: { p: Proposal; onSave: () => void; onChange: () => void; saved?: boolean }) {
  const limit = useStore().state.settings.threshold;
  return (
    <div className="card rounded-card p-4">
      <h3 className="mb-1.5 flex items-center gap-1.5 text-[15px] font-semibold">
        <ShieldCheck size={16} className="text-accent" /> Check before saving
      </h3>
      <p className="text-[16px] leading-relaxed">{readBackSentence(p)}</p>
      {p.pickedNote && <p className="mt-2 text-[13px] text-mute">{p.pickedNote}</p>}
      {needsReview(p.amount, limit) && (
        <p className="mt-2 text-[13px] text-warn">This is over {rsShort(limit)}. Each time it&apos;s due, you&apos;ll review it in the app with your fingerprint.</p>
      )}
      {saved ? (
        <p className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-ok/10 py-2.5 text-[15px] font-medium text-ok">
          <Check size={16} strokeWidth={2.5} /> Saved
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onChange}>
            Change
          </Button>
          <Button onClick={onSave}>Save</Button>
        </div>
      )}
    </div>
  );
}
