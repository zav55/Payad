"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Check, Fingerprint, Lock } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { FromCard, ToCard } from "@/components/payment/DraftParts";
import { AmountText } from "@/components/ui/AmountText";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { ago, daysBetween, fmtDate, rs } from "@/lib/format";
import { NOW } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

function ConfirmRow({ label, detail, on, onToggle }: { label: string; detail: string; on: boolean; onToggle: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onToggle}
      role="checkbox"
      aria-checked={on}
      className={cx("flex w-full items-center gap-3 rounded-row border p-4 text-left transition-colors", on ? "border-p2/50 bg-p2/10" : "border-line bg-surface")}
    >
      <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2", on ? "border-p2 bg-p2 text-[#04201d]" : "border-line")}>{on && <Check size={16} strokeWidth={3} />}</span>
      <span className="flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        <span className="block text-[13px] text-mute">{detail}</span>
      </span>
    </motion.button>
  );
}

export default function Review() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, task, rule, recipient, account, actions, requestReauth } = useStore();
  const [ticks, setTicks] = useState({ amount: false, recipient: false, account: false });
  const tk = task(id);
  const r = rule(tk?.ruleId);
  const rec = recipient(r?.recipientId);
  const acc = account(r?.accountId);

  if (!tk || !r || !rec)
    return (
      <Screen nav={false}>
        <ScreenHeader back title="Review" />
        <EmptyState title="Nothing to review here" body="This payment may already be reviewed." action={<Button onClick={() => router.push("/inbox")}>Go to Inbox</Button>} />
      </Screen>
    );

  const ageDays = daysBetween(rec.createdAt, NOW);
  const hoursOld = (new Date(NOW).getTime() - new Date(rec.createdAt).getTime()) / 3_600_000;
  const locked = hoursOld < 24;
  const isNew = ageDays < 7;
  const all = ticks.amount && ticks.recipient && ticks.account;

  const confirm = async () => {
    const ok = await requestReauth(`Approve ${rs(r.amount)} to ${rec.name}`);
    if (!ok) return;
    actions.confirmReview(tk.id);
    router.replace(`/draft/${tk.id}`);
  };

  return (
    <Screen nav={false} className="pb-40">
      <ScreenHeader back title={<span className="flex items-center gap-1.5"><Lock size={15} className="text-danger" /> High-value review</span>} />

      <section className="pb-5 pt-5">
        <AmountText amount={r.amount} lang={state.lang} size="xl" both />
      </section>

      {isNew && (
        <div className="mb-4 flex gap-3 rounded-row border border-danger/50 bg-danger/15 p-4 text-[#ffd0da]" role="alert">
          <AlertTriangle size={22} className="mt-0.5 shrink-0 text-danger" />
          <div>
            <p className="text-[15px] font-semibold">New recipient: added {ago(rec.createdAt, NOW)}</p>
            <p className="mt-0.5 text-[13px]">Fraud often uses newly added payees. Call {rec.name} on a number you already know before sending.</p>
          </div>
        </div>
      )}

      <p className="mb-2 px-1 text-[13px] text-mute">From</p>
      <FromCard acc={acc} />
      <p className="mb-2 mt-4 px-1 text-[13px] text-mute">To</p>
      <ToCard rec={rec} />
      <p className="mt-2 px-1 text-[13px] text-mute">
        Recipient added {fmtDate(rec.createdAt)} ({ago(rec.createdAt, NOW)})
      </p>

      <h2 className="mb-2 mt-6 px-1 text-[15px] font-semibold">Tap each one to confirm</h2>
      <div className="space-y-2">
        <ConfirmRow label="Amount is right" detail={rs(r.amount)} on={ticks.amount} onToggle={() => setTicks((x) => ({ ...x, amount: !x.amount }))} />
        <ConfirmRow label="Recipient is right" detail={`${rec.name}${rec.accountTitle ? ` · ${rec.accountTitle}` : ""}`} on={ticks.recipient} onToggle={() => setTicks((x) => ({ ...x, recipient: !x.recipient }))} />
        <ConfirmRow label="Account is right" detail={`From •••• ${acc?.last4}`} on={ticks.account} onToggle={() => setTicks((x) => ({ ...x, account: !x.account }))} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] space-y-1 border-t border-line/60 bg-bg/90 px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        {locked ? (
          <p className="rounded-full bg-warn/10 py-3 text-center text-[14px] text-warn">
            <Lock size={14} className="mr-1 inline" /> New recipient. Unlocks in {Math.ceil(24 - hoursOld)}h.
          </p>
        ) : (
          <Button block size="lg" disabled={!all} onClick={confirm} icon={<Fingerprint size={20} />}>
            Confirm with fingerprint
          </Button>
        )}
        <Button block variant="ghost" onClick={() => router.push(`/payments/${r.id}/edit`)}>
          Not right? Change
        </Button>
      </div>
    </Screen>
  );
}
