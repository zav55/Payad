"use client";

import { motion } from "framer-motion";
import { cx } from "./cx";

export function Banner({
  tone = "default",
  icon,
  children,
  action,
  className,
}: {
  tone?: "default" | "warn" | "danger" | "brand";
  icon?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const tones = {
    default: "bg-surface border-line text-ink",
    warn: "bg-warn/10 border-warn/30 text-warn",
    danger: "bg-danger/15 border-danger/40 text-[#ffd0da]",
    brand: "bg-p/15 border-p/30 text-[#ddd3ff]",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cx("flex items-center gap-3 rounded-2xl border px-4 py-3 text-[14px]", tones[tone], className)}
      role="status"
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <div className="flex-1">{children}</div>
      {action}
    </motion.div>
  );
}
