"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, History, Mic, Sparkles, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ReadBackCard } from "@/components/ui/ReadBackCard";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { cx } from "@/components/ui/cx";
import { newId } from "@/lib/id";
import { rs } from "@/lib/format";
import { intake, scheduleChoice, type Draft, type IntakeResult } from "@/lib/intake-preview";
import { TODAY } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { Rule } from "@/lib/types";

type Msg =
  | { id: number; from: "me"; text: string }
  | { id: number; from: "payad"; text: string; choices?: { label: string; value: string }[]; field?: "recipient" | "amount" | "schedule" }
  | { id: number; from: "payad"; card: Required<Pick<Draft, "recipientId" | "accountId" | "amount" | "schedule">> & Draft; saved?: boolean }
  | { id: number; from: "payad"; table: { name: string; count: number; total: number }[]; title: string };

type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

const SUGGEST = ["Every 5th, 2 lakh to Ali", "Pay electricity bill monthly", "What did I pay this month?"];
const VOICE_SAMPLE = "Har mahine 5 tareekh ko 2 lakh Meezan se Ali Raza ko";

let mid = 1;

export default function Agent() {
  const router = useRouter();
  const { state, recipient, account, actions, requestReauth } = useStore();
  const historyMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "history";
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft>({ reminderTime: state.settings.defaultReminder });
  const [typing, setTyping] = useState(false);
  const [recording, setRecording] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const reply = (m: NewMsg) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((x) => [...x, { ...m, id: mid++ } as Msg]);
    }, 550);
  };

  const handle = (res: IntakeResult) => {
    if (res.kind === "unknown") {
      reply({ from: "payad", text: "I can save a payment for you, or answer questions about past payments. Try: “Every 5th, 2 lakh to Ali”." });
      return;
    }
    if (res.kind === "history") {
      const ids = res.recipientIds.length ? res.recipientIds : [...new Set(state.history.map((h) => h.recipientId).filter(Boolean) as string[])];
      const rows = ids
        .map((rid) => {
          const hs = state.history.filter((h) => h.recipientId === rid && (!res.year || h.at.startsWith(res.year)) && (!res.month || h.at.startsWith(res.month)));
          return { name: recipient(rid)?.name ?? "?", count: hs.length, total: hs.reduce((s, h) => s + h.amount, 0) };
        })
        .filter((r) => r.count)
        .sort((a, b) => b.total - a.total);
      const title = res.month ? "This month" : res.year ? `In ${res.year}` : "All time";
      reply(rows.length ? { from: "payad", table: rows, title } : { from: "payad", text: "I couldn't find any payments for that." });
      return;
    }
    if (res.kind === "ask") {
      setDraft(res.draft);
      reply({ from: "payad", text: res.question, choices: res.choices, field: res.field });
      return;
    }
    setDraft({ reminderTime: state.settings.defaultReminder });
    reply({ from: "payad", card: res.draft });
  };

  const send = (t: string) => {
    if (!t.trim()) return;
    setMsgs((x) => [...x, { id: mid++, from: "me", text: t }]);
    setText("");
    handle(intake(t, draft, state.recipients, state.accounts, TODAY));
  };

  const choose = (field: "recipient" | "amount" | "schedule" | undefined, c: { label: string; value: string }) => {
    setMsgs((x) => [...x, { id: mid++, from: "me", text: c.label }]);
    const next: Draft = { ...draft };
    if (field === "recipient") next.recipientId = c.value;
    if (field === "amount") next.amount = Number(c.value);
    if (field === "schedule") next.schedule = scheduleChoice(c.value, TODAY);
    handle(intake("", next, state.recipients, state.accounts, TODAY));
  };

  const save = async (m: Extract<Msg, { card: unknown }>) => {
    if (m.card.amount > state.settings.threshold) {
      const ok = await requestReauth(`Save a payment of ${rs(m.card.amount)}`);
      if (!ok) return;
    }
    const rule: Rule = {
      id: newId("ru"),
      recipientId: m.card.recipientId,
      accountId: m.card.accountId,
      amount: m.card.amount,
      schedule: m.card.schedule,
      reminderTime: m.card.reminderTime,
      headsUp: state.settings.headsUp,
      callIfNoReply: state.settings.callIfNoReply,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    actions.saveRule(rule, true);
    setMsgs((x) => x.map((y) => (y.id === m.id ? { ...m, saved: true } : y)));
    reply({ from: "payad", text: "Saved. I'll remind you on WhatsApp before it's due." });
  };

  const empty = msgs.length === 0;

  return (
    <Screen nav={false} className="flex h-dvh flex-col !pb-0">
      <ScreenHeader
        back
        title={
          <span className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-fill text-on-accent">
              <Sparkles size={14} />
            </span>
            Payad
          </span>
        }
        right={
          !empty && (
            <Button
              size="sm"
              variant="ghost"
              icon={<Trash2 size={14} />}
              onClick={() => {
                setMsgs([]);
                setDraft({ reminderTime: state.settings.defaultReminder });
              }}
            >
              Clear chat
            </Button>
          )
        }
      />

      <div className="flex-1 space-y-3 overflow-y-auto pb-4 pt-2">
        {empty && (
          <div className="flex flex-col items-center pt-14 text-center">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-20 w-20 place-items-center rounded-full bg-accent-fill text-on-accent shadow-[0_20px_60px_-15px_rgba(123,92,246,0.8)]">
              <Sparkles size={34} />
            </motion.div>
            <h1 className="mt-5 text-[22px] font-bold">{historyMode ? "Ask about your payments" : "Tell me a payment"}</h1>
            <p className="mt-1 max-w-[300px] text-[14px] text-mute">Urdu or English, typed or spoken. Nothing saves until you tap Save.</p>
            <div className="mt-6 flex flex-col items-center gap-2">
              {(historyMode ? ["Ali Raza ko 2026 mein kitna bheja?", "What did I pay this month?", "How much to Farhan Malik in 2026?"] : SUGGEST).map((s) => (
                <Chip key={s} onClick={() => send(s)} className="!h-10 !px-4 !text-[14px]">
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cx("flex", m.from === "me" ? "justify-end" : "justify-start")}>
              {"text" in m && (
                <div className={cx("max-w-[82%]", m.from === "me" ? "" : "space-y-2")}>
                  <p className={cx("rounded-3xl px-4 py-2.5 text-[15px]", m.from === "me" ? "rounded-br-lg bg-accent-fill text-white" : "rounded-bl-lg bg-surface")}>{m.text}</p>
                  {"choices" in m && m.choices && (
                    <div className="flex flex-wrap gap-2">
                      {m.choices.map((c) => (
                        <Chip key={c.value} onClick={() => choose(m.field, c)} className="!h-10 !px-4 !text-[14px]">
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {"card" in m && (
                <div className="w-full">
                  <ReadBackCard
                    p={{ recipient: recipient(m.card.recipientId), account: account(m.card.accountId), amount: m.card.amount, schedule: m.card.schedule, reminderTime: m.card.reminderTime, pickedNote: m.card.pickedNote }}
                    saved={m.saved}
                    onSave={() => save(m)}
                    onChange={() => router.push("/payments/new")}
                  />
                </div>
              )}
              {"table" in m && (
                <div className="w-full rounded-card bg-surface p-4">
                  <p className="mb-2 text-[13px] font-medium text-mute">{m.title}</p>
                  <table className="w-full text-[14px]">
                    <tbody>
                      {m.table.map((r) => (
                        <tr key={r.name} className="border-t border-line first:border-0">
                          <td className="py-2">{r.name}</td>
                          <td className="py-2 text-mute num">{r.count}×</td>
                          <td className="py-2 text-right font-semibold num">{rs(r.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Button size="sm" variant="secondary" className="mt-3" icon={<History size={14} />} onClick={() => router.push("/history")}>
                    Open in History
                  </Button>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {typing && (
          <div className="flex gap-1 rounded-3xl rounded-bl-lg bg-surface px-4 py-3.5" style={{ width: 64 }} aria-label="Payad is typing">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="h-2 w-2 rounded-full bg-mute" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.12 }} />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <p className="pb-1 text-center text-[11px] text-mute">Preview: replies come from your saved recipients and accounts only.</p>
      <div className="flex items-end gap-2 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="flex min-h-[52px] flex-1 items-center rounded-[26px] border border-line bg-surface px-4">
          {recording ? (
            <div className="flex h-[52px] flex-1 items-center gap-1" aria-live="polite">
              {Array.from({ length: 22 }).map((_, i) => (
                <motion.span key={i} className="w-1 rounded-full bg-accent-fill" animate={{ height: [6, 10 + ((i * 7) % 18), 6] }} transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.03 }} />
              ))}
              <span className="ml-2 text-[13px] text-mute">Listening… release to send</span>
            </div>
          ) : (
            <textarea
              value={text}
              rows={1}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(text);
                }
              }}
              placeholder="Type a payment or a question"
              aria-label="Message"
              className="max-h-32 flex-1 resize-none bg-transparent py-3.5 text-[16px] outline-none placeholder:text-mute"
            />
          )}
        </div>
        {text.trim() ? (
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => send(text)} aria-label="Send" className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-accent-fill text-on-accent">
            <ArrowUp size={22} />
          </motion.button>
        ) : (
          <motion.button
            aria-label="Hold to talk"
            animate={{ scale: recording ? 1.15 : 1 }}
            onPointerDown={() => {
              setRecording(true);
              navigator.vibrate?.(10);
            }}
            onPointerUp={() => {
              if (!recording) return;
              setRecording(false);
              send(VOICE_SAMPLE);
            }}
            onPointerLeave={() => setRecording(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={cx("grid h-[52px] w-[52px] shrink-0 touch-none place-items-center rounded-full", recording ? "bg-danger-fill text-white" : "bg-accent-fill text-on-accent")}
          >
            <Mic size={22} />
          </motion.button>
        )}
      </div>
    </Screen>
  );
}
