"use client";

import { ChevronLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cx } from "./cx";

export function ScreenHeader({
  title,
  back,
  right,
  large,
  sub,
}: {
  title?: React.ReactNode;
  back?: boolean | string;
  right?: React.ReactNode;
  large?: boolean;
  sub?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 -mx-4 bg-bg/80 px-4 pb-2 pt-[calc(10px+env(safe-area-inset-top))] backdrop-blur-xl lg:-mx-8 lg:px-8 lg:pt-6">
      <div className="flex h-11 items-center gap-2">
        {back && (
          <button
            aria-label="Back"
            onClick={() => (typeof back === "string" ? router.push(back) : window.history.length > 1 ? router.back() : router.push("/home"))}
            className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-ink active:bg-surface"
          >
            <ChevronLeft size={24} strokeWidth={1.75} />
          </button>
        )}
        {!large && <h1 className="flex-1 truncate text-[17px] font-semibold">{title}</h1>}
        {large && <div className="flex-1" />}
        <div className="flex items-center gap-2">{right}</div>
      </div>
      {large && (
        <div className="pt-1">
          <h1 className="text-[34px] font-bold leading-[41px] tracking-[-0.025em]">{title}</h1>
          {sub && <p className="mt-0.5 text-[15px] text-mute">{sub}</p>}
        </div>
      )}
    </header>
  );
}

export function SearchField({ value, onChange, placeholder = "Search", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <label className={cx("flex h-11 flex-1 items-center gap-2 rounded-full bg-ink/[0.06] px-4 transition-colors focus-within:bg-ink/[0.09]", className)}>
      <Search size={16} className="text-mute" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-mute" />
      {value && (
        <button aria-label="Clear search" onClick={() => onChange("")} className="text-mute">
          <X size={16} />
        </button>
      )}
    </label>
  );
}

export function Screen({ children, className, nav = true }: { children: React.ReactNode; className?: string; nav?: boolean }) {
  return <main className={cx("mx-auto min-h-dvh w-full max-w-[480px] px-4", nav ? "pb-nav lg:max-w-[760px] lg:px-8" : "pb-10", className)}>{children}</main>;
}

export function Field({ label, children, hint, error }: { label: string; children: React.ReactNode; hint?: React.ReactNode; error?: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block px-1 text-[13px] text-mute">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block px-1 text-[13px] text-danger">{error}</span> : hint ? <span className="mt-1.5 block px-1 text-[13px] text-mute">{hint}</span> : null}
    </label>
  );
}

export const inputCls =
  "h-12 w-full rounded-row border border-line bg-surface px-4 text-[16px] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-mute focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_20%,transparent)]";
