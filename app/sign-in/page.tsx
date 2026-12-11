"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Eye, Fingerprint, KeyRound, LifeBuoy, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CodeBoxes } from "@/components/auth/CodeBoxes";
import { TotpSetup } from "@/components/auth/TotpSetup";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { Screen, ScreenHeader } from "@/components/ui/ScreenHeader";
import { logSignIn, useAuth } from "@/lib/auth";
import { plainError, supabase } from "@/lib/supabase";

/**
 * start      → passkey sign-in (normal), or "Lost your phone?", or sample data
 * email/code → a 6-digit code (or link) by email; only invited people get one
 * totp       → the authenticator code, when one is set up (lost-phone path)
 * passkey    → create a passkey on this phone (first time, or a new phone)
 * totp-setup → add the authenticator app as the backup
 */
type Step = "start" | "email" | "code" | "totp" | "passkey" | "totp-setup";

const slide = { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 }, transition: { type: "spring" as const, bounce: 0, duration: 0.4 } };

export default function SignIn() {
  const router = useRouter();
  const auth = useAuth();
  const [step, setStep] = useState<Step>("start");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [totp, setTotp] = useState("");
  const [left, setLeft] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pkDone, setPkDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const how = useRef(auth.fromLink ? "an email link" : "an email code");
  const routing = useRef(false);

  const go = (s: Step) => {
    setError(null);
    setStep(s);
  };

  const finish = useCallback(async () => {
    await logSignIn(how.current).catch(() => {});
    const sb = supabase();
    const uid = (await sb.auth.getUser()).data.user?.id;
    const { data } = await sb.from("members").select("org_id").eq("user_id", uid ?? "").limit(1);
    router.replace(data?.length ? "/home" : "/setup");
  }, [router]);

  /** Signed in: pick what's still missing (authenticator code, passkey), then go in. */
  const route = useCallback(async () => {
    if (routing.current) return;
    routing.current = true;
    try {
      if (auth.needsTotp) return go("totp");
      const { data } = await supabase().auth.passkey.list();
      if (!data?.length) return go("passkey");
      await finish();
    } finally {
      routing.current = false;
    }
  }, [auth.needsTotp, finish]);

  useEffect(() => {
    if (auth.status === "in" && (step === "start" || step === "email" || step === "code")) void route();
  }, [auth.status, step, route]);

  useEffect(() => {
    if (step !== "code" || left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [step, left]);

  const passkeySignIn = async () => {
    setBusy(true);
    setError(null);
    how.current = "a passkey";
    const { error } = await supabase().auth.signInWithPasskey();
    setBusy(false);
    if (error) setError(plainError(error));
    else navigator.vibrate?.(15);
  };

  const sendCode = async () => {
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/sign-in` },
    });
    setBusy(false);
    if (error) return setError(plainError(error));
    setCode("");
    setLeft(60);
    go("code");
  };

  const checkCode = async (token: string) => {
    setBusy(true);
    setError(null);
    how.current = "an email code";
    const { error } = await supabase().auth.verifyOtp({ email: email.trim(), token, type: "email" });
    setBusy(false);
    if (error) {
      setCode("");
      setError(plainError(error));
    }
  };

  const checkTotp = async (token: string) => {
    setBusy(true);
    setError(null);
    const sb = supabase();
    const { data } = await sb.auth.mfa.listFactors();
    const factor = data?.totp[0];
    if (!factor) {
      setBusy(false);
      return setError("No authenticator app is set up on this account.");
    }
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: token });
    setBusy(false);
    if (error) {
      setTotp("");
      return setError(plainError(error));
    }
    how.current += " and the authenticator app";
    await auth.refresh();
    go("passkey"); // Lost phone: offer a passkey on this one.
  };

  const createPasskey = async () => {
    setBusy(true);
    setError(null);
    const { error } = await supabase().auth.registerPasskey();
    setBusy(false);
    if (error) return setError(plainError(error));
    setPkDone(true);
    navigator.vibrate?.(15);
    setTimeout(afterPasskey, 600);
  };

  const afterPasskey = async () => {
    const { data } = await supabase().auth.mfa.listFactors();
    if (data?.totp.length) return finish();
    go("totp-setup");
  };

  const lookAround = () => {
    auth.enterDemo();
    router.push("/home");
  };

  const signedIn = auth.status === "in";
  const back = step === "start" ? "/" : undefined;

  return (
    <Screen nav={false} className="flex flex-col">
      <ScreenHeader back={back} right={step === "email" || step === "code" ? <Button variant="ghost" size="sm" onClick={() => go("start")}>Cancel</Button> : undefined} />
      <AnimatePresence mode="wait">
        <motion.section key={step} {...slide} className="flex flex-1 flex-col pt-4">
          {step === "start" && (
            <>
              <Fingerprint className="mb-4 text-accent" size={32} strokeWidth={1.5} />
              <h1 className="text-[28px] font-bold">Sign in to Payad</h1>
              <p className="mt-1 text-[15px] text-mute">Use the passkey on this phone: your fingerprint or face. No password.</p>
              {auth.status === "loading" || (signedIn && step === "start") ? <p className="mt-6 text-[14px] text-mute">Checking…</p> : null}
              {error && (
                <Banner tone="danger" className="mt-4">
                  {error}
                </Banner>
              )}
              <div className="flex-1" />
              <Button block size="lg" onClick={passkeySignIn} disabled={busy || auth.status === "loading"} icon={<Fingerprint size={18} />}>
                {busy ? "Waiting for your phone…" : "Sign in with passkey"}
              </Button>
              <Button block variant="ghost" className="mt-1" onClick={() => go("email")} icon={<LifeBuoy size={18} />}>
                Lost your phone? / First time here?
              </Button>
              <div className="mt-4 border-t border-line pt-4 text-center">
                <p className="text-[13px] text-mute">Payad is invite-only. Your invite comes by email.</p>
                <Button variant="ghost" size="sm" className="mt-1" onClick={lookAround} icon={<Eye size={16} />}>
                  Look around with sample data
                </Button>
              </div>
            </>
          )}

          {step === "email" && (
            <>
              <Mail className="mb-4 text-accent" size={32} strokeWidth={1.5} />
              <h1 className="text-[28px] font-bold">Your email</h1>
              <p className="mt-1 text-[15px] text-mute">The one your invite went to. We&apos;ll send a 6-digit code.</p>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && /.+@.+\..+/.test(email) && sendCode()}
                aria-label="Email"
                placeholder="you@business.pk"
                className="mt-6 h-14 rounded-row border border-line bg-surface px-4 text-[17px] outline-none focus:border-accent"
              />
              {error && (
                <Banner tone="danger" className="mt-4">
                  {error}
                </Banner>
              )}
              <div className="flex-1" />
              <Button block size="lg" onClick={sendCode} disabled={busy || !/.+@.+\..+/.test(email)}>
                {busy ? "Sending…" : "Send code"}
              </Button>
            </>
          )}

          {step === "code" && (
            <>
              <h1 className="text-[28px] font-bold">Enter the code</h1>
              <p className="mt-1 text-[15px] text-mute">Sent to {email}. Enter the 6 digits, or tap the link in the email on this phone.</p>
              <div className="mt-6">
                <CodeBoxes
                  value={code}
                  autoFocus
                  onChange={(v) => {
                    setCode(v);
                    if (v.length === 6) void checkCode(v);
                  }}
                />
              </div>
              {busy && <p className="mt-3 text-center text-[14px] text-mute">Checking…</p>}
              {error && (
                <Banner tone="danger" className="mt-4">
                  {error}
                </Banner>
              )}
              <div className="mt-5 text-center">
                {left > 0 ? (
                  <p className="text-[14px] text-mute num">Resend in {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
                ) : (
                  <Button variant="ghost" onClick={sendCode} disabled={busy}>
                    Send a new code
                  </Button>
                )}
              </div>
              <Button variant="ghost" className="mt-1 self-center" onClick={() => go("email")}>
                Change email
              </Button>
            </>
          )}

          {step === "totp" && (
            <>
              <ShieldCheck className="mb-4 text-accent" size={32} strokeWidth={1.5} />
              <h1 className="text-[28px] font-bold">Authenticator code</h1>
              <p className="mt-1 text-[15px] text-mute">Open Google or Microsoft Authenticator and enter the 6-digit code for Payad.</p>
              <div className="mt-6">
                <CodeBoxes
                  value={totp}
                  autoFocus
                  label="Authenticator code"
                  onChange={(v) => {
                    setTotp(v);
                    if (v.length === 6) void checkTotp(v);
                  }}
                />
              </div>
              {busy && <p className="mt-3 text-center text-[14px] text-mute">Checking…</p>}
              {error && (
                <Banner tone="danger" className="mt-4">
                  {error}
                </Banner>
              )}
              <div className="flex-1" />
              <Button block variant="ghost" onClick={() => auth.signOut().then(() => go("start"))}>
                Cancel and sign out
              </Button>
            </>
          )}

          {step === "passkey" && (
            <>
              <h1 className="text-[28px] font-bold">Sign in with your fingerprint</h1>
              <p className="mt-1 text-[15px] text-mute">Create a passkey on this phone. Next time you sign in with your fingerprint or face. No password to remember.</p>
              <div className="flex flex-1 items-center justify-center py-8">
                <motion.div
                  className={cx("grid h-36 w-36 place-items-center rounded-full border", pkDone ? "border-accent bg-accent/10 text-accent" : "border-line bg-surface text-ink")}
                  animate={busy ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                  transition={{ repeat: busy ? Infinity : 0, duration: 0.9 }}
                >
                  {pkDone ? <Check size={56} /> : <Fingerprint size={64} strokeWidth={1.25} />}
                </motion.div>
              </div>
              {error && (
                <Banner tone="danger" className="mb-4">
                  {error}
                </Banner>
              )}
              <Button block size="lg" onClick={createPasskey} disabled={busy || pkDone} icon={<KeyRound size={18} />}>
                {busy ? "Waiting for your phone…" : pkDone ? "Passkey created" : "Create passkey"}
              </Button>
              <Button block variant="ghost" className="mt-1" onClick={afterPasskey} disabled={busy || pkDone}>
                Not on this device
              </Button>
            </>
          )}

          {step === "totp-setup" && (
            <>
              <h1 className="text-[28px] font-bold">Backup: authenticator app</h1>
              <p className="mb-5 mt-1 text-[15px] text-mute">If you lose this phone, your email plus a code from Google or Microsoft Authenticator gets you back in.</p>
              <TotpSetup
                onDone={async () => {
                  await auth.refresh();
                  await finish();
                }}
              />
              <Button block variant="ghost" className="mt-1" onClick={finish}>
                Do it later from Settings
              </Button>
            </>
          )}
        </motion.section>
      </AnimatePresence>
    </Screen>
  );
}
