"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, Pause, Plus, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { OWNER } from "@/lib/sample-data";
import { useStore } from "@/lib/store";
import type { AgentMode } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/components/ui/cx";
import { spring } from "@/components/ui/motion";

export const MODES: { value: AgentMode; label: string; sub: string; color: string; Icon: typeof Zap }[] = [
  { value: "active", label: "Active", sub: "Reminders and calls", color: "#34C759", Icon: Zap },
  { value: "quiet", label: "Quiet", sub: "Reminders only, no calls", color: "#FCBA00", Icon: Moon },
  { value: "paused", label: "Paused", sub: "Freeze everything", color: "#E8332A", Icon: Pause },
];

/** Business switcher + agent mode (inspiration 6). Opened by long-pressing the avatar. */
export function Switcher({ open, onClose, align = "right" }: { open: boolean; onClose: () => void; align?: "left" | "right" }) {
  const { state, actions, requestReauth } = useStore();
  const router = useRouter();

  const setMode = async (m: AgentMode) => {
    if (m === state.mode) return;
    if (state.mode === "paused") {
      const ok = await requestReauth("Unfreeze reminders and calls");
      if (!ok) return;
    }
    actions.setMode(m);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[55]">
          <motion.div className="absolute inset-0 bg-[var(--scrim)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label="Switch business and agent mode"
            initial={{ opacity: 0, scale: 0.85, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -20 }}
            transition={spring}
            style={{ transformOrigin: align === "left" ? "top left" : "top right" }}
            className={cx(
              "glass absolute w-[300px] rounded-[28px] p-2 shadow-2xl",
              align === "left" ? "left-3 top-[140px]" : "right-4 top-[calc(64px+env(safe-area-inset-top))]",
            )}
          >
            <p className="px-3 pb-1 pt-2 text-[13px] font-medium text-mute">Businesses</p>
            {state.businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  actions.setBusiness(b.id);
                  onClose();
                }}
                className={cx("flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left", state.businessId === b.id && "bg-ink/10")}
              >
                <Avatar name={b.kind === "personal" ? OWNER.name : b.name} size={32} />
                <span className="flex-1 text-[15px]">{b.name}</span>
                {state.businessId === b.id && <Check size={18} className="text-accent" />}
              </button>
            ))}
            <button
              onClick={() => {
                onClose();
                router.push("/settings#businesses");
              }}
              className="flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-[14px] text-accent"
            >
              <Plus size={18} /> Add business
            </button>
            <div className="my-1 h-px bg-ink/10" />
            <p className="px-3 pb-1 pt-2 text-[13px] font-medium text-mute">Payad agent</p>
            {MODES.map((m) => (
              <button key={m.value} onClick={() => setMode(m.value)} className={cx("flex h-14 w-full items-center gap-3 rounded-2xl px-3 text-left", state.mode === m.value && "bg-ink/10")}>
                <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: m.color, color: m.value === "paused" ? "#FFFFFF" : "#0A0A0A" }}>
                  <m.Icon size={16} strokeWidth={2.2} />
                </span>
                <span className="flex-1">
                  <span className="block text-[15px]">{m.label}</span>
                  <span className="block text-[12px] text-mute">{m.sub}</span>
                </span>
                {state.mode === m.value && <Check size={18} className="text-accent" />}
              </button>
            ))}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
