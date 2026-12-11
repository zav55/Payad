"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { cx } from "./cx";
import { spring } from "./motion";

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
  counts,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  counts?: Partial<Record<T, number>>;
}) {
  const id = useId();
  return (
    <div role="tablist" className={cx("flex gap-0.5 overflow-x-auto no-scrollbar rounded-full bg-ink/[0.06] p-[3px]", className)}>
      {options.map((o) => {
        const active = o.value === value;
        const c = counts?.[o.value];
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cx("relative h-9 flex-1 whitespace-nowrap rounded-full px-3 text-[14px] font-medium transition-colors duration-150", active ? "text-ink" : "text-mute")}
          >
            {active && <motion.span layoutId={`seg-${id}`} transition={spring} className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.12)] dark:bg-line" />}
            <span className="relative inline-flex items-center gap-1.5">
              {o.label}
              {c ? <span className="min-w-4 rounded-full bg-accent-fill px-1.5 text-[11px] font-semibold leading-4 text-white num">{c}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
