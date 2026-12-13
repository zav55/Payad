"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Clock, Inbox as InboxIcon, Lock, MessageCircle, Phone, PhoneMissed } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RecipientAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { AccountChip, Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { Segmented } from "@/components/ui/Segmented";
import { fmtDay, fmtTime, rs, rsShort } from "@/lib/format";
import { TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/types";

type Tab = "send" | "review" | "waiting" | "missed" | "done";

const TABS: { value: Tab; label: string; status: Task["status"] }[] = [
  { value: "send", label: "To send", status: "draft_ready" },
  { value: "review", label: "Review", status: "review" },
  { value: "waiting", label: "Waiting", status: "waiting" },
  { value: "missed", label: "Missed", status: "missed" },
  { value: "done", label: "Done", status: "done" },
];

const EMPTY: Record<Tab, { title: string; body: string }> = {
  send: { title: "Nothing to send", body: "When you say Yes to a reminder, the draft shows up here." },
  review: { title: "Nothing to review", body: "Payments over your review limit wait here for your fingerprint." },
  waiting: { title: "No one waiting on you", body: "Reminders you haven't answered yet show up here." },
  missed: { title: "Nothing missed", body: "Good. Payments you didn't answer after 2 calls would show here." },
  done: { title: "Nothing done yet today", body: "Payments you've sent today show up here, with their match status." },
};

export default function Inbox() {
  const router = useRouter();
  const { state, recipient, account, rule, actions } = useStore();
  const [tab, setTab] = useState<Tab>(() => {
    const q = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("tab") : null;
    return (TABS.find((x) => x.value === q)?.value ?? "send") as Tab;
  });

  const status = TABS.find((x) => x.value === tab)!.status;
  const list = state.tasks.filter((x) => x.status === status && (tab !== "done" || x.dueDate === TODAY || x.sentAt?.startsWith(TODAY)));
  const counts = Object.fromEntries(TABS.filter((x) => x.value !== "done").map((x) => [x.value, state.tasks.filter((y) => y.status === x.status).length])) as Record<Tab, number>;

  return (
    <Screen>
      <ScreenHeader title="Inbox" large sub="Drafts and reminders waiting on you" />
      <Segmented className="mt-2" value={tab} onChange={setTab} options={TABS} counts={counts} />

      <div className="mt-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {list.map((task) => {
            const r = rule(task.ruleId);
            const rec = recipient(r?.recipientId);
            const acc = account(r?.accountId);
            const open = () => router.push(task.status === "review" ? `/review/${task.id}` : `/draft/${task.id}`);
            return (
              <motion.article
                key={task.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="rounded-card bg-surface p-4"
              >
                <button onClick={tab === "send" || tab === "review" ? open : undefined} className="flex w-full items-center gap-3 text-left">
                  <RecipientAvatar r={rec} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[16px] font-semibold">
                      {rec?.name}
                      {tab === "review" && <Lock size={14} className="text-danger" />}
                    </p>
                    <div className="mt-1">
                      <AccountChip account={acc} />
                    </div>
                  </div>
                  <p className="text-[18px] font-bold num">{rs(r?.amount ?? 0)}</p>
                </button>

                <div className="mt-3 flex items-center gap-2 text-[13px] text-mute">
                  {tab === "send" && (
                    <>
                      <Clock size={14} /> Ready since {fmtTime(task.readySince ?? "")}
                    </>
                  )}
                  {tab === "review" && (
                    <>
                      <Lock size={14} /> Over {rsShort(state.settings.threshold)}. Review with your fingerprint first.
                    </>
                  )}
                  {tab === "waiting" && (
                    <>
                      <MessageCircle size={14} /> {task.whatsappAt ? `WhatsApp sent ${fmtTime(task.whatsappAt)}` : `Reminder on ${fmtDay(task.dueDate)}`}
                      {task.callAt && (
                        <>
                          <span>·</span>
                          <Phone size={14} /> Call at {fmtTime(task.callAt)}
                        </>
                      )}
                    </>
                  )}
                  {tab === "missed" && (
                    <>
                      <PhoneMissed size={14} /> No answer after {task.calls ?? 2} calls · was due {fmtDay(task.dueDate)}
                    </>
                  )}
                  {tab === "done" && (
                    <>
                      <CheckCircle2 size={14} className="text-accent" /> Sent {fmtTime(task.sentAt ?? "")}
                      <span className="flex-1" />
                      {task.matched === "matched" ? <Chip tone="ok">Matched</Chip> : <Chip tone="warn">Waiting for bank alert</Chip>}
                    </>
                  )}
                </div>

                {tab === "send" && (
                  <Button block className="mt-3" onClick={open}>
                    Open draft
                  </Button>
                )}
                {tab === "review" && (
                  <Button block className="mt-3" onClick={open} icon={<Lock size={16} />}>
                    Review
                  </Button>
                )}
                {tab === "waiting" && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Button
                      onClick={() => {
                        actions.answerYes(task.id);
                        setTab((r?.amount ?? 0) > state.settings.threshold ? "review" : "send");
                      }}
                    >
                      Yes
                    </Button>
                    <Button variant="secondary" onClick={() => router.push(`/payments/${task.ruleId}/edit`)}>
                      Change
                    </Button>
                    <Button variant="secondary" onClick={() => actions.skipTask(task.id)}>
                      Skip
                    </Button>
                  </div>
                )}
                {tab === "missed" && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      className="!h-11"
                      onClick={() => {
                        const id = actions.makeDraftNow(task.ruleId);
                        router.push((r?.amount ?? 0) > state.settings.threshold ? `/review/${id}` : `/draft/${id}`);
                      }}
                    >
                      Make draft now
                    </Button>
                    <Button size="sm" className="!h-11" variant="secondary" onClick={() => actions.skipTask(task.id)}>
                      Skip
                    </Button>
                    <Button size="sm" className="!h-11" variant="secondary" onClick={() => actions.reschedule(task.id)}>
                      Reschedule
                    </Button>
                  </div>
                )}
              </motion.article>
            );
          })}
        </AnimatePresence>
        {list.length === 0 && <EmptyState icon={<InboxIcon size={28} strokeWidth={1.5} />} title={EMPTY[tab].title} body={EMPTY[tab].body} />}
      </div>
    </Screen>
  );
}
