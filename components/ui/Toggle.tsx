"use client";

import { motion } from "framer-motion";
import { spring } from "./motion";

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!on);
      }}
      className="relative h-[30px] w-[50px] shrink-0 rounded-full p-[3px] transition-colors"
      style={{ background: on ? "var(--p)" : "var(--surface-2)", border: "1px solid var(--line)" }}
    >
      <motion.span
        layout
        transition={spring}
        className="block h-[22px] w-[22px] rounded-full bg-white shadow"
        style={{ marginLeft: on ? 20 : 0 }}
      />
    </button>
  );
}
