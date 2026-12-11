"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

function Smile({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 8" className={`absolute h-2 ${className}`} aria-hidden>
      <path d="M2 2 Q12 10 22 2" fill="none" stroke="#0A0A0A" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Our own success illustration: four flat characters in the inspiration 5 colours, with a tick. */
function Illustration() {
  const reduce = useReducedMotion();
  const pop = (d: number) =>
    reduce ? {} : { initial: { y: 48, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { type: "spring" as const, bounce: 0.3, duration: 0.7, delay: d } };
  const eyes = "absolute top-5 h-1.5 w-1.5 rounded-full bg-black";
  return (
    <div className="relative h-48 w-60">
      <motion.div {...pop(0.05)} className="absolute bottom-0 left-0 h-16 w-24 rounded-t-[40px] rounded-b-[14px] bg-pink">
        <span className={`${eyes} left-6`} />
        <span className={`${eyes} left-10`} />
      </motion.div>
      <motion.div {...pop(0.12)} className="absolute bottom-0 left-[72px] h-36 w-20 rounded-[10px] bg-white">
        <span className={`${eyes} left-6`} />
        <span className={`${eyes} left-11`} />
        <Smile className="left-1/2 top-9 w-5 -translate-x-1/2" />
      </motion.div>
      <motion.div {...pop(0.18)} className="absolute bottom-0 left-[140px] h-44 w-10 rounded-t-full bg-black">
        <span className="absolute left-2 top-6 h-1.5 w-1.5 rounded-full bg-white" />
        <span className="absolute left-5 top-6 h-1.5 w-1.5 rounded-full bg-white" />
      </motion.div>
      <motion.div {...pop(0.24)} className="absolute bottom-0 right-0 h-16 w-16 rounded-t-full rounded-b-[12px] bg-yellow">
        <span className={`${eyes} left-4`} />
        <span className={`${eyes} right-4`} />
        <Smile className="left-1/2 top-9 w-6 -translate-x-1/2" />
      </motion.div>
      <motion.div
        initial={reduce ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", bounce: 0.4, duration: 0.6, delay: 0.4 }}
        className="absolute -top-2 left-[4px] grid h-12 w-12 place-items-center rounded-full bg-yellow text-black"
      >
        <Check size={26} strokeWidth={3} />
      </motion.div>
    </div>
  );
}

export function SuccessScreen({ title, body, actions }: { title: string; body?: string; actions: React.ReactNode }) {
  return (
    <motion.div
      initial={{ clipPath: "circle(0% at 50% 100%)" }}
      animate={{ clipPath: "circle(150% at 50% 100%)" }}
      transition={{ type: "spring", bounce: 0, duration: 0.7 }}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-between overflow-hidden bg-[#0C5AFC] px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-24 text-white"
      role="alertdialog"
      aria-label={title}
    >
      <div className="flex flex-col items-center text-center">
        <Illustration />
        <h1 className="mt-8 text-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
        {body && <p className="mt-2 max-w-[300px] text-[16px] text-white">{body}</p>}
      </div>
      <div className="w-full max-w-[420px] space-y-2">{actions}</div>
    </motion.div>
  );
}
