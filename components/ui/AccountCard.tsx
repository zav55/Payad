"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { rs } from "@/lib/format";
import { bankById } from "@/lib/sample-data";
import type { Account } from "@/lib/types";
import { cx } from "./cx";

/** Flat shapes in the other inspiration 5 colours, chosen per account so each card looks its own. */
const MOTIF: Record<string, { blob: string; line: string; dot: string }> = {
  "#FCBA00": { blob: "#1877FC", line: "#FFFFFF", dot: "#F7B6D2" },
  "#FCF6F0": { blob: "#F7B6D2", line: "#0A0A0A", dot: "#E8332A" },
  "#1877FC": { blob: "#0A0A0A", line: "#FFFFFF", dot: "#FCBA00" },
  "#F7B6D2": { blob: "#E8332A", line: "#FFFFFF", dot: "#1877FC" },
  "#0A0A0A": { blob: "#1877FC", line: "#FCBA00", dot: "#F7B6D2" },
  "#E8332A": { blob: "#F7B6D2", line: "#0A0A0A", dot: "#FCBA00" },
};

function Shapes({ seed, color }: { seed: number; color: string }) {
  const m = MOTIF[color.toUpperCase()] ?? MOTIF["#FCBA00"]!;
  const r = (n: number) => ((seed * 9301 + n * 49297) % 233280) / 233280;
  const y = 26 + r(1) * 40;
  const k = 24 + r(8) * 26;
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 184" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <circle cx={-10 + r(2) * 30} cy={-18 + r(3) * 16} r={46 + r(4) * 12} fill={m.blob} />
      <path
        d={`M${30 + r(9) * 30} ${y} C 90 ${y - k}, 120 ${y + k}, 170 ${y - 6} S ${220 + r(10) * 30} ${y - k}, 262 ${y + 6}`}
        fill="none"
        stroke={m.line}
        strokeWidth={11}
        strokeLinecap="round"
        opacity={0.9}
      />
      <circle cx={282 + r(5) * 10} cy={96 + r(6) * 14} r={16 + r(7) * 8} fill={m.dot} />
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
      transition={{ duration: 0.1 }}
      className={cx("relative h-[184px] w-full overflow-hidden rounded-card p-5 text-left ring-1 ring-inset ring-white/10", className)}
      style={{ background: bank?.color, color: bank?.ink }}
    >
      <Shapes seed={seed} color={bank?.color ?? "#FCBA00"} />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-end">
          <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ background: bank?.ink, color: bank?.color }}>
            {bank?.short}
          </span>
        </div>
        <div>
          {paid !== undefined && (
            <>
              <p className="text-[12px] font-medium opacity-80">Paid this month</p>
              <p className="text-[30px] font-semibold leading-tight tracking-[-0.02em] num">{rs(paid)}</p>
            </>
          )}
          <div className="mt-2 flex items-end justify-between text-[13px] font-medium num">
            <span className="tracking-[0.12em] opacity-85">•••• {account.last4}</span>
            <span className="text-right leading-tight opacity-85">
              {bank?.name}
              <br />
              <span className="opacity-80">{account.type === "business" ? "Business" : "Personal"}</span>
            </span>
          </div>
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
  onDark,
}: {
  accounts: Account[];
  paid: (id: string) => number;
  onOpen: (id: string) => void;
  onAdd: () => void;
  /** The carousel sits on the black home panel. */
  onDark?: boolean;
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
            transition={{ type: "spring", bounce: 0.15, duration: 0.7, delay: fan ? 0.1 + i * 0.08 : 0 }}
          >
            <AccountCard account={a} paid={paid(a.id)} onClick={() => onOpen(a.id)} />
          </motion.div>
        ))}
        <div className="w-[86%] shrink-0 snap-center">
          <button
            onClick={onAdd}
            className={cx(
              "flex h-[184px] w-full flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed",
              onDark ? "border-white/20 text-white/70" : "border-line text-mute",
            )}
          >
            <Plus size={28} strokeWidth={1.75} />
            <span className="text-[15px] font-medium">Add account</span>
          </button>
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={cx(
              "h-1.5 rounded-full transition-all duration-300 ease-out",
              i === active ? cx("w-5", onDark ? "bg-white" : "bg-ink") : cx("w-1.5", onDark ? "bg-white/25" : "bg-ink/20"),
            )}
          />
        ))}
      </div>
    </div>
  );
}
