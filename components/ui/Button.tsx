"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cx } from "./cx";
import { press } from "./motion";

/**
 * Emphasis levels, highest first (the shadcn and MUI convention):
 * primary   one per screen, the action the screen exists for (blue fill)
 * inverse   strong but neutral: sign-in, confirm in a sheet (black in light, white in dark)
 * secondary neutral fill for everyday actions
 * outline   low emphasis next to a primary
 * ghost     text-only, for Cancel and Skip
 * danger    destructive or freezing actions
 */
type Variant = "primary" | "inverse" | "secondary" | "outline" | "ghost" | "danger";

interface Props extends HTMLMotionProps<"button"> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  block?: boolean;
  icon?: React.ReactNode;
}

const styles: Record<Variant, string> = {
  primary: "bg-accent-fill text-on-accent",
  inverse: "bg-inverse text-on-inverse",
  secondary: "bg-surface-2 text-ink",
  outline: "bg-transparent text-ink border border-line",
  ghost: "bg-transparent text-accent",
  danger: "bg-danger-fill text-white",
};

/** Heights: 36 for inline, 44 is the touch default, 52 for the main action at the bottom. */
const sizes = {
  sm: "h-9 px-4 text-[14px] gap-1.5",
  md: "h-11 px-5 text-[15px] gap-2",
  lg: "h-[52px] px-6 text-[16px] gap-2",
};

export function Button({ variant = "primary", size = "md", block, icon, className, children, disabled, ...rest }: Props) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={press}
      disabled={disabled}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-[opacity,background-color] duration-150",
        styles[variant],
        sizes[size],
        block && "w-full",
        disabled && "pointer-events-none opacity-40",
        className,
      )}
      {...rest}
    >
      {icon}
      {children as React.ReactNode}
    </motion.button>
  );
}

export function IconButton({
  className,
  children,
  label,
  tone = "neutral",
  ...rest
}: HTMLMotionProps<"button"> & { label: string; tone?: "neutral" | "primary" }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      transition={press}
      aria-label={label}
      title={label}
      className={cx(
        "grid h-11 w-11 shrink-0 place-items-center rounded-full",
        tone === "primary" ? "bg-accent-fill text-on-accent" : "bg-surface-2 text-ink",
        className,
      )}
      {...rest}
    >
      {children as React.ReactNode}
    </motion.button>
  );
}
