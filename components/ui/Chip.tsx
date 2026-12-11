import { cx } from "./cx";
import { bankById, SOURCE_LABEL } from "@/lib/sample-data";
import type { Account, Source } from "@/lib/types";
import { BellRing, CheckCircle2, FileSpreadsheet, Receipt } from "lucide-react";

export function Chip({
  children,
  active,
  onClick,
  tone = "default",
  className,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  tone?: "default" | "warn" | "danger" | "ok" | "brand";
  className?: string;
}) {
  const tones = {
    default: "bg-surface-2 text-mute border-line",
    warn: "bg-warn/10 text-warn border-warn/30",
    danger: "bg-danger/10 text-danger border-danger/30",
    ok: "bg-ok/10 text-ok border-ok/30",
    brand: "bg-p/15 text-[#c4b5fd] border-p/30",
  };
  const El = onClick ? "button" : "span";
  return (
    <El
      onClick={onClick}
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12px] font-medium",
        onClick ? "h-9" : "h-6",
        active ? "bg-ink text-bg border-ink" : tones[tone],
        className,
      )}
    >
      {children}
    </El>
  );
}

/** Small account chip: coloured dot + bank short + last 4. */
export function AccountChip({ account }: { account?: Account }) {
  if (!account) return null;
  const bank = bankById(account.bankId);
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-2 text-[12px] text-mute num">
      <span className="h-2 w-2 rounded-full" style={{ background: bank?.color }} />
      {bank?.short} ••{account.last4}
    </span>
  );
}

const SOURCE_ICON = { alert: BellRing, statement: FileSpreadsheet, marked: CheckCircle2, receipt: Receipt };

/** Where a history entry came from. */
export function SourceBadge({ source }: { source: Source }) {
  const Icon = SOURCE_ICON[source];
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-surface-2 px-2 text-[12px] text-mute">
      <Icon size={12} strokeWidth={1.75} />
      {SOURCE_LABEL[source]}
    </span>
  );
}
