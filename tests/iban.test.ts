import { describe, expect, it } from "vitest";
import { checkIban, makeIban } from "@/lib/iban";

describe("Pakistani IBAN check", () => {
  it("accepts a known-valid IBAN, with spaces and lower case", () => {
    expect(checkIban("PK36SCBL0000001123456702").ok).toBe(true);
    expect(checkIban("pk36 scbl 0000 0011 2345 6702").ok).toBe(true);
  });
  it("rejects bad input with a plain reason", () => {
    expect(checkIban("").ok).toBe(false);
    expect(checkIban("GB29NWBK60161331926819").ok).toBe(false);
    expect(checkIban("PK36SCBL00000011234567").ok).toBe(false); // short
    expect(checkIban("PK36SCBL00000011234567021").ok).toBe(false); // long
    expect(checkIban("PK3612340000001123456702").ok).toBe(false); // digits where letters go
    const typo = checkIban("PK36SCBL0000001123456703");
    expect(typo.ok).toBe(false);
    if (!typo.ok) expect(typo.reason).toMatch(/typo/);
  });
  it("makeIban builds valid IBANs for sample data", () => {
    const iban = makeIban("MEZN", "0001020304050918");
    expect(iban).toHaveLength(24);
    expect(checkIban(iban).ok).toBe(true);
  });
});
