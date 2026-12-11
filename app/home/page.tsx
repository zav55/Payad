"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Lock, Plus, ShieldAlert, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Switcher, MODES } from "@/components/nav/Switcher";
import { ActivityRow } from "@/components/ui/ActivityRow";
import { Avatar, RecipientAvatar } from "@/components/ui/Avatar";
import { CardCarousel } from "@/components/ui/AccountCard";
import { Button } from "@/components/ui/Button";
import { AccountChip } from "@/components/ui/Chip";
import { Screen } from "@/components/ui/ScreenHeader";
import { fmtDay, fmtLong, islamicDate, ordinal, parseDate, rs } from "@/lib/format";
import { t } from "@/lib/i18n";
import { NOW, OWNER, TODAY } from "@/lib/sample-data";
import { paidInMonth, upcoming } from "@/lib/selectors";
import { useStore } from "@/lib/store";

function SectionHead({ title, href }: { title: string; href: string }) {
  const { state } = useStore();
  return (
    <div className="mb-3 mt-8 flex items-center justify-between">
      <h2 className="text-[18px] font-semibold">{title}</h2>
      <Link href={href} className="flex items-center gap-1 text-[14px] text-p2">
        {t(state.lang, "See all")} <ArrowRight size={14} />
      </Link>
    </div>
  );
}

/** Alert strip item: tap to open, swipe sideways to dismiss for today. */
function AlertStrip({ id, tone, icon, text, onOpen }: { id: string; tone: "danger" | "warn"; icon: React.ReactNode; text: string; onOpen: () => void }) {
  const { actions } = useStore();
  return (
    <motion.div
      layout
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={(_, i) => Math.abs(i.offset.x) > 100 && actions.dismissAlert(id)}
      exit={{ opacity: 0, x: 200, height: 0, marginBottom: 0 }}
      className="mb-2"
    >
      <button
        onClick={onOpen}
        className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[14px] ${tone === "danger" ? "border-danger/30 bg-danger/10 text-[#ffd0da]" : "border-warn/30 bg-warn/10 text-warn"}`}
      >
        {icon}
        <span className="flex-1">{text}</span>
        <ArrowRight size={16} />
      </button>
    </motion.div>
  );
}

export default function Home() {
  const router = useRouter();
  const { state, recipient, account, rule } = useStore();
  const [switcher, setSwitcher] = useState(false);
  const press = useRef<ReturnType<typeof setTimeout> | null>(null);
  const long = useRef(false);
  const L = (k: string) => t(state.lang, k);
  const now = parseDate(NOW);
  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const dueToday = state.tasks.filter((x) => x.dueDate === TODAY && ["draft_ready", "review", "waiting"].includes(x.status));
  const dueTotal = dueToday.reduce((s, x) => s + (rule(x.ruleId)?.amount ?? 0), 0);
  const review = state.tasks.find((x) => x.status === "review");
  const missed = state.tasks.find((x) => x.status === "missed");
  const up = upcoming(state.rules, TODAY, 7);
  const nextUp = up[0];
  const accounts = state.accounts.filter((a) => !a.archived);
  const month = TODAY.slice(0, 7);
  const mode = MODES.find((m) => m.value === state.mode)!;

  const alerts = [
    review && !state.dismissedAlerts.includes("review") && {
      id: "review",
      tone: "danger" as const,
      icon: <Lock size={18} />,
      text: "1 draft over Rs 1 lakh needs your review",
      onOpen: () => router.push(`/review/${review.id}`),
    },
    missed && !state.dismissedAlerts.includes("missed") && {
      id: "missed",
      tone: "warn" as const,
      icon: <AlertTriangle size={18} />,
      text: `Missed yesterday: ${recipient(rule(missed.ruleId)?.recipientId)?.name}`,
      onOpen: () => router.push("/inbox?tab=missed"),
    },
    !state.settings.totpSet && !state.dismissedAlerts.includes("totp") && {
      id: "totp",
      tone: "warn" as const,
      icon: <ShieldAlert size={18} />,
      text: "Set up your authenticator app as a backup",
      onOpen: () => router.push("/settings#safety"),
    },
  ].filter(Boolean) as { id: string; tone: "danger" | "warn"; icon: React.ReactNode; text: string; onOpen: () => void }[];

  return (
    <Screen>
      <header className="flex items-center gap-3 pb-2 pt-[calc(16px+env(safe-area-inset-top))]">
        <div className="flex-1">
          <p className={`text-[24px] font-bold leading-tight ${state.lang === "ur" ? "urdu" : ""}`}>
            {L(greet)}, {OWNER.firstName}
          </p>
          <p className="mt-0.5 text-[13px] text-mute">
            {fmtLong(now)} · <span className="text-mute/80">{islamicDate(now)}</span>
          </p>
        </div>
        <button
          aria-label="Profile. Long-press to switch business or agent mode"
          onPointerDown={() => {
            long.current = false;
            press.current = setTimeout(() => {
              long.current = true;
              navigator.vibrate?.(10);
              setSwitcher(true);
            }, 420);
          }}
          onPointerUp={() => press.current && clearTimeout(press.current)}
          onPointerLeave={() => press.current && clearTimeout(press.current)}
          onClick={() => !long.current && setSwitcher(true)}
          onContextMenu={(e) => e.preventDefault()}
          className="relative"
        >
          <Avatar name={OWNER.name} size={46} />
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-bg" style={{ background: mode.color }} title={`Agent: ${mode.label}`} />
        </button>
      </header>

      {/* 1. Today card */}
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grad-edge mt-3 overflow-hidden rounded-card p-5">
        <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full opacity-30 blur-2xl" style={{ background: "var(--grad)" }} />
        <p className="text-[13px] font-medium uppercase tracking-wide text-mute">Today</p>
        {dueToday.length ? (
          <>
            <p className="mt-2 text-[22px] font-semibold leading-snug">
              {dueToday.length} payment{dueToday.length > 1 ? "s" : ""} due today
            </p>
            <p className="text-[34px] font-bold leading-tight num">{rs(dueTotal)}</p>
            <Button className="mt-4" onClick={() => router.push("/inbox")} icon={<ArrowRight size={16} />}>
              {L("Open Inbox")}
            </Button>
          </>
        ) : (
          <p className="mt-2 text-[18px]">
            Nothing due today.{" "}
            {nextUp && (
              <span className="text-mute">
                Next: {recipient(nextUp.rule.recipientId)?.name}, {fmtDay(nextUp.date).split(" ")[0]} {ordinal(parseDate(nextUp.date).getDate())}.
              </span>
            )}
          </p>
        )}
      </motion.section>

      {/* 2. Alert strip */}
      <div className="mt-3">
        <AnimatePresence>
          {alerts.map((a) => (
            <AlertStrip key={a.id} {...a} />
          ))}
        </AnimatePresence>
      </div>

      {/* 3. Accounts carousel */}
      <section className="mt-5">
        <CardCarousel accounts={accounts} paid={(id) => paidInMonth(state.history, month, id)} onOpen={(id) => router.push(`/accounts/${id}`)} onAdd={() => router.push("/accounts/new")} />
      </section>

      {/* 4. Quick actions */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" className="!px-3 text-[15px]" icon={<Plus size={18} />} onClick={() => router.push("/agent")}>
          {L("New payment")}
        </Button>
        <Button variant="secondary" size="lg" className="!px-3 text-[15px]" icon={<UserPlus size={18} />} onClick={() => router.push("/recipients/new")}>
          {L("Add recipient")}
        </Button>
      </div>

      {/* 5. Upcoming */}
      <SectionHead title={L("Upcoming")} href="/payments" />
      <div className="space-y-2">
        {up.slice(0, 5).map(({ rule: r, date }) => {
          const rec = recipient(r.recipientId);
          return (
            <motion.button key={r.id + date} whileTap={{ scale: 0.985 }} onClick={() => router.push(`/payments/${r.id}`)} className="flex w-full items-center gap-3 rounded-row bg-surface p-3 text-left">
              <RecipientAvatar r={rec} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{rec?.name}</span>
                <span className="mt-0.5 flex items-center gap-2 text-[12px] text-mute">
                  {fmtDay(date)} <AccountChip account={account(r.accountId)} />
                </span>
              </span>
              <span className="text-[15px] font-semibold num">{rs(r.amount)}</span>
            </motion.button>
          );
        })}
        {up.length === 0 && <p className="rounded-row bg-surface p-4 text-[14px] text-mute">Nothing in the next 7 days.</p>}
      </div>

      {/* 6. Recent activity */}
      <SectionHead title={L("Recent activity")} href="/history" />
      <div className="space-y-2">
        {state.history.slice(0, 5).map((h) => (
          <ActivityRow key={h.id} item={h} recipient={recipient(h.recipientId)} account={account(h.accountId)} onClick={() => router.push(`/history/${h.id}`)} />
        ))}
      </div>

      <Switcher open={switcher} onClose={() => setSwitcher(false)} />
    </Screen>
  );
}
