"use client";

import { motion } from "framer-motion";
import { fmtDay, fmtTime, rs } from "@/lib/format";
import type { Account, HistoryItem, Recipient } from "@/lib/types";
import { RecipientAvatar } from "./Avatar";
import { AccountChip, SourceBadge } from "./Chip";

/** Activity row (inspiration 5): avatar, name, date, amount, account chip, source badge. */
export function ActivityRow({
  item,
  recipient,
  account,
  onClick,
}: {
  item: HistoryItem;
  recipient?: Recipient;
  account?: Account;
  onClick?: () => void;
}) {
  const name = recipient?.name ?? item.counterparty ?? "Unknown";
  return (
    <motion.button whileTap={{ scale: 0.985 }} onClick={onClick} className="flex w-full items-center gap-3 rounded-row bg-surface p-3 text-left">
      <span className="relative">
        <RecipientAvatar r={recipient} name={name} />
        {!item.matched && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-yellow" aria-label="Not matched" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-medium tracking-[-0.01em]">{name}</span>
        <span className="block text-[13px] text-mute">
          {fmtDay(item.at)} · {fmtTime(item.at)}
        </span>
        <span className="mt-1 flex flex-wrap gap-1">
          <AccountChip account={account} />
          <SourceBadge source={item.source} />
        </span>
      </span>
      <span className="shrink-0 text-[15px] font-semibold num">−{rs(item.amount).slice(3)}</span>
    </motion.button>
  );
}
