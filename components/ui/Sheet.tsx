"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { cx } from "./cx";
import { exit, sheetSpring } from "./motion";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  full?: boolean;
  className?: string;
}

/** Bottom sheet: 28px top radius. Closes with a swipe down, the close button or a tap on the backdrop. */
export function Sheet({ open, onClose, title, children, footer, full, className }: SheetProps) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <motion.div
            className="absolute inset-0 bg-[var(--scrim)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, transition: exit }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            className={cx(
              "relative flex w-full max-w-[480px] flex-col rounded-t-sheet bg-bg shadow-[0_-8px_40px_-12px_rgba(0,0,0,0.25)]",
              full ? "h-[94dvh]" : "max-h-[92dvh]",
              className,
            )}
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0, transition: exit } : { y: "100%", transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
            transition={reduce ? { duration: 0.2 } : sheetSpring}
            drag={reduce ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            dragListener
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="flex justify-center pt-2">
              <span className="h-[5px] w-9 rounded-full bg-mute/40" />
            </div>
            <div className="relative flex items-center justify-center px-5 pb-2 pt-3">
              {title && <h2 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>}
              <button
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-2 grid h-9 w-9 place-items-center rounded-full bg-ink/[0.07] text-mute"
              >
                <X size={16} />
              </button>
            </div>
            <div
              className="flex-1 overflow-y-auto px-4 pb-4"
              onPointerDownCapture={(e) => e.stopPropagation()}
            >
              {children}
            </div>
            {footer && (
              <div className="border-t border-line px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Bottom bar used on filter sheets and forms: "Reset all" text button + bright pill. */
export function SheetBar({ left, right }: { left?: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>{left}</div>
      <div className="flex-1 max-w-[220px]">{right}</div>
    </div>
  );
}
