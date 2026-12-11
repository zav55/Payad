"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { rs } from "@/lib/format";
import { bankById } from "@/lib/sample-data";
import type { Account } from "@/lib/types";
import { cx } from "./cx";

/** Abstract shapes on the card, drawn per bank so each card looks a little different. */
function Shapes({ seed }: { seed: number }) {
  const r = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden>
      <circle cx={220 + r(1) * 60} cy={-10 + r(2) * 40} r={60 + r(3) * 30} fill="rgba(0,0,0,0.12)" />
      <path d={`M0 ${140 + r(4) * 20} Q ${80 + r(5) * 40} ${110 + r(6) * 30} 160 180 L0 180 Z`} fill="rgba(255,255,255,0.18)" />
      <circle cx={30 + r(7) * 40} cy={20} r={14} fill="rgba(0,0,0,0.15)" />
    </svg>
  );
}

export function AccountCard({
  account,
  paid,
  onClick,
  className,
}: {
  account: Account;
  paid?: number;
  onClick?: () => void;
  className?: string;
}) {
  const bank = bankById(account.bankId);
  const seed = account.id.charCodeAt(1) * 7 + Number(account.last4);
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={cx("relative h-[184px] w-full overflow-hidden rounded-card p-5 text-left", className)}
      style={{ background: bank?.color, color: bank?.ink }}
    >
      <Shapes seed={seed} />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[15px] font-semibold">{bank?.name}</p>
            <p className="text-[13px] opacity-75">{account.title}</p>
          </div>
          <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ background: "rgba(0,0,0,0.14)" }}>
            {account.type === "business" ? "Business" : "Personal"}
          </span>
        </div>
        <div>
          {paid !== undefined && (
            <>
              <p className="text-[12px] opacity-75">Paid this month</p>
              <p className="text-[28px] font-bold leading-tight num">{rs(paid)}</p>
            </>
          )}
          <p className="mt-1 text-[14px] tracking-widest opacity-80 num">•••• {account.last4}</p>
        </div>
      </div>
    </motion.button>
  );
}

/** Swipeable carousel with dots; cards fan out from a stack once per session (inspiration 5). */
export function CardCarousel({
  accounts,
  paid,
  onOpen,
  onAdd,
}: {
  accounts: Account[];
  paid: (id: string) => number;
  onOpen: (id: string) => void;
  onAdd: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const [fan] = useState(() => {
    if (typeof window === "undefined") return false;
    const seen = sessionStorage.getItem("payad.fan");
    sessionStorage.setItem("payad.fan", "1");
    return !seen;
  });
  const total = accounts.length + 1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => setActive(Math.round(el.scrollLeft / (el.clientWidth * 0.86)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
        {accounts.map((a, i) => (
          <motion.div
            key={a.id}
            className="w-[86%] shrink-0 snap-center"
            initial={fan && !reduce ? { y: 40 + i * 14, rotate: -6 + i * 4, opacity: 0 } : false}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 26, delay: fan ? i * 0.07 : 0 }}
          >
            <AccountCard account={a} paid={paid(a.id)} onClick={() => onOpen(a.id)} />
          </motion.div>
        ))}
        <div className="w-[86%] shrink-0 snap-center">
          <button
            onClick={onAdd}
            className="flex h-[184px] w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-line text-mute"
          >
            <Plus size={28} strokeWidth={1.75} />
            <span className="text-[15px] font-medium">Add account</span>
          </button>
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={cx("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-p2" : "w-1.5 bg-line")} />
        ))}
      </div>
    </div>
  );
}
