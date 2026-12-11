"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// These two are public by design: the publishable key only works together with
// Row Level Security. Server keys never go here.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://gmxbwirubjsgghlsgvhh.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_-HE5rVu-6HrF5CrP-egw6g_uUtdtc4F";

let client: SupabaseClient | null = null;

/** One browser client for the whole app. It also picks up invite and email links. */
export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit", storageKey: "payad-auth" },
    });
  }
  return client;
}

/** Turns Supabase and WebAuthn errors into plain words. */
export function plainError(e: unknown): string {
  const err = (e ?? {}) as { code?: string; message?: string; name?: string };
  const code = err.code ?? "";
  const msg = (err.message ?? "").toLowerCase();
  if (code === "otp_disabled" || code === "signup_disabled" || msg.includes("signups not allowed") || msg.includes("user not found"))
    return "This email has no Payad invite.";
  if (err.name === "NotAllowedError" || code === "ERROR_CEREMONY_ABORTED" || msg.includes("timed out or was not allowed") || msg.includes("cancel"))
    return "Cancelled. Try again when you're ready.";
  if (code === "passkey_disabled") return "Passkeys are not switched on for Payad yet.";
  if (code === "webauthn_credential_not_found") return "This passkey isn't known. Use 'Lost your phone?' below.";
  if (code === "webauthn_challenge_expired") return "That took too long. Try again.";
  if (code === "otp_expired" || msg.includes("expired")) return "That code has expired. Ask for a new one.";
  if (code === "mfa_verification_failed" || msg.includes("invalid totp") || msg.includes("invalid code")) return "That code is wrong. Check the app and try again.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || msg.includes("rate limit")) return "Too many tries. Wait a minute and try again.";
  if (msg.includes("failed to fetch") || msg.includes("network")) return "No connection. Check your internet and try again.";
  return err.message ? `Something went wrong: ${err.message}` : "Something went wrong. Try again.";
}
