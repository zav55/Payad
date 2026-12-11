"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { spring } from "./motion";

export function Toaster() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(12px+env(safe-area-inset-top))] z-[80] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={spring}
            className="glass rounded-full px-4 py-2.5 text-[14px] font-medium shadow-lg"
            style={{ color: t.tone === "danger" ? "var(--danger)" : t.tone === "warn" ? "var(--warn)" : "var(--ink)" }}
          >
            {t.tone === "ok" && <span className="mr-1.5 text-p2">✓</span>}
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
