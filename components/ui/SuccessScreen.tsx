"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

/** Our own success illustration: a stack of soft shapes with a tick on top. */
function Illustration() {
  const reduce = useReducedMotion();
  const pop = (d: number) => (reduce ? {} : { initial: { y: 40, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { type: "spring" as const, stiffness: 300, damping: 18, delay: d } });
  return (
    <div className="relative h-48 w-56">
      <motion.div {...pop(0.05)} className="absolute bottom-0 left-2 h-20 w-24 rounded-[28px] bg-[#f9a8d4]" />
      <motion.div {...pop(0.12)} className="absolute bottom-0 left-20 h-36 w-20 rounded-[24px] bg-[#f3f0ff]" />
      <motion.div {...pop(0.2)} className="absolute bottom-0 right-2 h-16 w-16 rounded-full bg-[#fde047]">
        <span className="absolute left-4 top-5 h-1.5 w-1.5 rounded-full bg-[#1f1300]" />
        <span className="absolute right-4 top-5 h-1.5 w-1.5 rounded-full bg-[#1f1300]" />
        <span className="absolute left-1/2 top-9 h-2 w-6 -translate-x-1/2 rounded-b-full border-b-2 border-[#1f1300]" />
      </motion.div>
      <motion.div
        initial={reduce ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.35 }}
        className="absolute left-[92px] top-0 grid h-14 w-14 place-items-center rounded-full bg-[#0b0814] text-p2 shadow-xl"
      >
        <Check size={30} strokeWidth={3} />
      </motion.div>
    </div>
  );
}

export function SuccessScreen({ title, body, actions }: { title: string; body?: string; actions: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-between overflow-hidden px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-24 text-white"
      style={{ background: "linear-gradient(160deg, #7b5cf6 0%, #5b3fe0 55%, #2a1f6b 100%)" }}
      role="alertdialog"
      aria-label={title}
    >
      <div className="flex flex-col items-center text-center">
        <Illustration />
        <h1 className="mt-8 text-[28px] font-bold">{title}</h1>
        {body && <p className="mt-2 max-w-[300px] text-[15px] text-white/80">{body}</p>}
      </div>
      <div className="w-full max-w-[420px] space-y-2">{actions}</div>
    </motion.div>
  );
}
