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
      className="relative h-[31px] w-[51px] shrink-0 rounded-full p-[2px] transition-colors duration-200"
      style={{ background: on ? "var(--accent)" : "color-mix(in srgb, var(--mute) 32%, transparent)" }}
    >
      <motion.span
        layout
        transition={spring}
        className="block h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
        style={{ marginLeft: on ? 20 : 0 }}
      />
    </button>
  );
}
