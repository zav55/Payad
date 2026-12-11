import { describe, expect, it } from "vitest";
import { plainError } from "@/lib/supabase";

describe("plainError", () => {
  it("says an uninvited email has no invite", () => {
    expect(plainError({ code: "otp_disabled", message: "Signups not allowed for otp" })).toBe("This email has no Payad invite.");
    expect(plainError({ message: "Signups not allowed for otp" })).toBe("This email has no Payad invite.");
  });
  it("treats a dismissed fingerprint prompt as cancelled", () => {
    expect(plainError({ name: "NotAllowedError", message: "The operation either timed out or was not allowed." })).toMatch(/^Cancelled/);
  });
  it("explains wrong and expired codes", () => {
    expect(plainError({ code: "mfa_verification_failed", message: "Invalid TOTP code entered" })).toMatch(/wrong/);
    expect(plainError({ code: "otp_expired", message: "Token has expired or is invalid" })).toMatch(/expired/);
  });
  it("explains passkeys being off", () => {
    expect(plainError({ code: "passkey_disabled" })).toMatch(/not switched on/);
  });
});
