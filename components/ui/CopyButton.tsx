"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { cx } from "./cx";

/** Copies text and shows a tick for a moment. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  const { toast } = useStore();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard can be blocked (http, iframes). Fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    navigator.vibrate?.(8);
    setDone(true);
    toast(`${label.replace(/^Copy /, "")} copied`, "ok");
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={copy}
      className={cx(
        "flex h-12 items-center justify-center gap-2 rounded-2xl border px-3 text-[14px] font-medium transition-colors",
        done ? "border-accent/50 bg-accent/10 text-accent" : "border-line bg-surface text-ink",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
          {done ? <Check size={16} /> : <Copy size={16} strokeWidth={1.75} />}
        </motion.span>
      </AnimatePresence>
      {label}
    </motion.button>
  );
}
