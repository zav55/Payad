"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Each navigation fades the new screen in over 200 ms.
 * Opacity only: a transform here would break the screens' fixed bottom bars.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
