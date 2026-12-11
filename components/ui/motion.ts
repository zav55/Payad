import type { Transition } from "framer-motion";

/** The one spring used across the app (docs/design.md → Motion). */
export const spring: Transition = { type: "spring", stiffness: 380, damping: 32 };
export const softSpring: Transition = { type: "spring", stiffness: 260, damping: 30 };
