"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Fingerprint } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "./Button";
import { Sheet } from "./Sheet";
import { cx } from "./cx";

/**
 * Fingerprint prompt before sensitive actions, with a PIN fallback.
 * UI only for now: phase 4 calls WebAuthn (passkey) here.
 */
export function ReauthSheet() {
  const { reauth, setReauth } = useStore();
  const [stage, setStage] = useState<"idle" | "scanning" | "ok" | "pin">("idle");
  const [pin, setPin] = useState("");

  const finish = (ok: boolean) => {
    setStage("idle");
    setPin("");
    reauth?.resolve(ok);
    setReauth(null);
  };

  const scan = () => {
    setStage("scanning");
    setTimeout(() => {
      setStage("ok");
      navigator.vibrate?.(18);
      setTimeout(() => finish(true), 550);
    }, 900);
  };

  const typePin = (d: string) => {
    const next = (pin + d).slice(0, 6);
    setPin(next);
    if (next.length === 6) setTimeout(() => finish(true), 250);
  };

  return (
    <Sheet open={!!reauth} onClose={() => finish(false)} title="Confirm it's you">
      <div className="flex flex-col items-center pb-2 text-center">
        <p className="mb-6 max-w-[280px] text-[15px] text-mute">{reauth?.reason}</p>
        {stage !== "pin" ? (
          <>
            <motion.button
              onClick={scan}
              disabled={stage !== "idle"}
              whileTap={{ scale: 0.94 }}
              aria-label="Confirm with fingerprint"
              className={cx("relative grid h-28 w-28 place-items-center rounded-full border", stage === "ok" ? "border-accent bg-accent/15 text-accent" : "border-line bg-surface text-ink")}
            >
              {stage === "scanning" && <motion.span className="absolute inset-0 rounded-full border-2 border-accent" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.35, opacity: 0 }} transition={{ repeat: Infinity, duration: 0.9 }} />}
              <AnimatePresence mode="wait">
                {stage === "ok" ? (
                  <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Check size={44} />
                  </motion.span>
                ) : (
                  <motion.span key="fp">
                    <Fingerprint size={52} strokeWidth={1.5} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <p className="mt-4 text-[15px] font-medium">{stage === "scanning" ? "Checking…" : stage === "ok" ? "Confirmed" : "Touch to confirm with fingerprint or face"}</p>
            <Button variant="ghost" className="mt-4" onClick={() => setStage("pin")}>
              Use PIN instead
            </Button>
          </>
        ) : (
          <>
            <div className="mb-6 flex gap-3" aria-label={`${pin.length} of 6 digits`}>
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className={cx("h-3.5 w-3.5 rounded-full", i < pin.length ? "bg-accent-fill" : "bg-line")} />
              ))}
            </div>
            <div className="grid w-full max-w-[300px] grid-cols-3 gap-2">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
                k === "" ? (
                  <span key={i} />
                ) : (
                  <button key={i} onClick={() => (k === "⌫" ? setPin(pin.slice(0, -1)) : typePin(k))} className="h-14 rounded-2xl bg-surface text-[22px] num active:bg-surface-2">
                    {k}
                  </button>
                ),
              )}
            </div>
            <Button variant="ghost" className="mt-3" onClick={() => setStage("idle")}>
              Use fingerprint
            </Button>
          </>
        )}
      </div>
    </Sheet>
  );
}
