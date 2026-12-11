"use client";

import { useRef } from "react";
import { cx } from "@/components/ui/cx";

/** Six boxes over one hidden input, so phones offer the code from SMS or email. */
export function CodeBoxes({ value, onChange, autoFocus, label = "6-digit code" }: { value: string; onChange: (v: string) => void; autoFocus?: boolean; label?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        autoFocus={autoFocus}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="absolute inset-0 opacity-0"
      />
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={cx("grid h-14 place-items-center rounded-2xl border text-[24px] font-semibold num", i === value.length ? "border-accent bg-surface-2" : "border-line bg-surface")}>
            {value[i] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
