"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Avatar, BankMark } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { t } from "@/lib/i18n";
import { BANKS } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

const PEOPLE = ["Ali Raza", "Ammi", "Farhan Malik", "Usman", "Saima Iqbal", "Bilal Ahmed", "Hina", "Zubair"];

/** One bubble that bursts out of the orb with a springy throw. */
function Burst({ i, n, children }: { i: number; n: number; children: React.ReactNode }) {
  const { x, y, r, d } = useMemo(() => {
    const angle = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * Math.PI * 1.35;
    const dist = 120 + ((i * 37) % 70);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist - 40, r: ((i * 53) % 40) - 20, d: (i % 5) * 0.025 };
  }, [i, n]);
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      initial={{ x: "-50%", y: "-50%", scale: 0.2, opacity: 0 }}
      animate={{ x: `calc(-50% + ${x}px)`, y: `calc(-50% + ${y}px)`, scale: 1, opacity: 1, rotate: r }}
      exit={{ x: "-50%", y: "-50%", scale: 0.2, opacity: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 11, mass: 0.8, delay: d }}
    >
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 + (i % 3), ease: "easeInOut" }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Splash() {
  const router = useRouter();
  const { state, actions } = useStore();
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ur = state.lang === "ur";

  const down = () => {
    setPressed(true);
    timer.current = setTimeout(() => {
      setRevealed(true);
      navigator.vibrate?.(15);
    }, 450);
  };
  const up = () => {
    setPressed(false);
    if (timer.current) clearTimeout(timer.current);
    setRevealed(true);
  };

  const bubbles = [
    ...PEOPLE.map((p) => <Avatar key={p} name={p} size={44} className="shadow-lg" />),
    ...BANKS.slice(0, 6).map((b) => <BankMark key={b.id} bankId={b.id} size={40} />),
  ];

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-[480px] flex-col overflow-hidden px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(16px+env(safe-area-inset-top))]">
      {/* soft background glow */}
      <div className="pointer-events-none absolute left-1/2 top-[38%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, rgba(123,92,246,0.55), transparent 60%)" }} />

      <div className="relative flex justify-end">
        <div className="flex rounded-full border border-line bg-surface p-1 text-[14px]" role="group" aria-label="Language">
          <button onClick={() => actions.setLang("ur")} aria-pressed={ur} className={cx("h-9 rounded-full px-4 font-urdu", ur ? "bg-surface-2 text-ink" : "text-mute")} lang="ur">
            اردو
          </button>
          <button onClick={() => actions.setLang("en")} aria-pressed={!ur} className={cx("h-9 rounded-full px-4", !ur ? "bg-surface-2 text-ink" : "text-mute")}>
            English
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div className="relative h-[220px] w-[220px]">
          <AnimatePresence>{revealed && !reduce && bubbles.map((b, i) => <Burst key={i} i={i} n={bubbles.length}>{b}</Burst>)}</AnimatePresence>

          {/* The liquid-glass orb */}
          <motion.button
            aria-label={t(state.lang, "Press and hold")}
            onPointerDown={down}
            onPointerUp={up}
            onPointerLeave={() => pressed && up()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setRevealed(true)}
            animate={{ scale: pressed ? 0.96 : revealed ? 0.62 : 1, y: revealed ? -10 : 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
            className="absolute inset-0 rounded-full"
            style={{
              background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), rgba(255,255,255,0.04) 45%, rgba(123,92,246,0.10) 70%), rgba(30,23,48,0.35)",
              boxShadow: "inset 0 2px 18px rgba(255,255,255,0.25), inset 0 -18px 40px rgba(34,211,238,0.25), 0 30px 80px -20px rgba(123,92,246,0.6)",
              backdropFilter: "blur(12px) saturate(160%)",
              WebkitBackdropFilter: "blur(12px) saturate(160%)",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            {/* iridescent rim */}
            <motion.span
              className="pointer-events-none absolute inset-[-2px] rounded-full opacity-80"
              style={{ background: "conic-gradient(from 200deg, transparent 0 40%, #7b5cf6 55%, #22d3ee 65%, transparent 80%)", filter: "blur(6px)", mask: "radial-gradient(circle, transparent 64%, #000 66%)", WebkitMask: "radial-gradient(circle, transparent 64%, #000 66%)" }}
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            />
            <span className="relative block text-[30px] font-bold tracking-tight text-white/90">{revealed ? "" : "Payad"}</span>
          </motion.button>
        </div>

        <div className="mt-6 h-[110px] text-center">
          <AnimatePresence mode="wait">
            {revealed ? (
              <motion.div key="hello" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <h1 className={cx("text-[30px] font-bold", ur && "urdu")} lang={ur ? "ur" : undefined}>
                  {t(state.lang, "Meet Payad.")}
                </h1>
                <p className="mt-1 text-[17px] text-mute" lang={ur ? "ur" : undefined}>
                  {ur ? "آپ کے payments، یاد رکھے گا۔" : "Aap ke payments, yaad rakhe ga."}
                </p>
                <p className="mt-1 text-[13px] text-mute/80">{ur ? "Your payments, remembered." : "آپ کے payments، یاد رکھے گا۔"}</p>
              </motion.div>
            ) : (
              <motion.p key="hint" className="text-[15px] text-mute" initial={{ opacity: 0 }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 2.4 }} lang={ur ? "ur" : undefined}>
                {t(state.lang, "Press and hold")}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative space-y-3">
        <Button block size="lg" onClick={() => router.push("/sign-in")}>
          {t(state.lang, "Continue")}
        </Button>
        <p className="text-center text-[12px] text-mute">Payad never sends money. You send it from your own bank app.</p>
      </div>
    </main>
  );
}
