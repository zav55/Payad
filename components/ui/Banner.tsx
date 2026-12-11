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
    default: "card text-ink [&_.banner-icon]:text-mute",
    warn: "card text-ink [&_.banner-icon]:bg-yellow [&_.banner-icon]:text-black",
    danger: "card text-ink [&_.banner-icon]:bg-danger-fill [&_.banner-icon]:text-white",
    brand: "card text-ink [&_.banner-icon]:bg-accent-fill [&_.banner-icon]:text-white",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={cx("flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[15px]", tones[tone], className)}
      role="status"
    >
      {icon && <span className="banner-icon grid h-8 w-8 shrink-0 place-items-center rounded-full [&_svg]:h-4 [&_svg]:w-4">{icon}</span>}
      <div className="flex-1">{children}</div>
      {action}
    </motion.div>
  );
}
