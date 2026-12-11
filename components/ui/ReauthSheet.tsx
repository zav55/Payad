"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Fingerprint } from "lucide-react";
import { useEffect, useState } from "react";
import { CodeBoxes } from "@/components/auth/CodeBoxes";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { plainError, supabase } from "@/lib/supabase";
import { Banner } from "./Banner";
import { Button } from "./Button";
import { Sheet } from "./Sheet";
import { cx } from "./cx";

/**
 * "Confirm it's you" before sensitive actions.
 * Signed in: the passkey is asked again (fingerprint or face); the authenticator
 * code is the fallback. Sample-data mode: a simulated check, nothing is saved.
 */
export function ReauthSheet() {
  const { reauth, setReauth } = useStore();
  const auth = useAuth();
  const real = auth.status === "in";
  const [stage, setStage] = useState<"idle" | "scanning" | "ok" | "code">("idle");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [totpId, setTotpId] = useState<string | null>(null);

  useEffect(() => {
    if (!reauth || !real) return;
    supabase()
      .auth.mfa.listFactors()
      .then(({ data }) => setTotpId(data?.totp[0]?.id ?? null));
  }, [reauth, real]);

  const finish = (ok: boolean) => {
    setStage("idle");
    setCode("");
    setError(null);
    reauth?.resolve(ok);
    setReauth(null);
  };

  const confirmed = () => {
    setStage("ok");
    navigator.vibrate?.(18);
    setTimeout(() => finish(true), 550);
  };

  const scan = async () => {
    setError(null);
    setStage("scanning");
    if (!real) return setTimeout(confirmed, 900);
    const sb = supabase();
    const before = auth.session?.user.id;
    const { data, error } = await sb.auth.signInWithPasskey();
    if (error) {
      setStage("idle");
      return setError(plainError(error));
    }
    // A passkey for a different person must never stand in for the owner.
    if (!before || data?.user?.id !== before) {
      await auth.signOut();
      setStage("idle");
      setError("That passkey belongs to someone else. You've been signed out.");
      return;
    }
    confirmed();
  };

  const checkCode = async (v: string) => {
    setError(null);
    if (!real) return setTimeout(confirmed, 250);
    if (!totpId) return;
    const { error } = await supabase().auth.mfa.challengeAndVerify({ factorId: totpId, code: v });
    if (error) {
      setCode("");
      return setError(plainError(error));
    }
    confirmed();
  };

  const canUseCode = !real || !!totpId;

  return (
    <Sheet open={!!reauth} onClose={() => finish(false)} title="Confirm it's you">
      <div className="flex flex-col items-center pb-2 text-center">
        <p className="mb-6 max-w-[280px] text-[15px] text-mute">{reauth?.reason}</p>
        {stage !== "code" ? (
          <>
            <motion.button
              onClick={scan}
              disabled={stage !== "idle"}
              whileTap={{ scale: 0.94 }}
              aria-label="Confirm with fingerprint or face"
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
            {error && (
              <Banner tone="danger" className="mt-4 w-full text-left">
                {error}
              </Banner>
            )}
            {canUseCode && (
              <Button variant="ghost" className="mt-4" onClick={() => (setError(null), setStage("code"))}>
                Use authenticator code instead
              </Button>
            )}
          </>
        ) : (
          <>
            <div className="w-full max-w-[340px]">
              <CodeBoxes
                value={code}
                autoFocus
                label="Authenticator code"
                onChange={(v) => {
                  setCode(v);
                  if (v.length === 6) void checkCode(v);
                }}
              />
            </div>
            <p className="mt-3 text-[13px] text-mute">The 6-digit code for Payad in your authenticator app.</p>
            {error && (
              <Banner tone="danger" className="mt-4 w-full text-left">
                {error}
              </Banner>
            )}
            <Button variant="ghost" className="mt-3" onClick={() => (setError(null), setStage("idle"))}>
              Use fingerprint
            </Button>
          </>
        )}
      </div>
    </Sheet>
  );
}
