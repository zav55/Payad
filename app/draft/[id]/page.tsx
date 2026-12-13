"use client";

import { AlarmClock, Camera, Lock, Pencil, Smartphone } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AmountText } from "@/components/ui/AmountText";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { SuccessScreen } from "@/components/ui/SuccessScreen";
import { rs } from "@/lib/format";
import { t } from "@/lib/i18n";
import { unlockHoursLeft } from "@/lib/rules";
import { NOW } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import { FromCard, sendSteps, ToCard } from "@/components/payment/DraftParts";

export default function Draft() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, task, rule, recipient, account, actions, toast } = useStore();
  const [sent, setSent] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const tk = task(id);
  const r = rule(tk?.ruleId);
  const rec = recipient(r?.recipientId);
  const acc = account(r?.accountId);
  const L = (k: string) => t(state.lang, k);

  useEffect(() => {
    if (tk?.status === "review") router.replace(`/review/${id}`);
  }, [tk?.status, id, router]);

  const receiptInput = (
    <input
      ref={fileRef}
      type="file"
      accept="image/*,.pdf"
      className="sr-only"
      onChange={(e) => {
        if (e.target.files?.length) {
          actions.logEvent("create", `Added receipt for ${rec?.name}`);
          toast("Receipt added. We'll read it shortly.", "ok");
        }
      }}
    />
  );

  if (sent)
    return (
      <>
        {receiptInput}
        <SuccessScreen
          title="Marked as sent"
          body="We'll confirm when your bank's alert arrives."
          actions={
            <>
              <Button block size="lg" variant="outline" className="!border-white/40 !text-white" icon={<Camera size={18} />} onClick={() => fileRef.current?.click()}>
                Add receipt
              </Button>
              <Button block size="lg" className="!bg-yellow !text-black" onClick={() => router.push("/inbox")}>
                Done
              </Button>
            </>
          }
        />
      </>
    );

  if (!tk || !r)
    return (
      <Screen nav={false}>
        <ScreenHeader back title="Draft" />
        <EmptyState title="This draft isn't here any more" body="It may have been sent or skipped already." action={<Button onClick={() => router.push("/inbox")}>Go to Inbox</Button>} />
      </Screen>
    );

  const closed = tk.status === "done" || tk.status === "skipped";
  // New recipients are locked for 24 hours before any payment to them.
  const lockLeft = rec ? unlockHoursLeft(rec.createdAt, NOW) : 0;

  return (
    <Screen nav={false} className="pb-36">
      <ScreenHeader back title={<span className="text-mute">Draft · {tk.reference}</span>} />

      <section className="pb-6 pt-6">
        <AmountText amount={r.amount} lang={state.lang} size="xl" both={state.lang === "ur"} />
      </section>

      <p className="mb-2 px-1 text-[13px] text-mute">{L("From")}</p>
      <FromCard acc={acc} />

      <p className="mb-2 mt-4 px-1 text-[13px] text-mute">{L("To")}</p>
      <ToCard rec={rec} />

      <div className="mt-4 grid grid-cols-2 gap-2">
        <CopyButton text={String(r.amount)} label={L("Copy amount")} />
        {rec?.kind === "bank" ? <CopyButton text={rec.iban ?? ""} label={L("Copy IBAN")} /> : <CopyButton text={rec?.consumerNo ?? ""} label="Copy consumer no." />}
        <CopyButton text={rec?.accountTitle ?? rec?.name ?? ""} label={L("Copy name")} />
        <CopyButton text={tk.reference} label={L("Copy reference")} />
      </div>

      <div className="mt-4 flex gap-3 rounded-row border border-accent/30 bg-accent/10 p-4 text-[15px]">
        <Smartphone size={20} className="mt-0.5 shrink-0 text-accent" />
        <p>{sendSteps(acc, rec)}</p>
      </div>
      <p className="mt-2 px-1 text-[12px] text-mute">Payad never sends money and never asks for your OTP. You send it yourself.</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Button variant="secondary" size="sm" className="!h-11" icon={<Pencil size={14} />} onClick={() => router.push(`/payments/${r.id}/edit`)}>
          {L("Change")}
        </Button>
        <Button variant="secondary" size="sm" className="!h-11" icon={<Camera size={14} />} onClick={() => fileRef.current?.click()}>
          Receipt
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="!h-11"
          icon={<AlarmClock size={14} />}
          onClick={() => {
            actions.snooze(tk.id);
            router.push("/inbox");
          }}
        >
          Snooze 1h
        </Button>
      </div>
      {receiptInput}

      {/* Bottom bar (inspiration 1 layout) */}
      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-line bg-bg/85 px-4 backdrop-blur-xl pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        {closed ? (
          <p className="py-3 text-center text-[15px] text-mute">This payment is already {tk.status === "done" ? "marked as sent" : "skipped"}.</p>
        ) : lockLeft > 0 ? (
          <p className="rounded-full bg-warn/10 py-3 text-center text-[14px] text-warn">
            <Lock size={14} className="mr-1 inline" /> New recipient. Unlocks in {lockLeft}h.
          </p>
        ) : (
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                actions.skipTask(tk.id);
                router.push("/inbox");
              }}
            >
              {L("Skip")}
            </Button>
            <Button
              block
              size="lg"
              onClick={() => {
                actions.markSent(tk.id);
                setSent(true);
              }}
            >
              {L("I've sent it")} · {rs(r.amount)}
            </Button>
          </div>
        )}
      </div>
    </Screen>
  );
}
