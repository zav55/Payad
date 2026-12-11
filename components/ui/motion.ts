import type { Transition } from "framer-motion";

/**
 * Motion tokens (docs/design.md, Motion).
 * Springs follow Apple's damping/response model through framer-motion's bounce/duration:
 * no overshoot for ordinary UI, a little bounce only after a flick or drag release.
 */
export const spring: Transition = { type: "spring", bounce: 0, duration: 0.4 };
export const softSpring: Transition = { type: "spring", bounce: 0, duration: 0.5 };
/** Sheets and drawers: the release carries momentum, so a small bounce. */
export const sheetSpring: Transition = { type: "spring", bounce: 0.12, duration: 0.42 };
/** Press feedback: instant, 100 ms. */
export const press: Transition = { duration: 0.1, ease: "easeOut" };
/** Exits are faster than entrances. */
export const exit: Transition = { duration: 0.18, ease: [0.4, 0, 1, 1] };
export const easeOut = [0.16, 1, 0.3, 1] as const;
