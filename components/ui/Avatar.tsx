import { initials } from "@/lib/format";
import { bankById } from "@/lib/sample-data";
import type { Recipient } from "@/lib/types";
import { cx } from "./cx";
import { Lightbulb, CreditCard } from "lucide-react";

const PALETTE = ["#7b5cf6", "#22d3ee", "#f472b6", "#f5b544", "#34d399", "#60a5fa", "#fb923c", "#a3e635"];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function Avatar({ name, size = 44, color, className }: { name: string; size?: number; color?: string; className?: string }) {
  const bg = color ?? PALETTE[hash(name) % PALETTE.length];
  return (
    <span
      className={cx("grid shrink-0 place-items-center rounded-full font-semibold text-[#0b0814]", className)}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.36 }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

/** Recipient avatar: bills get a bulb, cards a card, people their initials. */
export function RecipientAvatar({ r, size = 44, name }: { r?: Recipient; size?: number; name?: string }) {
  if (r?.kind === "bill" || r?.kind === "card") {
    const Icon = r.kind === "bill" ? Lightbulb : CreditCard;
    return (
      <span className="grid shrink-0 place-items-center rounded-full bg-surface-2 border border-line text-p2" style={{ width: size, height: size }}>
        <Icon size={size * 0.42} strokeWidth={1.75} />
      </span>
    );
  }
  return <Avatar name={r?.name ?? name ?? "?"} size={size} />;
}

/** Bank "logo": plain coloured initials. */
export function BankMark({ bankId, size = 36 }: { bankId?: string; size?: number }) {
  const b = bankById(bankId);
  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl font-bold"
      style={{ width: size, height: size, background: b?.color ?? "#2a2240", color: b?.ink ?? "#fff", fontSize: size * 0.36 }}
      aria-hidden
    >
      {b?.short ?? "?"}
    </span>
  );
}
