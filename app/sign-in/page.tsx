"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Fingerprint, KeyRound, MessageCircle, ShieldCheck, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { OWNER } from "@/lib/sample-data";
import { useStore } from "@/lib/store";

type Step = "phone" | "code" | "passkey" | "totp";
const STEPS: Step[] = ["phone", "code", "passkey", "totp"];

// Sample-phase invite list. Phase 4 checks invites in Supabase.
const INVITED = ["3001234567"];

function Dots({ step }: { step: Step }) {
  const i = STEPS.indexOf(step);
  return (
    <div className="flex gap-1.5" aria-label={`Step ${i + 1} of 4`}>
      {STEPS.map((s, j) => (
        <span key={s} className={cx("h-1.5 rounded-full transition-all", j === i ? "w-6 bg-accent-fill" : j < i ? "w-1.5 bg-accent-fill" : "w-1.5 bg-line")} />
      ))}
    </div>
  );
}

function CodeBoxes({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        autoFocus={autoFocus}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="6-digit code"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="absolute inset-0 opacity-0"
      />
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={cx("grid h-14 place-items-center rounded-2xl border text-[24px] font-semibold num", i === value.length ? "border-accent bg-surface-2" : "border-line bg-surface")}>
            {value[i] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A made-up QR-like pattern for the sample phase. Phase 4 renders the real otpauth:// URI. */
function FakeQr() {
  const n = 25;
  const cells: boolean[] = [];
  let x = 1234567;
  for (let i = 0; i < n * n; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    cells.push(x % 3 === 0);
  }
  const finder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="h-44 w-44 rounded-2xl bg-white p-3" aria-label="QR code for your authenticator app">
      {cells.map((on, i) => {
        const r = Math.floor(i / n);
        const c = i % n;
        if (finder(r, c)) return null;
        return on ? <rect key={i} x={c} y={r} width="1" height="1" fill="#0A0A0A" /> : null;
      })}
      {[
        [0, 0],
        [0, n - 7],
        [n - 7, 0],
      ].map(([r, c]) => (
        <g key={`${r}-${c}`}>
          <rect x={c! } y={r!} width="7" height="7" fill="#0A0A0A" />
          <rect x={c! + 1} y={r! + 1} width="5" height="5" fill="#fff" />
          <rect x={c! + 2} y={r! + 2} width="3" height="3" fill="#0A0A0A" />
        </g>
      ))}
    </svg>
  );
}

export default function SignIn() {
  const router = useRouter();
  const { actions } = useStore();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("300 1234567");
  const [notInvited, setNotInvited] = useState(false);
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(30);
  const [pk, setPk] = useState<"idle" | "busy" | "done">("idle");
  const [totp, setTotp] = useState("");

  useEffect(() => {
    if (step !== "code" || left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [step, left]);

  useEffect(() => {
    if (code.length === 6) setTimeout(() => setStep("passkey"), 300);
  }, [code]);

  const sendCode = () => {
    const digits = phone.replace(/\D/g, "").replace(/^0/, "");
    if (!INVITED.includes(digits)) return setNotInvited(true);
    setNotInvited(false);
    setLeft(30);
    setStep("code");
  };

  const createPasskey = () => {
    setPk("busy");
    setTimeout(() => {
      setPk("done");
      navigator.vibrate?.(15);
      actions.logEvent("sign_in", "Created a passkey on iPhone 15 (Safari)");
      setTimeout(() => setStep("totp"), 600);
    }, 1100);
  };

  const finish = (withTotp: boolean) => {
    actions.updateSettings({ totpSet: withTotp }, withTotp ? "Set up authenticator app" : undefined);
    router.push("/setup");
  };

  return (
    <Screen nav={false} className="flex flex-col">
      <ScreenHeader back={step === "phone" ? "/" : undefined} right={<Dots step={step} />} />
      <AnimatePresence mode="wait">
        <motion.section key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: "spring", bounce: 0, duration: 0.4 }} className="flex flex-1 flex-col pt-4">
          {step === "phone" && (
            <>
              <Smartphone className="mb-4 text-accent" size={32} strokeWidth={1.5} />
              <h1 className="text-[28px] font-bold">Your phone number</h1>
              <p className="mt-1 text-[15px] text-mute">We&apos;ll send a 6-digit code by SMS.</p>
              <div className="mt-6 flex h-14 items-center rounded-row border border-line bg-surface focus-within:border-accent">
                <span className="flex h-full items-center whitespace-nowrap border-r border-line px-4 text-[17px] text-mute num">🇵🇰 +92</span>
                <input inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone number" className="h-full flex-1 bg-transparent px-4 text-[18px] outline-none num" placeholder="300 1234567" />
              </div>
              {notInvited && (
                <Banner tone="warn" className="mt-4" icon={<MessageCircle size={18} />}>
                  Payad is invite-only. Ask for an invite on WhatsApp.
                </Banner>
              )}
              <div className="flex-1" />
              <Button block size="lg" onClick={sendCode} disabled={phone.replace(/\D/g, "").length < 10}>
                Send code
              </Button>
              <p className="mt-3 text-center text-[12px] text-mute">Sample: {OWNER.phone} is invited.</p>
            </>
          )}

          {step === "code" && (
            <>
              <h1 className="text-[28px] font-bold">Enter the code</h1>
              <p className="mt-1 text-[15px] text-mute">Sent to +92 {phone}. Any 6 digits work in this preview.</p>
              <div className="mt-6">
                <CodeBoxes value={code} onChange={setCode} autoFocus />
              </div>
              <div className="mt-5 text-center">
                {left > 0 ? (
                  <p className="text-[14px] text-mute num">Resend in 0:{String(left).padStart(2, "0")}</p>
                ) : (
                  <Button variant="ghost" onClick={() => setLeft(30)}>
                    Resend code
                  </Button>
                )}
              </div>
              <Button variant="ghost" className="mt-2 self-center" onClick={() => setStep("phone")}>
                Change number
              </Button>
            </>
          )}

          {step === "passkey" && (
            <>
              <h1 className="text-[28px] font-bold">Sign in with your fingerprint</h1>
              <p className="mt-1 text-[15px] text-mute">Create a passkey on this phone. Next time you sign in with your fingerprint or face. No password to remember.</p>
              <div className="flex flex-1 items-center justify-center">
                <motion.div
                  className={cx("grid h-36 w-36 place-items-center rounded-full border", pk === "done" ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-ink")}
                  animate={pk === "busy" ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                  transition={{ repeat: pk === "busy" ? Infinity : 0, duration: 0.9 }}
                >
                  {pk === "done" ? <Check size={56} /> : <Fingerprint size={64} strokeWidth={1.25} />}
                </motion.div>
              </div>
              <Button block size="lg" onClick={createPasskey} disabled={pk !== "idle"} icon={<KeyRound size={18} />}>
                {pk === "busy" ? "Waiting for your phone…" : pk === "done" ? "Passkey created" : "Create passkey"}
              </Button>
            </>
          )}

          {step === "totp" && (
            <>
              <h1 className="text-[28px] font-bold">Backup: authenticator app</h1>
              <p className="mt-1 text-[15px] text-mute">If you lose this phone, a code from Google Authenticator or Microsoft Authenticator gets you back in.</p>
              <div className="mt-5 flex flex-col items-center gap-3">
                <FakeQr />
                <p className="rounded-full bg-surface px-3 py-1 text-[13px] text-mute num">JBSW Y3DP EHPK 3PXP</p>
              </div>
              <p className="mb-2 mt-5 px-1 text-[13px] text-mute">Enter the 6-digit code from the app</p>
              <CodeBoxes value={totp} onChange={setTotp} />
              <div className="flex-1" />
              <Button block size="lg" className="mt-6" disabled={totp.length < 6} icon={<ShieldCheck size={18} />} onClick={() => finish(true)}>
                Check and continue
              </Button>
              <Button block variant="ghost" className="mt-1" onClick={() => finish(false)}>
                Do it later from Settings
              </Button>
            </>
          )}
        </motion.section>
      </AnimatePresence>
    </Screen>
  );
}
