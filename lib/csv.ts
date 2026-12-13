import type { Account, HistoryItem, Recipient } from "./types";
import { SOURCE_LABEL, bankById } from "./sample-data";

/** One CSV cell. Text that starts like a formula is prefixed with ' so Excel shows it as text. */
export function cell(v: string | number | undefined): string {
  const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** History as CSV for the accountant. */
export function historyCsv(items: HistoryItem[], rec: (id?: string) => Recipient | undefined, acc: (id?: string) => Account | undefined): string {
  const head = ["Date", "Time", "Recipient", "Amount (PKR)", "From bank", "From account", "Source", "Matched", "Reference", "Note"];
  const rows = items.map((h) => {
    const a = acc(h.accountId);
    return [h.at.slice(0, 10), h.at.slice(11, 16), rec(h.recipientId)?.name ?? h.counterparty ?? "", h.amount, bankById(a?.bankId)?.name ?? "", a ? `****${a.last4}` : "", SOURCE_LABEL[h.source] ?? h.source, h.matched ? "Yes" : "No", h.reference ?? "", h.note ?? ""];
  });
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export function downloadText(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
