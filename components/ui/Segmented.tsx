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
    <div role="tablist" className={cx("flex gap-1 overflow-x-auto no-scrollbar rounded-full bg-surface p-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        const c = counts?.[o.value];
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cx("relative h-9 flex-1 whitespace-nowrap rounded-full px-3 text-[13px] font-medium", active ? "text-ink" : "text-mute")}
          >
            {active && <motion.span layoutId={`seg-${id}`} transition={spring} className="absolute inset-0 rounded-full bg-surface-2 border border-line" />}
            <span className="relative inline-flex items-center gap-1.5">
              {active && <span className="h-1.5 w-1.5 rounded-full bg-p2" />}
              {o.label}
              {c ? <span className="rounded-full bg-p px-1.5 text-[11px] leading-4 text-white num">{c}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
