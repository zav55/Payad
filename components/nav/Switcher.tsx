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
  { value: "active", label: "Active", sub: "Reminders and calls", color: "#34d399", Icon: Zap },
  { value: "quiet", label: "Quiet", sub: "Reminders only, no calls", color: "#f5b544", Icon: Moon },
  { value: "paused", label: "Paused", sub: "Freeze everything", color: "#f25c7a", Icon: Pause },
];

/** Business switcher + agent mode (inspiration 6). Opened by long-pressing the avatar. */
export function Switcher({ open, onClose }: { open: boolean; onClose: () => void }) {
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
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label="Switch business and agent mode"
            initial={{ opacity: 0, scale: 0.85, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -20 }}
            transition={spring}
            style={{ transformOrigin: "top right" }}
            className="glass absolute right-4 top-[calc(64px+env(safe-area-inset-top))] w-[300px] rounded-[28px] p-2 shadow-2xl"
          >
            <p className="px-3 pb-1 pt-2 text-[12px] font-medium uppercase tracking-wide text-mute">Businesses</p>
            {state.businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  actions.setBusiness(b.id);
                  onClose();
                }}
                className={cx("flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left", state.businessId === b.id && "bg-white/10")}
              >
                <Avatar name={b.kind === "personal" ? OWNER.name : b.name} size={32} />
                <span className="flex-1 text-[15px]">{b.name}</span>
                {state.businessId === b.id && <Check size={18} className="text-p2" />}
              </button>
            ))}
            <button
              onClick={() => {
                onClose();
                router.push("/settings#businesses");
              }}
              className="flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-[14px] text-p2"
            >
              <Plus size={18} /> Add business
            </button>
            <div className="my-1 h-px bg-white/10" />
            <p className="px-3 pb-1 pt-2 text-[12px] font-medium uppercase tracking-wide text-mute">Payad agent</p>
            {MODES.map((m) => (
              <button key={m.value} onClick={() => setMode(m.value)} className={cx("flex h-14 w-full items-center gap-3 rounded-2xl px-3 text-left", state.mode === m.value && "bg-white/10")}>
                <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: m.color, color: "#0b0814" }}>
                  <m.Icon size={16} strokeWidth={2.2} />
                </span>
                <span className="flex-1">
                  <span className="block text-[15px]">{m.label}</span>
                  <span className="block text-[12px] text-mute">{m.sub}</span>
                </span>
                {state.mode === m.value && <Check size={18} className="text-p2" />}
              </button>
            ))}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
