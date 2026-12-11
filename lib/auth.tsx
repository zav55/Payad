"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

/**
 * Who is using the app right now.
 * - "demo": looking around with sample data, nothing is saved.
 * - "in": signed in with Supabase.
 * - "out": nobody, so app screens send you to sign in.
 */
export type AuthStatus = "loading" | "out" | "demo" | "in";

type Auth = {
  status: AuthStatus;
  session: Session | null;
  /** Signed in with an email code, has an authenticator app, and hasn't entered its code yet. */
  needsTotp: boolean;
  /** Arrived from an invite or email link in this visit. */
  fromLink: boolean;
  enterDemo: () => void;
  leaveDemo: () => void;
  signOut: () => Promise<void>;
  /** Re-reads the session and assurance level (after a TOTP check, for example). */
  refresh: () => Promise<void>;
};

const DEMO_KEY = "payad.demo";
const Ctx = createContext<Auth | null>(null);

/** Passkey sign-ins are already two factors (the phone plus its fingerprint or face). */
function usedPasskey(session: Session | null): boolean {
  const token = session?.access_token;
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/"))) as { amr?: { method: string }[] };
    return (payload.amr ?? []).some((m) => /passkey|webauthn/i.test(m.method));
  } catch {
    return false;
  }
}

/** Adds a "signed in" row to the audit log of every business this person belongs to. */
export async function logSignIn(how: string) {
  const sb = supabase();
  const { data: user } = await sb.auth.getUser();
  const uid = user.user?.id;
  if (!uid) return;
  const { data: orgs } = await sb.from("members").select("org_id").eq("user_id", uid);
  if (!orgs?.length) return;
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const device = /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android phone" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows computer" : "a device";
  await sb.from("audit_log").insert(orgs.map((o) => ({ org_id: o.org_id, type: "sign_in", entity: "session", action: `Signed in with ${how} on ${device}` })));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [session, setSession] = useState<Session | null>(null);
  const [needsTotp, setNeedsTotp] = useState(false);
  const [fromLink] = useState(() => typeof window !== "undefined" && /type=(invite|magiclink|signup|recovery)/.test(window.location.hash));

  const apply = useCallback(async (s: Session | null) => {
    setSession(s);
    if (s) {
      localStorage.removeItem(DEMO_KEY);
      const { data } = await supabase().auth.mfa.getAuthenticatorAssuranceLevel();
      setNeedsTotp(!!data && data.currentLevel === "aal1" && data.nextLevel === "aal2" && !usedPasskey(s));
      setStatus("in");
    } else {
      setNeedsTotp(false);
      setStatus(localStorage.getItem(DEMO_KEY) === "1" ? "demo" : "out");
    }
  }, []);

  useEffect(() => {
    const sb = supabase();
    let alive = true;
    sb.auth.getSession().then(({ data }) => {
      if (alive) void apply(data.session);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      // Don't call Supabase inside this callback (it can deadlock); defer it.
      setTimeout(() => {
        if (alive) void apply(s);
      }, 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [apply]);

  const value = useMemo<Auth>(
    () => ({
      status,
      session,
      needsTotp,
      fromLink,
      enterDemo() {
        localStorage.setItem(DEMO_KEY, "1");
        setStatus("demo");
      },
      leaveDemo() {
        localStorage.removeItem(DEMO_KEY);
        setStatus("out");
      },
      async signOut() {
        await supabase().auth.signOut();
        localStorage.removeItem(DEMO_KEY);
        setSession(null);
        setStatus("out");
      },
      async refresh() {
        const { data } = await supabase().auth.getSession();
        await apply(data.session);
      },
    }),
    [status, session, needsTotp, fromLink, apply],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): Auth {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
