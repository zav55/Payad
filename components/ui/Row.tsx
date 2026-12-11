"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { cx } from "./cx";
import { spring } from "./motion";

interface RowProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  sub?: React.ReactNode;
  value?: React.ReactNode;
  chevron?: boolean;
  onClick?: () => void;
  danger?: boolean;
  className?: string;
  right?: React.ReactNode;
}

/** Icon · label · value on the right · chevron (inspiration 1). */
export function Row({ icon, label, sub, value, chevron, onClick, danger, className, right }: RowProps) {
  const El = onClick ? motion.button : motion.div;
  return (
    <El
      data-row
      onClick={onClick}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      className={cx(
        "flex min-h-[52px] w-full items-center gap-3 rounded-row bg-surface px-4 py-3 text-left transition-colors duration-150",
        onClick && "active:bg-surface-2 hover:bg-surface-2",
        className,
      )}
    >
      {icon && <span className={cx("shrink-0", danger ? "text-danger" : "text-mute")}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={cx("block truncate text-[16px] tracking-[-0.01em]", danger ? "text-danger" : "text-ink")}>{label}</span>
        {sub && <span className="mt-0.5 block text-[13px] leading-[18px] text-mute">{sub}</span>}
      </span>
      {value !== undefined && <span className="min-w-0 max-w-[55%] truncate text-right text-[15px] text-mute num">{value}</span>}
      {right}
      {chevron && <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-mute" />}
    </El>
  );
}

/** A row that expands an inline picker in place (height + fade), like inspiration 1. */
export function ExpandRow({
  icon,
  label,
  value,
  open,
  onToggle,
  children,
}: {
  icon?: React.ReactNode;
  label: React.ReactNode;
  value?: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <div data-row className="overflow-hidden rounded-row bg-surface">
      <button onClick={onToggle} aria-expanded={open} className="flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left">
        {icon && <span className="shrink-0 text-mute">{icon}</span>}
        <span className="flex-1 text-[15px] text-ink">{label}</span>
        <span className="text-[14px] text-ink num">{value}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={spring}
          >
            <div className="px-3 pb-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Group({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cx("space-y-2", className)}>
      {title && <h3 className="px-4 text-[13px] font-medium text-mute">{title}</h3>}
      <div className="card overflow-hidden rounded-card [&>*+*]:border-t [&>*+*]:border-line [&>[data-row]]:!rounded-none [&>[data-row]]:!bg-transparent [&>button[data-row]:hover]:!bg-ink/[0.04]">
        {children}
      </div>
    </section>
  );
}
