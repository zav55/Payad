import { initials } from "@/lib/format";
import { bankById } from "@/lib/sample-data";
import type { Recipient } from "@/lib/types";
import { cx } from "./cx";
import { Lightbulb, CreditCard } from "lucide-react";

/** Video 6 colours, each with its readable text colour. */
const PALETTE: [string, string][] = [
  ["#FCBA00", "#0A0A0A"],
  ["#1877FC", "#FFFFFF"],
  ["#F7B6D2", "#0A0A0A"],
  ["#FCF6F0", "#0A0A0A"],
  ["#0A0A0A", "#FFFFFF"],
  ["#E8332A", "#FFFFFF"],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function Avatar({ name, size = 44, color, className }: { name: string; size?: number; color?: string; className?: string }) {
  const [bg, ink] = color ? [color, "#0A0A0A"] : (PALETTE[hash(name) % PALETTE.length] ?? PALETTE[0]!);
  return (
    <span
      className={cx("grid shrink-0 place-items-center rounded-full font-semibold ring-1 ring-inset ring-ink/15", className)}
      style={{ width: size, height: size, background: bg, color: ink, fontSize: size * 0.36 }}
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
      <span className="grid shrink-0 place-items-center rounded-full bg-surface-2 text-ink" style={{ width: size, height: size }}>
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
      className="grid shrink-0 place-items-center rounded-xl font-bold ring-1 ring-inset ring-ink/10"
      style={{ width: size, height: size, background: b?.color ?? "var(--surface-2)", color: b?.ink ?? "var(--ink)", fontSize: size * 0.36 }}
      aria-hidden
    >
      {b?.short ?? "?"}
    </span>
  );
}
