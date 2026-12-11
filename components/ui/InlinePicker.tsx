"use client";

import { ChevronLeft, ChevronRight, Search, Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fmtTime, monthName, toIsoDate, parseDate } from "@/lib/format";
import { cx } from "./cx";

// ---------- Clock + time wheel (inspiration 1) ----------

const ITEM = 40;

function times(step: number): string[] {
  const out: string[] = [];
  for (let m = 0; m < 24 * 60; m += step) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

function Clock({ value }: { value: string }) {
  const [h, m] = value.split(":").map(Number) as [number, number];
  const minAngle = m * 6;
  const hourAngle = (h % 12) * 30 + m * 0.5;
  return (
    <svg viewBox="0 0 100 100" className="h-[132px] w-[132px] shrink-0" aria-hidden>
      <circle cx="50" cy="50" r="47" fill="var(--surface-2)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="50"
          y1="7"
          x2="50"
          y2={i % 3 === 0 ? 13 : 10}
          stroke="var(--mute)"
          strokeWidth={i % 3 === 0 ? 1.5 : 1}
          transform={`rotate(${i * 30} 50 50)`}
          opacity={0.6}
        />
      ))}
      <line x1="50" y1="50" x2="50" y2="27" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" transform={`rotate(${hourAngle} 50 50)`} style={{ transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }} />
      <line x1="50" y1="50" x2="50" y2="16" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" transform={`rotate(${minAngle} 50 50)`} style={{ transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }} />
      <circle cx="50" cy="50" r="3" fill="var(--ink)" />
    </svg>
  );
}

export function TimeWheel({ value, onChange, step = 15 }: { value: string; onChange: (v: string) => void; step?: number }) {
  const list = useMemo(() => times(step), [step]);
  const ref = useRef<HTMLDivElement>(null);
  const idx = Math.max(0, list.indexOf(value));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: idx * ITEM });
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScroll = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const i = Math.round(el.scrollTop / ITEM);
      const v = list[Math.min(list.length - 1, Math.max(0, i))];
      if (v && v !== value) onChange(v);
    }, 90);
  };

  return (
    <div className="relative h-[200px] flex-1">
      <div className="pointer-events-none absolute inset-x-0 top-[80px] h-10 rounded-xl bg-ink/[0.06]" />
      <div
        ref={ref}
        onScroll={onScroll}
        role="listbox"
        aria-label="Time"
        className="no-scrollbar relative h-full snap-y snap-mandatory overflow-y-auto"
        style={{ maskImage: "linear-gradient(transparent, #000 35%, #000 65%, transparent)", WebkitMaskImage: "linear-gradient(transparent, #000 35%, #000 65%, transparent)" }}
      >
        <div style={{ height: 80 }} />
        {list.map((t) => (
          <button
            key={t}
            role="option"
            aria-selected={t === value}
            onClick={() => {
              onChange(t);
              ref.current?.scrollTo({ top: list.indexOf(t) * ITEM, behavior: "smooth" });
            }}
            className={cx("flex h-10 w-full snap-center items-center justify-center text-[18px] num", t === value ? "font-semibold text-ink" : "text-mute")}
          >
            {fmtTime(t)}
          </button>
        ))}
        <div style={{ height: 80 }} />
      </div>
    </div>
  );
}

/** Analog clock beside a scroll wheel. */
export function ClockPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-ink/[0.03] p-3">
      <Clock value={value} />
      <TimeWheel value={value} onChange={onChange} />
    </div>
  );
}

// ---------- Date grid ----------

export function DateGrid({ value, onChange, min }: { value?: string; onChange: (iso: string) => void; min?: string }) {
  const start = parseDate(value ?? min ?? toIsoDate(new Date()));
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const move = (d: number) => setView((v) => ({ y: v.m + d < 0 ? v.y - 1 : v.m + d > 11 ? v.y + 1 : v.y, m: (v.m + d + 12) % 12 }));

  return (
    <div className="rounded-2xl bg-ink/[0.03] p-3">
      <div className="mb-2 flex items-center justify-between">
        <button aria-label="Previous month" onClick={() => move(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-ink/[0.06]">
          <ChevronLeft size={16} />
        </button>
        <span className="text-[15px] font-medium">
          {monthName(view.m)} {view.y}
        </span>
        <button aria-label="Next month" onClick={() => move(1)} className="grid h-9 w-9 place-items-center rounded-full bg-ink/[0.06]">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[12px] text-mute">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const iso = toIsoDate(new Date(view.y, view.m, d));
          const disabled = !!min && iso < min;
          const sel = iso === value;
          return (
            <button
              key={i}
              disabled={disabled}
              onClick={() => onChange(iso)}
              className={cx(
                "grid h-10 place-items-center rounded-full text-[14px] num",
                sel ? "bg-accent-fill font-semibold text-on-accent" : "text-ink",
                disabled && "opacity-25",
              )}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- List picker ----------

export interface ListOption {
  value: string;
  label: string;
  sub?: string;
  leading?: React.ReactNode;
}

export function ListPicker({
  options,
  value,
  onChange,
  searchable,
  multi,
  footer,
}: {
  options: ListOption[];
  value: string | string[];
  onChange: (v: string) => void;
  searchable?: boolean;
  multi?: boolean;
  footer?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const shown = options.filter((o) => (o.label + (o.sub ?? "")).toLowerCase().includes(q.toLowerCase()));
  const isSel = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div className="rounded-2xl bg-bg/50 p-2">
      {searchable && (
        <label className="mb-2 flex h-10 items-center gap-2 rounded-xl bg-surface-2 px-3">
          <Search size={16} className="text-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="h-full flex-1 bg-transparent text-[15px] outline-none placeholder:text-mute" />
        </label>
      )}
      <div className="max-h-[260px] space-y-1 overflow-y-auto" role={multi ? "group" : "listbox"}>
        {shown.map((o) => (
          <button
            key={o.value}
            role={multi ? "checkbox" : "option"}
            aria-selected={isSel(o.value)}
            aria-checked={multi ? isSel(o.value) : undefined}
            onClick={() => onChange(o.value)}
            className={cx("flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left", isSel(o.value) ? "bg-surface-2" : "active:bg-surface-2")}
          >
            {o.leading}
            <span className="flex-1">
              <span className="block text-[15px]">{o.label}</span>
              {o.sub && <span className="block text-[12px] text-mute">{o.sub}</span>}
            </span>
            {isSel(o.value) && <Check size={18} className="text-accent" />}
          </button>
        ))}
        {shown.length === 0 && <p className="px-3 py-4 text-center text-[14px] text-mute">Nothing matches “{q}”.</p>}
      </div>
      {footer}
    </div>
  );
}
