"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useRef } from "react";

export interface SwipeAction {
  label: string;
  icon: React.ReactNode;
  color: string;
  /** Text colour on the action; white unless the colour is light (yellow). */
  ink?: string;
  onAction: () => void;
}

/**
 * Row with actions under it. Swipe left to reveal `left` actions (e.g. Pause, Delete);
 * swipe right past the threshold to run `right` (e.g. Make draft now).
 */
export function SwipeRow({ children, left = [], right }: { children: React.ReactNode; left?: SwipeAction[]; right?: SwipeAction }) {
  const x = useMotionValue(0);
  const width = left.length * 80;
  const rightOpacity = useTransform(x, [0, 90], [0, 1]);
  const leftOpacity = useTransform(x, [-width, -20, 0], [1, 0.3, 0]);
  const moved = useRef(false);

  const close = () => animate(x, 0, { type: "spring", bounce: 0, duration: 0.35 });

  return (
    <div className="relative overflow-hidden rounded-row">
      {right && (
        <motion.button
          style={{ opacity: rightOpacity, background: right.color, color: right.ink ?? "#FFFFFF" }}
          onClick={right.onAction}
          className="absolute inset-y-0 left-0 flex w-1/2 items-center gap-2 pl-5 text-[14px] font-semibold"
        >
          {right.icon}
          {right.label}
        </motion.button>
      )}
      {left.length > 0 && (
        <motion.div style={{ opacity: leftOpacity }} className="absolute inset-y-0 right-0 flex">
          {left.map((a) => (
            <button
              key={a.label}
              onClick={() => {
                close();
                a.onAction();
              }}
              className="flex w-20 flex-col items-center justify-center gap-1 text-[13px] font-semibold"
              style={{ background: a.color, color: a.ink ?? "#FFFFFF" }}
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </motion.div>
      )}
      <motion.div
        drag="x"
        style={{ x }}
        dragConstraints={{ left: -width, right: right ? 140 : 0 }}
        dragElastic={0.1}
        onDragStart={() => (moved.current = true)}
        onDragEnd={(_, info) => {
          if (right && info.offset.x > 100) {
            right.onAction();
            close();
          } else if (info.offset.x < -50 && width) {
            animate(x, -width, { type: "spring", bounce: 0, duration: 0.35 });
          } else close();
          setTimeout(() => (moved.current = false), 50);
        }}
        onClickCapture={(e) => {
          if (moved.current || x.get() !== 0) {
            e.stopPropagation();
            e.preventDefault();
            close();
          }
        }}
        className="relative touch-pan-y"
      >
        {children}
      </motion.div>
    </div>
  );
}
