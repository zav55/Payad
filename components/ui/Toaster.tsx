"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, X } from "lucide-react";
import { useStore } from "@/lib/store";

const ICON = {
  ok: { Icon: Check, bg: "#34C759", fg: "#0A0A0A" },
  warn: { Icon: AlertTriangle, bg: "#FCBA00", fg: "#0A0A0A" },
  danger: { Icon: X, bg: "#E8332A", fg: "#FFFFFF" },
} as const;

/** Toasts drop from the top as a black pill (white in dark mode) and fade with a little blur. */
export function Toaster() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(12px+env(safe-area-inset-top))] z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const tone = t.tone ? ICON[t.tone] : undefined;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, scale: 0.96, filter: "blur(4px)", transition: { duration: 0.18 } }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
              className="flex max-w-full items-center gap-2 rounded-full bg-inverse py-2 pl-2 pr-4 text-[15px] font-medium text-on-inverse shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]"
            >
              {tone ? (
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: tone.bg, color: tone.fg }}>
                  <tone.Icon size={14} strokeWidth={2.5} />
                </span>
              ) : (
                <span className="w-1" />
              )}
              <span className="truncate">{t.text}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
