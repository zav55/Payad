"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cx } from "./cx";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";

interface Props extends HTMLMotionProps<"button"> {
  variant?: Variant;
  size?: "md" | "lg" | "sm";
  block?: boolean;
  icon?: React.ReactNode;
}

const styles: Record<Variant, string> = {
  primary: "bg-grad text-white shadow-[0_8px_24px_-8px_rgba(123,92,246,0.7)]",
  secondary: "bg-surface-2 text-ink border border-line",
  ghost: "bg-transparent text-mute hover:text-ink",
  danger: "bg-danger text-white",
  outline: "bg-transparent text-ink border border-line",
};

const sizes = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-6 text-base",
};

export function Button({ variant = "primary", size = "md", block, icon, className, children, disabled, ...rest }: Props) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      disabled={disabled}
      className={cx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold select-none transition-opacity",
        styles[variant],
        sizes[size],
        block && "w-full",
        disabled && "opacity-40 pointer-events-none",
        className,
      )}
      {...rest}
    >
      {icon}
      {children as React.ReactNode}
    </motion.button>
  );
}

export function IconButton({ className, children, label, ...rest }: HTMLMotionProps<"button"> & { label: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      aria-label={label}
      title={label}
      className={cx("grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-ink border border-line", className)}
      {...rest}
    >
      {children as React.ReactNode}
    </motion.button>
  );
}
