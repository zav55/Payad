"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { BankMark } from "@/components/ui/Avatar";
import { cx } from "@/components/ui/cx";
import { BANKS } from "@/lib/sample-data";

/** Bank picker: plain coloured initials, never real logos. */
export function BankPicker({ value, onChange }: { value?: string; onChange: (id: string) => void }) {
  const [q, setQ] = useState("");
  const shown = BANKS.filter((b) => b.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="rounded-2xl bg-surface p-3">
      <label className="mb-3 flex h-10 items-center gap-2 rounded-xl bg-surface-2 px-3">
        <Search size={16} className="text-mute" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search banks" className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-mute" />
      </label>
      <div className="grid grid-cols-4 gap-2">
        {shown.map((b) => (
          <button key={b.id} onClick={() => onChange(b.id)} aria-pressed={value === b.id} className={cx("flex flex-col items-center gap-1.5 rounded-xl p-2", value === b.id ? "bg-surface-2 ring-2 ring-accent" : "active:bg-surface-2")}>
            <BankMark bankId={b.id} size={40} />
            <span className="line-clamp-2 text-center text-[11px] leading-tight text-mute">{b.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
