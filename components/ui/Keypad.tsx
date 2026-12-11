"use client";

import { motion } from "framer-motion";
import { Delete } from "lucide-react";
import { useEffect } from "react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "del"] as const;

/** Big number pad (inspiration 5). Works with a hardware keyboard too. */
export function Keypad({ value, onChange, max = 99_99_99_999 }: { value: string; onChange: (v: string) => void; max?: number }) {
  const press = (k: (typeof KEYS)[number]) => {
    if (k === "del") return onChange(value.slice(0, -1));
    const next = (value === "0" ? "" : value) + k;
    if (Number(next) > max) return;
    onChange(next.replace(/^0+/, ""));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key as (typeof KEYS)[number]);
      else if (e.key === "Backspace") press("del");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="grid grid-cols-3 gap-2">
      {KEYS.map((k) => (
        <motion.button
          key={k}
          whileTap={{ scale: 0.92, backgroundColor: "var(--surface-2)" }}
          onClick={() => press(k)}
          aria-label={k === "del" ? "Delete" : k}
          className="grid h-16 place-items-center rounded-2xl bg-surface text-[24px] font-medium num"
        >
          {k === "del" ? <Delete size={24} strokeWidth={1.75} /> : k}
        </motion.button>
      ))}
    </div>
  );
}
